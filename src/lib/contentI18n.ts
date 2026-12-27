import type {
  AppLanguage,
  BookChapter,
  ChessBook,
  Course,
  EndgameChallenge,
  MiddlegameChallenge,
  OpeningLine,
} from '../types/chess';
import { BUILTIN_LINE_EN } from './courseLinesBuiltinEn';
import { COMMUNITY_LINE_EN } from './courseLinesCommunityEn';

export interface CourseEn {
  title?: string;
  subtitle: string;
  description: string;
  keyIdeas: string[];
  author?: string;
}

export interface EndgameEn {
  title: string;
  hint: string;
  explanation: string;
}

export interface MiddlegameEn {
  title: string;
  hint: string;
  explanation: string;
}

export interface BookEn {
  title?: string;
  author?: string;
  year?: string;
  description: string;
}

export interface ChapterEn {
  title: string;
  subtitle: string;
  summary: string;
  source?: string;
  players?: {
    white?: string;
    black?: string;
    event?: string;
    result?: string;
  };
  takeaways: string[];
  moveNotes?: Record<number, string>;
  quizPrompts?: Record<number, string>;
}

// ============================================================================
// 1. BUILTIN COURSES (25) + COMMUNITY COURSES (24) = 49 COURSES
// ============================================================================
export const COURSE_EN: Record<string, CourseEn> = {
  // --- 25 Builtin Courses ---
  'italian-game': {
    subtitle: 'The most fundamental classical opening for White',
    description:
      'Seize the center from move one, aim your Bishop at the weak f7 square, and build a swift attack against the Black King. Ideal from beginners all the way to tournament players.',
    keyIdeas: [
      'Pressure Black’s weakest square on f7 with the c4 Bishop',
      'Prepare the central c3 and d4 pawn push to claim space',
      'Castle early for King safety and activate your Rook on the e-file',
    ],
  },
  'london-system': {
    subtitle: 'A rock-solid, easy-to-remember system against almost any Black reply',
    description:
      'A sturdy d4-e3-c3 pawn pyramid paired with an active dark-squared Bishop on f4. Ideal for beginners seeking healthy positions without memorizing hundreds of sharp tactical lines.',
    keyIdeas: [
      'Develop the Bishop to f4 BEFORE closing the diagonal with e3',
      'Build the solid c3-d4-e3 pawn pyramid to anchor the center',
      'Target the e5 outpost square for your Knight (Ne5)',
    ],
  },
  'fried-liver': {
    subtitle: 'The legendary Knight sacrifice on f7',
    description:
      'One of the deadliest weapons from 600 to 1600 Elo! Drag the Black King into the center with the Nxf7! sacrifice and hunt it down with your Queen and Knights.',
    keyIdeas: [
      'Attack f7 twice with Bc4 and Ng5',
      'If Black recaptures Nxd5?, immediately sacrifice with Nxf7!',
      'After Kxf7, play Qf3+ to pin the d5 Knight to the Black King',
    ],
  },
  'vienna-gambit': {
    subtitle: 'A sharp favorite of aggressive players after 1.e4 e5',
    description:
      'Develop your Knight to c3 before Nf3 so the f4 pawn can launch forward! Produces rapid f-file attacks and dangerous traps that regularly catch opponents off guard.',
    keyIdeas: [
      'Hold back the g1 Knight so the f4 pawn can challenge the center',
      'If Black accepts exf4, immediately push e5! to kick the f6 Knight',
      'Open the f-file after castling kingside for direct pressure on f7',
    ],
  },
  'ruy-lopez': {
    title: 'Ruy Lopez (Spanish Opening)',
    subtitle: 'The favorite opening of World Champions throughout history',
    description:
      'Pressure the c6 Knight defending Black’s e5 center pawn. The Ruy Lopez teaches pure chess strategy: piece maneuvering, long-term central control, and cumulative pressure.',
    keyIdeas: [
      'Pressure the defender of the e5 pawn with 3.Bb5',
      'Castle quickly, then prepare the central c3 and d4 break',
      'Use the classic Knight maneuver Nb1-d2-f1-g3 toward the kingside',
    ],
  },
  'queens-gambit': {
    subtitle: 'Offer the c4 pawn to dominate the center of the board',
    description:
      'Not a true gambit since Black cannot safely cling to the c4 pawn. Learn to systematically dismantle the QGD, QGA, and Slav Defense.',
    keyIdeas: [
      'Deflect Black’s d5 pawn from the center using 2.c4',
      'If Black captures dxc4, seize the full center with e4 or e3 + Bxc4',
      'Build lasting queenside pressure (minority attack) against the QGD',
    ],
  },
  'scotch-game': {
    subtitle: 'Rip open the center on move 3 with zero hesitation',
    description:
      'Revived by Garry Kasparov and Magnus Carlsen. With 3.d4, White immediately breaks the central tension to reach open, active positions.',
    keyIdeas: [
      'Break open the center early with 3.d4 before Black is ready',
      'Claim extra space with an unchallenged e4 pawn',
      'Develop rapidly and direct your pieces toward the kingside',
    ],
  },
  'caro-kann': {
    subtitle: 'The most solid, trap-proof defense against 1.e4',
    description:
      'Prepare 2...d5 supported by 1...c6 so your light-squared c8 Bishop never gets locked in! Extremely reliable, resilient against early attacks, and strong in the endgame.',
    keyIdeas: [
      'Support the d5 push with c6 to maintain a rock-solid center',
      'Develop the c8 Bishop to f5 or g4 BEFORE playing e6',
      'Counterattack White’s pawn chain using ...c5!',
    ],
  },
  'sicilian-defense': {
    subtitle: 'Black’s most ambitious weapon to play for a win against 1.e4',
    description:
      'Instead of mirroring White symmetrically with 1...e5, Black immediately creates an asymmetrical battle with 1...c5, trading a flank pawn for White’s central d4 pawn and counterattacking down the c-file.',
    keyIdeas: [
      'Fight for the d4 square from the flank with the c5 pawn',
      'Use the half-open c-file for your Rooks and queenside counterplay',
      'Keep a central pawn majority (d and e pawns) after ...cxd4',
    ],
  },
  'french-defense': {
    subtitle: 'A resilient defensive fortress with sharp ...c5 and ...f6 counterstrikes',
    description:
      'Lock down the center and undermine the base of White’s pawn chain on d4 with ...c5, ...Nc6, and ...Qb6. A classic defense that builds high-level pawn-structure mastery.',
    keyIdeas: [
      'Immediately strike the base of White’s d4 pawn chain with ...c5!',
      'Combine ...Nc6 and ...Qb6 to pressure both d4 and b2 at once',
      'Deploy ...f6 at the right moment to dismantle the head of the e5 chain',
    ],
  },
  'scandinavian-defense': {
    subtitle: 'Challenge 1.e4 immediately with 1...d5 on move one',
    description:
      'Highly practical for beginners because it forces White onto your turf from move one. Low theoretical burden with a compact, Caro-Kann-like pawn structure.',
    keyIdeas: [
      'Force a central trade on move 1 with 1...d5',
      'Retreat the Queen safely to a5 or d6 and build a solid c6-e6 wall',
      'Develop the c8 Bishop to f5 or g4 before closing in with ...e6',
    ],
  },
  'kings-indian': {
    subtitle: 'A dynamic hypermodern defense against 1.d4 and 1.c4',
    description:
      'Let White build a broad pawn center, tuck your King away with a Bg7 fianchetto and O-O, then unleash explosive counterplay in the center (...e5) and on the kingside (...f5-f4)!',
    keyIdeas: [
      'Universal setup against 1.d4: Nf6, g6, Bg7, d6, and O-O',
      'Strike at White’s center with the key ...e5! pawn break',
      'When the center closes (d5), launch a kingside pawn storm with ...f5-f4',
    ],
  },
  'kings-gambit': {
    subtitle: 'The most aggressive romantic gambit with the 2.f4! sacrifice',
    description:
      'Offer the f4 pawn on move 2 to deflect Black’s e5 pawn, open the f-file for your Rook after castling, and erect an explosive d4 + e4 center.',
    keyIdeas: [
      'Deflect the e5 pawn with 2.f4 to claim full central control with d4',
      'Open the f-file for a rapid Rook attack on the weak f7 square',
      'Play Nf3 first to prevent the disruptive ...Qh4+ check',
    ],
  },
  'english-opening': {
    subtitle: 'A flexible, strategic 1.c4 flank opening',
    description:
      'Control the d5 square from the flank on move one! A favorite of positional players who want to sidestep 1.e4 e5 theory and dominate the long a1-h8 diagonal with Bg2.',
    keyIdeas: [
      'Exert permanent control over d5 with c4, Nc3, and Bg2',
      'Play a Reversed Sicilian with an extra tempo in hand',
      'Stay flexible to transpose into d4 structures or expand on the queenside with b4',
    ],
  },
  'petroff-defense': {
    subtitle: 'A rock-solid counterattacking defense against 1.e4 e5 2.Nf3',
    description:
      'Instead of passively defending e5 with Nc6, counterattack White’s e4 pawn immediately with 2...Nf6! Ultra-dependable and trusted by top Grandmasters in World Championship matches.',
    keyIdeas: [
      'Counterattack e4 right away with 2...Nf6',
      'After 3.Nxe5, NEVER play 3...Nxe4? immediately — kick the Knight first with 3...d6!',
      'Achieve safe, symmetrical development completely free of Fried Liver traps',
    ],
  },
  'nimzo-indian': {
    subtitle: 'The most respected defense against 1.d4 via the 3...Bb4 pin',
    description:
      'Control the e4 square indirectly by pinning the c3 Knight! Teaches central square control, strategic doubled pawns, and swift counterplay.',
    keyIdeas: [
      'Pin the c3 Knight with 3...Bb4 so White cannot freely push e4',
      'Trade ...Bxc3 when favorable to saddle White with doubled pawns',
      'Castle quickly and strike the center with ...c5 and ...d5',
    ],
  },
  'slav-defense': {
    subtitle: 'A rock-solid 2...c6 defense against the Queen’s Gambit',
    description:
      'Support the d5 pawn with 2...c6 so your c8 Bishop remains free to emerge to f5 or g4 (like a Caro-Kann against 1.d4!). Solid and virtually free of weaknesses.',
    keyIdeas: [
      'Defend d5 with c6 so the light-squared c8 Bishop stays outside the pawn chain',
      'Wait for the right moment to capture ...dxc4 followed by ...b5 or ...Bf5',
      'Maintain a compact pawn structure that excels in the endgame',
    ],
  },
  'catalan-opening': {
    subtitle: 'The positional weapon of World Champions: d4 + c4 + g3 + Bg2',
    description:
      'Combine the Queen’s Gambit with a fianchettoed g2 Bishop slicing down the h1-a8 diagonal all game long. Notoriously tough for Black to neutralize at club and master levels.',
    keyIdeas: [
      'The Catalan Bishop on g2 applies relentless pressure against Black’s queenside',
      'Never fear temporarily gambiting the c4 pawn for long-term initiative',
      'Combine Nf3, O-O, and Qc2/Qa4 to recapture c4 with a superior position',
    ],
  },
  'queens-indian': {
    subtitle: 'Control the e4 square from afar with the queenside fianchetto 3...b6',
    description:
      'The natural companion to the Nimzo-Indian when White plays 3.Nf3! Fianchettoing on b7 controls e4 from long range with a super-flexible pawn structure.',
    keyIdeas: [
      'The b7 Bishop fires directly at the e4 center square and White’s kingside',
      'Combine ...Bb7, ...Be7, ...O-O, and timely ...c5 or ...d5 counterstrikes',
      'Stay rock-solid without creating structural pawn weaknesses',
    ],
  },
  'grunfeld-defense': {
    subtitle: 'Shatter White’s broad center with 3...d5! and the g7 Bishop',
    description:
      'The hypermodern weapon of Garry Kasparov and Peter Svidler! Invite White to build a massive d4+e4 center, then bombard it with ...Bg7, ...c5, ...Nc6, and ...Qa5.',
    keyIdeas: [
      'Challenge the center immediately on move 3 with 3...d5!',
      'Trade ...Nxc3 and attack White’s center with ...c5 and ...Bg7',
      'Create a dangerous queenside passed pawn for endgame dominance',
    ],
  },
  'dutch-defense': {
    subtitle: 'An asymmetrical kingside counterattack with 1...f5 against 1.d4',
    description:
      'Fight for the e4 square from the flank on move one with 1...f5! Ideal for players who dislike passive positions and want immediate kingside attacking chances (Leningrad or Stonewall).',
    keyIdeas: [
      'Claim control over e4 from move one with 1...f5',
      'Choose between the dynamic Leningrad (g6-Bg7-d6) or solid Stonewall (d5-e6-c6)',
      'Activate the f8 Rook along the half-open f-file after castling kingside',
    ],
  },
  'pirc-defense': {
    subtitle: 'A dynamic King’s Indian-style system against 1.e4',
    description:
      'Invite White to establish a d4+e4 center, then counterattack from the flanks with ...Nf6, ...g6, ...Bg7, ...O-O, and sharp ...c5 or ...e5 breaks!',
    keyIdeas: [
      'Universal setup against 1.e4: d6, Nf6, g6, Bg7, and O-O',
      'Undermine White’s center with ...c5 or ...e5 at the right moment',
      'Pairs seamlessly if you already play the King’s Indian Defense against 1.d4',
    ],
  },
  'alekhine-defense': {
    subtitle: 'Provoke White’s pawns into overextending with 1...Nf6!',
    description:
      'Alexander Alekhine’s classic provocation! Attack e4 on move one to lure White’s pawns too far forward, turning them into prime targets for counterattack.',
    keyIdeas: [
      'Provoke 2.e5 and maneuver the Knight along f6-d5-b6',
      'Chip away at White’s overextended pawn chain with ...d6 and ...c5',
      'Great for surprising 1.e4 players who rely on memorized mainstream lines',
    ],
  },
  'philidor-defense': {
    subtitle: 'A sturdy, practical 2...d6 defense against 1.e4 e5',
    description:
      'Solidify e5 with the d6 pawn—sidestepping all Ruy Lopez, Italian, and Fried Liver theory! With the Hanham setup (Nd7 + Nf6 + Be7 + c6), Black’s position is remarkably resilient and dangerous.',
    keyIdeas: [
      'Avoid the Ruy Lopez and Fried Liver with the compact 2...d6',
      'Use the Hanham setup (Nf6, Nbd7, Be7, O-O, c6) to fortify the e5 stronghold',
      'Seek active counterplay with ...b5 on the queenside or ...f5 on the kingside',
    ],
  },
  'reti-opening': {
    subtitle: 'A flexible hypermodern 1.Nf3 opening controlling the center from afar',
    description:
      'Develop the f3 Knight first without committing to e4 or d4! Easily transposes into the Catalan, English, or King’s Indian Attack with maximum flexibility.',
    keyIdeas: [
      'Delay central pawn commitments with 1.Nf3 and strike d5 with 2.c4',
      'Pair with a g3 + Bg2 fianchetto for long-term diagonal pressure',
      'Perfect for strategic players who love steering opponents out of book theory',
    ],
  },

  // --- 24 Community Courses ---
  'comm-alien-gambit': {
    subtitle: 'The wildest, deadliest 6.Nxf7!? Knight sacrifice against the Caro-Kann',
    author: 'Community · Witty_Alien Style',
    description:
      'A complete Alien Gambit repertoire (1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7!?) covering 22 practical variations: the main 7...Bg4? 8.Ne5+! trap, every King response after 6...Kxf7, declined lines 6...Qd5/Qc7, early deviations 5...Bf5/e6, and the Bonjour Alien vs. the French.',
    keyIdeas: [
      'Sacrifice the Knight on f7 (6.Nxf7!?) to drag the Black King into the open and seize light-square control.',
      'After 7.Nf3, primary threats include Ne5+ followed by Bc4+, Qe2/Qd3, and fast castling to blast open the e- and f-files.',
      'Memorize the instant punishment 7...Bg4? 8.Ne5+!, immediately winning back the g4 Bishop while wrecking Black’s King.',
    ],
  },
  'comm-stafford-gambit': {
    subtitle: 'A lightning-fast trappy gambit for Black against the Petroff (3...Nc6!)',
    author: 'Community · Eric Rosen Style',
    description:
      'The legendary blitz weapon 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6! packed with checkmate traps ("Oh no, my Queen!"), Bc5 pressure on f2, and ...h5-...Ng4 attacks that crush unprepared White players.',
    keyIdeas: [
      'Gambit a pawn with 3...Nc6 4.Nxc6 dxc6! to open both Bishop diagonals and the d-file instantly.',
      'Know the "Oh no, my Queen!" trap when White pins with Bg5 and allows ...Nxe4! 7.Bxd8 Bxf2+ 8.Ke2 Bg4#.',
      'Against 5.Nc3 Bc5 6.Be2, strike right away with 6...h5! preparing the ...Ng4 leap toward f2.',
    ],
  },
  'comm-jobava-london': {
    subtitle: 'A sharp 1.d4 + Nc3 + Bf4 hybrid loaded with Nb5 fork threats!',
    author: 'Community · GM Rapport-Jobava',
    description:
      'The aggressive cousin of the London System (1.d4 d5 2.Nc3 Nf6 3.Bf4) threatening Nb5-Nxc7+ immediately, queenside castling, and an explosive g4-h4 kingside pawn storm.',
    keyIdeas: [
      'Pressure the c7 square from move 3 with the Nc3 + Bf4 battery (threatening Nb5!).',
      'Against ...c5, be ready with e3 or an immediate Nb5 to punish inaccurate Black play.',
      'Frequently castle queenside (O-O-O) and launch an f3-g4-h4 pawn storm!',
    ],
  },
  'comm-smith-morra': {
    subtitle: 'Crush the Sicilian Defense with 2.d4 cxd4 3.c3! and relentless initiative',
    author: 'Community · IM Marc Esserman Style',
    description:
      'The most feared anti-Sicilian weapon: sacrifice one pawn on c3 to gain open c- and d-files, lightning development (Bc4, Nf3, Qe2, Rd1), and tactical strikes against e6 and f7.',
    keyIdeas: [
      'Never fear being a pawn down: every White piece (Nf3, Bc4, O-O, Qe2, Rd1) flies into play in 6 effortless moves.',
      'Learn how to dodge the Siberian Trap (watch out for ...Ng4 and ...Nd4 tactics before relaxing).',
      'Thematic Nd5! and Bxe6! sacrifices frequently shatter Black’s defense on the spot.',
    ],
  },
  'comm-englund-gambit': {
    subtitle: 'A shock 1.d4 e5!? trap weapon against London & 1.d4 players',
    author: 'Community · Blitz Traps',
    description:
      'The surprise gambit 1.d4 e5!? designed to yank 1.d4 players out of their comfort zone, featuring the famous 4.Bf4 Qb4+ 5.Bd2 Qxb2 trap that wins a Rook or checkmates in 8 moves!',
    keyIdeas: [
      'After 2.dxe5 Nc6 3.Nf3 Qe7, aim to provoke 4.Bf4 Qb4+!, triple-attacking the King, f4 Bishop, and b2 pawn.',
      'If 5.Bd2 Qxb2 6.Bc3??, immediately punish with 6...Bb4! pinning the Bishop to the King/Rook.',
      'Know the clean follow-ups when White declines with 2.d5 or defends carefully with 5.Nc3.',
    ],
  },
  'comm-traxler': {
    subtitle: 'The wildest 4...Bc5!! counterattack to punish the Fried Liver',
    author: 'Community · Anti-Fried Liver',
    description:
      'When White plays 4.Ng5 eyeing f7, ignore the threat completely and drop the bombshell 4...Bc5!! Sacrifice a Rook for a spectacular mating attack after 5.Nxf7 Bxf2+!!',
    keyIdeas: [
      'After 5.Nxf7?, strike back with 5...Bxf2+!! Ignore your Queen and attack White’s King ruthlessly.',
      'If 6.Kxf2 Nxe4+ 7.Kg1 Qh4!, the ...Qf2# threat leaves White walking a razor’s edge.',
      'Against 5.Bxf7+ Ke7 6.Bb3, Black enjoys rich tactical play with ...Rf8, ...d6, and ...Qe8-g6.',
    ],
  },
  'comm-evans-gambit': {
    subtitle: 'Kasparov & Morphy’s immortal romantic gambit: 4.b4! against the Italian',
    author: 'Community · Kasparov & Morphy',
    description:
      'After 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5, sacrifice the b4 flank pawn (4.b4!) to build a massive c3+d4 center with tempo, open the Ba3 diagonal, and storm Black’s King.',
    keyIdeas: [
      'Sacrifice the b4 pawn so c3 and d4 arrive with tempo against Black’s Bishop.',
      'The dark-squared Bishop on a3 (Ba3) cuts off Black’s castling rights and clamps the position.',
      'Against the Declined 4...Bb6, seize free queenside space with 5.a4!.',
    ],
  },
  'comm-danish-gambit': {
    subtitle: 'Sacrifice TWO pawns (3.c3 + 4.Bc4) for two monster Bishops',
    author: 'Community · Double Gambit',
    description:
      'The ultimate all-out attacking opening: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2! White’s Bishop pair immediately rakes across Black’s entire kingside.',
    keyIdeas: [
      'The c4 and b2 Bishops create a lethal diagonal battery pointed straight at f7 and g7.',
      'If Black greedily grabs both pawns, race out with Nc3, Nf3, Qb3, and O-O-O.',
      'Against the pawn-return 5...d5 6.Bxd5 Nf6 7.Bxf7+!, memorize the tactical follow-up for a dominant position.',
    ],
  },
  'comm-scotch-gambit': {
    subtitle: 'Rapid 4.Bc4 & 4.c3 attacks after 1.e4 e5 2.Nf3 Nc6 3.d4 exd4',
    author: 'Community · 1.e4 Gambits',
    description:
      'Two razor-sharp gambit weapons from the Scotch Game: the Scotch Gambit (4.Bc4) for rocket development and early O-O, plus the Göring Gambit (4.c3!) to blow open the center.',
    keyIdeas: [
      'The Scotch Gambit (4.Bc4) immediately targets f7 while dodging heavy Italian/Ruy Lopez theory.',
      'Against 4...Bc5 5.c3!, if Black captures 5...dxc3?, crush them with 6.Bxf7+! Kxf7 7.Qd5+.',
      'The Göring Gambit (4.c3 dxc3 5.Nxc3) delivers free, Smith-Morra-style piece development.',
    ],
  },
  'comm-halloween-gambit': {
    subtitle: 'The shocking 4.Nxe5!? Knight sacrifice in the Four Knights Game',
    author: 'Community · Four Knights Shock',
    description:
      'Turn the quiet Four Knights Game into Black’s worst nightmare! 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5!? Nxe5 5.d4 steamrolls Black’s Knights with a tidal wave of central pawns.',
    keyIdeas: [
      'After 4.Nxe5!? Nxe5 5.d4, keep pushing e5 and f4 to herd Black’s Knights back to the eighth rank.',
      'Your giant central pawns (d4+e5) carve out vast space for rapid Bc4/Bd3 + O-O attacks.',
      'If Black retreats 5...Nc6 6.d5 Ne5 7.f4, chase the Knights relentlessly without letting them breathe.',
    ],
  },
  'comm-nakhmanson-gambit': {
    subtitle: 'The brutal Knight + Bishop sacrifice from the Scotch Gambit (6.Nc3!? 7.Bxf7+!)',
    author: 'Community · Brutal Tactics',
    description:
      'Arising from 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Nc3!? dxc3 7.Bxf7+! Kxf7 8.Qd5+ — a tactical volcano that puts opponents under panic every single move!',
    keyIdeas: [
      'After 5.O-O Nxe4, unleash 6.Nc3!? inviting 6...dxc3 7.Bxf7+!!.',
      '8.Qd5+ regains the e4 Knight while trapping the Black King right in the middle of the board.',
      'Follow up with Re1+ and Bg5/Rae1 to weave a mating net around the exposed King.',
    ],
  },
  'comm-tennison-gambit': {
    subtitle: 'The "Intercontinental Ballistic Missile" 1.Nf3 d5 2.e4! Queen trap',
    author: 'Community · ICBM Trap',
    description:
      'The viral trap against the Scandinavian / 1.Nf3 d5: 2.e4 dxe4 3.Ng5! featuring the legendary 5...h6?? 6.Nxf7! Kxf7 7.Bg6+! Kxg6 8.Qxd8 trick that snatches Black’s Queen!',
    keyIdeas: [
      'Bait the e4 pawn and leap 3.Ng5! to attack e4 while zeroing in on f7.',
      'The ICBM Trap: if 5...h6??, unleash 6.Nxf7! Kxf7 7.Bg6+! and Black’s Queen on d8 drops!',
      'Against 3...Bf5 4.Nc3 Nf6 5.Qe2, White regains the pawn with active Qb5+ play.',
    ],
  },
  'comm-ponziani': {
    subtitle: 'An offbeat, anti-theory 3.c3! opening packed with sharp d4 central traps',
    author: 'Community · Practical 1.e4',
    description:
      'A clever sidestep off the main highways: 1.e4 e5 2.Nf3 Nc6 3.c3! builds a strong d4 center while concealing brutal Qa4! traps against complacent Black play.',
    keyIdeas: [
      'The core idea of 3.c3 is to establish an ideal d4+e4 center while opening the Qa4 diagonal.',
      'Against 3...Nf6 4.d4 Nxe4 5.d5!, kick the c6 Knight and reclaim the center with Nxe5.',
      'Against 3...d5 4.Qa4!, pin the c6 Knight and threaten Nxe5 simultaneously.',
    ],
  },
  'comm-benoni-benko': {
    subtitle: 'Dynamic weapons for Black vs. 1.d4: asymmetrical structures & open a-b files',
    author: 'Community · Counterattack vs 1.d4',
    description:
      'Two of the most combative defenses against 1.d4 in one course: the Benko Gambit (3...b5!) generating permanent a- and b-file pressure into the endgame, and the Modern Benoni (3...e6) backed by the g7 fianchetto.',
    keyIdeas: [
      'In the Benko Gambit (3...b5! 4.cxb5 a6), sacrifice a pawn for lasting domination of the a- and b-files.',
      'The g7 Bishop acts as a laser down the h8-a1 diagonal, pressuring b2 and a1.',
      'In the Modern Benoni, the ...b5 and ...f5 pawn breaks are Black’s twin engines of counterplay.',
    ],
  },
  'comm-budapest-gambit': {
    subtitle: 'Shock 1.d4 Nf6 2.c4 with 2...e5! complete with the Kieninger Trap',
    author: 'Community · Counter-Gambit',
    description:
      'A practical counterattack against 1.d4 Nf6 2.c4: fire back with 2...e5! 3.dxe5 Ng4 for free piece play, smooth development, and the classic Kieninger Trap smothered mate (...Nd3#!).',
    keyIdeas: [
      'Kieninger Trap: ...Bb4+, ...Qe7, ...Ngxe5 — if White greedily plays a3 and axb4??, ...Nd3#! is smothered mate!',
      'Against 4.Bf4, combine ...Nc6, ...Bb4+, and ...Qe7 to win back the e5 pawn cleanly.',
      'The Fajarowicz Variation (3...Ne4) creates fast tactical complications ideal for blitz.',
    ],
  },
  'comm-albin-countergambit': {
    subtitle: 'The 2...e5! countergambit vs. the Queen’s Gambit + the Lasker Trap underpromotion!',
    author: 'Community · Lasker Trap',
    description:
      'Meet the Queen’s Gambit with fire via 1.d4 d5 2.c4 e5! Black’s wedge pawn on d4 splits the board in two and sets up the legendary Lasker Trap (7...fxg1=N+! underpromoting to a Knight!).',
    keyIdeas: [
      'The d4 wedge pawn blocks White’s b1 Knight from c3 and sparks rich tactical chances.',
      'Lasker Trap: against 4.e3? Bb4+ 5.Bd2 dxe3! 6.Bxb4?? exf2+ 7.Ke2 fxg1=N+!! wins on the spot!',
      'Against 4.Nf3 Nc6, prepare ...Bg4, ...Qd7, and ...O-O-O for lively counterplay.',
    ],
  },
  'comm-sicilian-najdorf': {
    subtitle: 'The king of sharp openings: weapon of Fischer, Kasparov & MVL',
    author: 'Community · GM Repertoire',
    description:
      'The most ambitious defense in chess (1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6!). Controls b5 and prepares fierce ...e5 or ...e6 + ...b5 counterattacks.',
    keyIdeas: [
      '5...a6 stops Bb5+/Nb5 while preparing queenside expansion with ...b5 and central play with ...e5!',
      'Against the English Attack (6.Be3), strike back fast with 6...e5 7.Nb3 Be6 8.f3 h5 or 6...e6.',
      'Against 6.Bg5, both 6...e6 7.f4 Be7 and the Poisoned Pawn 7...Qb6 lead to thrilling battles.',
    ],
  },
  'comm-accelerated-dragon': {
    subtitle: 'Lightning-fast g7 Dragon Bishop + the one-move ...d5! break threat',
    author: 'Community · Rapid Favorite',
    description:
      'A practical, low-theory spin on the Sicilian Dragon (1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6!): sidestep the Yugoslav Attack while keeping the ...d5 central break ready in a single tempo.',
    keyIdeas: [
      'By omitting ...d6 early, Black threatens to blow open the center with ...d5! in one move.',
      'The g7 Bishop is a long-diagonal powerhouse pressuring d4, c3, and b2.',
      'Against the Maróczy Bind (5.c4), complete ...Bg7, ...Nf6, ...d6, ...O-O, then strike with ...b5 or ...f5.',
    ],
  },
  'comm-sicilian-kan': {
    subtitle: 'The flexible 2...e6 + 4...a6 defense in the style of GM Luka Budisavljevic',
    author: 'Community · GM Style',
    description:
      'A resilient, low-memorization Sicilian brimming with middlegame counterplay (1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 a6). Tailored for players who love outplaying opponents in rich middlegames.',
    keyIdeas: [
      'With 4...a6, Black covers b5 and prepares flexible Hedgehog structures (...b6, ...Bb7, ...Qc7, ...d6).',
      'Against 5.Bd3, choose 5...Bc5! or 5...Nf6 for immediate piece activity.',
      'Don’t fear the Maróczy Bind (5.c4): Black counters smoothly with ...Nf6, ...Qc7, and ...Bb4+.',
    ],
  },
  'comm-trompowsky': {
    subtitle: 'Sidestep every Indian Defense on move 2 with 2.Bg5!',
    author: 'Community · GM Julian Hodgson Style',
    description:
      'Tired of memorizing Nimzo-Indian, Grünfeld, and King’s Indian theory? Play 1.d4 Nf6 2.Bg5! and drag Black onto your own battlefield by move two.',
    keyIdeas: [
      'Immediately threaten to shatter Black’s kingside pawn structure with Bxf6.',
      'Against 2...Ne4, retreat to 3.Bf4 or launch 3.h4 (Raptor Variation) for razor-sharp play.',
      'Against 2...e6, seize the full center with 3.e4! just like a 1.e4 opening.',
    ],
  },
  'comm-latvian-gambit': {
    subtitle: 'A King’s Gambit for Black (1.e4 e5 2.Nf3 f5!?) packed with tactical chaos',
    author: 'Community · Wild 1...e5',
    description:
      'Want to disrupt 1.e4 players on move two? 2...f5!? challenges the e4 pawn head-on, opening the f-file and launching Black’s Queen toward f6 or g5.',
    keyIdeas: [
      'Against 3.Nxe5, the main reply is 3...Qf6! 4.d4 d6 5.Nc4 fxe4 with active piece play.',
      'Against 3.exf5, push 3...e4! immediately to drive away the f3 Knight.',
      'Against 3.Bc4, take 3...fxe4! 4.Nxe5 Qg5! with a double attack on e5 and g2.',
    ],
  },
  'comm-rousseau-blackburne': {
    subtitle: 'Two tactical Black traps against the Italian Game (3...f5! & 3...Nd4!?)',
    author: 'Community · Anti-Italian Traps',
    description:
      'A duo of surprise weapons against 1.e4 e5 2.Nf3 Nc6 3.Bc4: the Rousseau Gambit (3...f5!) for rapid f-file counterplay, and the Blackburne Shilling Gambit (3...Nd4!?) featuring a 7-move smothered mate (...Nf3#)!',
    keyIdeas: [
      'Blackburne Shilling (3...Nd4!?): if White greedily plays 4.Nxe5?, crush them with 4...Qg5! 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#!',
      'Rousseau Gambit (3...f5!): meet 4.d3 Nf6 5.Ng5? with 5...f4!, or punish 4.exf5? with 4...e4!',
      'If White declines the Blackburne with 4.Nxd4 exd4, Black still emerges with a solid, playable position.',
    ],
  },
  'comm-kings-indian-attack': {
    subtitle: 'Bobby Fischer’s universal system: Nf3 + g3 + Bg2 + O-O + d3 + e4',
    author: 'Community · Bobby Fischer System',
    description:
      'A versatile White system playable against the French, Sicilian, Caro-Kann, or 1...d5. The plan is crystal clear: build the g3-Bg2-O-O-d3-Nbd2-e4 fortress, then storm the kingside with e5 and h4-h5!',
    keyIdeas: [
      'The golden KIA setup — Nf3, g3, Bg2, O-O, d3, Nbd2, e4 — is almost impossible for Black to disrupt.',
      'Against French setups (...e6/...d5/...c5), push e5!, reroute Nf1-h2-g4, and launch h4-h5!',
      'Against Black fianchetto setups, focus on central control with c3-e4 and Re1.',
    ],
  },
  'comm-colle-torre': {
    subtitle: 'Clean 1.d4 systems aiming both Bishops straight at the kingside',
    author: 'Community · Solid 1.d4 Systems',
    description:
      'Two clean 1.d4 systems ideal for beginners through intermediates: the Colle-Zukertort (b3 + Bb2 + Bd3 + Ne5!) that demolishes Black’s kingside, and the Torre Attack (3.Bg5) full of pin tactics.',
    keyIdeas: [
      'In the Colle-Zukertort, both Bishops on b2 and d3 plus a Knight on e5 form a devastating machine aimed at h7 and g7.',
      'Don’t hesitate to trade dxc5 and push e4 when the timing is right.',
      'In the Torre Attack (1.d4 Nf6 2.Nf3 e6 3.Bg5), pinning the f6 Knight opens the door for e4 or Nbd2-e3.',
    ],
  },
};

