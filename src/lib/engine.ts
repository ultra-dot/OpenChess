import { Chess } from 'chess.js';
import type { AppLanguage, EngineFlavor, EngineLine } from '../types/chess';

function resolveStockfishFullWorkerUrl(): string {
  const configured = (import.meta.env.VITE_STOCKFISH_FULL_URL as string | undefined)?.trim();
  if (!configured) return '/stockfish/stockfish-19-single.js';
  // Same-origin Worker loader with remote .wasm URL in hash (avoids cross-origin Worker SecurityError)
  let wasmUrl = configured;
  if (wasmUrl.endsWith('/')) {
    wasmUrl = `${wasmUrl}stockfish-19-single.wasm`;
  } else if (wasmUrl.endsWith('.js')) {
    wasmUrl = wasmUrl.replace(/\.js$/i, '.wasm');
  } else if (!wasmUrl.endsWith('.wasm')) {
    wasmUrl = `${wasmUrl}/stockfish-19-single.wasm`;
  }
  return `/stockfish/stockfish-19-single.js#${encodeURIComponent(wasmUrl)}`;
}

const STOCKFISH_URLS: Record<EngineFlavor, string> = {
  full: resolveStockfishFullWorkerUrl(),
  lite: '/stockfish/stockfish-19-lite-single.js',
};

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'error';

interface ActiveSearch {
  id: number;
  fen: string;
  turnSign: number;
  multiPv: number;
  linesByPv: Map<number, EngineLine>;
  onUpdate?: (lines: EngineLine[]) => void;
  resolve?: (lines: EngineLine[]) => void;
  timeoutId?: number;
}

class StockfishManager {
  private worker: Worker | null = null;
  private workerFlavor: EngineFlavor | null = null;
  private ready = false;
  private failed = false;
  private searchCounter = 0;
  private activeSearch: ActiveSearch | null = null;
  private queuedStart: (() => void) | null = null;
  private currentMultiPv = 1;
  private currentSkill = 20;
  private initTimer: number | null = null;
  private statusListeners = new Set<(s: EngineStatus, flavor: EngineFlavor) => void>();
  public status: EngineStatus = 'idle';

  private setStatus(s: EngineStatus, flavor: EngineFlavor) {
    this.status = s;
    for (const cb of this.statusListeners) cb(s, flavor);
  }

  public subscribeStatus(cb: (s: EngineStatus, flavor: EngineFlavor) => void): () => void {
    this.statusListeners.add(cb);
    cb(this.status, this.workerFlavor ?? activeEngineFlavor);
    return () => this.statusListeners.delete(cb);
  }

  public getLoadedFlavor(): EngineFlavor | null {
    return this.workerFlavor;
  }

  private clearInitTimer(): void {
    if (this.initTimer !== null) {
      window.clearTimeout(this.initTimer);
      this.initTimer = null;
    }
  }

  public terminate(): void {
    this.clearInitTimer();
    this.stopCurrent();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.workerFlavor = null;
    this.ready = false;
    this.failed = false;
    this.currentMultiPv = 1;
    this.currentSkill = 20;
    this.setStatus('idle', activeEngineFlavor);
  }

  private init(flavor: EngineFlavor): void {
    if (typeof window === 'undefined') return;
    // Switch worker if user toggled Full <-> Lite
    if (this.worker && this.workerFlavor !== flavor) {
      this.terminate();
    }
    if (this.worker || this.failed) return;

    this.workerFlavor = flavor;
    this.setStatus('loading', flavor);

    try {
      const w = new Worker(STOCKFISH_URLS[flavor]);
      this.worker = w;
      w.onmessage = (ev: MessageEvent) => {
        const line = typeof ev.data === 'string' ? ev.data : String(ev.data ?? '');
        this.handleLine(line);
      };
      w.onerror = (ev: ErrorEvent) => {
        ev.preventDefault();
        this.clearInitTimer();
        // Only auto-fallback to Lite if Full NNUE failed during initial WASM startup (e.g. tight RAM)
        if (flavor === 'full' && !this.ready) {
          this.worker?.terminate();
          this.worker = null;
          this.workerFlavor = null;
          this.init('lite');
          return;
        }
        // If already ready and a transient error occurred, keep flavor and let next search restart cleanly
        if (this.ready) {
          this.terminate();
          return;
        }
        this.failed = true;
        this.worker = null;
        this.setStatus('error', flavor);
        this.flushAllWithFallback();
      };
      // Guard against silent Worker WASM fetch failures (e.g. offline/CORS unhandled rejection)
      if (flavor === 'full') {
        this.clearInitTimer();
        this.initTimer = window.setTimeout(() => {
          this.initTimer = null;
          if (!this.ready && this.workerFlavor === 'full') {
            this.worker?.terminate();
            this.worker = null;
            this.workerFlavor = null;
            this.init('lite');
          }
        }, 45_000);
      }
      w.postMessage('uci');
    } catch {
      if (flavor === 'full') {
        this.init('lite');
      } else {
        this.failed = true;
        this.setStatus('error', flavor);
      }
    }
  }

