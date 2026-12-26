import { Chess, type Move } from 'chess.js';
import type { EngineLine } from '../types/chess';

// PeSTO middlegame & endgame piece values + piece-square tables (from White's perspective, a8=0 .. h1=63)
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PST: Record<string, number[]> = {
  p: [
    0, 0, 0, 0, 0, 0, 0, 0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
    5, 5, 14, 28, 28, 14, 5, 5,
    -8, -4, 6, 30, 30, 6, -4, -8,
    -6, -2, -4, 6, 6, -4, -2, -6,
    5, 10, 10, -24, -24, 10, 10, 5,
    0, 0, 0, 0, 0, 0, 0, 0,
  ],
  n: [
    -50, -40, -30, -30, -30, -30, -40, -50,
    -40, -20, 0, 0, 0, 0, -20, -40,
    -30, 0, 10, 15, 15, 10, 0, -30,
    -30, 5, 15, 20, 20, 15, 5, -30,
    -30, 0, 15, 20, 20, 15, 0, -30,
    -30, 5, 10, 15, 15, 10, 5, -30,
    -40, -20, 0, 5, 5, 0, -20, -40,
    -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  b: [
    -20, -10, -10, -10, -10, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 10, 10, 5, 0, -10,
    -10, 5, 5, 10, 10, 5, 5, -10,
    -10, 0, 10, 10, 10, 10, 0, -10,
    -10, 10, 10, 10, 10, 10, 10, -10,
    -10, 5, 0, 0, 0, 0, 5, -10,
    -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  r: [
    0, 0, 0, 0, 0, 0, 0, 0,
    5, 10, 10, 10, 10, 10, 10, 5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    0, 0, 0, 5, 5, 0, 0, 0,
  ],
  q: [
    -20, -10, -10, -5, -5, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5,
    -10, 5, 5, 5, 5, 5, 0, -10,
    -10, 0, 5, 0, 0, 0, 0, -10,
    -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  k: [
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20,
    -10, -20, -20, -20, -20, -20, -20, -10,
    20, 20, 0, 0, 0, 0, 20, 20,
    20, 30, 10, 0, 0, 10, 30, 20,
  ],
  kEndgame: [
    -50, -40, -30, -20, -20, -30, -40, -50,
    -30, -20, -10, 0, 0, -10, -20, -30,
    -30, -10, 20, 30, 30, 20, -10, -30,
    -30, -10, 30, 40, 40, 30, -10, -30,
    -30, -10, 30, 40, 40, 30, -10, -30,
    -30, -10, 20, 30, 30, 20, -10, -30,
    -30, -30, 0, 0, 0, 0, -30, -30,
    -50, -30, -30, -30, -30, -30, -30, -50,
  ],
};

function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw() || chess.isStalemate()) {
    return 0;
  }

  const board = chess.board();
  let score = 0;
  let nonPawnMaterial = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      if (piece.type !== 'p' && piece.type !== 'k') {
        nonPawnMaterial += PIECE_VALUES[piece.type];
      }
    }
  }

  const isEndgame = nonPawnMaterial < 2600;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const idx = piece.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const base = PIECE_VALUES[piece.type];
      const table = piece.type === 'k' && isEndgame ? PST.kEndgame : PST[piece.type];
      const positional = table[idx];
      score += piece.color === 'w' ? base + positional : -(base + positional);
    }
  }

  return score;
}

const CENTER_SQUARES = new Set(['d4', 'e4', 'd5', 'e5', 'c4', 'f4', 'c5', 'f5', 'c3', 'f3', 'c6', 'f6']);

function scoreMoveOrder(m: Move): number {
  let s = 0;
  if (m.captured) {
    s += 10 * PIECE_VALUES[m.captured] - PIECE_VALUES[m.piece];
  }
  if (m.promotion) s += 800;
  if (m.san.includes('+')) s += 50;
  if (CENTER_SQUARES.has(m.to)) s += 35;
  if (m.piece === 'n' || m.piece === 'b') s += 15;
  if (m.to === 'd4' || m.to === 'e4' || m.to === 'd5' || m.to === 'e5') s += 25;
  return s;
}

let nodeCount = 0;
let stopTime = 0;