// ============================================================================
// 2. ENDGAME CHALLENGES (32)
// ============================================================================
export const ENDGAME_EN: Record<string, EndgameEn> = {
  'eg-q-mate-1': {
    title: 'Queen and King Checkmate',
    hint: 'Use the Queen to cut off the Black King’s ranks (staying a Knight’s move away), then walk the White King toward the corner. Watch out for stalemate!',
    explanation:
      'The most fundamental checkmate pattern: shrink the enemy King’s box rank by rank with the Queen, then bring your King in to deliver mate.',
  },
  'eg-two-rooks': {
    title: 'Two Rooks Ladder Mate',
    hint: 'Drive the Black King to the edge of the board by alternating checks with your two Rooks, climbing one rank at a time.',
    explanation:
      'The Ladder Mate technique: one Rook cuts off a rank while the other delivers check until the enemy King is mated on the eighth rank.',
  },
  'eg-single-rook': {
    title: 'Single Rook Checkmate',
    hint: 'Cut off the enemy King with your Rook, then use King opposition to force the Black King backward toward the edge.',
    explanation:
      'With a single Rook, your King must actively cooperate. Wait until the two Kings stand directly opposite each other (opposition), then deliver a Rook check.',
  },
  'eg-back-rank': {
    title: 'Basic Passed Pawn Promotion',
    hint: 'March the White King IN FRONT of the pawn (don’t push the pawn first!) to seize the key squares d5, e5, or f5.',
    explanation:
      'The golden rule of pawn endgames: your King must lead in front of the pawn to secure the queening square.',
  },
  'eg-opposition-win': {
    title: 'Seize the Opposition to Win',
    hint: 'Don’t push e6 right away! Look to step your King into d6 or f6 once the Black King shifts aside.',
    explanation:
      'Once the White King reaches the 6th rank in front of its pawn, White wins regardless of whose turn it is to move.',
  },
  'eg-square-rule': {
    title: 'Rule of the Square',
    hint: 'Check whether the Black King on c5 can step inside the h5 pawn’s square after h6! If the Black King is outside the square, just run the pawn to promotion.',
    explanation:
      'The Rule of the Square lets you instantly verify—without move-by-move calculation—whether an enemy King can catch a passed pawn.',
  },
  'eg-outside-passer': {
    title: 'Outside Passed Pawn',
    hint: 'Use the a5 pawn as a decoy to lure the Black King away to the queenside, then march your King in to wipe out Black’s kingside pawns.',
    explanation:
      'An outside passed pawn far from the main action serves as a distraction so your King can freely harvest the opponent’s pawns.',
  },
  'eg-rook-behind': {
    title: 'Rook Behind the Passed Pawn',
    hint: 'Advance the a4 pawn supported by your Rook from behind (a1), and activate the White King toward the center as well.',
    explanation:
      'Tarrasch’s Rule: Rooks belong behind passed pawns—both your own and your opponent’s.',
  },
  'eg-lucena': {
    title: 'The Lucena Position (Building a Bridge)',
    hint: 'Key move: Re4! This prepares the 4th-rank "bridge" to block vertical checks from the Black Rook once your King steps out.',
    explanation:
      'The Lucena Position is the single most important winning position in Rook endgames. Placing the Rook on the 4th rank shields your King from checks so the pawn promotes.',
  },
  'eg-queen-vs-pawn': {
    title: 'Queen vs. Pawn on the 7th Rank',
    hint: 'Give a series of checks to force the Black King onto d1 right in front of its own pawn, using that free tempo to step the White King closer.',
    explanation:
      'To win against a central pawn (d- or e-file) on the 7th rank, repeatedly force the defending King to block its own pawn so your King can close in.',
  },
  'eg-two-bishops': {
    title: 'Two Bishops Checkmate',
    hint: 'Place both Bishops side by side to slice across parallel diagonals, then use your King to herd the Black King into a corner.',
    explanation:
      'Two Bishops standing side by side form an impenetrable diagonal barrier that steadily squeezes the enemy King into the corner.',
  },
  'eg-pawn-breakthrough': {
    title: 'Three-Pawn Breakthrough',
    hint: 'Sacrifice the center pawn with g6! Whichever way Black recaptures, push the opposite pawn to break through and queen.',
    explanation:
      'The classic 3-vs-3 pawn breakthrough on the 5th/7th rank: pushing g6! always guarantees one pawn races through to promotion.',
  },
  'eg-philidor-draw': {
    title: 'Philidor Defense (Hold the Draw)',
    hint: 'Place the Black Rook on the 6th rank (Ra6!) to keep the White King out; once White pushes e7, drop to the 1st rank and check relentlessly from behind!',
    explanation:
      'The Philidor Position is the cornerstone defensive technique in Rook endgames: guard the 6th rank first, then switch to perpetual checks from behind.',
  },
  'eg-knight-fork-endgame': {
    title: 'Converting Knight + Passed Pawn',
    hint: 'Push f5-f6 and use the Knight both to escort the promotion square and to threaten forks against the Black King and Bishop.',
    explanation:
      'An active King, nimble Knight, and advanced passed pawn often overwhelm a lone Bishop.',
  },
  'eg-rook-cut-king': {
    title: 'Cutting Off the Enemy King',
    hint: 'Place your Rook on the c- or d-file (such as Rc4+) to cut off the Black King so it can never reach the b7 pawn.',
    explanation:
      'Cutting off the opposing King by one or two files from a passed pawn is the cleanest way to win a Rook endgame.',
  },
  'eg-queen-endgame-centralize': {
    title: 'Centralized Queen + Passed Pawn',
    hint: 'Protect the d5 pawn while looking for central checks (Qe5 / Qd4) to dominate the board and escort the d-pawn to promotion.',
    explanation:
      'In Queen endgames, Queen centralization and a far-advanced passed pawn matter far more than raw pawn count.',
  },
  'eg-two-queens-mate': {
    title: 'Converting Two Connected Pawns vs. King',
    hint: 'Two side-by-side pawns win effortlessly: back them up with your King and advance them alternately until one queens.',
    explanation:
      'Connected passed pawns protect each other and easily drive the lone King back until promotion.',
  },
  'eg-key-squares-5th': {
    title: 'Key Squares for a 5th-Rank Pawn',
    hint: 'Occupy the key square c6 or e6 with the White King! The moment your King steps onto the 6th rank in front of the pawn, victory is guaranteed.',
    explanation:
      'For a pawn on the 5th rank, reaching any of its three key squares (c6, d6, e6) guarantees promotion regardless of who moves next.',
  },
  'eg-distant-opposition': {
    title: 'Distant Opposition',
    hint: 'Take the distant opposition with Ke2! (an odd number of empty squares between the Kings) to push the Black King backward.',
    explanation:
      'Distant opposition works just like direct opposition: maintaining an odd distance on the same file guarantees you claim the key squares first.',
  },
  'eg-triangulation': {
    title: 'King Triangulation (Zugzwang)',
    hint: 'Hand the move back to Black with a King triangle maneuver (Kd5-d4-c5) so the Black King is forced to abandon the b7 pawn!',
    explanation:
      'Triangulation deliberately loses one tempo to recreate the exact same position with the opponent to move and in Zugzwang.',
  },
  'eg-protected-passer': {
    title: 'Protected Passed Pawn',
    hint: 'Black’s King is tied down watching the b6 pawn defended by a5! Bring your King in to invade or create Zugzwang on the queenside.',
    explanation:
      'A protected passed pawn is an endgame powerhouse—the opposing King can never capture the base pawn without letting the front pawn queen.',
  },
  'eg-trebuchet-draw': {
    title: 'Mutual Zugzwang (Trebuchet)',
    hint: 'Black’s King is far too passive on g4! Race immediately to c5 or e5 to capture the d5 pawn and win cleanly.',
    explanation:
      'In locked single-pawn structures, whoever reaches the flanking square (c5/e5) first puts the opponent in decisive Zugzwang.',
  },
  'eg-wrong-rook-pawn-draw': {
    title: 'Hold the Draw: Wrong-Colored Rook Pawn',
    hint: 'The h8 queening square is light, whereas White’s Bishop is dark-squared! Simply keep Black’s King tucked in the h8/g8 corner for an ironclad draw.',
    explanation:
      'Golden endgame rule: a Bishop that does not match the color of a rook pawn’s (a/h) queening square CANNOT win once the defending King reaches the corner.',
  },
  'eg-opposite-bishops-draw': {
    title: 'Opposite-Colored Bishops (Hold the Draw)',
    hint: 'Blockade both pawns on the dark squares using your e6 Bishop and King! White’s light-squared Bishop can never evict you from dark squares.',
    explanation:
      'Opposite-colored Bishop endgames are notoriously drawish: simply set up an unbreakable blockade on squares of your own Bishop’s color.',
  },
  'eg-same-bishops-win': {
    title: 'Converting Same-Colored Bishops + Extra Pawn',
    hint: 'Unlike opposite-colored Bishops, a same-colored Bishop can challenge and drive away the enemy blockader! Bring your King to d5/f5 and push e6.',
    explanation:
      'With same-colored Bishops, you can contest the key diagonals or trade Bishops into an easily winning pawn endgame.',
  },
  'eg-bishop-vs-knight': {
    title: 'Dominant Bishop vs. Knight (Both Wings)',
    hint: 'On an open board with pawns on both flanks, the long-range Bishop far outclasses the Knight! Push a6 or activate your King immediately.',
    explanation:
      'A Bishop can escort a queenside passed pawn while simultaneously restraining kingside pawns from across the board.',
  },
  'eg-rook-active-king': {
    title: 'Rook + Pawn vs. Rook (Active King)',
    hint: 'Black’s King is cut off on the 7th rank! Advance e6+ supported by your King and Rook to transition straight into the Lucena Position.',
    explanation:
      'The blueprint for winning Rook endgames: cut off the opposing King, march your King ahead or beside the pawn, and transition into the Lucena Position.',
  },
  'eg-vancura-draw': {
    title: 'Vancura Defense (Side Checks vs. a-Pawn)',
    hint: 'Attack the a7 pawn from the side along the 6th rank (e.g., Rf6!) so the White King can never find shelter from lateral checks!',
    explanation:
      'The Vancura Defense saves tough a6/a7 pawn endgames by attacking the pawn laterally from f6 while the defending King stays safely on g7/f7.',
  },
  'eg-rook-5th-rank-cutoff': {
    title: 'Fifth-Rank Cutoff',
    hint: 'Your Rook on c5 already cuts off the Black King behind the 5th rank! Push d5 followed by bringing the White King to e4-e5.',
    explanation:
      'As long as your Rook holds the 5th-rank barrier, the Black King cannot join the defense and the d-pawn marches freely.',
  },
  'eg-connected-passers-rook': {
    title: 'Two Connected Passed Pawns in a Rook Endgame',
    hint: 'Connected d5+e5 passed pawns rolling together overwhelm a lone Rook! Advance d6 and e6 backed by your King.',
    explanation:
      'Two connected passed pawns past the halfway line almost always win effortlessly in a Rook endgame.',
  },
  'eg-queen-vs-rook-pawn-draw': {
    title: 'Hold the Draw: Rook Pawn (a/h) vs. Queen',
    hint: 'With a rook pawn on a2 (or h2), simply step your King into a1 when checked! White’s Queen can never win it because of stalemate!',
    explanation:
      'Rook pawns (a/h) and Bishop pawns (c/f) on the 7th rank draw against a Queen as long as the attacking King is too far away.',
  },
  'eg-bishop-knight-mate': {
    title: 'Master Checkmate: Bishop + Knight (Correct Corner)',
    hint: 'White’s Bishop is dark-squared, so herd the Black King toward a dark-squared corner (h8 or a1)! Use the Knight’s W-maneuver to seal off escape squares.',
    explanation:
      'The Bishop and Knight checkmate can only be forced in a corner matching your Bishop’s color (h8 or a1 for a dark-squared Bishop).',
  },
};

