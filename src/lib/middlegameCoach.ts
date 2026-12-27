import { Chess, type PieceSymbol, type Square } from 'chess.js';
import type { AppLanguage } from '../types/chess';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const PIECE_NAME_EN: Record<PieceSymbol, string> = {
  p: 'pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

const PIECE_NAME_ID: Record<PieceSymbol, string> = {
  p: 'pion',
  n: 'Kuda',
  b: 'Gajah',
  r: 'Benteng',
  q: 'Menteri',
  k: 'Raja',
};

const CENTER_SQUARES = new Set(['d4', 'e4', 'd5', 'e5', 'c4', 'c5', 'f4', 'f5']);
const CENTRAL_FILES = new Set(['c', 'd', 'e', 'f']);

function isFileOpenOrSemiOpen(chess: Chess, fileChar: string, color: 'w' | 'b'): 'open' | 'semi' | 'closed' {
  let ownPawn = false;
  let oppPawn = false;
  const board = chess.board();
  const fileIdx = fileChar.charCodeAt(0) - 97;
  if (fileIdx < 0 || fileIdx > 7) return 'closed';
  for (let r = 0; r < 8; r++) {
    const p = board[r][fileIdx];
    if (p && p.type === 'p') {
      if (p.color === color) ownPawn = true;
      else oppPawn = true;
    }
  }
  if (!ownPawn && !oppPawn) return 'open';
  if (!ownPawn && oppPawn) return 'semi';
  return 'closed';
}

export interface SuggestedMoveCoach {
  from: string;
  to: string;
  san: string;
  promotion?: string;
  reason: string;
  evalCp: number;
}

/**
 * Generates a crisp, real-chess explanation for WHY a Stockfish-recommended middlegame move
 * makes sense in the current FEN (zero generic boilerplate, 100% bilingual EN/ID).
 */
export function explainRecommendedMove(
  fen: string,
  uci: string,
  lang: AppLanguage = 'en'
): { from: string; to: string; san: string; promotion?: string; reason: string } | null {
  if (!uci || uci.length < 4) return null;
  const isEn = lang === 'en';
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promotion = uci[4] || undefined;

  let ch: Chess;
  try {
    ch = new Chess(fen);
  } catch {
    return null;
  }

  const moverColor = ch.turn();
  const backRank = moverColor === 'w' ? '1' : '8';
  const oppBackRank = moverColor === 'w' ? '8' : '1';
  const seventhRank = moverColor === 'w' ? '7' : '2';

  let mv;
  try {
    mv = ch.move({ from, to, promotion });
  } catch {
    return null;
  }
  if (!mv) return null;

  const pieceName = isEn ? PIECE_NAME_EN[mv.piece] : PIECE_NAME_ID[mv.piece];
  const capName = mv.captured ? (isEn ? PIECE_NAME_EN[mv.captured] : PIECE_NAME_ID[mv.captured]) : '';

  // 1. Checkmate
  if (ch.isCheckmate()) {
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Play ${mv.san} — forced checkmate!`
        : `Mainkan ${mv.san} — skakmat langsung!`,
    };
  }

  // 2. Promotion
  if (mv.promotion) {
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Push ${mv.san} to promote your passed pawn!`
        : `Dorong ${mv.san} untuk mempromosikan pion bebasmu!`,
    };
  }

  // 3. Castling
  if (mv.flags.includes('k')) {
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? 'Castle kingside (O-O) to tuck your King to safety and bring your Rook into play.'
        : 'Rokade pendek (O-O) untuk mengamankan Raja sekaligus mengaktifkan Benteng.',
    };
  }
  if (mv.flags.includes('q')) {
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? 'Castle queenside (O-O-O) to shelter your King and aim your Rook straight down the d-file.'
        : 'Rokade panjang (O-O-O) untuk mengamankan Raja dan langsung mengaktifkan Benteng di lajur d.',
    };
  }

  // 4. Captures
  if (mv.captured) {
    const oppCanRecapture = ch
      .moves({ verbose: true })
      .some((reply) => reply.to === to && reply.captured);
    const valDiff = PIECE_VALUES[mv.captured] - PIECE_VALUES[mv.piece];

    if (!oppCanRecapture) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Capture the undefended ${capName} on ${to} (${mv.san}) to win clean material.`
          : `Tangkap ${capName} yang tidak terjaga di ${to} (${mv.san}) untuk menang materi bersih.`,
      };
    }
    if (valDiff > 0) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Play ${mv.san} to win material by capturing the higher-value ${capName} on ${to}.`
          : `Mainkan ${mv.san} untuk menang materi dengan memakan ${capName} bernilai lebih tinggi di ${to}.`,
      };
    }
    if (ch.inCheck()) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Play ${mv.san} — capture with check to keep the initiative.`
          : `Mainkan ${mv.san} — makan sambil skak untuk memegang inisiatif.`,
      };
    }
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Trade on ${to} (${mv.san}) to open lines and improve your piece coordination.`
        : `Tukar di ${to} (${mv.san}) untuk membuka jalur dan memperbaiki koordinasi perwira.`,
    };
  }

  // 5. Check (non-capture)
  if (ch.inCheck()) {
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Give check with ${mv.san} to seize the initiative and disrupt the opponent's king.`
        : `Berikan skak lewat ${mv.san} untuk merebut inisiatif dan mengganggu Raja lawan.`,
    };
  }

  // 6. Developing a minor piece off the back rank
  if ((mv.piece === 'n' || mv.piece === 'b') && from[1] === backRank) {
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Develop your ${pieceName} to ${to} (${mv.san}) to control central squares and connect your rooks.`
        : `Kembangkan ${pieceName} ke ${to} (${mv.san}) untuk menguasai pusat dan menghubungkan Benteng.`,
    };
  }

  // 7. Rook to 7th rank or open / central file
  if (mv.piece === 'r') {
    if (to[1] === seventhRank) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Invade the 7th rank with ${mv.san} to tie down the opponent's pawns and king.`
          : `Masuk ke baris ke-7 dengan ${mv.san} untuk menekan pion dan Raja lawan.`,
      };
    }
    const fileState = isFileOpenOrSemiOpen(ch, to[0], moverColor);
    if (fileState === 'open') {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Place your Rook on the open ${to[0]}-file (${mv.san}) to fight for control of the board.`
          : `Tempatkan Benteng di lajur terbuka ${to[0]} (${mv.san}) untuk menguasai papan.`,
      };
    }
    if (fileState === 'semi' || CENTRAL_FILES.has(to[0])) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Centralize your Rook on ${to} (${mv.san}) to support your central pawns and prepare a break.`
          : `Sentralisasi Benteng ke ${to} (${mv.san}) untuk menopang pusat dan menyiapkan dobrakan.`,
      };
    }
  }

  // 8. Pawn breaks & space pushes
  if (mv.piece === 'p') {
    if (CENTER_SQUARES.has(to)) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Push ${mv.san} to claim central space and open lines for your pieces.`
          : `Dorong ${mv.san} untuk merebut ruang pusat dan membuka jalur perwira.`,
      };
    }
    if ((to === 'h3' || to === 'a3' || to === 'h6' || to === 'a6') && (from[1] === '2' || from[1] === '7')) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Play ${mv.san} as useful prophylaxis — stopping pins and creating breathing room.`
          : `Mainkan ${mv.san} sebagai langkah pencegahan — menghentikan pin dan memberi ruang napas.`,
      };
    }
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Advance ${mv.san} to gain space and restrict the opponent's pieces.`
        : `Majukan ${mv.san} untuk menambah ruang dan membatasi gerak perwira lawan.`,
    };
  }

  // 9. Queen connecting rooks / activating
  if (mv.piece === 'q') {
    if (from[1] === backRank) {
      return {
        from,
        to,
        san: mv.san,
        promotion: mv.promotion,
        reason: isEn
          ? `Activate your Queen to ${to} (${mv.san}) to connect your rooks and support your plan.`
          : `Aktifkan Menteri ke ${to} (${mv.san}) untuk menghubungkan kedua Benteng dan mendukung rencanamu.`,
      };
    }
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Reposition your Queen to ${to} (${mv.san}) to increase pressure on key squares.`
        : `Pindahkan Menteri ke ${to} (${mv.san}) untuk menambah tekanan pada petak-petak penting.`,
    };
  }

  // 10. Knight / Bishop improvement or King centralization
  if (mv.piece === 'k') {
    const isEndgameish =
      ch.board().flat().filter((p) => p && p.type !== 'p' && p.type !== 'k').length <= 6;
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEndgameish
        ? isEn
          ? `Activate your King to ${to} (${mv.san}) — an active King is decisive in the endgame.`
          : `Aktifkan Raja ke ${to} (${mv.san}) — Raja aktif sangat menentukan menuju endgame.`
        : isEn
        ? `Tuck your King safely to ${to} (${mv.san}) away from potential checks.`
        : `Amankan posisi Raja ke ${to} (${mv.san}) agar terhindar dari ancaman skak.`,
    };
  }

  // Check if piece lands in opponent's half (outpost / active square)
  const inOppHalf =
    (moverColor === 'w' && parseInt(to[1], 10) >= 5) ||
    (moverColor === 'b' && parseInt(to[1], 10) <= 4);
  if (inOppHalf && to[1] !== oppBackRank) {
    return {
      from,
      to,
      san: mv.san,
      promotion: mv.promotion,
      reason: isEn
        ? `Place your ${pieceName} actively on ${to} (${mv.san}) to exert pressure in the opponent's camp.`
        : `Tempatkan ${pieceName} secara aktif di ${to} (${mv.san}) untuk menekan wilayah lawan.`,
    };
  }

  return {
    from,
    to,
    san: mv.san,
    promotion: mv.promotion,
    reason: isEn
      ? `Improve your ${pieceName} to ${to} (${mv.san}) to strengthen your position.`
      : `Perbaiki posisi ${pieceName} ke ${to} (${mv.san}) untuk memperkuat koordinasi.`,
  };
}

