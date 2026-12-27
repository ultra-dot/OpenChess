export interface GuidedLessonMove {
  san: string;
  noteId: string;
  noteEn: string;
}

export interface GuidedEndgameLesson {
  /** Key concept shown before the first move */
  introId: string;
  introEn: string;
  /** 3 to 9 plies demonstrating the core winning or drawing technique (starting on the player's turn, alternating player & instructive opponent resistance replies) */
  moves: GuidedLessonMove[];
  /** Takeaway shown when the guided lesson finishes */
  takeawayId: string;
  takeawayEn: string;
}

export const ENDGAME_LESSONS: Record<string, GuidedEndgameLesson> = {
  'eg-q-mate-1': {
    introId:
      'Gunakan Menteri berjarak langkah Kuda untuk mengurung Raja Hitam di kotak yang makin sempit, lalu bawa Raja Putih membantu skakmat.',
    introEn:
      'Keep the Queen a knight-move away to shrink the Black King\'s box, then march the White King up to deliver checkmate.',
    moves: [
      {
        san: 'Qd6',
        noteId: 'Menteri mengambil jarak langkah Kuda dari e8 untuk memotong baris ke-6 dan lajur d.',
        noteEn: 'The Queen takes a knight-move distance from e8, cutting off the 6th rank and d-file.',
      },
      {
        san: 'Kf7',
        noteId: 'Raja Hitam bertahan di dekat pusat agar tidak cepat terpojok.',
        noteEn: 'Black stays near the center to delay being pushed to the edge.',
      },
      {
        san: 'Qe5',
        noteId: 'Ikuti gerakan Raja Hitam dengan jarak langkah Kuda untuk memperkecil kotaknya.',
        noteEn: 'Mirror Black\'s king at a knight\'s distance to shrink its cage.',
      },
      {
        san: 'Kg6',
        noteId: 'Hitam bergeser ke sayap raja mencari ruang napas.',
        noteEn: 'Black slides toward the kingside looking for breathing room.',
      },
      {
        san: 'Qf4',
        noteId: 'Pertahankan bayangan langkah Kuda—Raja Hitam kini terkurung di sudut sayap raja.',
        noteEn: 'Maintain the knight-move shadow—Black\'s king is now boxed near the corner.',
      },
      {
        san: 'Kg7',
        noteId: 'Raja Hitam dipaksa mundur mendekati tepi papan.',
        noteEn: 'Black is forced back toward the edge of the board.',
      },
      {
        san: 'Kf2',
        noteId: 'Begitu Raja Hitam terkunci, segera majukan Raja Putih untuk membantu skakmat.',
        noteEn: 'Once Black is boxed in, march the White king forward to assist checkmate.',
      },
      {
        san: 'Kg6',
        noteId: 'Hitam hanya bisa mondar-mandir di dalam kotak sempit.',
        noteEn: 'Black can only shuffle inside the cramped box.',
      },
      {
        san: 'Kf3',
        noteId: 'Raja Putih terus merapat hingga bisa mengawal skakmat, sambil selalu mewaspadai stalemate.',
        noteEn: 'White\'s king closes in to support checkmate while always watching out for stalemate.',
      },
    ],
    takeawayId:
      'Kunci skakmat Menteri: kurung Raja lawan dengan pola langkah Kuda, lalu bawa Raja sendiri untuk menyelesaikan skakmat tanpa stalemate.',
    takeawayEn:
      'Queen mate rule: box the enemy king at a knight\'s distance, then bring your own king in to finish mate without stalemating.',
  },

  'eg-two-rooks': {
    introId:
      'Susun teknik tangga dua Benteng: satu Benteng menyegel barisan, Benteng lainnya memberi skak naik satu baris secara bergantian.',
    introEn:
      'Use the two-rook ladder: one Rook seals a rank while the other leaps ahead to check the King toward the edge.',
    moves: [
      {
        san: 'Rb5',
        noteId: 'Segel baris ke-5 terlebih dahulu agar Raja Hitam tidak pernah bisa turun lagi.',
        noteEn: 'Seal the 5th rank first so Black\'s king can never cross back down.',
      },
      {
        san: 'Kd6',
        noteId: 'Hitam mendekati kedua Benteng untuk mengganggu ritme tangga.',
        noteEn: 'Black approaches the rooks to disrupt the ladder rhythm.',
      },
      {
        san: 'Ra6+',
        noteId: 'Benteng kedua melompat memberi skak di baris ke-6, mendorong Raja naik.',
        noteEn: 'The second rook leaps over to check on the 6th rank, pushing Black upward.',
      },
      {
        san: 'Kc7',
        noteId: 'Hitam bergerak mendekati Benteng a6 untuk mengancamnya.',
        noteEn: 'Black steps up to attack the a6 rook next.',
      },
      {
        san: 'Rh5',
        noteId: 'Geser Benteng b5 ke sisi terjauh papan agar Raja Hitam tak mampu mengejarnya.',
        noteEn: 'Swing the b5 rook to the far side of the board so Black\'s king cannot reach it.',
      },
      {
        san: 'Kb7',
        noteId: 'Raja Hitam langsung menyerang Benteng a6.',
        noteEn: 'Black\'s king attacks the a6 rook.',
      },
      {
        san: 'Rg6',
        noteId: 'Pindahkan Benteng kedua ke sisi jauh juga, tetap menyegel baris ke-6.',
        noteEn: 'Swing the second rook across as well, keeping the 6th rank sealed.',
      },
      {
        san: 'Kc7',
        noteId: 'Hitam mencoba bertahan di baris ke-7.',
        noteEn: 'Black tries to stay on the 7th rank.',
      },
      {
        san: 'Rh7+',
        noteId: 'Skak di baris ke-7 memaksa Raja ke baris ke-8, diikuti Rg8# pada langkah berikutnya.',
        noteEn: 'Check on the 7th forces the king to the back rank, setting up Rg8# next move.',
      },
    ],
    takeawayId:
      'Saat Raja lawan mendekati Benteng dalam tangga mate, cukup lempar kedua Benteng ke sisi berlawanan di baris yang sama.',
    takeawayEn:
      'When the enemy king approaches your rooks during a ladder mate, simply swing both rooks to the opposite side along the same ranks.',
  },

  'eg-single-rook': {
    introId:
      'Potong Raja Hitam di baris belakang dengan Benteng, lalu majukan Raja Putih untuk merebut oposisi dan memaksa skakmat.',
    introEn:
      'Trap the Black King on the back rank with your Rook, then march your King up to take the opposition and force checkmate.',
    moves: [
      {
        san: 'Rh7',
        noteId: 'Langsung potong Raja Hitam di baris ke-8—kini ruang geraknya tinggal satu baris.',
        noteEn: 'Immediately cut off Black\'s king on the 8th rank—its space is down to one rank.',
      },
      {
        san: 'Kf8',
        noteId: 'Hitam bergegas menyerang Benteng h7.',
        noteEn: 'Black rushes over to attack the h7 rook.',
      },
      {
        san: 'Kf2',
        noteId: 'Aktifkan Raja Putih menuju baris ke-6; satu Benteng butuh Raja untuk skakmat.',
        noteEn: 'Activate White\'s king toward the 6th rank; a single rook needs king support to mate.',
      },
      {
        san: 'Kg8',
        noteId: 'Hitam menyerang Benteng h7 secara langsung.',
        noteEn: 'Black directly attacks the h7 rook.',
      },
      {
        san: 'Ra7',
        noteId: 'Geser Benteng ke ujung jauh baris ke-7 agar tetap memotong Raja dengan aman.',
        noteEn: 'Slide the rook to the far end of the 7th rank to maintain the cutoff safely.',
      },
      {
        san: 'Kf8',
        noteId: 'Hitam berusaha kembali ke tengah baris belakang.',
        noteEn: 'Black heads back toward the middle of the back rank.',
      },
      {
        san: 'Kf3',
        noteId: 'Terus majukan Raja Putih tanpa membuang tempo.',
        noteEn: 'Keep marching White\'s king upward without wasting a tempo.',
      },
      {
        san: 'Ke8',
        noteId: 'Hitam mundur menjauhi kontak oposisi.',
        noteEn: 'Black steps back to avoid direct opposition.',
      },
      {
        san: 'Ke4',
        noteId: 'Raja Putih makin dekat ke baris ke-6 untuk memaksa oposisi dan skakmat di baris ke-8.',
        noteEn: 'White\'s king nears the 6th rank to force opposition and deliver back-rank mate.',
      },
    ],
    takeawayId:
      'Pada skakmat satu Benteng, kunci Raja lawan dengan Benteng di baris ke-7 lalu gunakan Raja sendiri untuk mengambil oposisi di baris ke-6.',
    takeawayEn:
      'In a single-rook mate, lock the enemy king on the edge with your rook, then use your king on the 6th rank to force opposition.',
  },

  'eg-back-rank': {
    introId:
      'Jangan mendorong pion dulu—majukan Raja Putih di depan pion dan simpan tempo pion di e2 untuk merebut oposisi.',
    introEn:
      'Lead with your King before pushing the pawn, keeping the pawn on e2 as a spare tempo to win the opposition.',
    moves: [
      {
        san: 'Kf2',
        noteId: 'Aktifkan Raja terlebih dahulu; mendorong e3? langsung kalah karena Kxe3.',
        noteEn: 'Activate the king first; pushing e3? immediately drops the pawn to Kxe3.',
      },
      {
        san: 'Kd4',
        noteId: 'Hitam mencoba tetap aktif di pusat.',
        noteEn: 'Black tries to stay active in the center.',
      },
      {
        san: 'Kf3',
        noteId: 'Raja melangkah ke depan pion untuk merebut petak kunci.',
        noteEn: 'Step ahead of the pawn to fight for the key squares.',
      },
      {
        san: 'Ke5',
        noteId: 'Hitam kembali ke lajur e untuk menghalangi jalan Raja Putih.',
        noteEn: 'Black returns to the e-file to block White\'s king.',
      },
      {
        san: 'Ke3',
        noteId: 'Rebut oposisi langsung sambil menahan pion di e2 sebagai tempo cadangan!',
        noteEn: 'Seize direct opposition while holding the pawn back on e2 as a spare tempo!',
      },
      {
        san: 'Kf5',
        noteId: 'Hitam terpaksa menyingkir ke samping.',
        noteEn: 'Black is forced to give way to the side.',
      },
      {
        san: 'Kd4',
        noteId: 'Raja Putih menyelinap ke depan pion dan merebut petak kunci d4.',
        noteEn: 'White\'s king outflanks ahead of the pawn and claims the key d4 square.',
      },
      {
        san: 'Ke6',
        noteId: 'Hitam mundur mencoba menutup lajur e.',
        noteEn: 'Black retreats to guard the e-file.',
      },
      {
        san: 'Ke4',
        noteId: 'Putih mengambil oposisi lagi dengan tempo e3 masih utuh—Raja akan mencapai baris ke-6 di depan pion.',
        noteEn: 'White takes opposition again with e3 still in reserve—the king will reach the 6th rank ahead of the pawn.',
      },
    ],
    takeawayId:
      'Dalam endgame pion dasar, Raja selalu berjalan di depan pion untuk membuka jalan menuju petak promosi.',
    takeawayEn:
      'In basic pawn endgames, your king must always lead ahead of the pawn to clear the path to promotion.',
  },

  'eg-opposition-win': {
    introId:
      'Saat Raja Putih sudah berdiri di baris ke-6 di depan pion, Putih menang pasti tanpa peduli siapa yang memegang oposisi.',
    introEn:
      'Once your King stands on the 6th rank in front of the pawn, you win regardless of who holds the opposition.',
    moves: [
      {
        san: 'Kd6',
        noteId: 'Geser Raja ke samping untuk membuka jalan pion e5 tanpa memberi stalemate.',
        noteEn: 'Step the king aside to clear the e6 square for the pawn.',
      },
      {
        san: 'Kd8',
        noteId: 'Hitam mengambil oposisi, namun pada baris ke-6 itu sudah terlambat.',
        noteEn: 'Black takes the opposition, but with White on the 6th rank it is too late.',
      },
      {
        san: 'e6',
        noteId: 'Dorong pion tanpa skak agar Hitam terpaksa meninggalkan pertahanan e8 atau mengizinkan Kd7.',
        noteEn: 'Push the pawn without check so Black must yield either d7 or e8.',
      },
      {
        san: 'Ke8',
        noteId: 'Hitam memblokir petak promosi secara langsung.',
        noteEn: 'Black steps directly onto the promotion square.',
      },
      {
        san: 'e7',
        noteId: 'Dorong ke baris ke-7—Hitam kena Zugzwang dan wajib meninggalkan e8.',
        noteEn: 'Advance to the 7th rank—Black is in Zugzwang and must leave e8.',
      },
      {
        san: 'Kf7',
        noteId: 'Satu-satunya langkah legal Hitam menjauhi petak promosi.',
        noteEn: 'Black\'s only legal move abandons the promotion square.',
      },
      {
        san: 'Kd7',
        noteId: 'Raja Putih mengawal petak e8 dan memastikan promosi Menteri langkah berikutnya!',
        noteEn: 'White\'s king controls e8 and guarantees queening on the very next move!',
      },
    ],
    takeawayId:
      'Ingat aturan baris ke-6: jika Rajamu di baris ke-6 di depan pion (bukan pion tepi a/h), dorong pion tanpa skak ke baris ke-7 untuk menang.',
    takeawayEn:
      'Remember the 6th-rank rule: with your king on the 6th ahead of a non-rook pawn, push to the 7th without check to win.',
  },

  'eg-square-rule': {
    introId:
      'Gunakan Aturan Kotak: setelah h6, kotak pion adalah f6-h6-h8-f8. Karena Raja Hitam di luar kotak, langsung dorong pion!',
    introEn:
      'Apply the Rule of the Square: after h6, the pawn\'s square is f6-h6-h8-f8. Black\'s King is outside it, so race straight ahead!',
    moves: [
      {
        san: 'h6',
        noteId: 'Dorong segera! Kotak pion kini f6-h8 dan Raja Hitam di c5 gagal masuk.',
        noteEn: 'Push immediately! The square is now f6-h8 and Black\'s king on c5 cannot enter.',
      },
      {
        san: 'Kd6',
        noteId: 'Raja Hitam berlari mengejar, tetapi tetap tertinggal dua lajur di luar kotak.',
        noteEn: 'Black sprints after the pawn, still two files short of the square.',
      },
      {
        san: 'h7',
        noteId: 'Kotak menyusut menjadi g7-h8—pion sama sekali tak terkejar.',
        noteEn: 'The square shrinks to g7-h8—the pawn is completely unstoppable.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam masih jauh dari sudut h8.',
        noteEn: 'Black is still nowhere near the h8 corner.',
      },
      {
        san: 'h8=Q',
        noteId: 'Promosi bersih menjadi Menteri tanpa perlu bantuan Raja Putih!',
        noteEn: 'Clean promotion to a Queen with zero help needed from White\'s king!',
      },
    ],
    takeawayId:
      'Aturan Kotak menghemat waktu hitung: bentuk persegi dari pion ke baris promosi—jika Raja lawan gagal masuk saat gilirannya, pion pasti promosi.',
    takeawayEn:
      'The Rule of the Square saves calculation: draw a square from the pawn to its queening rank—if the enemy king cannot step inside on its turn, the pawn promotes.',
  },

  'eg-outside-passer': {
    introId:
      'Pion bebas luar di a5 sudah terlalu jauh dari Raja Hitam di e5—cek kotaknya lalu langsung dorong menuju promosi!',
    introEn:
      'Your outside passed pawn on a5 is already too far from Black\'s King on e5—check the square and push straight to promotion!',
    moves: [
      {
        san: 'a6',
        noteId: 'Dorong langsung! Kotak pion a6 adalah a6-c8, sedangkan Raja Hitam di e5 berada di luar kotak.',
        noteEn: 'Push right away! The square of a6 is a6-c8, and Black\'s king on e5 is outside it.',
      },
      {
        san: 'Kd6',
        noteId: 'Hitam berlari secepat mungkin menuju sayap menteri.',
        noteEn: 'Black races toward the queenside as fast as possible.',
      },
      {
        san: 'a7',
        noteId: 'Satu langkah lagi menuju promosi—Hitam terlambat satu tempo.',
        noteEn: 'One square from promotion—Black is one tempo too slow.',
      },
      {
        san: 'Kc7',
        noteId: 'Raja Hitam hanya sampai di c7, tidak mampu menjangkau a8.',
        noteEn: 'Black\'s king only reaches c7 and cannot reach a8.',
      },
      {
        san: 'a8=Q',
        noteId: 'Promosi Menteri! Keunggulan pion bebas luar langsung memastikan kemenangan.',
        noteEn: 'Promotion! The outside passed pawn decides the game on the spot.',
      },
    ],
    takeawayId:
      'Pion bebas luar yang jauh dari pusat sangat mematikan: lawan terpaksa meninggalkan sayap raja, atau langsung kalah karena gagal mengejar.',
    takeawayEn:
      'An outside passed pawn far from the action is lethal: either the opponent abandons the kingside or fails to catch it outright.',
  },

  'eg-rook-behind': {
    introId:
      'Prinsip Tarrasch: Benteng Putih di a1 sudah berada di belakang pion bebas a4. Dorong pion untuk memaksa Benteng Hitam pasif, lalu aktifkan Raja.',
    introEn:
      'Tarrasch\'s rule: your Rook already sits behind the a4 passed pawn. Push the pawn to tie Black\'s Rook down passively, then activate your King.',
    moves: [
      {
        san: 'a5',
        noteId: 'Dorong pion bebas! Setiap langkah maju memperluas jangkauan Benteng a1 dari belakang.',
        noteEn: 'Push the passed pawn! Every step forward increases the Ra1 rook\'s activity from behind.',
      },
      {
        san: 'Rb7',
        noteId: 'Hitam berusaha beralih ke lajur a untuk menahan pion.',
        noteEn: 'Black tries to swing over to the a-file to halt the pawn.',
      },
      {
        san: 'a6',
        noteId: 'Terus dorong sebelum Hitam sempat menempatkan Benteng di belakang pion.',
        noteEn: 'Keep pushing before Black can get a rook behind the pawn.',
      },
      {
        san: 'Ra7',
        noteId: 'Benteng Hitam kini terikat pasif di depan pion tanpa ruang gerak.',
        noteEn: 'Black\'s rook is now tied down passively in front of the pawn.',
      },
      {
        san: 'Kf2',
        noteId: 'Karena Benteng Hitam lumpuh menjaga a6, segera aktifkan Raja Putih menuju pusat.',
        noteEn: 'With Black\'s rook paralyzed on a7, immediately bring White\'s king into the game.',
      },
      {
        san: 'Kf8',
        noteId: 'Hitam juga harus mengerahkan Rajanya ke sayap menteri.',
        noteEn: 'Black also rushes the king toward the queenside.',
      },
      {
        san: 'Ke3',
        noteId: 'Raja Putih melangkah cepat menuju d4-c5-b6.',
        noteEn: 'White\'s king marches briskly toward d4-c5-b6.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam mencoba menyusul ke pusat.',
        noteEn: 'Black tries to catch up toward the center.',
      },
      {
        san: 'Kd4',
        noteId: 'Raja Putih mendominasi papan dan akan membantu promosi atau memenangi Benteng a7.',
        noteEn: 'White\'s king dominates the board and will escort the pawn or win the passive a7 rook.',
      },
    ],
    takeawayId:
      'Benteng di belakang pion bebas makin aktif seiring pion maju, sedangkan Benteng di depan pion makin terjepit dan pasif.',
    takeawayEn:
      'A rook behind a passed pawn grows more active as the pawn advances, while a rook in front becomes paralyzed.',
  },

  'eg-lucena': {
    introId:
      'Posisi Lucena adalah kunci kemenangan endgame Benteng: angkat Benteng ke baris ke-4 untuk membangun "jembatan" penahan skak dari belakang.',
    introEn:
      'The Lucena position is the essential rook-endgame win: lift your Rook to the 4th rank to build a "bridge" that blocks checks from behind.',
    moves: [
      {
        san: 'Re4',
        noteId: 'Langkah kunci Lucena! Angkat Benteng ke baris ke-4 untuk menyiapkan jembatan pelindung.',
        noteEn: 'The key Lucena move! Lift the rook to the 4th rank to prepare the shielding bridge.',
      },
      {
        san: 'Rb2',
        noteId: 'Hitam mengincar pion b7 dari belakang.',
        noteEn: 'Black targets the b7 pawn from behind.',
      },
      {
        san: 'Rd4+',
        noteId: 'Usir Raja Hitam menjauh dari lajur d agar Raja Putih bisa keluar melalui c7.',
        noteEn: 'Drive Black\'s king off the d-file so White\'s king can step out via c7.',
      },
      {
        san: 'Ke7',
        noteId: 'Raja Hitam terpotong jauh di lajur e.',
        noteEn: 'Black\'s king is cut off on the e-file.',
      },
      {
        san: 'Kc7',
        noteId: 'Raja Putih keluar dari petak b8, langsung mengancam promosi b8=Q.',
        noteEn: 'White\'s king exits the promotion square, threatening b8=Q.',
      },
      {
        san: 'Rc2+',
        noteId: 'Hitam memulai rangkaian skak dari belakang.',
        noteEn: 'Black begins checking from behind.',
      },
      {
        san: 'Kb6',
        noteId: 'Turun mendekati jembatan baris ke-4 sambil tetap melindungi pion b7.',
        noteEn: 'Walk toward the 4th-rank bridge while keeping the b7 pawn defended.',
      },
      {
        san: 'Rb2+',
        noteId: 'Hitam memberi skak lagi di lajur b.',
        noteEn: 'Black checks again on the b-file.',
      },
      {
        san: 'Kc6',
        noteId: 'Tetap jaga b7! Setelah Rc2+ Kb5 Rb2+ Rb4!, jembatan menutup skak dan pion promosi.',
        noteEn: 'Stay adjacent to b7! After Rc2+ Kb5 Rb2+ Rb4!, the bridge blocks the checks and the pawn promotes.',
      },
    ],
    takeawayId:
      'Rumus Lucena: potong Raja lawan, angkat Benteng ke baris ke-4, keluar dengan Raja, lalu tutup skak terakhir dengan jembatan di baris ke-4.',
    takeawayEn:
      'Lucena formula: cut off the enemy king, lift your rook to the 4th rank, march your king down, and interpose the rook on the 4th to block checks.',
  },

  'eg-queen-vs-pawn': {
    introId:
      'Melawan pion tengah di baris ke-7, beri skak untuk memaksa Raja Hitam menghalangi pionnya sendiri (d1), lalu gunakan tempo itu untuk mendekatkan Raja Putih.',
    introEn:
      'Against a central pawn on the 7th, use checks to force Black\'s King in front of its own pawn (d1), then use that free tempo to bring your King closer.',
    moves: [
      {
        san: 'Qe4+',
        noteId: 'Beri skak untuk memaksa Raja Hitam menutup petak promosi d1.',
        noteEn: 'Check to force Black\'s king onto the d1 promotion square.',
      },
      {
        san: 'Kd1',
        noteId: 'Hitam terpaksa menghalangi pionnya sendiri agar d2 tidak jatuh.',
        noteEn: 'Black is forced to block its own pawn to keep d2 defended.',
      },
      {
        san: 'Kf2',
        noteId: 'Tempo gratis! Selama Raja Hitam di d1, pion tidak bisa promosi sehingga Raja Putih merapat.',
        noteEn: 'Free tempo! While Black\'s king blocks d1, the pawn cannot queen and White\'s king approaches.',
      },
      {
        san: 'Kc1',
        noteId: 'Hitam menggeser Raja untuk kembali mengancam promosi d1=Q.',
        noteEn: 'Black steps aside to renew the d1=Q promotion threat.',
      },
      {
        san: 'Qc4+',
        noteId: 'Segera beri skak lagi untuk merebut kembali inisiatif dan memaksa Hitam mundur.',
        noteEn: 'Check immediately to regain control and drive Black back.',
      },
      {
        san: 'Kb2',
        noteId: 'Hitam mencoba menghindar dari d1 (3...Kd1 4.Ke3 Ke1 5.Qe2# langsung skakmat).',
        noteEn: 'Black avoids d1 (3...Kd1 4.Ke3 Ke1 5.Qe2# is mate).',
      },
      {
        san: 'Ke2',
        noteId: 'Raja Putih tiba tepat waktu menghentikan promosi dan langsung memakan pion d2!',
        noteEn: 'White\'s king arrives in time to stop promotion and win the d2 pawn!',
      },
    ],
    takeawayId:
      'Pola menang Menteri vs pion tengah di baris ke-7: paksa Raja lawan ke petak promosi, dekati dengan Raja kita setiap kali ia terblokir.',
    takeawayEn:
      'Queen vs central 7th-rank pawn: force the enemy king onto the promotion square, and step your own king closer each time it blocks its pawn.',
  },

  'eg-two-bishops': {
    introId:
      'Letakkan kedua Gajah berdampingan di pusat untuk membangun dinding diagonal, lalu bawa Raja Putih menggiring Raja Hitam ke sudut.',
    introEn:
      'Place both Bishops side by side in the center to form a diagonal barrier, then use your King to herd Black\'s King into a corner.',
    moves: [
      {
        san: 'Be4',
        noteId: 'Sentralisasi Gajah petak terang untuk memotong diagonal panjang.',
        noteEn: 'Centralize the light-squared bishop along the long diagonal.',
      },
      {
        san: 'Ke7',
        noteId: 'Raja Hitam berusaha tetap berada di tengah papan.',
        noteEn: 'Black\'s king tries to remain near the center.',
      },
      {
        san: 'Bf4',
        noteId: 'Kedua Gajah kini berdiri berdampingan membentuk dinding diagonal yang tak bisa ditembus.',
        noteEn: 'Both bishops now stand side by side, forming an impassable diagonal wall.',
      },
      {
        san: 'Ke6',
        noteId: 'Hitam mencoba menekan dinding Gajah.',
        noteEn: 'Black probes the bishop barrier.',
      },
      {
        san: 'Ke2',
        noteId: 'Saatnya mengaktifkan Raja Putih untuk mendorong Raja Hitam mundur.',
        noteEn: 'Now activate White\'s king to push Black\'s king backward.',
      },
      {
        san: 'Kf6',
        noteId: 'Hitam mencoba menyelinap ke sayap raja.',
        noteEn: 'Black tries to slip toward the kingside.',
      },
      {
        san: 'Ke3',
        noteId: 'Raja Putih terus maju mempersempit ruang gerak lawan.',
        noteEn: 'White\'s king advances to restrict Black further.',
      },
      {
        san: 'Ke6',
        noteId: 'Hitam tidak punya petak aktif untuk menerobos.',
        noteEn: 'Black has no active squares to break through.',
      },
      {
        san: 'Kd4',
        noteId: 'Raja Putih menguasai pusat—kini dinding Gajah bisa dimajukan perlahan hingga skakmat di sudut.',
        noteEn: 'White\'s king dominates the center—the bishop wall can now tighten step by step toward a corner mate.',
      },
    ],
    takeawayId:
      'Dua Gajah yang berdiri berdampingan membelah papan secara diagonal; gunakan Raja sendiri untuk mendorong lawan makin sempit ke sudut.',
    takeawayEn:
      'Side-by-side bishops slice the board along adjacent diagonals; pair them with your king to shrink the cage into a corner.',
  },

  'eg-pawn-breakthrough': {
    introId:
      'Pola terobosan klasik 3 vs 3 pion: korbankan pion tengah g6! lalu dorong pion sayap yang berlawanan dengan arah tangkapan Hitam.',
    introEn:
      'Classic 3-vs-3 pawn breakthrough: sacrifice the center pawn with g6!, then push the wing pawn opposite to Black\'s capture.',
    moves: [
      {
        san: 'g6',
        noteId: 'Korban terobosan klasik! Mengancam gxf7 dan gxh7 sekaligus.',
        noteEn: 'The classic breakthrough sacrifice! Threatens both gxf7 and gxh7.',
      },
      {
        san: 'hxg6',
        noteId: 'Jika Hitam makan dengan hxg6, kita langsung mengalihkan pion g7 dengan f6!.',
        noteEn: 'When Black captures with hxg6, White deflects the g7 pawn with f6!.',
      },
      {
        san: 'f6',
        noteId: 'Pengorbanan kedua untuk membuka jalan bebas bagi pion h5! (Jika 1...fxg6, balas 2.h6!).',
        noteEn: 'Second sacrifice to clear the runway for the h5 pawn! (Against 1...fxg6, play 2.h6!).',
      },
      {
        san: 'gxf6',
        noteId: 'Hitam terpaksa makan, kalau tidak fxg7 langsung promosi.',
        noteEn: 'Black must capture, or fxg7 promotes immediately.',
      },
      {
        san: 'h6',
        noteId: 'Pion h kini melesat bebas tanpa bisa dihentikan Raja Hitam di c2.',
        noteEn: 'The h-pawn races free—Black\'s king on c2 is far too distant.',
      },
      {
        san: 'Kd3',
        noteId: 'Raja Hitam terlambat mengejar dari sayap menteri.',
        noteEn: 'Black\'s king is hopelessly late from the queenside.',
      },
      {
        san: 'h7',
        noteId: 'Satu langkah lagi menuju baris ke-8.',
        noteEn: 'One square from the 8th rank.',
      },
      {
        san: 'Ke4',
        noteId: 'Hitam tidak punya cara menghentikan promosi.',
        noteEn: 'Black has no way to stop promotion.',
      },
      {
        san: 'h8=Q',
        noteId: 'Promosi Menteri! Terobosan tiga pion selalu menang bila Raja lawan jauh.',
        noteEn: 'Queen promotion! The three-pawn breakthrough always wins when the enemy king is away.',
      },
    ],
    takeawayId:
      'Dalam struktur 3 pion vs 3 pion saling berhadapan di baris ke-5/7, dorong pion tengah dulu lalu korbankan pion sayap seberang untuk menerobos.',
    takeawayEn:
      'In a symmetrical 3-vs-3 pawn race on the 5th/7th, push the middle pawn first, then sacrifice the opposite wing pawn to break through.',
  },

  'eg-philidor-draw': {
    introId:
      'Pertahanan Philidor: tahan baris ke-6 dulu dengan Benteng, lalu begitu Raja Putih naik dan tak punya tempat berlindung di e6, jatuhkan Benteng ke belakang untuk skak abadi.',
    introEn:
      'Philidor Defense: contest the 6th rank first, then as soon as White\'s King steps up without shelter on e6, drop behind for endless checks.',
    moves: [
      {
        san: 'Ra6',
        noteId: 'Benteng naik ke baris ke-6 menyerang pion e6 dan membatasi Raja Putih.',
        noteEn: 'Lift the rook to the 6th rank, pressuring e6 and restricting White\'s king.',
      },
      {
        san: 'Kf6',
        noteId: 'Putih mempertahankan e6 dan menyiapkan ancaman skakmat baris belakang.',
        noteEn: 'White defends e6 and prepares back-rank mate threats.',
      },
      {
        san: 'Ra2',
        noteId: 'Peralihan Philidor! Karena pion e6 menutup tempat berlindung Raja Putih, turun ke belakang untuk memberi skak.',
        noteEn: 'The Philidor switch! Because e6 blocks White\'s king shelter, drop behind to check from the rear.',
      },
      {
        san: 'Rb1',
        noteId: 'Putih mengancam skakmat Rb8#.',
        noteEn: 'White threatens Rb8# checkmate.',
      },
      {
        san: 'Rf2+',
        noteId: 'Skak dari belakang langsung mematahkan ancaman mat dan mengusir Raja Putih.',
        noteEn: 'Checking from behind neutralizes mate and drives White\'s king away.',
      },
      {
        san: 'Ke5',
        noteId: 'Raja Putih mundur mencari jalan keluar dari skak.',
        noteEn: 'White\'s king retreats looking to escape the checks.',
      },
      {
        san: 'Re2+',
        noteId: 'Terus beri skak dari belakang—Raja Putih tidak punya petak aman di depan pionnya.',
        noteEn: 'Keep checking from behind—White\'s king has no shelter in front of its pawn.',
      },
      {
        san: 'Kd6',
        noteId: 'Putih mencoba menyelinap ke sayap menteri.',
        noteEn: 'White tries sidestepping toward the queenside.',
      },
      {
        san: 'Rd2+',
        noteId: 'Skak terus-menerus dari belakang menjamin hasil seri Philidor yang mutlak!',
        noteEn: 'Relentless checks from behind guarantee the classic Philidor draw!',
      },
    ],
    takeawayId:
      'Kunci Philidor: jaga baris ke-6, dan saat pion lawan sudah di baris ke-6 (tanpa pelindung bagi Rajanya), skak dari baris belakang memastikan seri.',
    takeawayEn:
      'Philidor rule: guard the 6th rank, and once the pawn reaches the 6th (leaving their king no shelter), checking from the back rank draws effortlessly.',
  },

  'eg-knight-fork-endgame': {
    introId:
      'Koordinasikan Raja aktif, Kuda, dan pion f. Jangan pernah biarkan Gajah Hitam menukar dirinya dengan pion f karena Raja + Kuda saja seri!',
    introEn:
      'Coordinate your active King, Knight, and f-pawn. Never let Black sacrifice the Bishop for the pawn, since King and Knight alone is a draw!',
    moves: [
      {
        san: 'f5',
        noteId: 'Dorong pion bebas segera selagi Raja dan Kuda Putih mendominasi sayap raja.',
        noteEn: 'Push the passed pawn immediately while your king and knight dominate the kingside.',
      },
      {
        san: 'Bb3',
        noteId: 'Gajah Hitam mengawasi diagonal a2-g8 untuk menahan petak f7.',
        noteEn: 'Black swings the bishop to the a2-g8 diagonal to watch f7.',
      },
      {
        san: 'f6',
        noteId: 'Terus desak pion mendekati promosi dan tekan Raja Hitam.',
        noteEn: 'Push further to squeeze Black\'s king and threaten promotion ideas.',
      },
      {
        san: 'Kf8',
        noteId: 'Raja Hitam menggeser ke f8 untuk menghambat kemajuan pion.',
        noteEn: 'Black\'s king steps to f8 to blockade the pawn.',
      },
      {
        san: 'Nd7+',
        noteId: 'Skak Kuda mengusir Raja Hitam sekaligus memindahkan Kuda ke jalur yang mengganggu Gajah.',
        noteEn: 'Knight check drives Black\'s king away while rerouting to harass the bishop.',
      },
      {
        san: 'Ke8',
        noteId: 'Hitam menyerang Kuda untuk mencoba mengulur waktu.',
        noteEn: 'Black attacks the knight to buy time.',
      },
      {
        san: 'Nc5',
        noteId: 'Kuda melompat menyerang Gajah dengan tempo, siap mengusirnya dari diagonal kunci.',
        noteEn: 'The knight jumps out with tempo against the bishop to kick it off the key diagonal.',
      },
      {
        san: 'Bc4',
        noteId: 'Hitam mempertahankan diagonal a2-g8 demi mengawasi f7.',
        noteEn: 'Black clings to the a2-g8 diagonal to keep guarding f7.',
      },
      {
        san: 'Kg7',
        noteId: 'Raja Putih menguasai g7—langkah berikutnya Ne4-d6+ mengancam garpu sekaligus memutus diagonal Gajah!',
        noteEn: 'White\'s king seizes g7—next Ne4-d6+ threatens a fork and cuts off the bishop so the pawn promotes!',
      },
    ],
    takeawayId:
      'Saat unggul Kuda + pion vs Gajah, lindungi pion dari pengorbanan Gajah dan gunakan lompatan Kuda untuk memutus diagonal pertahanan lawan.',
    takeawayEn:
      'With Knight + pawn vs Bishop, guard against bishop sacrifices for the pawn and use knight jumps to sever the bishop\'s defensive diagonal.',
  },

  'eg-rook-cut-king': {
    introId:
      'Potong Raja Hitam dengan skak Benteng, lalu tutup lajur b dengan Rb4 agar Benteng Hitam tak bisa menghentikan promosi b8=Q.',
    introEn:
      'Cut off Black\'s King with a Rook check, then shield the b-file with Rb4 so promotion on b8 becomes unstoppable.',
    moves: [
      {
        san: 'Rc4+',
        noteId: 'Skak memotong Raja Hitam di baris ke-4 sekaligus menyiapkan perpindahan Benteng ke lajur b.',
        noteEn: 'Check cuts Black\'s king off along the 4th rank and prepares to swing the rook to the b-file.',
      },
      {
        san: 'Kd3',
        noteId: 'Hitam mencoba mendekati sayap menteri dari bawah.',
        noteEn: 'Black tries approaching the queenside from below.',
      },
      {
        san: 'Rb4',
        noteId: 'Benteng menutup lajur b sambil melindungi b7—kini promosi b8=Q tak terhentikan!',
        noteEn: 'The rook shields the b-file and supports b7—promotion on b8 is now unstoppable!',
      },
      {
        san: 'Kc3',
        noteId: 'Hitam menyerang Benteng b4, namun sudah terlambat satu tempo.',
        noteEn: 'Black attacks the b4 rook, one tempo too late.',
      },
      {
        san: 'b8=Q',
        noteId: 'Promosi Menteri! Pemotongan yang bersih membuat pion melaju tanpa gangguan.',
        noteEn: 'Queen promotion! Clean king cutoff lets the pawn queen without interference.',
      },
    ],
    takeawayId:
      'Dalam endgame Benteng, memotong Raja lawan dan menutup lajur pion dengan Benteng adalah jalur tercepat menuju promosi.',
    takeawayEn:
      'In rook endgames, cutting off the enemy king and shielding the passed pawn\'s file is the cleanest path to promotion.',
  },

  'eg-queen-endgame-centralize': {
    introId:
      'Di endgame Menteri, sentralisasi Menteri dan pion bebas maju jauh lebih bernilai daripada pion tambahan. Lindungi d5 sambil mendominasi pusat.',
    introEn:
      'In Queen endgames, a centralized Queen and an advanced passed pawn outweigh extra pawns. Defend d5 while seizing the center.',
    moves: [
      {
        san: 'Qe5',
        noteId: 'Sentralisasi Menteri! Melindungi d5, menguasai papan, dan mengancam masuk ke e8/h8.',
        noteEn: 'Centralize the queen! Defends d5, dominates the board, and eyes e8/h8.',
      },
      {
        san: 'Qd7',
        noteId: 'Menteri Hitam mencoba memblokir lajur pion d.',
        noteEn: 'Black\'s queen tries to blockade the d-pawn.',
      },
      {
        san: 'd6',
        noteId: 'Dorong pion bebas segera untuk mengikat Menteri Hitam pada tugas bertahan.',
        noteEn: 'Push the passed pawn immediately to tie Black\'s queen to defense.',
      },
      {
        san: 'Kh7',
        noteId: 'Hitam membuka ruang napas dan menghindari taktik baris belakang.',
        noteEn: 'Black creates luft and sidesteps back-rank tactics.',
      },
      {
        san: 'Qe7',
        noteId: 'Menyerbu baris ke-7! Jika Hitam menukar Menteri (Qxe7), dxe7 langsung promosi.',
        noteEn: 'Invade the 7th rank! Trading queens (Qxe7) loses immediately to dxe7 and promotion.',
      },
      {
        san: 'Qa4',
        noteId: 'Hitam menolak pertukaran dan mencari serangan balik lewat skak.',
        noteEn: 'Black declines the trade and looks for counterplay with checks.',
      },
      {
        san: 'Qxf7+',
        noteId: 'Sikat f7 dengan skak, menghancurkan pelindung Raja Hitam sekaligus menjaga tempo.',
        noteEn: 'Snatch f7 with check, shattering Black\'s shelter while keeping the initiative.',
      },
      {
        san: 'Kh6',
        noteId: 'Satu-satunya petak aman bagi Raja Hitam.',
        noteEn: 'Black\'s only safe king square.',
      },
      {
        san: 'd7',
        noteId: 'Satu langkah lagi promosi! Menteri Putih mengawal jalur dan memastikan kemenangan.',
        noteEn: 'One step from queening! White\'s active queen covers the board and decides the game.',
      },
    ],
    takeawayId:
      'Sentralisasi Menteri memberi perlindungan bagi pion bebas sekaligus ancaman taktis yang memaksa lawan terus bertahan pasif.',
    takeawayEn:
      'A centralized queen escorts your passed pawn while generating threats that keep the opponent pinned down.',
  },

  'eg-two-queens-mate': {
    introId:
      'Dua pion terhubung menang sangat mudah: majukan Raja di depan kedua pion, lalu dorong keduanya berdampingan agar saling menjaga.',
    introEn:
      'Two connected pawns win effortlessly: lead with your King ahead of them, then push the pawns side by side so they protect each other.',
    moves: [
      {
        san: 'Kd4',
        noteId: 'Pimpin serangan dengan Raja di depan kedua pion.',
        noteEn: 'Lead the advance with your king in front of both pawns.',
      },
      {
        san: 'Kd7',
        noteId: 'Raja Hitam mencoba menghalangi di pusat.',
        noteEn: 'Black\'s king tries to blockade in the center.',
      },
      {
        san: 'Kd5',
        noteId: 'Kuasai baris ke-5 untuk membuka jalan lebar bagi kedua pion.',
        noteEn: 'Claim the 5th rank to open a clear lane for both pawns.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam mundur menjaga lajur e.',
        noteEn: 'Black steps back to guard the e-file.',
      },
      {
        san: 'e4',
        noteId: 'Mulai dorong pion di belakang perlindungan Raja Putih.',
        noteEn: 'Start advancing the pawns under the shelter of White\'s king.',
      },
      {
        san: 'Kd7',
        noteId: 'Hitam bertahan di depan pion d.',
        noteEn: 'Black tries to hold the d-file.',
      },
      {
        san: 'd4',
        noteId: 'Sejajarkan kedua pion—kini mereka menguasai empat petak di depannya sekaligus.',
        noteEn: 'Keep the pawns abreast—together they control four squares ahead.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam tak mampu menghentikan barisan pion.',
        noteEn: 'Black cannot halt the pawn phalanx.',
      },
      {
        san: 'e5',
        noteId: 'Dorong terus! Raja Hitam akan terus terdesak mundur sampai salah satu pion promosi.',
        noteEn: 'Keep pushing! Black\'s king is steadily driven back until one pawn promotes.',
      },
    ],
    takeawayId:
      'Dua pion berdampingan membentuk benteng bergerak yang sangat kuat; cukup jaga dengan Raja dan dorong bergantian hingga promosi.',
    takeawayEn:
      'Two abreast pawns form an unstoppable mobile wall; back them with your king and push alternately to promotion.',
  },

  'eg-key-squares-5th': {
    introId:
      'Untuk pion di baris ke-5, petak kunci utamanya adalah c6, d6, dan e6. Begitu Raja Putih menginjak baris ke-6 di depan pion, promosi pasti terjadi.',
    introEn:
      'For a 5th-rank pawn, the key squares are c6, d6, and e6. The moment White\'s King steps onto the 6th rank ahead of the pawn, promotion is guaranteed.',
    moves: [
      {
        san: 'Ke5',
        noteId: 'Bidik langsung petak kunci e6 dan d6 di baris ke-6.',
        noteEn: 'Head straight for the key squares e6 and d6 on the 6th rank.',
      },
      {
        san: 'Kc7',
        noteId: 'Hitam bergeser ke sayap menteri dan membiarkan petak e6 terbuka.',
        noteEn: 'Black drifts queenside, leaving the e6 key square unguarded.',
      },
      {
        san: 'Ke6',
        noteId: 'Raja Putih menginjak petak kunci e6 di depan pion—kemenangan kini 100% pasti!',
        noteEn: 'White\'s king lands on the key e6 square ahead of the pawn—the win is now guaranteed!',
      },
      {
        san: 'Kd8',
        noteId: 'Hitam bergegas mundur untuk memblokir lajur d.',
        noteEn: 'Black rushes back to blockade the d-file.',
      },
      {
        san: 'Kd6',
        noteId: 'Raja tetap berada di depan pion sambil menguasai petak promosi.',
        noteEn: 'Keep the king ahead of the pawn while dominating the promotion path.',
      },
      {
        san: 'Ke8',
        noteId: 'Hitam terpaksa menyingkir ke e8.',
        noteEn: 'Black is forced aside to e8.',
      },
      {
        san: 'Kc7',
        noteId: 'Raja Putih mengawal seluruh jalur d7-d8 agar pion melaju bebas.',
        noteEn: 'White\'s king escorts the entire d7-d8 path so the pawn runs free.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam terlambat menghentikan pion.',
        noteEn: 'Black is too late to stop the pawn.',
      },
      {
        san: 'd6+',
        noteId: 'Dorong dengan skak! Pion d melaju langsung menjadi Menteri.',
        noteEn: 'Push with check! The d-pawn marches straight to a Queen.',
      },
    ],
    takeawayId:
      'Selalu kenali petak kunci di depan pion bebasmu: untuk pion baris ke-5, kuasai c6, d6, atau e6 dengan Raja untuk memastikan kemenangan.',
    takeawayEn:
      'Always spot the key squares ahead of your passed pawn: for a 5th-rank pawn, occupying c6, d6, or e6 with your king secures the win.',
  },

  'eg-distant-opposition': {
    introId:
      'Ambil oposisi jarak jauh (jumlah petak ganjil di antara kedua Raja pada lajur yang sama) agar kamu yang pertama merebut petak kunci di depan pion.',
    introEn:
      'Take the distant opposition (an odd number of squares between the Kings on the same file) so you win direct opposition and claim the key squares.',
    moves: [
      {
        san: 'Ke2',
        noteId: 'Oposisi jarak jauh! Ada 5 petak (ganjil) antara e2 dan e8 di lajur yang sama.',
        noteEn: 'Distant opposition! There are 5 squares (odd) between e2 and e8 on the same file.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam maju mencoba memperebutkan pusat.',
        noteEn: 'Black steps forward to contest the center.',
      },
      {
        san: 'Kf3',
        noteId: 'Putih melangkah maju mendekati petak kunci d5, e5, dan f5.',
        noteEn: 'White advances toward the key squares d5, e5, and f5.',
      },
      {
        san: 'Ke6',
        noteId: 'Hitam mencoba menutup jalan di lajur e.',
        noteEn: 'Black tries to block along the e-file.',
      },
      {
        san: 'Ke4',
        noteId: 'Oposisi jarak jauh berubah menjadi oposisi dekat yang menentukan!',
        noteEn: 'Distant opposition converts cleanly into decisive direct opposition!',
      },
      {
        san: 'Kd6',
        noteId: 'Hitam kena Zugzwang dan terpaksa membuka salah satu sisi.',
        noteEn: 'Black is in Zugzwang and must concede one flank.',
      },
      {
        san: 'Kf5',
        noteId: 'Putih menyelinap ke petak kunci f5 di depan pion!',
        noteEn: 'White outflanks onto the key square f5 ahead of the pawn!',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam mundur mencoba bertahan.',
        noteEn: 'Black falls back to defend.',
      },
      {
        san: 'Ke5',
        noteId: 'Raja Putih menguasai baris ke-5 di depan pion—jalan promosi kini terbuka lebar.',
        noteEn: 'White\'s king dominates the 5th rank ahead of the pawn—promotion is now straightforward.',
      },
    ],
    takeawayId:
      'Oposisi jarak jauh (3 atau 5 petak di antara Raja) bekerja sama persis dengan oposisi dekat untuk memaksa lawan memberi jalan.',
    takeawayEn:
      'Distant opposition (3 or 5 squares between Kings) works just like direct opposition to force the defender to give way.',
  },

  'eg-triangulation': {
    introId:
      'Gunakan triangulasi Raja (c5-d4-d5-c5) untuk kehilangan 1 tempo secara sengaja dan mengembalikan giliran kepada Hitam dalam posisi Zugzwang.',
    introEn:
      'Use King triangulation (c5-d4-d5-c5) to deliberately lose a tempo and hand the move to Black in Zugzwang.',
    moves: [
      {
        san: 'Kd4',
        noteId: 'Langkah pertama segitiga Raja: mundur sejenak untuk membuang satu tempo.',
        noteEn: 'First leg of the king triangle: step back to lose one tempo.',
      },
      {
        san: 'Kd8',
        noteId: 'Hitam menunggu di baris belakang menjaga c7 dan d7.',
        noteEn: 'Black waits on the back rank guarding c7 and d7.',
      },
      {
        san: 'Kd5',
        noteId: 'Langkah kedua segitiga, mengancam langsung masuk ke d6.',
        noteEn: 'Second leg of the triangle, threatening to invade d6.',
      },
      {
        san: 'Kd7',
        noteId: 'Hitam terpaksa naik ke d7 untuk mencegah Kd6.',
        noteEn: 'Black must step up to d7 to prevent Kd6.',
      },
      {
        san: 'Kc5',
        noteId: 'Triangulasi tuntas! Putih kembali ke c5 dengan giliran sekarang jatuh ke Hitam.',
        noteEn: 'Triangulation complete! White returns to c5, now putting Black to move.',
      },
      {
        san: 'Kd8',
        noteId: 'Hitam mundur kembali ke baris ke-8.',
        noteEn: 'Black retreats to the 8th rank.',
      },
      {
        san: 'Kd6',
        noteId: 'Raja Putih menerobos masuk ke baris ke-6!',
        noteEn: 'White\'s king breaks through onto the 6th rank!',
      },
      {
        san: 'Ke8',
        noteId: 'Hitam terdesak menjauhi pertahanan pion b7.',
        noteEn: 'Black is driven away from defending the b7 pawn.',
      },
      {
        san: 'Kc7',
        noteId: 'Raja Putih merebut c7, memakan pion b7 langkah berikutnya, lalu promosi!',
        noteEn: 'White\'s king invades c7, winning the b7 pawn next move and promoting!',
      },
    ],
    takeawayId:
      'Triangulasi adalah senjata pamungkas endgame pion: tempuh lintasan segitiga 3 langkah agar posisi yang sama muncul dengan lawan sebagai pihak yang terpaksa melangkah.',
    takeawayEn:
      'Triangulation is a prime pawn-endgame weapon: trace a 3-move triangle so the same position recurs with your opponent forced to move.',
  },

  'eg-protected-passer': {
    introId:
      'Pion bebas terlindungi (a5+b6) mengikat Raja Hitam karena b6 tak pernah bisa dimakan. Bawa Raja Putih menyelinap ke sayap menteri untuk memakan b7!',
    introEn:
      'Your protected passed pawn (a5+b6) paralyzes Black because b6 can never be taken. March your King to the queenside to win b7!',
    moves: [
      {
        san: 'Kf5',
        noteId: 'Segera arahkan Raja Putih menuju sayap menteri untuk menyerbu b7.',
        noteEn: 'Immediately march White\'s king toward the queenside to attack b7.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam mencoba menghadang di pusat.',
        noteEn: 'Black tries to block White\'s king in the center.',
      },
      {
        san: 'Ke5',
        noteId: 'Ambil oposisi langsung agar Raja Hitam tidak bisa mempertahankan barisan.',
        noteEn: 'Take direct opposition to push Black\'s king back.',
      },
      {
        san: 'Kd7',
        noteId: 'Hitam menjaga petak masuk d6 dan c7.',
        noteEn: 'Black guards the invasion squares d6 and c7.',
      },
      {
        san: 'Kf6',
        noteId: 'Putih menyelinap lewat baris ke-6 untuk memutar ke belakang pion Hitam.',
        noteEn: 'White outflanks via the 6th rank to get behind Black\'s pawns.',
      },
      {
        san: 'Kc6',
        noteId: 'Hitam mencoba serangan balik ke sayap menteri—namun b6 aman dilindungi a5!',
        noteEn: 'Black tries a queenside counterattack—but b6 is safely protected by a5!',
      },
      {
        san: 'Ke6',
        noteId: 'Abaikan ancaman semu Hitam dan terus melangkah menuju c7.',
        noteEn: 'Ignore Black\'s bluff and keep marching toward c7.',
      },
      {
        san: 'Kb5',
        noteId: 'Hitam mengincar pion pangkal di a5.',
        noteEn: 'Black goes after the base pawn on a5.',
      },
      {
        san: 'Kd7',
        noteId: 'Putih menang balapan! Setelah Kxa5 Kc7 Kb5 Kxb7, pion b6 promosi jauh lebih dulu.',
        noteEn: 'White wins the race! After Kxa5 Kc7 Kb5 Kxb7, the b6 pawn promotes way first.',
      },
    ],
    takeawayId:
      'Pion bebas terlindungi memberi kebebasan penuh bagi Raja kita untuk menyerang, sementara lawan tak berani meninggalkan petak promosinya.',
    takeawayEn:
      'A protected passed pawn frees your king to invade anywhere while tying the enemy king down to watching the promotion square.',
  },

  'eg-trebuchet-draw': {
    introId:
      'Dalam struktur pion saling mengunci (d4 vs d5), amankan dulu pion d4 dengan Raja lalu putar ke sayap menteri untuk menyerbu d5 lewat Zugzwang.',
    introEn:
      'With locked pawns (d4 vs d5), secure d4 with your King first, then swing to the queenside to outflank Black and win d5 by Zugzwang.',
    moves: [
      {
        san: 'Ke2',
        noteId: 'Aktifkan Raja segera menuju pusat untuk mengawal d4.',
        noteEn: 'Activate the king immediately toward the center to guard d4.',
      },
      {
        san: 'Kf5',
        noteId: 'Raja Hitam bergerak mendekati pion d5.',
        noteEn: 'Black\'s king heads toward the d5 pawn.',
      },
      {
        san: 'Kd3',
        noteId: 'Lindungi d4 dengan kokoh sebelum mulai memutar menyerang pion Hitam.',
        noteEn: 'Defend d4 solidly before swinging around to attack Black\'s pawn.',
      },
      {
        san: 'Ke6',
        noteId: 'Hitam mundur pasif di belakang pion d5.',
        noteEn: 'Black stays passively behind the d5 pawn.',
      },
      {
        san: 'Kc3',
        noteId: 'Putar Raja ke sayap menteri mengincar petak kunci c5 dan b5.',
        noteEn: 'Route the king to the queenside, eyeing the key c5 and b5 squares.',
      },
      {
        san: 'Kd6',
        noteId: 'Hitam mencoba menutup jalan masuk ke c5.',
        noteEn: 'Black tries to block entry onto c5.',
      },
      {
        san: 'Kb4',
        noteId: 'Terus desak lewat sisi luar untuk memaksa Raja Hitam mundur.',
        noteEn: 'Keep pressing along the flank to force Black\'s king back.',
      },
      {
        san: 'Kc6',
        noteId: 'Hitam mati-matian menjaga petak c5.',
        noteEn: 'Black fights hard to hold the c5 square.',
      },
      {
        san: 'Ka5',
        noteId: 'Raja Putih menerobos baris ke-5! Langkah berikutnya Kb6 atau Ka6 memaksa Zugzwang dan memenangi d5.',
        noteEn: 'White\'s king breaks onto the 5th rank! Next Kb6 or Ka6 forces Zugzwang and wins d5.',
      },
    ],
    takeawayId:
      'Pada pion saling mengunci, Raja yang lebih dulu mengamankan pion sendiri lalu menyelinap ke petak samping lawan akan menang lewat Zugzwang.',
    takeawayEn:
      'With locked pawns, the king that secures its own pawn and outflanks onto the opponent\'s side wins by Zugzwang.',
  },

  'eg-wrong-rook-pawn-draw': {
    introId:
      'Gajah Putih tidak mengontrol petak promosi h8! Selama Raja Hitam tetap berdiam di sudut h8/g8, Putih mustahil menang.',
    introEn:
      'White\'s Bishop does not control the h8 promotion square! As long as your King stays tucked in the h8/g8 corner, White cannot win.',
    moves: [
      {
        san: 'Kg8',
        noteId: 'Satu-satunya langkah legal—tetap dekat dengan sudut h8 dan jangan pernah menjauh.',
        noteEn: 'Only legal move—stay glued to the h8 corner and never wander off.',
      },
      {
        san: 'h6',
        noteId: 'Putih mendorong pion tepi maju satu langkah.',
        noteEn: 'White pushes the rook pawn forward.',
      },
      {
        san: 'Kh8',
        noteId: 'Segera kembali masuk ke sudut aman h8!',
        noteEn: 'Tuck right back into the safe h8 corner!',
      },
      {
        san: 'Kg6',
        noteId: 'Putih mencoba menekan Raja Hitam di sudut.',
        noteEn: 'White tries to squeeze Black\'s king in the corner.',
      },
      {
        san: 'Kg8',
        noteId: 'Cukup mondar-mandir tenang antara h8 dan g8; Gajah Putih tak bisa memberi skak di h8.',
        noteEn: 'Calmly shuffle between h8 and g8; White\'s bishop can never check on h8.',
      },
      {
        san: 'Bd5+',
        noteId: 'Putih memberi skak di diagonal terang untuk mencoba mengusir Raja.',
        noteEn: 'White checks along the light diagonal to try to dislodge the king.',
      },
      {
        san: 'Kh8',
        noteId: 'Masuk lagi ke h8! Dorongan h7 langsung menjadi stalemate—benteng seri yang tak tergoyahkan.',
        noteEn: 'Step right back into h8! Pushing h7 is immediate stalemate—an unbreakable fortress draw.',
      },
    ],
    takeawayId:
      'Pion tepi (a/h) + Gajah beda warna dari petak promosi selalu seri asalkan Raja bertahan sudah mencapai sudut.',
    takeawayEn:
      'A rook pawn (a/h) with a wrong-colored bishop is always a draw once the defending king reaches the promotion corner.',
  },

  'eg-opposite-bishops-draw': {
    introId:
      'Pada endgame Gajah beda warna, rebut pion gantung d5 lalu bangun blokade petak gelap dengan Gajah dan Raja—Gajah Putih tak pernah bisa mengusirmu.',
    introEn:
      'In opposite-colored bishop endgames, snatch the hanging d5 pawn and build a dark-square blockade—White\'s light-squared Bishop can never touch it.',
    moves: [
      {
        san: 'Bxd5',
        noteId: 'Makan pion d5 yang tidak terjaga di petak gelap terlebih dahulu!',
        noteEn: 'Capture the undefended d5 pawn on a dark square right away!',
      },
      {
        san: 'Kf5',
        noteId: 'Raja Putih maju mencoba mendukung kemajuan pion e5.',
        noteEn: 'White\'s king advances to support the e5 pawn.',
      },
      {
        san: 'Be6+',
        noteId: 'Skak sekaligus memblokade petak gelap e6—Gajah petak terang Putih tak bisa mengusirnya.',
        noteEn: 'Check while blockading the dark e6 square—White\'s light-squared bishop can never chase it away.',
      },
      {
        san: 'Ke4',
        noteId: 'Putih mundur mencoba mencari jalur putar.',
        noteEn: 'White retreats looking for another route.',
      },
      {
        san: 'Ke7',
        noteId: 'Raja Hitam ikut memperkuat blokade petak gelap di depan pion.',
        noteEn: 'Black\'s king reinforces the dark-square blockade ahead of the pawn.',
      },
      {
        san: 'Kd4',
        noteId: 'Putih mencoba menyelinap ke sayap menteri.',
        noteEn: 'White tries walking toward the queenside.',
      },
      {
        san: 'Kd7',
        noteId: 'Tetap jaga blokade petak gelap di depan pion e5—benteng seri mutlak!',
        noteEn: 'Maintain the dark-square blockade in front of the e5 pawn—an airtight fortress draw!',
      },
    ],
    takeawayId:
      'Untuk menahan seri di endgame Gajah beda warna, tempatkan Raja dan Gajahmu pada petak warna Gajahmu sendiri di depan pion lawan.',
    takeawayEn:
      'To draw opposite-colored bishop endgames, place your king and bishop on your bishop\'s color squares right in front of the enemy pawns.',
  },

  'eg-same-bishops-win': {
    introId:
      'Dengan Gajah warna sama, Putih bisa menerobos blokade lawan. Aktifkan Raja ke d6 dan pakai langkah tunggu Gajah untuk menciptakan Zugzwang.',
    introEn:
      'With same-colored Bishops, you can break the blockade. March your King to d6 and use a Bishop waiting move to put Black in Zugzwang.',
    moves: [
      {
        san: 'Kd4',
        noteId: 'Bawa Raja ke sayap menteri menuju c5 dan d6 untuk memutar blokade Hitam.',
        noteEn: 'Route your king queenside toward c5 and d6 to outflank Black\'s blockade.',
      },
      {
        san: 'Kg6',
        noteId: 'Hitam mencoba serangan balik terhadap pion e5.',
        noteEn: 'Black tries counterattacking the e5 pawn.',
      },
      {
        san: 'Kc5',
        noteId: 'Terus maju menuju petak kunci d6.',
        noteEn: 'Keep marching straight for the key d6 square.',
      },
      {
        san: 'Kf5',
        noteId: 'Hitam menyerang Gajah f4 dan menekan e5.',
        noteEn: 'Black attacks the f4 bishop and eyes e5.',
      },
      {
        san: 'Bg3',
        noteId: 'Tarik Gajah mundur sambil tetap melindungi pion e5 dengan kokoh.',
        noteEn: 'Retreat the bishop while keeping the e5 pawn firmly defended.',
      },
      {
        san: 'Bf7',
        noteId: 'Gajah Hitam bersiaga menjaga petak e6.',
        noteEn: 'Black\'s bishop steps back to watch e6.',
      },
      {
        san: 'Kd6',
        noteId: 'Raja Putih menerobos masuk ke petak kunci d6 di depan pion!',
        noteEn: 'White\'s king invades the key d6 square ahead of the pawn!',
      },
      {
        san: 'Be6',
        noteId: 'Hitam kembali memblokade e6.',
        noteEn: 'Black restores the e6 blockade.',
      },
      {
        san: 'Bh2',
        noteId: 'Langkah tunggu murni! Tetap menjaga e5 sambil membuat Hitam kena Zugzwang—setiap langkah Hitam runtuh.',
        noteEn: 'Pure waiting move! Still guards e5 while putting Black in Zugzwang—every Black reply collapses.',
      },
    ],
    takeawayId:
      'Di endgame Gajah warna sama, kombinasi invasi Raja ke depan pion dan langkah tunggu Gajah memaksa blokade lawan runtuh lewat Zugzwang.',
    takeawayEn:
      'In same-colored bishop endgames, combining king invasion ahead of the pawn with a bishop waiting move shatters the blockade via Zugzwang.',
  },

  'eg-bishop-vs-knight': {
    introId:
      'Di papan terbuka dengan pion di dua sayap, Gajah jauh lebih unggul dari Kuda. Sikat pion a7 untuk menciptakan pion bebas luar sambil mengaktifkan Raja.',
    introEn:
      'On an open board with pawns on both wings, a Bishop outclasses a Knight. Snatch a7 to create an outside passed pawn and activate your King.',
    moves: [
      {
        san: 'Bxa7',
        noteId: 'Makan pion a7 yang tak terjaga untuk langsung menciptakan pion bebas luar!',
        noteEn: 'Snatch the undefended a7 pawn to create an instant outside passed pawn!',
      },
      {
        san: 'Nc6',
        noteId: 'Kuda Hitam mengancam garpu terhadap Gajah a7 dan pion a5.',
        noteEn: 'Black\'s knight forks the a7 bishop and the a5 pawn.',
      },
      {
        san: 'Bb6',
        noteId: 'Selamatkan Gajah sekaligus melindungi pion a5 dengan rapi.',
        noteEn: 'Save the bishop while cleanly defending the a5 pawn.',
      },
      {
        san: 'Ke6',
        noteId: 'Raja Hitam bergegas menuju sayap menteri.',
        noteEn: 'Black\'s king hurries over to the queenside.',
      },
      {
        san: 'a6',
        noteId: 'Dorong pion bebas untuk mengikat Raja dan Kuda Hitam di sisi papan.',
        noteEn: 'Push the passed pawn to tie Black\'s king and knight down on the wing.',
      },
      {
        san: 'Kd7',
        noteId: 'Hitam terpaksa membawa Raja mendekat untuk menahan pion a.',
        noteEn: 'Black must bring the king over to stop the a-pawn.',
      },
      {
        san: 'Kf1',
        noteId: 'Jangan buru-buru a7?? (Nxa7)—selagi perwira Hitam sibuk di sayap menteri, aktifkan Raja Putih!',
        noteEn: 'Avoid a7?? (Nxa7)—while Black\'s pieces are tied down queenside, activate White\'s king!',
      },
      {
        san: 'Kc8',
        noteId: 'Hitam mencoba memblokade jalur promosi di sudut.',
        noteEn: 'Black tries to set up a blockade near the corner.',
      },
      {
        san: 'Ke2',
        noteId: 'Raja Putih masuk ke pusat; Gajah jarak jauh akan mendominasi kedua sayap sekaligus.',
        noteEn: 'White\'s king marches to the center; the long-range bishop will dominate both wings at once.',
      },
    ],
    takeawayId:
      'Gajah berjaya di posisi terbuka dua sayap: ikat Kuda yang lamban dengan pion bebas luar, lalu menangkan pertempuran dengan Raja aktif.',
    takeawayEn:
      'Bishops shine in open two-wing endgames: tie the short-range knight down with an outside passer, then win with an active king.',
  },

  'eg-rook-active-king': {
    introId:
      'Dengan Raja Putih yang aktif di samping pion, dorong pion dengan skak lalu rebut lajur terbuka dengan Benteng untuk menembus baris ke-7.',
    introEn:
      'With your King active beside the pawn, advance with check and seize the open file to invade the 7th rank.',
    moves: [
      {
        san: 'e6+',
        noteId: 'Dorong dengan skak! Hitam tak bisa 1...Kf8?? karena garpu e7+.',
        noteEn: 'Push with check! Black cannot play 1...Kf8?? because of the e7+ fork.',
      },
      {
        san: 'Ke7',
        noteId: 'Hitam terpaksa memblokade di e7.',
        noteEn: 'Black is forced to blockade on e7.',
      },
      {
        san: 'Rg1',
        noteId: 'Pindah ke lajur g terbuka untuk mengancam invasi mematikan Rg7+.',
        noteEn: 'Switch to the open g-file to threaten the crushing Rg7+ invasion.',
      },
      {
        san: 'Rf8+',
        noteId: 'Hitam memberi skak untuk mengusir Raja Putih dari f5.',
        noteEn: 'Black checks to drive White\'s king off f5.',
      },
      {
        san: 'Ke5',
        noteId: 'Raja masuk ke petak sentral e5, menjaga e6 dan tetap mengancam Rg7+.',
        noteEn: 'Centralize the king on e5, supporting e6 while keeping the Rg7+ threat.',
      },
      {
        san: 'Re8',
        noteId: 'Hitam bertahan di baris ke-8 menghadapi invasi.',
        noteEn: 'Black defends the 8th rank against the invasion.',
      },
      {
        san: 'Rg7+',
        noteId: 'Benteng menyerbu baris ke-7 dengan skak, mengusir Raja Hitam ke tepi!',
        noteEn: 'The rook invades the 7th rank with check, forcing Black\'s king to the side!',
      },
      {
        san: 'Kf8',
        noteId: 'Hitam terpaksa mundur ke f8.',
        noteEn: 'Black is forced back to f8.',
      },
      {
        san: 'Kf6',
        noteId: 'Raja Putih merangsek maju dengan ancaman Rf7+ dan Rh7—transisi mulus menuju kemenangan Lucena!',
        noteEn: 'White\'s king marches in with Rf7+ and Rh7 threats—a smooth transition into a winning Lucena setup!',
      },
    ],
    takeawayId:
      'Aktivitas Raja dan Benteng di baris ke-7 adalah resep utama mengubah keunggulan pion endgame Benteng menjadi posisi Lucena.',
    takeawayEn:
      'King activity plus a 7th-rank rook invasion is the blueprint for converting a rook-endgame extra pawn into a Lucena win.',
  },

  'eg-vancura-draw': {
    introId:
      'Pertahanan Vancura melawan pion tepi a7: angkat Benteng ke baris ke-6 (Rf6!) untuk mengontrol sisi samping dan memberi skak menyamping begitu Raja Putih menjauh.',
    introEn:
      'Vancura Defense against the a7 rook pawn: lift your Rook to the 6th rank (Rf6!) and deliver side checks the moment White\'s King leaves shelter.',
    moves: [
      {
        san: 'Rf6',
        noteId: 'Langkah kunci Vancura! Mengawasi baris ke-6 dan mencegah Rh8 karena ancaman Rf5+ diikuti Ra5.',
        noteEn: 'The key Vancura move! Controls the 6th rank and stops Rh8 ideas via Rf5+ followed by Ra5.',
      },
      {
        san: 'Kc5',
        noteId: 'Raja Putih melangkah mendekat untuk mencoba mengusir Benteng Hitam.',
        noteEn: 'White\'s king heads over to try to chase Black\'s rook away.',
      },
      {
        san: 'Kg7',
        noteId: 'Amankan Raja Hitam di g7 agar bebas dari skak atau tusukan sate di baris ke-7/8.',
        noteEn: 'Tuck Black\'s king safely on g7, avoiding checks and skewers on the 7th/8th ranks.',
      },
      {
        san: 'Kd5',
        noteId: 'Putih terus merangsek menuju Benteng f6.',
        noteEn: 'White presses closer to attack the f6 rook.',
      },
      {
        san: 'Rf5+',
        noteId: 'Begitu Raja Putih keluar dari perlindungan, langsung hujani dengan skak menyamping!',
        noteEn: 'As soon as White\'s king leaves shelter, start checking from the side!',
      },
      {
        san: 'Ke6',
        noteId: 'Putih menyerang Benteng f5.',
        noteEn: 'White attacks the f5 rook directly.',
      },
      {
        san: 'Rf6+',
        noteId: 'Skak lagi dari samping! Raja Putih tak pernah bisa kabur tanpa menyerahkan pion a7 ke Ra6.',
        noteEn: 'Check from the side again! White\'s king can never escape without surrendering a7 to Ra6.',
      },
    ],
    takeawayId:
      'Pada Pertahanan Vancura, Benteng di baris ke-6 (f6) + Raja di g7 menjaga seri lewat skak menyamping dan tekanan terus-menerus pada pion tepi.',
    takeawayEn:
      'In the Vancura Defense, a rook on f6 plus a king on g7 holds the draw through side checks and constant lateral pressure on the rook pawn.',
  },

  'eg-rook-5th-rank-cutoff': {
    introId:
      'Selalu periksa ancaman lawan di lajur terbuka! Benteng Hitam di c1 tak terjaga di lajur yang sama—sikat langsung, lalu terapkan pemotongan baris ke-5.',
    introEn:
      'Always spot hanging pieces on open files! Black\'s Rook on c1 is undefended on the c-file—capture it first, then apply the 5th-rank cutoff.',
    moves: [
      {
        san: 'Rxc1',
        noteId: 'Jangan dorong d5?? (Rxc5)! Sikat langsung Benteng Hitam yang tergantung di c1.',
        noteEn: 'Do not push d5?? (Rxc5)! Capture Black\'s undefended rook on c1 right away.',
      },
      {
        san: 'Ke6',
        noteId: 'Raja Hitam mencoba menghalangi jalan pion d4.',
        noteEn: 'Black\'s king tries to blockade the d4 pawn.',
      },
      {
        san: 'Rc5',
        noteId: 'Kembali potong baris ke-5 agar Raja Hitam terkunci dan tak bisa merapat ke pion.',
        noteEn: 'Re-establish the 5th-rank cutoff to lock Black\'s king out.',
      },
      {
        san: 'Kd6',
        noteId: 'Hitam mencoba bertahan di depan pion d.',
        noteEn: 'Black tries to stay in front of the d-pawn.',
      },
      {
        san: 'Kc4',
        noteId: 'Aktifkan Raja Putih mendukung pion—unggul Benteng penuh membuat konversi sangat mudah.',
        noteEn: 'Bring White\'s king up to escort the pawn—a full rook up makes conversion effortless.',
      },
    ],
    takeawayId:
      'Cek keamanan Benteng sendiri sebelum mendorong pion; setelah unggul materi, gunakan pemotongan baris ke-5 untuk mengunci Raja lawan.',
    takeawayEn:
      'Always check your rook\'s safety before pushing pawns; once ahead, use a rank cutoff to shut the enemy king out.',
  },

  'eg-connected-passers-rook': {
    introId:
      'Cek baris pertama terlebih dahulu: Benteng Hitam di a1 tergantung! Amankan keunggulan Benteng, lalu dorong dua pion bebas terhubung ke promosi.',
    introEn:
      'Check the 1st rank first: Black\'s Rook on a1 is hanging! Win the free Rook, then roll your two connected passed pawns down the board.',
    moves: [
      {
        san: 'Rxa1',
        noteId: 'Jangan lengah oleh dorongan pion—Benteng Hitam di a1 tak terjaga, sikat langsung!',
        noteEn: 'Never miss a free piece—Black\'s rook on a1 is undefended, capture it immediately!',
      },
      {
        san: 'Kf7',
        noteId: 'Raja Hitam berusaha mengejar kedua pion bebas.',
        noteEn: 'Black\'s king tries to slow down the connected passers.',
      },
      {
        san: 'd6',
        noteId: 'Dorong dua pion bebas terhubung—mereka saling melindungi dalam perjalanan menuju promosi.',
        noteEn: 'Advance the connected passed pawns—they shield each other on the march to promotion.',
      },
      {
        san: 'Ke6',
        noteId: 'Hitam mencoba memblokade pion di petak gelap.',
        noteEn: 'Black tries to blockade on the dark squares.',
      },
      {
        san: 'Ke4',
        noteId: 'Sentralisasi Raja untuk menjaga e5—kini d7 dan promosi tak terbendung.',
        noteEn: 'Centralize the king to defend e5—now d7 and promotion are unstoppable.',
      },
    ],
    takeawayId:
      'Selalu waspadai perwira tergantung sebelum menjalankan rencana; dua pion bebas terhubung yang didukung Raja aktif cepat mengakhiri permainan.',
    takeawayEn:
      'Spot hanging pieces before executing your plan; two connected passed pawns backed by an active king end the game swiftly.',
  },

  'eg-queen-vs-rook-pawn-draw': {
    introId:
      'Menteri Putih lupa mengawasi petak promosi a1—segera promosikan pion menjadi Menteri untuk menyamakan materi dan menahan seri (dan bila disak, sudut a1 selalu menyimpan jebakan stalemate!).',
    introEn:
      'White\'s Queen failed to cover the a1 queening square—promote immediately to equalize material and hold the draw (and if checked first, tucking into a1 holds via stalemate!).',
    moves: [
      {
        san: 'a1=Q',
        noteId: 'Promosi langsung! Menteri Putih di e4 tidak mengontrol a1 sehingga Hitam mendapat Menteri penuh.',
        noteEn: 'Promote immediately! White\'s queen on e4 does not cover a1, giving Black a full Queen.',
      },
      {
        san: 'Qb4+',
        noteId: 'Putih mencoba mengganggu Raja Hitam dengan skak.',
        noteEn: 'White tries harassing Black\'s king with checks.',
      },
      {
        san: 'Kc2',
        noteId: 'Langkah tenang menjauhi potensi tusukan sate pada Menteri a1.',
        noteEn: 'Step out calmly while avoiding any skewer tricks against the a1 queen.',
      },
      {
        san: 'Qe4+',
        noteId: 'Putih kembali memberi skak di diagonal.',
        noteEn: 'White checks again along the diagonal.',
      },
      {
        san: 'Kd2',
        noteId: 'Raja Hitam aman—dengan Menteri seimbang tanpa pion tersisa, hasil seri terjamin penuh.',
        noteEn: 'Black\'s king is safe—with equal Queens and no pawns left, the draw is completely secure.',
      },
    ],
    takeawayId:
      'Pion tepi (a/h) di baris ke-7 sangat kuat melawan Menteri: jika dibiarkan langsung promosi, dan bila diblokir, ancaman stalemate di sudut a1 tetap menahan seri.',
    takeawayEn:
      'A 7th-rank rook pawn (a/h) is a great savior against a Queen: promote if allowed, or use the a1 corner stalemate trick when checked.',
  },

  'eg-bishop-knight-mate': {
    introId:
      'Gajah g4 adalah Gajah petak terang, jadi sudut skakmat yang benar adalah a8 (bukan h8!). Gunakan manuver W-Kuda untuk menggiring Raja Hitam keluar dari h8 menuju a8.',
    introEn:
      'Your g4 Bishop is light-squared, so the winning corner is a8 (not h8!). Use the classic Knight W-maneuver to herd Black\'s King from h8 toward a8.',
    moves: [
      {
        san: 'Bf5',
        noteId: 'Langkah reposisi Gajah yang memaksa Raja Hitam keluar dari sudut aman h8.',
        noteEn: 'A precise bishop move that forces Black\'s king out of the safe h8 corner.',
      },
      {
        san: 'Kg8',
        noteId: 'Satu-satunya langkah legal Hitam mulai keluar dari sudut.',
        noteEn: 'Black\'s only legal move steps out of the corner.',
      },
      {
        san: 'Ne5',
        noteId: 'Kuda memulai manuver W klasik (f3-e5-d7) untuk menutup pelarian Raja Hitam.',
        noteEn: 'The knight begins the classic W-maneuver (f3-e5-d7) to seal off Black\'s escape.',
      },
      {
        san: 'Kf8',
        noteId: 'Hitam mencoba kabur menuju pusat papan.',
        noteEn: 'Black tries to run toward the center.',
      },
      {
        san: 'Nd7+',
        noteId: 'Skak Kuda di d7 memotong petak f8 dan mendorong Raja ke arah sudut terang a8!',
        noteEn: 'Knight check on d7 cuts off f8 and drives the king toward the winning light corner a8!',
      },
      {
        san: 'Ke8',
        noteId: 'Hitam terpaksa melangkah ke e8 di baris belakang.',
        noteEn: 'Black is forced along the back rank to e8.',
      },
      {
        san: 'Ke6',
        noteId: 'Raja Putih langsung mengunci petak d7, e7, dan f7 agar Hitam tidak kabur ke tengah.',
        noteEn: 'White\'s king seals off d7, e7, and f7 so Black cannot escape to the center.',
      },
      {
        san: 'Kd8',
        noteId: 'Hitam makin dekat ke sudut maut a8.',
        noteEn: 'Black is herded closer to the fatal a8 corner.',
      },
      {
        san: 'Kd6',
        noteId: 'Raja Putih mengawal Kuda d7 dan mengunci baris ke-7—manuver W berlanjut hingga skakmat di a8!',
        noteEn: 'White\'s king defends d7 and locks the 7th rank—the W-maneuver continues straight to checkmate on a8!',
      },
    ],
    takeawayId:
      'Skakmat Gajah + Kuda selalu dilakukan di sudut yang sewarna dengan Gajah; pakai jalur W-Kuda dan Raja aktif untuk menggiring lawan keluar dari sudut salah.',
    takeawayEn:
      'Bishop + Knight mate only works in a corner matching your Bishop\'s color; pair the Knight W-maneuver with your King to herd the enemy king there.',
  },
};