// ============================================================================
// 3. MIDDLEGAME CHALLENGES (42)
// ============================================================================
export const MIDDLEGAME_EN: Record<string, MiddlegameEn> = {
  'mg-knight-fork': {
    title: 'Royal Knight Fork',
    hint: 'Find a Knight jump that checks the Black King on g8 while simultaneously attacking the Queen on c6.',
    explanation:
      'Ne7+! A classic royal fork attacking both King and Queen at once. Black’s King must flee to h8, and Nxc6 wins the Queen outright.',
  },
  'mg-back-rank': {
    title: 'Deflection & Back-Rank Checkmate',
    hint: 'The Black King is trapped behind its own three pawns. Force Black’s Queen to abandon its guard of the 8th rank.',
    explanation:
      'Qxd8+! A Queen sacrifice deflects the defending Black Queen, allowing Rxd8# to deliver an instant back-rank checkmate.',
  },
  'mg-pin-pressure': {
    title: 'Pile Pressure on a Pinned Piece',
    hint: 'Black’s Knight on f6 is pinned to the Queen on d8. Attack the pinned piece with another piece!',
    explanation:
      'The golden rule "PP on the PP" (Put Pressure on the Pinned Piece): Nd5 adds a second attacker to the immobile f6 Knight, wrecking Black’s kingside structure.',
  },
  'mg-skewer-rank': {
    title: 'Rank-8 Rook Skewer',
    hint: 'Black’s King and the h8 Rook are lined up on the wide-open 8th rank.',
    explanation:
      'Ra8+! A classic skewer: the Black King is forced off the 8th rank, leaving the h8 Rook undefended.',
  },
  'mg-discovered-attack': {
    title: 'Discovered Attack',
    hint: 'Your e1 Rook stares straight at Black’s Queen on e7, blocked only by your own e4 Bishop. Move the Bishop with check!',
    explanation:
      'Bxh7+! The Bishop delivers check so Black has no time to rescue the e7 Queen. After Kxh7, Rxe7 wins the Queen.',
  },
  'mg-greek-gift': {
    title: 'The Greek Gift Sacrifice (Bxh7+)',
    hint: 'There is no Black Knight on f6 guarding h7! Tear open Black’s kingside shelter with the classic Bishop sacrifice on h7.',
    explanation:
      'Classic Greek Gift: Bxh7+ Kxh7 Ng5+! followed by Qh5 threatens Qh7#, forcing devastating material loss or checkmate.',
  },
  'mg-outpost-d5': {
    title: 'Knight Outpost on d5',
    hint: 'Black’s d6 and e5 pawns leave behind a permanent hole on d5 that no enemy pawn can ever attack.',
    explanation:
      'Nd5! A Knight planted on the d5 outpost dominates the center and queenside, becoming the strongest minor piece on the board.',
  },
  'mg-open-file': {
    title: 'Seize the Open c-File',
    hint: 'The c-file is the only completely open file on the board. Place your Rook on it first!',
    explanation:
      'Rc1! Taking control of the open c-file prepares invasion squares on c5 and c7 while pressuring Black’s c6 Knight.',
  },
  'mg-minority-attack': {
    title: 'Minority Attack (Carlsbad Structure)',
    hint: 'In the Carlsbad pawn structure, advance your 2 queenside pawns (a & b) against Black’s 3 pawns (a, b, c) to create a lasting weakness on c6.',
    explanation:
      'Rb1 followed by b4-b5 is the most iconic strategic plan in the Queen’s Gambit, saddling Black with a backward c6 pawn or an isolated d5 pawn.',
  },
  'mg-iqp-blockade': {
    title: 'Blockading the Isolated Queen’s Pawn (IQP)',
    hint: 'The square directly in front of an isolated pawn (d5) can never be guarded by a White pawn. Anchor a Knight there!',
    explanation:
      'Nd5! As Nimzowitsch taught, the first rule against an isolated pawn is to blockade it so it cannot advance and becomes a chronic endgame liability.',
  },
  'mg-good-knight-bad-bishop': {
    title: 'Routing the Knight to the Weak c5 Square',
    hint: 'Black’s light-squared c8 Bishop is hemmed in by its own pawns. Aim your queenside Knight toward the weak c5 square.',
    explanation:
      'Na4 aims straight for c5. If Black prevents it with ...b6, the c6 pawn becomes fatally weak and Rc1 immediately hammers the c-file!',
  },
  'mg-seventh-rank': {
    title: 'Rook Invasion on the 7th Rank',
    hint: 'The c-file is wide open—drive your Rook straight onto Black’s 7th rank!',
    explanation:
      'Rc7! A Rook on the 7th rank attacks both b7 and the e7 Bishop simultaneously, paralyzing Black’s entire army.',
  },
  'mg-opposite-castling': {
    title: 'Opposite-Side Castling Pawn Storm',
    hint: 'Kings are castled on opposite wings (White O-O-O, Black O-O). Use Black’s g6 pawn as a hook to rip open the h-file fast!',
    explanation:
      'h4! The classic Yugoslav Attack pawn storm: h4-h5 blasts open the h-file for the h1 Rook aimed straight at Black’s King on g8.',
  },
  'mg-fianchetto-destroy': {
    title: 'Trade Off the Fianchetto Defender',
    hint: 'The g7 Bishop is the backbone of Black’s dark-square King defense. Force it off the board!',
    explanation:
      'Bh6! Once the g7 Bishop is traded, the dark squares h6, g7, and f6 around Black’s King become fatally vulnerable to White’s Queen and Knights.',
  },
  'mg-double-check-mate': {
    title: 'Lethal Double Check',
    hint: 'Lure the Black King onto d8 in line with your d1 Rook, then unleash a devastating double check!',
    explanation:
      'A timeless Réti-style combination: Qd8+! Kxd8 Bg5++ (a double check that cannot be blocked!) Ke8 Rd8# is a clean checkmate!',
  },
  'mg-smothered-mate': {
    title: 'Smothered Mate (Philidor’s Legacy)',
    hint: 'Start with a Knight + Queen double check (Nh6+), then sacrifice your Queen on g8 so Black’s own Rook traps its King!',
    explanation:
      'Philidor’s Legacy: Nh6++ Kh8 Qg8+! Rxg8 Nf7# — one of the most celebrated middlegame checkmate motifs in chess history.',
  },
  'mg-active-counterplay': {
    title: 'Central Counterattack',
    hint: 'Never sit passively while your opponent builds a massive e4-d4 center—strike the center before they consolidate!',
    explanation:
      'A timeless principle: the best antidote to an opponent’s space advantage is a freeing central pawn break like ...d5!',
  },
  'mg-transition-endgame': {
    title: 'Transition to a Winning Pawn Endgame',
    hint: 'You have a powerful passed d5 pawn. Simplify by trading Queens and immediately push your passed pawn!',
    explanation:
      'Qxc5! bxc5 d6! A crisp transition from middlegame to endgame: the d6 passer races far too quickly while Black is stuck with doubled c-pawns.',
  },
  'mg-pawn-fork': {
    title: 'Central Pawn Fork',
    hint: 'Open the center with d4! Then look for the e5 push to drive away or fork Black’s minor pieces.',
    explanation:
      'd4! opens lines for your pieces while preparing the e5 advance, seizing central space and kicking the f6 Knight with tempo.',
  },
  'mg-arabian-mate': {
    title: 'Arabian Mate',
    hint: 'The f6 Knight already covers g8 and h7! Deflect the e8 Rook with a Queen sacrifice to deliver the Arabian Mate!',
    explanation:
      'Qxe8+! Rxe8 Rxe8#! The f6 Knight defends the e8 Rook while cutting off h7 — a razor-sharp classic Arabian Mate.',
  },
  'mg-overloaded-queen': {
    title: 'Overloaded Queen',
    hint: 'Black’s Queen on d4 is overloaded, guarding the 8th rank alongside the d8 Rook. Trade Queens and punish the back rank!',
    explanation:
      'Qxd4! If the d8 Rook recaptures (Rxd4), the 8th rank is left unguarded and Re8# delivers instant checkmate!',
  },
  'mg-opera-mate': {
    title: 'Opera Mate Pattern (Paul Morphy)',
    hint: 'The d7 Knight blocks your Rook from reaching d8. Sacrifice your Queen on b8 to drag the Knight off its post!',
    explanation:
      'Paul Morphy’s immortal Opera Game (1858) finale: Qb8+!! Nxb8 Rd8#! The g5 Bishop supports the d8 Rook for a clean checkmate.',
  },
  'mg-decoy-fork': {
    title: 'Spotting an Undefended Queen (Loose Pieces)',
    hint: 'Black’s Queen on d5 is insufficiently defended after the e5 Knight covers key lines! Simplify cleanly to win material.',
    explanation:
      'Qxd5! Snatches the hanging Black Queen outright—always scan for undefended enemy pieces ("loose pieces drop off")!',
  },
  'mg-zwischenzug': {
    title: 'Key In-Between Move (Zwischenzug)',
    hint: 'Don’t rush to recapture—first trade off the Bishop supporting d5 to seize central control!',
    explanation:
      'Bxe7! Forces Black’s Knight to abandon the central d5 square (or disrupts Queen coordination), giving White a superior center.',
  },
  'mg-anastasia-mate': {
    title: 'Anastasia’s Mate',
    hint: 'Your e7 Knight already cuts off g8 and g6! Sacrifice the Queen on h7 and swing the Rook over to the h-file for checkmate!',
    explanation:
      'Qxh7+!! Kxh7 Rh3#! — the iconic Anastasia’s Mate, where the Knight seals off the inner escape squares while the Rook mates down the h-file.',
  },
  'mg-boden-mate': {
    title: 'Criss-Cross Two Bishops Mate (Boden’s Mate)',
    hint: 'Your two Bishops are poised to criss-cross in front of the c8 King! Shatter the c6 shield with a Queen sacrifice!',
    explanation:
      'Qxc6+!! bxc6 Ba6#! Two criss-crossing Bishops (a6 and f4) seal off every escape square — the classic Boden’s Mate!',
  },
  'mg-centralize-rook': {
    title: 'Activate the Rook on the Half-Open e-File',
    hint: 'All minor pieces are developed. Place your f1 Rook on the central file supporting e4 and preparing c3-d4.',
    explanation:
      'Re1! Overprotects e4, clears f1 for the classic Nd2-f1-g3 Knight maneuver, and aligns the Rook with the enemy center.',
  },
  'mg-prophylaxis-h3': {
    title: 'Prophylaxis: Preventing the ...Bg4 Pin (h3)',
    hint: 'Black threatens ...Bg4 to pin your f3 Knight and weaken control of d4. Stop the threat before it arrives!',
    explanation:
      'h3! Simple yet potent prophylaxis: denies g4 to Black’s Bishop and Knight while giving the White King valuable luft.',
  },
  'mg-double-rooks': {
    title: 'Doubling Rooks on an Open File',
    hint: 'The c-file is the highway of the game. Prepare to double your Rooks (Rc2 then Rfc1) for undisputed control!',
    explanation:
      'Rc2! Makes room for the f1 Rook to join on c1, handing White complete dominance over the open c-file.',
  },
  'mg-knight-maneuver-ruy': {
    title: 'Central Break in the Closed Ruy Lopez (d4)',
    hint: 'Your Rook is on e1 and c3 supports the center. Claim the heart of the board immediately with d4!',
    explanation:
      'd4! The core strategic goal of the Closed Ruy Lopez: forces Black to concede central space or open lines for White’s coordinated pieces.',
  },
  'mg-color-complex': {
    title: 'Undermining the Pawn Chain (French ...c5 Break)',
    hint: 'In French pawn-chain structures, always strike the base or middle of White’s center with ...c5!',
    explanation:
      'c5! The single most important strategic move in the French Defense: attacks White’s d4 base and frees Black’s entire queenside.',
  },
  'mg-trade-bad-bishop': {
    title: 'Trading the Bad French Bishop (Ba6)',
    hint: 'Your c8 Bishop is hemmed in by e6 and d5, while White’s d3 Bishop is a dangerous attacker. Offer a trade via a6!',
    explanation:
      'Ba6! A golden French & Caro-Kann maneuver: trade off your own bad Bishop for the opponent’s finest attacking Bishop!',
  },
  'mg-pawn-break-e5': {
    title: 'Seize Central Space (d5 Advance)',
    hint: 'Claim huge central territory by advancing the d-pawn while driving away Black’s c6 Knight!',
    explanation:
      'd5! Establishes a Benoni-style wedge that hands White a sweeping space advantage in the center and on the kingside.',
  },
  'mg-exchange-sac-c3': {
    title: 'Sicilian Counterplay Coordination (Nxd4 + Be6)',
    hint: 'Neutralize White’s strong central Knight first, then finish developing your c8 Bishop to the active e6 post.',
    explanation:
      'Nxd4 Bxd4 Be6! Eliminates the dominant d4 Knight and connects Black’s Rooks so the a8 Rook can swing to c8 for queenside counterplay (including ...Qa5 and ...Rxc3! ideas).',
  },
  'mg-rook-lift': {
    title: 'Challenging an Active Bishop (Be3)',
    hint: 'Black’s c5 Bishop stares uncomfortably down at f2. Challenge it directly while finishing your minor-piece development!',
    explanation:
      'Be3! Neutralizes the active c5 Bishop; if Black trades (Bxe3 fxe3), White gains a half-open f-file and an extra central pawn!',
  },
  'mg-f4-kingside-storm': {
    title: 'King’s Indian Kingside Pawn Storm (...g5)',
    hint: 'The center is locked! In the King’s Indian Defense, unleash your kingside pawn avalanche starting with ...g5!',
    explanation:
      'g5! The signature Mar del Plata plan: ...g5, ...Ng6, ...g4, and ...Rf7-g7 to tear open White’s kingside fortress!',
  },
  'mg-queen-h5-threat': {
    title: 'Seizing the Open e-File (Re1)',
    hint: 'The e-file is completely open! Claim it first with your Rook to seize the long-term initiative.',
    explanation:
      'Re1! In symmetrical positions with an open e-file, seizing the file first gives you control over the middlegame transition.',
  },
  'mg-battery-h7': {
    title: 'Queen + Bishop Battery Aimed at h7',
    hint: 'Black’s Knight sits on e7 (not f6), leaving h7 completely undefended! Unleash the classic Greek Gift combination!',
    explanation:
      'Bxh7+! Kxh7 Ng5+ Kg8 Qh5! threatens Qh7# and forces Black to surrender heavy material just to stay alive.',
  },
  'mg-destroy-f7': {
    title: 'Pressuring an Uncastled King in the Center (Bg5)',
    hint: 'Black’s King is still in the center while your Rook commands the e-file! Activate the c1 Bishop to pin f6 and disrupt Black’s consolidation.',
    explanation:
      'Bg5! Piles immediate pressure on the f6 Knight and the d8-h4 diagonal before Black can finish coordinating.',
  },
  'mg-simplify-up-piece': {
    title: 'Look Before You Simplify: Spot Mate First!',
    hint: 'Always check for checkmate before trading Queens! Look closely at Black’s 8th rank!',
    explanation:
      'Rxe8#! Never play on autopilot—before simplifying with Qxd5, always scan for an immediate back-rank checkmate!',
  },
  'mg-create-passed-pawn': {
    title: 'Create a Passed Pawn Heading into the Endgame',
    hint: 'You hold a 3-vs-2 queenside pawn majority! Push b5 to fix the b7 pawn and create a deadly c6 passed pawn!',
    explanation:
      'b5! Mobilizing a queenside pawn majority is a classic technique for winning the transition from middlegame to endgame.',
  },
  'mg-king-activation-transition': {
    title: 'Activating the King Entering the Endgame',
    hint: 'Queens are off the board! In the endgame, the King transforms from a target into a fighting piece—march it toward the center!',
    explanation:
      'Kf1! The first step toward e2-d3-c4. In pure pawn endgames, whichever side centralizes its King faster almost always wins.',
  },
};

