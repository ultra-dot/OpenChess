export interface CommunityLineEn {
  name?: string;
  notes?: Record<number, string>;
}

export const COMMUNITY_LINE_EN: Record<string, CommunityLineEn> = {
  // =========================================================================
  // 1. ALIEN GAMBIT (22 lines)
  // =========================================================================
  'ag-bg4-ke8': {
    name: 'Main Trap: 7...Bg4? 8.Ne5+! Ke8',
    notes: {
      8: 'Ng5! Baiting Black into pushing ...h6 to trigger the Alien Gambit trap.',
      10: 'Nxf7!! This is the Alien Gambit! Sacrifice the Knight to drag the Black King out of hiding.',
      12: 'Nf3! Key move: opens the diagonal for Bc4+ while preparing the Ne5+ leap.',
      13: 'The most common blitz mistake! Black thinks the f3 Knight can be pinned.',
      14: 'Ne5+!! Main trap springs! The Knight jumps with check while attacking the undefended g4 Bishop.',
      16: 'Nxg4! Material is restored, White is up a pawn, and Black’s King can never castle.',
      18: 'Qxg4! White’s Queen dominates the kingside in a completely winning position.',
    },
  },
  'ag-bg4-kg8': {
    name: 'Main Trap: 7...Bg4? 8.Ne5+! Kg8',
    notes: {
      14: 'Ne5+! A crushing tactical check — the g4 Bishop falls by force.',
      18: 'Bc4+! Before recapturing on g4, throw in the Bishop check to drive the Black King into the h7 corner.',
      20: 'Qxg4! White has an extra pawn, the Bishop pair, and a direct attack on the h7 King.',
    },
  },
  'ag-e6-bd6': {
    name: 'Solid Reply 7...e6 8.Bd3 Bd6',
    notes: {
      14: 'Bd3! Targeting the weak g6 and h7 squares — a classic Alien Gambit setup once Black blocks the diagonal with ...e6.',
      18: 'Ne5+! The Knight lands on a dominant e5 outpost, forcing the King back to g8.',
      20: 'Qe2! Connects the Rooks and prepares to swing the Queen to e4, threatening mate on h7.',
    },
  },
  'ag-e6-be7': {
    name: 'Passive Reply 7...e6 8.Bd3 Be7',
    notes: {
      16: 'Ne5+! Forces the King to g8 while preparing an invasion on the light squares f7 and g6.',
      18: 'Bg6! Locks in the Black King and threatens the Nf7 fork.',
      20: 'Nf7! Deadly fork of the d8 Queen and h8 Rook.',
    },
  },
  'ag-bf5-bc4': {
    name: 'vs 7...Bf5: 8.Bc4+ e6 9.Ne5+ Attack',
    notes: {
      14: 'Bc4+! An immediate check forcing Black to block with ...e6, weakening the light squares.',
      16: 'Ne5+! The Knight claims its dream outpost with check.',
      20: 'Qe2! Piles full pressure onto the weak e6 pawn and prepares g4/f4.',
    },
  },
  'ag-bf5-ne5-g4': {
    name: 'vs 7...Bf5: Aggressive 8.Ne5+ Kg8 9.Bc4+ e6 10.g4!',
    notes: {
      18: 'g4! Brutally attacks the f5 Bishop so the defense of the e6 pawn collapses!',
      20: 'Bxe6+! Snatches the e6 pawn with check while tearing open Black’s King shelter.',
      22: 'f3! Drives back the e4 Bishop and locks in a lethal initiative.',
    },
  },
  'ag-c5-refutation': {
    name: 'Critical Refutation 7...c5 8.Bc4+ e6',
    notes: {
      13: '7...c5 is the engine’s strongest reply, counterattacking White’s center immediately.',
      14: 'Bc4+! Keep the initiative rolling with a check along the a2-g8 diagonal.',
      16: 'Qe2! Pressures the pinned e6 pawn, making it hard for Black to complete development.',
      20: 'Re1! Every White piece aims straight at the vulnerable e6 pawn.',
    },
  },
  'ag-qd5-trap': {
    name: 'vs 7...Qd5: Queen Pin Trap 8.Ne5+ Kg8 9.Bc4!!',
    notes: {
      14: 'Ne5+! Forces the King to g8 so the a2-g8 diagonal opens wide.',
      16: 'Bc4!! Pins the d5 Queen straight to the g8 King — Black’s Queen is lost by force!',
      18: 'Nxc4! White wins a full Queen — an instant Alien Gambit knockout!',
    },
  },
  'ag-kg8-bc4': {
    name: 'vs 7...Kg8: Direct Attack 8.Bc4+ e6',
    notes: {
      14: 'Bc4+! Seize the crucial diagonal the moment the King retreats to g8.',
      18: 'Qe2! Keeps watch over e6 and prepares a transfer to e4.',
    },
  },
  'ag-ke8-bd3': {
    name: 'vs 7...Ke8: Pressure 8.Bd3 Be6 9.O-O',
    notes: {
      14: 'Bd3! Eyes the weak g6 square while the King retreats to e8 without castling rights.',
      18: 'Re1! Targets the e6 Bishop along the open e-file.',
    },
  },
  'ag-be6-bd3': {
    name: 'vs 7...Be6 (Solid Setup): 8.Bd3 Kg8 9.O-O',
    notes: {
      13: '7...Be6 blocks the a2-g8 diagonal and guards f7 and d5.',
      14: 'Bd3! Switch targets to the light squares g6 and h7.',
      20: 'Ne5! The Knight dominates the center and pressures the f7 Bishop.',
    },
  },
  'ag-nbd7': {
    name: 'vs 7...Nbd7: 8.Bc4+ e6 9.O-O Nb6 10.Bb3',
    notes: {
      14: 'Bc4+! Forces the e6 pawn forward, hemmed-in c8 Bishop included.',
      18: 'Bb3! Keep the light-squared Bishop alive on the lethal a2-g8 diagonal.',
    },
  },
  'ag-g6': {
    name: 'vs 7...g6 (Fianchetto): 8.Bc4+ Kg7 9.O-O',
    notes: {
      14: 'Bc4+! Pushing ...g6 leaves gaping light-square holes around the Black King.',
      20: 'Ne5! Pressures the g6 pawn and clears the path for the Queen to d3 or g4.',
    },
  },
  'ag-qb6': {
    name: 'vs 7...Qb6: 8.Bc4+ e6 9.O-O Be7 10.Ne5+',
    notes: {
      18: 'Ne5+! Ignore the pressure on b2 — the direct attack on the King is far faster.',
      20: 'Qd3! Threatens Ng6 or Qg6, closing in on checkmate.',
    },
  },
  'ag-qa5': {
    name: 'vs 7...Qa5+: 8.Bd2 Qd5 9.Ne5+ Kg8 10.Bc4!',
    notes: {
      14: 'Bd2! Blocks the check while kicking the Queen with tempo.',
      18: 'Bc4!! Transposes into the Queen pin trap that wins Black’s Queen on the spot!',
      20: 'Nxc4! Black’s Queen is gone by move 11.',
    },
  },
  'ag-qc7': {
    name: 'vs 7...Qc7: 8.Bc4+ e6 9.O-O Bd6 10.Qe2',
    notes: {
      20: 'Ne5+! The Knight storms into a dominant outpost backed by the c4 Bishop and e2 Queen.',
    },
  },
  'ag-declined-qd5': {
    name: 'Alien Declined 6...Qd5: 7.Nxh8 Qe4+ 8.Be3',
    notes: {
      11: 'Black refuses the Knight on f7 and tries to counterattack with ...Qd5.',
      12: 'Nxh8! Grab the h8 Rook for free!',
      18: 'Qf3! Forces a Queen trade while keeping a full Rook advantage.',
    },
  },
  'ag-declined-qc7': {
    name: 'Alien Declined 6...Qc7: 7.Nxh8 Bf5 8.Bd3',
    notes: {
      12: 'Nxh8! White is immediately up the exchange and a full pawn.',
      16: 'Qxd3! The Qg6+ threat is severe while the h8 Knight is ready to escape.',
    },
  },
  'ag-dev-5bf5': {
    name: 'Early Deviation 5...Bf5: 6.Ng3 Bg6 7.h4 h6 8.Nf3',
    notes: {
      9: 'Black skips ...h6 and develops the Bishop to f5 instead.',
      12: 'Ne5! Attacks f7 with both Knights at once — super aggressive!',
      18: 'Nxe6! Captures the e6 pawn and shatters Black’s structure.',
    },
  },
  'ag-dev-5e6': {
    name: 'Early Deviation 5...e6: 6.N1f3 Be7 7.Ne5',
    notes: {
      12: 'Nxf7! Even after ...e6, if Black plays ...h6, the Alien sacrifice still works!',
      14: 'Ne5+! Immediately claims the center with check.',
    },
  },
  'ag-dev-5qd5': {
    name: 'Early Deviation 5...Qd5: 6.N1f3 h6 7.c4 Qa5+ 8.Bd2',
    notes: {
      12: 'c4! Kicks the d5 Queen with tempo and grabs central space.',
      16: 'Nxf7! Still smashes f7 with tremendous tempo.',
    },
  },
  'ag-bonjour-french': {
    notes: {
      10: 'Nxf7!! The Bonjour Alien — the exact same idea against a Rubinstein French that allows 5.Ng5 h6!',
      16: 'Ne5+! The Knight leaps into the center with a sharp kingside attack.',
    },
  },

  // =========================================================================
  // 2. STAFFORD GAMBIT (10 lines)
  // =========================================================================
  'stf-oh-no-queen': {
    name: '"Oh No My Queen!" Trap (5.d3 Bc5 6.Bg5)',
    notes: {
      5: 'Nc6!! This is the Stafford Gambit — invite White to capture on c6.',
      7: 'dxc6! Opens diagonals for the c8 Bishop and d8 Queen in a single recapture.',
      9: 'Bc5! Zeroes in on the weak f2 square.',
      11: 'Nxe4!! "Oh no, my Queen!" Sacrificing the Queen for a forced checkmate in 2 moves!',
      13: 'Bxf2+! Forces the White King to e2.',
      15: 'Bg4#! A gorgeous pure checkmate with just Bishops and a Knight!',
    },
  },
  'stf-d3-be2-h5': {
    name: 'vs 5.d3 Bc5 6.Be2 h5! (Ng4 Attack)',
    notes: {
      11: 'h5! The signature Stafford move: clears the way for ...Ng4 and prevents g4 from kicking the Bishop.',
      13: 'Ng4! Threatens ...Qh4 along with an assault on f2 and h2.',
      15: 'Qd6! Threatens ...Qh2# mate while setting a trap against 16.hxg4?? hxg4!',
    },
  },
  'stf-nc3-bc5-be2': {
    name: 'vs 5.Nc3 Bc5 6.Be2 h5! 7.O-O Ng4',
    notes: {
      11: 'h5! Prepares ...Ng4 with battery threats like ...Qd4 or ...Qh4.',
      17: 'Qh4! All of Black’s pieces swarm the White King immediately.',
    },
  },
  'stf-nc3-bc5-bc4': {
    name: 'vs 5.Nc3 Bc5 6.Bc4? Ng4! 7.O-O Qh4',
    notes: {
      11: 'Ng4! Immediately punishes 6.Bc4 with double threats on f2 and Qh4.',
      13: 'Qh4! Threatens both Qxh2# and Bxf2+ at once.',
      15: 'Nxf2! Completely rips open White’s kingside defenses.',
    },
  },
  'stf-e5-ne4': {
    name: 'vs 5.e5 Ne4! (Bc5 & Qh4 Threats)',
    notes: {
      9: 'Ne4! The Knight jumps aggressively into the center, ready to sacrifice itself if White gets greedy.',
      11: 'Bc5! Deadly trap — if 6.dxe4??, the d1 Queen falls immediately!',
      13: 'Bxf2+! Lures the King to e2 so 8...Bg4+ wins the d1 Queen!',
    },
  },
  'stf-e5-d4-qh4': {
    name: 'vs 5.e5 Ne4 6.d4 Qh4!',
    notes: {
      11: 'Qh4! Immediately threatens Qxf2# checkmate.',
      15: 'O-O-O! Castles queenside with a huge lead in development and pressure down the d-file.',
    },
  },
  'stf-f3-bc5': {
    name: 'vs 5.f3 (Engine Refutation): 5...Nh5 6.g3 f5 7.d3 Bc5',
    notes: {
      9: 'Nh5! Classic Stafford maneuver against 5.f3 — threatening ...Qh4+!',
      11: 'f5! Tears open the diagonal and f-file after White weakens the kingside.',
      13: 'Bc5! Activates the Bishop toward f2 and prepares kingside castling.',
    },
  },
  'stf-bc4-bc5': {
    name: 'vs 5.Bc4 Bc5 6.O-O Ng4',
    notes: {
      11: 'Ng4! The Qh4 threat is lethal because f2 has no Knight defender.',
      15: 'Qd6! Builds a deadly battery aimed at h2.',
    },
  },
  'stf-d3-be3-ng4': {
    name: 'vs 5.d3 Bc5 6.Be3 Bxe3 7.fxe3 Ng4',
    notes: {
      13: 'Ng4! Swiftly targets the weak e3 pawn.',
      15: 'Qg5! Double pressure on the e3 pawn and the light squares.',
    },
  },
  'stf-declined-nf3': {
    name: 'Stafford Declined 4.Nf3 Nxe4',
    notes: {
      7: 'Nxe4! Regains the e4 pawn with a very comfortable, active symmetrical position.',
    },
  },

  // =========================================================================
  // 3. JOBAVA LONDON SYSTEM (8 lines)
  // =========================================================================
  'job-bf5-f3': {
    name: 'Main Line vs 3...Bf5: f3 + g4 Plan',
    notes: {
      4: 'Bf4! The signature Jobava London setup — ready for Nb5 or the f3-g4 pawn storm.',
      6: 'f3! Prepares the g4-h4 pawn storm to drive away the f5 Bishop.',
      8: 'g4! Gains massive kingside space with tempo.',
      10: 'h4! Threatens h5 to trap the g6 Bishop outright.',
    },
  },
  'job-e6-nb5': {
    name: 'Trap 3...e6?: 4.Nb5! Na6 5.e3',
    notes: {
      6: 'Nb5! Immediately punishes 3...e6 with the Nxc7+ fork threat — forcing Black’s Knight to the passive a6 square!',
    },
  },
  'job-c5-e3': {
    name: 'vs 3...c5: 4.e3 cxd4 5.exd4 a6 6.Nf3',
    notes: {
      6: 'e3! Reinforces d4 and clears lines for Nb5 and Bd3.',
      12: 'Na4! Defends the extra c5 pawn and eyes the b6 square.',
    },
  },
  'job-a6-e3': {
    name: 'vs 3...a6 (Anti-Nb5): 4.e3 c5 5.dxc5',
    notes: {
      6: 'e3! Since Black spent a tempo on ...a6, White develops quickly and comfortably.',
    },
  },
  'job-g6-qd2': {
    name: 'vs 3...g6 (KID Setup): 4.Qd2 Bg7 5.Bh6',
    notes: {
      6: 'Qd2! Sets up the Qd2+Bf4 battery to trade off Black’s fianchettoed g7 Bishop.',
      10: 'O-O-O! Castles on opposite sides to launch an h4-h5 kingside assault.',
    },
  },
  'job-c6-e3': {
    name: 'vs 3...c6 (Slav Setup): 4.e3 Bf5 5.f3',
    notes: {
      14: 'g5! Kicks the f6 Knight and dominates the entire kingside.',
    },
  },
  'job-vs-kid-e4': {
    name: 'vs 1.d4 Nf6 2.Nc3 g6 3.e4! (Pirc Transposition)',
    notes: {
      4: 'e4! When Black omits ...d5, seize the full center with e4 and go straight into the 150 Attack!',
    },
  },
  'job-vs-benoni': {
    name: 'vs 1.d4 Nf6 2.Nc3 c5 3.d5',
    notes: {
      4: 'd5! Claims big central space Benoni-style with smooth development.',
    },
  },

  // =========================================================================
  // 4. SMITH-MORRA GAMBIT (7 lines)
  // =========================================================================
  'sm-classical': {
    name: 'Classical Accepted (4...Nc6 5.Nf3 e6 6.Bc4)',
    notes: {
      4: 'c3! The Smith-Morra Gambit — invest a pawn for a huge lead in development.',
      10: 'Bc4! Targets the f7 square, defended only by the King.',
      14: 'Bg5! Provokes kingside weaknesses before retreating the Bishop to e3.',
    },
  },
  'sm-chicago': {
    notes: {
      14: 'Qe2! Clears d1 for the Rook and prepares e5 or Nd5.',
      18: 'Rd1! Seizes the open d-file directly opposite Black’s Queen.',
    },
  },
  'sm-siberian-safe': {
    notes: {
      14: 'Watch out! This is the famous Siberian Trap pattern — see how dangerous 9.h3? is when Black has ...Nd4!',
    },
  },
  'sm-anti-siberian-fix': {
    name: 'Siberian Trap Refutation (8.Nb5! Qb8 9.e5!)',
    notes: {
      16: 'Rd1! Not h3?! — White shuts down the Siberian trick while lining up the Nd5!! blow.',
      18: 'Nd5! A trademark Smith-Morra tactical strike that blows open Black’s King.',
    },
  },
  'sm-fianchetto': {
    name: 'vs Fianchetto (4...g6 5.Nf3 Bg7 6.Bc4)',
    notes: {
      12: 'e5! Blunts the g7 Bishop’s diagonal and claims big central space.',
    },
  },
  'sm-declined-nf6': {
    name: 'Morra Declined 3...Nf6 (Alapin Transposition)',
    notes: {
      6: 'e5! Kicks the f6 Knight with tempo and regains the d4 pawn comfortably.',
    },
  },
  'sm-declined-d3': {
    name: 'Morra Declined 3...d3: 4.Bxd3 Nc6 5.c4',
    notes: {
      12: 'c4! Establishes a very comfortable Maróczy Bind structure for White.',
    },
  },

  // =========================================================================
  // 5. ENGLUND GAMBIT (6 lines)
  // =========================================================================
  'eng-main-trap': {
    name: 'Main Trap 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Bc3?? Bb4!',
    notes: {
      5: 'Qe7! Pressures the e5 pawn while opening the b4 square for the Queen.',
      7: 'Qb4+! A triple attack on the King, the f4 Bishop, and the b2 pawn!',
      9: 'Qxb2! Attacks the a1 Rook — baiting the classic blunder 6.Bc3??.',
      11: 'Bb4!! Pins the c3 Bishop with lethal effect!',
      15: 'Qc1#! Instant checkmate on move 8!',
    },
  },
  'eng-bc3-qd2-nxc3': {
    name: 'Main Trap: 6.Bc3 Bb4 7.Bxb4 Nxb4',
    notes: {
      13: 'Nxb4! Threatens ...Nxc2+ (forking King and Rook) as well as ...Qxa1.',
    },
  },
  'eng-nc3-refutation': {
    name: 'vs 6.Nc3 (Refutation): 6...Bb4 7.Rb1 Qa3',
    notes: {
      11: 'Bb4! Keeps the c3 Knight pinned and maintains piece activity.',
    },
  },
  'eng-hartlaub': {
    notes: {
      3: 'd6! A sounder choice than 2...Nc6 — frees both Bishops for rapid development.',
    },
  },
  'eng-soller': {
    notes: {
      5: 'f6! Sacrifices a pawn for rapid development and an open f-file.',
    },
  },
  'eng-declined-d5': {
    name: 'Englund Declined 2.d5: 2...Bc5 3.e4 d6',
    notes: {
      7: 'f5! Immediately undermines the base of White’s e4 pawn chain.',
    },
  },

  // =========================================================================
  // 6. TRAXLER COUNTERATTACK (6 lines)
  // =========================================================================
  'trx-kxf2-kg1': {
    name: 'Main Line 5.Nxf7 Bxf2+! 6.Kxf2 Nxe4+ 7.Kg1 Qh4',
    notes: {
      7: 'Bc5!! The Traxler Counterattack! Leave f7 hanging to launch a counter-assault on f2!',
      9: 'Bxf2+!! The legendary Bishop sacrifice — dragging the White King into the line of fire.',
      13: 'Qh4! Threatens ...Qf2# mate while setting up ...Qd4+.',
      17: 'Nd4! The Knight joins the attack with the deadly ...Nde2+ fork threat.',
    },
  },
  'trx-kxf2-ke3': {
    name: 'King to the Center: 6.Kxf2 Nxe4+ 7.Ke3 Qh4',
    notes: {
      17: 'Qd4+! Hunts the King in the center while eyeing the c4 Bishop.',
      19: 'd5! Opens the c8 Bishop’s diagonal with an unstoppable mating attack.',
    },
  },
  'trx-kf1-qe7': {
    name: 'White Declines the Bishop: 6.Kf1 Qe7 7.Nxh8 d5!',
    notes: {
      11: 'Qe7! Saves the Queen while guarding the f2 Bishop and preparing ...d5!',
      13: 'd5! Frees the c8 Bishop for a deadly ...Bg4.',
    },
  },
  'trx-bxf7-bb3': {
    name: 'Strongest Refutation 5.Bxf7+ Ke7 6.Bb3',
    notes: {
      9: 'Ke7! Stay calm — the King is actually safe while the f-file opens for the Rook.',
      15: 'Qe8! Plans ...Qg6 and ...h6 to spark a kingside counterattack.',
    },
  },
  'trx-bxf7-bd5': {
    name: 'vs 5.Bxf7+ Ke7 6.Bd5',
    notes: {
      13: 'Qe8! Prepares to swing to g6 while opening possibilities for ...Bg4.',
    },
  },
  'trx-d4-d5': {
    name: 'White Plays 5.d4: 5...d5 6.exd5 Nxd4',
    notes: {
      13: 'b5! Active counterattack against the c4 Bishop.',
    },
  },

  // =========================================================================
  // 7. EVANS GAMBIT (5 lines)
  // =========================================================================
  'ev-ba5-main': {
    name: 'Accepted 5...Ba5 (Main Line 6.d4 exd4 7.O-O)',
    notes: {
      6: 'b4!! The Evans Gambit! Lures the c5 Bishop away from the center.',
      10: 'd4! Blasts open the center while Black’s King is still stuck on e8.',
      18: 'Ba3! The classic Evans Gambit move — stops Black from castling kingside!',
    },
  },
  'ev-be7': {
    name: 'Accepted 5...Be7 (Lasker Defense): 6.d4 Na5 7.Be2',
    notes: {
      10: 'd4! Claims full control of the center.',
      16: 'e5! Kicks the f6 Knight and launches a kingside attack.',
    },
  },
  'ev-bc5': {
    name: 'Accepted 5...Bc5: 6.d4 exd4 7.O-O d6 8.cxd4 Bb6',
    notes: {
      14: 'cxd4! White’s d4+e4 pawn center is majestic and every piece springs to life.',
    },
  },
  'ev-declined-bb6': {
    name: 'Evans Declined 4...Bb6: 5.a4 a6 6.Nc3',
    notes: {
      8: 'a4! Threatens a5 to trap the b6 Bishop while seizing queenside space.',
    },
  },
  'ev-bd6': {
    name: 'Accepted 5...Bd6: 6.d4 Nf6 7.O-O O-O 8.Re1',
    notes: {
      14: 'Re1! Black’s Bishop on d6 blocks the d7 pawn, leaving Black terribly cramped.',
    },
  },

  // =========================================================================
  // 8. DANISH GAMBIT (4 lines)
  // =========================================================================
  'dan-schlechter': {
    notes: {
      8: 'Bxb2! Two monster Bishops immediately rake f7 and g7.',
      12: 'Bxf7+! Crucial tactic trading Queens while wrecking Black’s King structure.',
    },
  },
  'dan-bb4-nc3': {
    name: 'vs 5...Bb4+: 6.Nc3 Nf6 7.Nge2',
    notes: {
      12: 'Nge2! Avoids doubled pawns — castle quickly and storm the kingside.',
    },
  },
  'dan-nf6-nc3': {
    name: 'vs 5...Nf6: 6.Nc3 Bb4 7.Nge2 d6 8.O-O',
    notes: {
      14: 'O-O! Secures the King and connects the Rooks to attack Black’s kingside.',
      16: 'Nd5! The Knight leaps into the center, threatening to shatter Black’s kingside with Nxf6+.',
    },
  },
  'dan-declined-d5': {
    name: 'Danish Declined 3...d5: 4.exd5 Qxd5 5.cxd4',
    notes: {
      8: 'cxd4! White gets a super-active IQP position with faster development.',
    },
  },

  // =========================================================================
  // 9. SCOTCH GAMBIT & GÖRING GAMBIT (5 lines)
  // =========================================================================
  'sg-bc5-c3-trap': {
    name: 'Scotch Gambit: Trap 4...Bc5 5.c3 dxc3? 6.Bxf7+!',
    notes: {
      6: 'Bc4! The Scotch Gambit — prioritize rapid development and pressure on f7.',
      10: 'Bxf7+!! Classic sacrifice — wins back the c5 Bishop with the Qd5+ Queen fork!',
      14: 'Qxc5+! Material is level again while Black has lost castling rights.',
    },
  },
  'sg-nf6-e5': {
    notes: {
      8: 'e5! Pushes with tempo to seize full initiative.',
      12: 'Nxd4! Regains the pawn while leaving Black’s queenside structure damaged.',
    },
  },
  'sg-bb4-c3': {
    notes: {
      10: 'O-O! Sacrifices a pawn for a fierce attack with two Bishops and Ng5.',
    },
  },
  'goring-main': {
    notes: {
      6: 'c3! The Göring Gambit — rapidly opens lines for all White’s pieces.',
      10: 'Bc4! Targets f7 and prepares Qb3.',
    },
  },
  'goring-declined-d5': {
    name: 'Göring Declined 4...d5: 5.exd5 Qxd5 6.cxd4',
    notes: {
      10: 'cxd4! An ideal open game for White’s active pieces.',
    },
  },

  // =========================================================================
  // 10. HALLOWEEN GAMBIT (5 lines)
  // =========================================================================
  'hal-ng6-e5': {
    name: 'Main Line 5...Ng6 6.e5 Ng8 7.Bc4',
    notes: {
      6: 'Nxe5!? The Halloween Gambit! Sacrifice a Knight for a central pawn steamroller.',
      8: 'd4! Immediately kicks the e5 Knight.',
      10: 'e5! Sends the second Knight all the way back to g8 — Black’s pieces are back on their starting squares!',
      12: 'Bc4! Targets f7 with a 3-tempo lead in development.',
    },
  },
  'hal-nc6-d5': {
    name: 'vs 5...Nc6: 6.d5! Ne5 7.f4 Ng6 8.e5',
    notes: {
      10: 'd5! The pawn wave keeps rolling forward.',
      12: 'f4! Gains even more space and shoves the Knight to the rim.',
      16: 'd6! Completely locks down Black’s position so the c8 Bishop can’t get out.',
    },
  },
  'hal-bb4-dxe5': {
    name: 'vs 5...Bb4 (Popular Refutation): 6.dxe5 Nxe4 7.Qd4!',
    notes: {
      12: 'Qd4! Double attack hitting the b4 Bishop and e4 Knight at the same time!',
    },
  },
  'hal-ng6-bb4': {
    name: 'vs 5...Ng6 6.e5 Bb4 7.exf6 Qxf6',
    notes: {
      12: 'exf6! Material is even again and White holds the better center.',
    },
  },
  'hal-declined-nxe4': {
    name: 'Black Replies 4...Nxe4?: 5.Nxe4 Nxe5 6.d4',
    notes: {
      10: 'd4! White gains central space and development without giving up anything.',
    },
  },

  // =========================================================================
  // 11. NAKHMANSON GAMBIT (5 lines)
  // =========================================================================
  'nak-main-ke7': {
    name: 'Main Line 7...Kxf7 8.Qd5+ Ke7 9.Re1',
    notes: {
      10: 'Nc3!! The Nakhmanson Gambit! Sacrifice a Knight to blow open every attacking lane.',
      12: 'Bxf7+!! A second sacrifice that drags the Black King out into the open.',
      14: 'Qd5+! Attacks the e4 Knight with check.',
      16: 'Re1! Stronger than taking on e4 immediately — the Rook piles onto the e-file pin!',
      20: 'Bg5+! Black’s King is completely trapped in the middle of the board.',
    },
  },
  'nak-ke8-re1': {
    name: 'King Retreats 8...Ke8: 9.Re1 Be7 10.Rxe4',
    notes: {
      18: 'Rxe4! The e4 Knight falls while the e7 Bishop is completely pinned to the e8 King!',
      20: 'Bg5! Adds decisive pressure to the e-file pin.',
    },
  },
  'nak-kf6-qxe4': {
    name: 'King Advances 8...Kf6??: 9.Bg5+! Nxg5 10.Qxg5+ Kf7 11.Qd5+',
    notes: {
      16: 'Bg5+!! Immediately punishes the King for recklessly stepping onto f6!',
    },
  },
  'nak-declined-nxc3': {
    name: 'Black Takes Knight 6...Nxc3: 7.bxc3 Be7 8.Qd5',
    notes: {
      12: 'bxc3! White’s center opens wide with a free-flowing attack down the e- and b-files.',
    },
  },
  'nak-declined-d5': {
    name: 'Black Declines 6...d5: 7.Bxd5 Nxc3 8.Bxc6+ bxc6 9.bxc3',
    notes: {
      14: 'Bxc6+! Completely wrecks Black’s queenside structure with doubled c-pawns.',
      18: 'Re1! Dominates the open e-file with a very comfortable position.',
    },
  },

  // =========================================================================
  // 12. TENNISON GAMBIT / ICBM (5 lines)
  // =========================================================================
  'ten-icbm-trap': {
    name: 'ICBM Trap: 5...h6?? 6.Nxf7! Kxf7 7.Bg6+!',
    notes: {
      2: 'e4!? The Tennison Gambit! Lures Black into capturing on e4.',
      4: 'Ng5! Pressures the e4 pawn while eyeing the weak f7 square.',
      10: 'Nxf7!! Ballistic missile launched! Forks the d8 Queen and h8 Rook.',
      12: 'Bg6+!! Deflection check — the King must take the Bishop, leaving the d8 Queen undefended!',
      14: 'Qxd8! Black’s Queen is gone on move 8!',
    },
  },
  'ten-bf5-qe2': {
    name: 'vs 3...Bf5: 4.Nc3 Nf6 5.Qe2 Qd4 6.Qb5+',
    notes: {
      8: 'Qe2! Attacks the e4 pawn and sets up Qb5+.',
      10: 'Qb5+! Forks the King, the f5 Bishop, and the b7 pawn!',
      14: 'Bb5! Pins the c6 Bishop to the King and a8 Rook — completely winning.',
    },
  },
  'ten-qd5-d3': {
    name: 'vs 3...Qd5: 4.d3 exd3 5.Bxd3 Qxg2? 6.Be4',
    notes: {
      10: 'Be4! Saves the h1 Rook while threatening Bxb7 to trap the a8 Rook!',
      14: 'Bxb7! Black’s a8 Rook is completely trapped.',
    },
  },
  'ten-e5-d3': {
    name: 'vs 3...e5: 4.Nxe4 Nf6 5.Nbc3',
    notes: {
      6: 'Nxe4! Wins the pawn back with rapid development.',
    },
  },
  'ten-f5-bc4': {
    name: 'vs 3...f5?: 4.Bc4 Nh6 5.d3',
    notes: {
      6: 'Bc4! Immediately punishes the weakened a2-g8 diagonal with Nf7/Bf7+ threats.',
    },
  },

  // =========================================================================
  // 13. PONZIANI OPENING (5 lines)
  // =========================================================================
  'pon-nf6-d4': {
    notes: {
      4: 'c3! The Ponziani Opening — prepares a rock-solid d4.',
      8: 'd5! Kicks the c6 Knight so the e5 pawn falls immediately.',
    },
  },
  'pon-d5-qa4': {
    name: 'vs 3...d5: 4.Qa4! f6 5.Bb5',
    notes: {
      6: 'Qa4! Pins the c6 Knight and immediately threatens Nxe5!',
      8: 'Bb5! Piles full pressure onto c6.',
    },
  },
  'pon-bc5-d4': {
    name: 'vs 3...Bc5?: 4.d4! exd4 5.cxd4 Bb4+ 6.Bd2',
    notes: {
      6: 'd4! Seizes the full center for free with tempo.',
    },
  },
  'pon-d6-d4': {
    name: 'vs 3...d6: 4.d4 Nf6 5.Bb5 Bd7 6.O-O',
    notes: {
      8: 'Bb5! A dominant Ruy Lopez-style position where White already has a full d4 center.',
    },
  },
  'pon-f5-d4': {
    notes: {
      6: 'd4! Don’t take 4.exf5? — strike back straight in the center.',
    },
  },

  // =========================================================================
  // 14. MODERN BENONI & BENKO GAMBIT (5 lines)
  // =========================================================================
  'ben-benko-accepted': {
    name: 'Benko Gambit Accepted (4.cxb5 a6 5.bxa6 Bxa6)',
    notes: {
      5: 'b5!! The Benko Gambit — sacrifice a wing pawn for lasting pressure down the a- and b-files.',
      13: 'Bxf1! Strips White of castling rights while clearing the stage for the g7 Bishop.',
    },
  },
  'ben-benko-fianchetto': {
    name: 'Benko vs White’s Fianchetto (6.Nc3 d6 7.Nf3 g6 8.g3)',
    notes: {
      9: 'g6! Saves a tempo with a quick fianchetto before Ra8-b8.',
    },
  },
  'ben-benko-declined-b6': {
    name: 'Benko Declined 5.b6: 5...Qxb6 6.Nc3 d6',
    notes: {
      9: 'Qxb6! Black wins the pawn back effortlessly with an active b-file.',
    },
  },
  'ben-modern-main': {
    name: 'Classical Modern Benoni (3...e6 4.Nc3 exd5 5.cxd5 d6)',
    notes: {
      17: 'Re8! Pressures White’s e4 pawn while preparing the ...a6-...b5 break.',
    },
  },
  'ben-modern-f4': {
    notes: {
      17: 'Re8! Immediately targets e4 to provoke a premature e5 push from White.',
    },
  },

  // =========================================================================
  // 15. BUDAPEST GAMBIT (4 lines)
  // =========================================================================
  'bud-kieninger-trap': {
    name: 'Kieninger Trap: Smothered Mate 8...Nd3#!',
    notes: {
      3: 'e5! The Budapest Gambit — seize the initiative right on move 2.',
      9: 'Bb4+! Forces 6.Nbd2, sealing off the White King’s escape.',
      13: 'Ngxe5! Baits the b4 Bishop to set up the smothered mate trap!',
      15: 'Nd3#! A stunning smothered mate because the e2 pawn is pinned by the e7 Queen!',
    },
  },
  'bud-bf4-main': {
    notes: {
      11: 'Bxc3+! Completely ruins White’s queenside pawn structure.',
      15: 'f6! Demolishes the e5 pawn and opens the f-file.',
    },
  },
  'bud-e4-nxe5': {
    name: 'vs 4.e4 (Alekhine): 4...Nxe5 5.f4 Nec6',
    notes: {
      7: 'Nxe5! Immediately recovers the e5 pawn and targets White’s overextended center.',
    },
  },
  'bud-fajarowicz': {
    notes: {
      5: 'Ne4! The Fajarowicz Variation, eyeing ...Bb4+ and lightning-fast development.',
    },
  },

  // =========================================================================
  // 16. ALBIN COUNTERGAMBIT (4 lines)
  // =========================================================================
  'alb-lasker-trap': {
    name: 'Legendary Lasker Trap (7...fxg1=N+!!)',
    notes: {
      5: 'd4! A wedge pawn that cramps White’s queenside development.',
      9: 'dxe3!! Baits the b4 Bishop for one of the most famous traps in chess history!',
      13: 'fxg1=N+!! Underpromotes to a KNIGHT with check — forcing the Rook to g1 so ...Bg4+ wins the d1 Queen!',
      15: 'Bg4+! White’s d1 Queen cannot be saved!',
    },
  },
  'alb-main-g3': {
    name: 'Main Line vs 4.Nf3 Nc6 5.g3 Be6',
    notes: {
      13: 'O-O-O! Fast queenside castling, ready to follow up with ...Bh3 and ...h5.',
    },
  },
  'alb-main-a3': {
    name: 'vs 4.Nf3 Nc6 5.a3 Bg4 6.Nbd2 Qe7',
    notes: {
      11: 'Qe7! Threatens to recapture on e5 while preparing ...O-O-O.',
    },
  },
  'alb-spassky': {
    name: 'vs 4.Nf3 Nc6 5.Nbd2 Nge7',
    notes: {
      13: 'Bb4+! Black’s piece activity is razor-sharp.',
    },
  },

  // =========================================================================
  // 17. SICILIAN NAJDORF (5 lines)
  // =========================================================================
  'naj-english': {
    name: 'vs English Attack (6.Be3 e5 7.Nb3 Be6)',
    notes: {
      9: 'a6! The Sicilian Najdorf — the most flexible weapon against 1.e4.',
      11: 'e5! Immediately kicks the d4 Knight and stakes a claim in the center.',
      13: 'Be6! Firmly controls the d5 square.',
    },
  },
  'naj-bg5-main': {
    name: 'vs 6.Bg5 e6 7.f4 Be7 8.Qf3 Qc7',
    notes: {
      15: 'Qc7! The Classical Najdorf Main Line — controls e5 and prepares ...b5.',
    },
  },
  'naj-be2-e5': {
    name: 'vs Opocensky 6.Be2 e5 7.Nb3 Be7',
    notes: {
      17: 'Be6! A rock-solid classical setup ready to launch ...b5 and ...d5.',
    },
  },
  'naj-bc4-e6': {
    name: 'vs Fischer-Sozin 6.Bc4 e6 7.Bb3 b5',
    notes: {
      11: 'e6! Immediately blunts the c4 Bishop’s diagonal.',
      13: 'b5! Gains queenside space and prepares ...Bb7.',
    },
  },
  'naj-h3-adams': {
    name: 'vs Adams Attack 6.h3 e5 7.Nde2 h5',
    notes: {
      13: 'h5! Stops White’s g4 push before it can even begin.',
    },
  },

  // =========================================================================
  // 18. SICILIAN ACCELERATED DRAGON (4 lines)
  // =========================================================================
  'adr-classical': {
    name: 'vs Classical 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O',
    notes: {
      7: 'g6! The Accelerated Dragon — fianchetto the Bishop right away without ...d6.',
      13: 'O-O! If White tries 8.Qd2?, Black immediately has the 8...Ng4! tactic.',
    },
  },
  'adr-yugoslav-trap': {
    name: 'Anti-Yugoslav Tactic: 7.Bc4 O-O 8.f3 Qb6!',
    notes: {
      15: 'Qb6! Exploits the fact that White hasn’t tucked the c4 Bishop to b3 — immediately targeting d4 and b2!',
      17: 'Nxe4!! A classic Accelerated Dragon tactic that unleashes the g7 Bishop’s diagonal!',
    },
  },
  'adr-maroczy': {
    name: 'vs Maróczy Bind (5.c4 Bg7 6.Be3 Nf6 7.Nc3 O-O)',
    notes: {
      13: 'O-O! Finish development before hitting back with ...Nxd4 and ...Bc6.',
    },
  },
  'adr-rossolimo': {
    name: 'vs Rossolimo 3.Bb5 g6 4.O-O Bg7',
    notes: {
      13: 'd5! Immediate counterattack in the center.',
    },
  },

  // =========================================================================
  // 19. SICILIAN KAN (4 lines)
  // =========================================================================
  'kan-bd3-bc5': {
    name: 'vs 5.Bd3 Bc5! 6.Nb3 Ba7',
    notes: {
      9: 'Bc5! Activates the Bishop immediately against the d4 Knight before it gets shut in.',
      11: 'Ba7! The Bishop is super safe and powerful on the g1-a7 diagonal.',
    },
  },
  'kan-nc3-qc7': {
    name: 'vs 5.Nc3 Qc7 6.Bd3 Nf6 7.O-O b5',
    notes: {
      13: 'b5! Signature queenside expansion of the Sicilian Kan.',
    },
  },
  'kan-c4-nf6': {
    name: 'vs Maróczy 5.c4 Nf6 6.Nc3 Bb4',
    notes: {
      11: 'Bb4! Pins the c3 Knight and immediately pressures the e4 pawn.',
    },
  },
  'kan-be2-nf6': {
    name: 'vs 5.Be2 Nf6 6.Nc3 Qc7 7.O-O b5',
    notes: {
      15: 'Bb7! Full pressure down the long h1-a8 diagonal.',
    },
  },

  // =========================================================================
  // 20. TROMPOWSKY ATTACK (4 lines)
  // =========================================================================
  'trm-ne4-bf4': {
    name: 'vs 2...Ne4: 3.Bf4 c5 4.f3 Qa5+ 5.c3',
    notes: {
      2: 'Bg5! The Trompowsky Attack — immediately puts the question to the f6 Knight.',
      6: 'f3! Kicks the e4 Knight and claims the center with d5 and e4.',
    },
  },
  'trm-e6-e4': {
    name: 'vs 2...e6: 3.e4! h6 4.Bxf6 Qxf6 5.Nc3',
    notes: {
      4: 'e4! Full center and extra space against ...e6.',
    },
  },
  'trm-d5-bxf6': {
    name: 'vs 2...d5: 3.Bxf6 exf6 4.e3 Bd6 5.c4',
    notes: {
      4: 'Bxf6! Damages Black’s kingside pawn structure and plays positionally with c4.',
    },
  },
  'trm-c5-d5': {
    name: 'vs 2...c5: 3.d5 Qb6 4.Nc3 Qxb2 5.Bd2',
    notes: {
      8: 'Bd2! Threatens Rb1 to trap Black’s Queen if Black gets greedy.',
    },
  },

  // =========================================================================
  // 21. LATVIAN GAMBIT (4 lines)
  // =========================================================================
  'lat-nxe5-qf6': {
    name: 'Main Line 3.Nxe5 Qf6 4.d4 d6 5.Nc4 fxe4',
    notes: {
      3: 'f5!? The Latvian Gambit — immediately attacks the e4 center!',
      5: 'Qf6! Guards e5, attacks the e5 Knight, and prevents Qh5+.',
      11: 'Qg6! Sidesteps threats while defending the e4 pawn.',
    },
  },
  'lat-bc4-qg5': {
    name: 'Trap 3.Bc4 fxe4 4.Nxe5 Qg5!',
    notes: {
      7: 'Qg5! Immediately forks the e5 Knight and the g2 pawn!',
    },
  },
  'lat-exf5-e4': {
    name: 'vs 3.exf5: 3...e4! 4.Qe2 Qe7 5.Nd4 Nf6',
    notes: {
      5: 'e4! Kicks the Knight and seizes central space.',
    },
  },
  'lat-nc3-fxe4': {
    name: 'vs 3.Nc3: 3...fxe4 4.Nxe4 d5',
    notes: {
      7: 'd5! Black seizes the full center with tempo.',
    },
  },

  // =========================================================================
  // 22. ROUSSEAU & BLACKBURNE SHILLING GAMBIT (5 lines)
  // =========================================================================
  'bs-main-mate': {
    name: 'Blackburne Shilling: 7-Move Checkmate (7...Nf3#!)',
    notes: {
      5: 'Nd4!? The Blackburne Shilling Gambit — baits the e5 pawn.',
      7: 'Qg5! Lethal fork of the e5 Knight and g2 pawn!',
      9: 'Qxg2! Attacks the h1 Rook and eyes the e4 square.',
      13: 'Nf3#! Iconic smothered checkmate on move 7!',
    },
  },
  'bs-bxf7': {
    notes: {
      11: 'Qxe5! Black emerges a full piece ahead!',
    },
  },
  'bs-declined-nxd4': {
    name: 'Blackburne Declined 4.Nxd4: 4...exd4 5.O-O Bc5',
    notes: {
      7: 'exd4! Stay calm and develop normally when White declines the trap.',
    },
  },
  'rou-exf5-e4': {
    notes: {
      5: 'f5! The Rousseau Gambit — counterattacks e4 head-on.',
      7: 'e4! White’s Knight has no good square and must retreat to g1!',
    },
  },
  'rou-d3-nf6': {
    notes: {
      9: 'd5! Blunts the c4 Bishop’s diagonal and seizes the initiative.',
    },
  },

  // =========================================================================
  // 23. KING'S INDIAN ATTACK (4 lines)
  // =========================================================================
  'kia-vs-french': {
    name: 'KIA vs French Setup (Bobby Fischer Attacking Pattern)',
    notes: {
      16: 'e5! Closes the center and kicks off Bobby Fischer’s classic kingside attack!',
      18: 'Nf1! The classic Nf1 → h2 → g4 maneuver followed by h4-h5-Bf4.',
    },
  },
  'kia-vs-d5': {
    notes: {
      12: 'e4! The key central break that activates both the g2 Bishop and e1 Rook.',
    },
  },
  'kia-vs-sicilian': {
    notes: {
      14: 'Re1! Prepares e5 and a direct assault on Black’s kingside.',
    },
  },
  'kia-vs-c6': {
    notes: {
      12: 'Qe1! Guarantees the e4 push even without Re1.',
    },
  },

  // =========================================================================
  // 24. COLLE-ZUKERTORT & TORRE ATTACK (4 lines)
  // =========================================================================
  'cz-main': {
    name: 'Colle-Zukertort Main Line (5.b3 + Bb2 + Ne5)',
    notes: {
      8: 'b3! The hallmark of the Colle-Zukertort: fianchetto the c1 Bishop to b2 to rain fire on Black’s kingside!',
      16: 'Ne5! A deadly outpost followed by f4 and Rf3-h3!',
    },
  },
  'cz-cxd4': {
    notes: {
      10: 'exd4! The e-file is now wide open for White’s Rook!',
    },
  },
  'tor-main-c5': {
    name: 'Torre Attack Main Line (3.Bg5 c5 4.e3)',
    notes: {
      4: 'Bg5! The Torre Attack — pins the f6 Knight right away.',
    },
  },
  'tor-vs-kid': {
    notes: {
      10: 'e4! Gains a very comfortable full center against Black’s fianchetto setup.',
    },
  },
};
