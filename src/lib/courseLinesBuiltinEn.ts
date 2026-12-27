export interface LineEn {
  name?: string;
  notes?: Record<number, string>;
  puzzleExplanation?: string;
}

export const BUILTIN_LINE_EN: Record<string, LineEn> = {
  // =========================================================================
  // 1. THE ITALIAN GAME (WHITE)
  // =========================================================================
  'it-giuoco-piano': {
    name: 'Giuoco Piano: c3-d4 Central Attack',
    notes: {
      0: 'Seize the center immediately and open diagonals for your Queen and light-squared Bishop.',
      1: 'Black replies symmetrically to fight for a share of the center.',
      2: 'Develop your Knight to its most natural square while immediately attacking Black’s e5 pawn.',
      3: 'Black defends the e5 pawn while developing a Knight.',
      4: 'The signature move of the Italian Game! The Bishop aims straight at f7, defended only by the Black King.',
      5: 'Black enters the Giuoco Piano by posting the Bishop on an active diagonal.',
      6: 'Prepare the strong d4 push to claim the full center while also creating a retreat square for the Bishop.',
      7: 'Black counterattacks White’s e4 pawn.',
      8: 'Strike the center with tempo! Because d4 attacks the c5 Bishop, Black is forced to capture on d4.',
      9: 'Black captures the central pawn.',
      10: 'White builds an ideal central pawn duo on d4 and e4 while driving back Black’s Bishop.',
      11: 'Black gives check to hold on to the initiative.',
      12: 'Block the check with the Bishop so the b1 Knight stays free to develop and the e4 pawn remains safe.',
      13: 'Black trades Bishops.',
      14: 'Recapture with the Knight! White now has a rock-solid center and is ready to castle kingside.',
    },
    puzzleExplanation:
      'Black played too passively with d6 without attacking e4. Push d4 immediately to seize the full center with tempo against the c5 Bishop!',
  },
  'it-giuoco-pianissimo': {
    name: 'Giuoco Pianissimo: Solid d3 Structure',
    notes: {
      0: 'Control the center with the king’s pawn.',
      2: 'Attack the e5 pawn and prepare to castle.',
      4: 'Aim the Bishop at the weak f7 square.',
      6: 'Get your King to safety early. This is a modern, highly flexible approach effective at every rating level.',
      8: 'Quietly defend the e4 pawn (Giuoco Pianissimo). White avoids premature tactical complications.',
      10: 'Create a b3 retreat square for the c4 Bishop so it cannot easily be traded off by Na5.',
      11: 'Black likewise creates a safe haven for the Bishop on a7.',
      12: 'Tuck the Bishop back onto the safe a2-g8 diagonal so it keeps pressuring f7.',
    },
  },
  'it-two-knights-ng5': {
    name: 'Two Knights Defense: Ng5 Attack',
    notes: {
      0: 'Control the center of the board.',
      2: 'Develop the Knight and put pressure on e5.',
      4: 'Aim the Bishop at f7.',
      5: 'Black chooses the sharp Two Knights Defense.',
      6: 'An immediate double attack on f7! Black has only one best reply: d5.',
      7: 'Black blocks the c4 Bishop’s diagonal.',
      8: 'Capture the d5 pawn. If Black replies Nxd5?, we unleash the Fried Liver with Nxf7!',
      9: 'Black’s best reply (Polerio Defense): kick the c4 Bishop instead of falling into the Fried Liver trap.',
      10: 'Throw in a check first to keep the Bishop active and disrupt Black’s pawn structure.',
      12: 'Capture on c6 to emerge a clean pawn up.',
      14: 'Retreat the Bishop to its safest square on e2. White is a full pawn ahead with a solid position.',
    },
    puzzleExplanation:
      'Black walked right into the Fried Liver trap! Sacrifice the Knight on f7 (Nxf7!), then play Qf3+ to attack the King and the d5 Knight at the same time.',
  },
  'it-evans-gambit': {
    name: 'Evans Gambit: b4! Pawn Sacrifice',
    notes: {
      0: 'Start with e4.',
      2: 'Develop the Knight.',
      4: 'The Italian Bishop.',
      6: 'The Evans Gambit! Sacrifice the flank b4 pawn for huge tempo to build a c3 and d4 center at lightning speed.',
      7: 'Black accepts the gambit.',
      8: 'Kick the Bishop again while preparing d4.',
      10: 'Rip open the center while Black’s King is still stuck on e8!',
      12: 'Do not rush to recapture on d4; castle first to bring your Rook to the e-file as fast as possible.',
    },
  },
  'it-hungarian': {
    notes: {
      0: 'Control the center.',
      2: 'Develop the Knight.',
      4: 'The Italian Bishop.',
      5: 'The passive Hungarian Defense, aimed at sidestepping sharp tactics.',
      6: 'Punish Black’s passive play by striking the center immediately!',
      8: 'White gains plenty of space and much freer piece development.',
      10: 'Castle quickly and follow up with Nc3 and f4.',
    },
  },
  'it-scotch-gambit': {
    notes: {
      0: 'Open with e4.',
      6: 'Instead of Ng5, White immediately blasts open the center (Scotch Gambit) for an open tactical battle.',
      8: 'Ignore the d4 pawn for now; the open e-file points straight at the Black King!',
      10: 'Pin the e4 Knight to the King on e8! Black must tread very carefully to avoid collapsing on the spot.',
      12: 'Eliminate the defender of the e4 Knight.',
      14: 'Attack the Queen while piling more pressure onto the pinned e4 Knight!',
    },
  },

  // =========================================================================
  // 2. LONDON SYSTEM (WHITE)
  // =========================================================================
  'lon-main-d5': {
    name: 'Main Pyramid Setup vs 1...d5',
    notes: {
      0: 'Control the center with the queen’s pawn.',
      2: 'The iconic London move! Bring the Bishop outside the pawn chain before pushing e3.',
      4: 'Reinforce the d4 pawn and open a path for the f1 Bishop.',
      6: 'Develop the Knight to control the strategic e5 square.',
      8: 'Retreat the Bishop to g3! If Black plays Bxg3, we recapture hxg3 and the h1 Rook opens up straight toward the kingside.',
      10: 'Post the Bishop on the golden b1-h7 diagonal aiming at Black’s kingside.',
      12: 'Complete the London pyramid (c3-d4-e3)! This structure is remarkably resilient against opponent pressure.',
    },
  },
  'lon-vs-c5': {
    name: 'Facing the Fast 2...c5 and Qb6 Attack',
    notes: {
      0: 'Start with d4.',
      2: 'Bring out the London Bishop first.',
      3: 'Black immediately pressures d4 and prepares to play Qb6.',
      4: 'Stay calm and reinforce d4.',
      6: 'Lock down the center with c3 so the d4 pawn is rock solid.',
      7: 'Black attacks the b2 pawn left behind by the c1 Bishop.',
      8: 'The best reply! Offer a Queen trade. After Qxb3 axb3, the a-file opens up for the a1 Rook.',
      10: 'Tuck the Queen back to c2 neatly; the b2 pawn is safe and White is ready for b3 or e4 later.',
    },
    puzzleExplanation:
      'When Black captures on d4, recapture with exd4 to open the f1 Bishop’s diagonal, then immediately challenge Black’s active Bishop on d3.',
  },
  'lon-vs-kid': {
    name: 'Against Black’s Fianchetto Setup (g6-Bg7)',
    notes: {
      0: 'Start with d4.',
      2: 'Develop the London Bishop.',
      3: 'Black plans to fianchetto the Bishop on g7.',
      4: 'Since Black has not played c5, the Knight can go to c3 to prepare Qd2 and Bh6!',
      6: 'Seize the full center while Black holds back d5.',
      8: 'Form a Queen-Bishop battery to trade off the g7 Bishop, the main defender of Black’s King.',
      10: 'Trade off Black’s key defensive Bishop and gear up for a kingside attack!',
    },
  },
  'lon-jobava': {
    name: 'Jobava London: Nb5 Threat on c7',
    notes: {
      2: 'The Jobava London! Much more aggressive than c3.',
      4: 'The Nc3 + Bf4 combo threatens the Nb5 leap targeting the weak c7 square.',
      6: 'Immediately threaten the Nxc7+ fork! Black is forced to lose castling rights or make positional concessions.',
      7: 'Black defends c7 with a passive Knight on the rim.',
      8: 'White achieves a superior position and will quickly develop the Bishop to d3.',
    },
  },

  // =========================================================================
  // 3. FRIED LIVER ATTACK (WHITE)
  // =========================================================================
  'fl-main-ke6': {
    name: 'Fried Liver Main Line (6...Ke6)',
    notes: {
      0: 'Open with e4.',
      4: 'Target the weak f7 square.',
      6: 'Threaten f7 with two pieces at once!',
      9: 'A classic mistake! Black allows the Fried Liver Attack.',
      10: 'BOOM! The Fried Liver Attack! Sacrifice the Knight to fork the Queen and Rook while dragging the Black King into the open.',
      11: 'Black is forced to capture the Knight.',
      12: 'The key move! Deliver check while attacking the undefended d5 Knight.',
      13: 'Black’s only way to defend the d5 Knight is to march the King forward to e6.',
      14: 'Add a third attacker to the d5 Knight, which is pinned by the f3 Queen!',
    },
    puzzleExplanation:
      'If the Black King retreats to g8 or e8, the d5 Knight falls for free with check (Bxd5+), winning the Queen on the spot!',
  },
  'fl-ke6-continuation': {
    name: 'Pressuring the King on e6 (8.d4)',
    notes: {
      15: 'Black defends d5 while threatening the Nxc2+ fork.',
      16: 'Retreat the Bishop to safety. Does it indirectly defend c2? Not yet, so keep an eye on a3 or Qe4 next.',
      18: 'Kick the b4 Knight so it can no longer threaten c2 or defend d5!',
      20: 'Rip open the center while Black’s King is exposed on e6!',
    },
  },
  'fl-vs-traxler': {
    name: 'Refuting the Traxler Trap (4...Bc5!)',
    notes: {
      7: 'Watch out! This is the Traxler Counterattack. Do not capture Nxf7 unless you are ready for the wild Bxf2+ tactics!',
      8: 'The safest and strongest way to defuse the Traxler: capture on f7 with the BISHOP (not the Knight) so it comes with check and prevents Bxf2+!',
      10: 'Retreat the Bishop safely to b3. White is a clean pawn up and the Black King has already lost castling rights.',
    },
  },

  // =========================================================================
  // 4. VIENNA GAMBIT (WHITE)
  // =========================================================================
  'vg-accepted': {
    name: 'Vienna Gambit Accepted (3...exf4)',
    notes: {
      0: 'Control the center.',
      2: 'The Vienna Game! Defends e4 while leaving the f-pawn free to advance.',
      3: 'Black’s most popular response.',
      4: 'The Vienna Gambit! Strikes directly at Black’s e5 center.',
      5: 'A common mistake! Accepting the gambit leaves the f6 Knight with no safe outpost.',
      6: 'Kick Black’s Knight! Since retreating to g8 is its only safe move, Black loses critical tempi.',
      7: 'The Knight is forced all the way back home.',
      8: 'Stop Qh4+ and develop with a massive space advantage.',
      10: 'Dominate the entire center while opening the c1 Bishop’s path to recapture the f4 pawn.',
    },
    puzzleExplanation:
      'When Black tries to pin the e5 pawn with Qe7, simply reply Qe2! The threat to capture the f6 Knight remains alive.',
  },
  'vg-d5-main': {
    name: 'Black’s Best Reply (3...d5!)',
    notes: {
      5: 'Black’s only theoretically best reply: counterattacking the center.',
      6: 'Capture on e5 and attack the f6 Knight.',
      8: 'Guard the h4 square and prepare to build central pressure.',
      10: 'Block the c5 Bishop’s diagonal with tempo!',
      12: 'Neatly break the pin on the c3 Knight.',
    },
  },
  'vg-copycat': {
    name: 'Copycat Variation (2...Nc6 3.Bc4)',
    notes: {
      3: 'Black mirrors White’s development.',
      4: 'Hold off on f4 when Black has Nc6; develop the c4 Bishop first.',
      6: 'Open a path for the c1 Bishop before launching f4 later.',
      8: 'Now push f4 with a structure well protected against Qh4+.',
    },
  },

  // =========================================================================
  // 5. RUY LOPEZ / SPANISH OPENING (WHITE)
  // =========================================================================
  'rl-morphy': {
    name: 'Morphy Defense: 3...a6 Main Line',
    notes: {
      0: 'Control the center.',
      2: 'Attack the e5 pawn.',
      4: 'The Ruy Lopez! Applies indirect pressure to the e5 pawn by targeting its defender on c6.',
      5: 'The Morphy Defense: immediately putting the question to White’s Bishop.',
      6: 'Keep the pressure alive along the a4-e8 diagonal.',
      8: 'Castle! If Black captures Nxe4, White has Re1 and d4 to win the pawn back with a strong initiative.',
      10: 'Defend the e4 pawn permanently so Bxc6 followed by Nxe5 becomes a real threat.',
      12: 'The Spanish Bishop slides onto the golden a2-g8 diagonal.',
      14: 'Prepare d4 while giving the Bishop a safe retreat square on c2.',
    },
  },
  'rl-exchange': {
    name: 'Exchange Variation (4.Bxc6): Superior Endgame Structure',
    notes: {
      6: 'Damage Black’s queenside pawn structure! White aims for a winning 4-vs-3 kingside pawn majority in the endgame.',
      8: 'Important note: do not play Nxe5? right away, because Black replies Qd4! forking the Knight and the e4 pawn.',
      9: 'Black defends the e5 pawn.',
      10: 'Open the center to capitalize on White’s lead in development.',
    },
  },
  'rl-berlin': {
    name: 'Solid Anti-Berlin (4.d3)',
    notes: {
      5: 'The famously rock-solid Berlin Defense.',
      6: 'The Anti-Berlin! Quietly defends the e4 pawn and avoids the early Queen trade of the main-line Berlin.',
      8: 'Prepare d4 and give the b5 Bishop a retreat square.',
      10: 'A balanced position rich with strategic maneuvering for White.',
    },
  },

  // =========================================================================
  // 6. QUEEN'S GAMBIT (WHITE)
  // =========================================================================
  'qg-declined': {
    notes: {
      0: 'Control the center with the queen’s pawn.',
      2: "The Queen's Gambit! Invites Black to trade the central d5 pawn for White’s flank c4 pawn.",
      3: 'Black declines the gambit and solidly defends d5.',
      4: 'Add direct pressure to the d5 square.',
      6: 'Pin the f6 Knight, the key defender of the d5 pawn!',
      8: 'Open a path for the f1 Bishop and reinforce the center.',
      10: 'Harmonious development: every White piece points toward the center.',
    },
  },
  'qg-accepted': {
    notes: {
      3: 'Black captures the c4 pawn.',
      4: 'Prevents Black from playing e5 while preparing e3 and Bxc4.',
      6: 'Immediately open the f1 Bishop’s diagonal to win back the c4 pawn.',
      8: 'The pawn is recovered quickly and White enjoys a central space advantage.',
      10: 'The King is safe and White is ready to dominate the middlegame.',
    },
    puzzleExplanation:
      'If Black gets greedy trying to cling to the c4 pawn with b5, immediately undermine it with a4! Black’s queenside structure will crumble.',
  },
  'qg-slav': {
    name: 'Against the Slav Defense (2...c6)',
    notes: {
      3: 'The Slav Defense: defends d5 without locking in the c8 Bishop.',
      4: 'Develop the Knight flexibly.',
      6: 'Put heavier pressure on d5.',
      8: 'Stop b5 so Black cannot hold on to the c4 pawn!',
      10: 'Recapture on c4 with the f1 Bishop on the next move.',
    },
  },

  // =========================================================================
  // 7. SCOTCH GAME (WHITE)
  // =========================================================================
  'sc-classical': {
    notes: {
      4: 'The Scotch Game! Challenges Black’s e5 pawn immediately.',
      6: 'White holds a central space advantage thanks to the e4 pawn.',
      7: 'Black attacks the d4 Knight.',
      8: 'Defend the d4 Knight while developing the Bishop and threatening Nxc6.',
      10: 'Reinforce the d4 square permanently.',
      12: 'Develop the Bishop to an active square and get ready to castle kingside.',
    },
  },
  'sc-schmidt': {
    notes: {
      7: 'Black counterattacks the e4 pawn.',
      8: 'Trade on c6 first before pushing e5!',
      10: 'Attack the f6 Knight and claim wide central space.',
      12: 'Break the pin on the e-file and force the f6 Knight to move.',
      14: 'Kick the d5 Knight and take command of the board.',
    },
  },

  // =========================================================================
  // 8. CARO-KANN DEFENSE (BLACK)
  // =========================================================================
  'ck-advance': {
    name: 'Advance Variation (3.e5): f5 Bishop & c5 Counterattack',
    notes: {
      1: 'The Caro-Kann Defense! Prepares 2...d5 to challenge White’s e4 center.',
      3: 'Immediately challenge White’s e4 pawn.',
      4: 'White pushes past (Advance Variation) to grab space.',
      5: 'The biggest advantage of the Caro-Kann over the French Defense: the c8 Bishop gets out actively before we play e6!',
      7: 'Build a sturdy f7-e6-c6 pawn chain.',
      9: 'Attack the base of White’s pawn chain on d4! This is Black’s primary source of counterplay.',
      11: 'Pile more pressure onto d4. Black has a super healthy position.',
    },
  },
  'ck-classical': {
    notes: {
      1: 'Enter the Caro-Kann.',
      5: 'Capture on e4 to clarify the center.',
      7: 'Develop the Bishop with tempo by attacking the e4 Knight!',
      9: 'Tuck the Bishop back to g6 to keep controlling the h7-b1 diagonal.',
      11: 'IMPORTANT! Always create an h7 escape square for the Bishop when White pushes h4 so it does not get trapped by h5.',
      13: 'Develop the Knight to d7 to prevent Ne5 and prepare Ngf6.',
    },
    puzzleExplanation:
      'Develop Nd7 first to be ready against Ne5, and immediately create luft with h6 for the g6 Bishop whenever h4 arrives.',
  },
  'ck-exchange': {
    notes: {
      5: 'Recapture with the c-pawn! The half-open c-file now belongs to Black.',
      7: 'Attack the d4 pawn right away.',
      9: 'Develop the Knight and prepare Bg4.',
      11: 'Activate the Bishop outside the pawn chain before playing e6.',
    },
  },
  'ck-fantasy': {
    name: 'Facing the Fantasy Variation (3.f3)',
    notes: {
      4: 'The Fantasy Variation: White wants a giant center, but weakens the e1-h4 diagonal.',
      5: 'Open the center right away to exploit White’s exposed King.',
      7: 'A sharp counterblow! After dxe5?, Qh4+! wrecks White’s position.',
      9: 'Black immediately achieves active, very comfortable play.',
    },
  },

  // =========================================================================
  // 9. SICILIAN DEFENSE (BLACK)
  // =========================================================================
  'sic-dragon-accelerated': {
    notes: {
      1: 'The Sicilian Defense! Prevents White from building a free d4+e4 center.',
      3: 'Develop the Knight to control d4 and e5.',
      5: 'Trade our flank c5 pawn for White’s central d4 pawn!',
      7: 'The Accelerated Dragon! The g7 Bishop will become a "dragon" breathing fire down the long h8-a1 diagonal.',
      9: 'Immediately pressure White’s d4 Knight.',
      11: 'Prepare kingside castling and the d5 counterstrike.',
    },
  },
  'sic-alapin': {
    name: 'Against the Alapin (2.c3): Strike Back with 2...d5!',
    notes: {
      2: 'White sidesteps the Open Sicilian with the Alapin (planning d4).',
      3: 'Do not play passively! Strike back in the center before White can get comfortable.',
      5: 'The Queen stands actively in the center and cannot be kicked by Nc3 because the c3 pawn is in the way!',
      7: 'Develop the Knight quickly and pressure d4.',
      9: 'A balanced, dynamic position for Black.',
    },
  },
  'sic-closed': {
    name: 'Against the Closed Sicilian (2.Nc3)',
    notes: {
      3: 'Fight for the d4 square.',
      5: 'Match White’s fianchetto with a dragon fianchetto on g7.',
      9: 'Clamp down on e5, then follow up with queenside expansion via Rb8 and b5!',
    },
  },

  // =========================================================================
  // 10. FRENCH DEFENSE (BLACK)
  // =========================================================================
  'fr-advance': {
    name: 'French Advance (3.e5): c5 + Qb6 Attack',
    notes: {
      1: 'The French Defense! Prepares d5 to challenge the center.',
      5: 'The most important move in the French! Immediately strike the base of White’s pawn chain on d4.',
      7: 'Add a second attacker to d4.',
      9: 'Double pressure against d4 and the undefended b2 pawn!',
      11: 'Lock down the queenside, or maneuver Nh6-f5 to turn up the heat on d4 even further.',
    },
  },
  'fr-exchange': {
    notes: {
      5: 'Now the c8 Bishop is completely free! The biggest headache of the French Defense disappears at once.',
      9: 'Develop the Bishop to an active diagonal aimed at the kingside.',
      11: 'A balanced position with smooth, easy development for Black.',
    },
  },

  // =========================================================================
  // 11. SCANDINAVIAN DEFENSE (BLACK)
  // =========================================================================
  'scand-qa5': {
    name: 'Main Line 2...Qxd5 3.Nc3 Qa5',
    notes: {
      1: 'The Scandinavian Defense! Attacks e4 immediately without waiting.',
      3: 'Recapture the central pawn.',
      4: 'White chases the Queen with tempo.',
      5: 'The classic Queen square! Keeps pinning pressure along the a5-e1 diagonal while staying active.',
      7: 'Develop the Knight quickly.',
      9: 'Bring the Bishop outside the pawn chain before playing e6!',
      11: 'Solidify the position. Next comes c6 to give the Queen a safe retreat, followed by castling.',
    },
  },
  'scand-qd6': {
    name: 'Solid 3...Qd6 Variation',
    notes: {
      5: 'A modern favorite of many GMs: the Queen sits safely on d6 without blocking c6.',
      9: 'Prevent Nb5 from harassing the d6 Queen!',
    },
  },

  // =========================================================================
  // 12. KING'S INDIAN DEFENSE (BLACK)
  // =========================================================================
  'kid-classical': {
    name: 'Classical Setup + ...e5 Counterstrike',
    notes: {
      1: 'Prevent an immediate e4 while staying flexible.',
      3: 'Prepare to fianchetto the dragon Bishop on g7.',
      5: "The King's Indian Bishop: Black’s main weapon throughout the game.",
      7: 'Stop e5 and prepare our own ...e5 counter-push.',
      9: 'Get the King to safety as soon as possible!',
      11: "The essential central strike in the King's Indian! Now the dynamic battle begins.",
      13: 'Pressure d4 to provoke White into closing the center with d5.',
    },
  },
  'kid-mar-del-plata': {
    name: 'Kingside Attack: Ne8 and ...f5!',
    notes: {
      14: 'White closes the center. That is the green light to launch a kingside attack!',
      15: 'Reroute the Knight toward the kingside (heading toward g6).',
      17: 'Clear the f7 pawn’s path to unleash ...f5!',
      19: 'The kingside pawn storm begins! Next targets are f4 and g5.',
    },
  },

  // =========================================================================
  // 13. KING'S GAMBIT (WHITE)
  // =========================================================================
  'kg-accepted-nf3': {
    notes: {
      0: 'Control the center of the board.',
      2: "The King's Gambit! Offers a flank pawn for central domination and an open f-file.",
      3: 'Black accepts the gambit.',
      4: 'The main move! Prevents Qh4+ while developing the Knight toward the center.',
      5: 'Black reinforces the center and opens the c8 Bishop.',
      6: 'Aim the Bishop at f7 and prepare to castle kingside.',
      8: 'Seize the full center while opening the c1 Bishop to win back the f4 pawn.',
    },
  },
  'kg-declined-bc5': {
    notes: {
      3: 'Black declines the gambit and stops White from castling kingside.',
      4: 'Develop the Knight and pressure the e5 pawn.',
      6: 'Prepare a strong d4 push to cut off the c5 Bishop’s diagonal.',
      8: 'Claim the center with tempo against Black’s Bishop!',
    },
  },

  // =========================================================================
  // 14. ENGLISH OPENING (WHITE)
  // =========================================================================
  'eng-reversed-sicilian': {
    notes: {
      0: 'The English Opening! Controls d5 without immediately opening the center.',
      2: 'Add firm control over the d5 square.',
      4: 'Prepare to fianchetto the Bishop on g2 firing down the long h1-a8 diagonal.',
      6: 'Trade our flank pawn for Black’s central d5 pawn!',
      8: 'The English Bishop immediately pressures the d5 Knight and Black’s queenside.',
    },
  },
  'eng-symmetrical': {
    notes: {
      1: 'Black responds symmetrically.',
      4: 'Build a solid g3-Bg2 fianchetto setup.',
      8: 'Develop the Knight and prepare O-O followed by d3 or d4.',
    },
  },

  // =========================================================================
  // 15. PETROFF DEFENSE / RUSSIAN GAME (BLACK)
  // =========================================================================
  'pet-classical': {
    notes: {
      3: 'The Petroff Defense! Counterattacks White’s e4 pawn instead of defending passively.',
      5: 'MUST remember! Kick White’s Knight first before capturing back on e4 (after 3...Nxe4?, White replies 4.Qe2!).',
      7: 'Now it is safe to win back the e4 pawn.',
      9: 'Anchor the e4 Knight in the center with a rock-solid pawn structure.',
      11: 'Prepare fast kingside castling and Nc6.',
    },
  },

  // =========================================================================
  // 16. NIMZO-INDIAN DEFENSE (BLACK)
  // =========================================================================
  'nimzo-rubinstein': {
    notes: {
      3: 'Clear the path for the f8 Bishop to reach b4.',
      5: 'The Nimzo-Indian Defense! Pins the c3 Knight so White struggles to control e4.',
      7: 'Tuck the King to safety first before committing to a central pawn structure.',
      9: 'Challenge the center directly with d5.',
      11: 'Apply maximum pressure to White’s center!',
    },
  },

  // =========================================================================
  // 17. SLAV DEFENSE (BLACK)
  // =========================================================================
  'slav-main': {
    notes: {
      3: 'The Slav Defense! Supports d5 without blocking the c8 Bishop.',
      7: 'Wait for Nc3 before capturing on c4 so we can develop Bf5 comfortably.',
      9: 'Bring the c8 Bishop out to its ideal f5 square before closing in with e6!',
      11: 'Close the sturdy pawn chain and prepare Bb4 and O-O.',
    },
  },

  // =========================================================================
  // 18. CATALAN OPENING (WHITE)
  // =========================================================================
  'cat-open': {
    notes: {
      0: 'Control the center with the queen’s pawn.',
      2: 'Expand control on the queenside.',
      4: 'The Catalan Opening! Prepares a monster Bishop on the long h1-a8 diagonal.',
      6: 'The Catalan Bishop takes its post. Both d5 and b7 are now under lasting pressure.',
      7: 'Open Catalan: Black captures on c4.',
      8: 'Develop the Knight swiftly; we will win the c4 pawn back with Qa4 or Ne5.',
      10: 'Secure the King first before hunting down the c4 pawn.',
      12: 'Attack c4 and prepare a4-Rd1 to dominate the entire board.',
    },
  },
  'cat-closed': {
    notes: {
      7: 'Closed Catalan: Black keeps the center solid without opening the g2 diagonal.',
      10: 'A harmonious position brimming with long-term strategic pressure.',
    },
  },

  // =========================================================================
  // 19. QUEEN'S INDIAN DEFENSE (BLACK)
  // =========================================================================
  'qid-main': {
    notes: {
      4: 'White avoids the Nimzo-Indian.',
      5: "The Queen's Indian Defense! Prepares a sharp Bishop on b7 eyeing e4.",
      7: 'The b7 Bishop immediately contests the long a8-h1 diagonal.',
      9: 'Prepare quick kingside castling and a central challenge with d5 or c5.',
    },
  },

  // =========================================================================
  // 20. GRÜNFELD DEFENSE (BLACK)
  // =========================================================================
  'grun-exchange': {
    notes: {
      5: 'The Grünfeld Defense! Strikes the center before White is ready.',
      9: 'Trade on c3 so c5 hits d4 even harder later.',
      11: 'The dragon Bishop fires straight at White’s d4 and c3 center!',
      13: 'The signature Grünfeld break: tearing down White’s pawn center!',
    },
  },

  // =========================================================================
  // 21. DUTCH DEFENSE (BLACK)
  // =========================================================================
  'dutch-leningrad': {
    notes: {
      1: 'The Dutch Defense! Immediately creates a sharp, unbalanced fight.',
      5: 'Leningrad Dutch: combines f5 with a dragon Bishop on g7!',
      11: 'Prepare Qe8 and the key central ...e5! pawn break.',
    },
  },

  // =========================================================================
  // 22. PIRC DEFENSE (BLACK)
  // =========================================================================
  'pirc-classical': {
    notes: {
      1: 'The Pirc Defense! Flexible, inviting White to expand in the center.',
      3: 'Immediately put pressure on White’s e4 pawn.',
      5: 'Prepare the dragon Bishop on g7.',
      9: 'King is safe; ready to strike back at the center with c5 or e5.',
    },
  },

  // =========================================================================
  // 23. ALEKHINE'S DEFENSE (BLACK)
  // =========================================================================
  'alek-modern': {
    notes: {
      1: "Alekhine's Defense! Attacks the e4 pawn without compromise.",
      3: 'The Knight occupies the center; if White pushes c4, we slide over to b6.',
      5: 'Immediately chip away at the head of White’s pawn chain on e5!',
      7: 'Pin the f3 Knight defending d4 and e5.',
    },
  },

  // =========================================================================
  // 24. PHILIDOR DEFENSE (BLACK)
  // =========================================================================
  'phil-hanham': {
    notes: {
      3: 'The Philidor Defense! Solidly defends e5 and sidesteps the Fried Liver.',
      5: 'Hanham Variation: reinforces e5 with the Knight to keep the central pawn intact!',
      7: 'Prevent Ng5/Nd5 while creating space for the Queen and b5.',
      9: 'A rock-solid position, ready for Ngf6 and O-O.',
    },
  },

  // =========================================================================
  // 25. RÉTI OPENING (WHITE)
  // =========================================================================
  'reti-main': {
    notes: {
      0: 'The Réti Opening! Instantly controls e5 and d4 with full flexibility.',
      2: 'Immediately challenge Black’s d5 pawn from the flank!',
      3: 'Black tries to grab central space.',
      4: 'Prepare the g2 Bishop to hammer Black’s d4 center later.',
      8: 'Tuck the King away first, then undermine the center with d3 and e3 or b4!',
    },
  },
};