// ============================================================================
// 4. CLASSIC CHESS BOOKS (8)
// ============================================================================
export const BOOK_EN: Record<string, BookEn> = {
  'book-capablanca-fundamentals': {
    description:
      'An all-time essential by 3rd World Champion José Raúl Capablanca. Progresses from simple pawn breakthroughs and opposition to razor-sharp Rook endgame technique.',
  },
  'book-lasker-common-sense': {
    description:
      'Legendary lectures by the longest-reigning World Champion in history (27 years!), Emanuel Lasker. Features his four golden opening rules and logical laws of attack.',
  },
  'book-nimzowitsch-my-system': {
    description:
      'The most influential treatise on positional strategy ever written. Master Knight outposts, the 7th rank, blockading passed pawns, pawn chains, and prophylaxis.',
  },
  'book-tarrasch-game-of-chess': {
    description:
      'Dr. Siegbert Tarrasch’s ("Teacher of Germany") timeless classic on deadly tactical motifs, Tarrasch’s Rule for Rooks behind passed pawns, and harmonious combinations.',
  },
  'book-reti-modern-ideas': {
    description:
      'Richard Réti’s manifesto of Hypermodernism: controlling the center from the flanks (1.Nf3 & fianchettoes), chessboard geometry, and the most magical endgame study of all time.',
  },
  'book-endgame-classics': {
    year: 'Classic',
    description:
      'Essential theoretical endgame positions that arise constantly in real games: the Lucena Bridge (1497), Philidor Defense (1777), Rule of the Square, and Distant Opposition.',
  },
  'book-fischer-memorable': {
    description:
      'Four immortal masterpieces by 11th World Champion Bobby Fischer — from the Game of the Century at age 13 to Game 6 of the 1972 World Championship applauded by Boris Spassky himself.',
  },
  'book-immortal-classics': {
    description:
      'Four of the most breathtaking games in chess history — from Anderssen’s double-Rook and Queen sacrifice (1851) to Kasparov’s full-board King hunt (1999).',
  },
};

