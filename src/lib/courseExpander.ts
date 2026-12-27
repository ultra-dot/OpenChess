import { Chess } from 'chess.js';
import type { AppLanguage, Course, DepthLevel, EcoOpening, MoveAnnotation, OpeningLine } from '../types/chess';
import { evaluateFenAsync } from './engine';

interface CourseEcoRule {
  nameIncludes: string[];
  requiredPrefix?: string[];
  exclude?: string[];
  maxTotalLines: number;
}

const COURSE_ECO_RULES: Record<string, CourseEcoRule> = {
  'italian-game': {
    nameIncludes: ['italian game'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    maxTotalLines: 150,
  },
  'london-system': {
    nameIncludes: ['london'],
    requiredPrefix: ['d4'],
    maxTotalLines: 40,
  },
  'fried-liver': {
    nameIncludes: ['two knights defense', 'fried liver', 'traxler', 'polerio'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'],
    maxTotalLines: 65,
  },
  'vienna-gambit': {
    nameIncludes: ['vienna'],
    requiredPrefix: ['e4', 'e5', 'Nc3'],
    maxTotalLines: 70,
  },
  'ruy-lopez': {
    nameIncludes: ['ruy lopez'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    maxTotalLines: 170,
  },
  'queens-gambit': {
    nameIncludes: ["queen's gambit"],
    requiredPrefix: ['d4', 'd5', 'c4'],
    maxTotalLines: 170,
  },
  'scotch-game': {
    nameIncludes: ['scotch'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'd4'],
    maxTotalLines: 80,
  },
  'kings-gambit': {
    nameIncludes: ["king's gambit"],
    requiredPrefix: ['e4', 'e5', 'f4'],
    maxTotalLines: 140,
  },
  'english-opening': {
    nameIncludes: ['english opening'],
    requiredPrefix: ['c4'],
    maxTotalLines: 140,
  },
  'caro-kann': {
    nameIncludes: ['caro-kann'],
    requiredPrefix: ['e4', 'c6'],
    maxTotalLines: 105,
  },
  'sicilian-defense': {
    nameIncludes: ['sicilian defense'],
    requiredPrefix: ['e4', 'c5'],
    maxTotalLines: 240,
  },
  'french-defense': {
    nameIncludes: ['french defense'],
    requiredPrefix: ['e4', 'e6'],
    maxTotalLines: 160,
  },
  'scandinavian-defense': {
    nameIncludes: ['scandinavian defense'],
    requiredPrefix: ['e4', 'd5'],
    maxTotalLines: 60,
  },
  'kings-indian': {
    nameIncludes: ["king's indian defense"],
    requiredPrefix: ['d4', 'Nf6'],
    maxTotalLines: 110,
  },
  'petroff-defense': {
    nameIncludes: ['russian game', 'petrov'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nf6'],
    maxTotalLines: 75,
  },
  'nimzo-indian': {
    nameIncludes: ['nimzo-indian'],
    requiredPrefix: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'],
    maxTotalLines: 95,
  },
  'slav-defense': {
    nameIncludes: ['slav defense'],
    requiredPrefix: ['d4', 'd5', 'c4', 'c6'],
    maxTotalLines: 105,
  },
  'catalan-opening': {
    nameIncludes: ['catalan'],
    maxTotalLines: 60,
  },
  'queens-indian': {
    nameIncludes: ["queen's indian"],
    maxTotalLines: 75,
  },
  'grunfeld-defense': {
    nameIncludes: ['grünfeld', 'grunfeld'],
    requiredPrefix: ['d4'],
    maxTotalLines: 110,
  },
  'dutch-defense': {
    nameIncludes: ['dutch defense'],
    requiredPrefix: ['d4', 'f5'],
    maxTotalLines: 80,
  },
  'pirc-defense': {
    nameIncludes: ['pirc defense'],
    requiredPrefix: ['e4', 'd6'],
    maxTotalLines: 70,
  },
  'alekhine-defense': {
    nameIncludes: ["alekhine's defense", 'alekhine defense'],
    requiredPrefix: ['e4', 'Nf6'],
    maxTotalLines: 75,
  },
  'philidor-defense': {
    nameIncludes: ['philidor defense'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'd6'],
    maxTotalLines: 55,
  },
  'reti-opening': {
    nameIncludes: ['réti opening', 'reti opening'],
    requiredPrefix: ['Nf3'],
    maxTotalLines: 65,
  },
  // Curated Community Courses ECO Expansion Rules (turns every popular community course into 15-85+ validated lines!)
  'comm-alien-gambit': {
    nameIncludes: ['alien gambit', 'caro-kann defense: tartakower', 'caro-kann defense: korchnoi'],
    requiredPrefix: ['e4', 'c6'],
    maxTotalLines: 32,
  },
  'comm-stafford-gambit': {
    nameIncludes: ['stafford gambit'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nf6'],
    maxTotalLines: 25,
  },
  'comm-jobava-london': {
    nameIncludes: ['jobava', 'rapport-jobava', 'veresov'],
    requiredPrefix: ['d4'],
    maxTotalLines: 35,
  },
  'comm-smith-morra': {
    nameIncludes: ['smith-morra'],
    requiredPrefix: ['e4', 'c5'],
    maxTotalLines: 45,
  },
  'comm-englund-gambit': {
    nameIncludes: ['englund gambit'],
    requiredPrefix: ['d4', 'e5'],
    maxTotalLines: 30,
  },
  'comm-traxler': {
    nameIncludes: ['traxler', 'two knights defense: ulvestad', 'two knights defense: fritz'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'],
    maxTotalLines: 30,
  },
  'comm-evans-gambit': {
    nameIncludes: ['evans gambit'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4'],
    maxTotalLines: 50,
  },
  'comm-danish-gambit': {
    nameIncludes: ['danish gambit', 'center game'],
    requiredPrefix: ['e4', 'e5', 'd4'],
    maxTotalLines: 30,
  },
  'comm-scotch-gambit': {
    nameIncludes: ['scotch gambit', 'göring gambit', 'goring gambit'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'd4'],
    maxTotalLines: 45,
  },
  'comm-halloween-gambit': {
    nameIncludes: ['halloween gambit', 'four knights game: scotch', 'four knights game: spanish'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6'],
    maxTotalLines: 25,
  },
  'comm-nakhmanson-gambit': {
    nameIncludes: ['scotch gambit: dubois', 'scotch gambit: haxo', 'two knights defense: modern bishop'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    maxTotalLines: 20,
  },
  'comm-tennison-gambit': {
    nameIncludes: ['tennison'],
    maxTotalLines: 15,
  },
  'comm-ponziani': {
    nameIncludes: ['ponziani'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'c3'],
    maxTotalLines: 35,
  },
  'comm-benoni-benko': {
    nameIncludes: ['benko gambit', 'benoni defense: modern'],
    requiredPrefix: ['d4', 'Nf6', 'c4', 'c5', 'd5'],
    maxTotalLines: 65,
  },
  'comm-budapest-gambit': {
    nameIncludes: ['budapest'],
    requiredPrefix: ['d4', 'Nf6', 'c4', 'e5'],
    maxTotalLines: 30,
  },
  'comm-albin-countergambit': {
    nameIncludes: ['albin countergambit'],
    requiredPrefix: ['d4', 'd5', 'c4', 'e5'],
    maxTotalLines: 25,
  },
  'comm-sicilian-najdorf': {
    nameIncludes: ['najdorf'],
    requiredPrefix: ['e4', 'c5'],
    maxTotalLines: 85,
  },
  'comm-accelerated-dragon': {
    nameIncludes: ['accelerated dragon'],
    requiredPrefix: ['e4', 'c5'],
    maxTotalLines: 45,
  },
  'comm-sicilian-kan': {
    nameIncludes: ['sicilian defense: kan'],
    requiredPrefix: ['e4', 'c5'],
    maxTotalLines: 40,
  },
  'comm-trompowsky': {
    nameIncludes: ['trompowsky'],
    requiredPrefix: ['d4', 'Nf6', 'Bg5'],
    maxTotalLines: 35,
  },
  'comm-latvian-gambit': {
    nameIncludes: ['latvian gambit'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'f5'],
    maxTotalLines: 35,
  },
  'comm-rousseau-blackburne': {
    nameIncludes: ['rousseau', 'blackburne shilling', 'italian game: anti-fried liver'],
    requiredPrefix: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    maxTotalLines: 20,
  },
  'comm-kings-indian-attack': {
    nameIncludes: ["king's indian attack"],
    maxTotalLines: 45,
  },
  'comm-colle-torre': {
    nameIncludes: ['colle system', 'torre attack'],
    requiredPrefix: ['d4'],
    maxTotalLines: 45,
  },
};

function generateSmartNote(
  san: string,
  from: string,
  to: string,
  piece: string,
  captured: string | undefined,
  isCheck: boolean,
  isLastMove: boolean,
  variationName: string,
  eco: string,
  lang: AppLanguage = 'en'
): string | undefined {
  const isEn = lang === 'en';
  const lowerVar = variationName.toLowerCase();
  if (isLastMove) {
    if (isEn) {
      const contextHint = lowerVar.includes('gambit')
        ? 'This gambit sacrifices material for attacking tempo and open lines.'
        : lowerVar.includes('exchange')
        ? 'This exchange simplifies the center and clarifies the pawn structure.'
        : lowerVar.includes('advance')
        ? 'The closed pawn structure grants space while creating counterplay targets at the base of the chain.'
        : lowerVar.includes('fianchetto') || lowerVar.includes('dragon')
        ? 'The fianchettoed Bishop controls the long diagonal as a key middlegame weapon.'
        : 'Your core pieces are now coordinated heading into the middlegame.';
      return `Typical ${variationName} (${eco}) position. ${
        isCheck
          ? `${san} delivers check with tempo! `
          : captured
          ? `Capturing ${san} on ${to} opens key lines. `
          : ''
      }${contextHint}`;
    }
    const contextHint = lowerVar.includes('gambit')
      ? 'Gambit ini mengorbankan materi demi tempo serangan dan garis terbuka.'
      : lowerVar.includes('exchange')
      ? 'Pertukaran ini menyederhanakan pusat dan membentuk struktur pion yang jelas.'
      : lowerVar.includes('advance')
      ? 'Struktur pion tertutup memberi keunggulan ruang sekaligus target serangan balik di dasar rantai pion.'
      : lowerVar.includes('fianchetto') || lowerVar.includes('dragon')
      ? 'Gajah fianchetto menguasai diagonal panjang sebagai senjata utama permainan tengah.'
      : 'Semua perwira utama kini terkoordinasi memasuki fase permainan tengah.';
    return `Posisi khas ${variationName} (${eco}). ${
      isCheck
        ? `Langkah ${san} memberi skak dengan tempo! `
        : captured
        ? `Pertukaran ${san} di ${to} membuka jalur strategis. `
        : ''
    }${contextHint}`;
  }
  if (san === 'O-O') {
    return isEn
      ? 'Castle kingside: tuck the King behind the pawns and bring the Rook into the center.'
      : 'Rokade pendek: amankan Raja di balik benteng pion dan hubungkan Benteng ke pusat.';
  }
  if (san === 'O-O-O') {
    return isEn
      ? 'Castle queenside: shelter the King while activating the Rook on the d-file.'
      : 'Rokade panjang: amankan Raja di sayap menteri sekaligus aktifkan Benteng di lajur d.';
  }
  if (isCheck) {
    return isEn
      ? `Sharp check ${san} gains tempo and disrupts your opponent’s coordination.`
      : `Langkah tajam ${san} memberi skak untuk merebut tempo dan mengganggu koordinasi lawan.`;
  }
  if (captured) {
    return isEn
      ? `Capture on ${to} (${san}) to open lines, trade active pieces, or keep central tension.`
      : `Makan di ${to} (${san}) untuk membuka garis, menyingkirkan perwira aktif, atau menjaga ketegangan pusat.`;
  }
  if (piece === 'p' && (to === 'd4' || to === 'e4' || to === 'd5' || to === 'e5')) {
    return isEn
      ? `Central pawn push ${san} to claim key space and open piece diagonals.`
      : `Dorongan pion pusat ${san} untuk memperebutkan ruang utama dan membuka diagonal perwira.`;
  }
  if (piece === 'p' && (to === 'c4' || to === 'c5' || to === 'f4' || to === 'f5')) {
    return isEn
      ? `Flank strike ${san} to challenge the opponent’s central pawn structure.`
      : `Serangan sayap ${san} untuk menantang struktur pusat lawan dari samping.`;
  }
  if (piece === 'p' && (to === 'g3' || to === 'g6' || to === 'b3' || to === 'b6')) {
    return isEn
      ? `Prepare the fianchetto with ${san} so the Bishop can dominate the long diagonal.`
      : `Persiapan fianchetto dengan ${san} agar Gajah dapat menguasai diagonal panjang.`;
  }
  if (piece === 'n' && (to === 'f3' || to === 'c3' || to === 'f6' || to === 'c6')) {
    return isEn
      ? `Develop the Knight to its natural square ${to} (${san}) controlling central squares.`
      : `Kembangkan Kuda ke petak alami ${to} (${san}) untuk mengontrol petak-petak pusat.`;
  }
  if (piece === 'b' && (to === 'c4' || to === 'b5' || to === 'f4' || to === 'c5' || to === 'b4' || to === 'g7' || to === 'g2' || to === 'b7' || to === 'b2')) {
    return isEn
      ? `Place the Bishop actively on the key diagonal ${to} (${san}) to pressure the opponent.`
      : `Tempatkan Gajah aktif di diagonal kunci ${to} (${san}) menekan posisi lawan.`;
  }
  if (piece === 'r' && (to === 'e1' || to === 'd1' || to === 'c1' || to === 'e8' || to === 'd8' || to === 'c8')) {
    return isEn
      ? `Activate the Rook to the central/half-open file on ${to} (${san}).`
      : `Aktifkan Benteng ke lajur pusat/semi-terbuka ${to} (${san}).`;
  }
  return isEn
    ? `Continue ${variationName} theory with ${san} (${from} to ${to}).`
    : `Lanjutkan teori ${variationName} dengan ${san} (${from} ke ${to}).`;
}

/**
 * Expands all 25 curated courses with real, validated, deduplicated Lichess CC0 ECO variations
 * (2,000+ total real opening lines distributed cleanly across Essentials / Advanced / Full Mastery).
 */
export function expandCoursesWithEco(
  baseCourses: Course[],
  ecoOpenings: EcoOpening[],
  lang: AppLanguage = 'en'
): Course[] {
  if (ecoOpenings.length === 0) return baseCourses;

  const parsedEcos = ecoOpenings.map((o) => {
    const sans = o.pgn
      .replace(/\d+\.(\.\.)?/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return { eco: o, sans, lowerName: o.name.toLowerCase(), key: sans.join(' ') };
  });

  return baseCourses.map((course) => {
    if (course.isCustom) return course;
    const rule = COURSE_ECO_RULES[course.id];
    if (!rule) return course;

    const existingKeys = new Set<string>(
      course.lines.map((l) => l.moves.map((m) => m.san).join(' '))
    );

    const candidates = parsedEcos.filter((item) => {
      if (item.sans.length < 5) return false;
      const matchesName = rule.nameIncludes.some((inc) => item.lowerName.includes(inc));
      if (!matchesName) return false;
      if (rule.exclude?.some((ex) => item.lowerName.includes(ex))) return false;
      if (rule.requiredPrefix) {
        if (item.sans.length < rule.requiredPrefix.length) return false;
        for (let i = 0; i < rule.requiredPrefix.length; i++) {
          if (item.sans[i] !== rule.requiredPrefix[i]) return false;
        }
      }
      if (existingKeys.has(item.key)) return false;
      return true;
    });

    // Deduplicate immediate 1-ply prefixes of longer variations
    const deduped = candidates.filter((c) => {
      for (const other of candidates) {
        if (
          other.key !== c.key &&
          other.sans.length > c.sans.length &&
          other.key.startsWith(c.key + ' ') &&
          other.sans.length <= c.sans.length + 1
        ) {
          return false;
        }
      }
      return true;
    });

    // Order practical core lines (6–10 plies) first for Essentials, then deeper variations for Advanced & Full
    deduped.sort((a, b) => {
      const scoreLen = (len: number) => Math.abs(len - 8);
      return scoreLen(a.sans.length) - scoreLen(b.sans.length) || a.eco.eco.localeCompare(b.eco.eco);
    });

    const slotsRemaining = Math.max(0, rule.maxTotalLines - course.lines.length);
    const chosen = deduped.slice(0, slotsRemaining);

    const extraLines: OpeningLine[] = [];

    for (let idx = 0; idx < chosen.length; idx++) {
      const item = chosen[idx];
      const ch = new Chess();
      const annotated: MoveAnnotation[] = [];
      let valid = true;

      for (let p = 0; p < item.sans.length; p++) {
        try {
          const mv = ch.move(item.sans[p]);
          if (!mv) {
            valid = false;
            break;
          }
          const isUserTurn = mv.color === course.color;
          const isLast = p === item.sans.length - 1;
          const shortVar = item.eco.name.includes(':')
            ? item.eco.name.split(':').slice(1).join(':').trim()
            : item.eco.name;

          annotated.push({
            san: mv.san,
            note:
              isUserTurn || isLast
                ? generateSmartNote(
                    mv.san,
                    mv.from,
                    mv.to,
                    mv.piece,
                    mv.captured,
                    ch.inCheck(),
                    isLast,
                    shortVar,
                    item.eco.eco,
                    lang
                  )
                : undefined,
          });
        } catch {
          valid = false;
          break;
        }
      }

      if (!valid || annotated.length < 4) continue;

      const totalIdx = course.lines.length + extraLines.length;
      const depth: DepthLevel =
        totalIdx < 24 ? 'essentials' : totalIdx < 60 ? 'advanced' : 'full';

      const cleanTitle = item.eco.name.includes(':')
        ? item.eco.name.split(':').slice(1).join(':').trim()
        : item.eco.name;

      extraLines.push({
        id: `eco-exp-${course.id}-${idx + 1}`,
        name: cleanTitle,
        depth,
        eco: item.eco.eco,
        moves: annotated,
      });
    }

    return {
      ...course,
      lines: [...course.lines, ...extraLines],
    };
  });
}

/**
 * Dynamically expands any short/1-line opening course into multiple practical branched variations
 * using local Stockfish 19 MultiPV (top opponent replies × best repertoire follow-up).
 */
export async function expandCourseWithStockfish(
  course: Course,
  onProgress?: (msg: string) => void,
  lang: AppLanguage = 'en'
): Promise<OpeningLine[]> {
  const isEn = lang === 'en';
  const baseLine = course.lines[0];
  if (!baseLine || baseLine.moves.length === 0) return [];

  const existingKeys = new Set<string>(
    course.lines.map((l) => l.moves.map((m) => m.san).join(' '))
  );

  const baseChess = new Chess();
  const baseSans: string[] = [];
  for (const m of baseLine.moves) {
    const mv = baseChess.move(m.san);
    if (!mv) break;
    baseSans.push(mv.san);
  }
  if (baseSans.length === 0 || baseChess.isGameOver()) return [];

  // Ensure branching starts from the opponent's turn if possible
  const startChess = new Chess(baseChess.fen());
  const startSans = [...baseSans];
  if (startChess.turn() === course.color && !startChess.isGameOver()) {
    onProgress?.(isEn ? 'Finding your main move (SF19)...' : 'Mencari langkah utama kamu (SF19)...');
    const bestOwn = await evaluateFenAsync(startChess.fen(), { depth: 12, multiPv: 1, timeMs: 450 });
    const uci = bestOwn[0]?.pv[0];
    if (uci && uci.length >= 4) {
      try {
        const mv = startChess.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4] || undefined,
        });
        if (mv) startSans.push(mv.san);
      } catch {
        // continue from base position
      }
    }
  }

  onProgress?.(
    isEn
      ? 'Finding top 4 opponent replies (SF19)...'
      : 'Mencari 4 balasan lawan paling populer (SF19)...'
  );
  const oppLines = await evaluateFenAsync(startChess.fen(), {
    depth: 11,
    multiPv: 4,
    timeMs: 700,
  });

  const generated: OpeningLine[] = [];
  const oppCandidates = oppLines
    .map((l) => l.pv[0])
    .filter((u): u is string => Boolean(u && u.length >= 4));

  for (let i = 0; i < oppCandidates.length; i++) {
    const oppUci = oppCandidates[i];
    const branchChess = new Chess(startChess.fen());
    const branchSans = [...startSans];
    let oppSan = '';
    try {
      const mv = branchChess.move({
        from: oppUci.slice(0, 2),
        to: oppUci.slice(2, 4),
        promotion: oppUci[4] || undefined,
      });
      if (!mv) continue;
      oppSan = mv.san;
      branchSans.push(mv.san);
    } catch {
      continue;
    }

    onProgress?.(
      isEn
        ? `Building branch ${i + 1}/${oppCandidates.length} (vs ${oppSan})...`
        : `Membangun cabang ${i + 1}/${oppCandidates.length} (vs ${oppSan})...`
    );

    // Get top 2 repertoire continuations + follow-up PV (up to 5 plies) from Stockfish 19
    const replyPvs = await evaluateFenAsync(branchChess.fen(), {
      depth: 12,
      multiPv: 2,
      timeMs: 600,
    });

    for (let r = 0; r < replyPvs.length; r++) {
      const pv = replyPvs[r]?.pv ?? [];
      if (pv.length === 0) continue;

      const lineChess = new Chess(branchChess.fen());
      const fullSans = [...branchSans];
      const maxExtend = Math.min(pv.length, 5);
      for (let k = 0; k < maxExtend; k++) {
        const u = pv[k];
        if (!u || u.length < 4 || lineChess.isGameOver()) break;
        try {
          const mv = lineChess.move({
            from: u.slice(0, 2),
            to: u.slice(2, 4),
            promotion: u[4] || undefined,
          });
          if (!mv) break;
          fullSans.push(mv.san);
        } catch {
          break;
        }
      }

      const key = fullSans.join(' ');
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);

      // Build annotated moves with Indonesian coach notes
      const replay = new Chess();
      const annotated: MoveAnnotation[] = [];
      let valid = true;
      const moveNum = Math.ceil((startSans.length + 1) / 2);
      const replySan = fullSans[branchSans.length] ?? '';
      const lineTitle =
        r === 0
          ? `${isEn ? 'SF19 Branch' : 'Cabang SF19'}: vs ${moveNum}${startChess.turn() === 'b' ? '...' : '.'}${oppSan} → ${replySan}`
          : `${isEn ? 'SF19 Alt' : 'Alternatif SF19'}: vs ${moveNum}${startChess.turn() === 'b' ? '...' : '.'}${oppSan} → ${replySan}`;

      for (let p = 0; p < fullSans.length; p++) {
        const mv = replay.move(fullSans[p]);
        if (!mv) {
          valid = false;
          break;
        }
        const isUserTurn = mv.color === course.color;
        const isLast = p === fullSans.length - 1;
        annotated.push({
          san: mv.san,
          note:
            p < baseLine.moves.length && baseLine.moves[p]?.note
              ? baseLine.moves[p].note
              : isUserTurn || isLast
              ? generateSmartNote(
                  mv.san,
                  mv.from,
                  mv.to,
                  mv.piece,
                  mv.captured,
                  replay.inCheck(),
                  isLast,
                  lineTitle,
                  course.eco,
                  lang
                )
              : undefined,
        });
      }

      if (!valid || annotated.length < baseSans.length + 1) continue;
      generated.push({
        id: `sf19-exp-${course.id}-${Date.now()}-${i}-${r}`,
        name: lineTitle,
        depth: r === 0 ? 'essentials' : 'advanced',
        eco: course.eco,
        moves: annotated,
      });
    }
  }

  return generated;
}
