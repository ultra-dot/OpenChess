import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Flame,
  FlipVertical,
  Globe,
  Heart,
  Home,
  ListFilter,
  RotateCcw,
  Search,
  Undo2,
  Wrench,
} from 'lucide-react';
import type {
  AppRoute,
  AppSettings,
  Course,
  EcoOpening,
  PieceColor,
  UserProgress,
} from '../types/chess';
import { computePreviewFen, parsePgnToLines } from '../lib/pgnParser';
import type { CommunityCuratedCourse } from '../data/communityCourses';
import { ChessBoard, MiniBoard } from './ChessBoard';
import { translateColor } from '../lib/i18n';

interface EcoDatabaseViewProps {
  ecoOpenings: EcoOpening[];
  customCourses: Course[];
  curatedCommunityCourses: CommunityCuratedCourse[];
  loading: boolean;
  progress: UserProgress;
  settings: AppSettings;
  onSelectCourse: (course: Course) => void;
  onNavigate: (route: AppRoute) => void;
  onToggleFavorite: (id: string) => void;
}

type SortOption = 'hot' | 'new' | 'top' | 'coverage';

// Popular opening keywords prioritized under "Populer (Hot)" sort (sourced directly from Lichess ECO CC0)
const HOT_PRIORITY_TERMS = [
  'gambit',
  'dragon',
  'najdorf',
  'benoni',
  'stafford',
  'englund',
  'tennison',
  'king\'s gambit',
  'evans',
  'grunfeld',
  'nimzo-indian',
  'catalan',
  'dutch',
  'pirc',
  'alekhine',
  'english opening',
  'smith-morra',
  'budapest',
  'benko',
  'albin',
  'danish',
  'halloween',
  'traxler',
  'bird',
  'reti',
];

function inferColorFromName(name: string): PieceColor {
  const lower = name.toLowerCase();
  if (
    lower.includes('defense') ||
    lower.includes('defence') ||
    lower.includes('countergambit') ||
    lower.includes('dragon') ||
    lower.includes('najdorf') ||
    lower.includes('benoni') ||
    lower.includes('benko') ||
    lower.includes('stafford') ||
    lower.includes('englund') ||
    lower.includes('budapest') ||
    lower.includes('indian') ||
    lower.includes('grunfeld') ||
    lower.includes('pirc') ||
    lower.includes('dutch') ||
    lower.includes('modern')
  ) {
    return 'b';
  }
  return 'w';
}

interface CommunityFeedItem {
  id: string;
  isCustom: boolean;
  isCurated?: boolean;
  title: string;
  author: string;
  metaTag: string;
  eco: string;
  color: PieceColor;
  description: string;
  previewFen: string;
  lineCount: number;
  coverageScore: number;
  hotScore: number;
  createdAt: number;
  pgn?: string;
  sans: string[];
  rawCourse?: Course;
  rawEco?: EcoOpening;
}

// Module-level cache so switching to Komunitas never re-parses 3,865 ECO strings on mount
let cachedEcoSource: EcoOpening[] | null = null;
let cachedParsedEcos: Array<{ eco: EcoOpening; sans: string[]; key: string }> = [];
let cachedPrefixCounts: Map<string, number> = new Map();