// ============================================================================
// 5. BOOK CHAPTERS (37 CHAPTERS ACROSS 8 BOOKS)
// ============================================================================
export const CHAPTER_EN: Record<string, ChapterEn> = {
  // --------------------------------------------------------------------------
  // BOOK 1: CHESS FUNDAMENTALS (5 CHAPTERS)
  // --------------------------------------------------------------------------
  'cap-ch1-breakthrough': {
    title: 'Chapter 1: 3-Pawn vs. 3-Pawn Breakthrough',
    subtitle: 'Legendary Chapter I example — sacrificing 2 pawns to force an unstoppable queen',
    summary:
      'One of the most famous diagrams from Chapter I of Chess Fundamentals. Three White pawns face three Black pawns with neither King nearby. With the exact sacrifice sequence, White forces a pawn straight through to promotion!',
    source: 'Chess Fundamentals (1921) · Chapter I, Example 15',
    players: { white: 'White (Breakthrough)', black: 'Black', event: 'Chess Fundamentals (1921)' },
    takeaways: [
      'In a symmetrical 3-vs-3 pawn formation (a5-b5-c5 vs. a7-b7-c7), push the MIDDLE pawn (b6!) first.',
      'If Black captures on the left (axb6), push the right pawn (c6!); if Black captures on the right (cxb6), push the left pawn (a6!).',
      'Always verify whether the enemy King can enter the pawn’s square before sacrificing material.',
    ],
    moveNotes: {
      0: 'BRILLIANT! Capablanca’s key move: push the MIDDLE pawn (b6!) first. Both axb6 and cxb6 open a path to promotion.',
      1: 'If Black captures with the a-pawn (axb6), White immediately strikes on the opposite wing!',
      2: 'SECOND SACRIFICE! Threatens both cxb7 and c6-c7. Black is forced to capture on c6.',
      3: 'Now Black’s b7 pawn has been deflected to c6 — the path for White’s a-pawn is wide open!',
      4: 'UNSTOPPABLE! The a6 pawn is just 2 steps from a8, and Black’s King on g8 is far too distant to catch it.',
      5: 'The Black King sprints over, but it is already outside the square (Rule of the Square).',
      6: 'One step left to a brand-new Queen.',
      8: 'Queen promotion! White wins decisively.',
    },
    quizPrompts: {
      0: 'Which pawn must advance first to smash through Black’s 3-pawn wall?',
      2: 'Black captured with axb6. Push the pawn on the opposite side to clear the promotion highway!',
      4: 'Finish the breakthrough: which pawn is now free to race to promotion?',
    },
  },
  'cap-ch2-opposition': {
    title: 'Chapter 2: King Opposition & Key Squares',
    subtitle: 'Leading with your King in front of the pawn to force promotion without stalemate',
    summary:
      'Capablanca stresses one iron law of pawn endgames: your King must march IN FRONT of the pawn. Once your King reaches the 6th rank ahead of the pawn and seizes the opposition, promotion is 100% guaranteed.',
    source: 'Chess Fundamentals (1921) · Chapter I, Opposition',
    players: { white: 'White (Opposition)', black: 'Black', event: 'Chess Fundamentals (1921)' },
    takeaways: [
      'Always position your King IN FRONT of the pawn — save pawn pushes as spare tempos to claim opposition.',
      'If a pawn reaches the 7th rank WITHOUT check while the enemy King sits on e8, it often ends in stalemate. Control e8 with your King (via f7/d7) first!',
    ],
    moveNotes: {
      0: 'White’s King steps up to the 6th rank ahead of the pawn! Don’t push e5 yet — the King must clear the road first.',
      1: 'Black takes direct opposition on the 8th rank to try to block promotion.',
      2: 'Now push the pawn! The move e5 burns a tempo at the exact right moment, handing the opposition to White.',
      3: 'Black steps back to e8.',
      4: 'PERFECT 6TH-RANK OPPOSITION! Black’s King is now FORCED to give way to d8 or f8, surrendering control of e8!',
      5: 'Black’s King is forced to surrender the f7 flank!',
      6: 'White’s King outflanks via f7 and locks down the e8 queening square for good!',
      8: 'The pawn advances with check — zero stalemate danger!',
      10: 'Check again — e8=Q wins cleanly on the very next move!',
    },
    quizPrompts: {
      0: 'Don’t push the pawn yet! Advance the White King onto the 6th rank in front of the pawn!',
      2: 'Black just seized opposition on d8. Use a spare pawn move to pass the turn back to Black!',
      4: 'Stand directly across from the Black King on the 6th rank to claim the winning opposition!',
      6: 'Black stepped aside to d8. Outflank from the opposite side to secure the e8 promotion square!',
    },
  },
  'cap-ch3-bernstein': {
    title: 'Chapter 3: Back-Rank Tactics — 29...Qb2!!',
    subtitle: 'Bernstein vs. Capablanca (Moscow 1914) — a deadly back-rank weakness',
    summary:
      'One of Capablanca’s most elegant finishes. After pressuring White’s hanging pawns throughout the middlegame, Capablanca unleashes the quiet killer 29...Qb2!!, forcing immediate resignation due to back-rank mate threats.',
    source: 'Capablanca Classic · Moscow 1914',
    players: {
      white: 'Ossip Bernstein',
      black: 'José Raúl Capablanca',
      event: 'Moscow 1914',
      result: '0-1',
    },
    takeaways: [
      'Always double-check back-rank safety before initiating mass endgame trades.',
      'A deflection move like 29...Qb2!! overloads the enemy Queen with two duties at once: defending the c3 Rook and guarding d1.',
    ],
    moveNotes: {
      21: 'Capablanca immediately strikes White’s center before his pieces can get cramped.',
      27: 'Offers a Queen trade while preparing to activate the Rooks along the b-file.',
      29: 'Creates a dangerous passed pawn on the queenside.',
      33: 'Pressures the c3 Knight and weakens White’s light-square defense.',
      41: 'A rock-solid Knight outpost on d5! Attacks the c3 Rook while shielding the c4 passed pawn.',
      43: 'The passed pawn marches closer to promotion.',
      52: 'Bernstein believes he has safely won the c3 pawn — a fatal miscalculation!',
      57: 'BRILLIANT!! 29...Qb2!! No check, no capture, yet an instant knockout! The Queen attacks the c3 Rook while threatening Qb1+ / Rd1#. After 30.Qxb2 Rd1# is mate; 30.Rc2 Qb1+ wins a Rook; 30.Qe1 Qxc3! 0-1.',
    },
    quizPrompts: {
      41: 'Which central square should Black’s Knight leap to in order to attack the c3 Rook with tempo?',
      57: 'White just captured the Rook on c3 and overlooked the back rank. Find Capablanca’s quiet winning blow!',
    },
  },
  'cap-ch4-tartakower': {
    title: 'Chapter 4: The Active King in Rook Endgames',
    subtitle: 'Capablanca vs. Tartakower (New York 1924) — sacrificing pawns for King activity',
    summary:
      'One of the most instructive Rook endgames ever played. Capablanca deliberately lets Tartakower capture two pawns so the White King can march into g5-f6 alongside a 7th-rank Rook — proving that endgame King activity outweighs two whole pawns!',
    source: 'New York 1924 · Round 6 (From Move 29)',
    players: {
      white: 'José Raúl Capablanca',
      black: 'Savielly Tartakower',
      event: 'New York 1924',
      result: '1-0',
    },
    takeaways: [
      'In Rook endgames, an active King and a 7th-rank Rook are worth far more than passively clinging to pawns.',
      'Never hesitate to sacrifice 1–2 pawns if the reward is an invading 6th-rank King and a swift passed pawn.',
    ],
    moveNotes: {
      0: 'Capablanca immediately seizes the open h-file to invade the 7th rank.',
      2: 'Rook on the 7th! Immediately targets c7 and traps Black’s King on the back rank.',
      3: 'Tartakower counterattacks the weak c3 pawn.',
      4: 'Ignore c3! Capablanca launches a kingside pawn advance.',
      12: 'BRILLIANT!! Capablanca abandons the c3 pawn outright so his King can march to h4-g5-f6! In Rook endgames, the King is a lethal attacking piece.',
      14: 'White’s King keeps climbing despite checks from behind.',
      16: 'A second pawn sacrifice (f4)! Now g7+ and Kg5-f6 shatter Black’s defenses.',
      18: 'White’s King arrives on g5, threatening Kf6 and Rh8#!',
      20: 'The White King on f6 teamed with the Rook on h7 forms an unstoppable mating duo.',
      24: 'The Rook sweeps up Black’s queenside while threatening Rc8#!',
      26: 'White’s King scoops up f5 and returns to escort the g6 pawn to victory.',
      32: 'This check clears the path for the Rook to snatch the a7 pawn.',
      36: 'The d5 pawn falls — now White’s passed d4 pawn rolls to promotion backed by the King.',
      46: 'Black resigns (1-0). White’s d-pawn cannot be stopped. A timeless masterpiece of King activity!',
    },
    quizPrompts: {
      2: 'The h-file is open. Which rank should White’s Rook invade immediately?',
      12: 'Instead of passively defending c3, where should White’s King step to begin its march toward f6?',
      16: 'Don’t defend f4! Push the pawn that creates unstoppable mating and promotion threats!',
    },
  },
  'cap-ch5-development': {
    title: 'Chapter 5: Punishing an Uncastled King',
    subtitle: 'Blasting open central files when your opponent grabs pawns in the opening',
    summary:
      'In Chapter II of Chess Fundamentals, Capablanca lays out a simple opening law: develop swiftly and castle. When you are safely castled while your opponent’s King lingers on e8, rip open the center immediately!',
    source: 'Chess Fundamentals (1921) · Chapter II, Opening Principles',
    players: { white: 'White (Rapid Play)', black: 'Black (Greedy)', event: 'Chess Fundamentals' },
    takeaways: [
      'When you have castled and your opponent has not, your #1 priority is OPENING the e- or d-file.',
      'Sacrificing a pawn in the opening is well worth it when it buys 2–3 extra development tempos.',
    ],
    moveNotes: {
      0: 'The most efficient move to free both the Queen and the f1 Bishop.',
      2: 'Develops the Knight with tempo against e5.',
      6: 'Scotch Gambit: opens central lines before Black can finish developing.',
      8: 'White’s King tucks away safely and the Rook lines up for the e-file! Don’t waste time recapturing d4 yet.',
      9: 'Black greedily grabs a second pawn while the King remains exposed on e8.',
      10: 'The e-file rips open! The e4 Knight is instantly pinned to the e8 King.',
      12: 'Eliminates the defender of the e4 Knight.',
      14: 'Attacks the d5 Queen while piling onto the pinned e4 Knight. White wins material or a crushing attack!',
    },
    quizPrompts: {
      8: 'Don’t waste a tempo recapturing on d4 yet. What is the fastest way to safeguard your King and activate the Rook?',
      10: 'Punish Black’s greed! Which piece should immediately lock down the open e-file?',
      14: 'Develop a fresh piece while attacking both the d5 Queen and the pinned e4 Knight!',
    },
  },

  // --------------------------------------------------------------------------
  // BOOK 2: COMMON SENSE IN CHESS (5 CHAPTERS)
  // --------------------------------------------------------------------------
  'las-ch1-rules': {
    title: 'Chapter 1: Lasker’s Four Golden Opening Rules',
    subtitle: 'Lecture I — navigating the opening cleanly without memorizing 20 moves of theory',
    summary:
      'Lasker distills all opening theory into four common-sense laws: (1) Move only the e- and d-pawns, (2) Develop Knights before Bishops, (3) Don’t move the same piece twice, and (4) Don’t pin prematurely before the opponent castles.',
    source: 'Common Sense in Chess (1896) · Lecture I',
    players: { white: 'White (Lasker’s Rules)', black: 'Black', event: 'Common Sense in Chess (1896)' },
    takeaways: [
      'Develop Knights before Bishops: a Knight’s ideal square is clear early (f3/c3), while Bishops can choose between c4, b5, or e2.',
      'Avoid moving the same piece twice in the first 10 moves without a compelling tactical reason.',
      'Skip pointless edge pawn moves (a3/h3) unless meeting a real threat — invest every tempo in piece development.',
    ],
    moveNotes: {
      0: 'Rule 1: Push a center pawn (e4/d4) so the back-rank pieces spring to life.',
      2: 'Rule 2: Knights come out first! The Knight has one clear natural post (f3), whereas the Bishop can wait to see how the position unfolds.',
      4: 'Now develop the Bishop to an active diagonal eyeing the weak f7 square.',
      6: 'Castle early for King safety and bring your Rook toward the center.',
      8: 'Solidly reinforces e4 while opening the diagonal for the c1 Bishop.',
      10: 'All minor pieces reach active posts without wasting a single tempo.',
    },
    quizPrompts: {
      2: 'Following Lasker’s Rule 2, which minor piece develops first to pressure e5?',
      6: 'Both kingside minor pieces are out. What is the best move to safeguard your King?',
    },
  },
  'las-ch2-scholars': {
    title: 'Chapter 2: Punishing Early Queen Attacks',
    subtitle: 'The calm antidote to Scholar’s Mate (2.Qh5)',
    summary:
      'One of the worst violations of Lasker’s rules is launching the Queen out on move two (2.Qh5). With the calm sequence 2...Nc6!, 3...g6!, 4...Nf6!, White’s Queen becomes a punching bag that hands you a massive lead in development.',
    source: 'Common Sense in Chess (1896) · Principles of Tempo',
    players: { white: 'White (Early Attack)', black: 'Black (Lasker’s Defense)', event: 'Common Sense in Chess' },
    takeaways: [
      'The exact antidote to 2.Qh5: 2...Nc6 (defend e5 first!), 3...g6 (kick the Queen), 4...Nf6 (block the f-file).',
      'Every extra move White spends retreating the Queen hands you a free tempo to develop.',
    ],
    moveNotes: {
      2: 'White breaks opening principles: attacks e5 while preparing Qxf7#.',
      3: 'STAY CALM! NEVER play 2...g6?? because 3.Qxe5+ forks King and h8 Rook! Defend e5 first with natural development: 2...Nc6.',
      4: 'White now threatens 4.Qxf7# checkmate.',
      5: 'NOW push g6! With e5 safely guarded by Nc6, White’s Queen is forced to retreat.',
      6: 'White renews the Qxf7# threat along the f-file.',
      7: 'Blocks the f-file while developing a Knight! Black now leads by 2 tempos and prepares ...Bg7, ...O-O, and ...Nd4.',
    },
    quizPrompts: {
      3: 'White played 2.Qh5 attacking e5. How do you defend it while developing naturally?',
      5: 'Now e5 is secure. Which pawn move blocks the threat and kicks White’s Queen away?',
      7: 'Shut down the Qxf7# threat while bringing out another piece!',
    },
  },
  'las-ch3-bauer': {
    title: 'Chapter 3: The Immortal Double Bishop Sacrifice',
    subtitle: 'Emanuel Lasker vs. Johann Bauer (Amsterdam 1889) — 15.Bxh7+! & 17.Bxg7!',
    summary:
      'The most famous double Bishop sacrifice in chess history, unleashed by Emanuel Lasker at just 20 years old! Both Bishops on b2 and d3 team up with the Queen and Rook to demolish Black’s kingside castle.',
    source: 'Amsterdam Tournament 1889 · Round 1',
    players: {
      white: 'Emanuel Lasker',
      black: 'Johann Hermann Bauer',
      event: 'Amsterdam 1889',
      result: '1-0',
    },
    takeaways: [
      'Two Bishops raking parallel diagonals (h7 and g7) plus a Rook lift (Rf3-h3) form a devastating mating engine.',
      'The prerequisite: eliminate the defending f6 Knight and ensure no enemy piece can block the h-file.',
    ],
    moveNotes: {
      8: 'Look at Lasker’s twin Bishops: b2 aims straight at g7, and d3 aims straight at h7!',
      22: 'White’s dark-squared Bishop stays laser-focused on Black’s kingside.',
      26: 'Eliminates the f6 Knight — the sole defender of h7! Watch the lethal e5 and d3 diagonals.',
      27: 'Black captures the Knight, stripping away the King’s final shield.',
      28: 'FIRST BISHOP SACRIFICE!! 15.Bxh7+! Tears off the h7 shelter and drags Black’s King into the open.',
      32: 'SECOND BISHOP SACRIFICE!! 17.Bxg7! Demolishes the last remaining kingside pawn. Black’s King is completely exposed!',
      36: 'LETHAL ROOK LIFT! 19.Rf3! The Rh3# threat is unstoppable unless Black surrenders the Queen.',
      39: 'Black is forced to give up the Queen to stop immediate checkmate.',
      42: 'A Queen fork attacking both Black Bishops (e7 and b7) at once!',
      74: 'Black resigns (1-0). "Lasker’s Double Bishop Sacrifice" became mandatory knowledge for every chess player!',
    },
    quizPrompts: {
      28: 'The f6 Knight guarding h7 is gone! Kick off Lasker’s immortal combination with the first Bishop sacrifice!',
      32: 'Continue Lasker’s masterpiece: sacrifice the SECOND Bishop to smash g7!',
      36: 'How do you swing the f1 Rook over to the h-file to create an unstoppable checkmate threat?',
    },
  },
  'las-ch4-ruylopez': {
    title: 'Chapter 4: Classical Central Pressure in the Ruy Lopez',
    subtitle: 'Lecture III — why 3.Bb5 isn’t a cheap threat to grab e5 right away',
    summary:
      'Lasker unveils the true secret of the Ruy Lopez: 3.Bb5 is not a crude attempt to win the e5 pawn on move 4 (since Black always answers ...Qd4). Instead, it exerts long-term pressure on e5 while preparing a strong d4 center.',
    source: 'Common Sense in Chess (1896) · Lecture III',
    players: { white: 'White (Ruy Lopez)', black: 'Black (Morphy Defense)', event: 'Common Sense in Chess' },
    takeaways: [
      'In the Ruy Lopez, treasure your light-squared Bishop (Ba4-Bb3-Bc2) — it is your premier kingside attacking piece.',
      'Use c3 followed by d4 to construct a classic, dominant pawn center.',
    ],
    moveNotes: {
      4: 'Ruy Lopez: pressures the defender of the central e5 pawn with harmonious development.',
      5: 'Morphy Defense: puts the question to White’s Bishop immediately.',
      8: 'King safety first! The e4 pawn is tactically protected because Re1 quickly regains it with a fierce initiative.',
      10: 'Now defend e4 solidly and ACTUALLY threaten Bxc6 + Nxe5!',
      14: 'Prepares the central d4 advance while carving out the safe c2 retreat square for the Bishop.',
      16: 'Prevents the annoying ...Bg4 pin before launching d4.',
      20: 'Strategic goal achieved: White commands central space with every piece harmoniously placed.',
    },
    quizPrompts: {
      8: 'Black attacks e4 with 4...Nf6. What is the main Ruy Lopez move instead of passively defending e4?',
      10: 'Bring your Rook to the center file to defend e4 and make the threat on e5 real!',
    },
  },
  'las-ch5-law-of-attack': {
    title: 'Chapter 5: The Law of Attack — Refuting the Fried Liver',
    subtitle: 'Lecture IV — meet premature attacks with sharp central counterplay',
    summary:
      'Lasker formulated the Law of Attack: only the player with an advantage in development has the right to attack. If White prematurely plays 4.Ng5 before castling, Black must never stay passive — sacrifice a pawn with 5...Na5! to seize the initiative.',
    source: 'Common Sense in Chess (1896) · Lecture IV (Polerio Defense)',
    players: { white: 'White (4.Ng5)', black: 'Black (5...Na5!)', event: 'Common Sense in Chess' },
    takeaways: [
      'Premature attacks (like 4.Ng5) are best met by sacrificing a pawn for initiative and a lead in development.',
      'Never recapture 5...Nxd5?? against 4.Ng5 — always counterattack with 5...Na5!.',
    ],
    moveNotes: {
      6: 'White violates Lasker’s principles by moving the f3 Knight twice before castling.',
      7: 'The only sound reply: slice off the c4 Bishop’s diagonal and open the center!',
      9: 'THE POLERIO KEY! NEVER play 5...Nxd5?? (walking into the Fried Liver 6.Nxf7!). Counterattack the c4 Bishop with 5...Na5!',
      15: 'Kicks White’s aggressive Knight back. Black is a pawn down, but holds a commanding lead in development, space, and the Bishop pair!',
      17: 'Drives the Knight back again! All of White’s pieces are pushed onto the defensive.',
    },
    quizPrompts: {
      7: 'White threatens Nxf7. Which pawn move is essential to cut off the c4 Bishop’s diagonal?',
      9: 'Don’t recapture d5 with the Knight! Counterattack the c4 Bishop with tempo to seize the initiative!',
    },
  },

  // --------------------------------------------------------------------------
  // BOOK 3: MY SYSTEM (5 CHAPTERS)
  // --------------------------------------------------------------------------
  'nim-ch1-outpost': {
    title: 'Chapter 1: The Knight Outpost',
    subtitle: 'Planting a permanent Knight on a d5 hole where no enemy pawn can touch it',
    summary:
      'Nimzowitsch defines an Outpost as a piece (especially a Knight) entrenched on a protected square in enemy territory on a half-open file that no enemy pawn can chase away. A Knight on d5 can rival a Rook in power!',
    source: 'My System (1925) · Chapter II, Outposts',
    players: { white: 'White (d5 Outpost)', black: 'Black (Sveshnikov)', event: 'My System (1925)' },
    takeaways: [
      'A "hole" is a square in enemy territory that can no longer be controlled by any of their pawns.',
      'Trade or pin the opposing defenders of the outpost square before landing your Knight there.',
    ],
    moveNotes: {
      9: 'Black kicks the d4 Knight, but leaves behind a permanent hole on d5 since both the c- and e-pawns have already moved past!',
      12: 'Outpost Rule: eliminate or pin the defender of d5 (the f6 Knight) first!',
      16: 'THE PERFECT OUTPOST! White’s Knight anchors itself on d5, dominating the board, pressuring f6, and untouchable by any pawn.',
    },
    quizPrompts: {
      12: 'Black’s f6 Knight guards the d5 square. Which Bishop move pressures and pins that defender?',
      16: 'Time to plant your Knight on the dream central outpost!',
    },
  },
  'nim-ch2-seventh-rank': {
    title: 'Chapter 2: Open Files & the 7th Rank ("Two Pigs on the 7th")',
    subtitle: 'Why doubling Rooks on the 7th rank completely paralyzes the opponent',
    summary:
      'In Chapter III of My System, Nimzowitsch calls 7th-rank domination the most devastating weapon in middlegames and endgames: two Rooks on the 7th ("Two Pigs on the 7th") cage the enemy King while devouring the entire pawn base.',
    source: 'My System (1925) · Chapter III, The 7th Rank',
    players: { white: 'White (7th-Rank Mastery)', black: 'Black', event: 'My System (1925)' },
    takeaways: [
      'Seize the open file first, then immediately infiltrate the 7th rank (or 2nd rank as Black).',
      'Two Rooks on the 7th almost always win by simultaneously attacking base pawns (f7/g7/b7) and trapping the enemy King.',
    ],
    moveNotes: {
      0: '7TH-RANK INVASION! The Rook dives straight into c7, attacking b7 while dominating the open c-file!',
      1: 'Black tries to save the b7 pawn.',
      2: 'Bring the SECOND Rook onto the open c-file! This is My System’s core rule of doubling Rooks.',
      3: 'Black creates luft for the King.',
      4: 'Clears c7 for the second Rook to join ("Two Pigs on the 7th")!',
      6: 'TWO PIGS ON THE 7TH!! Both White Rooks now swarm f7 and force Black’s a8 Rook into total passivity!',
      8: 'The a6 pawn drops, and f7 will follow — a textbook technical triumph à la Nimzowitsch!',
    },
    quizPrompts: {
      0: 'The c-file stands wide open and uncontested! Invade Black’s 7th rank immediately!',
      2: 'Double your Rooks on the c-file to threaten a devastating double invasion on the 7th!',
      6: 'Complete the "Two Pigs on the 7th" formation to hammer f7!',
    },
  },
  'nim-ch3-blockade': {
    title: 'Chapter 3: Passed Pawns — Restrain, Blockade, Destroy!',
    subtitle: 'Nimzowitsch’s famous mantra: "First restrain, next blockade, lastly destroy!"',
    summary:
      'To Nimzowitsch, an enemy passed pawn is a "criminal" that must be handcuffed at once. The Knight is the ultimate blockader in chess because while halting the pawn, it continues radiating power in every direction.',
    source: 'My System (1925) · Chapter IV, The Blockade',
    players: { white: 'White', black: 'Black (Blockade)', event: 'My System (1925)' },
    takeaways: [
      'Knights make the finest blockaders because they leap right over the pawn they are restraining.',
      'When your opponent overextends a pawn, attack its base and trade off their active attacking pieces.',
    ],
    moveNotes: {
      0: 'Covers b5 and prepares controlled queenside expansion.',
      2: 'Trades off White’s active attacking Knight to calm the center.',
      3: 'White gains an e5 pawn, but Black can now target it neatly while keeping d7/e6 controlled.',
      4: 'A tactical retreat that immediately pressures the overextended e5 pawn while preparing ...f6 and ...Nc5!',
      6: 'The Knight blockades and pressures White’s vital d3 attacking Bishop at the same time!',
    },
    quizPrompts: {
      4: 'White’s pawn just pushed to e5. Where should the f6 Knight retreat to immediately counterattack the e5 pawn?',
    },
  },
  'nim-ch4-pawn-chain': {
    title: 'Chapter 4: Attacking the Base of the Pawn Chain',
    subtitle: 'Core French Defense strategy: shatter the d4 base, not the e5 head!',
    summary:
      'Nimzowitsch’s Pawn-Chain Law: when White builds a d4-e5 pawn chain, DO NOT waste energy poking at the e5 head. Strike the BASE (d4) with ...c5, ...Nc6, and ...Qb6 — once the foundation crumbles, the whole chain collapses!',
    source: 'My System (1925) · Chapter VI, The Pawn Chain',
    players: { white: 'White (d4-e5 Chain)', black: 'Black (Attack d4 Base)', event: 'My System (1925)' },
    takeaways: [
      'Always attack the BASE of the opponent’s pawn chain (the rearmost pawn holding up the rest).',
      'In the French Advance (e5), Black’s thematic sequence is ...c5, ...Nc6, ...Qb6, and ...Nh6-f5 piling onto d4.',
    ],
    moveNotes: {
      4: 'White erects the c3-d4-e5 pawn chain. The head sits on e5; the vulnerable base is d4.',
      5: 'LAW OF THE PAWN CHAIN! Immediately strike the d4 BASE with 3...c5!',
      6: 'White reinforces the d4 base.',
      7: 'Adds a second attacker against d4!',
      9: 'The classic third attacker on d4 while eyeing b2 (tying down White’s c1 Bishop)!',
      11: 'Heads for f5 to pile a FOURTH attacker onto d4!',
      15: 'Four pieces bombarding the d4 base! Pure Chapter VI strategy straight from My System.',
    },
    quizPrompts: {
      5: 'White just closed the center with 3.e5. Which pawn move immediately attacks the base of White’s chain (d4)?',
      7: 'Bring in a second attacker against the d4 base!',
      9: 'Develop your Queen to add pressure on d4 while tying down White’s c1 Bishop via b2!',
    },
  },
  'nim-ch5-zugzwang': {
    title: 'Chapter 5: The Immortal Zugzwang Game — 25...h6!!',
    subtitle: 'Sämisch vs. Nimzowitsch (Copenhagen 1923) — paralyzing an entire army',
    summary:
      'The crowning masterpiece of Aron Nimzowitsch and his philosophy of prophylaxis. With Queens and Rooks still on the board, Nimzowitsch plays the whisper-quiet 25...h6!! — leaving EVERY single White move losing material (Full-Board Zugzwang)!',
    source: 'Copenhagen 1923 · The Immortal Zugzwang Game',
    players: {
      white: 'Friedrich Sämisch',
      black: 'Aron Nimzowitsch',
      event: 'Copenhagen 1923',
      result: '0-1',
    },
    takeaways: [
      'Zugzwang isn’t limited to endgames: when an opponent’s pieces are totally suffocated, a quiet waiting move can win on the spot.',
      'A Rook on the 2nd/7th rank teamed with an active Bishop pair can paralyze a materially superior army.',
    ],
    moveNotes: {
      5: 'Queen’s Indian Defense — Nimzowitsch’s signature hypermodern weapon.',
      31: 'Clamps down on e4 and prepares an f-file offensive.',
      38: 'White tries to break free in the center, only to rip open lines for Black’s pieces.',
      41: 'BRILLIANT! Nimzowitsch sacrifices the h5 Knight to plant a monster Rook on the 2nd rank!',
      43: 'Doubles Rooks on the open f-file — White can barely breathe.',
      47: 'Seals shut the last exit for White’s queenside Rook and Knight!',
      49: 'THE IMMORTAL ZUGZWANG MOVE!! 25...h6!! Threatens nothing, yet every White piece is completely paralyzed: g4 runs into R5f3 trapping the Queen; Kh2 meets R5f3; Bc1 allows Bxb1! Sämisch resigned on the spot (0-1)!',
    },
    quizPrompts: {
      41: 'White just captured the h5 Knight. Invade White’s 2nd rank with your Rook!',
      47: 'Cripple White’s queenside by planting your Bishop right in the heart of White’s dark squares!',
      49: 'Every White piece is paralyzed except for one escape square. Play the most famous waiting move in chess history to seal full-board Zugzwang!',
    },
  },

  // --------------------------------------------------------------------------
  // BOOK 4: THE GAME OF CHESS (5 CHAPTERS)
  // --------------------------------------------------------------------------
  'tar-ch1-greek-gift': {
    title: 'Chapter 1: The Greek Gift Sacrifice (Bxh7+!)',
    subtitle: 'Classic combination dismantling kingside castling with no f6 Knight',
    summary:
      'An essential attacking pattern for every club player. Once White’s e5 pawn drives away the f6 Knight, the d3 Bishop, f3 Knight, and d1 Queen unleash the timeless 1.Bxh7+! Kxh7 2.Ng5+ followed by 3.Qh5.',
    source: 'The Game of Chess (1931) · Kingside Attacking Patterns',
    players: { white: 'White (Greek Gift)', black: 'Black', event: 'The Game of Chess (1931)' },
    takeaways: [
      'Check the 3 Greek Gift conditions: (1) no Black Knight on f6, (2) White’s Knight can leap to g5+, (3) White’s Queen can swing immediately to h5.',
      'The e5 pawn is the unsung hero, preventing any enemy Knight from returning to f6.',
    ],
    moveNotes: {
      0: 'GREEK GIFT!! 1.Bxh7+! With no Knight on f6, h7 is helpless and the Black King is dragged into the open.',
      2: 'Knight check! Opens the d1-h5 diagonal for the Queen while harassing the King.',
      3: 'After 2...Kg6, 3.Qd3+ or 3.h4 leads to an even faster checkmate.',
      4: 'Threatens Qh7# unless Black clears an escape square.',
      5: 'Black tries to open f8 for the King.',
      6: 'Sweeps up f7 with check! Black’s King is driven into the corner.',
      8: 'Repeats checks to herd the King through g8 toward the center.',
      14: 'CHECKMATE! Full synergy of the e5 pawn, g5 Knight, and Queen!',
    },
    quizPrompts: {
      0: 'Black has no Knight on f6. Unleash the classic Greek Gift sacrifice!',
      2: 'Keep up the assault with a Knight check that opens the highway for your Queen!',
      4: 'Bring the Queen into the kingside to threaten immediate checkmate on h7!',
    },
  },
  'tar-ch2-legals-mate': {
    title: 'Chapter 2: Legal’s Mate — The Immortal Queen Sacrifice',
    subtitle: 'Punishing a greedy ...Bg4 pin with 5.Nxe5!!',
    summary:
      'One of chess’s oldest tactical gems (1750) and a staple of Tarrasch’s textbook: shatter a pin against your Queen by sacrificing her outright for a gorgeous checkmate with two Knights and a Bishop.',
    source: 'Kermur Sire de Légal (Paris 1750) · The Game of Chess',
    players: { white: 'Légal de Kermeur', black: 'Saint Brie', event: 'Paris 1750', result: '1-0' },
    takeaways: [
      'A pin against your Queen is NOT an absolute pin: always check if the pinned piece can jump out to trigger a mating net!',
      'Even if Black wakes up and plays 5...dxe5, White still wins a clean pawn after 6.Qxg4.',
    ],
    moveNotes: {
      5: 'Black pins the f3 Knight to the d1 Queen.',
      7: 'A subtle blunder! Black assumes the f3 Knight cannot move because of the pin.',
      8: 'BRILLIANT!! 5.Nxe5!! White deliberately leaves the d1 Queen en prise!',
      9: 'Black greedily accepts the Queen sacrifice.',
      10: 'The Bishop strikes the weak f7 square with check — Black’s King has only one square!',
      12: 'CHECKMATE!! Legal’s Mate — two Knights and a Bishop trap the King in the center!',
    },
    quizPrompts: {
      8: 'Ignore the pin on your d1 Queen! Find the brilliant Queen sacrifice that punishes 4...g6!',
      10: 'Begin the forced mate in 2! Which piece delivers the first check?',
      12: 'Deliver checkmate with the Knight!',
    },
  },
  'tar-ch3-smothered': {
    title: 'Chapter 3: Smothered Mate (Philidor’s Legacy)',
    subtitle: 'Forcing the enemy Rook to suffocate its own King in the corner',
    summary:
      'The most satisfying Queen sacrifice motif in chess: a Double Check followed by Qg8+! forces Black’s own Rook to seal shut its King’s final escape square.',
    source: 'Philidor / Tarrasch Pattern · Smothered Mate',
    players: { white: 'White (Smothered Mate)', black: 'Black', event: 'The Game of Chess' },
    takeaways: [
      'Burn this immortal pattern into memory: Nf7+ Kg8, Nh6++ Kh8, Qg8+ Rxg8, Nf7#.',
      'Double Check is the deadliest tactical weapon because the opponent CANNOT capture or block both attackers at once.',
    ],
    moveNotes: {
      0: 'Knight check drives the King back to g8.',
      2: 'DOUBLE CHECK!! Both the h6 Knight and b3 Queen give check — Black’s King must move (the Knight cannot be taken!).',
      4: 'QUEEN SACRIFICE!! The King cannot take the Queen because the h6 Knight guards g8 — the Rook must capture!',
      6: 'SMOTHERED MATE!! Black’s King is completely suffocated by its own pieces.',
    },
    quizPrompts: {
      2: 'Unleash a Double Check so the Black King has no choice but to step back into the corner!',
      4: 'Force Black’s Rook to seal in its own King with a Queen sacrifice!',
      6: 'Finish the Smothered Mate!',
    },
  },
  'tar-ch4-tarrasch-rule': {
    title: 'Chapter 4: Tarrasch’s Rule — Rooks Belong Behind Passed Pawns',
    subtitle: 'Why a Rook behind a passed pawn grows stronger while one in front suffocates',
    summary:
      'Siegbert Tarrasch’s most famous maxim: "Rooks belong BEHIND passed pawns — both your own and your opponent’s!" As the pawn advances, a Rook behind it gains more squares every move, while a Rook in front gets squeezed to death.',
    source: 'The Game of Chess (1931) · Tarrasch’s Rule',
    players: { white: 'White (Tarrasch’s Rule)', black: 'Black', event: 'The Game of Chess (1931)' },
    takeaways: [
      'A Rook behind your passed pawn gains fresh mobility with every single step the pawn advances.',
      'A Rook placed in front of a passed pawn gets increasingly cramped — make this rule your compass in every Rook endgame!',
    ],
    moveNotes: {
      0: 'Discovered check! Drives Black’s King away while clearing space for White’s Rook to swing to the a-file.',
      2: 'TARRASCH’S RULE! Place the Rook directly BEHIND the passed a4 pawn! Every step forward (a5-a6-a7) gives the a1 Rook even greater range!',
      3: 'Black tries to blockade from the front.',
      4: 'The pawn advances with automatic protection from the Rook behind it!',
      6: 'While Black’s a6 Rook sits paralyzed in front of the pawn, White’s King strolls freely to b5 to evict it!',
    },
    quizPrompts: {
      0: 'Use a discovered check with the White King to push Black’s King back and approach the a4 pawn!',
      2: 'Apply Tarrasch’s Rule: where should the f1 Rook move to support the a4 passed pawn?',
      6: 'Black’s Rook is now stuck in front of the a5 pawn. March the White King toward b5!',
    },
  },
  'tar-ch5-rubinstein': {
    title: 'Chapter 5: Rubinstein’s Immortal — 22...Rxc3!!',
    subtitle: 'Rotlewi vs. Akiba Rubinstein (Lodz 1907) — double Rook & Queen sacrifice',
    summary:
      'Widely hailed by Grandmasters as the most harmonious tactical combination ever played. Every single one of Akiba Rubinstein’s pieces aims at White’s kingside, culminating in the jaw-dropping sacrifices 22...Rxc3!! and 23...Rd2!!.',
    source: 'Lodz 1907 · Rubinstein’s Immortal',
    players: {
      white: 'Georg Rotlewi',
      black: 'Akiba Rubinstein',
      event: 'Lodz 1907',
      result: '0-1',
    },
    takeaways: [
      'When your entire army (both Bishops, both Rooks, and Knight) converges on the enemy King, a Queen sacrifice often forces mate.',
      'Deflection hits hardest when a single enemy piece is overloaded with two defensive tasks.',
    ],
    moveNotes: {
      39: 'Every Black piece is now locked onto White’s King on h1!',
      41: 'Directly threatens Qxh2#.',
      42: 'White is forced to blunt h2, fatally exposing the lethal a8-h1 diagonal!',
      43: 'BRILLIANT!! 22...Rxc3!! Rubinstein ignores his attacked Queen on h4 to obliterate the defender of the e4 Bishop!',
      44: 'White grabs the Queen, blowing wide open the long a8-h1 diagonal!',
      45: 'SECOND ROOK SACRIFICE!! 23...Rd2!! Deflects White’s Queen from guarding BOTH the e4 Bishop and h2!',
      49: 'AN IMMORTAL QUIET FINISHER! 25...Rh3!! White’s Queen is pinned to g2 and Rxh2# is unstoppable. White resigns (0-1)!',
    },
    quizPrompts: {
      43: 'The h4 Queen is under attack by g3. Find Akiba Rubinstein’s immortal Rook sacrifice!',
      45: 'Continue Rubinstein’s masterpiece: deflect White’s Queen away from the e4 Bishop!',
      49: 'White’s Queen is pinned on g2. Find the quiet Rook move creating an unstoppable mate threat on h2!',
    },
  },

  // --------------------------------------------------------------------------
  // BOOK 5: MODERN IDEAS IN CHESS (4 CHAPTERS)
  // --------------------------------------------------------------------------
  'ret-ch1-study': {
    title: 'Chapter 1: Réti’s Impossible Endgame Study (1921)',
    subtitle: 'Chessboard geometry — chasing two distant goals at once along a diagonal!',
    summary:
      'The most famous endgame study in chess history (published 1921). At first glance White looks hopelessly lost: the h8 King can neither catch the h5 pawn NOR support the c6 pawn against the a6 King. Yet on a chessboard, moving diagonally is just as fast as moving in a straight line!',
    source: 'Richard Réti Study (1921) · White to move and draw',
    players: { white: 'Richard Réti (White)', black: 'Black', event: 'Classic Study 1921', result: '½-½' },
    takeaways: [
      'In chessboard (Chebyshev) geometry, diagonal steps cover the same distance as straight steps — letting a King chase two targets simultaneously!',
      'Always look for dual-purpose King moves in pawn endgames.',
    ],
    moveNotes: {
      0: 'MAGIC! 1.Kg7! The King marches DIAGONALLY: closing in on the h5 pawn AND racing toward its own c6 pawn at the exact same time!',
      1: 'Black pushes the passed pawn as fast as possible.',
      2: 'Keep marching diagonally! White now threatens either Ke7-d7 to escort c6, OR Ke5-f4 to catch h4!',
      3: 'After 2...h3 3.Ke7! Kb6 4.Kd7 h2 5.c7 both sides queen together (Draw!). So Black tries to capture c6 first.',
      4: 'Approaching both wings simultaneously again! Against 3...h3 4.Kd6! h2 5.c7 Kb7 6.Kd7 both pawns promote.',
      5: 'Black captures the c6 pawn.',
      6: 'INSIDE THE SQUARE! White’s King has just caught the h4 pawn — after Kg4 and Kxh4, it is a dead DRAW!',
    },
    quizPrompts: {
      0: 'White’s King seems unable to catch h5 or save c6. Which diagonal square must White’s King step to?',
      2: 'Stay on the diagonal highway to threaten both targets at once!',
      4: 'Black’s King approaches c6. Keep marching diagonally so you can either chase h4 OR support c6!',
      6: 'The c6 pawn is gone. Now step in to catch Black’s h4 pawn and clinch the draw!',
    },
  },
  'ret-ch2-tartakower': {
    title: 'Chapter 2: 11-Move Queen Sacrifice Checkmate',
    subtitle: 'Richard Réti vs. Savielly Tartakower (Vienna 1910) — 9.Qd8+!!',
    summary:
      'A legendary 11-move miniature in the Caro-Kann. When Tartakower casually leaves his King uncastled on e8, Réti unleashes the stunning Queen sacrifice 9.Qd8+!! to set up a lethal Double Check.',
    source: 'Vienna 1910 · Réti Miniature',
    players: {
      white: 'Richard Réti',
      black: 'Savielly Tartakower',
      event: 'Vienna 1910',
      result: '1-0',
    },
    takeaways: [
      'Queenside castling (O-O-O) in open positions instantly turns the a1 Rook into a cannon down the d-file.',
      'A decoy sacrifice like 9.Qd8+!! drags the enemy King straight into a fatal Double Check.',
    ],
    moveNotes: {
      9: 'Far too ambitious while Black’s King is still stuck on e8.',
      14: 'Castling queenside fires the Rook straight down the open d-file toward Black’s King!',
      15: 'A fatal blunder! Black thinks the e4 Knight is free for the taking.',
      16: 'IMMORTAL QUEEN SACRIFICE!! 9.Qd8+!! Drags Black’s King right into the crosshairs of the d1 Rook!',
      18: 'DOUBLE CHECK!! Both the g5 Bishop and d1 Rook check simultaneously! The King must flee to c7 or e8.',
      20: 'CHECKMATE! (After 10...Ke8, 11.Rd8# is mate too!) A masterpiece of Rook and Bishop synergy.',
    },
    quizPrompts: {
      16: 'The d-file is wide open and Black’s King sits on e8. Find Réti’s spectacular mate in 3!',
      18: 'Unleash a lethal Double Check with the d2 Bishop!',
      20: 'Finish the checkmate with the Bishop!',
    },
  },
  'ret-ch3-bogoljubow': {
    title: 'Chapter 3: Birth of Hypermodernism — 1.Nf3 & Fianchetto',
    subtitle: 'Richard Réti vs. Efim Bogoljubow (New York 1924) — Brilliancy Prize',
    summary:
      'Winner of the Brilliancy Prize at New York 1924! Réti puts Modern Ideas in Chess into action: inviting his opponent to build a pawn center, then tearing it apart from the flanks with the g2 and b2 Bishops and the f1 Rook.',
    source: 'New York 1924 · Brilliancy Prize',
    players: {
      white: 'Richard Réti',
      black: 'Efim Bogoljubow',
      event: 'New York 1924',
      result: '1-0',
    },
    takeaways: [
      'Hypermodernism never ignores the center — it controls and demolishes the enemy center from the flanks using fianchettoes.',
      'Back-rank pins frequently produce quiet killer moves that sever the opponent’s piece coordination.',
    ],
    moveNotes: {
      0: 'The Réti Opening: controls e5 and d4 without immediately committing a central pawn.',
      2: 'Immediately challenges d5 from the flank!',
      12: 'Both fianchettoed Bishops (g2 and b2) now rule the center from afar.',
      22: 'Undermines Black’s center to open both the b2 Bishop’s diagonal and the f-file!',
      28: 'Now White seizes the entire center backed by two monster Bishops.',
      36: 'Attacks the e8 Rook and disrupts Black’s light-square defenses.',
      44: 'All of White’s forces (Queen, h5 Bishop, f1 Rook) lock onto f7!',
      46: 'A check that forces Black’s King into the h8 corner!',
      48: 'BRILLIANT QUIET FINISHER!! 25.Be6!! Threatens Qxf8+ while attacking the d4 Rook (which cannot move because of Qxf8#!). Black resigns (1-0)!',
    },
    quizPrompts: {
      46: 'Deliver a Bishop check that sets up a deadly back-rank pin!',
      48: 'Find the quiet f7-Bishop move that cuts off e7 and wins the d4 Rook on the spot!',
    },
  },
  'ret-ch4-minority': {
    title: 'Chapter 4: The Minority Attack (Carlsbad Structure)',
    subtitle: 'The classic long-term Queen’s Gambit Exchange plan with b4-b5',
    summary:
      'One of the pillars of classical-modern strategy: in the stable Carlsbad pawn structure, march 2 queenside pawns (a & b) against Black’s 3 pawns (a, b, c) to saddle Black with a permanent weakness on c6.',
    source: 'Pawn Structure Theory · Queen’s Gambit Exchange',
    players: { white: 'White (Minority Attack)', black: 'Black (QGD)', event: 'Modern Ideas in Chess' },
    takeaways: [
      'A Minority Attack uses fewer pawns to fracture a larger opposing pawn wing.',
      'The ultimate target is creating a backward c6 pawn on the half-open c-file.',
    ],
    moveNotes: {
      6: 'Exchange Variation: immediately fixes the Carlsbad pawn structure.',
      20: 'THE PLAN BEGINS! The Rook backs up the b2-b4-b5 march aimed at shattering Black’s c6 pawn.',
      24: 'The b4-b5 thrust is ready to crack open Black’s queenside.',
    },
    quizPrompts: {
      20: 'Development is complete. Reposition the a1 Rook to prepare the b4-b5 Minority Attack!',
    },
  },

  // --------------------------------------------------------------------------
  // BOOK 6: FUNDAMENTAL CHESS ENDINGS (5 CHAPTERS)
  // --------------------------------------------------------------------------
  'eg-ch1-lucena': {
    title: 'Chapter 1: The Lucena Position — Building a Bridge (1497)',
    subtitle: 'The single most important position in all of Rook endgame theory',
    summary:
      'First published by Luis Ramírez de Lucena in 1497! When your pawn stands on the 7th rank with your King in front of it, "building a bridge" on the 4th rank is the guaranteed method to stop enemy vertical checks.',
    source: 'Lucena Position · Rook Endgame Theory',
    players: { white: 'White (Wins)', black: 'Black', event: 'Lucena Position' },
    takeaways: [
      'Memorize the 3 Lucena steps: (1) Check to push the enemy King 1 file further away, (2) Place your Rook on the 4th rank, (3) Step your King out and block the checks with the Rook.',
      'Never put the Rook on the 5th rank instead of the 4th — the opposing King would attack it when your King steps down!',
    ],
    moveNotes: {
      0: 'Step 1: Push the Black King one extra file away from the promotion lane!',
      2: 'THE KEY MOVE (BUILDING THE BRIDGE)! Park your Rook on the 4th rank! Once White’s King descends to b5, this Rook shields checks on b4.',
      4: 'Now White’s King steps out from in front of the pawn.',
      12: 'BRIDGE COMPLETE!! Checks are over, and b8=Q on the next move is unstoppable!',
    },
    quizPrompts: {
      0: 'Lucena Step 1: drive the Black King further away from the b7 pawn!',
      2: 'Lucena Step 2: build the bridge by placing your Rook on the 4th rank!',
      12: 'Block Black’s vertical check and complete the Lucena Bridge!',
    },
  },
  'eg-ch2-philidor': {
    title: 'Chapter 2: The Philidor Defense — Holding the Draw (1777)',
    subtitle: 'The foolproof drawing technique when down a pawn in a Rook endgame',
    summary:
      'Discovered by François-André Danican Philidor in 1777! Defending a pawn down, first hold the 6th rank so the enemy King cannot advance. The moment the pawn steps to the 6th rank, drop to the back rank and give endless checks from behind!',
    source: 'Philidor Defense (1777) · Rook Endgame Theory',
    players: { white: 'White', black: 'Black (Philidor Draw)', event: 'Philidor (1777)', result: '½-½' },
    takeaways: [
      'Philidor Phase 1: Put your Rook on the 6th rank (3rd rank as White) to bar the opposing King from advancing.',
      'Philidor Phase 2: The instant the enemy pawn steps onto the 6th rank, drop to the 1st rank (b1/a1) for perpetual rear checks.',
    ],
    moveNotes: {
      0: 'PHILIDOR PHASE 1! The Rook guards the 6th rank, strictly forbidding White’s King from reaching d6, e6, or f6.',
      1: 'White’s King cannot cross the 6th-rank barrier.',
      2: 'A waiting move along the 6th rank — Black needs to do nothing while the pawn stays on e5.',
      3: 'White finally pushes the pawn to the 6th rank! That is the trigger for Phase 2!',
      4: 'PHILIDOR PHASE 2!! Once the pawn reaches the 6th rank, White’s King loses its shelter in front of the pawn — drop to the 1st rank for unstoppable vertical checks!',
      6: 'CHECK FROM BEHIND! White’s King can never hide on e6 because its own pawn occupies it — a 100% theoretical DRAW!',
    },
    quizPrompts: {
      0: 'Philidor Phase 1: place your Rook on the 6th rank to stop White’s King from advancing!',
      4: 'White’s pawn just stepped onto the 6th rank (e6)! Drop your Rook to the back rank to launch perpetual checks!',
      6: 'Begin the unstoppable series of checks from behind!',
    },
  },
  'eg-ch3-square': {
    title: 'Chapter 3: The Rule of the Square',
    subtitle: 'Instantly calculate whether a King can catch a passed pawn without long calculation',
    summary:
      'Draw an imaginary square from the pawn to its queening square (d4-d8-h8-h4). If the defending King can step INSIDE that square on its turn, the pawn WILL be caught; otherwise, the pawn promotes!',
    source: 'Basic Pawn Endgame Theory · Rule of the Square',
    players: { white: 'White', black: 'Black (Chasing)', event: 'Rule of the Square', result: '½-½' },
    takeaways: [
      'Count the squares from the pawn to the promotion rank, then extend the same distance sideways to visualize the "square".',
      'If the pawn is still on its starting square (able to advance 2 squares), draw the square as if the pawn were already one rank ahead!',
    ],
    moveNotes: {
      0: 'INSIDE THE SQUARE! The d4 pawn’s square is d4-d8-h8-h4 (5×5). Stepping diagonally to g4 brings Black’s King inside — the d4 pawn is guaranteed to be caught!',
      2: 'Black’s King steps right inside the new square of the d5 pawn (d5-g5-g8-d8)!',
      4: 'One step closer — White’s pawn has no escape!',
      6: 'CAUGHT! The Rule of the Square saves clock time and prevents costly miscalculations in time trouble.',
    },
    quizPrompts: {
      0: 'The d4 pawn’s square is d4-h4-h8-d8. Step diagonally into the square to catch the pawn!',
      2: 'The pawn moved to d5. Keep chasing diagonally to stay inside the shrinking square!',
    },
  },
  'eg-ch4-distant-opp': {
    title: 'Chapter 4: Distant Opposition',
    subtitle: 'Winning a King duel across an open board using an odd 3- or 5-square gap',
    summary:
      'Opposition isn’t just for Kings one square apart! When two Kings share a file with an ODD number of empty squares between them (3 or 5), the side NOT to move holds Distant Opposition and can convert it into direct opposition.',
    source: 'Pawn Endgame Theory · Distant Opposition',
    players: { white: 'White (Distant Opposition)', black: 'Black', event: 'Classic Endgame' },
    takeaways: [
      'Always lead with your King until it reaches one of the 3 key squares (two ranks ahead of your pawn).',
      'Whenever the defending King steps to one side, outflank it from the opposite side.',
    ],
    moveNotes: {
      0: 'White’s King steps up toward the pawn and guards central entry squares.',
      2: 'Continues advancing ahead/beside the pawn before pushing e4.',
      4: 'DIRECT OPPOSITION! White’s King commands both f5 and d5 right in front of the pawn!',
      6: 'Outflanking on the opposite wing! White’s King surges ahead of the pawn and seizes the d6/e6/f6 key squares.',
      8: 'Reclaims opposition! Now the e3 pawn rolls freely to promotion escorted by a 6th-rank King.',
    },
    quizPrompts: {
      4: 'Black’s King stepped to e6. Seize direct opposition to force the Black King backward!',
      6: 'Black stepped aside to f6. Outflank from the opposite side in front of your pawn!',
    },
  },
  'eg-ch5-outside-passer': {
    title: 'Chapter 5: The Outside Passed Pawn',
    subtitle: 'Using a wing decoy to sweep up every pawn on the opposite flank',
    summary:
      'A passed pawn located furthest from the main pawn cluster is the cleanest winning weapon in King-and-Pawn endgames: push it as a decoy to drag the enemy King away while your King devours the opposite side!',
    source: 'Classic Endgame Principles · Outside Passed Pawn',
    players: { white: 'White (a5 Passed Pawn)', black: 'Black', event: 'Classic Endgame' },
    takeaways: [
      'An outside passed pawn acts like a magnet, pulling the opposing King far away from the main battlefield.',
      'While the enemy King is busy chasing the decoy on the queenside, your King freely sweeps up the kingside pawns.',
    ],
    moveNotes: {
      0: 'Push the far decoy pawn! Black’s King is FORCED to abandon its kingside pawns to chase the a-pawn.',
      4: 'Here Black’s King doesn’t even make it into the a6 pawn’s square (Ke6-d7 is too slow!), so the pawn queens outright! Even if Black’s King were closer and captured on a7, White’s King would storm e4-f5-g6 to wipe out f7-g7-h7!',
    },
    quizPrompts: {
      0: 'Launch your outside passed pawn to drag the Black King away from the kingside!',
    },
  },

  // --------------------------------------------------------------------------
  // BOOK 7: MY 60 MEMORABLE GAMES — BOBBY FISCHER (4 CHAPTERS)
  // --------------------------------------------------------------------------
  'fis-ch1-century': {
    title: 'Chapter 1: Game of the Century — 17...Be6!! (1956)',
    subtitle: 'Donald Byrne vs. Bobby Fischer (New York 1956) — the 13-year-old prodigy',
    summary:
      'At just 13 years old, Bobby Fischer demolished International Master Donald Byrne with the shocking 11...Na4!! followed by the icy Queen sacrifice 17...Be6!!, unleashing an unstoppable windmill.',
    source: 'Rosenwald Memorial · New York 1956',
    players: {
      white: 'Donald Byrne',
      black: 'Bobby Fischer (age 13)',
      event: 'New York 1956',
      result: '0-1',
    },
    takeaways: [
      'Never break development laws by moving the same piece twice while your King sits uncastled in the center.',
      'Three harmoniously coordinated minor pieces plus a Rook often overpower a lone Queen.',
    ],
    moveNotes: {
      9: 'Grünfeld Defense: Fischer immediately strikes White’s center dynamically.',
      20: 'A strategic slip: White moves the same Bishop twice while the King still lingers on e1!',
      21: 'BRILLIANT!! 11...Na4!! Shatters White’s coordination and forces open central lines straight toward White’s King!',
      25: 'Black rips open the e-file directly aimed at White’s uncastled King on e1!',
      33: 'THE MOVE OF THE CENTURY!! 17...Be6!! Fischer calmly leaves his b6 Queen hanging to unleash an unstoppable windmill!',
      37: 'The windmill begins! Each swing of the Knight between e2 and c3 harvests free material.',
      45: 'When the windmill dust settles, Fischer emerges ahead in material with a winning mating attack still raging!',
    },
    quizPrompts: {
      21: 'White forgot to castle and just wasted a tempo with 11.Bg5. Find Fischer’s razor-sharp Knight strike!',
      33: 'The b6 Queen is attacked by the c5 Bishop. Find Bobby Fischer’s most famous Queen sacrifice!',
      37: 'Start the discovered-check windmill with the c3 Knight!',
    },
  },
  'fis-ch2-rbyrne': {
    title: 'Chapter 2: 21-Move Lightning Strike — 15...Nxf2!! (1963)',
    subtitle: 'Robert Byrne vs. Bobby Fischer (U.S. Championship 1963) — Brilliancy Prize',
    summary:
      'At the 1963 U.S. Championship (where Fischer swept a historic 11/11 perfect score!), Grandmasters watching in the press room thought Black was lost — moments before Fischer detonated 15...Nxf2!! and 21...Qd7!!.',
    source: 'U.S. Championship · New York 1963 (11/11 Score)',
    players: {
      white: 'Robert Byrne',
      black: 'Bobby Fischer',
      event: 'U.S. Championship 1963',
      result: '0-1',
    },
    takeaways: [
      'Once an opponent’s fianchettoed Bishop (Bg2) is eliminated, the squares of that color around their King become fatal mating holes.',
      'A clearance sacrifice (like 19...d4!) blasts open the board’s longest diagonal.',
    ],
    moveNotes: {
      23: 'Fischer immediately opens the center to exploit White’s uncoordinated pieces.',
      27: 'The Knight dives deep into the heart of White’s territory!',
      29: 'BRILLIANT!! 15...Nxf2!! Rips apart White’s castled fortress as ...Ng4+ follows immediately!',
      31: 'Forks the King and the vital e3 pawn holding White’s entire position together!',
      35: 'Eliminates the g2 light-squared defender — now the entire a8-h1 diagonal belongs to Black’s Bishop!',
      37: 'CLEARS THE KILLER DIAGONAL! 19...d4!! Opens the long diagonal for Black’s Bishop via b7!',
      41: 'THE QUIET KNOCKOUT!! 21...Qd7!! The threats of ...Qh3+ and ...Bg2/Re1# are unstoppable. Robert Byrne immediately resigned (0-1)!',
    },
    quizPrompts: {
      29: 'Your d3 Knight sits in the enemy’s heart. Shatter White’s King shelter with a shocking sacrifice!',
      31: 'Keep pressing the attack against White’s King and the weak e3 square!',
      37: 'White’s g2 Bishop is gone. Sacrifice a pawn to blast open the a8-h1 diagonal for your a6 Bishop!',
      41: 'Find the quiet Black Queen move threatening a lethal invasion on h3!',
    },
  },
  'fis-ch3-spassky6': {
    title: 'Chapter 3: Game 6 Reykjavik 1972 — Fischer vs. Spassky',
    subtitle: 'One of the most sublime positional games in World Championship history',
    summary:
      'For the first time in his life, Fischer opened with 1.c4/d4 (instead of 1.e4!), stunning World Champion Boris Spassky. Through crystal-clear pressure on Black’s hanging pawns and a majestic kingside attack, Fischer played so beautifully that Spassky joined the audience in applauding!',
    source: 'World Championship 1972 · Reykjavik, Game 6',
    players: {
      white: 'Bobby Fischer',
      black: 'Boris Spassky',
      event: 'Reykjavik 1972 (G6)',
      result: '1-0',
    },
    takeaways: [
      'A central space wedge (e5), active Bishop diagonals (Bc4/Bd3), and an open f-file combine into unbearable pressure.',
      'When an opponent has hanging or isolated pawns, attack the structure before they can regroup.',
    ],
    moveNotes: {
      0: 'HISTORIC SURPRISE! Fischer abandons his beloved 1.e4 and steers into the QGD!',
      26: 'Hampers Black’s b8 Knight while pressuring the hanging c5 pawn.',
      34: 'Exploits the c-file pin to hunt down the e6 Bishop!',
      38: 'KEY STRATEGIC BREAK! 20.e4! Cracks Black’s rigid center and unleashes the e2 Bishop toward c4!',
      40: 'White’s e- and f-pawns gear up to storm Black’s kingside.',
      44: 'White’s Bishop locks onto the vulnerable e6 pawn along the golden a2-g8 diagonal!',
      50: 'THE DECISIVE BREAKTHROUGH! 26.f5! Blasts open the f-file for White’s twin Rooks!',
      70: 'Shifts the Bishop onto the h7 diagonal for the final coup.',
      74: 'DECISIVE EXCHANGE SACRIFICE! Removes the last defender of Spassky’s King!',
      80: 'Spassky resigned and stood up to applaud Fischer’s masterpiece (1-0)!',
    },
    quizPrompts: {
      38: 'Black’s e6-d5-c5 pawns are rigid. Which pawn break shatters the center and brings White’s Bishop to life?',
      44: 'Swing your Bishop onto the golden diagonal staring directly at e6 and Black’s King!',
      50: 'Time to tear down Black’s kingside wall and open the f-file!',
      74: 'Eliminate the f6 Knight — the last defender of Black’s King!',
    },
  },
  'fis-ch4-dragon': {
    title: 'Chapter 4: The Yugoslav Attack vs. Dragon ("Sac, Sac, Mate!")',
    subtitle: 'Fischer’s brutal formula against the Sicilian Dragon: h4-h5 and Bh6',
    summary:
      'Bobby Fischer famously summed up attacking the Sicilian Dragon: "Open the h-file, sac, sac, mate!" This chapter walks through the complete Yugoslav Attack blueprint that terrorizes Dragon players.',
    source: 'Yugoslav Attack · Fischer’s Attacking Repertoire',
    players: { white: 'White (Yugoslav Attack)', black: 'Black (Dragon)', event: 'Fischer Attacking Theory' },
    takeaways: [
      'In opposite-side castling races, every tempo is pure gold — push pawns straight at the opponent’s hook (g6).',
      'Always trade off the enemy fianchetto Bishop (Bh6 vs. Bg7) before launching the finishing blow.',
    ],
    moveNotes: {
      9: 'Sicilian Dragon: Black prepares to fianchetto on g7.',
      12: 'The trademark of the Yugoslav Attack: protects e4, stops ...Ng4, and prepares Qd2 + O-O-O + g4-h4.',
      16: 'Opposite-side castling is on — a fierce speed race toward the enemy King!',
      18: 'The pawn storm begins! Black’s g6 pawn serves as a ready-made "hook" to pry open the h-file.',
      20: 'Trades off the g7 fianchetto Bishop — without it, the dark squares around Black’s King (f6, g7, h8) collapse!',
      22: 'White’s Queen lands on h6, ready for h5 to rip open the h-file for the Rooks!',
    },
    quizPrompts: {
      12: 'Which essential Yugoslav Attack pawn move guards e4 while preventing 7...Ng4?',
      18: 'Launch your pawn storm straight at Black’s g6 hook!',
      20: 'Eliminate Black’s most important King defender on g7!',
    },
  },

  // --------------------------------------------------------------------------
  // BOOK 8: THE WORLD'S GREATEST CHESS GAMES (4 CHAPTERS)
  // --------------------------------------------------------------------------
  'ic-ch1-opera': {
    title: 'Chapter 1: The Opera Game — Paul Morphy (1858)',
    subtitle: 'The all-time greatest lesson on rapid development & sacrifices',
    summary:
      'Played in a Paris opera box in 1858. Paul Morphy sacrifices a Knight, a Rook, and finally his Queen to prove that bringing EVERY piece into the fight (including the final Rook!) crushes passive material.',
    source: 'Paris Opera House · 1858',
    players: {
      white: 'Paul Morphy',
      black: 'Duke Karl & Count Isouard',
      event: 'Paris Opera 1858',
      result: '1-0',
    },
    takeaways: [
      'Bring EVERY piece to the battlefield — Morphy’s final Rook swinging from h1 to d1 sealed the game.',
      'A central pin against an uncastled King is a weapon of mass destruction.',
    ],
    moveNotes: {
      5: 'Inaccurate; Black allows White to gain easy development tempos.',
      10: 'Threatens Qxf7# while developing the Bishop rapidly.',
      12: 'Double attack on both f7 and b7!',
      18: 'BRILLIANT!! Morphy sacrifices a Knight so Black’s King never gets the chance to castle!',
      22: 'Castling queenside locks a devastating pin down the d-file!',
      24: 'EXCHANGE SACRIFICE! Clears the way for the final Rook on h1 to thunder onto d1!',
      26: 'White’s entire army now piles onto the pinned d7 point.',
      30: 'IMMORTAL QUEEN SACRIFICE!! 16.Qb8+!! Forces the d7 Knight to block its own King’s escape.',
      32: 'CHECKMATE! The g5 Bishop and d8 Rook crown the Opera Game.',
    },
    quizPrompts: {
      18: 'Black just played 9...b5 to chase the Bishop. How did Morphy punish Black’s uncastled King in the center?',
      24: 'Sacrifice the exchange on d7 so your last Rook on h1 can immediately join the attack!',
      30: 'Complete Paul Morphy’s masterpiece: find the forced mate in 2 with a Queen sacrifice!',
    },
  },
  'ic-ch2-immortal': {
    title: 'Chapter 2: The Immortal Game — Anderssen (1851)',
    subtitle: 'Adolf Anderssen vs. Lionel Kieseritzky (London 1851) — sacrificing 2 Rooks & Queen!',
    summary:
      'The game that coined the term "Immortal Game". Adolf Anderssen lets his opponent capture a Bishop, BOTH Rooks, and finally sacrifices his Queen to deliver checkmate with just two Knights and a Bishop!',
    source: 'London 1851 · The Immortal Game',
    players: {
      white: 'Adolf Anderssen',
      black: 'Lionel Kieseritzky',
      event: 'London 1851',
      result: '1-0',
    },
    takeaways: [
      'Extra material stranded in the corner (Queen on a1, Bishop on g1) is worth zero when your King is getting mated.',
      'Interference moves (like 19.e5!) sever enemy defenders from long range.',
    ],
    moveNotes: {
      2: 'The King’s Gambit — the signature romantic opening of the 19th century!',
      20: 'Anderssen deliberately sacrifices the b5 Bishop to trap Black’s Queen out of play!',
      33: 'Black threatens to swallow both of White’s Rooks.',
      34: 'BRILLIANT!! 18.Bd6!! Anderssen leaves BOTH Rooks (a1 and g1) hanging to seal the mating net around Black’s King!',
      35: 'The first Rook falls.',
      36: 'Cuts off Black’s Queen from defending g7!',
      37: 'The second Rook falls! White is now down two full Rooks and a Bishop!',
      42: 'IMMORTAL QUEEN SACRIFICE!! 22.Qf6+!! Forces the g8 Knight to abandon control of e7!',
      44: 'IMMORTAL CHECKMATE!! 23.Be7# — just three minor pieces vanquish Black’s entire army!',
    },
    quizPrompts: {
      34: 'Both White Rooks are under attack! Ignore defense and tighten the mating net around Black’s King!',
      42: 'Finish The Immortal Game: deflect the g8 Knight with a Queen sacrifice!',
      44: 'Deliver the immortal checkmate with your Bishop!',
    },
  },
  'ic-ch3-evergreen': {
    title: 'Chapter 3: The Evergreen Game — 19.Rad1!! (1852)',
    subtitle: 'Adolf Anderssen vs. Jean Dufresne (Berlin 1852) — legendary Evans Gambit',
    summary:
      'Dubbed "The Evergreen" by Wilhelm Steinitz because its brilliance never fades. Facing Black’s threat of ...Qxf3 and ...Qxg2#, Anderssen played the coldest quiet move of the 19th century: 19.Rad1!! followed by 21.Qxd7+!!.',
    source: 'Berlin 1852 · The Evergreen Game',
    players: {
      white: 'Adolf Anderssen',
      black: 'Jean Dufresne',
      event: 'Berlin 1852',
      result: '1-0',
    },
    takeaways: [
      'When your opponent threatens mate, always check whether you have a faster forced attack with consecutive checks.',
      'Swing your last Rook (19.Rad1!!) into the center to complete the mating assault.',
    ],
    moveNotes: {
      6: 'The Evans Gambit!',
      32: 'A Knight sacrifice ripping open the g-file and wrecking Black’s kingside!',
      35: 'Black threatens ...Qxf3 followed by ...Qxg2#!',
      36: 'BRILLIANT!! 19.Rad1!! A legendary quiet move: ignores ...Qxf3 to set up a forced 5-move mating combination!',
      37: 'Black captures the Knight and threatens ...Qxg2#.',
      38: 'Destroys the defender of d7 and blasts open the lines!',
      40: 'QUEEN SACRIFICE!! 21.Qxd7+!! Drags Black’s King onto the fatal d7 square!',
      42: 'DOUBLE CHECK! The f5 Bishop and d1 Rook seal off every escape route!',
      46: 'CHECKMATE! The Evergreen Game — forever fresh through the ages.',
    },
    quizPrompts: {
      36: 'Black threatens ...Qxf3 and mate on g2. Find the icy quiet Rook move that sets up a forced mate!',
      40: 'Drag Black’s King straight into the d1 Rook’s line of fire with a Queen sacrifice!',
      42: 'Unleash a Double Check to force Black’s King onto the back rank!',
    },
  },
  'ic-ch4-kasparov': {
    title: 'Chapter 4: Kasparov’s Immortal — 24.Rxd4!! (1999)',
    subtitle: 'Garry Kasparov vs. Veselin Topalov (Wijk aan Zee 1999) — the ultimate King hunt',
    summary:
      'Widely acclaimed as the greatest game of the modern era. Garry Kasparov sacrificed BOTH Rooks (24.Rxd4!! and 25.Re7+!!) to march Veselin Topalov’s King on foot all the way from a7 to d1 — across the entire chessboard!',
    source: 'Hoogovens Wijk aan Zee · January 20, 1999',
    players: {
      white: 'Garry Kasparov (2812)',
      black: 'Veselin Topalov (2700)',
      event: 'Wijk aan Zee 1999',
      result: '1-0',
    },
    takeaways: [
      'Once an enemy King is dragged into the open, even sacrificing both Rooks can ignite an unstoppable King hunt.',
      'Never forget your reserve pieces on the quiet wing — like 36.Bf1! finally springing into action to close Kasparov’s net.',
    ],
    moveNotes: {
      46: 'KASPAROV’S IMMORTAL!! 24.Rxd4!! A bolt-from-the-blue Rook sacrifice to yank Black’s King out of its shelter!',
      47: 'Topalov accepts the gauntlet.',
      48: 'SECOND ROOK SACRIFICE!! 25.Re7+!! After 25...Qxe7 26.Qxd4+ Kb8 27.Qb6+ Bb7 28.Nc6+, White wins Black’s Queen on the spot!',
      49: 'The epic full-board King hunt begins!',
      54: 'Threatens Qb3# while trapping Black’s King along the edge of the board!',
      56: 'Attacks the a8 Bishop while threatening Rxa6#!',
      69: 'Black’s King has marched all the way from a7 down to the 1st rank (d1)!',
      70: 'The h3 Bishop — silent all game long — finally enters to deliver the knockout blow!',
      86: 'Topalov resigned (1-0). The greatest masterpiece of calculation in modern chess history!',
    },
    quizPrompts: {
      46: 'The most iconic moment of modern chess: sacrifice a Rook to shatter Black’s d4 fortress!',
      48: 'Follow Kasparov’s 15-move calculation: offer the SECOND Rook with check on the 7th rank!',
    },
  },
};

