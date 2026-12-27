import { Chess } from 'chess.js';
import type {
  AppLanguage,
  GameReviewSummary,
  MoveClassification,
  PhaseAccuracy,
  PieceColor,
  ReviewedMove,
} from '../types/chess';
import { evaluateFensBatchParallel, formatEvalScore } from './engine';
import { translateClassification } from './i18n';
import { lookupLocalEcoBook } from './localBook';

export function getClassificationLabel(
  cls: MoveClassification,
  lang: AppLanguage = 'en'
): string {
  return translateClassification(cls, lang);
}

export interface ClassificationMeta {
  id: MoveClassification;
  label: string;
  shortSymbol: string;
  color: string;
  textColor: string;
}

export const CLASSIFICATION_META: Record<MoveClassification, ClassificationMeta> = {
  brilliant: {
    id: 'brilliant',
    label: 'Brilian',
    shortSymbol: '!!',
    color: '#1baca6',
    textColor: '#ffffff',
  },
  great: {
    id: 'great',
    label: 'Hebat',
    shortSymbol: '!',
    color: '#5c8bb0',
    textColor: '#ffffff',
  },
  best: {
    id: 'best',
    label: 'Terbaik',
    shortSymbol: '★',
    color: '#81b64c',
    textColor: '#ffffff',
  },
  excellent: {
    id: 'excellent',
    label: 'Sangat Baik',
    shortSymbol: '✓',
    color: '#96bc4b',
    textColor: '#ffffff',
  },
  good: {
    id: 'good',
    label: 'Baik',
    shortSymbol: '✓',
    color: '#96af8b',
    textColor: '#ffffff',
  },
  book: {
    id: 'book',
    label: 'Buku',
    shortSymbol: '📖',
    color: '#a88865',
    textColor: '#ffffff',
  },
  inaccuracy: {
    id: 'inaccuracy',
    label: 'Kurang Akurat',
    shortSymbol: '?!',
    color: '#f7c631',
    textColor: '#18181b',
  },
  mistake: {
    id: 'mistake',
    label: 'Kesalahan',
    shortSymbol: '?',
    color: '#e6912c',
    textColor: '#ffffff',
  },
  miss: {
    id: 'miss',
    label: 'Terlewat',
    shortSymbol: '×',
    color: '#ef6c57',
    textColor: '#ffffff',
  },
  blunder: {
    id: 'blunder',
    label: 'Blunder',
    shortSymbol: '??',
    color: '#ca3431',
    textColor: '#ffffff',
  },
};

export const CLASSIFICATION_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
];

const PIECE_VAL: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

/**
 * Standard Chess.com / Lichess logistic Expected Points (Win%) from White's perspective (0..100).
 */