  private flushAllWithFallback(): void {
    const active = this.activeSearch;
    this.activeSearch = null;
    if (active?.resolve) {
      fallbackEvaluate(active.fen, active.multiPv).then(active.resolve);
    }
  }

  private uciPvToSan(fen: string, uciMoves: string[]): string[] {
    const ch = new Chess(fen);
    const sans: string[] = [];
    for (const uci of uciMoves.slice(0, 10)) {
      if (uci.length < 4) break;
      try {
        const mv = ch.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4] || undefined,
        });
        if (!mv) break;
        sans.push(mv.san);
      } catch {
        break;
      }
    }
    return sans;
  }

  private handleLine(raw: string): void {
    const line = raw.trim();
    if (!line) return;

    if (line === 'uciok') {
      const hashMb = this.workerFlavor === 'full' ? 64 : 32;
      this.worker?.postMessage(`setoption name Hash value ${hashMb}`);
      this.worker?.postMessage('isready');
      return;
    }

    if (line === 'readyok') {
      this.clearInitTimer();
      this.ready = true;
      this.setStatus('ready', this.workerFlavor ?? activeEngineFlavor);
      if (this.queuedStart) {
        const startFn = this.queuedStart;
        this.queuedStart = null;
        startFn();
      }
      return;
    }

    const search = this.activeSearch;
    if (!search) return;

    if (line.startsWith('info ') && line.includes(' pv ') && line.includes(' score ')) {
      const depthMatch = line.match(/\bdepth\s+(\d+)/);
      const pvIdxMatch = line.match(/\bmultipv\s+(\d+)/);
      const cpMatch = line.match(/\bscore\s+cp\s+(-?\d+)/);
      const mateMatch = line.match(/\bscore\s+mate\s+(-?\d+)/);
      const pvMatch = line.match(/\bpv\s+(.+)$/);

      if (!pvMatch) return;
      const depth = depthMatch ? parseInt(depthMatch[1], 10) : 1;
      const multipv = pvIdxMatch ? parseInt(pvIdxMatch[1], 10) : 1;
      const uciMoves = pvMatch[1].trim().split(/\s+/).filter(Boolean);

      let scoreCp = 0;
      let mate: number | undefined;
      if (mateMatch) {
        const rawMate = parseInt(mateMatch[1], 10);
        mate = rawMate * search.turnSign;
        scoreCp = mate > 0 ? 99999 : -99999;
      } else if (cpMatch) {
        scoreCp = parseInt(cpMatch[1], 10) * search.turnSign;
      }

      const parsedLine: EngineLine = {
        multipv,
        depth,
        scoreCp,
        mate,
        pv: uciMoves,
        sanPv: this.uciPvToSan(search.fen, uciMoves),
      };

      search.linesByPv.set(multipv, parsedLine);
      const sorted = Array.from(search.linesByPv.values())
        .sort((a, b) => a.multipv - b.multipv)
        .slice(0, search.multiPv);
      search.onUpdate?.(sorted);
      return;
    }

    if (line.startsWith('bestmove ')) {
      const finished = this.activeSearch;
      this.activeSearch = null;
      if (finished) {
        if (finished.timeoutId) window.clearTimeout(finished.timeoutId);
        const sorted = Array.from(finished.linesByPv.values())
          .sort((a, b) => a.multipv - b.multipv)
          .slice(0, finished.multiPv);

        if (sorted.length === 0) {
          const bm = line.split(/\s+/)[1];
          if (bm && bm !== '(none)' && bm.length >= 4) {
            sorted.push({
              multipv: 1,
              depth: 1,
              scoreCp: 0,
              pv: [bm],
              sanPv: this.uciPvToSan(finished.fen, [bm]),
            });
          }
        }
        finished.onUpdate?.(sorted);
        finished.resolve?.(sorted);
      }
      if (this.queuedStart) {
        const next = this.queuedStart;
        this.queuedStart = null;
        next();
      }
    }
  }

  public stopCurrent(): void {
    this.queuedStart = null;
    if (this.activeSearch) {
      if (this.activeSearch.timeoutId) window.clearTimeout(this.activeSearch.timeoutId);
      const prev = this.activeSearch;
      this.activeSearch = null;
      const snapshot = Array.from(prev.linesByPv.values()).sort((a, b) => a.multipv - b.multipv);
      prev.resolve?.(snapshot);
      this.worker?.postMessage('stop');
    }
  }

  public startSearch(
    fen: string,
    options: {
      depth: number;
      multiPv: number;
      timeMs?: number;
      skillLevel?: number;
      flavor?: EngineFlavor;
      onUpdate?: (lines: EngineLine[]) => void;
    }
  ): { id: number; promise: Promise<EngineLine[]>; cancel: () => void } {
    const flavor = options.flavor ?? activeEngineFlavor;
    this.init(flavor);
    const id = ++this.searchCounter;

    try {
      const ch = new Chess(fen);
      if (ch.isGameOver()) {
        const mateScore = ch.isCheckmate() ? (ch.turn() === 'w' ? -99999 : 99999) : 0;
        const result: EngineLine[] = ch.isCheckmate()
          ? [{ multipv: 1, depth: 0, scoreCp: mateScore, mate: 0, pv: [], sanPv: [] }]
          : [];
        options.onUpdate?.(result);
        return { id, promise: Promise.resolve(result), cancel: () => {} };
      }
    } catch {
      return { id, promise: Promise.resolve([]), cancel: () => {} };
    }

    if (this.failed || !this.worker) {
      const p = fallbackEvaluate(fen, options.multiPv);
      p.then((l) => options.onUpdate?.(l));
      return { id, promise: p, cancel: () => {} };
    }

    const turnSign = fen.split(' ')[1] === 'b' ? -1 : 1;

    let resolveFn!: (lines: EngineLine[]) => void;
    const promise = new Promise<EngineLine[]>((resolve) => {
      resolveFn = resolve;
    });

    const launch = () => {
      if (id !== this.searchCounter || !this.worker) {
        resolveFn([]);
        return;
      }

      const search: ActiveSearch = {
        id,
        fen,
        turnSign,
        multiPv: options.multiPv,
        linesByPv: new Map(),
        onUpdate: options.onUpdate,
        resolve: resolveFn,
      };
      this.activeSearch = search;

      const targetSkill = Math.max(0, Math.min(20, options.skillLevel ?? 20));
      if (this.currentSkill !== targetSkill) {
        this.currentSkill = targetSkill;
        this.worker.postMessage(`setoption name Skill Level value ${targetSkill}`);
      }
      if (this.currentMultiPv !== options.multiPv) {
        this.currentMultiPv = options.multiPv;
        this.worker.postMessage(`setoption name MultiPV value ${options.multiPv}`);
      }
      this.worker.postMessage(`position fen ${fen}`);

      if (options.timeMs && !options.onUpdate) {
        this.worker.postMessage(`go depth ${options.depth} movetime ${options.timeMs}`);
      } else {
        this.worker.postMessage(`go depth ${options.depth}`);
      }

      if (options.timeMs && !options.onUpdate) {
        search.timeoutId = window.setTimeout(() => {
          if (this.activeSearch?.id === id) {
            this.worker?.postMessage('stop');
          }
        }, options.timeMs + 2500);
      }
    };

    if (this.activeSearch) {
      this.stopCurrent();
      this.queuedStart = launch;
      this.worker.postMessage('isready');
    } else if (!this.ready) {
      this.queuedStart = launch;
      // If already sent uci, readyok will trigger queuedStart automatically
    } else {
      launch();
    }

    return {
      id,
      promise,
      cancel: () => {
        if (this.activeSearch?.id === id) {
          this.stopCurrent();
        }
      },
    };
  }
}

