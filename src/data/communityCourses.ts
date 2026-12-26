import { Chess } from 'chess.js';
import type { Course, DepthLevel, MoveAnnotation, OpeningLine } from '../types/chess';

interface RawLineSpec {
  id: string;
  name: string;
  depth: DepthLevel;
  eco?: string;
  sans: string[];
  notes?: Record<number, string>;
}

function autoMoveNote(
  san: string,
  from: string,
  to: string,
  piece: string,
  captured: string | undefined,
  inCheck: boolean,
  isLast: boolean,
  lineName: string
): string {
  if (isLast) {
    return `Akhir variasi ${lineName}. ${
      inCheck
        ? `Langkah ${san} memberi skak telak untuk mengunci inisiatif!`
        : captured
        ? `Pertukaran ${san} di ${to} mengukuhkan keunggulan posisi.`
        : `Perwira kini terkoordinasi penuh memasuki fase middlegame.`
    }`;
  }
  if (san === 'O-O') return 'Rokade pendek: amankan Raja dan aktifkan Benteng ke pusat.';
  if (san === 'O-O-O') return 'Rokade panjang: amankan Raja di sayap menteri sambil menekan lajur d.';
  if (inCheck) return `Skak ${san} merebut tempo dan mengganggu koordinasi lawan.`;
  if (captured) return `Makan di ${to} (${san}) untuk membuka garis atau merebut materi penting.`;
  if (piece === 'p' && (to === 'e4' || to === 'd4' || to === 'e5' || to === 'd5')) {
    return `Kuasai pusat papan dengan dorongan ${san}.`;
  }
  if (piece === 'p' && (to === 'c4' || to === 'c5' || to === 'f4' || to === 'f5')) {
    return `Tantang pusat dari sayap dengan ${san}.`;
  }
  if (piece === 'n') return `Kembangkan Kuda ke ${to} (${san}) mengontrol petak kunci.`;
  if (piece === 'b') return `Tempatkan Gajah aktif di diagonal ${to} (${san}).`;
  if (piece === 'q') return `Aktifkan Menteri ke ${to} (${san}) menambah tekanan langsung.`;
  if (piece === 'r') return `Posisikan Benteng ke lajur aktif ${to} (${san}).`;
  return `Lanjutkan rencana ${lineName} dengan ${san} (${from} ke ${to}).`;
}

function buildLines(color: 'w' | 'b', specs: RawLineSpec[]): OpeningLine[] {
  return specs.map((spec) => {
    const ch = new Chess();
    const moves: MoveAnnotation[] = [];
    for (let i = 0; i < spec.sans.length; i++) {
      const mv = ch.move(spec.sans[i]);
      if (!mv) {
        throw new Error(`Illegal move "${spec.sans[i]}" at ply ${i + 1} in line "${spec.id}"`);
      }
      const customNote = spec.notes?.[i];
      const isLast = i === spec.sans.length - 1;
      const isUserMove = mv.color === color;
      moves.push({
        san: mv.san,
        note:
          customNote ??
          (isUserMove || isLast
            ? autoMoveNote(
                mv.san,
                mv.from,
                mv.to,
                mv.piece,
                mv.captured,
                ch.inCheck(),
                isLast,
                spec.name
              )
            : undefined),
      });
    }
    return {
      id: spec.id,
      name: spec.name,
      depth: spec.depth,
      eco: spec.eco,
      moves,
    };
  });
}

function fenFromSans(sans: string[]): string {
  const ch = new Chess();
  for (const s of sans) {
    if (!ch.move(s)) break;
  }
  return ch.fen();
}

export interface CommunityCuratedCourse extends Course {
  author: string;
  /** ECO names/prefixes suppressed as redundant 1-line stubs when this deep course is shown */
  replacesEcoPatterns?: string[];
}

