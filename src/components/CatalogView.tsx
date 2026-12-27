import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowRight,
  Compass,
  Flame,
  FlipVertical,
  Globe,
  ListFilter,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
} from 'lucide-react';
import type {
  AppRoute,
  AppSettings,
  Course,
  EcoOpening,
  PieceColor,
  UserProgress,
} from '../types/chess';
import { ChessBoard, MiniBoard } from './ChessBoard';
import { ChessPieceSvg } from './ChessPieces';
import { NavChessIcon } from './NavIcons';
import { MIDDLEGAME_CHALLENGES } from '../data/middlegames';
import {
  ALL_OPENING_PLANS,
  computeOpeningPlanFen,
  getTrackByCourseId,
} from '../data/openingMiddlegames';
import { getSavedChessComUser, lineKey } from '../lib/storage';
import { computePreviewFen, parsePgnToLines } from '../lib/pgnParser';
import { translateColor, translateCourseCategory, translateDifficulty } from '../lib/i18n';

interface CatalogViewProps {
  courses: Course[];
  communityCourses?: Course[];
  ecoOpenings: EcoOpening[];
  ecoLoading: boolean;
  progress: UserProgress;
  settings: AppSettings;
  onSelectCourse: (course: Course) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenMiddlegame?: (challengeId: string) => void;
  onOpenEndgame?: (challengeId?: string) => void;
  onDeleteCustomCourse: (courseId: string) => void;
}