let activeEngineFlavor: EngineFlavor = 'lite';

// Primary Stockfish 19 worker (supports Full 99MB NNUE or Lite 1.8MB)
const stockfish = new StockfishManager();
// Secondary Lite worker for optional 2-worker batch speedup in Lite mode
const stockfishSecondary = new StockfishManager();

export function setEngineFlavor(flavor: EngineFlavor): void {
  const loaded = stockfish.getLoadedFlavor();
  if (activeEngineFlavor === flavor && (loaded === null || loaded === flavor)) return;
  activeEngineFlavor = flavor;
  stockfish.terminate();
  if (flavor === 'full') {
    stockfishSecondary.terminate();
  }
}

export function getEngineFlavor(): EngineFlavor {
  return activeEngineFlavor;
}

export function subscribeEngineStatus(
  cb: (s: EngineStatus, flavor: EngineFlavor) => void
): () => void {
  return stockfish.subscribeStatus(cb);
}

// Lightweight TS fallback worker
let fallbackWorker: Worker | null = null;
let fbCounter = 1;
const fbPending = new Map<number, (lines: EngineLine[]) => void>();

function fallbackEvaluate(fen: string, multiPv = 3): Promise<EngineLine[]> {
  if (typeof window === 'undefined') return Promise.resolve([]);
  if (!fallbackWorker) {
    fallbackWorker = new Worker(new URL('../workers/chessEngine.worker.ts', import.meta.url), {
      type: 'module',
    });
    fallbackWorker.onmessage = (e: MessageEvent<{ id: number; lines: EngineLine[] }>) => {
      const cb = fbPending.get(e.data.id);
      if (cb) {
        fbPending.delete(e.data.id);
        cb(e.data.lines ?? []);
      }
    };
  }
  const id = ++fbCounter;
  return new Promise((resolve) => {
    fbPending.set(id, resolve);
    fallbackWorker!.postMessage({ id, fen, depth: 3, multiPv, timeMs: 500 });
  });
}

