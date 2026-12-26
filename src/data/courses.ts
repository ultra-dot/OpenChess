import type { Course } from '../types/chess';

export const BUILTIN_COURSES: Course[] = [
  // =========================================================================
  // 1. THE ITALIAN GAME (PUTIH)
  // =========================================================================
  {
    id: 'italian-game',
    title: 'The Italian Game',
    subtitle: 'Pembukaan klasik paling fundamental untuk Putih',
    eco: 'C50',
    color: 'w',
    category: 'utama',
    difficulty: 'Semua Level',
    description:
      'Kuasai pusat papan sejak langkah pertama, arahkan Gajah ke petak lemah f7, dan bangun serangan cepat ke Raja Hitam. Cocok dari pemula hingga level turnamen.',
    previewFen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    keyIdeas: [
      'Menekan titik terlemah Hitam di f7 dengan Gajah c4',
      'Menyiapkan dorongan pusat c3 dan d4 untuk menguasai ruang',
      'Rokade cepat demi keamanan Raja dan aktivasi Benteng di lajur e',
    ],
    lines: [
      {
        id: 'it-giuoco-piano',
        name: 'Giuoco Piano: Serangan Pusat c3-d4',
        depth: 'essentials',
        eco: 'C53',
        moves: [
          {
            san: 'e4',
            note: 'Rebut pusat papan seketika dan buka diagonal untuk Menteri dan Gajah petak terang.',
            arrows: [{ from: 'e2', to: 'e4' }],
            highlightSquares: ['d5', 'f5'],
          },
          { san: 'e5', note: 'Hitam membalas secara simetris untuk ikut menguasai pusat.' },
          {
            san: 'Nf3',
            note: 'Kembangkan Kuda ke petak alami sambil langsung menyerang pion e5 Hitam.',
            arrows: [{ from: 'f3', to: 'e5' }],
          },
          { san: 'Nc6', note: 'Hitam menjaga pion e5 sambil mengembangkan Kuda.' },
          {
            san: 'Bc4',
            note: 'Langkah ciri khas Italian Game! Gajah langsung mengincar petak f7 yang hanya dijaga Raja Hitam.',
            arrows: [{ from: 'c4', to: 'f7', color: '#f59e0b' }],
            highlightSquares: ['f7'],
          },
          { san: 'Bc5', note: 'Hitam masuk ke Giuoco Piano dengan menempatkan Gajah secara aktif.' },
          {
            san: 'c3',
            note: 'Persiapkan dorongan kuat d4 untuk menguasai pusat secara penuh sekaligus membuka jalur mundur bagi Gajah.',
            arrows: [{ from: 'c3', to: 'd4' }],
          },
          { san: 'Nf6', note: 'Hitam menyerang balik pion e4 Putih.' },
          {
            san: 'd4',
            note: 'Hantam pusat dengan tempo! Karena menyerang Gajah c5, Hitam terpaksa memakan di d4.',
            arrows: [{ from: 'd4', to: 'c5' }],
          },
          { san: 'exd4', note: 'Hitam memakan pion pusat.' },
          {
            san: 'cxd4',
            note: 'Putih membangun duet pion pusat ideal di d4 dan e4 sambil mengusir Gajah Hitam.',
            highlightSquares: ['d4', 'e4'],
          },
          { san: 'Bb4+', note: 'Hitam memberi skak untuk mempertahankan inisiatif.' },
          {
            san: 'Bd2',
            note: 'Tutup skak dengan Gajah agar Kuda b1 bebas berkembang dan pion e4 tetap aman.',
          },
          { san: 'Bxd2+', note: 'Hitam menukar Gajah.' },
          {
            san: 'Nbxd2',
            note: 'Makan balik dengan Kuda! Sekarang pusat Putih kokoh dan siap rokade pendek.',
          },
        ],
        puzzle: {
          deviationIndex: 7,
          blunderSan: 'd6',
          punishmentSans: ['d4', 'exd4', 'cxd4'],
          explanation:
            'Hitam terlalu pasif dengan d6 tanpa menyerang e4. Langsung dorong d4 untuk merebut pusat penuh dengan tempo atas Gajah c5!',
        },
      },
      {
        id: 'it-giuoco-pianissimo',
        name: 'Giuoco Pianissimo: Struktur Solid d3',
        depth: 'essentials',
        eco: 'C50',
        moves: [
          { san: 'e4', note: 'Kuasai pusat dengan pion raja.' },
          { san: 'e5' },
          { san: 'Nf3', note: 'Serang pion e5 dan siapkan rokade.' },
          { san: 'Nc6' },
          { san: 'Bc4', note: 'Arahkan Gajah ke titik lemah f7.' },
          { san: 'Bc5' },
          {
            san: 'O-O',
            note: 'Amankan Raja lebih awal. Ini pendekatan modern yang sangat fleksibel di level semua rating.',
          },
          { san: 'Nf6' },
          {
            san: 'd3',
            note: 'Jaga pion e4 dengan tenang (Giuoco Pianissimo). Putih menghindari kerumitan taktik terlalu dini.',
          },
          { san: 'd6' },
          {
            san: 'c3',
            note: 'Beri ruang mundur di b3 untuk Gajah c4 agar tidak mudah ditukar oleh Na5.',
            arrows: [{ from: 'c4', to: 'b3' }],
          },
          { san: 'a6', note: 'Hitam juga memberi tempat berlindung bagi Gajahnya di a7.' },
          {
            san: 'Bb3',
            note: 'Tarik Gajah ke diagonal aman a2-g8 supaya tetap menekan f7.',
          },
        ],
      },
      {
        id: 'it-two-knights-ng5',
        name: 'Two Knights Defense: Serangan Ng5',
        depth: 'essentials',
        eco: 'C57',
        moves: [
          { san: 'e4', note: 'Kuasai pusat papan.' },
          { san: 'e5' },
          { san: 'Nf3', note: 'Kembangkan Kuda dan tekan e5.' },
          { san: 'Nc6' },
          { san: 'Bc4', note: 'Arahkan Gajah ke f7.' },
          { san: 'Nf6', note: 'Hitam memilih Pertahanan Dua Kuda (Two Knights) yang tajam.' },
          {
            san: 'Ng5',
            note: 'Serangan ganda langsung ke f7! Hitam hanya punya satu balasan terbaik, yaitu d5.',
            arrows: [
              { from: 'g5', to: 'f7', color: '#ef4444' },
              { from: 'c4', to: 'f7', color: '#ef4444' },
            ],
            highlightSquares: ['f7'],
          },
          { san: 'd5', note: 'Hitam memutus diagonal Gajah c4.' },
          { san: 'exd5', note: 'Makan pion d5. Jika Hitam balas Nxd5?, kita bisa Fried Liver Nxf7!' },
          { san: 'Na5', note: 'Balasan terbaik Hitam (Polerio): mengusir Gajah c4 daripada jatuh ke jebakan Fried Liver.' },
          {
            san: 'Bb5+',
            note: 'Beri skak dulu agar Gajah tetap aktif dan mengganggu struktur pion Hitam.',
          },
          { san: 'c6' },
          { san: 'dxc6', note: 'Makan pion c6 untuk unggul satu pion bersih.' },
          { san: 'bxc6' },
          {
            san: 'Be2',
            note: 'Mundurkan Gajah ke petak paling aman e2. Putih unggul satu pion dengan posisi solid.',
          },
        ],
        puzzle: {
          deviationIndex: 9,
          blunderSan: 'Nxd5',
          punishmentSans: ['Nxf7', 'Kxf7', 'Qf3+'],
          explanation:
            'Hitam jatuh ke jebakan Fried Liver! Korbankan Kuda di f7 (Nxf7!), lalu Qf3+ menyerang Raja dan Kuda d5 secara bersamaan.',
        },
      },
      {
        id: 'it-evans-gambit',
        name: 'Evans Gambit: Korban Pion b4!',
        depth: 'advanced',
        eco: 'C51',
        moves: [
          { san: 'e4', note: 'Mulai dengan e4.' },
          { san: 'e5' },
          { san: 'Nf3', note: 'Kembangkan Kuda.' },
          { san: 'Nc6' },
          { san: 'Bc4', note: 'Gajah Italia.' },
          { san: 'Bc5' },
          {
            san: 'b4',
            note: 'Evans Gambit! Korbankan pion sayap b4 demi tempo besar untuk membangun pusat c3 dan d4 dengan sangat cepat.',
            arrows: [{ from: 'b4', to: 'c5', color: '#f59e0b' }],
          },
          { san: 'Bxb4', note: 'Hitam menerima gambit.' },
          { san: 'c3', note: 'Usir Gajah lagi sambil menyiapkan d4.' },
          { san: 'Ba5' },
          {
            san: 'd4',
            note: 'Buka pusat saat Raja Hitam masih terjebak di e8!',
          },
          { san: 'exd4' },
          {
            san: 'O-O',
            note: 'Jangan buru-buru makan balik pion d4; rokade dulu untuk membawa Benteng ke lajur e secepatnya.',
          },
        ],
      },
      {
        id: 'it-hungarian',
        name: 'Hungarian Defense (3...Be7)',
        depth: 'advanced',
        eco: 'C50',
        moves: [
          { san: 'e4', note: 'Kuasai pusat.' },
          { san: 'e5' },
          { san: 'Nf3', note: 'Kembangkan Kuda.' },
          { san: 'Nc6' },
          { san: 'Bc4', note: 'Gajah Italia.' },
          { san: 'Be7', note: 'Pertahanan Hungaria yang pasif demi menghindari taktik.' },
          {
            san: 'd4',
            note: 'Hukum langkah pasif Hitam dengan langsung memukul pusat papan!',
          },
          { san: 'exd4' },
          {
            san: 'Nxd4',
            note: 'Putih mendapatkan ruang besar dan pengembangan perwira yang jauh lebih bebas.',
          },
          { san: 'd6' },
          { san: 'O-O', note: 'Rokade cepat dan lanjutkan dengan Nc3 serta f4.' },
        ],
      },
      {
        id: 'it-scotch-gambit',
        name: 'Italian Scotch Gambit (4.d4)',
        depth: 'full',
        eco: 'C56',
        moves: [
          { san: 'e4', note: 'Buka dengan e4.' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'Bc4' },
          { san: 'Nf6' },
          {
            san: 'd4',
            note: 'Alih-alih Ng5, Putih langsung meledakkan pusat (Scotch Gambit) untuk permainan taktis terbuka.',
          },
          { san: 'exd4' },
          { san: 'O-O', note: 'Abaikan pion d4 sementara; lajur e terbuka mengarah langsung ke Raja Hitam!' },
          { san: 'Nxe4' },
          {
            san: 'Re1',
            note: 'Pin Kuda e4 ke Raja e8! Hitam harus sangat hati-hati agar tidak langsung hancur.',
            arrows: [{ from: 'e1', to: 'e8', color: '#ef4444' }],
          },
          { san: 'd5' },
          { san: 'Bxd5', note: 'Hancurkan pendukung Kuda e4.' },
          { san: 'Qxd5' },
          {
            san: 'Nc3',
            note: 'Serang Menteri sekaligus menambah tekanan ke Kuda e4 yang masih ter-pin!',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. LONDON SYSTEM (PUTIH)
  // =========================================================================
  {
    id: 'london-system',
    title: 'London System',
    subtitle: 'Sistem solid dan mudah diingat melawan hampir semua balasan Hitam',
    eco: 'D02',
    color: 'w',
    category: 'sistem',
    difficulty: 'Pemula',
    description:
      'Piramida pion d4-e3-c3 yang super kokoh ditambah Gajah petak gelap di f4. Ideal untuk pemula yang ingin posisi sehat tanpa harus menghafal ratusan teori tajam.',
    previewFen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R b KQkq - 2 4',
    keyIdeas: [
      'Keluarkan Gajah ke f4 SEBELUM menutup diagonal dengan e3',
      'Bangun piramida pion kokoh c3-d4-e3 yang melindungi pusat',
      'Incar petak pos terdepan e5 untuk Kuda Putih (Ne5)',
    ],
    lines: [
      {
        id: 'lon-main-d5',
        name: 'Setup Piramida Utama vs 1...d5',
        depth: 'essentials',
        eco: 'D02',
        moves: [
          { san: 'd4', note: 'Kuasai pusat dengan pion Menteri.' },
          { san: 'd5' },
          {
            san: 'Bf4',
            note: 'Langkah ikonik London! Keluarkan Gajah keluar rantai pion sebelum mendorong e3.',
            arrows: [{ from: 'c1', to: 'f4' }],
          },
          { san: 'Nf6' },
          {
            san: 'e3',
            note: 'Perkuat pion d4 dan buka jalur bagi Gajah f1.',
          },
          { san: 'e6' },
          {
            san: 'Nf3',
            note: 'Kembangkan Kuda untuk mengontrol petak strategis e5.',
            highlightSquares: ['e5'],
          },
          { san: 'Bd6' },
          {
            san: 'Bg3',
            note: 'Mundurkan Gajah ke g3! Jika Hitam makan Bxg3, kita balas hxg3 dan Benteng h1 langsung terbuka menuju sayap raja.',
            arrows: [{ from: 'f4', to: 'g3' }],
          },
          { san: 'O-O' },
          {
            san: 'Bd3',
            note: 'Tempatkan Gajah di diagonal emas b1-h7 mengincar sayap raja Hitam.',
            arrows: [{ from: 'd3', to: 'h7', color: '#f59e0b' }],
          },
          { san: 'c5' },
          {
            san: 'c3',
            note: 'Lengkapi piramida London (c3-d4-e3)! Struktur ini sangat kebal terhadap tekanan lawan.',
            highlightSquares: ['c3', 'd4', 'e3'],
          },
        ],
      },
      {
        id: 'lon-vs-c5',
        name: 'Menghadapi Serangan Cepat 2...c5 dan Qb6',
        depth: 'essentials',
        eco: 'D02',
        moves: [
          { san: 'd4', note: 'Mulai dengan d4.' },
          { san: 'd5' },
          { san: 'Bf4', note: 'Gajah London keluar dulu.' },
          { san: 'c5', note: 'Hitam langsung menekan d4 dan ingin memainkan Qb6.' },
          { san: 'e3', note: 'Tetap tenang, perkuat d4.' },
          { san: 'Nc6' },
          {
            san: 'c3',
            note: 'Kunci pusat dengan c3 agar pion d4 aman.',
          },
          { san: 'Qb6', note: 'Hitam menyerang pion b2 yang ditinggalkan Gajah c1.' },
          {
            san: 'Qb3',
            note: 'Balasan terbaik! Tawarkan pertukaran Menteri. Jika Qxb3 axb3, lajur a terbuka untuk Benteng a1.',
            arrows: [{ from: 'd1', to: 'b3' }],
          },
          { san: 'c4' },
          {
            san: 'Qc2',
            note: 'Tarik Menteri ke c2 dengan posisi rapi; pion b2 aman dan Putih siap b3 atau e4 nanti.',
          },
        ],
        puzzle: {
          deviationIndex: 7,
          blunderSan: 'cxd4',
          punishmentSans: ['exd4', 'Bf5', 'Bd3'],
          explanation:
            'Saat Hitam memakan di d4, makan balik dengan exd4 agar diagonal Gajah f1 terbuka lalu langsung tawarkan pertukaran Gajah aktif di d3.',
        },
      },
      {
        id: 'lon-vs-kid',
        name: 'Melawan Setup Fianchetto Hitam (g6-Bg7)',
        depth: 'advanced',
        eco: 'A48',
        moves: [
          { san: 'd4', note: 'Mulai dengan d4.' },
          { san: 'Nf6' },
          { san: 'Bf4', note: 'Keluarkan Gajah London.' },
          { san: 'g6', note: 'Hitam ingin fianchetto Gajah di g7.' },
          { san: 'Nc3', note: 'Karena Hitam belum main c5, Kuda boleh ke c3 untuk menyiapkan Qd2 dan Bh6!' },
          { san: 'Bg7' },
          { san: 'e4', note: 'Rebut pusat penuh mumpung Hitam tidak mendorong d5.' },
          { san: 'd6' },
          {
            san: 'Qd2',
            note: 'Buat baterai Menteri-Gajah untuk menukar Gajah g7 yang menjadi pelindung utama Raja Hitam.',
            arrows: [{ from: 'f4', to: 'h6', color: '#f59e0b' }],
          },
          { san: 'O-O' },
          { san: 'Bh6', note: 'Tukar Gajah pertahanan Hitam dan bersiap menyerang di sayap raja!' },
        ],
      },
      {
        id: 'lon-jobava',
        name: 'Jobava London: Ancaman Nb5 ke c7',
        depth: 'full',
        eco: 'D00',
        moves: [
          { san: 'd4' },
          { san: 'd5' },
          { san: 'Nc3', note: 'Jobava London! Lebih agresif daripada c3.' },
          { san: 'Nf6' },
          { san: 'Bf4', note: 'Kombinasi Nc3 + Bf4 mengancam lompatan Nb5 menyerang titik lemah c7.' },
          { san: 'e6' },
          {
            san: 'Nb5',
            note: 'Langsung ancam garpu Nxc7+! Hitam terpaksa kehilangan hak rokade atau mengorbankan posisi.',
            arrows: [{ from: 'b5', to: 'c7', color: '#ef4444' }],
            highlightSquares: ['c7'],
          },
          { san: 'Na6', note: 'Hitam menjaga c7 dengan Kuda di pinggir papan yang pasif.' },
          { san: 'e3', note: 'Putih mendapatkan posisi superior dan segera mengembangkan Gajah ke d3.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. FRIED LIVER ATTACK (PUTIH)
  // =========================================================================
  {
    id: 'fried-liver',
    title: 'Fried Liver Attack',
    subtitle: 'Serangan pengorbanan Kuda di f7 yang legendaris',
    eco: 'C57',
    color: 'w',
    category: 'gambit',
    difficulty: 'Pemula',
    description:
      'Salah satu senjata paling mematikan di rating 600 sampai 1600! Paksa Raja Hitam keluar ke tengah papan dengan pengorbanan Nxf7! dan buru dengan Menteri serta Kuda.',
    previewFen: 'r1bqkb1r/ppp2Npp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 6',
    keyIdeas: [
      'Tekan f7 dua kali dengan Bc4 dan Ng5',
      'Jika Hitam makan Nxd5?, langsung korbankan Nxf7!',
      'Setelah Kxf7, mainkan Qf3+ untuk menge-pin Kuda d5 ke Raja Hitam',
    ],
    lines: [
      {
        id: 'fl-main-ke6',
        name: 'Garis Utama Fried Liver (6...Ke6)',
        depth: 'essentials',
        eco: 'C57',
        moves: [
          { san: 'e4', note: 'Buka dengan e4.' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'Bc4', note: 'Bidik titik lemah f7.' },
          { san: 'Nf6' },
          { san: 'Ng5', note: 'Ancam f7 dengan dua perwira sekaligus!' },
          { san: 'd5' },
          { san: 'exd5' },
          { san: 'Nxd5', note: 'Kesalahan klasik! Hitam mengizinkan Fried Liver.' },
          {
            san: 'Nxf7',
            note: 'BOOM! Fried Liver Attack! Korbankan Kuda untuk menggarpu Menteri dan Benteng sekaligus menyeret Raja Hitam ke tengah.',
            highlightSquares: ['f7'],
          },
          { san: 'Kxf7', note: 'Hitam terpaksa memakan Kuda.' },
          {
            san: 'Qf3+',
            note: 'Langkah kunci! Beri skak sekaligus menyerang Kuda d5 yang tidak terjaga.',
            arrows: [
              { from: 'f3', to: 'f7', color: '#ef4444' },
              { from: 'f3', to: 'd5', color: '#f59e0b' },
            ],
          },
          { san: 'Ke6', note: 'Satu-satunya cara Hitam menjaga Kuda d5 adalah maju dengan Raja ke e6.' },
          {
            san: 'Nc3',
            note: 'Tambah penyerang ketiga ke Kuda d5 yang sedang ter-pin oleh Menteri f3!',
            arrows: [{ from: 'c3', to: 'd5', color: '#ef4444' }],
          },
        ],
        puzzle: {
          deviationIndex: 13,
          blunderSan: 'Kg8',
          punishmentSans: ['Bxd5+', 'Qxd5', 'Qxd5+'],
          explanation:
            'Kalau Raja Hitam mundur ke g8 atau e8, Kuda d5 gratis dimakan dengan skak (Bxd5+) yang langsung memenangkan Menteri!',
        },
      },
      {
        id: 'fl-ke6-continuation',
        name: 'Lanjutan Menekan Raja di e6 (8.d4)',
        depth: 'advanced',
        eco: 'C57',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'Bc4' },
          { san: 'Nf6' },
          { san: 'Ng5' },
          { san: 'd5' },
          { san: 'exd5' },
          { san: 'Nxd5' },
          { san: 'Nxf7' },
          { san: 'Kxf7' },
          { san: 'Qf3+' },
          { san: 'Ke6' },
          { san: 'Nc3' },
          { san: 'Nb4', note: 'Hitam menjaga d5 sambil mengancam garpu Nxc2+.' },
          {
            san: 'Bb3',
            note: 'Amankan Gajah sekaligus menjaga c2 secara tidak langsung? Belum, jadi perhatikan a3 atau Qe4.',
          },
          { san: 'c6' },
          {
            san: 'a3',
            note: 'Tendang Kuda b4 agar tidak lagi mengancam c2 maupun melindungi d5!',
          },
          { san: 'Na6' },
          { san: 'd4', note: 'Buka pusat saat Raja Hitam telanjang di e6!' },
        ],
      },
      {
        id: 'fl-vs-traxler',
        name: 'Menangkal Jebakan Traxler (4...Bc5!)',
        depth: 'full',
        eco: 'C57',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'Bc4' },
          { san: 'Nf6' },
          { san: 'Ng5' },
          { san: 'Bc5', note: 'Hati-hati! Ini Traxler Counterattack. Jangan makan Nxf7 dulu kalau belum siap taktik gila Bxf2+!' },
          {
            san: 'Bxf7+',
            note: 'Cara teraman dan paling kuat mematahkan Traxler: makan f7 dengan GAJAH (bukan Kuda) agar skak dan mencegah Bxf2+!',
            highlightSquares: ['f7'],
          },
          { san: 'Ke7' },
          {
            san: 'Bb3',
            note: 'Tarik Gajah ke b3 dengan aman. Putih unggul pion bersih dan Raja Hitam sudah kehilangan hak rokade.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. VIENNA GAMBIT (PUTIH)
  // =========================================================================
  {
    id: 'vienna-gambit',
    title: 'Vienna Gambit',
    subtitle: 'Pembukaan tajam favorit pemain agresif setelah 1.e4 e5',
    eco: 'C29',
    color: 'w',
    category: 'gambit',
    difficulty: 'Menengah',
    description:
      'Keluarkan Kuda ke c3 sebelum Nf3 agar pion f4 bebas meluncur! Menghasilkan serangan cepat di lajur f dan banyak jebakan yang sering membuat lawan bingung.',
    previewFen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 3',
    keyIdeas: [
      'Tahan Kuda g1 agar pion f4 bisa maju menyerang pusat',
      'Jika Hitam menerima exf4, langsung dorong e5! mengusir Kuda f6',
      'Buka lajur f setelah rokade pendek untuk serangan langsung ke f7',
    ],
    lines: [
      {
        id: 'vg-accepted',
        name: 'Vienna Gambit Diterima (3...exf4)',
        depth: 'essentials',
        eco: 'C29',
        moves: [
          { san: 'e4', note: 'Kuasai pusat.' },
          { san: 'e5' },
          {
            san: 'Nc3',
            note: 'Vienna Game! Menjaga e4 sekaligus membiarkan pion f tetap bebas maju.',
          },
          { san: 'Nf6', note: 'Balasan paling populer Hitam.' },
          {
            san: 'f4',
            note: 'Vienna Gambit! Menyerang pusat e5 secara langsung.',
            arrows: [{ from: 'f4', to: 'e5', color: '#f59e0b' }],
          },
          { san: 'exf4', note: 'Kesalahan umum! Menerima gambit membuat Kuda f6 kehilangan petak aman.' },
          {
            san: 'e5',
            note: 'Tendang Kuda Hitam! Karena f6-g8 satu-satunya mundur yang aman, Hitam kehilangan banyak tempo.',
            arrows: [{ from: 'e5', to: 'f6', color: '#ef4444' }],
          },
          { san: 'Ng8', note: 'Kuda terpaksa pulang ke rumah.' },
          {
            san: 'Nf3',
            note: 'Cegah Qh4+ dan kembangkan perwira dengan keunggulan ruang raksasa.',
          },
          { san: 'd6' },
          { san: 'd4', note: 'Kuasai seluruh pusat papan sambil membuka jalan bagi Gajah c1 untuk mengambil kembali pion f4.' },
        ],
        puzzle: {
          deviationIndex: 7,
          blunderSan: 'Qe7',
          punishmentSans: ['Qe2', 'Ng8', 'Nf3'],
          explanation:
            'Saat Hitam mencoba menge-pin pion e5 dengan Qe7, cukup balas Qe2! Ancaman memakan Kuda f6 tetap hidup.',
        },
      },
      {
        id: 'vg-d5-main',
        name: 'Balasan Terbaik Hitam (3...d5!)',
        depth: 'essentials',
        eco: 'C29',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nc3' },
          { san: 'Nf6' },
          { san: 'f4' },
          { san: 'd5', note: 'Satu-satunya balasan teoretis terbaik Hitam: menyerang balik pusat.' },
          { san: 'fxe5', note: 'Makan e5 dan serang Kuda f6.' },
          { san: 'Nxe4' },
          {
            san: 'Nf3',
            note: 'Jaga petak h4 dan bersiap membangun tekanan di pusat.',
          },
          { san: 'Bc5' },
          { san: 'd4', note: 'Tutup diagonal Gajah c5 dengan tempo!' },
          { san: 'Bb4' },
          { san: 'Bd2', note: 'Lepaskan pin di Kuda c3 dengan rapi.' },
        ],
      },
      {
        id: 'vg-copycat',
        name: 'Variasi Copycat (2...Nc6 3.Bc4)',
        depth: 'advanced',
        eco: 'C25',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nc3' },
          { san: 'Nc6', note: 'Hitam meniru langkah Putih.' },
          { san: 'Bc4', note: 'Jangan f4 dulu saat ada Nc6; keluarkan Gajah c4 lebih dulu.' },
          { san: 'Nf6' },
          { san: 'd3', note: 'Buka jalan Gajah c1 sebelum meluncurkan f4 nanti.' },
          { san: 'Bc5' },
          { san: 'f4', note: 'Sekarang dorong f4 dengan struktur yang aman dari Qh4+.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 5. RUY LOPEZ / SPANISH OPENING (PUTIH)
  // =========================================================================
  {
    id: 'ruy-lopez',
    title: 'Ruy Lopez (Pembukaan Spanyol)',
    subtitle: 'Pembukaan favorit para Juara Dunia sepanjang masa',
    eco: 'C60',
    color: 'w',
    category: 'utama',
    difficulty: 'Menengah',
    description:
      'Tekan Kuda c6 yang menjaga pion pusat e5. Ruy Lopez mengajarkan strategi catur murni: manuver perwira, penguasaan pusat jangka panjang, dan tekanan bertahap.',
    previewFen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    keyIdeas: [
      'Menekan pembela pion e5 melalui 3.Bb5',
      'Rokade cepat lalu persiapkan c3 dan d4',
      'Manuver klasik Kuda: Nb1-d2-f1-g3 menuju sayap raja',
    ],
    lines: [
      {
        id: 'rl-morphy',
        name: 'Morphy Defense: Garis Utama 3...a6',
        depth: 'essentials',
        eco: 'C78',
        moves: [
          { san: 'e4', note: 'Kuasai pusat.' },
          { san: 'e5' },
          { san: 'Nf3', note: 'Serang pion e5.' },
          { san: 'Nc6' },
          {
            san: 'Bb5',
            note: 'Ruy Lopez! Memberi tekanan tidak langsung pada pion e5 dengan mengincar pembelanya di c6.',
            arrows: [{ from: 'b5', to: 'c6' }],
          },
          { san: 'a6', note: 'Morphy Defense: langsung menanyakan niat Gajah Putih.' },
          {
            san: 'Ba4',
            note: 'Pertahankan tekanan di diagonal a4-e8.',
          },
          { san: 'Nf6' },
          {
            san: 'O-O',
            note: 'Rokade! Jika Hitam makan Nxe4, kita punya Re1 dan d4 untuk merebutnya kembali dengan inisiatif besar.',
          },
          { san: 'Be7' },
          {
            san: 'Re1',
            note: 'Lindungi pion e4 secara permanen sehingga sekarang Bxc6 + Nxe5 menjadi ancaman nyata.',
          },
          { san: 'b5' },
          {
            san: 'Bb3',
            note: 'Gajah Spanyol masuk ke diagonal emas a2-g8.',
          },
          { san: 'd6' },
          { san: 'c3', note: 'Siapkan d4 sekaligus memberi petak aman c2 bagi Gajah.' },
        ],
      },
      {
        id: 'rl-exchange',
        name: 'Exchange Variation (4.Bxc6): Struktur Endgame Unggul',
        depth: 'essentials',
        eco: 'C68',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'Bb5' },
          { san: 'a6' },
          {
            san: 'Bxc6',
            note: 'Rusak struktur pion sayap menteri Hitam! Putih mengincar keunggulan 4 vs 3 pion di sayap raja pada akhir permainan.',
          },
          { san: 'dxc6' },
          {
            san: 'O-O',
            note: 'Catatan penting: jangan langsung Nxe5? karena Hitam balas Qd4! menggarpu Kuda dan pion e4.',
          },
          { san: 'f6', note: 'Hitam menjaga pion e5.' },
          { san: 'd4', note: 'Buka pusat untuk memanfaatkan keunggulan perkembangan Putih.' },
        ],
      },
      {
        id: 'rl-berlin',
        name: 'Anti-Berlin (4.d3) yang Solid',
        depth: 'advanced',
        eco: 'C65',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'Bb5' },
          { san: 'Nf6', note: 'Berlin Defense yang terkenal sangat kokoh.' },
          {
            san: 'd3',
            note: 'Anti-Berlin! Menjaga pion e4 dengan tenang dan menghindari pertukaran Menteri dini di garis utama Berlin.',
          },
          { san: 'Bc5' },
          { san: 'c3', note: 'Siapkan d4 dan berikan tempat bagi Gajah b5.' },
          { san: 'O-O' },
          { san: 'O-O', note: 'Posisi seimbang kaya manuver strategis untuk Putih.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 6. QUEEN'S GAMBIT (PUTIH)
  // =========================================================================
  {
    id: 'queens-gambit',
    title: "Queen's Gambit",
    subtitle: 'Tawarkan pion c4 untuk mendominasi pusat papan',
    eco: 'D06',
    color: 'w',
    category: 'utama',
    difficulty: 'Semua Level',
    description:
      'Bukan gambit sejati karena Hitam tidak bisa mempertahankan pion c4 dengan aman. Belajar cara membongkar QGD, QGA, dan Slav Defense secara sistematis.',
    previewFen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2',
    keyIdeas: [
      'Alihkan pion d5 Hitam dari pusat menggunakan 2.c4',
      'Jika Hitam makan dxc4, rebut pusat penuh dengan e4 atau e3 + Bxc4',
      'Bangun tekanan kuat di sayap menteri (minority attack) melawan QGD',
    ],
    lines: [
      {
        id: 'qg-declined',
        name: "Queen's Gambit Declined (2...e6)",
        depth: 'essentials',
        eco: 'D30',
        moves: [
          { san: 'd4', note: 'Kuasai pusat dengan pion Menteri.' },
          { san: 'd5' },
          {
            san: 'c4',
            note: "Queen's Gambit! Mengajak Hitam menukar pion pusat d5 dengan pion sayap c4 kita.",
            arrows: [{ from: 'c4', to: 'd5' }],
          },
          { san: 'e6', note: 'Hitam menolak gambit dan menjaga d5 secara kokoh.' },
          { san: 'Nc3', note: 'Tambah tekanan langsung ke petak d5.' },
          { san: 'Nf6' },
          {
            san: 'Bg5',
            note: 'Pin Kuda f6 yang merupakan pembela utama pion d5!',
            arrows: [{ from: 'g5', to: 'd8', color: '#f59e0b' }],
          },
          { san: 'Be7' },
          { san: 'e3', note: 'Buka jalan Gajah f1 dan perkuat pusat.' },
          { san: 'O-O' },
          { san: 'Nf3', note: 'Perkembangan harmonis: semua perwira Putih mengarah ke pusat.' },
        ],
      },
      {
        id: 'qg-accepted',
        name: "Queen's Gambit Accepted (2...dxc4)",
        depth: 'essentials',
        eco: 'D20',
        moves: [
          { san: 'd4' },
          { san: 'd5' },
          { san: 'c4' },
          { san: 'dxc4', note: 'Hitam memakan pion c4.' },
          {
            san: 'Nf3',
            note: 'Mencegah e5 dari Hitam sambil mempersiapkan e3 dan Bxc4.',
          },
          { san: 'Nf6' },
          { san: 'e3', note: 'Langsung buka diagonal Gajah f1 untuk memakan kembali pion c4.' },
          { san: 'e6' },
          { san: 'Bxc4', note: 'Pion kembali dengan cepat dan Putih unggul ruang di pusat.' },
          { san: 'c5' },
          { san: 'O-O', note: 'Raja aman dan siap mendominasi permainan tengah.' },
        ],
        puzzle: {
          deviationIndex: 5,
          blunderSan: 'b5',
          punishmentSans: ['a4', 'c6', 'axb5'],
          explanation:
            'Jika Hitam serakah menjaga pion c4 dengan b5, langsung bongkar dengan a4! Struktur sayap menteri Hitam akan hancur.',
        },
      },
      {
        id: 'qg-slav',
        name: 'Melawan Slav Defense (2...c6)',
        depth: 'advanced',
        eco: 'D10',
        moves: [
          { san: 'd4' },
          { san: 'd5' },
          { san: 'c4' },
          { san: 'c6', note: 'Slav Defense: menjaga d5 tanpa menutup Gajah c8.' },
          { san: 'Nf3', note: 'Kembangkan Kuda dengan fleksibel.' },
          { san: 'Nf6' },
          { san: 'Nc3', note: 'Tekan d5 lebih keras.' },
          { san: 'dxc4' },
          {
            san: 'a4',
            note: 'Cegah b5 agar Hitam tidak bisa mempertahankan pion c4!',
            highlightSquares: ['b5'],
          },
          { san: 'Bf5' },
          { san: 'e3', note: 'Ambil balik c4 dengan Gajah f1 pada langkah berikutnya.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 7. SCOTCH GAME (PUTIH)
  // =========================================================================
  {
    id: 'scotch-game',
    title: 'Scotch Game',
    subtitle: 'Langsung buka pusat di langkah ke-3 tanpa basa-basi',
    eco: 'C45',
    color: 'w',
    category: 'utama',
    difficulty: 'Pemula',
    description:
      'Dipopulerkan kembali oleh Garry Kasparov dan Magnus Carlsen. Dengan 3.d4, Putih langsung memecah ketegangan pusat dan mendapatkan posisi terbuka yang aktif.',
    previewFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3',
    keyIdeas: [
      'Pecah pusat lebih cepat dengan 3.d4 sebelum Hitam sempat bersiap',
      'Kuasai ruang lebih luas dengan pion e4 yang tak tersaingi',
      'Kembangkan perwira cepat dan arahkan serangan ke sayap raja',
    ],
    lines: [
      {
        id: 'sc-classical',
        name: 'Scotch Classical (4...Bc5)',
        depth: 'essentials',
        eco: 'C45',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'd4', note: 'Scotch Game! Langsung menantang pion e5 Hitam.' },
          { san: 'exd4' },
          { san: 'Nxd4', note: 'Putih memegang keunggulan ruang pusat berkat pion e4.' },
          { san: 'Bc5', note: 'Hitam menyerang Kuda d4.' },
          { san: 'Be3', note: 'Jaga Kuda d4 sambil mengembangkan Gajah dan mengancam Nxc6.' },
          { san: 'Qf6' },
          { san: 'c3', note: 'Perkuat petak d4 secara permanen.' },
          { san: 'Nge7' },
          { san: 'Bc4', note: 'Kembangkan Gajah ke petak aktif dan siap rokade pendek.' },
        ],
      },
      {
        id: 'sc-schmidt',
        name: 'Scotch Schmidt (4...Nf6)',
        depth: 'advanced',
        eco: 'C45',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'Nc6' },
          { san: 'd4' },
          { san: 'exd4' },
          { san: 'Nxd4' },
          { san: 'Nf6', note: 'Hitam balik menyerang pion e4.' },
          { san: 'Nxc6', note: 'Tukar dulu di c6 sebelum mendorong e5!' },
          { san: 'bxc6' },
          { san: 'e5', note: 'Serang Kuda f6 dan rebut ruang luas di pusat.' },
          { san: 'Qe7' },
          { san: 'Qe2', note: 'Lepas pin di lajur e dan paksa Kuda f6 mundur.' },
          { san: 'Nd5' },
          { san: 'c4', note: 'Usir Kuda d5 dan kuasai papan.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 8. CARO-KANN DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'caro-kann',
    title: 'Caro-Kann Defense',
    subtitle: 'Pertahanan paling solid dan anti-jebakan melawan 1.e4',
    eco: 'B10',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Semua Level',
    description:
      'Persiapkan 2...d5 dengan dukungan 1...c6 agar Gajah petak terang c8 tidak terkurung! Sangat kokoh, minim risiko kena skakmat cepat, dan unggul di endgame.',
    previewFen: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
    keyIdeas: [
      'Dukung dorongan d5 dengan c6 agar pusat selalu terjamin',
      'Keluarkan Gajah c8 ke f5 atau g4 SEBELUM memainkan e6',
      'Serang balik rantai pion Putih menggunakan c5!',
    ],
    lines: [
      {
        id: 'ck-advance',
        name: 'Advance Variation (3.e5): Gajah f5 & Serangan c5',
        depth: 'essentials',
        eco: 'B12',
        moves: [
          { san: 'e4' },
          {
            san: 'c6',
            note: 'Caro-Kann Defense! Menyiapkan 2...d5 untuk menantang pusat e4 Putih.',
            arrows: [{ from: 'c6', to: 'd5' }],
          },
          { san: 'd4' },
          { san: 'd5', note: 'Langsung tantang pion e4 Putih.' },
          { san: 'e5', note: 'Putih mendorong maju (Advance Variation) untuk mengambil ruang.' },
          {
            san: 'Bf5',
            note: 'Keunggulan terbesar Caro-Kann dibanding French Defense: Gajah c8 keluar aktif sebelum kita main e6!',
            arrows: [{ from: 'c8', to: 'f5' }],
          },
          { san: 'Nf3' },
          { san: 'e6', note: 'Bangun rantai pion kokoh f7-e6-c6.' },
          { san: 'Be2' },
          {
            san: 'c5',
            note: 'Serang dasar rantai pion Putih di d4! Inilah sumber permainan balik utama Hitam.',
            arrows: [{ from: 'c5', to: 'd4', color: '#f59e0b' }],
          },
          { san: 'O-O' },
          { san: 'Nc6', note: 'Tambah tekanan pada d4. Hitam punya posisi super sehat.' },
        ],
      },
      {
        id: 'ck-classical',
        name: 'Classical Variation (3.Nc3 dxe4)',
        depth: 'essentials',
        eco: 'B18',
        moves: [
          { san: 'e4' },
          { san: 'c6', note: 'Masuk Caro-Kann.' },
          { san: 'd4' },
          { san: 'd5' },
          { san: 'Nc3' },
          { san: 'dxe4', note: 'Makan e4 untuk menyederhanakan pusat.' },
          { san: 'Nxe4' },
          {
            san: 'Bf5',
            note: 'Keluarkan Gajah dengan tempo menyerang Kuda e4!',
            arrows: [{ from: 'f5', to: 'e4' }],
          },
          { san: 'Ng3' },
          { san: 'Bg6', note: 'Tarik Gajah ke g6 agar tetap mengontrol diagonal h7-b1.' },
          { san: 'h4' },
          {
            san: 'h6',
            note: 'PENTING! Selalu beri petak kabur h7 untuk Gajah saat Putih mendorong h4 agar tidak terjebak oleh h5.',
            highlightSquares: ['h7'],
          },
          { san: 'Nf3' },
          { san: 'Nd7', note: 'Kembangkan Kuda ke d7 untuk mencegah Ne5 dan menyiapkan Ngf6.' },
        ],
        puzzle: {
          deviationIndex: 10,
          blunderSan: 'Nf3',
          punishmentSans: ['Nd7', 'h4', 'h6'],
          explanation:
            'Kembangkan Nd7 dulu agar siap melawan Ne5 dan segera buat ruang h6 untuk Gajah g6 bila h4 datang.',
        },
      },
      {
        id: 'ck-exchange',
        name: 'Exchange Variation (3.exd5 cxd5)',
        depth: 'essentials',
        eco: 'B13',
        moves: [
          { san: 'e4' },
          { san: 'c6' },
          { san: 'd4' },
          { san: 'd5' },
          { san: 'exd5' },
          { san: 'cxd5', note: 'Makan balik dengan pion c! Sekarang lajur c semi-terbuka menjadi milik Hitam.' },
          { san: 'Bd3' },
          { san: 'Nc6', note: 'Serang pion d4 seketika.' },
          { san: 'c3' },
          { san: 'Nf6', note: 'Kembangkan Kuda dan siapkan Bg4.' },
          { san: 'Bf4' },
          { san: 'Bg4', note: 'Aktifkan Gajah di luar rantai pion sebelum main e6.' },
        ],
      },
      {
        id: 'ck-fantasy',
        name: 'Menghadapi Fantasy Variation (3.f3)',
        depth: 'advanced',
        eco: 'B12',
        moves: [
          { san: 'e4' },
          { san: 'c6' },
          { san: 'd4' },
          { san: 'd5' },
          { san: 'f3', note: 'Fantasy Variation: Putih ingin membangun pusat raksasa tapi melemahkan diagonal e1-h4.' },
          { san: 'dxe4', note: 'Buka pusat segera untuk memanfaatkan kelemahan Raja Putih.' },
          { san: 'fxe4' },
          {
            san: 'e5',
            note: 'Pukulan balik tajam! Jika dxe5?, Qh4+! menghancurkan posisi Putih.',
            highlightSquares: ['h4'],
          },
          { san: 'Nf3' },
          { san: 'exd4', note: 'Hitam langsung mendapatkan permainan aktif yang sangat nyaman.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 9. SICILIAN DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'sicilian-defense',
    title: 'Sicilian Defense',
    subtitle: 'Senjata paling ambisius Hitam untuk menang melawan 1.e4',
    eco: 'B20',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Alih-alih meniru simetris 1...e5, Hitam langsung menciptakan posisi asimetris dengan 1...c5, menukar pion sayap dengan pion pusat d4 Putih dan menyerang balik di lajur c.',
    previewFen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
    keyIdeas: [
      'Kontrol petak d4 dari samping menggunakan pion c5',
      'Buka lajur c semi-terbuka untuk Benteng dan serangan sayap menteri',
      'Jaga keunggulan dua pion pusat (d dan e) setelah cxd4',
    ],
    lines: [
      {
        id: 'sic-dragon-accelerated',
        name: 'Open Sicilian: Accelerated Dragon (2...Nc6 & g6)',
        depth: 'essentials',
        eco: 'B35',
        moves: [
          { san: 'e4' },
          {
            san: 'c5',
            note: 'Sicilian Defense! Mencegah Putih membangun pusat d4+e4 secara gratis.',
            highlightSquares: ['d4'],
          },
          { san: 'Nf3' },
          { san: 'Nc6', note: 'Kembangkan Kuda mengontrol d4 dan e5.' },
          { san: 'd4' },
          { san: 'cxd4', note: 'Tukar pion sayap c5 kita dengan pion pusat d4 Putih!' },
          { san: 'Nxd4' },
          {
            san: 'g6',
            note: 'Accelerated Dragon! Gajah g7 akan menjadi "naga" yang menembak diagonal panjang h8-a1.',
            arrows: [{ from: 'g7', to: 'b2', color: '#f59e0b' }],
          },
          { san: 'Nc3' },
          { san: 'Bg7', note: 'Langsung tekan Kuda d4 Putih.' },
          { san: 'Be3' },
          { san: 'Nf6', note: 'Siapkan rokade pendek dan serangan balik d5.' },
        ],
      },
      {
        id: 'sic-alapin',
        name: 'Melawan Alapin (2.c3): Hantam Balik 2...d5!',
        depth: 'essentials',
        eco: 'B22',
        moves: [
          { san: 'e4' },
          { san: 'c5' },
          { san: 'c3', note: 'Putih menghindari Open Sicilian dengan Alapin (ingin d4).' },
          {
            san: 'd5',
            note: 'Jangan pasif! Langsung pukul balik pusat sebelum Putih sempat nyaman.',
          },
          { san: 'exd5' },
          { san: 'Qxd5', note: 'Menteri aktif di pusat dan tidak bisa langsung diusir oleh Nc3 karena pion c3 menghalangi!' },
          { san: 'd4' },
          { san: 'Nf6', note: 'Kembangkan Kuda cepat dan tekan d4.' },
          { san: 'Nf3' },
          { san: 'e6', note: 'Posisi seimbang penuh dinamika untuk Hitam.' },
        ],
      },
      {
        id: 'sic-closed',
        name: 'Melawan Closed Sicilian (2.Nc3)',
        depth: 'advanced',
        eco: 'B23',
        moves: [
          { san: 'e4' },
          { san: 'c5' },
          { san: 'Nc3' },
          { san: 'Nc6', note: 'Kuasai petak d4.' },
          { san: 'g3' },
          { san: 'g6', note: 'Imbangi fianchetto Putih dengan fianchetto naga di g7.' },
          { san: 'Bg2' },
          { san: 'Bg7' },
          { san: 'd3' },
          { san: 'd6', note: 'Tutup e5 lalu lanjutkan rencana ekspansi sayap menteri dengan Rb8 dan b5!' },
        ],
      },
    ],
  },

  // =========================================================================
  // 10. FRENCH DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'french-defense',
    title: 'French Defense',
    subtitle: 'Benteng pertahanan kokoh dengan serangan balik c5 & f6',
    eco: 'C00',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Kunci pusat papan lalu bongkar fondasi pion Putih di d4 menggunakan c5, Nc6, dan Qb6. Pertahanan klasik yang melatih pemahaman struktur pion tingkat tinggi.',
    previewFen: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
    keyIdeas: [
      'Langsung hantam fondasi pion Putih d4 dengan c5!',
      'Kombinasikan Nc6 + Qb6 untuk menekan d4 dan b2 sekaligus',
      'Gunakan f6 di saat tepat untuk membongkar ujung rantai pion e5',
    ],
    lines: [
      {
        id: 'fr-advance',
        name: 'French Advance (3.e5): Serangan c5 + Qb6',
        depth: 'essentials',
        eco: 'C02',
        moves: [
          { san: 'e4' },
          { san: 'e6', note: 'French Defense! Siapkan d5 untuk menantang pusat.' },
          { san: 'd4' },
          { san: 'd5' },
          { san: 'e5' },
          {
            san: 'c5',
            note: 'Langkah paling penting di French! Langsung serang fondasi rantai pion Putih di d4.',
            arrows: [{ from: 'c5', to: 'd4', color: '#f59e0b' }],
          },
          { san: 'c3' },
          { san: 'Nc6', note: 'Tambah tekanan kedua ke d4.' },
          { san: 'Nf3' },
          {
            san: 'Qb6',
            note: 'Tekanan rangkap ke d4 dan pion b2 yang tidak terjaga!',
            arrows: [
              { from: 'b6', to: 'd4', color: '#ef4444' },
              { from: 'b6', to: 'b2', color: '#f59e0b' },
            ],
          },
          { san: 'a3' },
          { san: 'c4', note: 'Kunci sayap menteri atau mainkan Nh6-f5 untuk menekan d4 lebih keras lagi.' },
        ],
      },
      {
        id: 'fr-exchange',
        name: 'French Exchange (3.exd5 exd5)',
        depth: 'essentials',
        eco: 'C01',
        moves: [
          { san: 'e4' },
          { san: 'e6' },
          { san: 'd4' },
          { san: 'd5' },
          { san: 'exd5' },
          { san: 'exd5', note: 'Sekarang Gajah c8 bebas! Masalah terbesar French Defense langsung hilang.' },
          { san: 'Nf3' },
          { san: 'Nf6' },
          { san: 'Bd3' },
          { san: 'Bd6', note: 'Kembangkan Gajah ke diagonal aktif mengincar sayap raja.' },
          { san: 'O-O' },
          { san: 'O-O', note: 'Posisi seimbang dengan perkembangan mulus untuk Hitam.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 11. SCANDINAVIAN DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'scandinavian-defense',
    title: 'Scandinavian Defense',
    subtitle: 'Langsung tantang 1.e4 dengan 1...d5 sejak langkah pertama',
    eco: 'B01',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Pemula',
    description:
      'Sangat praktis untuk pemula karena memaksa Putih masuk ke wilayahmu sejak langkah pertama. Minim teori panjang, struktur pion super padat seperti Caro-Kann.',
    previewFen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    keyIdeas: [
      'Paksa pertukaran pusat di langkah 1 dengan 1...d5',
      'Tarik Menteri dengan aman ke a5 atau d6 lalu bangun tembok c6-e6',
      'Keluarkan Gajah c8 ke f5 atau g4 sebelum menutup dengan e6',
    ],
    lines: [
      {
        id: 'scand-qa5',
        name: 'Garis Utama 2...Qxd5 3.Nc3 Qa5',
        depth: 'essentials',
        eco: 'B01',
        moves: [
          { san: 'e4' },
          { san: 'd5', note: 'Scandinavian Defense! Langsung serang e4 tanpa menunggu.' },
          { san: 'exd5' },
          { san: 'Qxd5', note: 'Makan balik pion pusat.' },
          { san: 'Nc3', note: 'Putih mengusir Menteri dengan tempo.' },
          {
            san: 'Qa5',
            note: 'Petak klasik Menteri! Menjaga tekanan pin di diagonal a5-e1 dan tetap aktif.',
          },
          { san: 'd4' },
          { san: 'Nf6', note: 'Kembangkan Kuda cepat.' },
          { san: 'Nf3' },
          { san: 'Bf5', note: 'Keluarkan Gajah di luar rantai pion sebelum main e6!' },
          { san: 'Bc4' },
          { san: 'e6', note: 'Kunci posisi. Selanjutnya c6 memberi jalan pulang bagi Menteri dan rokade.' },
        ],
      },
      {
        id: 'scand-qd6',
        name: 'Variasi Solid 3...Qd6',
        depth: 'advanced',
        eco: 'B01',
        moves: [
          { san: 'e4' },
          { san: 'd5' },
          { san: 'exd5' },
          { san: 'Qxd5' },
          { san: 'Nc3' },
          {
            san: 'Qd6',
            note: 'Variasi modern favorit banyak GM: Menteri aman di d6 dan c6 tidak terhalang.',
          },
          { san: 'd4' },
          { san: 'Nf6' },
          { san: 'Nf3' },
          { san: 'a6', note: 'Cegah Nb5 mengusir Menteri d6!' },
        ],
      },
    ],
  },

  // =========================================================================
  // 12. KING'S INDIAN DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'kings-indian',
    title: "King's Indian Defense",
    subtitle: 'Pertahanan hipermodern dinamis melawan 1.d4 dan 1.c4',
    eco: 'E60',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Biarkan Putih membangun pusat pion lebar, amankan Raja dengan fianchetto Bg7 + O-O, lalu ledakkan serangan balik di pusat (e5) dan sayap raja (f5-f4)!',
    previewFen: 'rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP2BPPP/R1BQK2R b KQ - 3 6',
    keyIdeas: [
      'Setup universal melawan 1.d4: Nf6, g6, Bg7, d6, O-O',
      'Hantam pusat Putih dengan dorongan kunci ...e5!',
      'Jika pusat terkunci (d5), luncurkan badai pion ...f5-f4 di sayap raja',
    ],
    lines: [
      {
        id: 'kid-classical',
        name: 'Setup Klasik + Serangan Balik ...e5',
        depth: 'essentials',
        eco: 'E91',
        moves: [
          { san: 'd4' },
          { san: 'Nf6', note: 'Cegah e4 langsung sambil tetap fleksibel.' },
          { san: 'c4' },
          { san: 'g6', note: 'Siapkan fianchetto Gajah naga di g7.' },
          { san: 'Nc3' },
          { san: 'Bg7', note: 'Gajah King\'s Indian: senjata utama Hitam sepanjang permainan.' },
          { san: 'e4' },
          { san: 'd6', note: 'Cegah e5 dan persiapkan dorongan balik e5 kita sendiri.' },
          { san: 'Nf3' },
          { san: 'O-O', note: 'Amankan Raja secepat mungkin!' },
          { san: 'Be2' },
          {
            san: 'e5',
            note: 'Pukulan pusat wajib di King\'s Indian! Sekarang permainan dinamis dimulai.',
            arrows: [{ from: 'e5', to: 'd4', color: '#f59e0b' }],
          },
          { san: 'O-O' },
          { san: 'Nc6', note: 'Tekan d4 agar Putih terdorong menutup pusat dengan d5.' },
        ],
      },
      {
        id: 'kid-mar-del-plata',
        name: 'Serangan Sayap Raja: Ne8 dan ...f5!',
        depth: 'advanced',
        eco: 'E97',
        moves: [
          { san: 'd4' },
          { san: 'Nf6' },
          { san: 'c4' },
          { san: 'g6' },
          { san: 'Nc3' },
          { san: 'Bg7' },
          { san: 'e4' },
          { san: 'd6' },
          { san: 'Nf3' },
          { san: 'O-O' },
          { san: 'Be2' },
          { san: 'e5' },
          { san: 'O-O' },
          { san: 'Nc6' },
          { san: 'd5', note: 'Putih menutup pusat. Ini lampu hijau untuk menyerang sayap raja!' },
          { san: 'Ne7', note: 'Pindahkan Kuda ke sayap raja (bisa menuju g6).' },
          { san: 'Ne1' },
          {
            san: 'Nd7',
            note: 'Buka jalan pion f7 untuk meluncurkan ...f5!',
            arrows: [{ from: 'f7', to: 'f5', color: '#ef4444' }],
          },
          { san: 'Be3' },
          { san: 'f5', note: 'Badai pion sayap raja dimulai! Target berikutnya adalah f4 dan g5.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 13. KING'S GAMBIT (PUTIH)
  // =========================================================================
  {
    id: 'kings-gambit',
    title: "King's Gambit",
    subtitle: 'Gambit romantik paling agresif dengan pengorbanan 2.f4!',
    eco: 'C30',
    color: 'w',
    category: 'gambit',
    difficulty: 'Menengah',
    description:
      'Tawarkan pion f4 sejak langkah ke-2 untuk mengalihkan pion e5 Hitam, membuka lajur f bagi Benteng setelah rokade, dan membangun pusat d4 + e4 yang eksplosif.',
    previewFen: 'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 2',
    keyIdeas: [
      'Alihkan pion e5 dengan 2.f4 demi menguasai pusat penuh dengan d4',
      'Buka lajur f untuk serangan cepat Benteng ke petak lemah f7',
      'Kembangkan Nf3 dulu untuk mencegah skak mengganggu Qh4+',
    ],
    lines: [
      {
        id: 'kg-accepted-nf3',
        name: "King's Gambit Accepted: 3.Nf3",
        depth: 'essentials',
        eco: 'C34',
        moves: [
          { san: 'e4', note: 'Kuasai pusat papan.' },
          { san: 'e5' },
          {
            san: 'f4',
            note: "King's Gambit! Menawarkan pion sayap demi penguasaan pusat dan lajur f terbuka.",
            arrows: [{ from: 'f4', to: 'e5', color: '#fa0' }],
          },
          { san: 'exf4', note: 'Hitam menerima gambit.' },
          {
            san: 'Nf3',
            note: 'Langkah utama! Mencegah Qh4+ sekaligus mengembangkan Kuda menuju pusat.',
            highlightSquares: ['h4'],
          },
          { san: 'd6', note: 'Hitam memperkuat pusat dan membuka Gajah c8.' },
          { san: 'Bc4', note: 'Arahkan Gajah ke f7 dan bersiap rokade pendek.' },
          { san: 'h6' },
          { san: 'd4', note: 'Rebut pusat penuh sambil membuka Gajah c1 untuk mengambil kembali pion f4.' },
        ],
      },
      {
        id: 'kg-declined-bc5',
        name: "King's Gambit Declined (2...Bc5)",
        depth: 'essentials',
        eco: 'C30',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'f4' },
          { san: 'Bc5', note: 'Hitam menolak gambit dan mencegah Putih rokade pendek.' },
          { san: 'Nf3', note: 'Kembangkan Kuda dan tekan pion e5.' },
          { san: 'd6' },
          { san: 'c3', note: 'Siapkan dorongan kuat d4 untuk memutus diagonal Gajah c5.' },
          { san: 'Nf6' },
          { san: 'd4', note: 'Rebut pusat dengan tempo atas Gajah Hitam!' },
        ],
      },
    ],
  },

  // =========================================================================
  // 14. ENGLISH OPENING (PUTIH)
  // =========================================================================
  {
    id: 'english-opening',
    title: 'English Opening',
    subtitle: 'Pembukaan sayap strategis 1.c4 penuh fleksibilitas',
    eco: 'A10',
    color: 'w',
    category: 'sistem',
    difficulty: 'Menengah',
    description:
      'Kontrol petak d5 dari samping sejak langkah pertama! Favorit para pemain posisional yang ingin menghindari teori 1.e4 e5 dan menekan diagonal panjang a1-h8 dengan Bg2.',
    previewFen: 'rnbqkbnr/pppp1ppp/8/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR b KQkq - 1 2',
    keyIdeas: [
      'Kontrol petak d5 secara permanen dengan c4, Nc3, dan Bg2',
      'Mainkan Sicilian Defense terbalik dengan keunggulan satu tempo ekstra',
      'Fleksibel berpindah ke struktur d4 atau ekspansi sayap menteri b4',
    ],
    lines: [
      {
        id: 'eng-reversed-sicilian',
        name: 'Reversed Sicilian (1.c4 e5)',
        depth: 'essentials',
        eco: 'A20',
        moves: [
          { san: 'c4', note: 'English Opening! Mengontrol petak d5 tanpa langsung membuka pusat.' },
          { san: 'e5' },
          { san: 'Nc3', note: 'Tambahkan kontrol kuat ke petak d5.' },
          { san: 'Nf6' },
          { san: 'g3', note: 'Siapkan fianchetto Gajah di g2 yang menembak diagonal panjang h1-a8.' },
          { san: 'd5' },
          { san: 'cxd5', note: 'Tukar pion sayap kita dengan pion pusat d5 Hitam!' },
          { san: 'Nxd5' },
          { san: 'Bg2', note: 'Gajah English langsung menekan Kuda d5 dan sayap menteri Hitam.' },
        ],
      },
      {
        id: 'eng-symmetrical',
        name: 'Symmetrical English (1.c4 c5)',
        depth: 'essentials',
        eco: 'A30',
        moves: [
          { san: 'c4' },
          { san: 'c5', note: 'Hitam membalas secara simetris.' },
          { san: 'Nc3' },
          { san: 'Nc6' },
          { san: 'g3', note: 'Bangun struktur fianchetto g3-Bg2 yang solid.' },
          { san: 'g6' },
          { san: 'Bg2' },
          { san: 'Bg7' },
          { san: 'Nf3', note: 'Kembangkan Kuda dan siapkan O-O lalu d3 atau d4.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 15. PETROFF DEFENSE / RUSSIAN GAME (HITAM)
  // =========================================================================
  {
    id: 'petroff-defense',
    title: 'Petroff Defense (Russian Game)',
    subtitle: 'Pertahanan serangan balik super solid melawan 1.e4 e5 2.Nf3',
    eco: 'C42',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Alih-alih pasif menjaga e5 dengan Nc6, langsung serang balik pion e4 Putih dengan 2...Nf6! Sangat kokoh, digunakan banyak Grandmaster papan atas di laga kejuaraan dunia.',
    previewFen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    keyIdeas: [
      'Langsung serang balik e4 dengan 2...Nf6',
      'Jika Putih makan 3.Nxe5, JANGAN langsung 3...Nxe4? tapi usir dulu dengan 3...d6!',
      'Dapatkan perkembangan simetris yang aman dan bebas jebakan Fried Liver',
    ],
    lines: [
      {
        id: 'pet-classical',
        name: 'Classical Attack: 3.Nxe5 d6!',
        depth: 'essentials',
        eco: 'C42',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          {
            san: 'Nf6',
            note: 'Petroff Defense! Serang balik pion e4 Putih daripada bertahan pasif.',
            arrows: [{ from: 'f6', to: 'e4', color: '#fa0' }],
          },
          { san: 'Nxe5' },
          {
            san: 'd6',
            note: 'WAJIB diingat! Usir Kuda Putih dulu sebelum mengambil balik e4 (jika 3...Nxe4?, Putih balas 4.Qe2!).',
          },
          { san: 'Nf3' },
          { san: 'Nxe4', note: 'Sekarang aman memakan kembali pion e4.' },
          { san: 'd4' },
          { san: 'd5', note: 'Kunci Kuda e4 di pusat dengan struktur pion yang sangat kokoh.' },
          { san: 'Bd3' },
          { san: 'Be7', note: 'Siapkan rokade pendek cepat dan Nc6.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 16. NIMZO-INDIAN DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'nimzo-indian',
    title: 'Nimzo-Indian Defense',
    subtitle: 'Pertahanan paling disegani melawan 1.d4 dengan pin 3...Bb4',
    eco: 'E20',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Lanjutan',
    description:
      'Kuasai petak e4 secara tidak langsung dengan menge-pin Kuda c3! Mengajarkan kontrol petak pusat, struktur pion ganda yang strategis, dan serangan balik cepat.',
    previewFen: 'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4',
    keyIdeas: [
      'Pin Kuda c3 dengan 3...Bb4 agar Putih tidak bebas mendorong e4',
      'Siap menukar Bxc3 bila menguntungkan untuk merusak struktur pion Putih',
      'Rokade cepat lalu hantam pusat dengan c5 dan d5',
    ],
    lines: [
      {
        id: 'nimzo-rubinstein',
        name: 'Rubinstein System (4.e3 O-O)',
        depth: 'essentials',
        eco: 'E46',
        moves: [
          { san: 'd4' },
          { san: 'Nf6' },
          { san: 'c4' },
          { san: 'e6', note: 'Buka jalan Gajah f8 untuk menuju b4.' },
          { san: 'Nc3' },
          {
            san: 'Bb4',
            note: 'Nimzo-Indian Defense! Pin Kuda c3 sehingga Putih kesulitan menguasai petak e4.',
            arrows: [{ from: 'b4', to: 'e1', color: '#fa0' }],
          },
          { san: 'e3' },
          { san: 'O-O', note: 'Amankan Raja lebih dulu sebelum menentukan struktur pion pusat.' },
          { san: 'Bd3' },
          { san: 'd5', note: 'Tantang pusat secara langsung dengan d5.' },
          { san: 'Nf3' },
          { san: 'c5', note: 'Tambahkan tekanan maksimal ke pusat Putih!' },
        ],
      },
    ],
  },

  // =========================================================================
  // 17. SLAV DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'slav-defense',
    title: 'Slav Defense',
    subtitle: 'Pertahanan kokoh 2...c6 melawan Queen\'s Gambit',
    eco: 'D10',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Semua Level',
    description:
      'Jaga pion d5 dengan 2...c6 sehingga Gajah c8 tetap bebas keluar ke f5 atau g4 (seperti Caro-Kann untuk 1.d4!). Sangat solid dan minim kelemahan.',
    previewFen: 'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
    keyIdeas: [
      'Pertahankan d5 dengan c6 agar Gajah petak terang c8 tidak terkurung',
      'Siap menangkap dxc4 di saat tepat diikuti b5 atau Bf5',
      'Struktur pion padat yang sangat kuat menuju permainan akhir',
    ],
    lines: [
      {
        id: 'slav-main',
        name: 'Main Line Slav (3.Nf3 Nf6 4.Nc3 dxc4)',
        depth: 'essentials',
        eco: 'D15',
        moves: [
          { san: 'd4' },
          { san: 'd5' },
          { san: 'c4' },
          { san: 'c6', note: 'Slav Defense! Menjaga d5 tanpa menutup jalur Gajah c8.' },
          { san: 'Nf3' },
          { san: 'Nf6' },
          { san: 'Nc3' },
          { san: 'dxc4', note: 'Tunggu sampai Nc3 baru makan c4 agar kita bisa mengembangkan Bf5 dengan nyaman.' },
          { san: 'a4' },
          { san: 'Bf5', note: 'Keluarkan Gajah c8 ke petak ideal f5 sebelum menutup dengan e6!' },
          { san: 'e3' },
          { san: 'e6', note: 'Tutup rantai pion kokoh dan siapkan Bb4 serta O-O.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 18. CATALAN OPENING (PUTIH)
  // =========================================================================
  {
    id: 'catalan-opening',
    title: 'Catalan Opening',
    subtitle: 'Senjata posisional favorit Juara Dunia: d4 + c4 + g3 + Bg2',
    eco: 'E00',
    color: 'w',
    category: 'sistem',
    difficulty: 'Lanjutan',
    description:
      'Gabungkan kekuatan Queen\'s Gambit dengan fianchetto Gajah g2 yang menekan diagonal panjang h1-a8 sepanjang permainan. Sangat sulit dihadapi Hitam di level menengah ke atas.',
    previewFen: 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR b KQkq - 1 4',
    keyIdeas: [
      'Gajah Catalan di g2 menekan terus-menerus sayap menteri Hitam',
      'Jangan takut mengorbankan pion c4 sementara demi inisiatif jangka panjang',
      'Kombinasikan Nf3, O-O, Qc2/Qa4 untuk mengambil balik c4 dengan posisi superior',
    ],
    lines: [
      {
        id: 'cat-open',
        name: 'Open Catalan (4...dxc4)',
        depth: 'essentials',
        eco: 'E04',
        moves: [
          { san: 'd4', note: 'Kuasai pusat dengan pion Menteri.' },
          { san: 'Nf6' },
          { san: 'c4', note: 'Tambahkan kontrol ruang sayap menteri.' },
          { san: 'e6' },
          { san: 'g3', note: 'Catalan Opening! Menyiapkan Gajah monster di diagonal panjang h1-a8.' },
          { san: 'd5' },
          { san: 'Bg2', note: 'Gajah Catalan masuk posisi. Sekarang d5 dan b7 di bawah tekanan jangka panjang.' },
          { san: 'dxc4', note: 'Open Catalan: Hitam memakan c4.' },
          { san: 'Nf3', note: 'Kembangkan Kuda cepat; pion c4 akan kita ambil kembali dengan Qa4 atau Ne5.' },
          { san: 'Be7' },
          { san: 'O-O', note: 'Amankan Raja dulu sebelum memburu pion c4.' },
          { san: 'O-O' },
          { san: 'Qc2', note: 'Serang c4 dan siapkan a4-Rd1 untuk mendominasi seluruh papan.' },
        ],
      },
      {
        id: 'cat-closed',
        name: 'Closed Catalan (4...Be7)',
        depth: 'essentials',
        eco: 'E06',
        moves: [
          { san: 'd4' },
          { san: 'Nf6' },
          { san: 'c4' },
          { san: 'e6' },
          { san: 'g3' },
          { san: 'd5' },
          { san: 'Bg2' },
          { san: 'Be7', note: 'Closed Catalan: Hitam menjaga pusat kokoh tanpa membuka diagonal g2.' },
          { san: 'Nf3' },
          { san: 'O-O' },
          { san: 'O-O', note: 'Posisi harmonis penuh tekanan strategis jangka panjang.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 19. QUEEN'S INDIAN DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'queens-indian',
    title: "Queen's Indian Defense",
    subtitle: 'Kontrol petak e4 dengan fianchetto sayap menteri 3...b6',
    eco: 'E12',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Pasangan alami Nimzo-Indian saat Putih memainkan 3.Nf3! Fianchetto Gajah di b7 mengontrol petak e4 dari kejauhan dengan struktur pion super fleksibel.',
    previewFen: 'rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 0 4',
    keyIdeas: [
      'Gajah b7 langsung menembak petak pusat e4 dan sayap raja Putih',
      'Kombinasikan Bb7, Be7, O-O, dan serangan balik c5 atau d5',
      'Sangat kokoh dan bebas kelemahan struktur pion',
    ],
    lines: [
      {
        id: 'qid-main',
        name: 'Fianchetto Variation (4.g3 Bb7)',
        depth: 'essentials',
        eco: 'E15',
        moves: [
          { san: 'd4' },
          { san: 'Nf6' },
          { san: 'c4' },
          { san: 'e6' },
          { san: 'Nf3', note: 'Putih menghindari Nimzo-Indian.' },
          { san: 'b6', note: "Queen's Indian Defense! Menyiapkan Gajah tajam di b7 mengincar e4." },
          { san: 'g3' },
          { san: 'Bb7', note: 'Gajah b7 langsung memperebutkan diagonal panjang a8-h1.' },
          { san: 'Bg2' },
          { san: 'Be7', note: 'Siapkan rokade pendek cepat dan tantangan pusat d5 atau c5.' },
          { san: 'O-O' },
          { san: 'O-O' },
        ],
      },
    ],
  },

  // =========================================================================
  // 20. GRÜNFELD DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'grunfeld-defense',
    title: 'Grünfeld Defense',
    subtitle: 'Hancurkan pusat lebar Putih dengan 3...d5! dan Gajah g7',
    eco: 'D80',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Lanjutan',
    description:
      'Senjata hipermodern favorit Garry Kasparov dan Peter Svidler! Biarkan Putih membangun pusat pion d4+e4 lalu langsung bombardir dengan Bg7, c5, Nc6, dan Qa5.',
    previewFen: 'rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4',
    keyIdeas: [
      'Langsung tantang pusat di langkah ke-3 dengan 3...d5!',
      'Tukar Nxc3 lalu hantam pusat Putih dengan c5 dan Bg7',
      'Ciptakan pion bebas di sayap menteri untuk keunggulan endgame',
    ],
    lines: [
      {
        id: 'grun-exchange',
        name: 'Exchange Variation (4.cxd5 Nxd5 5.e4)',
        depth: 'essentials',
        eco: 'D85',
        moves: [
          { san: 'd4' },
          { san: 'Nf6' },
          { san: 'c4' },
          { san: 'g6' },
          { san: 'Nc3' },
          { san: 'd5', note: 'Grünfeld Defense! Langsung memukul pusat sebelum Putih siap.' },
          { san: 'cxd5' },
          { san: 'Nxd5' },
          { san: 'e4' },
          { san: 'Nxc3', note: 'Tukar di c3 supaya c5 nanti lebih efektif menekan d4.' },
          { san: 'bxc3' },
          { san: 'Bg7', note: 'Gajah naga langsung menembak pusat d4 dan c3 Putih!' },
          { san: 'Nf3' },
          { san: 'c5', note: 'Langkah kunci Grünfeld: membongkar pusat pion Putih!' },
        ],
      },
    ],
  },

  // =========================================================================
  // 21. DUTCH DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'dutch-defense',
    title: 'Dutch Defense',
    subtitle: 'Serangan sayap raja asimetris 1...f5 melawan 1.d4',
    eco: 'A80',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Langsung rebut kontrol petak e4 dari samping dengan 1...f5! Cocok bagi pemain yang ingin menghindari posisi pasif dan langsung mengincar serangan ke Raja Putih (Leningrad / Stonewall).',
    previewFen: 'rnbqkbnr/ppppp1pp/8/5p2/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
    keyIdeas: [
      'Kuasai petak e4 sejak langkah pertama dengan 1...f5',
      'Pilih gaya Leningrad (g6-Bg7-d6) atau Stonewall (d5-e6-c6)',
      'Aktifkan Benteng f8 di lajur semi-terbuka f setelah rokade pendek',
    ],
    lines: [
      {
        id: 'dutch-leningrad',
        name: 'Leningrad Dutch (g6-Bg7)',
        depth: 'essentials',
        eco: 'A87',
        moves: [
          { san: 'd4' },
          { san: 'f5', note: 'Dutch Defense! Langsung menciptakan permainan tidak seimbang yang tajam.' },
          { san: 'g3' },
          { san: 'Nf6' },
          { san: 'Bg2' },
          { san: 'g6', note: 'Leningrad Dutch: menggabungkan f5 dengan Gajah naga di g7!' },
          { san: 'Nf3' },
          { san: 'Bg7' },
          { san: 'O-O' },
          { san: 'O-O' },
          { san: 'c4' },
          { san: 'd6', note: 'Siapkan Qe8 dan dorongan pusat kunci ...e5!' },
        ],
      },
    ],
  },

  // =========================================================================
  // 22. PIRC DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'pirc-defense',
    title: 'Pirc Defense',
    subtitle: 'Sistem King\'s Indian untuk menghadapi 1.e4 secara dinamis',
    eco: 'B07',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Biarkan Putih membangun pusat pion d4+e4 lalu serang balik dari samping dengan Nf6, g6, Bg7, O-O, dan pukulan pusat c5 atau e5!',
    previewFen: 'rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 0 4',
    keyIdeas: [
      'Setup universal melawan 1.e4: d6, Nf6, g6, Bg7, O-O',
      'Tantang pusat Putih dengan ...c5 atau ...e5 pada momen yang tepat',
      'Sangat cocok jika kamu juga memainkan King\'s Indian melawan 1.d4',
    ],
    lines: [
      {
        id: 'pirc-classical',
        name: 'Classical System (4.Nf3 Bg7)',
        depth: 'essentials',
        eco: 'B08',
        moves: [
          { san: 'e4' },
          { san: 'd6', note: 'Pirc Defense! Fleksibel dan langsung mengundang Putih melebar di pusat.' },
          { san: 'd4' },
          { san: 'Nf6', note: 'Langsung tekan pion e4 Putih.' },
          { san: 'Nc3' },
          { san: 'g6', note: 'Siapkan Gajah naga di g7.' },
          { san: 'Nf3' },
          { san: 'Bg7' },
          { san: 'Be2' },
          { san: 'O-O', note: 'Raja aman; siap menyerang balik pusat dengan c5 atau e5.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 23. ALEKHINE'S DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'alekhine-defense',
    title: "Alekhine's Defense",
    subtitle: 'Pancing pion Putih maju berlebihan dengan 1...Nf6!',
    eco: 'B02',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    description:
      'Provokasi klasik Alexander Alekhine! Serang e4 di langkah pertama agar pion-pion Putih maju terlalu jauh dan menjadi target empuk serangan balik.',
    previewFen: 'rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2',
    keyIdeas: [
      'Pancing 2.e5 lalu manuver Kuda f6-d5-b6',
      'Bongkar rantai pion Putih yang terlalu maju dengan ...d6 dan ...c5',
      'Cocok untuk mengejutkan pemain 1.e4 yang hafal teori standar',
    ],
    lines: [
      {
        id: 'alek-modern',
        name: 'Modern Variation (2.e5 Nd5 3.d4 d6)',
        depth: 'essentials',
        eco: 'B04',
        moves: [
          { san: 'e4' },
          { san: 'Nf6', note: "Alekhine's Defense! Langsung menyerang pion e4 tanpa kompromi." },
          { san: 'e5' },
          { san: 'Nd5', note: 'Kuda menduduki pusat; kalau Putih dorong c4, kita geser ke b6.' },
          { san: 'd4' },
          { san: 'd6', note: 'Langsung menggerogoti ujung rantai pion Putih di e5!' },
          { san: 'Nf3' },
          { san: 'Bg4', note: 'Pin Kuda f3 yang melindungi d4 dan e5.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 24. PHILIDOR DEFENSE (HITAM)
  // =========================================================================
  {
    id: 'philidor-defense',
    title: 'Philidor Defense',
    subtitle: 'Pertahanan kokoh dan praktis 2...d6 melawan 1.e4 e5',
    eco: 'C41',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Pemula',
    description:
      'Jaga pion e5 dengan pion d6 (menghindari seluruh teori Ruy Lopez, Italian, dan Fried Liver!). Dengan setup Hanham (Nd7 + Nf6 + Be7 + c6), posisi Hitam sangat liat dan berbahaya.',
    previewFen: 'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3',
    keyIdeas: [
      'Hindari Ruy Lopez dan Fried Liver dengan 2...d6 yang padat',
      'Setup Hanham: Nf6, Nbd7, Be7, O-O, c6 untuk mempertahankan titik kuat e5',
      'Cari serangan balik dengan ...b5 di sayap menteri atau ...f5 di sayap raja',
    ],
    lines: [
      {
        id: 'phil-hanham',
        name: 'Hanham Variation (3.d4 Nd7)',
        depth: 'essentials',
        eco: 'C41',
        moves: [
          { san: 'e4' },
          { san: 'e5' },
          { san: 'Nf3' },
          { san: 'd6', note: 'Philidor Defense! Menjaga e5 dengan kokoh dan menghindari Fried Liver.' },
          { san: 'd4' },
          { san: 'Nd7', note: 'Hanham Variation: menjaga e5 dengan Kuda agar pion pusat tetap utuh!' },
          { san: 'Bc4' },
          { san: 'c6', note: 'Cegah Ng5/Nd5 sambil memberi ruang bagi Menteri dan b5.' },
          { san: 'O-O' },
          { san: 'Be7', note: 'Posisi super solid, siap Ngf6 dan O-O.' },
        ],
      },
    ],
  },

  // =========================================================================
  // 25. RÉTI OPENING (PUTIH)
  // =========================================================================
  {
    id: 'reti-opening',
    title: 'Réti Opening',
    subtitle: 'Pembukaan hipermodern fleksibel 1.Nf3 yang mengontrol pusat dari jauh',
    eco: 'A04',
    color: 'w',
    category: 'sistem',
    difficulty: 'Menengah',
    description:
      'Kembangkan Kuda f3 lebih dulu tanpa langsung berkomitmen pada e4 atau d4! Sering bertransposisi ke Catalan, English, atau King\'s Indian Attack dengan keunggulan fleksibilitas.',
    previewFen: 'rnbqkbnr/ppp1pppp/8/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R b KQkq - 0 2',
    keyIdeas: [
      'Tunda komitmen pion pusat dengan 1.Nf3 lalu serang d5 dengan 2.c4',
      'Kombinasikan fianchetto g3 + Bg2 untuk tekanan diagonal jangka panjang',
      'Sangat cocok untuk pemain strategis yang suka mengarahkan lawan keluar dari teori hafalan',
    ],
    lines: [
      {
        id: 'reti-main',
        name: 'Réti Gambit / Main Line (1.Nf3 d5 2.c4)',
        depth: 'essentials',
        eco: 'A09',
        moves: [
          { san: 'Nf3', note: 'Réti Opening! Mengontrol e5 dan d4 secara instan dengan fleksibilitas penuh.' },
          { san: 'd5' },
          { san: 'c4', note: 'Langsung tantang pion d5 Hitam dari samping!' },
          { san: 'd4', note: 'Hitam mencoba merebut ruang pusat.' },
          { san: 'g3', note: 'Siapkan Gajah g2 untuk menghantam pusat d4 Hitam nanti.' },
          { san: 'Nc6' },
          { san: 'Bg2' },
          { san: 'e5' },
          { san: 'O-O', note: 'Amankan Raja dulu lalu bongkar pusat dengan d3 dan e3/b4!' },
        ],
      },
    ],
  },
];