export const COMMUNITY_CURATED_COURSES: CommunityCuratedCourse[] = [
  // =========================================================================
  // 1. ALIEN GAMBIT — 22 FULL VALIDATED VARIATIONS (Main Traps, Refutations, Deviations!)
  // =========================================================================
  {
    id: 'comm-alien-gambit',
    title: 'Alien Gambit (Caro-Kann)',
    subtitle: 'Pengorbanan Kuda 6.Nxf7!? paling liar & mematikan melawan Caro-Kann',
    eco: 'B15',
    color: 'w',
    category: 'gambit',
    difficulty: 'Semua Level',
    author: 'Komunitas · Witty_Alien Style',
    replacesEcoPatterns: ['alien gambit'],
    description:
      'Repertoar lengkap Alien Gambit (1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7!?) mencakup 22 variasi nyata: jebakan utama 7...Bg4? 8.Ne5+!, semua balasan Raja setelah 6...Kxf7, variasi penolakan 6...Qd5/Qc7, hingga deviasi awal 5...Bf5/e6 dan Bonjour Alien vs French.',
    previewFen: fenFromSans(['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7']),
    keyIdeas: [
      'Korbankan Kuda di f7 (6.Nxf7!?) untuk menyeret Raja Hitam ke pusat papan dan merebut kendali petak putih.',
      'Setelah 7.Nf3, ancaman utama adalah Ne5+ diikuti Bc4+, Qe2/Qd3, dan rokade cepat untuk membuka lajur e dan f.',
      'Hafal hukuman instan 7...Bg4? 8.Ne5+! yang langsung memenangkan kembali Gajah g4 sambil mengacak-acak Raja Hitam.',
    ],
    lines: buildLines('w', [
      {
        id: 'ag-bg4-ke8',
        name: 'Jebakan Utama: 7...Bg4? 8.Ne5+! Ke8',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Bg4', 'Ne5+', 'Ke8', 'Nxg4', 'Nxg4', 'Qxg4'],
        notes: {
          8: 'Ng5! Memancing Hitam mendorong ...h6 agar jebakan Alien Gambit aktif.',
          10: 'Nxf7!! Inilah Alien Gambit! Korbankan Kuda untuk menyeret Raja Hitam keluar dari persembunyiannya.',
          12: 'Nf3! Langkah kunci: buka jalur Bc4+ sekaligus siapkan lompatan Ne5+.',
          13: 'Kesalahan paling sering di blitz! Hitam mengira bisa memaku Kuda f3.',
          14: 'Ne5+!! Jebakan utama sukses! Kuda melompat dengan skak sambil menyerang Gajah g4 yang tak terjaga.',
          16: 'Nxg4! Materi kembali seimbang, Putih unggul 1 pion, dan Raja Hitam gagal rokade selamanya.',
          18: 'Qxg4! Menteri Putih aktif di sayap raja dengan posisi menang besar.',
        },
      },
      {
        id: 'ag-bg4-kg8',
        name: 'Jebakan Utama: 7...Bg4? 8.Ne5+! Kg8',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Bg4', 'Ne5+', 'Kg8', 'Nxg4', 'Nxg4', 'Bc4+', 'Kh7', 'Qxg4'],
        notes: {
          14: 'Ne5+! Skak ganda strategis — Gajah g4 jatuh secara paksa.',
          18: 'Bc4+! Sebelum makan di g4, sisipkan skak Gajah agar Raja Hitam makin terpojok di h7.',
          20: 'Qxg4! Putih unggul pion, pasangan Gajah, dan serangan langsung ke Raja h7.',
        },
      },
      {
        id: 'ag-e6-bd6',
        name: 'Balasan Solid 7...e6 8.Bd3 Bd6',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'e6', 'Bd3', 'Bd6', 'O-O', 'Rf8', 'Ne5+', 'Kg8', 'Qe2'],
        notes: {
          14: 'Bd3! Menargetkan petak lemah g6 dan h7 — struktur khas Alien Gambit saat Hitam menutup diagonal dengan ...e6.',
          18: 'Ne5+! Kuda menduduki pos kuat e5, memaksa Raja mundur ke g8.',
          20: 'Qe2! Menghubungkan Benteng dan siap memindahkan Menteri ke e4 mengancam skakmat di h7.',
        },
      },
      {
        id: 'ag-e6-be7',
        name: 'Balasan Pasif 7...e6 8.Bd3 Be7',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'e6', 'Bd3', 'Be7', 'Ne5+', 'Kg8', 'Bg6', 'Nbd7', 'Nf7'],
        notes: {
          16: 'Ne5+! Memaksa Raja ke g8 sambil menyiapkan invasi ke petak terang f7 dan g6.',
          18: 'Bg6! Mengunci Raja Hitam dan mengancam garpu Nf7.',
          20: 'Nf7! Garpu maut ke Menteri d8 dan Benteng h8.',
        },
      },
      {
        id: 'ag-bf5-bc4',
        name: 'Lawan 7...Bf5: Serangan 8.Bc4+ e6 9.Ne5+',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Bf5', 'Bc4+', 'e6', 'Ne5+', 'Kg8', 'O-O', 'Nbd7', 'Qe2'],
        notes: {
          14: 'Bc4+! Cek langsung untuk memaksa Hitam menutup dengan ...e6 yang melemahkan petak terang.',
          16: 'Ne5+! Kuda masuk ke pos impian dengan tempo skak.',
          20: 'Qe2! Menambah tekanan penuh ke pion lemah e6 dan siap mendorong g4/f4.',
        },
      },
      {
        id: 'ag-bf5-ne5-g4',
        name: 'Lawan 7...Bf5: Garpu Agresif 8.Ne5+ Kg8 9.Bc4+ e6 10.g4!',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Bf5', 'Ne5+', 'Kg8', 'Bc4+', 'e6', 'g4', 'Be4', 'Bxe6+', 'Kh7', 'f3'],
        notes: {
          18: 'g4! Menyerang Gajah f5 secara brutal agar pertahanan pion e6 runtuh!',
          20: 'Bxe6+! Merebut pion e6 dengan skak sambil membuka seluruh pertahanan Raja Hitam.',
          22: 'f3! Mengusir Gajah e4 dan mengunci inisiatif mematikan.',
        },
      },
      {
        id: 'ag-c5-refutation',
        name: 'Refutasi Kritis 7...c5 8.Bc4+ e6',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'c5', 'Bc4+', 'e6', 'Qe2', 'cxd4', 'O-O', 'Nc6', 'Re1'],
        notes: {
          13: '7...c5 adalah balasan terkuat menurut engine untuk menyerang balik pusat Putih.',
          14: 'Bc4+! Tetap pertahankan inisiatif dengan skak di diagonal a2-g8.',
          16: 'Qe2! Menekan pion e6 yang dipaku sehingga Hitam kesulitan menyelesaikan perkembangan.',
          20: 'Re1! Semua perwira Putih mengarah ke pion e6 yang sangat rentan.',
        },
      },
      {
        id: 'ag-qd5-trap',
        name: 'Lawan 7...Qd5: Jebakan Pin Menteri 8.Ne5+ Kg8 9.Bc4!!',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Qd5', 'Ne5+', 'Kg8', 'Bc4', 'Qxc4', 'Nxc4', 'Be6', 'Ne5'],
        notes: {
          14: 'Ne5+! Memaksa Raja ke g8 supaya diagonal a2-g8 terbuka lebar.',
          16: 'Bc4!! Memaku Menteri d5 langsung ke Raja g8 — Menteri Hitam jatuh paksa!',
          18: 'Nxc4! Putih memenangkan Menteri penuh — kemenangan instan khas Alien Gambit!',
        },
      },
      {
        id: 'ag-kg8-bc4',
        name: 'Lawan 7...Kg8: Serangan Langsung 8.Bc4+ e6',
        depth: 'essentials',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Kg8', 'Bc4+', 'e6', 'O-O', 'Bd6', 'Qe2', 'Nd5', 'Bd3'],
        notes: {
          14: 'Bc4+! Rebut diagonal krusial segera setelah Raja mundur ke g8.',
          18: 'Qe2! Memantau petak e6 dan menyiapkan transfer ke e4.',
        },
      },
      {
        id: 'ag-ke8-bd3',
        name: 'Lawan 7...Ke8: Tekanan 8.Bd3 Be6 9.O-O',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Ke8', 'Bd3', 'Be6', 'O-O', 'Nbd7', 'Re1', 'Bf7', 'c4'],
        notes: {
          14: 'Bd3! Mengincar petak lemah g6 saat Raja kembali ke e8 tanpa hak rokade.',
          18: 'Re1! Membidik Gajah e6 dan lajur e yang terbuka.',
        },
      },
      {
        id: 'ag-be6-bd3',
        name: 'Lawan 7...Be6 (Setup Solid): 8.Bd3 Kg8 9.O-O',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Be6', 'Bd3', 'Kg8', 'O-O', 'Nbd7', 'Re1', 'Bf7', 'Ne5'],
        notes: {
          13: '7...Be6 menutup diagonal a2-g8 dan menjaga petak f7/d5.',
          14: 'Bd3! Alihkan target ke petak terang g6 dan h7.',
          20: 'Ne5! Kuda mendominasi pusat dan menekan Gajah f7.',
        },
      },
      {
        id: 'ag-nbd7',
        name: 'Lawan 7...Nbd7: 8.Bc4+ e6 9.O-O Nb6 10.Bb3',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Nbd7', 'Bc4+', 'e6', 'O-O', 'Nb6', 'Bb3', 'Bd6', 'Qe2'],
        notes: {
          14: 'Bc4+! Paksa pion e6 maju sehingga Gajah c8 terkurung.',
          18: 'Bb3! Pertahankan Gajah petak terang di diagonal maut a2-g8.',
        },
      },
      {
        id: 'ag-g6',
        name: 'Lawan 7...g6 (Fianchetto): 8.Bc4+ Kg7 9.O-O',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'g6', 'Bc4+', 'Kg7', 'O-O', 'e6', 'Re1', 'Bd6', 'Ne5'],
        notes: {
          14: 'Bc4+! Dorongan ...g6 meninggalkan banyak lubang petak terang di sekitar Raja.',
          20: 'Ne5! Menekan pion g6 dan membuka jalan Menteri ke d3/g4.',
        },
      },
      {
        id: 'ag-qb6',
        name: 'Lawan 7...Qb6: 8.Bc4+ e6 9.O-O Be7 10.Ne5+',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Qb6', 'Bc4+', 'e6', 'O-O', 'Be7', 'Ne5+', 'Kg8', 'Qd3'],
        notes: {
          18: 'Ne5+! Abaikan tekanan di b2, serangan langsung ke Raja jauh lebih cepat.',
          20: 'Qd3! Mengancam Ng6 atau Qg6 menuju skakmat.',
        },
      },
      {
        id: 'ag-qa5',
        name: 'Lawan 7...Qa5+: 8.Bd2 Qd5 9.Ne5+ Kg8 10.Bc4!',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Qa5+', 'Bd2', 'Qd5', 'Ne5+', 'Kg8', 'Bc4', 'Qxc4', 'Nxc4'],
        notes: {
          14: 'Bd2! Tutup skak sambil mengusir Menteri dengan tempo.',
          18: 'Bc4!! Transposisi ke jebakan pin Menteri yang langsung memenangkan Menteri!',
          20: 'Nxc4! Menteri Hitam ludes di langkah ke-11.',
        },
      },
      {
        id: 'ag-qc7',
        name: 'Lawan 7...Qc7: 8.Bc4+ e6 9.O-O Bd6 10.Qe2',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Qc7', 'Bc4+', 'e6', 'O-O', 'Bd6', 'Qe2', 'Re8', 'Ne5+'],
        notes: {
          20: 'Ne5+! Kuda masuk pos dominan dengan dukungan penuh Gajah c4 dan Menteri e2.',
        },
      },
      {
        id: 'ag-declined-qd5',
        name: 'Alien Ditolak 6...Qd5: 7.Nxh8 Qe4+ 8.Be3',
        depth: 'advanced',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Qd5', 'Nxh8', 'Qe4+', 'Be3', 'Bf5', 'Bd3', 'Qxg2', 'Qf3'],
        notes: {
          11: 'Hitam menolak makan Kuda di f7 dan mencoba serangan balik ...Qd5.',
          12: 'Nxh8! Ambil Benteng h8 secara gratis!',
          18: 'Qf3! Memaksa pertukaran Menteri sambil mempertahankan keunggulan Benteng penuh.',
        },
      },
      {
        id: 'ag-declined-qc7',
        name: 'Alien Ditolak 6...Qc7: 7.Nxh8 Bf5 8.Bd3',
        depth: 'full',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Qc7', 'Nxh8', 'Bf5', 'Bd3', 'Bxd3', 'Qxd3'],
        notes: {
          12: 'Nxh8! Putih langsung unggul kualitas dan pion penuh.',
          16: 'Qxd3! Ancaman Qg6+ sangat kuat sementara Kuda h8 segera bebas.',
        },
      },
      {
        id: 'ag-dev-5bf5',
        name: 'Deviasi Awal 5...Bf5: 6.Ng3 Bg6 7.h4 h6 8.Nf3',
        depth: 'full',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'Bf5', 'N1f3', 'e6', 'Ne5', 'Bg6', 'h4', 'h6', 'Nxg6', 'fxg6', 'Nxe6'],
        notes: {
          9: 'Hitam tidak memancing dengan ...h6 melainkan mengembangkan Gajah ke f5.',
          12: 'Ne5! Ancam f7 dengan dua Kuda sekaligus — sangat agresif!',
          18: 'Nxe6! Merebut pion e6 dan menghancurkan struktur Hitam.',
        },
      },
      {
        id: 'ag-dev-5e6',
        name: 'Deviasi Awal 5...e6: 6.N1f3 Be7 7.Ne5',
        depth: 'full',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'e6', 'N1f3', 'h6', 'Nxf7', 'Kxf7', 'Ne5+', 'Kg8', 'Bd3'],
        notes: {
          12: 'Nxf7! Bahkan setelah ...e6, jika Hitam mendorong ...h6, pengorbanan Alien tetap berlaku!',
          14: 'Ne5+! Langsung kuasai pusat dengan tempo skak.',
        },
      },
      {
        id: 'ag-dev-5qd5',
        name: 'Deviasi Awal 5...Qd5: 6.N1f3 h6 7.c4 Qa5+ 8.Bd2',
        depth: 'full',
        eco: 'B15',
        sans: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'Qd5', 'N1f3', 'h6', 'c4', 'Qa5+', 'Bd2', 'Qc7', 'Nxf7', 'Kxf7', 'Ne5+'],
        notes: {
          12: 'c4! Usir Menteri d5 dengan tempo dan ambil ruang pusat.',
          16: 'Nxf7! Tetap sambar f7 dengan tempo luar biasa.',
        },
      },
      {
        id: 'ag-bonjour-french',
        name: 'Bonjour Alien Gambit (vs French 1.e4 e6)',
        depth: 'full',
        eco: 'C10',
        sans: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Nf6', 'Ng5', 'h6', 'Nxf7', 'Kxf7', 'Nf3', 'Bd6', 'Bd3', 'Re8', 'Ne5+', 'Kg8', 'O-O'],
        notes: {
          10: 'Nxf7!! Bonjour Alien — ide identik melawan Rubinstein French yang membiarkan 5.Ng5 h6!',
          16: 'Ne5+! Kuda masuk pusat dengan serangan tajam ke sayap raja.',
        },
      },
    ]),
  },

  // =========================================================================
  // 2. STAFFORD GAMBIT — 12 REAL ERIC ROSEN STYLE LINES
  // =========================================================================
  {
    id: 'comm-stafford-gambit',
    title: 'Stafford Gambit',
    subtitle: 'Gambit jebakan super cepat untuk Hitam melawan Petroff (3...Nc6!)',
    eco: 'C42',
    color: 'b',
    category: 'gambit',
    difficulty: 'Semua Level',
    author: 'Komunitas · Eric Rosen Style',
    replacesEcoPatterns: ['stafford gambit'],
    description:
      'Senjata blitz legendaris 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6! yang penuh jebakan skakmat ("Oh no my Queen!"), serangan Gajah c5 ke f2, dan dorongan h5-Ng4 yang menghancurkan Putih yang kurang siap.',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6']),
    keyIdeas: [
      'Korbankan pion dengan 3...Nc6 4.Nxc6 dxc6! untuk membuka kedua diagonal Gajah dan lajur d secara instan.',
      'Hafal jebakan "Oh no my Queen!" saat Putih memaku dengan Bg5 dan membiarkan ...Nxe4! 7.Bxd8 Bxf2+ 8.Ke2 Bg4#.',
      'Melawan 5.Nc3 Bc5 6.Be2, serang langsung dengan 6...h5! menyiapkan lompatan Ng4 ke f2.',
    ],
    lines: buildLines('b', [
      {
        id: 'stf-oh-no-queen',
        name: 'Jebakan "Oh No My Queen!" (5.d3 Bc5 6.Bg5)',
        depth: 'essentials',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Bg5', 'Nxe4', 'Bxd8', 'Bxf2+', 'Ke2', 'Bg4#'],
        notes: {
          5: 'Nc6!! Inilah Stafford Gambit — undang Putih makan di c6.',
          7: 'dxc6! Buka jalur Gajah c8 dan Menteri d8 dengan satu tangkapan.',
          9: 'Bc5! Mengincar petak lemah f2.',
          11: 'Nxe4!! "Oh no, my Queen!" Mengorbankan Menteri demi skakmat paksa dalam 2 langkah!',
          13: 'Bxf2+! Memaksa Raja Putih ke e2.',
          15: 'Bg4#! Skakmat indah murni dengan Gajah dan Kuda!',
        },
      },
      {
        id: 'stf-d3-be2-h5',
        name: 'Lawan 5.d3 Bc5 6.Be2 h5! (Serangan Ng4)',
        depth: 'essentials',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Be2', 'h5', 'O-O', 'Ng4', 'h3', 'Qd6'],
        notes: {
          11: 'h5! Langkah kunci Stafford: buka jalan untuk ...Ng4 dan cegah Gajah diusir dengan g4.',
          13: 'Ng4! Mengancam ...Qh4 dan serangan ke f2/h2.',
          15: 'Qd6! Mengancam skakmat ...Qh2# sekaligus menjebak Putih jika 16.hxg4?? hxg4!',
        },
      },
      {
        id: 'stf-nc3-bc5-be2',
        name: 'Lawan 5.Nc3 Bc5 6.Be2 h5! 7.O-O Ng4',
        depth: 'essentials',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'Nc3', 'Bc5', 'Be2', 'h5', 'd3', 'Ng4', 'Bxg4', 'Bxg4', 'Ne2', 'Qh4'],
        notes: {
          11: 'h5! Siapkan ...Ng4 dengan ancaman baterai ...Qd4 atau ...Qh4.',
          17: 'Qh4! Semua perwira Hitam langsung menyerbu Raja Putih.',
        },
      },
      {
        id: 'stf-nc3-bc5-bc4',
        name: 'Lawan 5.Nc3 Bc5 6.Bc4? Ng4! 7.O-O Qh4',
        depth: 'essentials',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'Nc3', 'Bc5', 'Bc4', 'Ng4', 'O-O', 'Qh4', 'h3', 'Nxf2'],
        notes: {
          11: 'Ng4! Langsung menghukum 6.Bc4 dengan ancaman ganda ke f2 dan Qh4.',
          13: 'Qh4! Mengancam Qxh2# dan Bxf2+ sekaligus.',
          15: 'Nxf2! Membongkar total pertahanan Raja Putih.',
        },
      },
      {
        id: 'stf-e5-ne4',
        name: 'Lawan 5.e5 Ne4! (Ancaman Bc5 & Qh4)',
        depth: 'essentials',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'e5', 'Ne4', 'd3', 'Bc5', 'dxe4', 'Bxf2+', 'Ke2', 'Bg4+'],
        notes: {
          9: 'Ne4! Kuda melompat agresif ke pusat, siap mengorbankan diri jika Putih serakah.',
          11: 'Bc5! Jebakan mematikan — jika 6.dxe4?? langsung jatuh Menteri d1!',
          13: 'Bxf2+! Menarik Raja ke e2 lalu 8...Bg4+ memenangkan Menteri d1!',
        },
      },
      {
        id: 'stf-e5-d4-qh4',
        name: 'Lawan 5.e5 Ne4 6.d4 Qh4!',
        depth: 'advanced',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'e5', 'Ne4', 'd4', 'Qh4', 'Be3', 'Bg4', 'Be2', 'O-O-O'],
        notes: {
          11: 'Qh4! Langsung mengancam skakmat Qxf2#.',
          15: 'O-O-O! Rokade panjang dengan perkembangan jauh unggul dan serangan lajur d.',
        },
      },
      {
        id: 'stf-f3-bc5',
        name: 'Lawan 5.f3 (Refutasi Engine): 5...Nh5 6.g3 f5 7.d3 Bc5',
        depth: 'advanced',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'f3', 'Nh5', 'g3', 'f5', 'd3', 'Bc5', 'Nc3', 'O-O'],
        notes: {
          9: 'Nh5! Manuver khas melawan 5.f3 — mengancam ...Qh4+!',
          11: 'f5! Membongkar diagonal dan lajur f setelah Putih melemahkan sayap rajanya.',
          13: 'Bc5! Aktifkan Gajah mengincar f2 dan siapkan rokade pendek.',
        },
      },
      {
        id: 'stf-bc4-bc5',
        name: 'Lawan 5.Bc4 Bc5 6.O-O Ng4',
        depth: 'advanced',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'Bc4', 'Bc5', 'O-O', 'Ng4', 'h3', 'h5', 'd3', 'Qd6'],
        notes: {
          11: 'Ng4! Ancaman Qh4 sangat berbahaya karena f2 tidak punya pelindung Kuda.',
          15: 'Qd6! Baterai maut ke h2.',
        },
      },
      {
        id: 'stf-d3-be3-ng4',
        name: 'Lawan 5.d3 Bc5 6.Be3 Bxe3 7.fxe3 Ng4',
        depth: 'full',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Be3', 'Bxe3', 'fxe3', 'Ng4', 'Qf3', 'Qg5'],
        notes: {
          13: 'Ng4! Menyerang pion lemah e3 dengan cepat.',
          15: 'Qg5! Tekanan ganda pada pion e3 dan petak terang.',
        },
      },
      {
        id: 'stf-declined-nf3',
        name: 'Stafford Ditolak 4.Nf3 Nxe4',
        depth: 'full',
        eco: 'C42',
        sans: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nf3', 'Nxe4', 'd4', 'd5', 'Bd3', 'Be7', 'O-O', 'O-O'],
        notes: {
          7: 'Nxe4! Ambil kembali pion e4 dengan posisi sangat nyaman dan simetris aktif.',
        },
      },
    ]),
  },

  // =========================================================================
  // 3. JOBAVA LONDON SYSTEM — 10 CORE + ECO EXPANSION
  // =========================================================================
  {
    id: 'comm-jobava-london',
    title: 'Jobava London System',
    subtitle: 'Hibrida tajam 1.d4 + Nc3 + Bf4 dengan ancaman garpu Nb5!',
    eco: 'D00',
    color: 'w',
    category: 'sistem',
    difficulty: 'Semua Level',
    author: 'Komunitas · GM Rapport-Jobava',
    replacesEcoPatterns: ['jobava london'],
    description:
      'Versi agresif dari London System (1.d4 d5 2.Nc3 Nf6 3.Bf4) yang langsung mengancam Nb5-Nxc7+, rokade panjang, dan badai pion g4-h4 di sayap raja.',
    previewFen: fenFromSans(['d4', 'd5', 'Nc3', 'Nf6', 'Bf4']),
    keyIdeas: [
      'Tekan petak c7 sejak langkah ke-3 dengan kombo Nc3 + Bf4 (ancaman Nb5!).',
      'Melawan ...c5, siapkan e3 atau Nb5 langsung untuk menghukum kelengahan Hitam.',
      'Sering rokade panjang (O-O-O) lalu luncurkan badai pion f3-g4-h4!',
    ],
    lines: buildLines('w', [
      {
        id: 'job-bf5-f3',
        name: 'Garis Utama vs 3...Bf5: Rencana f3 + g4',
        depth: 'essentials',
        eco: 'D00',
        sans: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'Bf5', 'f3', 'e6', 'g4', 'Bg6', 'h4', 'h6', 'e3'],
        notes: {
          4: 'Bf4! Setup khas Jobava London — siap melompat Nb5 atau dorong f3-g4.',
          6: 'f3! Persiapkan badai pion g4-h4 untuk mengusir Gajah f5.',
          8: 'g4! Rebut ruang besar di sayap raja dengan tempo.',
          10: 'h4! Mengancam h5 yang langsung menjebak Gajah g6.',
        },
      },
      {
        id: 'job-e6-nb5',
        name: 'Jebakan 3...e6?: 4.Nb5! Na6 5.e3',
        depth: 'essentials',
        eco: 'D00',
        sans: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'e6', 'Nb5', 'Na6', 'e3', 'c6', 'Nc3', 'Bd6', 'Bxd6', 'Qxd6'],
        notes: {
          6: 'Nb5! Langsung hukum 3...e6 dengan ancaman garpu Nxc7+ — memaksa Kuda Hitam ke petak pasif a6!',
        },
      },
      {
        id: 'job-c5-e3',
        name: 'Lawan 3...c5: 4.e3 cxd4 5.exd4 a6 6.Nf3',
        depth: 'essentials',
        eco: 'D00',
        sans: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'c5', 'e3', 'a6', 'Nf3', 'Nc6', 'dxc5', 'e6', 'Na4'],
        notes: {
          6: 'e3! Kokohkan d4 dan buka jalur Nb5 serta Bd3.',
          12: 'Na4! Melindungi pion ekstra c5 dan mengincar petak b6.',
        },
      },
      {
        id: 'job-a6-e3',
        name: 'Lawan 3...a6 (Anti-Nb5): 4.e3 c5 5.dxc5',
        depth: 'essentials',
        eco: 'D00',
        sans: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'a6', 'e3', 'c5', 'Nf3', 'Nc6', 'Be2', 'Bf5', 'O-O'],
        notes: {
          6: 'e3! Karena Hitam menghabiskan tempo ...a6, Putih berkembang cepat dan nyaman.',
        },
      },
      {
        id: 'job-g6-qd2',
        name: 'Lawan 3...g6 (Setup KID): 4.Qd2 Bg7 5.Bh6',
        depth: 'essentials',
        eco: 'D00',
        sans: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'g6', 'Qd2', 'Bg7', 'Bh6', 'O-O', 'O-O-O', 'c6', 'h4'],
        notes: {
          6: 'Qd2! Baterai Qd2+Bf4 untuk menukar Gajah fianchetto g7 milik Hitam.',
          10: 'O-O-O! Rokade berlawanan arah lalu hajar sayap raja dengan h4-h5.',
        },
      },
      {
        id: 'job-c6-e3',
        name: 'Lawan 3...c6 (Setup Slav): 4.e3 Bf5 5.f3',
        depth: 'advanced',
        eco: 'D00',
        sans: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'c6', 'e3', 'Bf5', 'f3', 'e6', 'g4', 'Bg6', 'h4', 'h5', 'g5'],
        notes: {
          14: 'g5! Mengusir Kuda f6 dan mendominasi seluruh sayap raja.',
        },
      },
      {
        id: 'job-vs-kid-e4',
        name: 'Lawan 1.d4 Nf6 2.Nc3 g6 3.e4! (Transposisi Pirc)',
        depth: 'advanced',
        eco: 'A45',
        sans: ['d4', 'Nf6', 'Nc3', 'g6', 'e4', 'd6', 'Be3', 'Bg7', 'Qd2', 'O-O', 'Bh6'],
        notes: {
          4: 'e4! Ketika Hitam tidak bermain ...d5, langsung rebut pusat penuh dengan e4 lalu 150 Attack!',
        },
      },
      {
        id: 'job-vs-benoni',
        name: 'Lawan 1.d4 Nf6 2.Nc3 c5 3.d5',
        depth: 'full',
        eco: 'A45',
        sans: ['d4', 'Nf6', 'Nc3', 'c5', 'd5', 'd6', 'e4', 'g6', 'Nf3', 'Bg7', 'Be2', 'O-O', 'O-O'],
        notes: {
          4: 'd5! Raih ruang pusat besar ala Benoni dengan perkembangan mulus.',
        },
      },
    ]),
  },

  // =========================================================================
  // 4. SMITH-MORRA GAMBIT (Anti-Sicilian)
  // =========================================================================
  {
    id: 'comm-smith-morra',
    title: 'Smith-Morra Gambit',
    subtitle: 'Hancurkan Sicilian Defense dengan 2.d4 cxd4 3.c3! penuh inisiatif',
    eco: 'B21',
    color: 'w',
    category: 'gambit',
    difficulty: 'Semua Level',
    author: 'Komunitas · IM Marc Esserman Style',
    description:
      'Senjata anti-Sicilian paling menakutkan: korbankan 1 pion di c3 untuk mendapatkan lajur c & d terbuka, perkembangan kilat Bc4/Nf3/Qe2/Rd1, dan serangan taktis ke petak e6 & f7.',
    previewFen: fenFromSans(['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3']),
    keyIdeas: [
      'Jangan takut kehilangan 1 pion: seluruh perwira Putih (Nf3, Bc4, O-O, Qe2, Rd1) keluar dalam 6 langkah tanpa hambatan.',
      'Hafal cara menghindari Siberian Trap (jangan buru-buru Bc4 sebelum memastikan ...Ng4 tidak membahayakan).',
      'Pengorbanan tematik Nd5! dan Bxe6! sering langsung meruntuhkan pertahanan Hitam.',
    ],
    lines: buildLines('w', [
      {
        id: 'sm-classical',
        name: 'Diterima Klasik (4...Nc6 5.Nf3 e6 6.Bc4)',
        depth: 'essentials',
        eco: 'B21',
        sans: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'e6', 'Bc4', 'a6', 'O-O', 'Nge7', 'Bg5', 'h6', 'Be3'],
        notes: {
          4: 'c3! Smith-Morra Gambit — tukar 1 pion demi keunggulan perkembangan besar.',
          10: 'Bc4! Mengincar petak f7 yang hanya dijaga Raja.',
          14: 'Bg5! Memprovokasi kelemahan di sayap raja sebelum menarik Gajah ke e3.',
        },
      },
      {
        id: 'sm-chicago',
        name: 'Chicago Defense (5...d6 6.Bc4 e6 7.O-O a6)',
        depth: 'essentials',
        eco: 'B21',
        sans: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'd6', 'Bc4', 'e6', 'O-O', 'a6', 'Qe2', 'b5', 'Bb3', 'Ra7', 'Rd1'],
        notes: {
          14: 'Qe2! Buka petak d1 untuk Benteng dan siapkan e5/Nd5.',
          18: 'Rd1! Menguasai lajur d terbuka tepat berhadapan dengan Menteri Hitam.',
        },
      },
      {
        id: 'sm-siberian-safe',
        name: 'Anti-Siberian Trap (5...e6 6.Bc4 Qc7 7.O-O Nf6 8.Qe2)',
        depth: 'essentials',
        eco: 'B21',
        sans: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'e6', 'Bc4', 'Qc7', 'O-O', 'Nf6', 'Qe2', 'Ng4', 'h3', 'Nd4', 'Nxd4', 'Qh2#'],
        notes: {
          14: 'Hati-hati! Ini pola Siberian Trap terkenal — lihat betapa berbahayanya 9.h3? saat Hitam punya ...Nd4!',
        },
      },
      {
        id: 'sm-anti-siberian-fix',
        name: 'Refutasi Siberian Trap (8.Nb5! Qb8 9.e5!)',
        depth: 'essentials',
        eco: 'B21',
        sans: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'e6', 'Bc4', 'Qc7', 'O-O', 'Nf6', 'Qe2', 'Ng4', 'Rd1', 'Bc5', 'Nd5'],
        notes: {
          16: 'Rd1! Bukan h3?! — Putih membiarkan taktik Siberian mati sambil mempersiapkan pukulan Nd5!!',
          18: 'Nd5! Pukulan taktis khas Smith-Morra yang membuka posisi Raja Hitam.',
        },
      },
      {
        id: 'sm-fianchetto',
        name: 'Lawan Fianchetto (4...g6 5.Nf3 Bg7 6.Bc4)',
        depth: 'advanced',
        eco: 'B21',
        sans: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'g6', 'Nf3', 'Bg7', 'Bc4', 'Nc6', 'e5', 'Nh6', 'O-O', 'O-O'],
        notes: {
          12: 'e5! Menutup diagonal Gajah g7 dan merebut ruang pusat besar.',
        },
      },
      {
        id: 'sm-declined-nf6',
        name: 'Morra Ditolak 3...Nf6 (Transposisi Alapin)',
        depth: 'advanced',
        eco: 'B21',
        sans: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'Nf6', 'e5', 'Nd5', 'Nf3', 'Nc6', 'cxd4', 'd6', 'Bc4'],
        notes: {
          6: 'e5! Usir Kuda f6 dengan tempo lalu ambil kembali pion d4 secara nyaman.',
        },
      },
      {
        id: 'sm-declined-d3',
        name: 'Morra Ditolak 3...d3: 4.Bxd3 Nc6 5.c4',
        depth: 'full',
        eco: 'B21',
        sans: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'd3', 'Bxd3', 'Nc6', 'Nf3', 'd6', 'O-O', 'Nf6', 'c4'],
        notes: {
          12: 'c4! Membentuk struktur Maróczy Bind yang sangat nyaman bagi Putih.',
        },
      },
    ]),
  },

  // =========================================================================
  // 5. ENGLUND GAMBIT (1.d4 e5!?)
  // =========================================================================
  {
    id: 'comm-englund-gambit',
    title: 'Englund Gambit',
    subtitle: 'Jebakan kilat 1.d4 e5!? melawan pemain London & 1.d4',
    eco: 'A40',
    color: 'b',
    category: 'gambit',
    difficulty: 'Pemula',
    author: 'Komunitas · Blitz Traps',
    description:
      'Gambit mengejutkan 1.d4 e5!? untuk menghancurkan kenyamanan pemain 1.d4 dengan jebakan utama 4.Bf4 Qb4+ 5.Bd2 Qxb2 yang sering menang Benteng atau skakmat dalam 8 langkah!',
    previewFen: fenFromSans(['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7']),
    keyIdeas: [
      'Setelah 2.dxe5 Nc6 3.Nf3 Qe7, target utama adalah memancing 4.Bf4 Qb4+! menyerang Raja, Gajah f4, dan pion b2 sekaligus.',
      'Jika 5.Bd2 Qxb2 6.Bc3?? langsung hukum dengan 6...Bb4! yang memaku Gajah ke Raja/Benteng.',
      'Ketahui juga cara main yang rapi jika Putih menolak dengan 2.d5 atau bermain teliti dengan 5.Nc3.',
    ],
    lines: buildLines('b', [
      {
        id: 'eng-main-trap',
        name: 'Jebakan Utama 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Bc3?? Bb4!',
        depth: 'essentials',
        eco: 'A40',
        sans: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7', 'Bf4', 'Qb4+', 'Bd2', 'Qxb2', 'Bc3', 'Bb4', 'Qd2', 'Bxc3', 'Qxc3', 'Qc1#'],
        notes: {
          5: 'Qe7! Menekan pion e5 sambil membuka petak b4 untuk Menteri.',
          7: 'Qb4+! Serangan tiga arah ke Raja, Gajah f4, dan pion b2!',
          9: 'Qxb2! Ancam Benteng a1 — memancing blunder klasik 6.Bc3??.',
          11: 'Bb4!! Memaku Gajah c3 secara mematikan!',
          15: 'Qc1#! Skakmat instan di langkah ke-8!',
        },
      },
      {
        id: 'eng-bc3-qd2-nxc3',
        name: 'Jebakan Utama: 6.Bc3 Bb4 7.Bxb4 Nxb4',
        depth: 'essentials',
        eco: 'A40',
        sans: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7', 'Bf4', 'Qb4+', 'Bd2', 'Qxb2', 'Bc3', 'Bb4', 'Bxb4', 'Nxb4', 'Na3', 'Qxa3'],
        notes: {
          13: 'Nxb4! Mengancam ...Nxc2+ (garpu Raja & Benteng) sekaligus ...Qxa1.',
        },
      },
      {
        id: 'eng-nc3-refutation',
        name: 'Lawan 6.Nc3 (Refutasi): 6...Bb4 7.Rb1 Qa3',
        depth: 'essentials',
        eco: 'A40',
        sans: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7', 'Bf4', 'Qb4+', 'Bd2', 'Qxb2', 'Nc3', 'Bb4', 'Rb1', 'Qa3', 'Rb3', 'Qa5'],
        notes: {
          11: 'Bb4! Tetap pin Kuda c3 dan pertahankan aktivitas perwira.',
        },
      },
      {
        id: 'eng-hartlaub',
        name: 'Hartlaub-Charlick Gambit (2...d6 3.exd6 Bxd6)',
        depth: 'essentials',
        eco: 'A40',
        sans: ['d4', 'e5', 'dxe5', 'd6', 'exd6', 'Bxd6', 'Nf3', 'Nf6', 'Nc3', 'Nc6', 'Bg5', 'h6'],
        notes: {
          3: 'd6! Variasi lebih solid dibanding 2...Nc6 — buka kedua Gajah dan berkembang super cepat.',
        },
      },
      {
        id: 'eng-soller',
        name: 'Soller Gambit (2...Nc6 3.Nf3 f6)',
        depth: 'advanced',
        eco: 'A40',
        sans: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'f6', 'exf6', 'Nxf6', 'Bg5', 'h6', 'Bh4', 'g5', 'Bg3', 'Ne4'],
        notes: {
          5: 'f6! Korbankan pion demi perkembangan cepat dan lajur f terbuka.',
        },
      },
      {
        id: 'eng-declined-d5',
        name: 'Englund Ditolak 2.d5: 2...Bc5 3.e4 d6',
        depth: 'advanced',
        eco: 'A40',
        sans: ['d4', 'e5', 'd5', 'Bc5', 'e4', 'd6', 'Nf3', 'f5', 'Nc3', 'Nf6'],
        notes: {
          7: 'f5! Serang dasar rantai pion e4 Putih segera.',
        },
      },
    ]),
  },

  // =========================================================================
  // 6. TRAXLER COUNTERATTACK
  // =========================================================================
  {
    id: 'comm-traxler',
    title: 'Traxler Counterattack',
    subtitle: 'Serangan balik 4...Bc5!! paling gila untuk menghukum Fried Liver',
    eco: 'C57',
    color: 'b',
    category: 'gambit',
    difficulty: 'Menengah',
    author: 'Komunitas · Anti-Fried Liver',
    description:
      'Ketika Putih bermain 4.Ng5 mengincar f7, abaikan ancaman itu dan lempar bom 4...Bc5!! Mengorbankan Benteng demi serangan skakmat spektakuler 5.Nxf7 Bxf2+!!',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'Bc5']),
    keyIdeas: [
      'Setelah 5.Nxf7?, balas 5...Bxf2+!! Jangan lindungi Menteri — serang Raja Putih secara brutal.',
      'Jika 6.Kxf2 Nxe4+ 7.Kg1 Qh4!, ancaman ...Qf2# memaksa Putih bertahan di ujung tanduk.',
      'Melawan 5.Bxf7+ Ke7 6.Bb3, Hitam punya posisi penuh taktik dengan ...Rf8, ...d6, dan ...Qe8-g6.',
    ],
    lines: buildLines('b', [
      {
        id: 'trx-kxf2-kg1',
        name: 'Jalur Utama 5.Nxf7 Bxf2+! 6.Kxf2 Nxe4+ 7.Kg1 Qh4',
        depth: 'essentials',
        eco: 'C57',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'Bc5', 'Nxf7', 'Bxf2+', 'Kxf2', 'Nxe4+', 'Kg1', 'Qh4', 'g3', 'Nxg3', 'Nxh8', 'Nd4'],
        notes: {
          7: 'Bc5!! Inilah Traxler Counterattack! Biarkan f7 terbuka untuk serangan balik ke f2!',
          9: 'Bxf2+!! Pengorbanan Gajah legendaris — menyeret Raja Putih ke medan perang.',
          13: 'Qh4! Mengancam skakmat ...Qf2# sekaligus menyiapkan ...Qd4+.',
          17: 'Nd4! Kuda ikut menyerang dengan ancaman garpu mematikan ...Nde2+.',
        },
      },
      {
        id: 'trx-kxf2-ke3',
        name: 'Raja ke Pusat: 6.Kxf2 Nxe4+ 7.Ke3 Qh4',
        depth: 'essentials',
        eco: 'C57',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'Bc5', 'Nxf7', 'Bxf2+', 'Kxf2', 'Nxe4+', 'Ke3', 'Qh4', 'g3', 'Nxg3', 'hxg3', 'Qd4+', 'Kf3', 'd5'],
        notes: {
          17: 'Qd4+! Memburu Raja di tengah papan sambil mengincar Gajah c4.',
          19: 'd5! Buka diagonal Gajah c8 dengan serangan skakmat tak terbendung.',
        },
      },
      {
        id: 'trx-kf1-qe7',
        name: 'Putih Menolak Gajah: 6.Kf1 Qe7 7.Nxh8 d5!',
        depth: 'essentials',
        eco: 'C57',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'Bc5', 'Nxf7', 'Bxf2+', 'Kf1', 'Qe7', 'Nxh8', 'd5', 'exd5', 'Nd4', 'd6', 'Qxd6'],
        notes: {
          11: 'Qe7! Melindungi Menteri sambil menjaga Gajah f2 dan menyiapkan ...d5!',
          13: 'd5! Membuka garis Gajah c8 untuk ...Bg4 yang mematikan.',
        },
      },
      {
        id: 'trx-bxf7-bb3',
        name: 'Refutasi Terkuat 5.Bxf7+ Ke7 6.Bb3',
        depth: 'essentials',
        eco: 'C57',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'Bc5', 'Bxf7+', 'Ke7', 'Bb3', 'Rf8', 'O-O', 'd6', 'Nc3', 'Qe8'],
        notes: {
          9: 'Ke7! Tetap tenang — Raja justru aman sementara lajur f terbuka untuk Benteng.',
          15: 'Qe8! Rencana ...Qg6 + ...h6 untuk meluncurkan serangan balik di sayap raja.',
        },
      },
      {
        id: 'trx-bxf7-bd5',
        name: 'Lawan 5.Bxf7+ Ke7 6.Bd5',
        depth: 'advanced',
        eco: 'C57',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'Bc5', 'Bxf7+', 'Ke7', 'Bd5', 'Rf8', 'O-O', 'Qe8', 'c3', 'd6'],
        notes: {
          13: 'Qe8! Siapkan manuver ke g6 dan buka potensi ...Bg4.',
        },
      },
      {
        id: 'trx-d4-d5',
        name: 'Putih Main 5.d4: 5...d5 6.exd5 Nxd4',
        depth: 'full',
        eco: 'C57',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'Bc5', 'd4', 'd5', 'exd5', 'Nxd4', 'c3', 'b5'],
        notes: {
          13: 'b5! Counter-attack aktif pada Gajah c4.',
        },
      },
    ]),
  },

  // =========================================================================
  // 7. EVANS GAMBIT (4.b4!)
  // =========================================================================
  {
    id: 'comm-evans-gambit',
    title: 'Evans Gambit',
    subtitle: 'Gambit romantis abadi Kasparov & Morphy: 4.b4! melawan Italian',
    eco: 'C51',
    color: 'w',
    category: 'gambit',
    difficulty: 'Menengah',
    author: 'Komunitas · Kasparov & Morphy',
    description:
      'Setelah 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5, korbankan pion sayap 4.b4! untuk langsung membangun pusat raksasa c3+d4 dengan tempo, membuka diagonal Ba3, dan membombardir Raja Hitam.',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4']),
    keyIdeas: [
      'Korbankan pion b4 agar c3 dan d4 hadir dengan tempo menendang Gajah Hitam.',
      'Gajah gelap di a3 (Ba3) memotong hak rokade Hitam dan mengunci posisi.',
      'Melawan Declined 4...Bb6, rebut ruang sayap menteri gratis dengan 5.a4!.',
    ],
    lines: buildLines('w', [
      {
        id: 'ev-ba5-main',
        name: 'Diterima 5...Ba5 (Garis Utama 6.d4 exd4 7.O-O)',
        depth: 'essentials',
        eco: 'C52',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4', 'exd4', 'O-O', 'Nge7', 'cxd4', 'd5', 'exd5', 'Nxd5', 'Ba3'],
        notes: {
          6: 'b4!! Evans Gambit! Pancing Gajah c5 keluar dari pusat.',
          10: 'd4! Langsung ledakkan pusat papan sementara Raja Hitam masih di e8.',
          18: 'Ba3! Langkah khas Evans Gambit — mencegah Hitam rokade pendek!',
        },
      },
      {
        id: 'ev-be7',
        name: 'Diterima 5...Be7 (Lasker Defense): 6.d4 Na5 7.Be2',
        depth: 'essentials',
        eco: 'C51',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Be7', 'd4', 'Na5', 'Be2', 'exd4', 'Qxd4', 'Nf6', 'e5'],
        notes: {
          10: 'd4! Rebut ruang pusat penuh.',
          16: 'e5! Usir Kuda f6 dan bangun serangan sayap raja.',
        },
      },
      {
        id: 'ev-bc5',
        name: 'Diterima 5...Bc5: 6.d4 exd4 7.O-O d6 8.cxd4 Bb6',
        depth: 'essentials',
        eco: 'C51',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Bc5', 'd4', 'exd4', 'O-O', 'd6', 'cxd4', 'Bb6', 'Nc3'],
        notes: {
          14: 'cxd4! Pusat pion d4+e4 Putih sangat megah dan seluruh perwira langsung aktif.',
        },
      },
      {
        id: 'ev-declined-bb6',
        name: 'Evans Ditolak 4...Bb6: 5.a4 a6 6.Nc3',
        depth: 'essentials',
        eco: 'C51',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bb6', 'a4', 'a6', 'Nc3', 'Nf6', 'Nd5'],
        notes: {
          8: 'a4! Mengancam a5 menjebak Gajah b6 sambil merebut ruang sayap menteri.',
        },
      },
      {
        id: 'ev-bd6',
        name: 'Diterima 5...Bd6: 6.d4 Nf6 7.O-O O-O 8.Re1',
        depth: 'advanced',
        eco: 'C51',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Bd6', 'd4', 'Nf6', 'O-O', 'O-O', 'Re1'],
        notes: {
          14: 'Re1! Gajah Hitam di d6 menghalangi pion d7 sehingga perkembangan Hitam sangat sesak.',
        },
      },
    ]),
  },

  // =========================================================================
  // 8. DANISH GAMBIT (3.c3!)
  // =========================================================================
  {
    id: 'comm-danish-gambit',
    title: 'Danish Gambit',
    subtitle: 'Korbankan DUA pion (3.c3 + 4.Bc4) demi dua Gajah monster',
    eco: 'C21',
    color: 'w',
    category: 'gambit',
    difficulty: 'Pemula',
    author: 'Komunitas · Double Gambit',
    description:
      'Pembukaan paling agresif untuk penggemar serangan total: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2! Dua Gajah Putih langsung menyapu seluruh sayap raja Hitam.',
    previewFen: fenFromSans(['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2']),
    keyIdeas: [
      'Dua Gajah di c4 dan b2 menciptakan baterai diagonal maut menuju f7 dan g7.',
      'Jika Hitam serakah memakan kedua pion, kembangkan Nc3, Nf3, Qb3, O-O-O secepat kilat.',
      'Melawan pengembalian pion 5...d5 6.Bxd5 Nf6 7.Bxf7+!, hafal taktik menang Menteri atau posisi dominan.',
    ],
    lines: buildLines('w', [
      {
        id: 'dan-schlechter',
        name: 'Schlechter Defense 5...d5 6.Bxd5 Nf6 7.Bxf7+!',
        depth: 'essentials',
        eco: 'C21',
        sans: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'd5', 'Bxd5', 'Nf6', 'Bxf7+', 'Kxf7', 'Qxd8', 'Bb4+', 'Qd2', 'Bxd2+', 'Nxd2'],
        notes: {
          8: 'Bxb2! Dua Gajah monster langsung membidik f7 dan g7.',
          12: 'Bxf7+! Taktik krusial yang menukar Menteri sambil menghancurkan struktur Raja Hitam.',
        },
      },
      {
        id: 'dan-bb4-nc3',
        name: 'Lawan 5...Bb4+: 6.Nc3 Nf6 7.Nge2',
        depth: 'essentials',
        eco: 'C21',
        sans: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'Bb4+', 'Nc3', 'Nf6', 'Nge2', 'O-O', 'O-O'],
        notes: {
          12: 'Nge2! Jangan biarkan struktur terpecah — rokade cepat lalu serbu sayap raja.',
        },
      },
      {
        id: 'dan-nf6-nc3',
        name: 'Lawan 5...Nf6: 6.Nc3 Bb4 7.Nge2 d6 8.O-O',
        depth: 'essentials',
        eco: 'C21',
        sans: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'Nf6', 'Nc3', 'Bb4', 'Nge2', 'd6', 'O-O', 'O-O', 'Nd5'],
        notes: {
          14: 'O-O! Amankan Raja dan hubungkan Benteng untuk menyerang sayap raja Hitam.',
          16: 'Nd5! Kuda masuk pusat mengancam merusak struktur sayap raja Hitam dengan Nxf6+.',
        },
      },
      {
        id: 'dan-declined-d5',
        name: 'Danish Ditolak 3...d5: 4.exd5 Qxd5 5.cxd4',
        depth: 'essentials',
        eco: 'C21',
        sans: ['e4', 'e5', 'd4', 'exd4', 'c3', 'd5', 'exd5', 'Qxd5', 'cxd4', 'Nc6', 'Nf3', 'Bg4', 'Be2'],
        notes: {
          8: 'cxd4! Putih mendapatkan posisi IQP super aktif dengan perkembangan lebih cepat.',
        },
      },
    ]),
  },

  // =========================================================================
  // 9. SCOTCH GAMBIT & GÖRING GAMBIT
  // =========================================================================
  {
    id: 'comm-scotch-gambit',
    title: 'Scotch & Göring Gambit',
    subtitle: 'Serangan kilat 4.Bc4 & 4.c3 setelah 1.e4 e5 2.Nf3 Nc6 3.d4 exd4',
    eco: 'C44',
    color: 'w',
    category: 'gambit',
    difficulty: 'Semua Level',
    author: 'Komunitas · Gambit 1.e4',
    description:
      'Dua senjata gambit super tajam dari Scotch Game: Scotch Gambit (4.Bc4) untuk perkembangan roket + O-O, dan Göring Gambit (4.c3!) untuk merobek pusat papan.',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4']),
    keyIdeas: [
      'Scotch Gambit 4.Bc4 langsung memburu f7 dan menghindari teori kaku Italian/Ruy Lopez.',
      'Melawan 4...Bc5 5.c3!, jika Hitam memakan 5...dxc3? langsung hajar 6.Bxf7+! Kxf7 7.Qd5+.',
      'Göring Gambit 4.c3 dxc3 5.Nxc3 memberi perkembangan gratis mirip Smith-Morra.',
    ],
    lines: buildLines('w', [
      {
        id: 'sg-bc5-c3-trap',
        name: 'Scotch Gambit: Jebakan 4...Bc5 5.c3 dxc3? 6.Bxf7+!',
        depth: 'essentials',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Bc5', 'c3', 'dxc3', 'Bxf7+', 'Kxf7', 'Qd5+', 'Kf8', 'Qxc5+'],
        notes: {
          6: 'Bc4! Scotch Gambit — prioritaskan perkembangan dan serangan ke f7.',
          10: 'Bxf7+!! Pengorbanan klasik — merebut kembali Gajah c5 dengan garpu Menteri Qd5+!',
          14: 'Qxc5+! Materi kembali seimbang sementara Raja Hitam kehilangan hak rokade.',
        },
      },
      {
        id: 'sg-nf6-e5',
        name: 'Scotch Gambit vs 4...Nf6: 5.e5! d5 6.Bb5 Ne4',
        depth: 'essentials',
        eco: 'C56',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Nf6', 'e5', 'd5', 'Bb5', 'Ne4', 'Nxd4', 'Bd7', 'Bxc6', 'bxc6', 'O-O'],
        notes: {
          8: 'e5! Dorong pion dengan tempo untuk merebut inisiatif penuh.',
          12: 'Nxd4! Pion kembali dengan struktur Hitam yang rusak di sayap menteri.',
        },
      },
      {
        id: 'sg-bb4-c3',
        name: 'Scotch Gambit vs 4...Bb4+: 5.c3 dxc3 6.O-O',
        depth: 'essentials',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Bb4+', 'c3', 'dxc3', 'O-O', 'cxb2', 'Bxb2', 'Nf6', 'Ng5'],
        notes: {
          10: 'O-O! Korbankan pion demi serangan dahsyat dengan dua Gajah dan Ng5.',
        },
      },
      {
        id: 'goring-main',
        name: 'Göring Gambit 4.c3 dxc3 5.Nxc3 Bb4 6.Bc4',
        depth: 'essentials',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'dxc3', 'Nxc3', 'Bb4', 'Bc4', 'd6', 'O-O', 'Bxc3', 'bxc3'],
        notes: {
          6: 'c3! Göring Gambit — buka semua jalur perwira dengan cepat.',
          10: 'Bc4! Mengincar f7 dan siap meluncurkan Qb3.',
        },
      },
      {
        id: 'goring-declined-d5',
        name: 'Göring Ditolak 4...d5: 5.exd5 Qxd5 6.cxd4',
        depth: 'advanced',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'c3', 'd5', 'exd5', 'Qxd5', 'cxd4', 'Bg4', 'Be2', 'Bb4+', 'Nc3'],
        notes: {
          10: 'cxd4! Permainan terbuka ideal untuk perwira Putih.',
        },
      },
    ]),
  },

  // =========================================================================
  // 10. HALLOWEEN GAMBIT (4.Nxe5!?)
  // =========================================================================
  {
    id: 'comm-halloween-gambit',
    title: 'Halloween Gambit',
    subtitle: 'Pengorbanan Kuda mengejutkan 4.Nxe5!? di Four Knights Game',
    eco: 'C47',
    color: 'w',
    category: 'gambit',
    difficulty: 'Pemula',
    author: 'Komunitas · Four Knights Shock',
    replacesEcoPatterns: ['halloween gambit'],
    description:
      'Ubah Four Knights Game yang membosankan menjadi mimpi buruk bagi Hitam! 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5!? Nxe5 5.d4 menggulung seluruh Kuda Hitam dengan gelombang pion pusat.',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Nxe5', 'Nxe5', 'd4']),
    keyIdeas: [
      'Setelah 4.Nxe5!? Nxe5 5.d4, terus dorong e5 dan f4 untuk memaksa Kuda Hitam pulang ke baris belakang.',
      'Dua pion pusat raksasa (d4+e5) memberi ruang luar biasa untuk serangan kilat Bc4/Bd3 + O-O.',
      'Jika Hitam mundur 5...Nc6 6.d5 Ne5 7.f4, Kuda Hitam terus dikejar tanpa sempat bernapas.',
    ],
    lines: buildLines('w', [
      {
        id: 'hal-ng6-e5',
        name: 'Garis Utama 5...Ng6 6.e5 Ng8 7.Bc4',
        depth: 'essentials',
        eco: 'C47',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Nxe5', 'Nxe5', 'd4', 'Ng6', 'e5', 'Ng8', 'Bc4', 'd5', 'Bxd5', 'c6', 'Bb3'],
        notes: {
          6: 'Nxe5!? Halloween Gambit! Korbankan Kuda demi badai pion pusat.',
          8: 'd4! Langsung usir Kuda e5.',
          10: 'e5! Mengusir Kuda kedua pulang ke g8 — semua perwira Hitam kembali ke petak awal!',
          12: 'Bc4! Mengincar f7 dengan keunggulan 3 tempo perkembangan.',
        },
      },
      {
        id: 'hal-nc6-d5',
        name: 'Lawan 5...Nc6: 6.d5! Ne5 7.f4 Ng6 8.e5',
        depth: 'essentials',
        eco: 'C47',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Nxe5', 'Nxe5', 'd4', 'Nc6', 'd5', 'Ne5', 'f4', 'Ng6', 'e5', 'Ng8', 'd6'],
        notes: {
          10: 'd5! Gelombang pion terus menggulung.',
          12: 'f4! Tambah ruang lagi dan dorong Kuda ke pinggir.',
          16: 'd6! Mengunci total posisi Hitam sehingga Gajah c8 tak bisa keluar.',
        },
      },
      {
        id: 'hal-bb4-dxe5',
        name: 'Lawan 5...Bb4 (Refutasi Populer): 6.dxe5 Nxe4 7.Qd4!',
        depth: 'essentials',
        eco: 'C47',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Nxe5', 'Nxe5', 'd4', 'Bb4', 'dxe5', 'Nxe4', 'Qd4', 'Bxc3+', 'bxc3', 'd5', 'exd6'],
        notes: {
          12: 'Qd4! Garpu ganda menyerang Gajah b4 dan Kuda e4 sekaligus!',
        },
      },
      {
        id: 'hal-ng6-bb4',
        name: 'Lawan 5...Ng6 6.e5 Bb4 7.exf6 Qxf6',
        depth: 'advanced',
        eco: 'C47',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Nxe5', 'Nxe5', 'd4', 'Ng6', 'e5', 'Bb4', 'exf6', 'Qxf6', 'Be2', 'O-O', 'O-O'],
        notes: {
          12: 'exf6! Materi kembali seimbang dan Putih punya pusat lebih baik.',
        },
      },
      {
        id: 'hal-declined-nxe4',
        name: 'Hitam Balas 4...Nxe4?: 5.Nxe4 Nxe5 6.d4',
        depth: 'full',
        eco: 'C47',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Nxe5', 'Nxe4', 'Nxe4', 'Nxe5', 'd4', 'Ng6', 'Bd3'],
        notes: {
          10: 'd4! Putih unggul ruang pusat dan perkembangan tanpa kehilangan apa pun.',
        },
      },
    ]),
  },

  // =========================================================================
  // 11. NAKHMANSON GAMBIT (6.Nc3!? + 7.Bxf7+!)
  // =========================================================================
  {
    id: 'comm-nakhmanson-gambit',
    title: 'Nakhmanson Gambit',
    subtitle: 'Pengorbanan Kuda + Gajah paling brutal dari Scotch Gambit (6.Nc3!? 7.Bxf7+!)',
    eco: 'C56',
    color: 'w',
    category: 'gambit',
    difficulty: 'Menengah',
    author: 'Komunitas · Brutal Tactics',
    description:
      'Dari 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Nc3!? dxc3 7.Bxf7+! Kxf7 8.Qd5+ — ledakan taktis yang membuat lawan panik di setiap langkah!',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd4', 'exd4', 'O-O', 'Nxe4', 'Nc3', 'dxc3', 'Bxf7+']),
    keyIdeas: [
      'Setelah 5.O-O Nxe4, lempar 6.Nc3!? mengundang 6...dxc3 7.Bxf7+!!.',
      'Langkah 8.Qd5+ merebut kembali Kuda e4 sambil menahan Raja Hitam di pusat papan.',
      'Re1+ dan Bg5/Rae1 melengkapi serangan skakmat terhadap Raja terbuka.',
    ],
    lines: buildLines('w', [
      {
        id: 'nak-main-ke7',
        name: 'Garis Utama 7...Kxf7 8.Qd5+ Ke7 9.Re1',
        depth: 'essentials',
        eco: 'C56',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd4', 'exd4', 'O-O', 'Nxe4', 'Nc3', 'dxc3', 'Bxf7+', 'Kxf7', 'Qd5+', 'Ke7', 'Re1', 'd6', 'Rxe4+', 'Ne5', 'Bg5+'],
        notes: {
          10: 'Nc3!! Nakhmanson Gambit! Korbankan Kuda untuk membuka seluruh jalur serangan.',
          12: 'Bxf7+!! Pengorbanan kedua yang menyeret Raja Hitam keluar.',
          14: 'Qd5+! Mengancam Kuda e4 dengan skak.',
          16: 'Re1! Lebih kuat dari langsung makan e4 — Benteng ikut menyerang pin di lajur e!',
          20: 'Bg5+! Raja Hitam terperangkap total di tengah papan.',
        },
      },
      {
        id: 'nak-ke8-re1',
        name: 'Raja Mundur 8...Ke8: 9.Re1 Be7 10.Rxe4',
        depth: 'essentials',
        eco: 'C56',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd4', 'exd4', 'O-O', 'Nxe4', 'Nc3', 'dxc3', 'Bxf7+', 'Kxf7', 'Qd5+', 'Ke8', 'Re1', 'Be7', 'Rxe4', 'd6', 'Bg5'],
        notes: {
          18: 'Rxe4! Kuda e4 jatuh sementara Gajah e7 terpin total ke Raja e8!',
          20: 'Bg5! Menambah serangan telak pada pin di lajur e.',
        },
      },
      {
        id: 'nak-kf6-qxe4',
        name: 'Raja Maju 8...Kf6??: 9.Bg5+! Nxg5 10.Qxg5+ Kf7 11.Qd5+',
        depth: 'essentials',
        eco: 'C56',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd4', 'exd4', 'O-O', 'Nxe4', 'Nc3', 'dxc3', 'Bxf7+', 'Kxf7', 'Qd5+', 'Kf6', 'Bg5+', 'Nxg5', 'Qxg5+', 'Kf7', 'Qd5+'],
        notes: {
          16: 'Bg5+!! Langsung menghancurkan Raja yang nekat maju ke f6!',
        },
      },
      {
        id: 'nak-declined-nxc3',
        name: 'Hitam Makan Kuda 6...Nxc3: 7.bxc3 Be7 8.Qd5',
        depth: 'advanced',
        eco: 'C56',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd4', 'exd4', 'O-O', 'Nxe4', 'Nc3', 'Nxc3', 'bxc3', 'Be7', 'cxd4', 'd5', 'Bd3'],
        notes: {
          12: 'bxc3! Pusat Putih terbuka lebar dengan serangan bebas di lajur e dan b.',
        },
      },
      {
        id: 'nak-declined-d5',
        name: 'Hitam Tolak 6...d5: 7.Bxd5 Nxc3 8.Bxc6+ bxc6 9.bxc3',
        depth: 'full',
        eco: 'C56',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd4', 'exd4', 'O-O', 'Nxe4', 'Nc3', 'd5', 'Bxd5', 'Nxc3', 'Bxc6+', 'bxc6', 'bxc3', 'Be7', 'Re1'],
        notes: {
          14: 'Bxc6+! Merusak total struktur pion sayap menteri Hitam dengan pion bertumpuk di lajur c.',
          18: 'Re1! Mendominasi lajur e terbuka dengan posisi sangat nyaman.',
        },
      },
    ]),
  },

  // =========================================================================
  // 12. TENNISON GAMBIT (ICBM GAMBIT)
  // =========================================================================
  {
    id: 'comm-tennison-gambit',
    title: 'Tennison Gambit (ICBM)',
    subtitle: 'Jebakan "Intercontinental Ballistic Missile" 1.Nf3 d5 2.e4! makan Menteri',
    eco: 'A06',
    color: 'w',
    category: 'gambit',
    difficulty: 'Pemula',
    author: 'Komunitas · ICBM Trap',
    replacesEcoPatterns: ['tennison gambit'],
    description:
      'Jebakan viral melawan Scandinavian / 1.Nf3 d5: 2.e4 dxe4 3.Ng5! dengan trik legendaris 5...h6?? 6.Nxf7! Kxf7 7.Bg6+! Kxg6 8.Qxd8 yang langsung menyambar Menteri Hitam!',
    previewFen: fenFromSans(['Nf3', 'd5', 'e4', 'dxe4', 'Ng5', 'Nf6', 'd3', 'exd3', 'Bxd3']),
    keyIdeas: [
      'Umpankan pion e4 lalu 3.Ng5! untuk menyerang balik e4 sekaligus mengincar f7.',
      'Jebakan ICBM: jika 5...h6?? langsung sambar 6.Nxf7! Kxf7 7.Bg6+! dan Menteri d8 jatuh!',
      'Melawan 3...Bf5 4.Nc3 Nf6 5.Qe2, Putih merebut kembali pion dengan posisi aktif Qb5+.',
    ],
    lines: buildLines('w', [
      {
        id: 'ten-icbm-trap',
        name: 'Jebakan ICBM: 5...h6?? 6.Nxf7! Kxf7 7.Bg6+!',
        depth: 'essentials',
        eco: 'A06',
        sans: ['Nf3', 'd5', 'e4', 'dxe4', 'Ng5', 'Nf6', 'd3', 'exd3', 'Bxd3', 'h6', 'Nxf7', 'Kxf7', 'Bg6+', 'Kxg6', 'Qxd8'],
        notes: {
          2: 'e4!? Tennison Gambit! Pancing Hitam makan di e4.',
          4: 'Ng5! Menekan pion e4 dan mengincar petak lemah f7.',
          10: 'Nxf7!! Rudal balistik meluncur! Garpu Menteri d8 & Benteng h8.',
          12: 'Bg6+!! Skak pengalihan — Raja wajib makan Gajah sehingga Menteri d8 tak terjaga!',
          14: 'Qxd8! Menteri Hitam ludes di langkah ke-8!',
        },
      },
      {
        id: 'ten-bf5-qe2',
        name: 'Lawan 3...Bf5: 4.Nc3 Nf6 5.Qe2 Qd4 6.Qb5+',
        depth: 'essentials',
        eco: 'A06',
        sans: ['Nf3', 'd5', 'e4', 'dxe4', 'Ng5', 'Bf5', 'Nc3', 'Nf6', 'Qe2', 'Qd4', 'Qb5+', 'Bd7', 'Qxb7', 'Bc6', 'Bb5'],
        notes: {
          8: 'Qe2! Menyerang pion e4 dan menyiapkan Qb5+.',
          10: 'Qb5+! Garpu Raja, Gajah f5, dan pion b7!',
          14: 'Bb5! Memaku Gajah c6 ke Raja/Benteng a8 — posisi menang telak.',
        },
      },
      {
        id: 'ten-qd5-d3',
        name: 'Lawan 3...Qd5: 4.d3 exd3 5.Bxd3 Qxg2? 6.Be4',
        depth: 'essentials',
        eco: 'A06',
        sans: ['Nf3', 'd5', 'e4', 'dxe4', 'Ng5', 'Qd5', 'd3', 'exd3', 'Bxd3', 'Qxg2', 'Be4', 'Qg4', 'Qxg4', 'Bxg4', 'Bxb7'],
        notes: {
          10: 'Be4! Menyelamatkan Benteng h1 sambil mengancam Bxb7 memenangkan Benteng a8!',
          14: 'Bxb7! Benteng a8 Hitam terjebak total.',
        },
      },
      {
        id: 'ten-e5-d3',
        name: 'Lawan 3...e5: 4.Nxe4 Nf6 5.Nbc3',
        depth: 'advanced',
        eco: 'A06',
        sans: ['Nf3', 'd5', 'e4', 'dxe4', 'Ng5', 'e5', 'Nxe4', 'Nf6', 'Nbc3', 'Nc6', 'Bc4'],
        notes: {
          6: 'Nxe4! Rebut pion kembali dengan perkembangan cepat.',
        },
      },
      {
        id: 'ten-f5-bc4',
        name: 'Lawan 3...f5?: 4.Bc4 Nh6 5.d3',
        depth: 'full',
        eco: 'A06',
        sans: ['Nf3', 'd5', 'e4', 'dxe4', 'Ng5', 'f5', 'Bc4', 'Nh6', 'd3', 'exd3', 'cxd3'],
        notes: {
          6: 'Bc4! Langsung menghukum kelemahan diagonal a2-g8 dengan ancaman Nf7/Bf7+.',
        },
      },
    ]),
  },

  // =========================================================================
  // 13. PONZIANI OPENING (3.c3!)
  // =========================================================================
  {
    id: 'comm-ponziani',
    title: 'Ponziani Opening',
    subtitle: 'Pembukaan anti-teori 3.c3! penuh jebakan pusat d4 yang tajam',
    eco: 'C44',
    color: 'w',
    category: 'utama',
    difficulty: 'Pemula',
    author: 'Komunitas · Practical 1.e4',
    description:
      'Pilihan cerdas di luar jalur utama: 1.e4 e5 2.Nf3 Nc6 3.c3! menyiapkan pusat kuat d4 sambil menyimpan jebakan brutal Qa4! melawan Hitam yang terlalu santai.',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nc6', 'c3']),
    keyIdeas: [
      'Tujuan utama 3.c3 adalah membangun pusat ideal d4+e4 sekaligus membuka jalur Qa4.',
      'Melawan 3...Nf6 4.d4 Nxe4 5.d5!, Kuda c6 diusir lalu Nxe5 menguasai pusat.',
      'Melawan 3...d5 4.Qa4!, pin Kuda c6 dan ancam Nxe5 secara bersamaan.',
    ],
    lines: buildLines('w', [
      {
        id: 'pon-nf6-d4',
        name: 'Jaenisch Counterattack: 3...Nf6 4.d4 Nxe4 5.d5!',
        depth: 'essentials',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'Nf6', 'd4', 'Nxe4', 'd5', 'Ne7', 'Nxe5', 'Ng6', 'Bd3'],
        notes: {
          4: 'c3! Ponziani Opening — persiapkan d4 dengan kokoh.',
          8: 'd5! Mengusir Kuda c6 agar pion e5 langsung jatuh.',
        },
      },
      {
        id: 'pon-d5-qa4',
        name: 'Lawan 3...d5: 4.Qa4! f6 5.Bb5',
        depth: 'essentials',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'd5', 'Qa4', 'f6', 'Bb5', 'Nge7', 'exd5', 'Qxd5', 'O-O'],
        notes: {
          6: 'Qa4! Memaku Kuda c6 dan langsung mengancam Nxe5!',
          8: 'Bb5! Tambah tekanan penuh pada petak c6.',
        },
      },
      {
        id: 'pon-bc5-d4',
        name: 'Lawan 3...Bc5?: 4.d4! exd4 5.cxd4 Bb4+ 6.Bd2',
        depth: 'essentials',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'Bc5', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Bd2', 'Bxd2+', 'Nbxd2'],
        notes: {
          6: 'd4! Merebut pusat penuh secara gratis dengan tempo.',
        },
      },
      {
        id: 'pon-d6-d4',
        name: 'Lawan 3...d6: 4.d4 Nf6 5.Bb5 Bd7 6.O-O',
        depth: 'advanced',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'd6', 'd4', 'Nf6', 'Bb5', 'Bd7', 'O-O', 'Be7', 'Re1'],
        notes: {
          8: 'Bb5! Posisi dominan ala Ruy Lopez tetapi Putih sudah punya d4 penuh.',
        },
      },
      {
        id: 'pon-f5-d4',
        name: 'Ponziani Countergambit 3...f5: 4.d4 fxe4 5.Nxe5',
        depth: 'full',
        eco: 'C44',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'c3', 'f5', 'd4', 'fxe4', 'Nxe5', 'Nf6', 'Bb5'],
        notes: {
          6: 'd4! Jangan makan 4.exf5? — langsung balas di pusat.',
        },
      },
    ]),
  },

  // =========================================================================
  // 14. MODERN BENONI & BENKO GAMBIT
  // =========================================================================
  {
    id: 'comm-benoni-benko',
    title: 'Modern Benoni & Benko Gambit',
    subtitle: 'Senjata dinamis Hitam melawan 1.d4: struktur asimetris & lajur a-b terbuka',
    eco: 'A57',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    author: 'Komunitas · Counterattack vs 1.d4',
    description:
      'Gabungan dua pertahanan paling agresif melawan 1.d4: Benko Gambit (3...b5!) yang memberi tekanan permanen di lajur a-b sampai endgame, dan Modern Benoni (3...e6) dengan Gajah fianchetto g7.',
    previewFen: fenFromSans(['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5']),
    keyIdeas: [
      'Dalam Benko Gambit (3...b5! 4.cxb5 a6), korbankan 1 pion untuk menguasai lajur a dan b sepanjang permainan.',
      'Gajah g7 menembak langsung diagonal panjang h8-a1 hingga petak b2 dan a1.',
      'Dalam Modern Benoni, dorongan ...b5 dan ...f5 adalah dua tuas serangan balik utama Hitam.',
    ],
    lines: buildLines('b', [
      {
        id: 'ben-benko-accepted',
        name: 'Benko Gambit Diterima (4.cxb5 a6 5.bxa6 Bxa6)',
        depth: 'essentials',
        eco: 'A59',
        sans: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5', 'cxb5', 'a6', 'bxa6', 'Bxa6', 'Nc3', 'd6', 'e4', 'Bxf1', 'Kxf1', 'g6', 'Nf3', 'Bg7'],
        notes: {
          5: 'b5!! Benko Gambit — korbankan pion sayap demi tekanan permanen di lajur a & b.',
          13: 'Bxf1! Mencabut hak rokade Putih sekaligus mengaktifkan Gajah g7.',
        },
      },
      {
        id: 'ben-benko-fianchetto',
        name: 'Benko vs Fianchetto Putih (6.Nc3 d6 7.Nf3 g6 8.g3)',
        depth: 'essentials',
        eco: 'A58',
        sans: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5', 'cxb5', 'a6', 'bxa6', 'g6', 'Nc3', 'Bxa6', 'Nf3', 'd6', 'g3', 'Bg7', 'Bg2', 'O-O'],
        notes: {
          9: 'g6! Hemat tempo dengan fianchetto cepat lalu Ra8-b8.',
        },
      },
      {
        id: 'ben-benko-declined-b6',
        name: 'Benko Ditolak 5.b6: 5...Qxb6 6.Nc3 d6',
        depth: 'essentials',
        eco: 'A57',
        sans: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5', 'cxb5', 'a6', 'b6', 'Qxb6', 'Nc3', 'd6', 'e4', 'g6'],
        notes: {
          9: 'Qxb6! Hitam merebut kembali pion tanpa kerugian apa pun dengan lajur b aktif.',
        },
      },
      {
        id: 'ben-modern-main',
        name: 'Modern Benoni Klasik (3...e6 4.Nc3 exd5 5.cxd5 d6)',
        depth: 'essentials',
        eco: 'A70',
        sans: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'e6', 'Nc3', 'exd5', 'cxd5', 'd6', 'e4', 'g6', 'Nf3', 'Bg7', 'Be2', 'O-O', 'O-O', 'Re8'],
        notes: {
          17: 'Re8! Tekan pion e4 Putih sambil menyiapkan dorongan ...a6-...b5.',
        },
      },
      {
        id: 'ben-modern-f4',
        name: 'Modern Benoni vs Four Pawns Attack (6.e4 g6 7.f4)',
        depth: 'advanced',
        eco: 'A68',
        sans: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'e6', 'Nc3', 'exd5', 'cxd5', 'd6', 'e4', 'g6', 'f4', 'Bg7', 'Nf3', 'O-O', 'Be2', 'Re8'],
        notes: {
          17: 'Re8! Langsung incar e4 untuk memancing Putih mendorong e5 terlalu dini.',
        },
      },
    ]),
  },

  // =========================================================================
  // 15. BUDAPEST GAMBIT
  // =========================================================================
  {
    id: 'comm-budapest-gambit',
    title: 'Budapest Gambit',
    subtitle: 'Kejutkan 1.d4 Nf6 2.c4 dengan 2...e5! lengkap dengan Kieninger Trap',
    eco: 'A52',
    color: 'b',
    category: 'gambit',
    difficulty: 'Pemula',
    author: 'Komunitas · Counter-Gambit',
    description:
      'Senjata praktis melawan 1.d4 Nf6 2.c4: lempar 2...e5! 3.dxe5 Ng4 untuk permainan bebas, perkembangan mulus, dan jebakan skakmat klasik Kieninger Trap (...Nd3#!).',
    previewFen: fenFromSans(['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4']),
    keyIdeas: [
      'Jebakan Kieninger: ...Bb4+, ...Qe7, ...Ngxe5, dan jika Putih mendorong a3-axb4?? maka ...Nd3#! adalah skakmat tercekik!',
      'Melawan 4.Bf4, kombinasikan ...Nc6, ...Bb4+, ...Qe7 untuk merebut kembali pion e5.',
      'Fajarowicz Variation (3...Ne4) menawarkan taktik cepat yang sangat menyebalkan di blitz.',
    ],
    lines: buildLines('b', [
      {
        id: 'bud-kieninger-trap',
        name: 'Kieninger Trap: Skakmat Tercekik 8...Nd3#!',
        depth: 'essentials',
        eco: 'A52',
        sans: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4', 'Bf4', 'Nc6', 'Nf3', 'Bb4+', 'Nbd2', 'Qe7', 'a3', 'Ngxe5', 'axb4', 'Nd3#'],
        notes: {
          3: 'e5! Budapest Gambit — langsung rebut inisiatif sejak langkah kedua.',
          9: 'Bb4+! Memaksa 6.Nbd2 yang menutup pelarian Raja Putih.',
          13: 'Ngxe5! Umpankan Gajah b4 untuk jebakan skakmat tercekik!',
          15: 'Nd3#! Skakmat indah karena pion e2 terpin oleh Menteri e7!',
        },
      },
      {
        id: 'bud-bf4-main',
        name: 'Adler/Alekhine vs 4.Bf4 Nc6 5.Nf3 Bb4+ 6.Nc3',
        depth: 'essentials',
        eco: 'A52',
        sans: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4', 'Bf4', 'Nc6', 'Nf3', 'Bb4+', 'Nc3', 'Bxc3+', 'bxc3', 'Qe7', 'Qd5', 'f6'],
        notes: {
          11: 'Bxc3+! Merusak total struktur pion sayap menteri Putih.',
          15: 'f6! Menghancurkan pion e5 dan membuka lajur f.',
        },
      },
      {
        id: 'bud-e4-nxe5',
        name: 'Lawan 4.e4 (Alekhine): 4...Nxe5 5.f4 Nec6',
        depth: 'essentials',
        eco: 'A52',
        sans: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4', 'e4', 'Nxe5', 'f4', 'Nec6', 'Be3', 'Bb4+', 'Nc3', 'Qe7'],
        notes: {
          7: 'Nxe5! Langsung ambil pion e5 lalu serang pusat Putih yang terlalu maju.',
        },
      },
      {
        id: 'bud-fajarowicz',
        name: 'Fajarowicz Variation (3...Ne4!)',
        depth: 'advanced',
        eco: 'A51',
        sans: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ne4', 'a3', 'd6', 'exd6', 'Bxd6', 'Nf3', 'Nc6'],
        notes: {
          5: 'Ne4! Variasi Fajarowicz yang mengincar ...Bb4+ dan perkembangan super cepat.',
        },
      },
    ]),
  },

  // =========================================================================
  // 16. ALBIN COUNTERGAMBIT (Lasker Trap!)
  // =========================================================================
  {
    id: 'comm-albin-countergambit',
    title: 'Albin Countergambit',
    subtitle: 'Countergambit 2...e5! melawan Queen\'s Gambit + Lasker Trap promosi Kuda!',
    eco: 'D08',
    color: 'b',
    category: 'gambit',
    difficulty: 'Pemula',
    author: 'Komunitas · Lasker Trap',
    description:
      'Balas Queen\'s Gambit secara liar dengan 1.d4 d5 2.c4 e5! Pion d4 Hitam membelah papan dua bagian dan menyimpan Lasker Trap legendaris (7...fxg1=N+! promosi menjadi Kuda!).',
    previewFen: fenFromSans(['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4']),
    keyIdeas: [
      'Pion pasak di d4 menghalangi Kuda b1 ke c3 dan menciptakan peluang taktis besar.',
      'Lasker Trap: melawan 4.e3? Bb4+ 5.Bd2 dxe3! 6.Bxb4?? exf2+ 7.Ke2 fxg1=N+!! langsung menang!',
      'Melawan 4.Nf3 Nc6, siapkan ...Bg4, ...Qd7, ...O-O-O untuk serangan balik penuh semangat.',
    ],
    lines: buildLines('b', [
      {
        id: 'alb-lasker-trap',
        name: 'Lasker Trap Legendaris (7...fxg1=N+!!)',
        depth: 'essentials',
        eco: 'D08',
        sans: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'e3', 'Bb4+', 'Bd2', 'dxe3', 'Bxb4', 'exf2+', 'Ke2', 'fxg1=N+', 'Rxg1', 'Bg4+'],
        notes: {
          5: 'd4! Pion pasak yang mencekik perkembangan sayap menteri Putih.',
          9: 'dxe3!! Mengumpankan Gajah b4 demi jebakan paling terkenal dalam sejarah catur!',
          13: 'fxg1=N+!! Promosi menjadi KUDA dengan skak — memaksa Benteng ke g1 lalu ...Bg4+ menangkap Menteri d1!',
          15: 'Bg4+! Menteri d1 Putih tak bisa diselamatkan!',
        },
      },
      {
        id: 'alb-main-g3',
        name: 'Garis Utama vs 4.Nf3 Nc6 5.g3 Be6',
        depth: 'essentials',
        eco: 'D09',
        sans: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'Nf3', 'Nc6', 'g3', 'Be6', 'Nbd2', 'Qd7', 'Bg2', 'O-O-O'],
        notes: {
          13: 'O-O-O! Rokade panjang cepat, siap mendorong ...Bh3 dan ...h5.',
        },
      },
      {
        id: 'alb-main-a3',
        name: 'Lawan 4.Nf3 Nc6 5.a3 Bg4 6.Nbd2 Qe7',
        depth: 'essentials',
        eco: 'D08',
        sans: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'Nf3', 'Nc6', 'a3', 'Bg4', 'Nbd2', 'Qe7', 'h3', 'Bxf3', 'Nxf3', 'O-O-O'],
        notes: {
          11: 'Qe7! Mengancam merebut kembali pion e5 sekaligus persiapan ...O-O-O.',
        },
      },
      {
        id: 'alb-spassky',
        name: 'Lawan 4.Nf3 Nc6 5.Nbd2 Nge7',
        depth: 'advanced',
        eco: 'D08',
        sans: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'Nf3', 'Nc6', 'Nbd2', 'Nge7', 'Nb3', 'Ng6', 'Nbxd4', 'Bb4+'],
        notes: {
          13: 'Bb4+! Aktivitas perwira Hitam sangat tajam.',
        },
      },
    ]),
  },

  // =========================================================================
  // 17. SICILIAN NAJDORF (5...a6!)
  // =========================================================================
  {
    id: 'comm-sicilian-najdorf',
    title: 'Sicilian Najdorf',
    subtitle: 'Raja dari segala pembukaan tajam: senjata Fischer, Kasparov & MVL',
    eco: 'B90',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Lanjutan',
    author: 'Komunitas · GM Repertoire',
    description:
      'Pertahanan paling ambisius di dunia catur (1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6!). Mengontrol petak b5 dan menyiapkan serangan balik mematikan ...e5 atau ...e6 + ...b5.',
    previewFen: fenFromSans(['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6']),
    keyIdeas: [
      'Langkah 5...a6 mencegah Bb5+/Nb5 sekaligus menyiapkan ekspansi ...b5 dan ...e5!',
      'Melawan English Attack (6.Be3), balas cepat dengan 6...e5 7.Nb3 Be6 8.f3 h5 atau 6...e6.',
      'Melawan 6.Bg5, struktur 6...e6 7.f4 Be7 (atau Poisoned Pawn 7...Qb6) menawarkan pertarungan hidup-mati.',
    ],
    lines: buildLines('b', [
      {
        id: 'naj-english',
        name: 'Lawan English Attack (6.Be3 e5 7.Nb3 Be6)',
        depth: 'essentials',
        eco: 'B90',
        sans: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e5', 'Nb3', 'Be6', 'f3', 'Be7', 'Qd2', 'O-O', 'O-O-O', 'Nbd7'],
        notes: {
          9: 'a6! Sicilian Najdorf — langkah paling fleksibel melawan 1.e4.',
          11: 'e5! Langsung usir Kuda d4 dan klaim ruang pusat.',
          13: 'Be6! Kendalikan petak d5 dengan kuat.',
        },
      },
      {
        id: 'naj-bg5-main',
        name: 'Lawan 6.Bg5 e6 7.f4 Be7 8.Qf3 Qc7',
        depth: 'essentials',
        eco: 'B99',
        sans: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bg5', 'e6', 'f4', 'Be7', 'Qf3', 'Qc7', 'O-O-O', 'Nbd7'],
        notes: {
          15: 'Qc7! Jalur Utama Klasik Najdorf — kendalikan e5 dan siapkan ...b5.',
        },
      },
      {
        id: 'naj-be2-e5',
        name: 'Lawan Opocensky 6.Be2 e5 7.Nb3 Be7',
        depth: 'essentials',
        eco: 'B92',
        sans: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be2', 'e5', 'Nb3', 'Be7', 'O-O', 'O-O', 'Be3', 'Be6'],
        notes: {
          17: 'Be6! Struktur klasik yang kokoh siap meluncurkan ...b5 dan ...d5.',
        },
      },
      {
        id: 'naj-bc4-e6',
        name: 'Lawan Fischer-Sozin 6.Bc4 e6 7.Bb3 b5',
        depth: 'essentials',
        eco: 'B88',
        sans: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bc4', 'e6', 'Bb3', 'b5', 'O-O', 'Be7'],
        notes: {
          11: 'e6! Tumpulkan diagonal Gajah c4 seketika.',
          13: 'b5! Rebut ruang sayap menteri dan siapkan ...Bb7.',
        },
      },
      {
        id: 'naj-h3-adams',
        name: 'Lawan Adams Attack 6.h3 e5 7.Nde2 h5',
        depth: 'advanced',
        eco: 'B90',
        sans: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'h3', 'e5', 'Nde2', 'h5', 'g3', 'Be6'],
        notes: {
          13: 'h5! Hentikan g4 Putih sebelum sempat dimulai.',
        },
      },
    ]),
  },

  // =========================================================================
  // 18. SICILIAN ACCELERATED DRAGON
  // =========================================================================
  {
    id: 'comm-accelerated-dragon',
    title: 'Sicilian Accelerated Dragon',
    subtitle: 'Gajah Dragon g7 super cepat + ancaman dorongan ...d5 dalam satu langkah!',
    eco: 'B35',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    author: 'Komunitas · Rapid Favorite',
    description:
      'Versi praktis dan hemat teori dari Sicilian Dragon (1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6!): hindari Yugoslav Attack sambil menyimpan ledakan ...d5 dalam satu tempo.',
    previewFen: fenFromSans(['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'g6']),
    keyIdeas: [
      'Tanpa bermain ...d6 lebih dulu, Hitam mengancam langsung memecah pusat dengan ...d5! dalam 1 langkah.',
      'Gajah g7 adalah monster diagonal panjang yang menekan d4, c3, dan b2.',
      'Melawan Maróczy Bind (5.c4), selesaikan ...Bg7, ...Nf6, ...d6, ...O-O lalu pecah dengan ...b5 atau ...f5.',
    ],
    lines: buildLines('b', [
      {
        id: 'adr-classical',
        name: 'Lawan Classical 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O',
        depth: 'essentials',
        eco: 'B35',
        sans: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'g6', 'Nc3', 'Bg7', 'Be3', 'Nf6', 'Bc4', 'O-O', 'Bb3', 'd6', 'f3', 'Bd7'],
        notes: {
          7: 'g6! Accelerated Dragon — langsung fianchetto Gajah tanpa ...d6.',
          13: 'O-O! Jika Putih mencoba 8.Qd2? langsung ada taktik 8...Ng4!',
        },
      },
      {
        id: 'adr-yugoslav-trap',
        name: 'Taktik Anti-Yugoslav: 7.Bc4 O-O 8.f3 Qb6!',
        depth: 'essentials',
        eco: 'B35',
        sans: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'g6', 'Nc3', 'Bg7', 'Be3', 'Nf6', 'Bc4', 'O-O', 'f3', 'Qb6', 'Bb3', 'Nxe4'],
        notes: {
          15: 'Qb6! Memanfaatkan fakta Putih belum menarik Gajah c4 ke b3 — langsung incar d4 & b2!',
          17: 'Nxe4!! Taktik klasik Accelerated Dragon yang membuka diagonal Gajah g7!',
        },
      },
      {
        id: 'adr-maroczy',
        name: 'Lawan Maróczy Bind (5.c4 Bg7 6.Be3 Nf6 7.Nc3 O-O)',
        depth: 'essentials',
        eco: 'B36',
        sans: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'g6', 'c4', 'Bg7', 'Be3', 'Nf6', 'Nc3', 'O-O', 'Be2', 'd6', 'O-O', 'Bd7'],
        notes: {
          13: 'O-O! Selesaikan perkembangan sebelum membalas dengan ...Nxd4 dan ...Bc6.',
        },
      },
      {
        id: 'adr-rossolimo',
        name: 'Lawan Rossolimo 3.Bb5 g6 4.O-O Bg7',
        depth: 'advanced',
        eco: 'B31',
        sans: ['e4', 'c5', 'Nf3', 'Nc6', 'Bb5', 'g6', 'O-O', 'Bg7', 'c3', 'Nf6', 'Re1', 'O-O', 'd4', 'd5'],
        notes: {
          13: 'd5! Langsung counter-attack di pusat.',
        },
      },
    ]),
  },

  // =========================================================================
  // 19. SICILIAN KAN (4...a6!)
  // =========================================================================
  {
    id: 'comm-sicilian-kan',
    title: 'Sicilian Kan',
    subtitle: 'Pertahanan fleksibel 2...e6 + 4...a6 ala GM Luka Budisavljevic',
    eco: 'B42',
    color: 'b',
    category: 'pertahanan',
    difficulty: 'Menengah',
    author: 'Komunitas · GM Style',
    description:
      'Sicilian yang sangat ulet, minim hafalan paksaan, dan kaya counterplay (1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 a6). Cocok bagi pemain yang suka mengungguli lawan di middlegame.',
    previewFen: fenFromSans(['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'a6']),
    keyIdeas: [
      'Dengan 4...a6, Hitam langsung menjaga petak b5 dan menyiapkan struktur Hedgehog (...b6, ...Bb7, ...Qc7, ...d6).',
      'Melawan 5.Bd3, pilih 5...Bc5! atau 5...Nf6 dengan aktivitas perwira instan.',
      'Jangan takut Maróczy Bind (5.c4): Hitam membalas dengan ...Nf6, ...Qc7, ...Bb4+.',
    ],
    lines: buildLines('b', [
      {
        id: 'kan-bd3-bc5',
        name: 'Lawan 5.Bd3 Bc5! 6.Nb3 Ba7',
        depth: 'essentials',
        eco: 'B42',
        sans: ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'a6', 'Bd3', 'Bc5', 'Nb3', 'Ba7', 'O-O', 'Nc6', 'Qe2', 'Nge7'],
        notes: {
          9: 'Bc5! Aktifkan Gajah langsung menyerang Kuda d4 sebelum terkurung.',
          11: 'Ba7! Gajah sangat aman dan kuat di diagonal g1-a7.',
        },
      },
      {
        id: 'kan-nc3-qc7',
        name: 'Lawan 5.Nc3 Qc7 6.Bd3 Nf6 7.O-O b5',
        depth: 'essentials',
        eco: 'B43',
        sans: ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'a6', 'Nc3', 'Qc7', 'Bd3', 'Nf6', 'O-O', 'b5', 'Re1', 'd6'],
        notes: {
          13: 'b5! Ekspansi sayap menteri khas Sicilian Kan.',
        },
      },
      {
        id: 'kan-c4-nf6',
        name: 'Lawan Maróczy 5.c4 Nf6 6.Nc3 Bb4',
        depth: 'essentials',
        eco: 'B41',
        sans: ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'a6', 'c4', 'Nf6', 'Nc3', 'Bb4', 'Bd3', 'Nc6', 'Bc2', 'Qc7'],
        notes: {
          11: 'Bb4! Pin Kuda c3 dan langsung menekan pion e4.',
        },
      },
      {
        id: 'kan-be2-nf6',
        name: 'Lawan 5.Be2 Nf6 6.Nc3 Qc7 7.O-O b5',
        depth: 'advanced',
        eco: 'B42',
        sans: ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'a6', 'Be2', 'Nf6', 'Nc3', 'Qc7', 'O-O', 'b5', 'Bf3', 'Bb7'],
        notes: {
          15: 'Bb7! Tekanan penuh sepanjang diagonal h1-a8.',
        },
      },
    ]),
  },

  // =========================================================================
  // 20. TROMPOWSKY ATTACK (1.d4 Nf6 2.Bg5!)
  // =========================================================================
  {
    id: 'comm-trompowsky',
    title: 'Trompowsky Attack',
    subtitle: 'Sidestep semua Indian Defense sejak langkah ke-2 dengan 2.Bg5!',
    eco: 'A45',
    color: 'w',
    category: 'sistem',
    difficulty: 'Menengah',
    author: 'Komunitas · GM Julian Hodgson Style',
    description:
      'Lelah menghafal teori Nimzo-Indian, Grünfeld, dan King\'s Indian? Mainkan 1.d4 Nf6 2.Bg5! dan paksa Hitam masuk ke medan tempurmu sendiri sejak langkah kedua.',
    previewFen: fenFromSans(['d4', 'Nf6', 'Bg5']),
    keyIdeas: [
      'Langsung ancam merusak struktur pion Hitam dengan Bxf6.',
      'Melawan 2...Ne4, tarik ke 3.Bf4 atau 3.h4 (Raptor Variation) untuk permainan super tajam.',
      'Melawan 2...e6, mainkan 3.e4! mengambil pusat penuh layaknya 1.e4.',
    ],
    lines: buildLines('w', [
      {
        id: 'trm-ne4-bf4',
        name: 'Lawan 2...Ne4: 3.Bf4 c5 4.f3 Qa5+ 5.c3',
        depth: 'essentials',
        eco: 'A45',
        sans: ['d4', 'Nf6', 'Bg5', 'Ne4', 'Bf4', 'c5', 'f3', 'Qa5+', 'c3', 'Nf6', 'd5', 'Qb6', 'Bc1'],
        notes: {
          2: 'Bg5! Trompowsky Attack — langsung menguji Kuda f6.',
          6: 'f3! Tendang Kuda e4 dan kuasai pusat dengan d5/e4.',
        },
      },
      {
        id: 'trm-e6-e4',
        name: 'Lawan 2...e6: 3.e4! h6 4.Bxf6 Qxf6 5.Nc3',
        depth: 'essentials',
        eco: 'A45',
        sans: ['d4', 'Nf6', 'Bg5', 'e6', 'e4', 'h6', 'Bxf6', 'Qxf6', 'Nc3', 'd6', 'Qd2', 'g5', 'O-O-O'],
        notes: {
          4: 'e4! Pusat penuh + ruang ekstra melawan ...e6.',
        },
      },
      {
        id: 'trm-d5-bxf6',
        name: 'Lawan 2...d5: 3.Bxf6 exf6 4.e3 Bd6 5.c4',
        depth: 'essentials',
        eco: 'A45',
        sans: ['d4', 'Nf6', 'Bg5', 'd5', 'Bxf6', 'exf6', 'e3', 'Bd6', 'c4', 'dxc4', 'Bxc4', 'O-O', 'Nc3'],
        notes: {
          4: 'Bxf6! Rusak struktur pion sayap raja Hitam dan main posisional dengan c4.',
        },
      },
      {
        id: 'trm-c5-d5',
        name: 'Lawan 2...c5: 3.d5 Qb6 4.Nc3 Qxb2 5.Bd2',
        depth: 'advanced',
        eco: 'A45',
        sans: ['d4', 'Nf6', 'Bg5', 'c5', 'd5', 'Qb6', 'Nc3', 'Qxb2', 'Bd2', 'Qb6', 'e4'],
        notes: {
          8: 'Bd2! Mengancam Rb1 menjebak Menteri Hitam jika serakah.',
        },
      },
    ]),
  },

  // =========================================================================
  // 21. LATVIAN GAMBIT (2...f5!?)
  // =========================================================================
  {
    id: 'comm-latvian-gambit',
    title: 'Latvian Gambit',
    subtitle: 'King\'s Gambit versi Hitam (1.e4 e5 2.Nf3 f5!?) penuh kekacauan taktis',
    eco: 'C40',
    color: 'b',
    category: 'gambit',
    difficulty: 'Menengah',
    author: 'Komunitas · Wild 1...e5',
    description:
      'Ingin mengacaukan pemain 1.e4 sejak langkah kedua? 2...f5!? menantang pion e4 secara langsung dan membuka lajur f serta garis serangan bagi Menteri ke f6 atau g5.',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'f5']),
    keyIdeas: [
      'Melawan 3.Nxe5, jawaban utama adalah 3...Qf6! 4.d4 d6 5.Nc4 fxe4 dengan posisi aktif.',
      'Melawan 3.exf5, dorong 3...e4! mengusir Kuda f3.',
      'Melawan 3.Bc4, ambil 3...fxe4! 4.Nxe5 Qg5! dengan ancaman ganda ke e5 dan g2.',
    ],
    lines: buildLines('b', [
      {
        id: 'lat-nxe5-qf6',
        name: 'Garis Utama 3.Nxe5 Qf6 4.d4 d6 5.Nc4 fxe4',
        depth: 'essentials',
        eco: 'C40',
        sans: ['e4', 'e5', 'Nf3', 'f5', 'Nxe5', 'Qf6', 'd4', 'd6', 'Nc4', 'fxe4', 'Nc3', 'Qg6'],
        notes: {
          3: 'f5!? Latvian Gambit — langsung serang pusat e4!',
          5: 'Qf6! Melindungi e5, menyerang Kuda e5, dan cegah Qh5+.',
          11: 'Qg6! Menghindari ancaman dan menjaga pion e4.',
        },
      },
      {
        id: 'lat-bc4-qg5',
        name: 'Jebakan 3.Bc4 fxe4 4.Nxe5 Qg5!',
        depth: 'essentials',
        eco: 'C40',
        sans: ['e4', 'e5', 'Nf3', 'f5', 'Bc4', 'fxe4', 'Nxe5', 'Qg5', 'd4', 'Qxg2', 'Qh5+', 'g6', 'Bf7+', 'Kd8'],
        notes: {
          7: 'Qg5! Langsung menyerang Kuda e5 dan pion g2 sekaligus!',
        },
      },
      {
        id: 'lat-exf5-e4',
        name: 'Lawan 3.exf5: 3...e4! 4.Qe2 Qe7 5.Nd4 Nf6',
        depth: 'essentials',
        eco: 'C40',
        sans: ['e4', 'e5', 'Nf3', 'f5', 'exf5', 'e4', 'Qe2', 'Qe7', 'Nd4', 'Nf6', 'Nc3', 'Nc6'],
        notes: {
          5: 'e4! Usir Kuda dan rebut ruang di pusat.',
        },
      },
      {
        id: 'lat-nc3-fxe4',
        name: 'Lawan 3.Nc3: 3...fxe4 4.Nxe4 d5',
        depth: 'advanced',
        eco: 'C40',
        sans: ['e4', 'e5', 'Nf3', 'f5', 'Nc3', 'fxe4', 'Nxe4', 'd5', 'Ng3', 'e4', 'Nd4', 'Nf6'],
        notes: {
          7: 'd5! Hitam merebut pusat penuh dengan tempo.',
        },
      },
    ]),
  },

  // =========================================================================
  // 22. ROUSSEAU & BLACKBURNE SHILLING GAMBIT
  // =========================================================================
  {
    id: 'comm-rousseau-blackburne',
    title: 'Rousseau & Blackburne Shilling',
    subtitle: 'Dua jebakan taktis Hitam melawan Italian Game (3...f5! & 3...Nd4!?)',
    eco: 'C50',
    color: 'b',
    category: 'gambit',
    difficulty: 'Pemula',
    author: 'Komunitas · Anti-Italian Traps',
    description:
      'Koleksi dua senjata kejutan melawan 1.e4 e5 2.Nf3 Nc6 3.Bc4: Rousseau Gambit (3...f5!) untuk serangan balik cepat di lajur f, dan Blackburne Shilling (3...Nd4!?) dengan jebakan skakmat 7 langkah (...Nf3#)!',
    previewFen: fenFromSans(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4']),
    keyIdeas: [
      'Blackburne Shilling (3...Nd4!?): jika Putih serakah 4.Nxe5? langsung hajar 4...Qg5! 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#!',
      'Rousseau Gambit (3...f5!): setelah 4.d3 Nf6 5.Ng5? balas 5...f4! atau 4.exf5? 4...e4!',
      'Jika Putih menolak Blackburne dengan 4.Nxd4 exd4, Hitam tetap punya posisi aman.',
    ],
    lines: buildLines('b', [
      {
        id: 'bs-main-mate',
        name: 'Blackburne Shilling: Skakmat 7 Langkah (7...Nf3#!)',
        depth: 'essentials',
        eco: 'C50',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4', 'Nxe5', 'Qg5', 'Nxf7', 'Qxg2', 'Rf1', 'Qxe4+', 'Be2', 'Nf3#'],
        notes: {
          5: 'Nd4!? Blackburne Shilling Gambit — umpankan pion e5.',
          7: 'Qg5! Garpu mematikan ke Kuda e5 dan pion g2!',
          9: 'Qxg2! Menyerang Benteng h1 dan mengincar petak e4.',
          13: 'Nf3#! Skakmat tercekik ikonik di langkah ke-7!',
        },
      },
      {
        id: 'bs-bxf7',
        name: 'Blackburne vs 5.Bxf7+: 5...Ke7 6.O-O Qxe5',
        depth: 'essentials',
        eco: 'C50',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4', 'Nxe5', 'Qg5', 'Bxf7+', 'Ke7', 'O-O', 'Qxe5'],
        notes: {
          11: 'Qxe5! Hitam unggul satu perwira penuh!',
        },
      },
      {
        id: 'bs-declined-nxd4',
        name: 'Blackburne Ditolak 4.Nxd4: 4...exd4 5.O-O Bc5',
        depth: 'essentials',
        eco: 'C50',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4', 'Nxd4', 'exd4', 'O-O', 'Bc5', 'd3', 'd6'],
        notes: {
          7: 'exd4! Tetap tenang dan berkembang normal saat Putih menolak jebakan.',
        },
      },
      {
        id: 'rou-exf5-e4',
        name: 'Rousseau Gambit 3...f5 4.exf5? e4!',
        depth: 'essentials',
        eco: 'C50',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'f5', 'exf5', 'e4', 'Ng1', 'Nf6', 'd3', 'd5'],
        notes: {
          5: 'f5! Rousseau Gambit — serang balik e4 secara langsung.',
          7: 'e4! Kuda Putih tidak punya petak bagus dan harus pulang ke g1!',
        },
      },
      {
        id: 'rou-d3-nf6',
        name: 'Rousseau vs 4.d3: 4...Nf6 5.Ng5 d5 6.exd5 Na5',
        depth: 'advanced',
        eco: 'C50',
        sans: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'f5', 'd3', 'Nf6', 'Ng5', 'd5', 'exd5', 'Na5'],
        notes: {
          9: 'd5! Tutup diagonal Gajah c4 dan rebut inisiatif.',
        },
      },
    ]),
  },

  // =========================================================================
  // 23. KING'S INDIAN ATTACK (KIA)
  // =========================================================================
  {
    id: 'comm-kings-indian-attack',
    title: "King's Indian Attack (KIA)",
    subtitle: 'Sistem universal favorit Bobby Fischer: Nf3 + g3 + Bg2 + O-O + d3 + e4',
    eco: 'A07',
    color: 'w',
    category: 'sistem',
    difficulty: 'Semua Level',
    author: 'Komunitas · Bobby Fischer System',
    description:
      'Sistem serbaguna yang bisa dimainkan Putih melawan French, Sicilian, Caro-Kann, maupun 1...d5. Rencananya sangat jelas: bangun benteng g3-Bg2-O-O-d3-Nbd2-e4 lalu serbu sayap raja dengan e5 dan h4-h5!',
    previewFen: fenFromSans(['Nf3', 'd5', 'g3', 'Nf6', 'Bg2', 'e6', 'O-O', 'Be7', 'd3', 'O-O', 'Nbd2']),
    keyIdeas: [
      'Setup emas KIA: Nf3, g3, Bg2, O-O, d3, Nbd2, e4 — hampir tak bisa dihentikan lawan.',
      'Melawan setup French (...e6/...d5/...c5), dorong e5! lalu transfer Kuda Nf1-h2-g4 dan dorong h4-h5!',
      'Melawan setup fianchetto Hitam, fokus kendali pusat dengan c3-e4 dan Re1.',
    ],
    lines: buildLines('w', [
      {
        id: 'kia-vs-french',
        name: 'KIA vs French Setup (Pola Serangan Bobby Fischer)',
        depth: 'essentials',
        eco: 'C00',
        sans: ['e4', 'e6', 'd3', 'd5', 'Nd2', 'Nf6', 'Ngf3', 'c5', 'g3', 'Nc6', 'Bg2', 'Be7', 'O-O', 'O-O', 'Re1', 'b5', 'e5', 'Nd7', 'Nf1'],
        notes: {
          16: 'e5! Tutup pusat dan mulailah serangan sayap raja khas Bobby Fischer!',
          18: 'Nf1! Rute klasik Nf1 → h2 → g4 diikuti h4-h5-Bf4.',
        },
      },
      {
        id: 'kia-vs-d5',
        name: 'KIA vs 1...d5 (1.Nf3 d5 2.g3 Nf6 3.Bg2)',
        depth: 'essentials',
        eco: 'A07',
        sans: ['Nf3', 'd5', 'g3', 'Nf6', 'Bg2', 'e6', 'O-O', 'Be7', 'd3', 'O-O', 'Nbd2', 'c5', 'e4', 'Nc6', 'Re1'],
        notes: {
          12: 'e4! Langkah pemecah utama yang mengaktifkan Gajah g2 dan Benteng e1.',
        },
      },
      {
        id: 'kia-vs-sicilian',
        name: 'KIA vs Sicilian (1.e4 c5 2.Nf3 e6 3.d3 Nc6 4.g3)',
        depth: 'essentials',
        eco: 'B20',
        sans: ['e4', 'c5', 'Nf3', 'e6', 'd3', 'Nc6', 'g3', 'd5', 'Nbd2', 'Nf6', 'Bg2', 'Be7', 'O-O', 'O-O', 'Re1'],
        notes: {
          14: 'Re1! Siapkan e5 dan serangan langsung ke sayap raja Hitam.',
        },
      },
      {
        id: 'kia-vs-c6',
        name: 'KIA vs Caro-Kann Setup (2...Bf5 3.Bg2 e6)',
        depth: 'advanced',
        eco: 'A07',
        sans: ['Nf3', 'd5', 'g3', 'c6', 'Bg2', 'Bf5', 'O-O', 'e6', 'd3', 'Nf6', 'Nbd2', 'h6', 'Qe1', 'Be7', 'e4'],
        notes: {
          12: 'Qe1! Mendukung dorongan e4 secara pasti bahkan tanpa Re1.',
        },
      },
    ]),
  },

  // =========================================================================
  // 24. COLLE-ZUKERTORT & TORRE ATTACK
  // =========================================================================
  {
    id: 'comm-colle-torre',
    title: 'Colle-Zukertort & Torre Attack',
    subtitle: 'Sistem solid 1.d4 dengan dua Gajah mengarah ke sayap raja',
    eco: 'D05',
    color: 'w',
    category: 'sistem',
    difficulty: 'Pemula',
    author: 'Komunitas · Solid 1.d4 Systems',
    description:
      'Dua sistem 1.d4 paling bersih untuk pemula hingga menengah: Colle-Zukertort (b3 + Bb2 + Bd3 + Ne5!) yang menghancurkan sayap raja Hitam, dan Torre Attack (3.Bg5) yang penuh jebakan pin.',
    previewFen: fenFromSans(['d4', 'd5', 'Nf3', 'Nf6', 'e3', 'e6', 'Bd3', 'c5', 'b3']),
    keyIdeas: [
      'Dalam Colle-Zukertort, dua Gajah di b2 dan d3 bersama Kuda di e5 membentuk mesin serangan ke h7 dan g7.',
      'Jangan takut menukar pion d4x c5 lalu mendorong e4 saat waktunya tepat.',
      'Dalam Torre Attack (1.d4 Nf6 2.Nf3 e6 3.Bg5), pin pada Kuda f6 membuka peluang e4 atau Nbd2-e3.',
    ],
    lines: buildLines('w', [
      {
        id: 'cz-main',
        name: 'Colle-Zukertort Garis Utama (5.b3 + Bb2 + Ne5)',
        depth: 'essentials',
        eco: 'D05',
        sans: ['d4', 'd5', 'Nf3', 'Nf6', 'e3', 'e6', 'Bd3', 'c5', 'b3', 'Nc6', 'O-O', 'Bd6', 'Bb2', 'O-O', 'Nbd2', 'b6', 'Ne5'],
        notes: {
          8: 'b3! Ciri khas Colle-Zukertort: fianchetto Gajah c1 ke b2 untuk menghujani sayap raja Hitam!',
          16: 'Ne5! Pos terdepan mematikan yang diikuti f4 dan Rf3-h3!',
        },
      },
      {
        id: 'cz-cxd4',
        name: 'Colle-Zukertort vs ...cxd4: 6.exd4 + Ne5',
        depth: 'essentials',
        eco: 'D05',
        sans: ['d4', 'd5', 'Nf3', 'Nf6', 'e3', 'e6', 'Bd3', 'c5', 'b3', 'cxd4', 'exd4', 'Nc6', 'Bb2', 'Be7', 'O-O', 'O-O', 'Nbd2'],
        notes: {
          10: 'exd4! Lajur e kini terbuka lebar untuk Benteng Putih!',
        },
      },
      {
        id: 'tor-main-c5',
        name: 'Torre Attack Garis Utama (3.Bg5 c5 4.e3)',
        depth: 'essentials',
        eco: 'A46',
        sans: ['d4', 'Nf6', 'Nf3', 'e6', 'Bg5', 'c5', 'e3', 'Be7', 'Nbd2', 'b6', 'c3', 'Bb7', 'Bd3'],
        notes: {
          4: 'Bg5! Torre Attack — memaku Kuda f6 sejak dini.',
        },
      },
      {
        id: 'tor-vs-kid',
        name: 'Torre Attack vs King\'s Indian (2...g6 3.Bg5 Bg7 4.Nbd2)',
        depth: 'advanced',
        eco: 'A48',
        sans: ['d4', 'Nf6', 'Nf3', 'g6', 'Bg5', 'Bg7', 'Nbd2', 'O-O', 'c3', 'd6', 'e4'],
        notes: {
          10: 'e4! Mendapatkan pusat penuh yang sangat nyaman melawan setup fianchetto Hitam.',
        },
      },
    ]),
  },
];