// ============================================================================
// LOCALIZATION HELPERS
// ============================================================================

function translateAuthor(author: string): string {
  return author
    .replace(/\bKomunitas\b/g, 'Community')
    .replace(/\bKamu\b/g, 'You');
}

function translateAutoMoveNoteToEn(note: string, localizedLineName: string): string {
  // Exact templates from communityCourses.ts autoMoveNote()
  if (note === 'Rokade pendek: amankan Raja dan aktifkan Benteng ke pusat.') {
    return 'Castle kingside: shelter your King and activate your Rook toward the center.';
  }
  if (note === 'Rokade panjang: amankan Raja di sayap menteri sambil menekan lajur d.') {
    return 'Castle queenside: shelter your King on the queenside while pressuring the d-file.';
  }
  if (note === 'Rokade pendek: amankan Raja di balik benteng pion dan hubungkan Benteng ke pusat.') {
    return 'Castle kingside: tuck the King behind the pawns and bring the Rook into the center.';
  }
  if (note === 'Rokade panjang: amankan Raja di sayap menteri sekaligus aktifkan Benteng di lajur d.') {
    return 'Castle queenside: shelter the King while activating the Rook on the d-file.';
  }

  let m: RegExpMatchArray | null;

  m = note.match(/^Akhir variasi .+?\. Langkah (\S+) memberi skak telak untuk mengunci inisiatif!$/);
  if (m) {
    return `End of ${localizedLineName}. ${m[1]} delivers a decisive check to lock in the initiative!`;
  }
  m = note.match(/^Akhir variasi .+?\. Pertukaran (\S+) di (\S+) mengukuhkan keunggulan posisi\.$/);
  if (m) {
    return `End of ${localizedLineName}. Capturing ${m[1]} on ${m[2]} cements your positional advantage.`;
  }
  m = note.match(/^Akhir variasi .+?\. Perwira kini terkoordinasi penuh memasuki fase middlegame\.$/);
  if (m) {
    return `End of ${localizedLineName}. Your pieces are now fully coordinated heading into the middlegame.`;
  }
  m = note.match(/^Skak (\S+) merebut tempo dan mengganggu koordinasi lawan\.$/);
  if (m) return `Check ${m[1]} wins tempo and disrupts your opponent’s coordination.`;

  m = note.match(/^Makan di (\S+) \((\S+)\) untuk membuka garis atau merebut materi penting\.$/);
  if (m) return `Capture on ${m[1]} (${m[2]}) to open lines or win key material.`;

  m = note.match(/^Kuasai pusat papan dengan dorongan (\S+)\.$/);
  if (m) return `Claim the center of the board with ${m[1]}.`;

  m = note.match(/^Tantang pusat dari sayap dengan (\S+)\.$/);
  if (m) return `Challenge the center from the flank with ${m[1]}.`;

  m = note.match(/^Kembangkan Kuda ke (\S+) \((\S+)\) mengontrol petak kunci\.$/);
  if (m) return `Develop the Knight to ${m[1]} (${m[2]}), controlling key squares.`;

  m = note.match(/^Tempatkan Gajah aktif di diagonal (\S+) \((\S+)\)\.$/);
  if (m) return `Place the Bishop actively along the ${m[1]} diagonal (${m[2]}).`;

  m = note.match(/^Aktifkan Menteri ke (\S+) \((\S+)\) menambah tekanan langsung\.$/);
  if (m) return `Activate the Queen to ${m[1]} (${m[2]}) to ramp up direct pressure.`;

  m = note.match(/^Posisikan Benteng ke lajur aktif (\S+) \((\S+)\)\.$/);
  if (m) return `Bring the Rook to the active ${m[1]} file (${m[2]}).`;

  m = note.match(/^Lanjutkan rencana .+? dengan (\S+) \((\S+) ke (\S+)\)\.$/);
  if (m) return `Continue the ${localizedLineName} plan with ${m[1]} (${m[2]} to ${m[3]}).`;

  // Previously saved SF19/ECO generated Indonesian notes (if cached in localStorage)
  m = note.match(/^Langkah tajam (\S+) memberi skak untuk merebut tempo dan mengganggu koordinasi lawan\.$/);
  if (m) return `Sharp check ${m[1]} gains tempo and disrupts your opponent’s coordination.`;

  m = note.match(/^Makan di (\S+) \((\S+)\) untuk membuka garis, menyingkirkan perwira aktif, atau menjaga ketegangan pusat\.$/);
  if (m) return `Capture on ${m[1]} (${m[2]}) to open lines, trade active pieces, or keep central tension.`;

  m = note.match(/^Dorongan pion pusat (\S+) untuk memperebutkan ruang utama dan membuka diagonal perwira\.$/);
  if (m) return `Central pawn push ${m[1]} to claim key space and open piece diagonals.`;

  m = note.match(/^Serangan sayap (\S+) untuk menantang struktur pusat lawan dari samping\.$/);
  if (m) return `Flank strike ${m[1]} to challenge the opponent’s central pawn structure.`;

  m = note.match(/^Persiapan fianchetto dengan (\S+) agar Gajah dapat menguasai diagonal panjang\.$/);
  if (m) return `Prepare the fianchetto with ${m[1]} so the Bishop can dominate the long diagonal.`;

  m = note.match(/^Kembangkan Kuda ke petak alami (\S+) \((\S+)\) untuk mengontrol petak-petak pusat\.$/);
  if (m) return `Develop the Knight to its natural square ${m[1]} (${m[2]}) controlling central squares.`;

  m = note.match(/^Tempatkan Gajah aktif di diagonal kunci (\S+) \((\S+)\) menekan posisi lawan\.$/);
  if (m) return `Place the Bishop actively on the key diagonal ${m[1]} (${m[2]}) to pressure the opponent.`;

  m = note.match(/^Aktifkan Benteng ke lajur pusat\/semi-terbuka (\S+) \((\S+)\)\.$/);
  if (m) return `Activate the Rook to the central/half-open file on ${m[1]} (${m[2]}).`;

  m = note.match(/^Lanjutkan teori .+? dengan (\S+) \((\S+) ke (\S+)\)\.$/);
  if (m) return `Continue ${localizedLineName} theory with ${m[1]} (${m[2]} to ${m[3]}).`;

  m = note.match(/^Posisi khas (.+?) \(([^)]+)\)\. (.*)$/);
  if (m) {
    const [, varName, eco, tail] = m;
    const enTail = tail
      .replace(/^Langkah (\S+) memberi skak dengan tempo! /, '$1 delivers check with tempo! ')
      .replace(/^Pertukaran (\S+) di (\S+) membuka jalur strategis\. /, 'Capturing $1 on $2 opens key lines. ')
      .replace(
        'Gambit ini mengorbankan materi demi tempo serangan dan garis terbuka.',
        'This gambit sacrifices material for attacking tempo and open lines.'
      )
      .replace(
        'Pertukaran ini menyederhanakan pusat dan membentuk struktur pion yang jelas.',
        'This exchange simplifies the center and clarifies the pawn structure.'
      )
      .replace(
        'Struktur pion tertutup memberi keunggulan ruang sekaligus target serangan balik di dasar rantai pion.',
        'The closed pawn structure grants space while creating counterplay targets at the base of the chain.'
      )
      .replace(
        'Gajah fianchetto menguasai diagonal panjang sebagai senjata utama permainan tengah.',
        'The fianchettoed Bishop controls the long diagonal as a key middlegame weapon.'
      )
      .replace(
        'Semua perwira utama kini terkoordinasi memasuki fase permainan tengah.',
        'Your core pieces are now coordinated heading into the middlegame.'
      );
    return `Typical ${varName.replace(/^Cabang SF19:/, 'SF19 Branch:').replace(/^Alternatif SF19:/, 'SF19 Alt:')} (${eco}). ${enTail}`;
  }

  return note;
}