function quiescence(chess: Chess, alpha: number, beta: number, colorSign: number, qDepth: number): number {
  nodeCount++;
  const standPat = colorSign * evaluateBoard(chess);
  if (qDepth <= 0 || Date.now() > stopTime) return standPat;
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;

  const captures = chess
    .moves({ verbose: true })
    .filter((m) => m.captured || m.promotion)
    .sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

  for (const m of captures) {
    chess.move(m);
    const score = -quiescence(chess, -beta, -alpha, -colorSign, qDepth - 1);
    chess.undo();
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  colorSign: number,
  ply: number
): { score: number; pv: Move[] } {
  nodeCount++;
  if (chess.isCheckmate()) {
    return { score: -90000 + ply * 100, pv: [] };
  }
  if (chess.isDraw() || chess.isStalemate()) {
    return { score: 0, pv: [] };
  }
  if (depth <= 0 || Date.now() > stopTime) {
    return { score: quiescence(chess, alpha, beta, colorSign, 3), pv: [] };
  }

  const moves = chess.moves({ verbose: true }).sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
  let bestScore = -Infinity;
  let bestPv: Move[] = [];

  for (const m of moves) {
    chess.move(m);
    const res = negamax(chess, depth - 1, -beta, -alpha, -colorSign, ply + 1);
    chess.undo();

    const score = -res.score;
    if (score > bestScore) {
      bestScore = score;
      bestPv = [m, ...res.pv];
    }
    if (score > alpha) {
      alpha = score;
    }
    if (alpha >= beta) {
      break;
    }
  }

  return { score: bestScore, pv: bestPv };
}

function analyzePosition(fen: string, maxDepth = 3, multiPv = 3, timeBudgetMs = 650): EngineLine[] {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true }).sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
  if (moves.length === 0) return [];

  const turnSign = chess.turn() === 'w' ? 1 : -1;
  nodeCount = 0;
  stopTime = Date.now() + timeBudgetMs;

  // Iterative deepening: evaluate ALL moves at depth 2 first (~30-60ms), then deepen top candidates to maxDepth
  let scoredMoves: Array<{ move: Move; scoreWhite: number; pv: Move[]; depth: number }> = [];

  for (const m of moves) {
    chess.move(m);
    const res = negamax(chess, 1, -100000, 100000, -turnSign, 1);
    chess.undo();
    const scoreWhite = -res.score * turnSign;
    scoredMoves.push({
      move: m,
      scoreWhite,
      pv: [m, ...res.pv],
      depth: 2,
    });
  }

  scoredMoves.sort((a, b) => (b.scoreWhite - a.scoreWhite) * turnSign);

  // Deepen top 6 moves to maxDepth if time permits
  if (maxDepth >= 3 && Date.now() < stopTime) {
    const topK = Math.min(6, scoredMoves.length);
    for (let i = 0; i < topK; i++) {
      if (Date.now() > stopTime) break;
      const entry = scoredMoves[i];
      chess.move(entry.move);
      const res = negamax(chess, maxDepth - 1, -100000, 100000, -turnSign, 1);
      chess.undo();
      if (Date.now() <= stopTime) {
        entry.scoreWhite = -res.score * turnSign;
        entry.pv = [entry.move, ...res.pv];
        entry.depth = maxDepth;
      }
    }
    scoredMoves.sort((a, b) => (b.scoreWhite - a.scoreWhite) * turnSign);
  }

  return scoredMoves.slice(0, multiPv).map((entry, idx) => {
    const isMate = Math.abs(entry.scoreWhite) > 80000;
    let mateMoves: number | undefined;
    if (isMate) {
      const plies = Math.max(1, Math.round((90000 - Math.abs(entry.scoreWhite)) / 100));
      mateMoves = Math.ceil(plies / 2) * (entry.scoreWhite > 0 ? 1 : -1);
    }

    return {
      multipv: idx + 1,
      depth: entry.depth,
      scoreCp: Math.round(entry.scoreWhite),
      mate: mateMoves,
      pv: entry.pv.map((mv) => `${mv.from}${mv.to}${mv.promotion || ''}`),
      sanPv: entry.pv.map((mv) => mv.san),
    };
  });
}

self.onmessage = (e: MessageEvent<{ id: number; fen: string; depth?: number; multiPv?: number; timeMs?: number }>) => {
  const { id, fen, depth = 3, multiPv = 3, timeMs = 600 } = e.data;
  try {
    const lines = analyzePosition(fen, depth, multiPv, timeMs);
    self.postMessage({ id, lines });
  } catch (err) {
    self.postMessage({ id, lines: [], error: String(err) });
  }
};