/**
 * One-shot Stockfish 19 NNUE evaluation (uses Full NNUE by default).
 */
export function evaluateFenAsync(
  fen: string,
  options?: { depth?: number; multiPv?: number; timeMs?: number; skillLevel?: number }
): Promise<EngineLine[]> {
  const rawDepth = options?.depth ?? 12;
  const sfDepth = rawDepth <= 4 ? Math.max(6, rawDepth * 4) : rawDepth;
  const { promise } = stockfish.startSearch(fen, {
    depth: Math.min(20, sfDepth),
    multiPv: options?.multiPv ?? 1,
    timeMs: options?.timeMs ?? 550,
    skillLevel: options?.skillLevel ?? 20,
    flavor: activeEngineFlavor,
  });
  return promise;
}

/**
 * Batch FEN evaluation for Game Review:
 * - In 'full' mode (99MB Stockfish 19 Full NNUE): runs cleanly on 1 Full NNUE worker (~3600 Elo, safe RAM usage).
 * - In 'lite' mode (1.8MB): runs across 2 parallel workers (~2x speed).
 */
export async function evaluateFensBatchParallel(
  fens: string[],
  options: {
    depth: number;
    multiPv: number;
    timeMs: number;
    signal?: { aborted: boolean };
    onItemDone?: (completedCount: number, totalCount: number) => void;
  }
): Promise<EngineLine[][]> {
  const results: EngineLine[][] = new Array(fens.length);
  const flavor = activeEngineFlavor;
  const pool = flavor === 'full' ? [stockfish] : [stockfish, stockfishSecondary];
  let nextIdx = 0;
  let completed = 0;

  const runWorkerSlot = async (engine: StockfishManager) => {
    while (nextIdx < fens.length) {
      if (options.signal?.aborted) break;
      const myIdx = nextIdx++;
      const { promise } = engine.startSearch(fens[myIdx], {
        depth: options.depth,
        multiPv: options.multiPv,
        timeMs: options.timeMs,
        skillLevel: 20,
        flavor,
      });
      const lines = await promise;
      results[myIdx] = lines;
      completed++;
      options.onItemDone?.(completed, fens.length);
    }
  };

  await Promise.all(pool.map((eng) => runWorkerSlot(eng)));
  return results;
}

/**
 * Human-calibrated Stockfish 19 opponent move for Middlegame Playout, Middlegame Arena, & Endgame Arena.
 *
 * Why MultiPV softmax instead of raw Skill Level?
 * Stockfish 19 even at Skill Level 0 / depth 8 plays ~1700+ Elo, which crushes beginners/club players.
 * Sampling across MultiPV candidates with Elo-scaled temperature & error caps produces genuinely
 * human-like 600–2000 Elo play, paired with a natural randomized thinking delay (450–850ms).
 */