export function localizeOpeningLine(line: OpeningLine, lang?: AppLanguage): OpeningLine {
  if (lang !== 'en') return line;

  const builtinEn = BUILTIN_LINE_EN[line.id];
  const commEn = COMMUNITY_LINE_EN[line.id];
  const lineEn = builtinEn ?? commEn;

  const translatedName =
    lineEn?.name ??
    line.name
      .replace(/^Cabang SF19:/, 'SF19 Branch:')
      .replace(/^Alternatif SF19:/, 'SF19 Alt:');

  let changed = translatedName !== line.name;

  const translatedMoves = line.moves.map((mv, idx) => {
    const overrideNote = lineEn?.notes?.[idx];
    if (overrideNote !== undefined) {
      if (overrideNote !== mv.note) changed = true;
      return { ...mv, note: overrideNote };
    }
    if (mv.note) {
      const autoEn = translateAutoMoveNoteToEn(mv.note, translatedName);
      if (autoEn !== mv.note) {
        changed = true;
        return { ...mv, note: autoEn };
      }
    }
    return mv;
  });

  let translatedPuzzle = line.puzzle;
  if (line.puzzle && builtinEn?.puzzleExplanation) {
    changed = true;
    translatedPuzzle = {
      ...line.puzzle,
      explanation: builtinEn.puzzleExplanation,
    };
  }

  if (!changed) return line;
  return {
    ...line,
    name: translatedName,
    moves: translatedMoves,
    ...(translatedPuzzle ? { puzzle: translatedPuzzle } : {}),
  };
}

