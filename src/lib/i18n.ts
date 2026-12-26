import type { AppLanguage, MoveClassification, PieceColor } from '../types/chess';

export function isEnglish(lang?: AppLanguage): boolean {
  return lang === 'en';
}

export function tr(lang: AppLanguage | undefined, id: string, en: string): string {
  return lang === 'en' ? en : id;
}

export function translateColor(color: PieceColor, lang?: AppLanguage): string {
  if (lang === 'en') return color === 'w' ? 'White' : 'Black';
  return color === 'w' ? 'Putih' : 'Hitam';
}

export function translateDifficulty(level: string, lang?: AppLanguage): string {
  if (lang !== 'en') return level;
  switch (level) {
    case 'Pemula':
      return 'Beginner';
    case 'Menengah':
      return 'Intermediate';
    case 'Lanjutan':
      return 'Advanced';
    case 'Semua Level':
      return 'All Levels';
    default:
      return level;
  }
}

export function translateBookCategory(category: string, lang?: AppLanguage): string {
  if (lang !== 'en') return category;
  switch (category) {
    case 'Semua':
      return 'All';
    case 'Pembukaan':
      return 'Openings';
    case 'Taktik':
      return 'Tactics';
    case 'Strategi':
      return 'Strategy';
    case 'Endgame':
      return 'Endgame';
    case 'Partai Klasik':
      return 'Classic Games';
    default:
      return category;
  }
}

export function translateCourseCategory(category: string, lang?: AppLanguage): string {
  if (lang !== 'en') {
    switch (category) {
      case 'utama':
        return 'Utama';
      case 'gambit':
        return 'Gambit';
      case 'sistem':
        return 'Sistem';
      case 'pertahanan':
        return 'Pertahanan';
      case 'kustom':
        return 'Kustom';
      default:
        return category;
    }
  }
  switch (category) {
    case 'utama':
      return 'Mainline';
    case 'gambit':
      return 'Gambit';
    case 'sistem':
      return 'System';
    case 'pertahanan':
      return 'Defense';
    case 'kustom':
      return 'Custom';
    default:
      return category;
  }
}

export function translateMiddlegameCategory(category: string, lang?: AppLanguage): string {
  if (lang !== 'en') return category;
  switch (category) {
    case 'Taktik & Kombinasi':
      return 'Tactics & Combinations';
    case 'Rencana Posisional':
      return 'Positional Plans';
    case 'Serangan & Transisi':
      return 'Attacks & Transitions';
    default:
      return category;
  }
}

export function translateEndgameCategory(category: string, lang?: AppLanguage): string {
  if (lang !== 'en') return category;
  switch (category) {
    case 'Skakmat Dasar':
      return 'Basic Checkmates';
    case 'Pion & Oposisi':
      return 'Pawns & Opposition';
    case 'Benteng':
      return 'Rook Endgames';
    case 'Taktik Akhir':
      return 'Endgame Tactics';
    default:
      return category;
  }
}

export function translateClassification(
  classification: MoveClassification,
  lang?: AppLanguage
): string {
  if (lang !== 'en') {
    const idMap: Record<MoveClassification, string> = {
      brilliant: 'Brilian',
      great: 'Luar Biasa',
      best: 'Terbaik',
      excellent: 'Sangat Baik',
      good: 'Baik',
      book: 'Teori',
      inaccuracy: 'Kurang Akurat',
      mistake: 'Kesalahan',
      miss: 'Peluang Terlewat',
      blunder: 'Blunder',
    };
    return idMap[classification];
  }
  const enMap: Record<MoveClassification, string> = {
    brilliant: 'Brilliant',
    great: 'Great',
    best: 'Best',
    excellent: 'Excellent',
    good: 'Good',
    book: 'Book',
    inaccuracy: 'Inaccuracy',
    mistake: 'Mistake',
    miss: 'Miss',
    blunder: 'Blunder',
  };
  return enMap[classification];
}