export function cpToWhiteWinPct(scoreCp: number, mate?: number): number {
  if (mate !== undefined) {
    if (mate === 0) return scoreCp >= 0 ? 100 : 0;
    return mate > 0 ? 100 : 0;
  }
  const clamped = Math.max(-2000, Math.min(2000, scoreCp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

/**
 * Published logistic per-move accuracy curve (0..100) based on Win% lost.
 */
export function computeMoveAccuracy(winPctBefore: number, winPctAfter: number): number {
  const diff = Math.max(0, winPctBefore - winPctAfter);
  const raw = 103.1668 * Math.exp(-0.04354 * diff) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

function getMaterialDiffFor(chess: Chess, color: PieceColor): number {
  let diff = 0;
  for (const row of chess.board()) {
    for (const sq of row) {
      if (!sq) continue;
      const v = PIECE_VAL[sq.type] ?? 0;
      diff += sq.color === color ? v : -v;
    }
  }
  return diff;
}

/**
 * Simple Static Exchange Evaluation (SEE) on a target square after an opponent capture.
 * Returns the material difference for `moverColor` after immediate recaptures on `targetSq` settle.
 */
function resolveSquareExchangeMaterial(
  fenAfterOppCapture: string,
  targetSq: string,
  moverColor: PieceColor
): number {
  const sim = new Chess(fenAfterOppCapture);
  let bestMoverMat = getMaterialDiffFor(sim, moverColor);

  // Simulate alternating lowest-value recaptures on targetSq (up to 4 plies)
  for (let depth = 0; depth < 4; depth++) {
    const turn = sim.turn();
    const recaptures = sim
      .moves({ verbose: true })
      .filter((m) => m.to === targetSq && m.captured)
      .sort((a, b) => (PIECE_VAL[a.piece] ?? 9) - (PIECE_VAL[b.piece] ?? 9));
    if (recaptures.length === 0) break;

    const cheapest = recaptures[0];
    sim.move(cheapest);
    const curMat = getMaterialDiffFor(sim, moverColor);

    if (turn === moverColor) {
      // Mover only recaptures if it improves mover's material
      if (curMat <= bestMoverMat) break;
      bestMoverMat = curMat;
    } else {
      // Opponent only recaptures if it worsens mover's material
      if (curMat >= bestMoverMat) break;
      bestMoverMat = curMat;
    }
  }
  return bestMoverMat;
}

/**
 * Strict Chess.com-style Brilliant Move sacrifice detector:
 * Verifies via Static Exchange Evaluation that accepting the sacrifice genuinely puts
 * the mover DOWN at least 2 points of NET material compared to BEFORE the move
 * (so normal piece trades, equal recaptures, or winning a Rook while losing a Bishop
 * NEVER trigger false-positive Brilliant badges!).
 */
function isGenuinePieceSacrifice(
  fenBefore: string,
  fenAfter: string,
  playedFrom: string,
  playedTo: string,
  moverColor: PieceColor
): boolean {
  try {
    const before = new Chess(fenBefore);
    const after = new Chess(fenAfter);

    // Never flag checkmate, stalemate, or simple pawn moves/promotions as piece sacrifices unless another piece is newly sacrificed
    if (after.isCheckmate() || after.isDraw()) return false;

    const movedPiece = after.get(playedTo as never);
    if (!movedPiece) return false;

    const matBefore = getMaterialDiffFor(before, moverColor);

    // Find squares where mover ALREADY had a hanging non-pawn piece losing >= 2 material BEFORE this move
    const preHangingSquares = new Set<string>();
    const beforeTemp = new Chess(fenBefore);
    // Check if opponent would have had profitable captures if it were opponent's turn
    const beforeParts = fenBefore.split(' ');
    const flippedTurnFen = `${beforeParts[0]} ${moverColor === 'w' ? 'b' : 'w'} - - 0 1`;
    try {
      const oppBefore = new Chess(flippedTurnFen);
      for (const cap of oppBefore.moves({ verbose: true })) {
        if (!cap.captured || cap.captured === 'p' || cap.to === playedFrom) continue;
        const sim = new Chess(flippedTurnFen);
        sim.move(cap);
        const settled = resolveSquareExchangeMaterial(sim.fen(), cap.to, moverColor);
        if (settled <= matBefore - 2) {
          preHangingSquares.add(cap.to);
        }
      }
    } catch {
      // ignore if king was in check when flipping turn
    }
    void beforeTemp;

    // Inspect opponent's legal captures after our move
    const oppCaptures = after
      .moves({ verbose: true })
      .filter((m) => m.captured && m.captured !== 'p');

    for (const cap of oppCaptures) {
      // Must either be capturing the piece we JUST moved, OR a piece we intentionally left en prise
      const isMovedPiece = cap.to === playedTo;
      if (!isMovedPiece && preHangingSquares.has(cap.to)) {
        // Ignore pieces that were already hanging before and unrelated unless we moved a non-capturing tactical counter-blow
        const wasCapture = getMaterialDiffFor(after, moverColor) > matBefore;
        if (wasCapture) continue;
      }

      const simAfterOpp = new Chess(fenAfter);
      simAfterOpp.move(cap);
      const netMatAfterExchange = resolveSquareExchangeMaterial(
        simAfterOpp.fen(),
        cap.to,
        moverColor
      );

      // Core strict condition: accepting the sacrifice leaves mover strictly DOWN >= 2 points of NET material vs BEFORE the move!
      // (e.g. Pawn (+1) for Knight (-3) = -2; Knight (+3) for Rook (-5) = -2; Free Bishop = -3; Free Queen = -9)
      if (netMatAfterExchange <= matBefore - 2) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

const PIECE_NAME_ID: Record<string, string> = {
  p: 'pion',
  n: 'Kuda',
  b: 'Gajah',
  r: 'Benteng',
  q: 'Menteri',
  k: 'Raja',
};

const PIECE_NAME_EN: Record<string, string> = {
  p: 'pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

function describeMoveIntent(fen: string, uci: string, language: AppLanguage = 'en'): string {
  const isEn = language === 'en';
  if (!uci || uci.length < 4) {
    return isEn
      ? 'maintain the best piece coordination'
      : 'mempertahankan koordinasi perwira terbaik';
  }
  try {
    const ch = new Chess(fen);
    const mv = ch.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4] || undefined,
    });
    if (!mv) return isEn ? 'keep control of the position' : 'menjaga kendali posisi';
    const pieceNames = isEn ? PIECE_NAME_EN : PIECE_NAME_ID;
    const pieceLabel = pieceNames[mv.piece] ?? (isEn ? 'piece' : 'bidak');
    if (ch.isCheckmate()) {
      return isEn
        ? 'end the game immediately with checkmate!'
        : 'langsung mengakhiri partai dengan skakmat!';
    }
    if (mv.promotion) {
      const promoLabel = pieceNames[mv.promotion] ?? (isEn ? 'Queen' : 'Menteri');
      return isEn
        ? `promote the pawn on ${mv.to} to a ${promoLabel}`
        : `mempromosikan pion di ${mv.to} menjadi ${promoLabel}`;
    }
    if (mv.san === 'O-O') {
      return isEn
        ? 'safeguard the King with kingside castling and activate the Rook'
        : 'mengamankan Raja lewat rokade pendek dan mengaktifkan Benteng';
    }
    if (mv.san === 'O-O-O') {
      return isEn
        ? 'safeguard the King with queenside castling while claiming the d-file'
        : 'mengamankan Raja lewat rokade panjang sambil menguasai lajur d';
    }
    if (mv.captured) {
      const capLabel = pieceNames[mv.captured] ?? (isEn ? 'piece' : 'bidak');
      if (isEn) {
        return ch.inCheck()
          ? `capture the opponent's ${capLabel} on ${mv.to} with check`
          : `capture the opponent's ${capLabel} on ${mv.to} for a material advantage or open lines`;
      }
      return ch.inCheck()
        ? `merebut ${capLabel} lawan di ${mv.to} disertai skak`
        : `merebut ${capLabel} lawan di ${mv.to} untuk unggul materi/garis terbuka`;
    }
    if (ch.inCheck()) {
      return isEn
        ? `deliver check with the ${pieceLabel} on ${mv.to} to gain tempo`
        : `memberi skak dengan ${pieceLabel} di ${mv.to} untuk merebut tempo`;
    }
    if ((mv.piece === 'n' || mv.piece === 'b') && (mv.from[1] === '1' || mv.from[1] === '8')) {
      return isEn
        ? `develop the ${pieceLabel} to an active square on ${mv.to}`
        : `mengembangkan ${pieceLabel} ke petak aktif ${mv.to}`;
    }
    if (mv.piece === 'p' && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(mv.to)) {
      return isEn
        ? `claim key central space with the pawn to ${mv.to}`
        : `merebut ruang pusat penting dengan pion ke ${mv.to}`;
    }
    if (mv.piece === 'r' && (mv.to[1] === '7' || mv.to[1] === '2')) {
      return isEn
        ? `infiltrate with the Rook to the key rank on ${mv.to}`
        : `menyusupkan Benteng ke baris kunci ${mv.to}`;
    }
    if (mv.piece === 'r' && ['d1', 'e1', 'c1', 'd8', 'e8', 'c8'].includes(mv.to)) {
      return isEn
        ? `centralize the Rook on the active file ${mv.to}`
        : `memusatkan Benteng ke lajur aktif ${mv.to}`;
    }
    if (mv.piece === 'q') {
      return isEn
        ? `activate the Queen to ${mv.to} to pressure the opponent`
        : `mengaktifkan Menteri ke ${mv.to} untuk menekan lawan`;
    }
    return isEn
      ? `move the ${pieceLabel} to a strong square on ${mv.to} to maintain balance`
      : `memindahkan ${pieceLabel} ke petak kuat ${mv.to} menjaga keseimbangan posisi`;
  } catch {
    return isEn ? 'maintain the best positional coordination' : 'menjaga koordinasi posisi terbaik';
  }
}

function buildMoveComment(
  cls: MoveClassification,
  san: string,
  bestSan: string,
  evalAfterCp: number,
  evalAfterMate: number | undefined,
  openingName: string | undefined,
  bestMoveReason: string,
  punishmentNote: string | undefined,
  language: AppLanguage = 'en'
): string {
  const evalStr = formatEvalScore(evalAfterCp, evalAfterMate, language);
  if (language === 'en') {
    switch (cls) {
      case 'book':
        return openingName
          ? `${san} is a theory book move (${openingName}).`
          : `${san} is a standard opening book move.`;
      case 'brilliant':
        return `${san} is a BRILLIANT move! A precise piece sacrifice to ${bestMoveReason} (${evalStr}).`;
      case 'great':
        return `${san} is a GREAT move! The only key move in a critical position to ${bestMoveReason} (${evalStr}).`;
      case 'best':
        return `${san} is the best move — ${bestMoveReason} (${evalStr}).`;
      case 'excellent':
        return `${san} is very accurate (${evalStr}). Stockfish's strongest alternative is ${bestSan} to ${bestMoveReason}.`;
      case 'good':
        return `${san} is a solid move (${evalStr}). You could also consider ${bestSan} to ${bestMoveReason}.`;
      case 'inaccuracy':
        return `${san} is an inaccuracy (${evalStr}). ${bestSan} is sharper to ${bestMoveReason}.`;
      case 'mistake':
        return `${san} is a mistake${punishmentNote ? ` — ${punishmentNote}` : ''} (${evalStr}). You should have played ${bestSan} to ${bestMoveReason}.`;
      case 'miss':
        return `${san} misses a big tactical opportunity! You should have played ${bestSan} to ${bestMoveReason}.`;
      case 'blunder':
        return `${san} is a critical blunder${punishmentNote ? ` — ${punishmentNote}` : ''} (${evalStr}). The best move was ${bestSan} to ${bestMoveReason}.`;
    }
  }
  switch (cls) {
    case 'book':
      return openingName
        ? `${san} adalah langkah teori pembukaan (${openingName}).`
        : `${san} adalah langkah teori pembukaan standar.`;
    case 'brilliant':
      return `${san} adalah langkah BRILIAN! Pengorbanan perwira yang presisi untuk ${bestMoveReason} (${evalStr}).`;
    case 'great':
      return `${san} adalah langkah HEBAT! Satu-satunya langkah kunci di posisi kritis untuk ${bestMoveReason} (${evalStr}).`;
    case 'best':
      return `${san} adalah langkah terbaik — ${bestMoveReason} (${evalStr}).`;
    case 'excellent':
      return `${san} sangat akurat (${evalStr}). Alternatif terkuat Stockfish adalah ${bestSan} untuk ${bestMoveReason}.`;
    case 'good':
      return `${san} adalah langkah solid (${evalStr}). Kamu juga bisa mempertimbangkan ${bestSan} untuk ${bestMoveReason}.`;
    case 'inaccuracy':
      return `${san} kurang akurat (${evalStr}). Lebih tajam memainkan ${bestSan} untuk ${bestMoveReason}.`;
    case 'mistake':
      return `${san} adalah kesalahan${punishmentNote ? ` — ${punishmentNote}` : ''} (${evalStr}). Seharusnya mainkan ${bestSan} untuk ${bestMoveReason}.`;
    case 'miss':
      return `${san} melewatkan peluang taktis besar! Seharusnya kamu mainkan ${bestSan} untuk ${bestMoveReason}.`;
    case 'blunder':
      return `${san} adalah blunder fatal${punishmentNote ? ` — ${punishmentNote}` : ''} (${evalStr}). Langkah terbaik adalah ${bestSan} untuk ${bestMoveReason}.`;
  }
}

function createEmptyCounts(): Record<MoveClassification, number> {
  return {
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    book: 0,
    inaccuracy: 0,
    mistake: 0,
    miss: 0,
    blunder: 0,
  };
}

/**
 * Runs a full Chess.com-style Game Review across all moves using REAL Stockfish 19 NNUE (MultiPV=2)
 * + local 3,865 ECO Opening Book. Strictly deterministic from Stockfish evals — zero hallucination!
 */
export async function runFullGameReview(
  movesSan: string[],
  startFen?: string,
  options?: {
    depth?: number;
    language?: AppLanguage;
    onProgress?: (currentPly: number, totalPlies: number, latestMove?: ReviewedMove) => void;
    signal?: { aborted: boolean };
  }
): Promise<GameReviewSummary> {
  const chess = new Chess(startFen || undefined);
  const totalPlies = movesSan.length;
  const searchDepth = options?.depth ?? 12; // Stockfish 19 depth 12 (~2900+ Elo, fast ~180ms/ply)
  const language: AppLanguage = options?.language ?? 'en';

  // Step 1: Collect every position FEN and move details upfront
  const positions: Array<{
    ply: number;
    san: string;
    uci: string;
    from: string;
    to: string;
    color: PieceColor;
    fenBefore: string;
    fenAfter: string;
    legalCount: number;
  }> = [];

  for (let i = 0; i < totalPlies; i++) {
    const fenBefore = chess.fen();
    const legalCount = chess.moves().length;
    const mv = chess.move(movesSan[i]);
    if (!mv) break;
    positions.push({
      ply: i + 1,
      san: mv.san,
      uci: `${mv.from}${mv.to}${mv.promotion || ''}`,
      from: mv.from,
      to: mv.to,
      color: mv.color,
      fenBefore,
      fenAfter: chess.fen(),
      legalCount,
    });
  }

  if (positions.length === 0) {
    return {
      moves: [],
      whiteAccuracy: 0,
      blackAccuracy: 0,
      whiteEstimatedElo: 0,
      blackEstimatedElo: 0,
      whitePhases: { opening: null, middlegame: null, endgame: null },
      blackPhases: { opening: null, middlegame: null, endgame: null },
      counts: { w: createEmptyCounts(), b: createEmptyCounts() },
    };
  }

  // Step 2: Evaluate all N+1 unique FEN positions with real Stockfish 19 Full NNUE (MultiPV=2)
  const allFens = [positions[0].fenBefore, ...positions.map((p) => p.fenAfter)];
  const evalCache = await evaluateFensBatchParallel(allFens, {
    depth: searchDepth,
    multiPv: 2,
    timeMs: searchDepth >= 18 ? 1400 : searchDepth >= 16 ? 950 : searchDepth >= 14 ? 650 : 420,
    signal: options?.signal,
    onItemDone: (doneCount, totalCount) => {
      const mapped = Math.min(positions.length, Math.max(0, doneCount - 1));
      options?.onProgress?.(mapped, Math.max(1, totalCount - 1));
    },
  });

  if (options?.signal?.aborted) {
    return {
      moves: [],
      whiteAccuracy: 0,
      blackAccuracy: 0,
      whiteEstimatedElo: 0,
      blackEstimatedElo: 0,
      whitePhases: { opening: null, middlegame: null, endgame: null },
      blackPhases: { opening: null, middlegame: null, endgame: null },
      counts: { w: createEmptyCounts(), b: createEmptyCounts() },
    };
  }

  const reviewedMoves: ReviewedMove[] = [];
  const counts = {
    w: createEmptyCounts(),
    b: createEmptyCounts(),
  };

  let inBookPhase = !startFen;

  for (let i = 0; i < positions.length; i++) {
    const pos = positions[i];
    const linesBefore = evalCache[i] ?? [];
    const linesAfter = evalCache[i + 1] ?? [];

    const bestBefore = linesBefore[0];
    const secondBefore = linesBefore[1];
    const bestAfter = linesAfter[0];

    const evalBeforeCp = bestBefore?.scoreCp ?? 0;
    const evalBeforeMate = bestBefore?.mate;
    const evalAfterCp = bestAfter?.scoreCp ?? 0;
    const evalAfterMate = bestAfter?.mate;

    const bestMoveUci = bestBefore?.pv[0] ?? pos.uci;
    const bestMoveSan = bestBefore?.sanPv?.[0] ?? pos.san;

    // Win% from mover's perspective
    const whiteWinBefore = cpToWhiteWinPct(evalBeforeCp, evalBeforeMate);
    const whiteWinAfter = cpToWhiteWinPct(evalAfterCp, evalAfterMate);
    const winPctBefore = pos.color === 'w' ? whiteWinBefore : 100 - whiteWinBefore;
    const winPctAfter = pos.color === 'w' ? whiteWinAfter : 100 - whiteWinAfter;

    const epLoss = Math.max(0, (winPctBefore - winPctAfter) / 100);
    const moverEvalBefore = pos.color === 'w' ? evalBeforeCp : -evalBeforeCp;
    const moverEvalAfter = pos.color === 'w' ? evalAfterCp : -evalAfterCp;

    // Check official 3,865 ECO Opening Book for Book moves (only while still continuously in book, <= ply 20)
    let openingName: string | undefined;
    let isBookMove = false;
    if (inBookPhase && pos.ply <= 20) {
      const bookEntry = await lookupLocalEcoBook(pos.fenAfter);
      if (bookEntry && (bookEntry.opening || bookEntry.moves.length > 0)) {
        isBookMove = epLoss <= 0.05;
        openingName = bookEntry.opening?.name;
      } else {
        inBookPhase = false;
      }
    }

    // Second-best move Win% gap (for Great Move uniqueness check)
    let secondBestGap = 0;
    if (secondBefore) {
      const secondWhiteWin = cpToWhiteWinPct(secondBefore.scoreCp, secondBefore.mate);
      const secondMoverWin = pos.color === 'w' ? secondWhiteWin : 100 - secondWhiteWin;
      secondBestGap = Math.max(0, (winPctBefore - secondMoverWin) / 100);
    }

    const playedIsBest = pos.uci === bestMoveUci;

    // Strict Chess.com move classification hierarchy (calibrated to Expected Points & MultiPV gap)
    let classification: MoveClassification;

    if (isBookMove) {
      classification = 'book';
    } else if (
      (playedIsBest || epLoss <= 0.01) &&
      pos.legalCount > 1 &&
      winPctBefore > 25 &&
      winPctBefore < 85 &&
      winPctAfter >= 55 &&
      isGenuinePieceSacrifice(pos.fenBefore, pos.fenAfter, pos.from, pos.to, pos.color)
    ) {
      classification = 'brilliant';
    } else if (
      (playedIsBest || epLoss <= 0.015) &&
      pos.legalCount > 1 &&
      secondBestGap >= 0.1 &&
      moverEvalBefore < 650 &&
      moverEvalAfter >= -50
    ) {
      classification = 'great';
    } else if (playedIsBest || epLoss <= 0.005) {
      classification = 'best';
    } else if (epLoss <= 0.025) {
      classification = 'excellent';
    } else if (epLoss <= 0.06) {
      classification = 'good';
    } else if (epLoss <= 0.11) {
      classification = 'inaccuracy';
    } else if (
      // Chess.com "Miss": had a decisive winning opportunity (>= 80% win or mate), failed to convert, yet position is still not lost (>= 45% win)
      winPctBefore >= 80 &&
      winPctAfter >= 45 &&
      epLoss >= 0.14 &&
      !playedIsBest
    ) {
      classification = 'miss';
    } else if (epLoss <= 0.22) {
      classification = 'mistake';
    } else {
      classification = 'blunder';
    }

    const accuracy =
      classification === 'book' ||
      classification === 'brilliant' ||
      classification === 'great' ||
      classification === 'best'
        ? 100
        : computeMoveAccuracy(winPctBefore, winPctAfter);

    counts[pos.color][classification] += 1;

    // Build full best-line PV (for Chess.com "Tunjukkan / Show Moves" live board animation!)
    const rawBestUci = (playedIsBest ? bestAfter?.pv : bestBefore?.pv) ?? [];
    const rawBestSan = (playedIsBest ? bestAfter?.sanPv : bestBefore?.sanPv) ?? [];
    const bestLineUci = rawBestUci.slice(0, 6);
    const bestLineSan = rawBestSan.slice(0, 6);

    const bestMoveReason = describeMoveIntent(pos.fenBefore, bestMoveUci, language);

    // If blunder/mistake, explain opponent's refutation move from fenAfter!
    let punishmentNote: string | undefined;
    if (
      (classification === 'blunder' || classification === 'mistake') &&
      bestAfter?.pv[0] &&
      bestAfter?.sanPv?.[0]
    ) {
      const oppRefSan = bestAfter.sanPv[0];
      const oppRefIntent = describeMoveIntent(pos.fenAfter, bestAfter.pv[0], language);
      punishmentNote =
        language === 'en'
          ? `allowing the opponent to reply ${oppRefSan} (${oppRefIntent})`
          : `membiarkan lawan membalas ${oppRefSan} (${oppRefIntent})`;
    }

    const prevWasBook = i > 0 && reviewedMoves[i - 1]?.classification === 'book';
    const isKeyMoment =
      ['brilliant', 'great', 'blunder', 'miss', 'mistake'].includes(classification) ||
      (classification === 'inaccuracy' && epLoss >= 0.085) ||
      (prevWasBook && classification !== 'book');

    const reviewed: ReviewedMove = {
      ply: pos.ply,
      san: pos.san,
      uci: pos.uci,
      from: pos.from,
      to: pos.to,
      color: pos.color,
      fenBefore: pos.fenBefore,
      fenAfter: pos.fenAfter,
      evalBeforeCp,
      evalBeforeMate,
      evalAfterCp,
      evalAfterMate,
      bestMoveUci,
      bestMoveSan,
      bestLineUci,
      bestLineSan,
      bestMoveReason,
      isKeyMoment,
      secondBestCp: secondBefore?.scoreCp,
      winPctBefore,
      winPctAfter,
      epLoss,
      accuracy,
      classification,
      comment: buildMoveComment(
        classification,
        pos.san,
        bestMoveSan,
        evalAfterCp,
        evalAfterMate,
        openingName,
        bestMoveReason,
        punishmentNote,
        language
      ),
      openingName,
    };

    reviewedMoves.push(reviewed);
    options?.onProgress?.(i + 1, positions.length, reviewed);
  }

  // CAPS2-calibrated accuracy: 50% volatility-weighted mean + 50% harmonic mean
  // (penalizes blunders & mistakes realistically instead of inflated simple arithmetic average)
  const computeSideAccuracy = (side: PieceColor): number => {
    const sideMoves = reviewedMoves.filter((m) => m.color === side);
    if (sideMoves.length === 0) return 0;

    // Sliding-window volatility weights from White Win% series
    const winSeries = reviewedMoves.map((m) => cpToWhiteWinPct(m.evalAfterCp, m.evalAfterMate));
    const windowSize = Math.max(2, Math.min(8, Math.round(reviewedMoves.length / 8)));

    let weightedSum = 0;
    let weightTotal = 0;
    let harmonicDenom = 0;

    for (const m of sideMoves) {
      const idx = m.ply - 1;
      const start = Math.max(0, idx - Math.floor(windowSize / 2));
      const end = Math.min(winSeries.length, start + windowSize);
      const slice = winSeries.slice(start, end);
      const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
      const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / slice.length;
      const stdDev = Math.sqrt(variance);
      const weight = Math.max(0.5, Math.min(12, stdDev));

      weightedSum += m.accuracy * weight;
      weightTotal += weight;
      harmonicDenom += 1 / Math.max(8, m.accuracy);
    }

    const weightedMean = weightTotal > 0 ? weightedSum / weightTotal : 0;
    const harmonicMean = sideMoves.length / harmonicDenom;
    const blended = 0.5 * weightedMean + 0.5 * harmonicMean;
    return Math.round(Math.max(0, Math.min(100, blended)) * 10) / 10;
  };

  const whiteAccuracy = computeSideAccuracy('w');
  const blackAccuracy = computeSideAccuracy('b');

  // Chess.com-style Estimated Game Elo curve derived from game accuracy & blunder discipline
  const estimateElo = (acc: number, side: PieceColor): number => {
    const blunders = counts[side].blunder;
    const mistakes = counts[side].mistake;
    // Map accuracy 40..99% -> ~300..2600 Elo, adjusted for blunder count
    const base = 250 + Math.pow(Math.max(0, acc - 25) / 75, 1.85) * 2350;
    const penalty = blunders * 95 + mistakes * 35;
    const rounded = Math.round(Math.max(200, Math.min(2800, base - penalty)) / 50) * 50;
    return rounded;
  };

  // Phase-by-phase accuracy breakdown (Opening / Middlegame / Endgame)
  const countNonPawnMaterialTotal = (fen: string): number => {
    const ch = new Chess(fen);
    let total = 0;
    for (const row of ch.board()) {
      for (const sq of row) {
        if (!sq || sq.type === 'p' || sq.type === 'k') continue;
        total += PIECE_VAL[sq.type] ?? 0;
      }
    }
    return total;
  };

  const computePhaseAccuracies = (side: PieceColor): PhaseAccuracy => {
    const openingMoves: ReviewedMove[] = [];
    const midMoves: ReviewedMove[] = [];
    const endMoves: ReviewedMove[] = [];

    for (const m of reviewedMoves) {
      if (m.color !== side) continue;
      const nonPawnMat = countNonPawnMaterialTotal(m.fenBefore);
      if (m.ply <= 16 && nonPawnMat >= 44) {
        openingMoves.push(m);
      } else if (nonPawnMat <= 24) {
        endMoves.push(m);
      } else {
        midMoves.push(m);
      }
    }

    const avgOrNull = (list: ReviewedMove[]) =>
      list.length === 0
        ? null
        : Math.round((list.reduce((s, x) => s + x.accuracy, 0) / list.length) * 10) / 10;

    return {
      opening: avgOrNull(openingMoves),
      middlegame: avgOrNull(midMoves),
      endgame: avgOrNull(endMoves),
    };
  };

  return {
    moves: reviewedMoves,
    whiteAccuracy,
    blackAccuracy,
    whiteEstimatedElo: estimateElo(whiteAccuracy, 'w'),
    blackEstimatedElo: estimateElo(blackAccuracy, 'b'),
    whitePhases: computePhaseAccuracies('w'),
    blackPhases: computePhaseAccuracies('b'),
    counts,
  };
}

/**
 * Exports an annotated PGN with Chess.com NAG symbols (!!, !, ?!, ?, ??) and Stockfish eval comments.
 */
export function exportAnnotatedPgn(
  summary: GameReviewSummary,
  headerTitle = 'OpenChess Game Review',
  language: AppLanguage = 'en',
  meta?: {
    white?: string;
    black?: string;
    whiteRating?: number;
    blackRating?: number;
    openingName?: string;
    eco?: string;
  }
): string {
  const symMap: Partial<Record<MoveClassification, string>> = {
    brilliant: '!!',
    great: '!',
    inaccuracy: '?!',
    mistake: '?',
    miss: '?',
    blunder: '??',
  };

  const tokens: string[] = [
    `[Event "${headerTitle}"]`,
    `[Site "https://openchess-seven.vercel.app"]`,
    `[White "${meta?.white || 'White'}"]`,
    `[Black "${meta?.black || 'Black'}"]`,
    ...(meta?.whiteRating ? [`[WhiteElo "${meta.whiteRating}"]`] : []),
    ...(meta?.blackRating ? [`[BlackElo "${meta.blackRating}"]`] : []),
    ...(meta?.eco ? [`[ECO "${meta.eco}"]`] : []),
    ...(meta?.openingName ? [`[Opening "${meta.openingName}"]`] : []),
    `[Annotator "OpenChess Stockfish 19"]`,
    `[WhiteAccuracy "${summary.whiteAccuracy.toFixed(1)}%"]`,
    `[BlackAccuracy "${summary.blackAccuracy.toFixed(1)}%"]`,
    '',
  ];

  const body: string[] = [];
  for (const m of summary.moves) {
    const moveNum = m.ply % 2 === 1 ? `${Math.ceil(m.ply / 2)}. ` : '';
    const sym = symMap[m.classification] ?? '';
    const evalStr = formatEvalScore(m.evalAfterCp, m.evalAfterMate, language);
    const label = getClassificationLabel(m.classification, language);
    body.push(`${moveNum}${m.san}${sym} {[%eval ${evalStr}] ${label}}`);
  }

  return `${tokens.join('\n')}\n${body.join(' ')}\n`;
}