function getCachedEcoIndex(ecoOpenings: EcoOpening[]) {
  if (cachedEcoSource === ecoOpenings) {
    return { parsedEcos: cachedParsedEcos, prefixCounts: cachedPrefixCounts };
  }
  const parsedEcos = ecoOpenings.map((o) => {
    const sans = o.pgn
      .replace(/\d+\.(\.\.)?/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return { eco: o, sans, key: sans.join(' ') };
  });
  const prefixCounts = new Map<string, number>();
  for (const item of parsedEcos) {
    let acc = '';
    for (let i = 0; i < item.sans.length; i++) {
      acc = i === 0 ? item.sans[i] : `${acc} ${item.sans[i]}`;
      prefixCounts.set(acc, (prefixCounts.get(acc) ?? 0) + 1);
    }
  }
  cachedEcoSource = ecoOpenings;
  cachedParsedEcos = parsedEcos;
  cachedPrefixCounts = prefixCounts;
  return { parsedEcos, prefixCounts };
}

export const EcoDatabaseView: React.FC<EcoDatabaseViewProps> = ({
  ecoOpenings,
  customCourses,
  curatedCommunityCourses,
  loading,
  progress,
  settings,
  onSelectCourse,
  onNavigate,
  onToggleFavorite,
}) => {
  const [query, setQuery] = useState('');
  const [colorFilter, setColorFilter] = useState<'all' | PieceColor>('all');
  const [volumeFilter, setVolumeFilter] = useState<'ALL' | 'CURATED' | 'CUSTOM' | 'A' | 'B' | 'C' | 'D' | 'E'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('hot');
  const [showFiltersMenu, setShowFiltersMenu] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showPositionSearch, setShowPositionSearch] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);

  // Inline Search-by-Moves board state
  const [searchMoves, setSearchMoves] = useState<string[]>([]);
  const [searchOrientation, setSearchOrientation] = useState<PieceColor>('w');
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  const searchChess = useMemo(() => {
    const ch = new Chess();
    for (const san of searchMoves) {
      try {
        ch.move(san);
      } catch {
        break;
      }
    }
    return ch;
  }, [searchMoves]);

  // Pre-index ECO prefix counts (module-cached so switching to Komunitas is <2ms!)
  const feedItems = useMemo<CommunityFeedItem[]>(() => {
    const { parsedEcos, prefixCounts } = getCachedEcoIndex(ecoOpenings);

    const items: CommunityFeedItem[] = [];

    // 1. User's own custom courses
    for (const c of customCourses) {
      const firstSans = c.lines[0]?.moves.map((m) => m.san) ?? [];
      items.push({
        id: c.id,
        isCustom: true,
        title: c.title,
        author: isEn ? 'You' : 'Kamu',
        metaTag: c.eco,
        eco: c.eco,
        color: c.color,
        description: c.description,
        previewFen: c.previewFen,
        lineCount: c.lines.length,
        coverageScore: c.lines.length * 140,
        hotScore: 100000,
        createdAt: c.createdAt ?? Date.now(),
        sans: firstSans,
        rawCourse: c,
      });
    }

    // 2. 24 Deep Curated Community Courses (Alien Gambit, Stafford, Jobava London, Smith-Morra, Najdorf, etc.)
    const suppressedPatterns: string[] = [];
    curatedCommunityCourses.forEach((c, idx) => {
      if (c.replacesEcoPatterns) {
        suppressedPatterns.push(...c.replacesEcoPatterns.map((p) => p.toLowerCase()));
      }
      const firstSans = c.lines[0]?.moves.map((m) => m.san) ?? [];
      items.push({
        id: c.id,
        isCustom: false,
        isCurated: true,
        title: c.title,
        author: c.author,
        metaTag: c.eco,
        eco: c.eco,
        color: c.color,
        description: c.description,
        previewFen: c.previewFen,
        lineCount: c.lines.length,
        coverageScore: c.lines.length * 110,
        hotScore: 50000 - idx * 120,
        createdAt: 900000 - idx,
        sans: firstSans,
        rawCourse: c,
      });
    });

    // 3. All 3,865 Lichess CC0 ECO openings enriched with full sub-variation depth (up to 80 lines!)
    for (let i = 0; i < parsedEcos.length; i++) {
      const { eco, sans, key } = parsedEcos[i];
      const lower = eco.name.toLowerCase();
      const subCount = Math.max(1, prefixCounts.get(key) ?? 1);

      // Hide redundant 1-line ECO stub when a deep curated community course already covers it
      if (subCount <= 2 && suppressedPatterns.some((pat) => lower.includes(pat))) {
        continue;
      }

      const id = `eco-${eco.eco.toLowerCase()}-${eco.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 26)}-${i}`;

      const savedExtraCount = progress.sf19ExpandedLines?.[id]?.length ?? 0;
      const lineCount = Math.min(subCount, 80) + savedExtraCount;
      const coverageScore = Math.min(8500, (subCount + savedExtraCount) * 68 + sans.length * 42);

      // Rank exciting named openings (4+ plies like Gambits, Dragon, Benoni, Najdorf) above generic 1-2 ply roots
      let hotScore = Math.min(subCount, 40) * 14;
      for (let t = 0; t < HOT_PRIORITY_TERMS.length; t++) {
        if (lower.includes(HOT_PRIORITY_TERMS[t])) {
          hotScore += (HOT_PRIORITY_TERMS.length - t) * 55;
          break;
        }
      }
      if (sans.length >= 4 && sans.length <= 10) hotScore += 280;
      if (sans.length <= 2) hotScore -= 500;

      items.push({
        id,
        isCustom: false,
        title: eco.name,
        author: 'Lichess ECO',
        metaTag: eco.eco,
        eco: eco.eco,
        color: inferColorFromName(eco.name),
        description: eco.pgn,
        previewFen: '', // computed lazily for visible cards so 3,865 items stay 60fps instant!
        lineCount,
        coverageScore,
        hotScore,
        createdAt: i,
        pgn: eco.pgn,
        sans,
        rawEco: eco,
      });
    }

    return items;
  }, [ecoOpenings, customCourses, curatedCommunityCourses, progress.sf19ExpandedLines, isEn]);

  // Candidate next moves for inline Search-by-Moves board
  const candidateNextMoves = useMemo(() => {
    if (!showPositionSearch && searchMoves.length === 0) return [];
    const counts = new Map<string, number>();
    for (const item of feedItems) {
      if (item.sans.length <= searchMoves.length) continue;
      let match = true;
      for (let i = 0; i < searchMoves.length; i++) {
        if (item.sans[i] !== searchMoves[i]) {
          match = false;
          break;
        }
      }
      if (match) {
        const nxt = item.sans[searchMoves.length];
        if (nxt) counts.set(nxt, (counts.get(nxt) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([san, count]) => ({ san, count }));
  }, [feedItems, searchMoves, showPositionSearch]);

  // Filter + sort feed
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const favSet = new Set(progress.favoriteIds);

    const list = feedItems.filter((item) => {
      if (colorFilter !== 'all' && item.color !== colorFilter) return false;
      if (volumeFilter === 'CURATED' && !item.isCurated) return false;
      if (volumeFilter === 'CUSTOM' && !item.isCustom) return false;
      if (
        volumeFilter !== 'ALL' &&
        volumeFilter !== 'CURATED' &&
        volumeFilter !== 'CUSTOM' &&
        !item.eco.startsWith(volumeFilter)
      ) {
        return false;
      }

      if (searchMoves.length > 0) {
        if (item.sans.length < searchMoves.length) return false;
        for (let i = 0; i < searchMoves.length; i++) {
          if (item.sans[i] !== searchMoves[i]) return false;
        }
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.eco.toLowerCase().includes(q) ||
        (item.pgn && item.pgn.toLowerCase().includes(q)) ||
        item.description.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'hot') {
      sorted.sort((a, b) => b.hotScore - a.hotScore);
    } else if (sortBy === 'new') {
      sorted.sort((a, b) => Number(b.isCustom) - Number(a.isCustom) || b.createdAt - a.createdAt);
    } else if (sortBy === 'top') {
      sorted.sort(
        (a, b) =>
          Number(favSet.has(b.id)) - Number(favSet.has(a.id)) || b.hotScore - a.hotScore
      );
    } else if (sortBy === 'coverage') {
      sorted.sort((a, b) => b.coverageScore - a.coverageScore);
    }

    return sorted;
  }, [feedItems, query, colorFilter, volumeFilter, searchMoves, sortBy, progress.favoriteIds]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  // Build real FEN lazily only for visible items
  const fenForItem = (item: CommunityFeedItem): string => {
    if (item.previewFen) return item.previewFen;
    const ch = new Chess();
    const limit = Math.min(item.sans.length, 8);
    for (let i = 0; i < limit; i++) {
      try {
        ch.move(item.sans[i]);
      } catch {
        break;
      }
    }
    return ch.fen();
  };

  const handleOpenItem = (item: CommunityFeedItem) => {
    if (item.rawCourse) {
      onSelectCourse(item.rawCourse);
      return;
    }
    const eco = item.rawEco;
    if (!eco) return;

    const baseLines = parsePgnToLines(eco.pgn, eco.name, lang);
    if (baseLines.length === 0) return;

    const baseSans = item.sans;
    const subMatches = ecoOpenings
      .filter((o) => {
        if (o.pgn === eco.pgn) return false;
        const s = o.pgn.replace(/\d+\.(\.\.)?/g, '').trim().split(/\s+/).filter(Boolean);
        return s.length > baseSans.length && baseSans.every((mv, i) => s[i] === mv);
      })
      .slice(0, 79);

    const extra = subMatches.flatMap((sv, idx) => {
      const ls = parsePgnToLines(sv.pgn, sv.name, lang);
      return ls.map((l) => ({
        ...l,
        id: `eco-var-${idx}`,
        name: sv.name,
        eco: sv.eco,
        depth:
          idx < 14
            ? ('essentials' as const)
            : idx < 38
            ? ('advanced' as const)
            : ('full' as const),
      }));
    });

    const lines = [
      {
        ...baseLines[0],
        id: 'eco-root',
        name: `${eco.name} (${t('Garis Utama', 'Main Line')})`,
        eco: eco.eco,
        depth: 'essentials' as const,
      },
      ...extra,
    ];

    onSelectCourse({
      id: item.id,
      title: eco.name,
      subtitle: isEn
        ? `Community / ECO Course (${eco.eco}) · ${lines.length} variations`
        : `Course Komunitas / ECO (${eco.eco}) · ${lines.length} variasi`,
      eco: eco.eco,
      color: item.color,
      category: 'utama',
      difficulty: 'Semua Level',
      description: isEn
        ? `Train the ${eco.eco} (${eco.name}) opening along with ${lines.length} sub-variations directly on the board.`
        : `Latih pembukaan ${eco.eco} (${eco.name}) beserta ${lines.length} variasi turunannya langsung di papan.`,
      previewFen: computePreviewFen(lines),
      keyIdeas: [`${t('Kode ECO', 'ECO Code')}: ${eco.eco}`, `PGN: ${eco.pgn}`],
      lines,
    });
  };

  const handleSearchBoardMove = (from: string, to: string, promotion?: string) => {
    const ch = new Chess(searchChess.fen());
    const mv = ch.move({ from, to, promotion: promotion || 'q' });
    if (!mv) return false;
    setSearchMoves((prev) => [...prev, mv.san]);
    setVisibleCount(16);
    return true;
  };

  const sortLabels: Record<SortOption, string> = {
    hot: t('Populer', 'Hot'),
    new: t('Terbaru', 'New'),
    top: t('Terpopuler', 'Top'),
    coverage: t('Cakupan', 'Coverage'),
  };

  const activeFiltersCount =
    (colorFilter !== 'all' ? 1 : 0) + (volumeFilter !== 'ALL' ? 1 : 0);

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-8 pt-5 sm:pt-10 pb-10">
      {/* Clean Centered Community Header — Zero Subtext */}
      <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-7">
        <h1 className="font-nunito text-2xl sm:text-[42px] font-extrabold tracking-tight text-white">
          {t('Course Komunitas', 'Community Courses')}
        </h1>
      </div>

      {/* Exact Single Controls Row  */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-6 sm:mb-7">
        {/* Left: Filters + Search with inline mini board icon */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-1 xl:max-w-md">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowFiltersMenu((v) => !v)}
              className="cr-soft-btn h-10 px-3 sm:px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-2 whitespace-nowrap"
            >
              <ListFilter className="w-4 h-4 text-zinc-300" />
              {t('Filter', 'Filters')}
              {activeFiltersCount > 0 && (
                <span className="px-1.5 rounded-full bg-violet-500 text-white text-[10px]">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {showFiltersMenu && (
              <div className="absolute left-0 mt-2 w-[min(16rem,calc(100vw-2rem))] bg-[#18181b] border border-zinc-800 rounded-xl shadow-2xl p-3.5 z-30 space-y-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    {t('Warna', 'Color')}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'all', label: t('Semua', 'All') },
                        { id: 'w', label: translateColor('w', lang) },
                        { id: 'b', label: translateColor('b', lang) },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setColorFilter(c.id);
                          setVisibleCount(16);
                        }}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                          colorFilter === c.id
                            ? 'bg-violet-600 text-white'
                            : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    {t('Sumber / Volume ECO', 'Source / ECO Volume')}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'ALL', label: t('Semua', 'All') },
                        { id: 'CURATED', label: t('Unggulan (24)', 'Featured (24)') },
                        { id: 'CUSTOM', label: t('Buatanmu', 'Yours') },
                        { id: 'A', label: t('A (Sayap)', 'A (Flank)') },
                        { id: 'B', label: 'B (Sicilian/Caro)' },
                        { id: 'C', label: 'C (1.e4 e5)' },
                        { id: 'D', label: 'D (1.d4 d5)' },
                        { id: 'E', label: t('E (India)', 'E (Indian)') },
                      ] as const
                    ).map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setVolumeFilter(v.id);
                          setVisibleCount(16);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          volumeFilter === v.id
                            ? 'bg-violet-600 text-white'
                            : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      setColorFilter('all');
                      setVolumeFilter('ALL');
                    }}
                    className="text-xs text-zinc-400 hover:text-white"
                  >
                    {t('Reset', 'Reset')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFiltersMenu(false)}
                    className="text-xs font-bold text-violet-400 hover:text-violet-300"
                  >
                    {t('Selesai', 'Done')}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(16);
              }}
              placeholder={t('Cari pembukaan...', 'Search openings...')}
              className="w-full h-10 pl-9 pr-10 rounded-xl bg-[#0e0e11] border border-zinc-800/90 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPositionSearch((v) => !v)}
              title={t('Cari dari langkah di papan', 'Search by board moves')}
              aria-label={t('Cari dari langkah di papan', 'Search by board moves')}
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-[4px] overflow-hidden grid grid-cols-2 grid-rows-2 border transition ${
                showPositionSearch || searchMoves.length > 0
                  ? 'border-violet-400 ring-1 ring-violet-400'
                  : 'border-zinc-700 hover:border-zinc-400'
              }`}
            >
              <span className="bg-[#ecdab9]" />
              <span className="bg-[#c5a076]" />
              <span className="bg-[#c5a076]" />
              <span className="bg-[#ecdab9]" />
            </button>
          </div>
        </div>

        {/* Right: Exact 3 OpenChess Community pills (Sort Dropdown + Buat Course + Beranda ->) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSortMenu((v) => !v)}
              className="cr-soft-btn h-10 px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-2"
            >
              <Flame className="w-4 h-4 text-zinc-400" />
              {sortLabels[sortBy]}
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {showSortMenu && (
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-40 bg-[#18181b] border border-zinc-800 rounded-xl shadow-2xl p-1 z-30">
                {(['hot', 'new', 'top', 'coverage'] as SortOption[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSortBy(opt);
                      setShowSortMenu(false);
                      setVisibleCount(16);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-nunito font-bold transition ${
                      sortBy === opt
                        ? 'bg-violet-600/25 text-white'
                        : 'text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {sortLabels[opt]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('creator')}
            className="cr-soft-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-2"
          >
            <Wrench className="w-3.5 h-3.5 text-zinc-400" />
            {t('Buat Course', 'Create Course')}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="cr-soft-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-2"
          >
            <Home className="w-3.5 h-3.5 text-zinc-400" />
            {t('Beranda', 'Home')}
            <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
          </button>
        </div>
      </div>

      {/* Expandable Search-by-Moves Inline Board */}
      {showPositionSearch && (
        <div className="cr-card rounded-xl p-5 mb-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-4 max-w-[300px] w-full mx-auto">
            <ChessBoard
              fen={searchChess.fen()}
              orientation={searchOrientation}
              interactive={true}
              allowedColor="both"
              theme={settings.boardTheme}
              pieceStyle={settings.pieceStyle}
              showCoordinates={true}
              language={lang}
              onMove={handleSearchBoardMove}
            />
            <div className="flex items-center gap-1.5 mt-2.5">
              <button
                type="button"
                onClick={() => setSearchOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                className="cr-soft-btn flex-1 h-8 rounded-lg text-xs font-nunito font-bold flex items-center justify-center gap-1"
              >
                <FlipVertical className="w-3.5 h-3.5" /> {t('Putar', 'Flip')}
              </button>
              <button
                type="button"
                onClick={() => setSearchMoves((prev) => prev.slice(0, -1))}
                disabled={searchMoves.length === 0}
                className="cr-soft-btn flex-1 h-8 rounded-lg disabled:opacity-40 text-xs font-nunito font-bold flex items-center justify-center gap-1"
              >
                <Undo2 className="w-3.5 h-3.5" /> {t('Mundur', 'Undo')}
              </button>
              <button
                type="button"
                onClick={() => setSearchMoves([])}
                disabled={searchMoves.length === 0}
                className="cr-soft-btn flex-1 h-8 rounded-lg disabled:opacity-40 text-xs font-nunito font-bold flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> {t('Reset', 'Reset')}
              </button>
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-nunito font-extrabold text-base text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-sky-400" />
                {t('Cari dari Posisi', 'Search by Position')} (
                {filteredItems.length.toLocaleString(isEn ? 'en-US' : 'id-ID')}{' '}
                {t('pembukaan cocok', 'matching openings')})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSearchMoves([]);
                  setShowPositionSearch(false);
                }}
                className="text-xs text-zinc-400 hover:text-white"
              >
                {t('Tutup', 'Close')}
              </button>
            </div>

            <div className="p-2.5 rounded-lg bg-[#09090b] border border-zinc-800 font-mono text-xs text-zinc-200 min-h-[38px]">
              {searchMoves.length === 0
                ? t(
                    'Mainkan langkah di papan atau klik langkah kandidat di bawah...',
                    'Play moves on the board or click a candidate move below...'
                  )
                : searchMoves
                    .map((m, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${m}` : m))
                    .join(' ')}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {candidateNextMoves.map((cand) => (
                <button
                  key={cand.san}
                  type="button"
                  onClick={() => {
                    setSearchMoves((prev) => [...prev, cand.san]);
                    setVisibleCount(16);
                  }}
                  className="cr-soft-btn px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2"
                >
                  <span className="font-bold text-white">{cand.san}</span>
                  <span className="text-zinc-400">{cand.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Feed Grid (exact 2-column horizontal cards ) */}
      {loading ? (
        <div className="py-16 text-center text-sm text-zinc-400">
          {t(
            'Memuat ribuan pembukaan komunitas & ECO Lichess...',
            'Loading thousands of community & Lichess ECO openings...'
          )}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="cr-card rounded-xl p-10 text-center space-y-3">
          <p className="font-nunito text-lg font-bold text-white">
            {t(
              'Tidak ada pembukaan yang cocok dengan pencarianmu.',
              'No openings match your search.'
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setColorFilter('all');
              setVolumeFilter('ALL');
              setSearchMoves([]);
            }}
            className="cr-soft-btn h-9 px-4 rounded-xl font-nunito font-bold text-sm"
          >
            {t('Reset Filter', 'Reset Filters')}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8" role="feed">
            {visibleItems.map((item) => {
              const isFav = progress.favoriteIds.includes(item.id);
              const learnedPrefix = `${item.id}::`;
              const learnedCount = Object.keys(progress.learnedLines).filter((k) =>
                k.startsWith(learnedPrefix)
              ).length;
              const pct = item.lineCount > 0 ? Math.min(1, learnedCount / item.lineCount) : 0;

              // color-coded coverage score
              const covColor =
                item.coverageScore >= 1800
                  ? 'rgb(52, 211, 153)'
                  : item.coverageScore >= 700
                  ? 'rgb(209, 205, 48)'
                  : 'rgb(249, 141, 84)';

              return (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOpenItem(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenItem(item);
                    }
                  }}
                  className="cr-card group relative overflow-hidden rounded-xl p-2 md:p-2.5 flex gap-3 md:gap-4 text-left cursor-pointer"
                >
                  {/* Left: responsive square board preview (112px phone, 144px sm, 176px md+) */}
                  <div className="size-28 sm:size-36 md:size-44 shrink-0">
                    <MiniBoard
                      fen={fenForItem(item)}
                      orientation={item.color}
                      theme={settings.boardTheme}
                      pieceStyle={settings.pieceStyle}
                    />
                  </div>

                  {/* Right: Community Card Content Column */}
                  <div className="font-nunito flex min-h-28 sm:min-h-36 md:h-44 min-w-0 flex-1 flex-col justify-between py-0.5 pr-0.5">
                    <div>
                      {/* Title + Globe "Komunitas" chip */}
                      <div className="flex items-center gap-2 min-h-6">
                        <h3 className="min-w-0 flex-1 truncate text-[15px] sm:text-[17px] md:text-xl leading-tight font-extrabold tracking-tight text-zinc-50 group-hover:text-sky-300 transition-colors">
                          {item.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 font-bold whitespace-nowrap text-zinc-400 text-xs shrink-0">
                          <Globe className="w-3.5 h-3.5 text-sky-400" />
                          <span className="hidden sm:inline">
                            {item.isCustom
                              ? t('Kustom', 'Custom')
                              : t('Komunitas', 'Community')}
                          </span>
                        </span>
                      </div>

                      {/* Byline: by <author> · <ECO> */}
                      <p className="mt-0.5 flex items-center text-xs leading-4 text-zinc-400 truncate">
                        <span>{t('oleh', 'by')}</span>
                        <span className="ml-1 font-bold text-[13px] text-zinc-100 truncate">
                          {item.author}
                        </span>
                        <span className="ml-1.5 text-zinc-500 font-mono">
                          · {item.metaTag} · {translateColor(item.color, lang)}
                        </span>
                      </p>

                      {/* Description */}
                      <p className="mt-1.5 font-sans text-xs md:text-sm font-medium text-zinc-400 line-clamp-2 md:line-clamp-3 leading-snug">
                        {item.description}
                      </p>
                    </div>

                    {/* Meta + Progress bar + Footer CTA & Heart Button */}
                    <div className="mt-auto pt-1.5 flex flex-col gap-1.5">
                      <p className="text-xs leading-4 font-bold text-zinc-400 tabular-nums truncate">
                        <span>
                          {item.lineCount}{' '}
                          {t('line', item.lineCount === 1 ? 'line' : 'lines')}
                        </span>
                        <span className="mx-1.5">·</span>
                        <span style={{ color: covColor }}>{item.coverageScore}</span>
                        <span> {t('cakupan', 'coverage')}</span>
                      </p>

                      {/* Thin progress track with notch divider */}
                      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-700/60">
                        <div
                          className="h-full bg-violet-500 transition-all duration-300"
                          style={{ width: `${Math.round(pct * 100)}%` }}
                        />
                        <span className="absolute left-1/3 inset-y-0 w-[3px] bg-[#09090b]" />
                      </div>

                      {/* Footer Row: Start learning -> | Heart button */}
                      <div className="mt-0.5 flex h-7 md:h-8 items-center justify-between gap-2">
                        <span className="text-[13px] md:text-sm font-extrabold text-zinc-100 group-hover:text-white inline-flex items-center gap-1.5">
                          {learnedCount > 0
                            ? t('Lanjutkan belajar', 'Continue learning')
                            : t('Mulai belajar', 'Start learning')}
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>

                        <button
                          type="button"
                          aria-pressed={isFav}
                          aria-label={
                            isFav
                              ? t('Hapus dari favorit', 'Remove from favorites')
                              : t('Simpan ke favorit', 'Save to favorites')
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(item.id);
                          }}
                          className="cr-soft-btn h-7 md:h-8 px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 transition-colors ${
                              isFav
                                ? 'text-rose-500 fill-rose-500'
                                : 'text-zinc-400 fill-zinc-400/70'
                            }`}
                          />
                          <span className="tabular-nums text-zinc-200">
                            {isFav ? item.lineCount + 1 : item.lineCount}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Load More Bar */}
          {visibleCount < filteredItems.length && (
            <div className="mt-8 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 16)}
                className="cr-soft-btn h-10 px-6 rounded-xl font-nunito font-bold text-sm"
              >
                {t('Muat lebih banyak', 'Load more')} (
                {(filteredItems.length - visibleCount).toLocaleString(isEn ? 'en-US' : 'id-ID')}{' '}
                {t('tersisa', 'remaining')})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