/**
 * Formats a concise, helpful blunder/mistake warning when the player deviates badly
 * during Guided Middlegame Coach mode.
 */
export function buildPlayoutMistakeMessage(
  playedSan: string,
  bestSan: string | undefined,
  cpDrop: number,
  refutationSan: string | undefined,
  lang: AppLanguage = 'en'
): string {
  const isEn = lang === 'en';
  const severity =
    cpDrop >= 220
      ? isEn
        ? 'Blunder!'
        : 'Blunder!'
      : cpDrop >= 130
      ? isEn
        ? 'Mistake!'
        : 'Kesalahan!'
      : isEn
      ? 'Careful!'
      : 'Hati-hati!';

  const refPart = refutationSan
    ? isEn
      ? ` It allows ${refutationSan}.`
      : ` Lawan bisa membalas ${refutationSan}.`
    : '';

  const bestPart = bestSan
    ? isEn
      ? ` Try stepping back and looking at ${bestSan}.`
      : ` Coba mundur 1 langkah dan pertimbangkan ${bestSan}.`
    : isEn
    ? ' Step back to try a stronger move.'
    : ' Mundur 1 langkah untuk mencoba rencana yang lebih kuat.';

  return `${severity} ${playedSan} ${
    isEn ? 'loses ground.' : 'melemahkan posisimu.'
  }${refPart}${bestPart}`;
}

export function extractSanFromUci(fen: string, uci: string | undefined): string | undefined {
  if (!uci || uci.length < 4) return undefined;
  try {
    const ch = new Chess(fen);
    const mv = ch.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
    return mv?.san;
  } catch {
    return undefined;
  }
}

export function isSameSquare(a: Square | string, b: Square | string): boolean {
  return a === b;
}
