export interface GuidedMiddlegameLesson {
  /** Concise tactical/positional pattern intro shown in Learn mode before move 1 */
  introId: string;
  introEn: string;
  /** One short coaching note per ply in challenge.solutionSans (exact same length as solutionSans!) */
  moveNotesId: string[];
  moveNotesEn: string[];
}

export const MIDDLEGAME_LESSONS: Record<string, GuidedMiddlegameLesson> = {
  // =========================================================================
  // MODUL 1: TAKTIK & KOMBINASI (6 POSISI)
  // =========================================================================
  'mg-knight-fork': {
    introId:
      'Kuda di d5 mengincar petak e7 yang tepat berada di antara Raja g8 dan Menteri c6. Temukan garpu keluarga (royal fork) untuk memenangkan Menteri.',
    introEn:
      'The Knight on d5 eyes e7, sitting right between Black’s King on g8 and Queen on c6. Spot the royal fork to win the Queen.',
    moveNotesId: [
      'Ne7+! Kuda melompat dengan skak ke Raja g8 sekaligus menyerang Menteri c6 — garpu klasik yang tidak bisa dihentikan.',
      'Hitam wajib menyelamatkan Raja dari skak dengan Kh8, meninggalkan Menterinya di c6 tanpa perlindungan.',
      'Nxc6! Putih langsung menyambar Menteri Hitam dan unggul materi mutlak.',
    ],
    moveNotesEn: [
      'Ne7+! The Knight leaps in with check to the g8 King while attacking the c6 Queen — an unstoppable royal fork.',
      'Black must get out of check with Kh8, leaving the c6 Queen stranded.',
      'Nxc6! White cleanly captures Black’s Queen for a decisive material advantage.',
    ],
  },

  'mg-back-rank': {
    introId:
      'Raja Hitam di g8 terjebak di belakang pion f7–g7–h7 tanpa ruang napas. Alihkan Menteri Hitam dari tugas menjaga baris ke-8.',
    introEn:
      'Black’s King on g8 is boxed in behind its f7–g7–h7 pawns with no escape square. Deflect Black’s Queen from guarding the 8th rank.',
    moveNotesId: [
      'Qxd8+! Putih mengorbankan Menteri untuk menyingkirkan Benteng d8 dan memaksa Menteri Hitam meninggalkan penjagaan baris belakang.',
      'Karena Raja g8 tak punya petak kabur, Hitam terpaksa memakan balik dengan Qxd8.',
      'Rxd8#! Benteng d1 menyapu masuk ke baris ke-8 untuk skakmat bersih — pion Hitam sendiri menutup semua jalan keluar.',
    ],
    moveNotesEn: [
      'Qxd8+! White sacrifices the Queen to remove the d8 Rook and pull Black’s Queen into a fatal recapture.',
      'With no escape square for the g8 King, Black is forced to recapture with Qxd8.',
      'Rxd8#! The d1 Rook invades the 8th rank for checkmate, with Black’s own pawns blocking every exit.',
    ],
  },

  'mg-pin-pressure': {
    introId:
      'Kuda f6 Hitam terikat (pin) oleh Gajah g5 terhadap Menteri d8. Terapkan prinsip emas: tambahkan penyerang pada bidak yang sedang terikat.',
    introEn:
      'Black’s f6 Knight is pinned to the d8 Queen by the g5 Bishop. Apply the golden rule: pile more attackers onto the pinned piece.',
    moveNotesId: [
      'Nd5! Menambah tekanan kedua ke Kuda f6 yang lumpuh karena tidak bisa bergerak tanpa menjatuhkan Menteri d8.',
      'Hitam mencoba mengusir Gajah pemaku dengan ...h6 demi melepaskan ikatan pin.',
      'Nxf6+! Putih mengabaikan ancaman pada Gajah dan memakan di f6 dengan skak, memaksa ...gxf6 yang menghancurkan perisai Raja (atau ...Qxf6 yang kehilangan Menteri karena Bxf6).',
    ],
    moveNotesEn: [
      'Nd5! Adds a second attacker to the pinned f6 Knight, which cannot move without hanging the d8 Queen.',
      'Black plays ...h6 to challenge the pinning Bishop and try to break free.',
      'Nxf6+! White ignores the threat to the Bishop and captures with check, forcing ...gxf6 to shatter the King’s pawn shield (or ...Qxf6 losing the Queen to Bxf6).',
    ],
  },

  'mg-skewer-rank': {
    introId:
      'Baris ke-8 terbuka lebar dengan Raja e8 dan Benteng h8 berdiri sejajar. Manfaatkan tusuk sate (skewer) untuk memenangkan Benteng gratis.',
    introEn:
      'The 8th rank is wide open with Black’s King on e8 and Rook on h8 lined up. Use a rank skewer to win the Rook.',
    moveNotesId: [
      'Ra8+! Benteng menyerbu baris ke-8 dengan skak, menusuk Raja e8 sekaligus membidik Benteng h8 di belakangnya.',
      'Raja Hitam wajib menyingkir dari skak ke d7, membuka jalur langsung menuju Benteng h8.',
      'Rxh8! Putih memanen Benteng Hitam secara cuma-cuma dan mengunci kemenangan.',
    ],
    moveNotesEn: [
      'Ra8+! The Rook invades the 8th rank with check, skewering the e8 King to the undefended h8 Rook behind it.',
      'Black’s King must step out of check to d7, exposing the Rook on h8.',
      'Rxh8! White picks up a full Rook for free.',
    ],
  },

  'mg-discovered-attack': {
    introId:
      'Benteng e1 sudah mengincar Menteri e7 di lajur e, hanya terhalang Gajah e4. Pindahkan Gajah dengan tempo skak untuk membuka serangan.',
    introEn:
      'White’s e1 Rook already X-rays Black’s e7 Queen, masked only by the e4 Bishop. Move the Bishop with check to unleash a discovered attack.',
    moveNotesId: [
      'Bxh7+! Gajah menyingkir sambil memberi skak ke Raja g8, membuka serangan langsung Benteng e1 ke Menteri e7.',
      'Hitam wajib menjawab skak dengan Kxh7 dan tidak punya tempo untuk menyelamatkan Menterinya.',
      'Rxe7! Benteng e1 langsung menangkap Menteri Hitam yang terbuka tanpa penjagaan.',
    ],
    moveNotesEn: [
      'Bxh7+! The Bishop clears the e-file with check, unleashing a discovered attack from the e1 Rook onto Black’s e7 Queen.',
      'Forced to deal with the check, Black captures Kxh7 with no time to save the Queen.',
      'Rxe7! The e1 Rook sweeps up the exposed Queen for decisive material.',
    ],
  },

  'mg-greek-gift': {
    introId:
      'Pion e5 mengusir penjaga f6 sehingga petak h7 rapuh. Bongkar benteng Raja Hitam dengan pengorbanan klasik Greek Gift (Bxh7+).',
    introEn:
      'White’s e5 pawn keeps Black’s pieces away from f6, leaving h7 vulnerable. Tear open Black’s King shelter with the classic Greek Gift sacrifice.',
    moveNotesId: [
      'Bxh7+! Pengorbanan Gajah klasik untuk menghancurkan perisai pion Raja Hitam dan menyeretnya keluar.',
      'Hitam menerima pengorbanan dengan Kxh7; menolak dengan ...Kh8 tetap memberi Putih serangan mematikan.',
      'Ng5+! Kuda masuk dengan skak, mendesak Raja Hitam mundur sekaligus membuka jalan bagi Menteri menuju h5.',
      'Raja Hitam mundur ke g8 agar tidak langsung terkena skakmat di petak terbuka g6 atau h6.',
      'Qh5! Menteri bergabung mengancam Qh7# — Hitam terpaksa menyerahkan materi besar hanya untuk menunda skakmat.',
    ],
    moveNotesEn: [
      'Bxh7+! The classic Greek Gift sacrifice strips away Black’s kingside shelter and drags the King out.',
      'Black accepts with Kxh7; declining via ...Kh8 still runs straight into a crushing attack.',
      'Ng5+! The Knight jumps in with check, driving the King back and clearing the diagonal for the Queen.',
      'Black retreats to g8 to stay out of immediate mating nets on g6 or h6.',
      'Qh5! The Queen storms in threatening Qh7#, forcing Black to give up heavy material just to survive.',
    ],
  },

  // =========================================================================
  // MODUL 2: RENCANA POSISIONAL & STRUKTUR PION (6 POSISI)
  // =========================================================================
  'mg-outpost-d5': {
    introId:
      'Struktur pion d6–e5 Hitam menyisakan lubang permanen di d5 tanpa pion penjaga. Tanamkan Kuda di petak pos terdepan (outpost) itu.',
    introEn:
      'Black’s d6–e5 pawn structure leaves a permanent hole on d5 that no pawn can guard. Plant a Knight on this dominant central outpost.',
    moveNotesId: [
      'Nd5! Kuda menduduki outpost permanen di d5 yang mustahil diusir pion Hitam, mendominasi pusat dan menekan e7 serta b6.',
    ],
    moveNotesEn: [
      'Nd5! Plants the Knight on a permanent central outpost no Black pawn can ever challenge, dominating the board and pressuring e7 and b6.',
    ],
  },

  'mg-open-file': {
    introId:
      'Lajur c adalah satu-satunya lajur terbuka penuh di papan. Rebut kendalinya lebih dulu agar Bentengmu mendikte arah permainan.',
    introEn:
      'The c-file is the only fully open file on the board. Seize it first so your Rook dictates the middlegame.',
    moveNotesId: [
      'Rc1! Menguasai lajur terbuka c lebih dulu, menekan Kuda c6 secara tidak langsung, dan membuka jalur invasi ke c5 serta c7.',
    ],
    moveNotesEn: [
      'Rc1! Claims the open c-file first, X-raying the c6 Knight and preparing future infiltration onto c5 or c7.',
    ],
  },

  'mg-minority-attack': {
    introId:
      'Dalam struktur Carlsbad, dorong minoritas pion sayap menteri (a & b) menghantam 3 pion Hitam untuk menciptakan kelemahan permanen di c6 atau d5.',
    introEn:
      'In the Carlsbad structure, push your queenside pawn minority (a & b) into Black’s three pawns to create a lasting weakness on c6 or d5.',
    moveNotesId: [
      'Rb1! Menyiapkan dorongan b4–b5 dengan menopang pion b dari belakang.',
      'Hitam membalas ...a6 untuk menahan ekspansi Putih dan ikut mengontrol petak b5.',
      'b4! Melanjutkan serangan minoritas menuju b5 guna memaksa terbentuknya pion terbelakang c6 atau pion terisolasi d5.',
    ],
    moveNotesEn: [
      'Rb1! Backs up the b-pawn to prepare the classic b4–b5 minority attack.',
      'Black plays ...a6 to brace against b5 and contest the queenside squares.',
      'b4! Presses forward toward b5, aiming to saddle Black with a backward c6 pawn or an isolated d5 pawn.',
    ],
  },

  'mg-iqp-blockade': {
    introId:
      'Putih memiliki pion terisolasi (IQP) di d4 tanpa dukungan pion c atau e. Kunci petak tepat di depannya agar pion itu lumpuh.',
    introEn:
      'White has an isolated queen’s pawn (IQP) on d4 with no neighboring c- or e-pawns. Blockade the square right in front of it.',
    moveNotesId: [
      'Nd5! Memblokade pion d4 dari petak ideal d5 yang tak bisa diserang pion Putih, mencegah dorongan d4–d5 dan menjadikan d4 target abadi.',
    ],
    moveNotesEn: [
      'Nd5! Firmly blockades the isolated d4 pawn from an unassailable square, stopping d4–d5 and turning d4 into a long-term target.',
    ],
  },

  'mg-good-knight-bad-bishop': {
    introId:
      'Gajah petak terang c8 Hitam terkurung oleh pionnya sendiri. Arahkan Kuda menuju petak lemah c5 untuk memaksa konsesi struktural.',
    introEn:
      'Black’s light-squared c8 Bishop is hemmed in by its own pawns. Reroute your Knight toward the weak c5 square to force concessions.',
    moveNotesId: [
      'Na4! Merancang manuver Kuda menuju petak pos c5 yang lemah akibat buruknya Gajah c8 Hitam.',
      'Hitam mendorong ...b6 untuk mencegah Nc5, tetapi langkah ini melemahkan pion c6 secara permanen.',
      'Rc1! Langsung menggempur pion terbelakang c6 melalui lajur semi-terbuka c.',
    ],
    moveNotesEn: [
      'Na4! Reroutes the Knight toward the weak c5 outpost, exploiting Black’s passive light-squared Bishop.',
      'Black pushes ...b6 to keep the Knight out of c5, but weakens the c6 pawn in the process.',
      'Rc1! Immediately targets the newly backward c6 pawn down the half-open c-file.',
    ],
  },

  'mg-seventh-rank': {
    introId:
      'Lajur c terbuka lebar tanpa penjagaan. Tembus langsung ke baris ke-7 untuk melumpuhkan koordinasi bidak dan pion Hitam.',
    introEn:
      'The c-file is wide open and uncontested. Penetrate straight to the 7th rank to paralyze Black’s pieces and pawns.',
    moveNotesId: [
      'Rc7! Benteng menyerbu baris ke-7 sambil menyerang pion b7 dan Gajah e7 sekaligus, memaksa Hitam bertahan pasif.',
    ],
    moveNotesEn: [
      'Rc7! Invades the 7th rank, attacking both the b7 pawn and the e7 Bishop at once while tying down Black’s forces.',
    ],
  },

  // =========================================================================
  // MODUL 3: SERANGAN KE RAJA & TRANSISI KE ENDGAME (6 POSISI)
  // =========================================================================
  'mg-opposite-castling': {
    introId:
      'Kedua Raja rokade di sisi berlawanan, sehingga kecepatan serangan menjadi kunci. Gunakan pion g6 Hitam sebagai kait (hook) untuk membuka lajur h.',
    introEn:
      'With opposite-side castling, attack speed is everything. Use Black’s g6 pawn as a hook to pry open the h-file.',
    moveNotesId: [
      'h4! Memulai badai pion Yugoslav Attack: h4–h5 akan membuka lajur h secara paksa bagi Benteng h1 menuju Raja g8.',
    ],
    moveNotesEn: [
      'h4! Launches the Yugoslav Attack pawn storm: h4–h5 will rip open the h-file for the h1 Rook against Black’s g8 King.',
    ],
  },

  'mg-fianchetto-destroy': {
    introId:
      'Gajah g7 adalah pelindung utama petak gelap di sekitar Raja Hitam. Paksa pertukarannya agar pertahanan Raja menjadi keropos.',
    introEn:
      'The fianchettoed g7 Bishop is the backbone of Black’s dark-square defense. Force its trade to leave the King exposed.',
    moveNotesId: [
      'Bh6! Menawarkan pertukaran Gajah penjaga g7; begitu Gajah itu hilang, petak gelap h6, g7, dan f6 jatuh ke tangan Putih.',
    ],
    moveNotesEn: [
      'Bh6! Challenges the key g7 defender; once it is traded off, the dark squares around Black’s King become fatally weak.',
    ],
  },

  'mg-double-check-mate': {
    introId:
      'Raja Hitam masih tertahan di e8 dan Benteng d1 menatap lajur d. Paksa Raja ke d8 lalu eksekusi skak ganda yang tak bisa ditutup.',
    introEn:
      'Black’s King is still stuck on e8 with White’s d1 Rook poised on the d-file. Lure the King to d8 and unleash an unstoppable double check.',
    moveNotesId: [
      'Qd8+! Pengorbanan Menteri ala Réti untuk menyeret Raja Hitam ke petak d8 yang segaris dengan Benteng d1.',
      'Raja Hitam tidak punya pilihan lain selain memakan Menteri dengan Kxd8.',
      'Bg5+! Skak ganda dari Gajah g5 dan Benteng d1 — skak ganda tidak bisa ditutup atau dimakan sehingga Raja wajib bergerak.',
      'Satu-satunya petak legal bagi Raja Hitam adalah kembali ke e8.',
      'Rd8#! Benteng turun ke d8 dengan perlindungan Gajah g5 untuk skakmat yang rapi.',
    ],
    moveNotesEn: [
      'Qd8+! A Réti-style Queen sacrifice that drags Black’s King onto d8, directly in line with the d1 Rook.',
      'Black’s King has no legal escape and is forced to capture Kxd8.',
      'Bg5+! Double check from both the g5 Bishop and d1 Rook — a double check can never be blocked, so the King must move.',
      'Black’s only legal square is retreating back to e8.',
      'Rd8#! The Rook delivers checkmate on d8, protected by the g5 Bishop.',
    ],
  },

  'mg-smothered-mate': {
    introId:
      'Menteri b3 dan Kuda f7 membentuk pola klasik Philidor’s Legacy. Gunakan skak ganda lalu pengorbanan Menteri untuk mencekik Raja Hitam di sudut.',
    introEn:
      'The b3 Queen and f7 Knight set up Philidor’s Legacy. Use a double check and a Queen sacrifice to smother Black’s King in the corner.',
    moveNotesId: [
      'Nh6+! Skak ganda dari Kuda dan Menteri b3 di diagonal a2–g8, memaksa Raja Hitam bergeser.',
      'Hitam mundur ke sudut dengan Kh8 (karena ...Kf8 langsung kena Qf7#).',
      'Qg8+! Pengorbanan Menteri brilian — Raja tidak boleh memakan karena dijaga Kuda h6, sehingga Benteng terpaksa menutup ruang Rajanya sendiri.',
      'Hitam terpaksa memakan dengan Rxg8, menutup petak pelarian terakhir milik Rajanya.',
      'Nf7#! Skakmat tercekik (smothered mate) — Kuda menghukum Raja yang terkunci rapat oleh Benteng dan pionnya sendiri.',
    ],
    moveNotesEn: [
      'Nh6+! Double check from the Knight and b3 Queen along the a2–g8 diagonal, forcing the Black King to move.',
      'Black retreats into the corner with Kh8 (since ...Kf8 allows instant Qf7#).',
      'Qg8+! The signature Queen sacrifice — the King cannot capture due to the h6 Knight, forcing Black’s Rook to seal its own King in.',
      'Black is forced to play Rxg8, blocking the King’s final escape square.',
      'Nf7#! Smothered checkmate — the Knight lands the final blow while Black’s own Rook and pawns trap the King.',
    ],
  },

  'mg-active-counterplay': {
    introId:
      'Putih telah membangun pusat pion ideal d4–e4. Jangan menunggu pasif — segera hantam pusat lawan sebelum ia mengonsolidasi keunggulan ruang.',
    introEn:
      'White has built an ideal d4–e4 pawn center. Do not sit passively — strike the center immediately before White consolidates.',
    moveNotesId: [
      'd5! Dorongan pembebas klasik yang langsung menantang pusat d4–e4 Putih, membuka jalur aktif bagi seluruh perwira Hitam.',
    ],
    moveNotesEn: [
      'd5! The classic freeing break that directly challenges White’s d4–e4 center and opens active lines for Black’s pieces.',
    ],
  },

  'mg-transition-endgame': {
    introId:
      'Putih memiliki pion bebas d5 yang sangat berbahaya. Sederhanakan posisi dengan menukar Menteri agar pion bebas langsung melaju menuju promosi.',
    introEn:
      'White owns a dangerous passed d5 pawn. Simplify by trading Queens so the passed pawn can sprint toward promotion.',
    moveNotesId: [
      'Qxc5! Menukar Menteri untuk mematikan serangan balik Hitam dan masuk ke endgame pion yang menang telak.',
      'Hitam wajib memakan balik dengan bxc5, menyisakan struktur pion sayap menteri yang terpecah dan jauh dari lajur d.',
      'd6! Pion bebas langsung melaju ke baris ke-6 sementara Raja Hitam di g8 terlalu jauh untuk mengejarnya dengan aman.',
    ],
    moveNotesEn: [
      'Qxc5! Trades Queens to extinguish Black’s counterplay and transition into a winning pawn endgame.',
      'Black is forced to recapture with bxc5, leaving split queenside pawns unable to hold back the d-file.',
      'd6! Immediately pushes the passed pawn forward while Black’s g8 King is too far away to contain it cleanly.',
    ],
  },

  // =========================================================================
  // EKSPANSI MODUL 1: TAKTIK & KOMBINASI LANJUTAN (+8 POSISI)
  // =========================================================================
  'mg-pawn-fork': {
    introId:
      'Raja Hitam masih di pusat e8 sementara perwira Putih sudah siap tempur. Buka pusat dengan tempo untuk mengacaukan koordinasi Hitam.',
    introEn:
      'Black’s King is still uncastled on e8 while White is ready to strike. Break open the center with tempo to disrupt Black’s pieces.',
    moveNotesId: [
      'd4! Menghantam pusat sekaligus menyerang Gajah c5 dan pion e5, memaksa pembukaan jalur.',
      'Hitam memakan dengan exd4 demi mempertahankan kendali pusat.',
      'e5! Pion melaju dengan tempo mengusir Kuda f6 dan merebut ruang pusat secara dominan.',
    ],
    moveNotesEn: [
      'd4! Strikes the center while attacking both the c5 Bishop and e5 pawn, forcing open central lines.',
      'Black captures exd4 to avoid ceding the center without a fight.',
      'e5! Pushes forward with tempo against the f6 Knight, seizing central space and cramping Black.',
    ],
  },

  'mg-arabian-mate': {
    introId:
      'Kuda f6 sudah memotong petak pelarian g8 dan h7 milik Raja h8. Singkirkan Benteng penjaga e8 untuk menuntaskan pola Arabian Mate.',
    introEn:
      'The f6 Knight already seals off g8 and h7 from Black’s h8 King. Clear away the defending e8 Rook to finish with an Arabian Mate.',
    moveNotesId: [
      'Qxe8+! Pengorbanan Menteri untuk menyingkirkan Benteng e8 dan menarik Benteng c8 keluar dari posnya.',
      'Raja h8 tidak punya jalan kabur karena Kuda f6, sehingga Benteng c8 wajib memakan balik Rxe8.',
      'Rxe8#! Benteng e1 masuk dengan dukungan Kuda f6 yang menjaga e8 sekaligus memotong h7 — skakmat Arab yang bersih.',
    ],
    moveNotesEn: [
      'Qxe8+! Sacrifices the Queen to eliminate the e8 Rook and deflect the c8 Rook into a mating net.',
      'With the h8 King boxed in by the f6 Knight, Black’s c8 Rook is forced to recapture Rxe8.',
      'Rxe8#! The e1 Rook recaptures for checkmate, supported by the f6 Knight guarding e8 and cutting off h7.',
    ],
  },

  'mg-overloaded-queen': {
    introId:
      'Benteng d8 Hitam menanggung beban ganda: menjaga Menteri d4 sekaligus mengawal baris belakang ke-8. Eksploitasi beban ganda itu sekarang.',
    introEn:
      'Black’s d8 Rook is overloaded: it must defend both the d4 Queen and the vulnerable 8th rank. Exploit that double duty now.',
    moveNotesId: [
      'Qxd4! Langsung memakan Menteri Hitam — Benteng d8 tidak sanggup memakan balik tanpa meninggalkan baris ke-8.',
      'Hitam memakan balik dengan Rxd4, melepaskan penjagaan terakhir atas petak e8.',
      'Re8#! Benteng e1 menghukum baris belakang yang kosong dengan skakmat seketika.',
    ],
    moveNotesEn: [
      'Qxd4! Captures Black’s Queen outright — the d8 Rook cannot recapture without abandoning the back rank.',
      'Black recaptures with Rxd4, fatally leaving the 8th rank unguarded.',
      'Re8#! White’s e1 Rook invades e8 for an instant back-rank checkmate.',
    ],
  },

  'mg-opera-mate': {
    introId:
      'Pola abadi Paul Morphy (Opera Game 1858): Gajah g5 sudah memotong petak e7, tinggal menyingkirkan Kuda d7 yang menutup lajur d.',
    introEn:
      'Paul Morphy’s immortal Opera Game motif (1858): the g5 Bishop already seals off e7 — deflect the d7 Knight blocking the d-file.',
    moveNotesId: [
      'Qb8+! Pengorbanan Menteri klasik untuk menarik Kuda d7 keluar dari penjagaan petak d8 dan membuka lajur d.',
      'Karena Raja e8 tidak punya petak aman, Kuda d7 terpaksa memakan Menteri dengan Nxb8.',
      'Rd8#! Opera Mate — Benteng mendarat di d8 dengan perlindungan Gajah g5 untuk skakmat penuh.',
    ],
    moveNotesEn: [
      'Qb8+! Morphy’s iconic Queen sacrifice deflects the d7 Knight away from guarding d8 and opens the d-file.',
      'With Black’s e8 King completely hemmed in, Nxb8 is the only legal reply.',
      'Rd8#! Opera Mate — the Rook lands on d8, backed by the g5 Bishop, for a clean checkmate.',
    ],
  },

  'mg-decoy-fork': {
    introId:
      'Sebelum menghitung kombinasi rumit, selalu periksa bidak lawan yang tidak terjaga (loose pieces). Lihat kondisi Menteri Hitam di d5!',
    introEn:
      'Before calculating complex tactics, always scan for undefended pieces. Look closely at Black’s Queen on d5.',
    moveNotesId: [
      'Qxd5! Langsung menyambar Menteri Hitam di d5 yang berdiri tanpa satu pun penjaga.',
      'Setelah kehilangan Menteri, Hitam hanya bisa memakan balik Kuda Putih yang terbuka di e5 dengan Nxe5.',
      'Qxe5! Menteri Putih menangkap Kuda e5 juga, keluar dengan keunggulan satu Menteri penuh.',
    ],
    moveNotesEn: [
      'Qxd5! Immediately snaps up Black’s completely undefended Queen on d5.',
      'Having dropped the Queen, Black grabs the loose Knight on e5 with Nxe5.',
      'Qxe5! White cleanly collects the e5 Knight as well, emerging a full Queen ahead.',
    ],
  },

  'mg-zwischenzug': {
    introId:
      'Jangan terburu-buru menukar Kuda di d5. Sisipkan pertukaran Gajah terlebih dahulu untuk merusak kendali pusat Hitam.',
    introEn:
      'Do not rush to trade Knights on d5. Insert a Bishop trade first to disrupt Black’s central control.',
    moveNotesId: [
      'Bxe7! Langkah antara yang cerdas: menukar Gajah lebih dulu memaksa Kuda aktif d5 (atau Menteri) berpindah dari pos terbaiknya.',
      'Hitam memakan balik dengan Ndxe7 agar Kuda c6 tetap menjaga pion e5, sehingga Hitam kehilangan kendali kuat di d5.',
      'Re1! Segera tekan pion e5 di lajur terbuka e sambil mempertahankan struktur tengah yang lebih kuat.',
    ],
    moveNotesEn: [
      'Bxe7! A smart intermediate move: trading Bishops first forces Black’s active d5 Knight (or Queen) off its prime square.',
      'Black recaptures with Ndxe7 to keep the c6 Knight defending e5, surrendering central control over d5.',
      'Re1! Immediately pressure the e5 pawn along the open e-file while enjoying a cleaner central structure.',
    ],
  },

  'mg-anastasia-mate': {
    introId:
      'Kuda e7 telah menutup rapat petak g8 dan g6 di sisi dalam Raja Hitam. Korbankan Menteri di h7 untuk membuka lajur h bagi Benteng.',
    introEn:
      'The e7 Knight already cuts off g8 and g6 next to Black’s King. Sacrifice the Queen on h7 to clear the h-file for the Rook.',
    moveNotesId: [
      'Qxh7+! Pengorbanan Menteri untuk membongkar pion h7 dan menarik Raja Hitam masuk ke jaring skakmat lajur h.',
      'Raja Hitam wajib memakan Kxh7 karena Kuda e7 memblokir pelarian ke g8.',
      'Rh3#! Skakmat Anastasia — Benteng menghantam lajur h sementara Kuda e7 mengunci seluruh petak pelarian di lajur g.',
    ],
    moveNotesEn: [
      'Qxh7+! Sacrifices the Queen to remove the h7 pawn and drag Black’s King onto the open h-file.',
      'Black is forced to capture Kxh7 since the e7 Knight seals off g8.',
      'Rh3#! Anastasia’s Mate — the Rook swings to the h-file for checkmate while the e7 Knight traps the King along the g-file.',
    ],
  },

  'mg-boden-mate': {
    introId:
      'Kedua Gajah Putih siap bersilang mematikan di depan Raja c8. Hancurkan pion pelindung c6 dengan pengorbanan Menteri.',
    introEn:
      'White’s pair of Bishops is poised to criss-cross in front of Black’s c8 King. Blast open the c6 shield with a Queen sacrifice.',
    moveNotesId: [
      'Qxc6+! Pengorbanan Menteri untuk merobek diagonal a6–c8 di depan Raja Hitam.',
      'Hitam memakan balik dengan bxc6, membuka jalur diagonal gelap menuju c8 secara penuh.',
      'Ba6#! Boden’s Mate — dua Gajah bersilang (a6 & f4) menutup seluruh petak pelarian Raja Hitam.',
    ],
    moveNotesEn: [
      'Qxc6+! Sacrifices the Queen to rip open the a6–c8 diagonal right in front of Black’s King.',
      'Black recaptures bxc6, clearing the dark-squared diagonal straight to c8.',
      'Ba6#! Boden’s Mate — the criss-crossing Bishops on a6 and f4 seal off every escape square.',
    ],
  },

  // =========================================================================
  // EKSPANSI MODUL 2: RENCANA POSISIONAL & STRUKTUR PION (+8 POSISI)
  // =========================================================================
  'mg-centralize-rook': {
    introId:
      'Semua perwira ringan sudah berkembang dan Raja aman. Langkah middlegame berikutnya adalah mengaktifkan Benteng menuju lajur pusat.',
    introEn:
      'All minor pieces are developed and the King is safe. The next middlegame priority is bringing a Rook to a central file.',
    moveNotesId: [
      'Re1! Menempatkan Benteng di lajur pusat e untuk memperkuat e4, membuka petak f1 bagi manuver Kuda, dan menyiapkan tekanan di tengah.',
    ],
    moveNotesEn: [
      'Re1! Centralizes the Rook on the e-file to overprotect e4, vacate f1 for a future Knight maneuver, and support central action.',
    ],
  },

  'mg-prophylaxis-h3': {
    introId:
      'Hitam mengancam ...Bg4 untuk memaku Kuda f3 dan menekan pusat d4. Cegah ide lawan lebih dulu dengan langkah profilaksis sederhana.',
    introEn:
      'Black threatens ...Bg4 to pin the f3 Knight and undermine d4. Prevent the opponent’s plan first with a quiet prophylactic move.',
    moveNotesId: [
      'h3! Profilaksis klasik: mencabut petak g4 dari Gajah dan Kuda Hitam sebelum pin terjadi, sekaligus memberi ruang napas bagi Raja.',
    ],
    moveNotesEn: [
      'h3! Classic prophylaxis: takes away g4 from Black’s Bishop and Knight before the pin lands, while giving the White King useful luft.',
    ],
  },

  'mg-double-rooks': {
    introId:
      'Lajur c terbuka penuh dan kedua pihak memperebutkannya. Siapkan penumpukan dua Benteng untuk merebut kendali mutlak atas lajur tersebut.',
    introEn:
      'Both sides are contesting the only open c-file. Prepare to double your Rooks to seize total control of the file.',
    moveNotesId: [
      'Rc2! Memberi ruang bagi Benteng f1 untuk menyusul ke c1, menumpuk kekuatan ganda demi mendominasi lajur c.',
    ],
    moveNotesEn: [
      'Rc2! Clears c1 for the f1 Rook to follow, setting up doubled Rooks to take over the open c-file.',
    ],
  },

  'mg-knight-maneuver-ruy': {
    introId:
      'Struktur Ruy Lopez Putih sudah siap sempurna dengan c3, Bb3, dan Re1 menopang pusat. Saatnya mengklaim pusat papan secara langsung.',
    introEn:
      'White’s Ruy Lopez setup is fully primed with c3, Bb3, and Re1 supporting the center. Claim the center directly now.',
    moveNotesId: [
      'd4! Dorongan strategis utama dalam Ruy Lopez tertutup: menekan titik kuat e5 Hitam dan membuka ruang gerak seluruh perwira Putih.',
    ],
    moveNotesEn: [
      'd4! Executes the core closed Ruy Lopez central break, challenging Black’s e5 stronghold and opening space for White’s army.',
    ],
  },

  'mg-color-complex': {
    introId:
      'Melawan rantai pion d4–e5 Putih di French Defense, target utama Hitam adalah menghantam pangkal rantai di d4 dengan dorongan pion sayap.',
    introEn:
      'Against White’s d4–e5 French pawn chain, Black’s top strategic priority is attacking the base on d4 with a flank pawn break.',
    moveNotesId: [
      'c5! Langkah pembebas paling fundamental di French Defense: menggempur pangkal d4 dan mengaktifkan sayap menteri Hitam.',
    ],
    moveNotesEn: [
      'c5! The fundamental French Defense pawn break: undermines White’s d4 base and frees Black’s queenside pieces.',
    ],
  },

  'mg-trade-bad-bishop': {
    introId:
      'Gajah c8 Hitam terjebak oleh pion e6–d5, sedangkan Gajah d3 Putih sangat berbahaya ke sayap raja. Tawarkan pertukaran yang menguntungkan.',
    introEn:
      'Black’s c8 Bishop is trapped behind the e6–d5 pawns while White’s d3 Bishop eyes the kingside. Offer a favorable Bishop trade.',
    moveNotesId: [
      'Ba6! Manuver strategis klasik untuk menukar Gajah buruk milik kita dengan Gajah penyerang terbaik milik lawan di d3.',
    ],
    moveNotesEn: [
      'Ba6! A classic positional maneuver that trades off Black’s bad light-squared Bishop for White’s dangerous attacking d3 Bishop.',
    ],
  },

  'mg-pawn-break-e5': {
    introId:
      'Putih unggul kehadiran di pusat dengan d4 dan e4. Dorong pion pusat dengan tempo untuk mencengkeram ruang dan mendesak perwira Hitam.',
    introEn:
      'White has a strong central presence with d4 and e4. Push forward with tempo to clamp down on central space and drive Black back.',
    moveNotesId: [
      'd5! Merebut keunggulan ruang pusat yang besar sambil mengusir Kuda c6 Hitam dan membentuk struktur Benoni yang menguntungkan Putih.',
    ],
    moveNotesEn: [
      'd5! Seizes major central space with tempo against the c6 Knight, clamping down in a favorable Benoni-style structure.',
    ],
  },

  'mg-exchange-sac-c3': {
    introId:
      'Kuda d4 Putih terlalu dominan di pusat papan Sicilian. Netralkan dulu Kuda tersebut lalu selesaikan perkembangan Gajah untuk membangun serangan balik.',
    introEn:
      'White’s centralized d4 Knight dominates the Sicilian board. Neutralize it first, then finish Bishop development to launch counterplay.',
    moveNotesId: [
      'Nxd4! Menyingkirkan Kuda sentral Putih yang kuat sebelum mengaktifkan serangan balik di sayap menteri.',
      'Putih memakan balik dengan Bxd4 demi mempertahankan kendali diagonal panjang dan pusat.',
      'Be6! Menyelesaikan perkembangan Gajah ke petak aktif sekaligus menghubungkan kedua Benteng untuk tekanan di lajur c.',
    ],
    moveNotesEn: [
      'Nxd4! Eliminates White’s strong central Knight first to loosen White’s grip on the center.',
      'White recaptures with Bxd4 to maintain central presence and control of the long diagonal.',
      'Be6! Completes development on an active square, connecting Black’s Rooks to launch queenside counterplay along the c-file.',
    ],
  },

  // =========================================================================
  // EKSPANSI MODUL 3: SERANGAN KE RAJA & TRANSISI KE ENDGAME (+8 POSISI)
  // =========================================================================
  'mg-rook-lift': {
    introId:
      'Gajah c5 Hitam terlalu aktif mengincar titik f2, sementara Gajah c1 Putih belum keluar. Tantang Gajah lawan sambil menuntaskan perkembangan.',
    introEn:
      'Black’s c5 Bishop is dangerously active eyeing f2 while White’s c1 Bishop is still at home. Challenge it while completing development.',
    moveNotesId: [
      'Be3! Menetralkan Gajah aktif c5 sekaligus menuntaskan perkembangan; jika ...Bxe3 fxe3, Putih mendapat lajur f semi-terbuka dan pusat pion lebih kokoh.',
    ],
    moveNotesEn: [
      'Be3! Neutralizes the active c5 Bishop while finishing development; if ...Bxe3 fxe3, White gains a half-open f-file and a reinforced center.',
    ],
  },

  'mg-f4-kingside-storm': {
    introId:
      'Pusat sudah terkunci rapat dan pion Hitam sudah tiba di f4. Di King’s Indian Defense, saatnya melepas badai pion langsung ke Raja Putih.',
    introEn:
      'The center is locked and Black’s pawn has already reached f4. In the King’s Indian Defense, it is time to storm White’s kingside.',
    moveNotesId: [
      'g5! Memulai gelombang serangan khas Mar del Plata (...g5–g4) untuk membongkar paksa perisai pion Raja Putih.',
    ],
    moveNotesEn: [
      'g5! Launches the signature Mar del Plata kingside pawn storm (...g5–g4) to rip open files against White’s castled King.',
    ],
  },

  'mg-queen-h5-threat': {
    introId:
      'Struktur pion simetris dengan lajur e terbuka penuh. Siapa yang lebih dulu menduduki lajur e akan memegang inisiatif jangka panjang.',
    introEn:
      'The pawn structure is symmetrical with a fully open e-file. Whoever claims the e-file first seizes the long-term initiative.',
    moveNotesId: [
      'Re1! Menguasai lajur terbuka e lebih dulu, merebut inisiatif dan membuka jalur penetrasi ke baris ke-7 atau manuver ke sayap raja.',
    ],
    moveNotesEn: [
      'Re1! Seizes the open e-file first, taking the initiative and setting up future infiltration or kingside pressure.',
    ],
  },

  'mg-battery-h7': {
    introId:
      'Kuda Hitam berada pasif di e7 (bukan f6), sehingga petak h7 tidak dijaga sama sekali. Eksekusi pola Greek Gift untuk menghancurkan Raja Hitam.',
    introEn:
      'Black’s Knight sits passively on e7 instead of f6, leaving h7 completely unguarded. Unleash the Greek Gift attack.',
    moveNotesId: [
      'Bxh7+! Tanpa Kuda penjaga di f6, pengorbanan Gajah ini langsung merobek benteng Raja Hitam.',
      'Hitam memakan dengan Kxh7 demi menjaga materi, tetapi Raja langsung terseret ke jalur serangan.',
      'Ng5+! Kuda masuk dengan skak untuk mendesak Raja kembali ke baris belakang dan membuka jalur bagi Menteri.',
      'Hitam mundur ke g8 agar tidak segera terkena skakmat di petak terbuka g6 atau h6.',
      'Qh5! Mengancam Qh7# secara langsung dan memaksa Hitam mengorbankan materi besar demi bertahan hidup.',
    ],
    moveNotesEn: [
      'Bxh7+! With no Knight on f6 to guard h7, this classic sacrifice rips straight through Black’s King shelter.',
      'Black accepts with Kxh7, stepping directly into White’s forcing follow-up.',
      'Ng5+! Leaps in with check, driving the King back and clearing the way for the Queen to enter on h5.',
      'Black retreats to g8 to avoid being mated in the open on g6 or h6.',
      'Qh5! Threatens Qh7# immediately, forcing Black to surrender heavy material just to survive.',
    ],
  },

  'mg-destroy-f7': {
    introId:
      'Raja Hitam masih tertahan di e8 sementara Benteng Putih sudah menguasai lajur e. Kembangkan perwira terakhir dengan tekanan langsung ke f6.',
    introEn:
      'Black’s King is still uncastled on e8 while White’s Rook already controls the e-file. Develop the last minor piece with immediate pressure.',
    moveNotesId: [
      'Bg5! Mengaktifkan Gajah c1 untuk menekan Kuda f6 dan mengganggu konsolidasi Hitam sebelum sempat rokade dengan tenang.',
    ],
    moveNotesEn: [
      'Bg5! Develops the last minor piece with immediate pressure on f6, disrupting Black’s coordination before the King can settle.',
    ],
  },

  'mg-simplify-up-piece': {
    introId:
      'Putih unggul perwira dan bisa menukar Menteri, tetapi jangan bermain otomatis! Selalu periksa langkah paksa dan ancaman skakmat lebih dulu.',
    introEn:
      'White is a piece up and could trade Queens, but never play on autopilot — always check for forcing checkmates first.',
    moveNotesId: [
      'Rxe8#! Daripada repot menyederhanakan dengan Qxd5, Benteng langsung menghukum baris belakang Hitam yang rapuh dengan skakmat seketika.',
    ],
    moveNotesEn: [
      'Rxe8#! Rather than simplifying with Qxd5, the Rook punishes Black’s undefended back rank with immediate checkmate.',
    ],
  },

  'mg-create-passed-pawn': {
    introId:
      'Putih memiliki mayoritas pion 3 lawan 2 di sayap menteri. Aktifkan mayoritas itu untuk menciptakan pion bebas penentu menuju endgame.',
    introEn:
      'White has a 3-vs-2 queenside pawn majority. Mobilize it now to create a decisive passed pawn heading into the endgame.',
    moveNotesId: [
      'b5! Mengunci pion b7 Hitam dan menyiapkan dorongan c5–c6 untuk melahirkan pion bebas yang menentukan kemenangan endgame.',
    ],
    moveNotesEn: [
      'b5! Fixes Black’s b7 pawn and prepares c5–c6 to create a decisive passed pawn for the endgame.',
    ],
  },

  'mg-king-activation-transition': {
    introId:
      'Semua perwira telah habis dan permainan memasuki endgame pion murni. Ubah Raja dari target serangan menjadi perwira tempur di pusat papan.',
    introEn:
      'All pieces are off the board and a pure pawn endgame has begun. Shift your King from a sheltered target into an active central fighter.',
    moveNotesId: [
      'Kf1! Langkah pertama membawa Raja cepat ke pusat (Kf1–e2–d3); dalam endgame pion, Raja yang lebih aktif biasanya langsung menang.',
    ],
    moveNotesEn: [
      'Kf1! Starts marching the King toward the center (Kf1–e2–d3); in pure pawn endgames, the faster King usually decides the game.',
    ],
  },
};