export async function evaluateEndgameMoveAtElo(
  fen: string,
  targetElo: number
): Promise<EngineLine[]> {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const clampedElo = Math.max(400, Math.min(2600, targetElo));

  let legalCount = 20;
  try {
    legalCount = new Chess(fen).moves().length;
  } catch {
    legalCount = 20;
  }

  // Determine search depth, MultiPV breadth, and Stockfish skill level per Elo band
  let depth: number;
  let multiPv: number;
  let skillLevel: number;
  let timeMs: number;

  if (clampedElo <= 700) {
    depth = 3;
    multiPv = 6;
    skillLevel = 0;
    timeMs = 200;
  } else if (clampedElo <= 950) {
    depth = 4;
    multiPv = 5;
    skillLevel = 0;
    timeMs = 220;
  } else if (clampedElo <= 1250) {
    depth = 5;
    multiPv = 4;
    skillLevel = 1;
    timeMs = 260;
  } else if (clampedElo <= 1550) {
    depth = 7;
    multiPv = 3;
    skillLevel = 4;
    timeMs = 320;
  } else if (clampedElo <= 1850) {
    depth = 9;
    multiPv = 2;
    skillLevel = 9;
    timeMs = 420;
  } else {
    depth = 13;
    multiPv = 1;
    skillLevel = Math.max(12, Math.min(20, Math.round((clampedElo - 1100) / 65)));
    timeMs = 520;
  }

  const effectiveMultiPv = Math.max(1, Math.min(multiPv, legalCount));
  const { promise } = stockfish.startSearch(fen, {
    depth,
    multiPv: effectiveMultiPv,
    timeMs,
    skillLevel,
    flavor: activeEngineFlavor,
  });

  const rawLines = await promise;
  const lines = rawLines.filter((l) => l.pv.length > 0);

  let ordered: EngineLine[] = lines;
  if (lines.length > 1 && clampedElo <= 1850) {
    const turnSign = fen.split(' ')[1] === 'b' ? -1 : 1;
    const scoreOf = (l: EngineLine) => {
      if (l.mate !== undefined) {
        const moverMate = l.mate * turnSign;
        return moverMate > 0 ? 10000 - Math.abs(l.mate) * 10 : -10000 + Math.abs(l.mate) * 10;
      }
      return l.scoreCp * turnSign;
    };

    const scored = lines
      .map((line) => ({ line, score: scoreOf(line) }))
      .sort((a, b) => b.score - a.score);
    const bestScore = scored[0].score;

    // Elo-calibrated temperature & max allowed drop from the best move
    const [tempCp, maxDropCp] =
      clampedElo <= 700
        ? [280, 420]
        : clampedElo <= 950
        ? [170, 260]
        : clampedElo <= 1250
        ? [100, 165]
        : clampedElo <= 1550
        ? [52, 95]
        : [26, 45];

    const pool = scored.filter((s, idx) => idx === 0 || bestScore - s.score <= maxDropCp);
    const weights = pool.map((s) => Math.exp(-Math.max(0, bestScore - s.score) / tempCp));
    const totalW = weights.reduce((acc, w) => acc + w, 0);

    let r = Math.random() * totalW;
    let chosenIdx = 0;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        chosenIdx = i;
        break;
      }
    }

    const picked = pool[chosenIdx].line;
    ordered = [picked, ...lines.filter((l) => l !== picked)];
  }

  // Natural human-like thinking delay (forced move: 280–420ms, normal move: 450–850ms)
  if (typeof window !== 'undefined') {
    const targetDelayMs =
      legalCount <= 1
        ? 280 + Math.random() * 140
        : 450 + Math.random() * 400;
    const elapsed =
      (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt;
    const remaining = Math.round(targetDelayMs - elapsed);
    if (remaining > 20) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, remaining));
    }
  }

  return ordered;
}

/**
 * Progressive live-streaming Stockfish 19 Full NNUE analysis (depth 6 -> 12 -> 18+).
 */
export function streamStockfishAnalysis(
  fen: string,
  options: {
    depth?: number;
    multiPv?: number;
    onUpdate: (lines: EngineLine[]) => void;
    onDone?: (lines: EngineLine[]) => void;
  }
): () => void {
  const handle = stockfish.startSearch(fen, {
    depth: options.depth ?? 18,
    multiPv: options.multiPv ?? 3,
    flavor: activeEngineFlavor,
    onUpdate: options.onUpdate,
  });
  handle.promise.then((finalLines) => options.onDone?.(finalLines));
  return handle.cancel;
}

export function formatEvalScore(scoreCp: number, mate?: number, lang: AppLanguage = 'en'): string {
  if (mate !== undefined) {
    if (mate === 0) return lang === 'id' ? 'Skakmat' : 'Mate';
    return `${mate > 0 ? '+' : '-'}M${Math.abs(mate)}`;
  }
  const pawns = scoreCp / 100;
  const sign = pawns > 0.05 ? '+' : '';
  return `${sign}${pawns.toFixed(1)}`;
}