function pgnToPreviewFen(pgn: string): string {
  const ch = new Chess();
  const sans = pgn
    .replace(/\d+\.(\.\.)?/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  for (const san of sans) {
    try {
      ch.move(san);
    } catch {
      break;
    }
  }
  return ch.fen();
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  courses,
  communityCourses = [],
  ecoOpenings,
  progress,
  settings,
  onSelectCourse,
  onNavigate,
  onOpenMiddlegame,
  onOpenEndgame,
  onDeleteCustomCourse,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [colorFilter, setColorFilter] = useState<'all' | PieceColor>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showFiltersMenu, setShowFiltersMenu] = useState(false);
  const [showPositionSearch, setShowPositionSearch] = useState(false);

  const [searchMoves, setSearchMoves] = useState<string[]>([]);
  const [searchBoardOrientation, setSearchBoardOrientation] = useState<PieceColor>('w');
  const [quickFocus, setQuickFocus] = useState<'opening' | 'middlegame' | 'endgame'>('opening');
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  const savedUsername = useMemo(() => {
    const fromProfile = progress.profile?.username?.trim();
    if (fromProfile) return fromProfile;
    try {
      return getSavedChessComUser() || (isEn ? 'Player' : 'Pemain');
    } catch {
      return isEn ? 'Player' : 'Pemain';
    }
  }, [progress.profile?.username, isEn]);

  const avatarPiece = progress.profile?.avatarPiece ?? 'p';
  const avatarColor = progress.profile?.avatarColor ?? 'w';
  const avatarBg = progress.profile?.avatarBg ?? '#e4e4e7';

  // Featured next opening course (prioritize one in progress, else Italian Game)
  const featuredCourse = useMemo(() => {
    const inProgress = courses.find((c) => {
      const n = c.lines.filter((l) => progress.learnedLines[lineKey(c.id, l.id)]).length;
      return n > 0 && n < c.lines.length;
    });
    return inProgress ?? courses[0];
  }, [courses, progress.learnedLines]);

  // Featured next unsolved Middlegame (prioritize continuation plan of the user's featured opening!)
  const featuredMiddlegame = useMemo(() => {
    const done = new Set(progress.completedMiddlegames ?? []);
    const track = featuredCourse ? getTrackByCourseId(featuredCourse.id) : undefined;
    if (track) {
      const nextPlan = track.plans.find((p) => !done.has(p.id));
      if (nextPlan) {
        return {
          id: nextPlan.id,
          fen: computeOpeningPlanFen(nextPlan),
          color: nextPlan.color,
        };
      }
    }
    const nextGeneral =
      MIDDLEGAME_CHALLENGES.find((m) => !done.has(m.id)) ?? MIDDLEGAME_CHALLENGES[0];
    return {
      id: nextGeneral.id,
      fen: nextGeneral.fen,
      color: nextGeneral.color,
    };
  }, [progress.completedMiddlegames, featuredCourse]);

  const allMiddlegameIds = useMemo(
    () => new Set([...ALL_OPENING_PLANS.map((p) => p.id), ...MIDDLEGAME_CHALLENGES.map((m) => m.id)]),
    []
  );
  const mgTotalCount = allMiddlegameIds.size;
  const mgDoneCount = useMemo(
    () => (progress.completedMiddlegames ?? []).filter((id) => allMiddlegameIds.has(id)).length,
    [progress.completedMiddlegames, allMiddlegameIds]
  );
  const mgPct = Math.round((mgDoneCount / Math.max(1, mgTotalCount)) * 100);
  const featuredLearnedCount = featuredCourse
    ? featuredCourse.lines.filter((l) => progress.learnedLines[lineKey(featuredCourse.id, l.id)]).length
    : 0;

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

  const ecoNormalized = useMemo(() => {
    const qLen = searchQuery.trim().length;
    if (!showPositionSearch && searchMoves.length === 0 && qLen < 2) return [];
    return ecoOpenings.map((o) => {
      const sans = o.pgn
        .replace(/\d+\.(\.\.)?/g, '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      return { ...o, sans };
    });
  }, [ecoOpenings, showPositionSearch, searchMoves.length, searchQuery]);

  const { matchingEco, candidateNextMoves } = useMemo(() => {
    if (!showPositionSearch && searchMoves.length === 0) {
      return { matchingEco: [], candidateNextMoves: [] };
    }
    const matches = ecoNormalized.filter((o) => {
      if (o.sans.length < searchMoves.length) return false;
      for (let i = 0; i < searchMoves.length; i++) {
        if (o.sans[i] !== searchMoves[i]) return false;
      }
      return true;
    });

    const nextCounts = new Map<string, number>();
    for (const o of matches) {
      const nextSan = o.sans[searchMoves.length];
      if (nextSan) {
        nextCounts.set(nextSan, (nextCounts.get(nextSan) ?? 0) + 1);
      }
    }

    const candidates = Array.from(nextCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([san, count]) => ({ san, count }));

    return { matchingEco: matches, candidateNextMoves: candidates };
  }, [ecoNormalized, searchMoves, showPositionSearch]);

  const matchesCourseFilters = (c: Course, q: string) => {
    if (colorFilter !== 'all' && c.color !== colorFilter) return false;
    if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;

    if (searchMoves.length > 0) {
      const hasLineMatching = c.lines.some((l) => {
        if (l.moves.length < searchMoves.length) return false;
        for (let i = 0; i < searchMoves.length; i++) {
          if (l.moves[i].san !== searchMoves[i]) return false;
        }
        return true;
      });
      if (!hasLineMatching) return false;
    }

    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.subtitle.toLowerCase().includes(q) ||
      c.eco.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.lines.some((l) => l.name.toLowerCase().includes(q))
    );
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => matchesCourseFilters(c, q));
  }, [courses, colorFilter, categoryFilter, searchQuery, searchMoves]);

  const hasActiveSearch = searchQuery.trim().length > 0 || searchMoves.length > 0;

  const filteredCommunityCourses = useMemo(() => {
    if (!hasActiveSearch) return [];
    const q = searchQuery.trim().toLowerCase();
    return communityCourses.filter((c) => matchesCourseFilters(c, q));
  }, [communityCourses, hasActiveSearch, colorFilter, categoryFilter, searchQuery, searchMoves]);

  const filteredEcoResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (searchMoves.length === 0 && q.length < 2) return [];
    const pool = searchMoves.length > 0 ? matchingEco : ecoNormalized;
    const filtered = !q
      ? pool
      : pool.filter(
          (o) =>
            o.name.toLowerCase().includes(q) ||
            o.eco.toLowerCase().includes(q) ||
            o.pgn.toLowerCase().includes(q)
        );
    return filtered;
  }, [matchingEco, ecoNormalized, searchMoves.length, searchQuery]);

  const visibleEcoCards = useMemo(
    () =>
      filteredEcoResults.slice(0, 12).map((eco) => ({
        eco,
        fen: pgnToPreviewFen(eco.pgn),
      })),
    [filteredEcoResults]
  );

  const handleTrainEcoOpening = (eco: EcoOpening, playAs: PieceColor) => {
    const parsedLines = parsePgnToLines(eco.pgn, eco.name, lang);
    if (parsedLines.length === 0) return;
    const baseSans = eco.pgn.replace(/\d+\.(\.\.)?/g, '').trim().split(/\s+/).filter(Boolean);
    const subVariations = ecoNormalized
      .filter(
        (o) =>
          o.pgn !== eco.pgn &&
          o.sans.length > baseSans.length &&
          baseSans.every((s, idx) => o.sans[idx] === s)
      )
      .slice(0, 6);

    const extraLines = subVariations.flatMap((sv, idx) => {
      const ls = parsePgnToLines(sv.pgn, sv.name, lang);
      return ls.map((l) => ({
        ...l,
        id: `eco-sub-${idx}`,
        name: sv.name,
        eco: sv.eco,
        depth: idx < 2 ? ('essentials' as const) : idx < 4 ? ('advanced' as const) : ('full' as const),
      }));
    });

    const allLines = [
      {
        ...parsedLines[0],
        id: 'eco-main',
        name: `${eco.name} (${t('Utama', 'Main Line')})`,
        eco: eco.eco,
        depth: 'essentials' as const,
      },
      ...extraLines,
    ];

    onSelectCourse({
      id: `eco-${eco.eco.toLowerCase()}-${eco.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}-${playAs}`,
      title: eco.name,
      subtitle: isEn
        ? `Lichess ECO Database (${eco.eco}) · ${allLines.length} variations`
        : `Database ECO Lichess (${eco.eco}) · ${allLines.length} variasi`,
      eco: eco.eco,
      color: playAs,
      category: 'utama',
      difficulty: 'Semua Level',
      description: isEn
        ? `Train the ${eco.eco} (${eco.name}) opening along with its sub-variations directly on the board.`
        : `Latih pembukaan ${eco.eco} (${eco.name}) beserta variasi turunannya langsung di papan.`,
      previewFen: computePreviewFen(allLines),
      keyIdeas: [`${t('Kode ECO', 'ECO Code')}: ${eco.eco}`, `PGN: ${eco.pgn}`],
      lines: allLines,
    });
  };

  const handleSearchBoardMove = (from: string, to: string, promotion?: string) => {
    const ch = new Chess(searchChess.fen());
    const mv = ch.move({ from, to, promotion: promotion || 'q' });
    if (!mv) return false;
    setSearchMoves((prev) => [...prev, mv.san]);
    return true;
  };

  const activeFiltersCount = (colorFilter !== 'all' ? 1 : 0) + (categoryFilter !== 'all' ? 1 : 0);

  const handleQuickLaunch = () => {
    if (quickFocus === 'opening' && featuredCourse) {
      onSelectCourse(featuredCourse);
    } else if (quickFocus === 'middlegame') {
      if (onOpenMiddlegame) {
        onOpenMiddlegame(featuredMiddlegame.id);
      } else {
        onNavigate('path');
      }
    } else {
      if (onOpenEndgame) {
        onOpenEndgame();
      } else {
        onNavigate('endgames');
      }
    }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-7 pt-4 sm:pt-8 pb-10 space-y-6 sm:space-y-8">
      {/* =================================================================
          EXACT CHESS.COM HOME PLAYER BAR (Username left | Streak right)
      ================================================================= */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 min-w-0 hover:opacity-90 transition text-left"
          title={t('Buka profil', 'Open profile')}
        >
          <div
            className="size-9 rounded-lg border border-zinc-300/60 p-1 shrink-0"
            style={{ backgroundColor: avatarBg }}
          >
            <ChessPieceSvg
              type={avatarPiece}
              color={avatarColor}
              styleVariant={settings.pieceStyle}
            />
          </div>
          <span className="font-nunito font-extrabold text-lg text-white truncate">
            {savedUsername}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('leaderboards')}
          className="flex items-center gap-1.5 text-white hover:opacity-90 transition shrink-0"
          title={t('Streak latihan harian', 'Daily training streak')}
        >
          <Flame className="w-5 h-5 text-amber-400 fill-amber-500" />
          <span className="font-nunito font-extrabold text-base tabular-nums">
            {progress.streak.count}{' '}
            {isEn ? (progress.streak.count === 1 ? 'Day' : 'Days') : 'Hari'}
          </span>
        </button>
      </div>

      {/* =================================================================
          EXACT CHESS.COM 4-COLUMN HOME HUB (Balanced Proportions, Zero Dead Void!)
      ================================================================= */}
      <section className="rounded-2xl bg-[#151519] border border-zinc-800/80 p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 items-stretch">
        {/* Col 1: Left Quick-Start Column — Proportioned to fill column cleanly like Chess.com */}
        <div className="flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <p className="font-nunito font-extrabold text-sm text-zinc-200 px-0.5">
              {t('Latihan Cepat', 'Quick Train')}
            </p>
            {/* 3-Tab Stage Selector */}
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'opening' as const, label: 'Opening' },
                  { id: 'middlegame' as const, label: 'Midgame' },
                  { id: 'endgame' as const, label: 'Endgame' },
                ]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setQuickFocus(tab.id)}
                  className={`h-10 rounded-lg font-nunito font-bold text-xs border transition ${
                    quickFocus === tab.id
                      ? 'bg-[#222228] border-[#81b64c] text-white'
                      : 'bg-[#1b1b20] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Big Chess.com Green Primary CTA */}
            <button
              type="button"
              onClick={handleQuickLaunch}
              className="w-full h-12 rounded-xl bg-[#81b64c] hover:bg-[#73a443] active:translate-y-[1px] text-zinc-950 font-nunito font-black text-[15px] shadow-[0_3px_0_#4e7a28] transition"
            >
              {t('Mulai Latihan', 'Start Training')}
            </button>
          </div>

          {/* 3 Clean Stacked Action Buttons (h-12 + crisp 18x18 vector icons, zero dead gap!) */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('review')}
              className="cr-soft-btn w-full h-12 px-4 rounded-xl font-nunito font-bold text-[13px] flex items-center gap-3"
            >
              <NavChessIcon name="knight" className="w-[18px] h-[18px] text-zinc-300 shrink-0" />
              <span>Opening Review</span>
            </button>
            <button
              type="button"
              onClick={() => (onOpenEndgame ? onOpenEndgame() : onNavigate('endgames'))}
              className="cr-soft-btn w-full h-12 px-4 rounded-xl font-nunito font-bold text-[13px] flex items-center gap-3"
            >
              <NavChessIcon name="king" className="w-[18px] h-[18px] text-zinc-300 shrink-0" />
              <span>Endgame Trainer</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('creator')}
              className="cr-soft-btn w-full h-12 px-4 rounded-xl font-nunito font-bold text-[13px] flex items-center gap-3"
            >
              <NavChessIcon name="plus" className="w-[18px] h-[18px] text-zinc-300 shrink-0" />
              <span>{t('Buat Course', 'Create Course')}</span>
            </button>
          </div>
        </div>

        {/* Col 2: Square Board Card #1 — Middlegame Tactics */}
        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            onOpenMiddlegame ? onOpenMiddlegame(featuredMiddlegame.id) : onNavigate('path')
          }
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (onOpenMiddlegame) {
                onOpenMiddlegame(featuredMiddlegame.id);
              } else {
                onNavigate('path');
              }
            }
          }}
          className="group flex flex-col justify-between gap-3 cursor-pointer"
        >
          <div className="w-full aspect-square rounded-lg overflow-hidden">
            <MiniBoard
              fen={featuredMiddlegame.fen}
              orientation={featuredMiddlegame.color}
              theme={settings.boardTheme}
              pieceStyle={settings.pieceStyle}
            />
          </div>
          <div className="space-y-2.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs px-0.5">
                <span className="font-nunito font-extrabold text-zinc-200 truncate">
                  Middlegame
                </span>
                <span className="font-mono font-bold text-zinc-400 tabular-nums shrink-0">
                  {progress.middlegameRating ?? 800} Elo · {mgDoneCount}/{mgTotalCount}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-[#81b64c] transition-all duration-300"
                  style={{ width: `${mgDoneCount > 0 ? Math.max(6, mgPct) : 0}%` }}
                />
              </div>
            </div>
            <div className="cr-soft-btn w-full h-11 rounded-xl font-nunito font-extrabold text-[13px] flex items-center justify-center group-hover:text-white">
              {t('Latih Middlegame', 'Train Middlegame')}
            </div>
          </div>
        </div>

        {/* Col 3: Square Board Card #2 — Next Opening Lesson */}
        {featuredCourse && (
          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectCourse(featuredCourse)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectCourse(featuredCourse);
              }
            }}
            className="group flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div className="w-full aspect-square rounded-lg overflow-hidden">
              <MiniBoard
                fen={featuredCourse.previewFen}
                orientation={featuredCourse.color}
                theme={settings.boardTheme}
                pieceStyle={settings.pieceStyle}
              />
            </div>
            <div className="space-y-2.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs px-0.5">
                  <span className="font-nunito font-extrabold text-zinc-200 truncate">
                    {featuredCourse.title}
                  </span>
                  <span className="font-mono font-bold text-zinc-400 tabular-nums shrink-0">
                    {featuredLearnedCount}/{featuredCourse.lines.length}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        featuredLearnedCount > 0 ? 8 : 0,
                        Math.round(
                          (featuredLearnedCount / Math.max(1, featuredCourse.lines.length)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <div className="cr-soft-btn w-full h-11 rounded-xl font-nunito font-extrabold text-[13px] flex items-center justify-center group-hover:text-white">
                {t('Pelajaran Selanjutnya', 'Next Lesson')}
              </div>
            </div>
          </div>
        )}

        {/* Col 4: Square Board Card #3 — Game Review Stockfish 19 (Zero fake progress bar, exact baseline!) */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onNavigate('analysis')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('analysis');
            }
          }}
          className="group flex flex-col justify-between gap-3 cursor-pointer"
        >
          <div className="w-full aspect-square rounded-lg overflow-hidden">
            <MiniBoard
              fen="1Q2kb1r/p2n1ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 b k - 1 16"
              orientation="w"
              theme={settings.boardTheme}
              pieceStyle={settings.pieceStyle}
            />
          </div>
          <div className="space-y-2.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs px-0.5">
                <span className="font-nunito font-extrabold text-zinc-200 truncate">
                  Game Review
                </span>
                <span className="font-mono font-bold text-zinc-400 shrink-0">
                  SF19 {(settings.engineFlavor ?? 'lite') === 'full' ? 'Full' : 'Lite'}
                </span>
              </div>
              <div className="h-1.5 flex items-center">
                <span className="text-[11px] font-mono text-zinc-500 leading-none truncate">
                  Chess.com · Lichess · PGN
                </span>
              </div>
            </div>
            <div className="cr-soft-btn w-full h-11 rounded-xl font-nunito font-extrabold text-[13px] flex items-center justify-center group-hover:text-white">
              {t('Ulas Partai', 'Review Game')}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          OPENING COURSE CATALOG SECTION
      ================================================================= */}
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-nunito text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            {filteredCourses.length === 0 &&
            (filteredCommunityCourses.length > 0 || filteredEcoResults.length > 0) ? (
              <>
                {t('Hasil Pencarian', 'Search Results')} (
                {(filteredCommunityCourses.length + filteredEcoResults.length).toLocaleString(
                  isEn ? 'en-US' : 'id-ID'
                )}
                )
              </>
            ) : (
              <>
                {t('Kursus Pembukaan', 'Opening Courses')} (
                {filteredCourses.length === courses.length
                  ? courses.length
                  : `${filteredCourses.length}/${courses.length}`}
                )
              </>
            )}
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('path')}
            className="text-xs font-nunito font-bold text-zinc-400 hover:text-white inline-flex items-center gap-1 transition"
          >
            {t('Lihat Jalur Belajar', 'View Learning Path')} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      {/* Spacious Course Catalog Controls Row: Left (Filters + Wide Search) | Right (2 clean catalog actions) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        {/* Left: Filters + Generous Search input */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-1 md:max-w-lg">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowFiltersMenu((v) => !v)}
              className="cr-soft-btn h-10 px-3 sm:px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-2 whitespace-nowrap"
            >
              <ListFilter className="w-4 h-4 text-zinc-400" />
              {t('Filter', 'Filters')}
              {activeFiltersCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-violet-500 text-white text-[10px]">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {showFiltersMenu && (
              <div className="absolute left-0 mt-2 w-[min(15rem,calc(100vw-2rem))] bg-[#18181b] border border-zinc-800 rounded-xl shadow-2xl p-3.5 z-30 space-y-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    {t('Warna Bidak', 'Piece Color')}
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
                        onClick={() => setColorFilter(c.id)}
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
                    {t('Kategori', 'Category')}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'all', label: t('Semua', 'All') },
                        { id: 'utama', label: translateCourseCategory('utama', lang) },
                        { id: 'gambit', label: translateCourseCategory('gambit', lang) },
                        { id: 'sistem', label: translateCourseCategory('sistem', lang) },
                        { id: 'pertahanan', label: translateCourseCategory('pertahanan', lang) },
                        { id: 'kustom', label: translateCourseCategory('kustom', lang) },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryFilter(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          categoryFilter === cat.id
                            ? 'bg-violet-600 text-white'
                            : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      setColorFilter('all');
                      setCategoryFilter('all');
                    }}
                    className="text-xs text-zinc-400 hover:text-white"
                  >
                    Reset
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

          {/* Search input with inline mini wooden-board icon button on the right */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Cari pembukaan...', 'Search openings...')}
              className="w-full h-10 pl-10 pr-11 rounded-xl bg-[#0e0e11] border border-zinc-800/90 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPositionSearch((v) => !v)}
              title={t('Cari dari langkah di papan', 'Search by board moves')}
              aria-label={t('Cari dari langkah di papan', 'Search by board moves')}
              className={`absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-[4px] overflow-hidden grid grid-cols-2 grid-rows-2 border transition ${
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

        {/* Right: Single clean Community shortcut (no 3rd duplicate Buat Course!) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('eco')}
            className="cr-soft-btn h-10 px-4 rounded-xl font-nunito font-bold text-sm flex items-center gap-2"
          >
            <Globe className="w-4 h-4 text-zinc-400" />
            {t('Course Komunitas', 'Community Courses')}
            <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
          </button>
        </div>
      </div>

      {/* Expandable Search-by-Moves Inline Board Panel */}
      {showPositionSearch && (
        <div className="cr-card rounded-xl p-5 mb-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-4 max-w-[300px] w-full mx-auto">
            <ChessBoard
              fen={searchChess.fen()}
              orientation={searchBoardOrientation}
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
                onClick={() => setSearchBoardOrientation((o) => (o === 'w' ? 'b' : 'w'))}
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
                <Compass className="w-4 h-4 text-violet-400" />
                {t('Cari dari Posisi', 'Search by Position')} (
                {matchingEco.length.toLocaleString(isEn ? 'en-US' : 'id-ID')}{' '}
                {isEn
                  ? matchingEco.length === 1
                    ? 'matching ECO opening'
                    : 'matching ECO openings'
                  : 'pembukaan ECO cocok'}
                )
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
                  onClick={() => setSearchMoves((prev) => [...prev, cand.san])}
                  className="cr-soft-btn px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2"
                >
                  <span className="font-bold text-white">{cand.san}</span>
                  <span className="text-zinc-400">{cand.count}</span>
                </button>
              ))}
            </div>

            {searchMoves.length > 0 && matchingEco.length > 0 && (
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {matchingEco.slice(0, 6).map((eco) => (
                  <div
                    key={`${eco.eco}-${eco.name}-${eco.pgn}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#09090b] border border-zinc-800"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono text-violet-400 mr-2">{eco.eco}</span>
                      <span className="text-xs font-semibold text-zinc-100 truncate">{eco.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTrainEcoOpening(eco, 'w')}
                        className="px-2.5 py-1 rounded-md bg-white hover:bg-zinc-200 text-zinc-950 text-[11px] font-bold"
                      >
                        {t('Latih Putih', 'Train White')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTrainEcoOpening(eco, 'b')}
                        className="cr-soft-btn px-2.5 py-1 rounded-md text-[11px] font-bold"
                      >
                        {t('Latih Hitam', 'Train Black')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2-Column Horizontal Course Grid + Unified Community & ECO Search Results */}
      {filteredCourses.length === 0 &&
      filteredCommunityCourses.length === 0 &&
      filteredEcoResults.length === 0 ? (
        <div className="cr-card rounded-xl p-10 text-center space-y-3">
          <p className="font-nunito text-lg font-bold text-white">
            {t(
              'Tidak ada kursus yang cocok dengan filter ini.',
              'No courses match this filter.'
            )}
          </p>
          <p className="text-sm text-zinc-400">
            {t(
              'Coba reset filter atau telusuri 3.865 pembukaan di Database ECO.',
              'Try resetting filters or browse 3,865 openings in the ECO Database.'
            )}
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setColorFilter('all');
                setCategoryFilter('all');
                setSearchMoves([]);
              }}
              className="cr-soft-btn h-9 px-4 rounded-xl font-nunito font-bold text-sm"
            >
              {t('Reset Filter', 'Reset Filters')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('eco')}
              className="cr-blue-btn h-9 px-4 rounded-xl font-nunito font-bold text-sm"
            >
              {t('Buka Database ECO', 'Open ECO Database')}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredCourses.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8">
              {filteredCourses.map((course) => {
                const learnedCount = course.lines.filter(
                  (l) => progress.learnedLines[lineKey(course.id, l.id)]
                ).length;
                const totalCount = course.lines.length;
                const pct = totalCount > 0 ? learnedCount / totalCount : 0;

                return (
                  <div
                    key={course.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectCourse(course)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCourse(course);
                      }
                    }}
                    className="cr-card group rounded-xl p-2 md:p-2.5 flex gap-3 md:gap-4 text-left cursor-pointer"
                  >
                    {/* Left Square Chessboard Preview (112px phone, 144px sm, 176px md+) */}
                    <div className="size-28 sm:size-36 md:size-44 shrink-0">
                      <MiniBoard
                        fen={course.previewFen}
                        orientation={course.color}
                        theme={settings.boardTheme}
                        pieceStyle={settings.pieceStyle}
                      />
                    </div>

                    {/* Right Info Column */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between min-h-28 sm:min-h-36 md:h-44 py-0.5 pr-0.5 sm:pr-1">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-nunito text-[15px] sm:text-[17px] md:text-xl font-extrabold leading-tight tracking-tight text-zinc-50 group-hover:text-fuchsia-300 transition-colors truncate">
                            {course.title}
                          </h2>
                          {course.isCustom && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteCustomCourse(course.id);
                              }}
                              className="p-1 text-zinc-500 hover:text-red-400 transition shrink-0"
                              title={t('Hapus course kustom', 'Delete custom course')}
                              aria-label={isEn ? `Delete ${course.title}` : `Hapus ${course.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Crimson ECO badge + Side/Level byline (exact GM byline visual rhythm) */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="cr-badge-crimson h-4 px-1.5 rounded text-[9px] font-black uppercase inline-flex items-center tracking-wide">
                            {course.eco}
                          </span>
                          <span className="font-nunito text-[13px] font-bold text-zinc-100 group-hover:text-amber-200 transition-colors">
                            {translateColor(course.color, lang)} · {translateDifficulty(course.difficulty, lang)}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs md:text-sm font-medium text-zinc-400 line-clamp-2 md:line-clamp-3 leading-snug">
                          {course.description}
                        </p>
                      </div>

                      {/* Bottom Meta + 3-Segment Progress Bar + "Mulai belajar ->" */}
                      <div className="space-y-2 mt-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 tabular-nums">
                          {learnedCount > 0 ? (
                            <>
                              <span className="text-zinc-200">
                                {learnedCount}/{totalCount} {t('dipelajari', 'learned')}
                              </span>
                              <span>·</span>
                              <span>{totalCount} {t('line', 'lines')}</span>
                            </>
                          ) : (
                            <span>{totalCount} {t('line', 'lines')}</span>
                          )}
                        </div>

                        {/* Exact 3-segment thin track with zinc-950 notches */}
                        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-700/60 flex">
                          <div
                            className="h-full bg-violet-500 transition-all duration-300"
                            style={{ width: `${Math.round(pct * 100)}%` }}
                          />
                          <span className="absolute left-1/3 inset-y-0 w-[3px] bg-[#09090b]" />
                          <span className="absolute left-2/3 inset-y-0 w-[3px] bg-[#09090b]" />
                        </div>

                        <div className="font-nunito text-[13px] md:text-sm font-extrabold text-zinc-100 group-hover:text-white inline-flex items-center gap-1.5 pt-0.5">
                          {learnedCount > 0
                            ? t('Lanjutkan belajar', 'Continue learning')
                            : t('Mulai belajar', 'Start learning')}
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Matching Community Courses (shown when searching by text or position) */}
          {filteredCommunityCourses.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-nunito text-lg font-extrabold text-white">
                  {t('Course Komunitas', 'Community Courses')} ({filteredCommunityCourses.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('eco')}
                  className="text-xs font-nunito font-bold text-zinc-400 hover:text-white inline-flex items-center gap-1 transition"
                >
                  {t('Lihat semua', 'View all')} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8">
                {filteredCommunityCourses.map((course) => {
                  const learnedCount = course.lines.filter(
                    (l) => progress.learnedLines[lineKey(course.id, l.id)]
                  ).length;
                  const totalCount = course.lines.length;
                  const pct = totalCount > 0 ? learnedCount / totalCount : 0;

                  return (
                    <div
                      key={course.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectCourse(course)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectCourse(course);
                        }
                      }}
                      className="cr-card group rounded-xl p-2 md:p-2.5 flex gap-3 md:gap-4 text-left cursor-pointer"
                    >
                      <div className="size-28 sm:size-36 md:size-44 shrink-0">
                        <MiniBoard
                          fen={course.previewFen}
                          orientation={course.color}
                          theme={settings.boardTheme}
                          pieceStyle={settings.pieceStyle}
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between min-h-28 sm:min-h-36 md:h-44 py-0.5 pr-0.5 sm:pr-1">
                        <div>
                          <h3 className="font-nunito text-[15px] sm:text-[17px] md:text-xl font-extrabold leading-tight tracking-tight text-zinc-50 group-hover:text-fuchsia-300 transition-colors truncate">
                            {course.title}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="cr-badge-crimson h-4 px-1.5 rounded text-[9px] font-black uppercase inline-flex items-center tracking-wide">
                              {course.eco}
                            </span>
                            <span className="font-nunito text-[13px] font-bold text-zinc-100">
                              {translateColor(course.color, lang)} · {translateDifficulty(course.difficulty, lang)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs md:text-sm font-medium text-zinc-400 line-clamp-2 md:line-clamp-3 leading-snug">
                            {course.description}
                          </p>
                        </div>
                        <div className="space-y-2 mt-2">
                          <div className="text-xs font-bold text-zinc-400 tabular-nums">
                            {totalCount} {t('line', 'lines')}
                          </div>
                          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-700/60 flex">
                            <div
                              className="h-full bg-violet-500 transition-all duration-300"
                              style={{ width: `${Math.round(pct * 100)}%` }}
                            />
                          </div>
                          <div className="font-nunito text-[13px] md:text-sm font-extrabold text-zinc-100 group-hover:text-white inline-flex items-center gap-1.5 pt-0.5">
                            {t('Mulai belajar', 'Start learning')}
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Matching ECO Database Openings (shown when searching so openings like Bongcloud always appear directly!) */}
          {visibleEcoCards.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-nunito text-lg font-extrabold text-white">
                  {t('Database Pembukaan ECO', 'ECO Opening Database')} (
                  {filteredEcoResults.length.toLocaleString(isEn ? 'en-US' : 'id-ID')})
                </h2>
                {filteredEcoResults.length > 12 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('eco')}
                    className="text-xs font-nunito font-bold text-zinc-400 hover:text-white inline-flex items-center gap-1 transition"
                  >
                    {t('Jelajahi semua', 'Browse all')} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
                {visibleEcoCards.map(({ eco, fen }) => (
                  <div
                    key={`${eco.eco}-${eco.name}-${eco.pgn}`}
                    className="cr-card rounded-xl p-2.5 flex gap-3.5 text-left"
                  >
                    <div className="size-24 sm:size-28 shrink-0">
                      <MiniBoard
                        fen={fen}
                        orientation={searchBoardOrientation}
                        theme={settings.boardTheme}
                        pieceStyle={settings.pieceStyle}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="cr-badge-crimson h-4 px-1.5 rounded text-[9px] font-black uppercase inline-flex items-center tracking-wide shrink-0">
                            {eco.eco}
                          </span>
                          <h3 className="font-nunito text-sm sm:text-base font-extrabold text-zinc-50 truncate">
                            {eco.name}
                          </h3>
                        </div>
                        <p className="mt-1.5 text-xs font-mono text-zinc-400 line-clamp-2">
                          {eco.pgn}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 mt-2.5">
                        <button
                          type="button"
                          onClick={() => handleTrainEcoOpening(eco, 'w')}
                          className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-nunito font-extrabold text-xs transition"
                        >
                          {t('Latih Putih', 'Train White')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTrainEcoOpening(eco, 'b')}
                          className="cr-soft-btn px-3 py-1.5 rounded-lg font-nunito font-bold text-xs"
                        >
                          {t('Latih Hitam', 'Train Black')}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};