export function localizeCourse<T extends Course>(course: T, lang?: AppLanguage): T {
  if (lang !== 'en') return course;

  const en = COURSE_EN[course.id];
  const hasAuthor =
    'author' in course && typeof (course as { author?: unknown }).author === 'string';

  const localizedLines = course.lines.map((line) => localizeOpeningLine(line, lang));

  const localized: T = {
    ...course,
    ...(en
      ? {
          ...(en.title ? { title: en.title } : {}),
          subtitle: en.subtitle,
          description: en.description,
          keyIdeas: en.keyIdeas,
        }
      : {}),
    lines: localizedLines,
  };

  if (hasAuthor) {
    const currentAuthor = (course as unknown as { author: string }).author;
    (localized as unknown as { author: string }).author =
      en?.author ?? translateAuthor(currentAuthor);
  }

  return localized;
}

export function localizeCommunityCourse<T extends Course & { author?: string }>(
  course: T,
  lang?: AppLanguage
): T {
  if (lang !== 'en') return course;
  const localized = localizeCourse(course, lang);
  if (typeof course.author === 'string') {
    const en = COURSE_EN[course.id];
    return {
      ...localized,
      author: en?.author ?? translateAuthor(course.author),
    };
  }
  return localized;
}

export function localizeEndgame(
  challenge: EndgameChallenge,
  lang?: AppLanguage
): EndgameChallenge {
  if (lang !== 'en') return challenge;
  const en = ENDGAME_EN[challenge.id];
  if (!en) return challenge;
  return {
    ...challenge,
    title: en.title,
    hint: en.hint,
    explanation: en.explanation,
  };
}

export function localizeMiddlegame(
  challenge: MiddlegameChallenge,
  lang?: AppLanguage
): MiddlegameChallenge {
  if (lang !== 'en') return challenge;
  const en = MIDDLEGAME_EN[challenge.id];
  if (!en) return challenge;
  return {
    ...challenge,
    title: en.title,
    hint: en.hint,
    explanation: en.explanation,
  };
}

export function localizeBookChapter(
  chapter: BookChapter,
  lang?: AppLanguage
): BookChapter {
  if (lang !== 'en') return chapter;
  const en = CHAPTER_EN[chapter.id];
  if (!en) return chapter;

  return {
    ...chapter,
    title: en.title,
    subtitle: en.subtitle,
    summary: en.summary,
    source: en.source ?? chapter.source,
    players: chapter.players
      ? {
          ...chapter.players,
          ...(en.players ?? {}),
        }
      : chapter.players,
    takeaways: en.takeaways,
    moves: chapter.moves.map((mv, idx) => {
      const noteOverride = en.moveNotes?.[idx];
      const quizOverride = en.quizPrompts?.[idx];
      if (noteOverride === undefined && quizOverride === undefined) {
        return mv;
      }
      return {
        ...mv,
        ...(noteOverride !== undefined ? { note: noteOverride } : {}),
        ...(quizOverride !== undefined ? { quizPrompt: quizOverride } : {}),
      };
    }),
  };
}

export function localizeBook(book: ChessBook, lang?: AppLanguage): ChessBook {
  if (lang !== 'en') return book;
  const en = BOOK_EN[book.id];
  return {
    ...book,
    ...(en
      ? {
          ...(en.title ? { title: en.title } : {}),
          ...(en.author ? { author: en.author } : {}),
          ...(en.year ? { year: en.year } : {}),
          description: en.description,
        }
      : {}),
    chapters: book.chapters.map((ch) => localizeBookChapter(ch, lang)),
  };
}
