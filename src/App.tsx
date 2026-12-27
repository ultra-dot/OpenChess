import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Cloud, Flame, LogIn, LogOut, Settings, Trophy } from 'lucide-react';
import type {
  AppRoute,
  AppSettings,
  CloudSyncState,
  Course,
  DepthLevel,
  EcoOpening,
  SavedGameReview,
  UserProgress,
} from './types/chess';
import { BUILTIN_COURSES } from './data/courses';
import { COMMUNITY_CURATED_COURSES, type CommunityCuratedCourse } from './data/communityCourses';
import { expandCoursesWithEco } from './lib/courseExpander';
import { localizeCommunityCourse, localizeCourse } from './lib/contentI18n';
import { setEngineFlavor } from './lib/engine';
import {
  addLeaderboardScore,
  clearLocalAccountProgress,
  DEFAULT_PROGRESS,
  getSavedChessComUser,
  getStoredOwnerUid,
  loadProgress,
  loadSettings,
  markLineLearned,
  recordPracticeReview,
  resetCourseProgress,
  saveProgress,
  saveSettings,
  setCourseDepthPref,
  setStoredOwnerUid,
  touchDailyStreak,
} from './lib/storage';
import { OpenChessLogo } from './components/OpenChessLogo';
import { ChessPieceSvg } from './components/ChessPieces';
import { NavChessIcon, type NavChessIconName } from './components/NavIcons';
import { SettingsModal } from './components/SettingsModal';
import { AuthModal } from './components/AuthModal';
import { EngineDownloadModal } from './components/EngineDownloadModal';
import { CatalogView } from './components/CatalogView';
import {
  deleteCloudSync,
  fetchCloudSync,
  isSupabaseConfigured,
  mergeUserProgress,
  normalizeRemoteProgress,
  pushCloudSync,
  supabase,
  type AuthUser,
} from './lib/supabase';

const CourseTrainer = lazy(() =>
  import('./components/CourseTrainer').then((m) => ({ default: m.CourseTrainer }))
);
const AnalysisView = lazy(() =>
  import('./components/AnalysisView').then((m) => ({ default: m.AnalysisView }))
);
const EndgameView = lazy(() =>
  import('./components/EndgameView').then((m) => ({ default: m.EndgameView }))
);
const CourseCreatorView = lazy(() =>
  import('./components/CourseCreatorView').then((m) => ({ default: m.CourseCreatorView }))
);
const OpeningReviewView = lazy(() =>
  import('./components/OpeningReviewView').then((m) => ({ default: m.OpeningReviewView }))
);
const EcoDatabaseView = lazy(() =>
  import('./components/EcoDatabaseView').then((m) => ({ default: m.EcoDatabaseView }))
);
const LeaderboardsView = lazy(() =>
  import('./components/LeaderboardsView').then((m) => ({ default: m.LeaderboardsView }))
);
const BooksView = lazy(() =>
  import('./components/BooksView').then((m) => ({ default: m.BooksView }))
);
const LearningPathView = lazy(() =>
  import('./components/LearningPathView').then((m) => ({ default: m.LearningPathView }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);

const VALID_ROUTES = new Set<AppRoute>([
  'catalog',
  'trainer',
  'analysis',
  'endgames',
  'review',
  'creator',
  'leaderboards',
  'eco',
  'books',
  'path',
  'profile',
]);

interface NavHistoryState {
  route: AppRoute;
  courseId?: string | null;
  bookId?: string | null;
}

function parseUrlLocation(): NavHistoryState {
  try {
    // Support both clean pathnames (/books/...) and any legacy hash URLs (#/books/...)
    const fromHash = window.location.hash.replace(/^#\/?/, '').trim();
    const fromPath = window.location.pathname.replace(/^\/+|\/+$/g, '').trim();
    const raw = fromPath || fromHash;
    if (!raw) return { route: 'catalog', courseId: null, bookId: null };
    const [seg0, seg1] = raw.split('/');
    const candidate = seg0 as AppRoute;
    if (!VALID_ROUTES.has(candidate)) {
      return { route: 'catalog', courseId: null, bookId: null };
    }
    const decodedSub = seg1 ? decodeURIComponent(seg1) : null;
    if (candidate === 'trainer') {
      return { route: 'trainer', courseId: decodedSub, bookId: null };
    }
    if (candidate === 'books') {
      return { route: 'books', bookId: decodedSub, courseId: null };
    }
    return { route: candidate, courseId: null, bookId: null };
  } catch {
    return { route: 'catalog', courseId: null, bookId: null };
  }
}

function buildPathUrl(state: NavHistoryState): string {
  if (state.route === 'catalog') return '/';
  if (state.route === 'trainer' && state.courseId) {
    return `/trainer/${encodeURIComponent(state.courseId)}`;
  }
  if (state.route === 'books' && state.bookId) {
    return `/books/${encodeURIComponent(state.bookId)}`;
  }
  return `/${state.route}`;
}

export function App() {
  const initialNav = useMemo(() => parseUrlLocation(), []);
  const [route, setRoute] = useState<AppRoute>(
    initialNav.route === 'trainer' && !initialNav.courseId ? 'catalog' : initialNav.route
  );
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(initialNav.bookId ?? null);
  const [selectedMiddlegameId, setSelectedMiddlegameId] = useState<string | null>(null);
  const [selectedTrackCourseId, setSelectedTrackCourseId] = useState<string | null>(null);
  const [pathOverviewNonce, setPathOverviewNonce] = useState(0);
  const [selectedEndgameId, setSelectedEndgameId] = useState<string | null>(null);
  const [analysisInitialPgn, setAnalysisInitialPgn] = useState<string | undefined>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const pgn = params.get('pgn')?.trim();
      if (pgn && pgn.length <= 16_000) return pgn;
      const fen = params.get('fen')?.trim();
      if (fen && fen.length <= 200) return fen;
    } catch {
      // ignore invalid query params
    }
    return undefined;
  });

  const courseCacheRef = useRef<Map<string, Course>>(new Map());
  const allCoursesRef = useRef<Course[]>([]);
  const communityCoursesRef = useRef<CommunityCuratedCourse[]>([]);
  const pendingCourseIdRef = useRef<string | null>(
    initialNav.route === 'trainer' ? initialNav.courseId ?? null : null
  );

  const [ecoOpenings, setEcoOpenings] = useState<EcoOpening[]>([]);
  const [ecoLoading, setEcoLoading] = useState(true);
  const [showGlobalSettings, setShowGlobalSettings] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'recovery'>('signin');
  const [showFullEngineConfirm, setShowFullEngineConfirm] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>('idle');
  const cloudHydratedRef = useRef(false);
  const hydratedUidRef = useRef<string | null>(null);
  const authUserRef = useRef<AuthUser | null>(null);
  const latestProgressRef = useRef(progress);
  const latestSettingsRef = useRef(settings);
  authUserRef.current = authUser;
  latestProgressRef.current = progress;
  latestSettingsRef.current = settings;
  // Keep heavy static-browse tabs mounted once visited for instant (<1ms) menu switching
  const [visitedBrowseTabs, setVisitedBrowseTabs] = useState<{ catalog: boolean; eco: boolean }>(() => ({
    catalog: initialNav.route === 'catalog',
    eco: initialNav.route === 'eco',
  }));

  useEffect(() => {
    if (route === 'catalog' && !visitedBrowseTabs.catalog) {
      setVisitedBrowseTabs((prev) => ({ ...prev, catalog: true }));
    } else if (route === 'eco' && !visitedBrowseTabs.eco) {
      setVisitedBrowseTabs((prev) => ({ ...prev, eco: true }));
    }
  }, [route, visitedBrowseTabs.catalog, visitedBrowseTabs.eco]);

  const savedUsername = useMemo(() => {
    const fromProfile = progress.profile?.username?.trim();
    if (fromProfile) return fromProfile;
    const fromAuth =
      (authUser?.user_metadata?.full_name as string | undefined)?.trim() ||
      (authUser?.user_metadata?.name as string | undefined)?.trim() ||
      authUser?.email?.split('@')[0]?.trim();
    if (fromAuth) return fromAuth;
    try {
      return getSavedChessComUser() || ((settings.language ?? 'en') === 'en' ? 'Player' : 'Pemain');
    } catch {
      return (settings.language ?? 'en') === 'en' ? 'Player' : 'Pemain';
    }
  }, [route, progress.profile?.username, authUser, settings.language]);

  const avatarPiece = progress.profile?.avatarPiece ?? 'p';
  const avatarColor = progress.profile?.avatarColor ?? 'w';
  const avatarBg = progress.profile?.avatarBg ?? '#e4e4e7';

  useEffect(() => {
    let cancelled = false;
    fetch('/data/eco-openings.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: EcoOpening[]) => {
        if (!cancelled) {
          setEcoOpenings(Array.isArray(data) ? data : []);
          setEcoLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setEcoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Supabase Auth session listener: single hydration (no double-fetch), strict cross-account isolation, PKCE & recovery handling
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const cleanAuthCallbackParams = () => {
      try {
        const url = new URL(window.location.href);
        const hadAuthParams =
          url.searchParams.has('code') ||
          url.searchParams.has('error') ||
          url.searchParams.has('error_description') ||
          url.hash.includes('access_token=');
        if (!hadAuthParams) return;
        url.searchParams.delete('code');
        url.searchParams.delete('error');
        url.searchParams.delete('error_description');
        url.searchParams.delete('error_code');
        const nextHash = url.hash.includes('access_token=') ? '' : url.hash;
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${nextHash}`);
      } catch {
        // ignore URL cleanup issues
      }
    };

    const hydrateForUser = async (user: AuthUser | null) => {
      if (!active) return;
      setAuthUser(user);
      if (!user) {
        hydratedUidRef.current = null;
        cloudHydratedRef.current = false;
        setCloudSyncState('idle');
        return;
      }
      // Prevent duplicate concurrent or repeated hydration for the already-hydrated user
      if (hydratedUidRef.current === user.id && cloudHydratedRef.current) {
        return;
      }
      hydratedUidRef.current = user.id;
      setCloudSyncState('syncing');

      const remote = await fetchCloudSync(user.id);
      if (!active || hydratedUidRef.current !== user.id) return;

      const storedOwner = getStoredOwnerUid();
      const canMergeGuest = storedOwner === null || storedOwner === user.id;
      const baseProgress = canMergeGuest
        ? mergeUserProgress(latestProgressRef.current, remote?.progress)
        : normalizeRemoteProgress(remote?.progress);

      // Auto-fill display name from OAuth/email only if user hasn't chosen one yet
      const oauthName =
        (user.user_metadata?.full_name as string | undefined)?.trim() ||
        (user.user_metadata?.name as string | undefined)?.trim() ||
        user.email?.split('@')[0]?.trim() ||
        '';
      const finalProgress: UserProgress =
        !baseProgress.profile?.username?.trim() && oauthName
          ? {
              ...baseProgress,
              profile: {
                ...DEFAULT_PROGRESS.profile!,
                ...(baseProgress.profile ?? {}),
                username: oauthName.slice(0, 32),
              },
            }
          : baseProgress;

      const mergedSettings: AppSettings = remote?.settings
        ? { ...latestSettingsRef.current, ...remote.settings }
        : latestSettingsRef.current;

      setStoredOwnerUid(user.id);
      latestProgressRef.current = finalProgress;
      latestSettingsRef.current = mergedSettings;
      setProgress(finalProgress);
      if (remote?.settings) {
        setSettings(mergedSettings);
      }

      cloudHydratedRef.current = true;
      const ok = await pushCloudSync(user, finalProgress, mergedSettings);
      if (active) {
        setCloudSyncState(ok ? 'synced' : 'error');
        cleanAuthCallbackParams();
      }
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthModalMode('recovery');
        setShowAuthModal(true);
      }
      if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (session?.user) setAuthUser(session.user);
        return;
      }
      hydrateForUser(session?.user ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Debounced auto-sync to Supabase whenever signed-in user updates progress/settings
  useEffect(() => {
    if (!authUser || !cloudHydratedRef.current) return;
    setCloudSyncState('syncing');
    const timer = window.setTimeout(async () => {
      const ok = await pushCloudSync(authUser, progress, settings);
      setCloudSyncState(ok ? 'synced' : 'error');
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [authUser, progress, settings]);

  // Flush pending cloud sync when user switches tabs or closes window
  useEffect(() => {
    const flushNow = () => {
      const u = authUserRef.current;
      if (!u || !cloudHydratedRef.current) return;
      void pushCloudSync(u, latestProgressRef.current, latestSettingsRef.current);
    };
    const onVisChange = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('pagehide', flushNow);
    return () => {
      window.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pagehide', flushNow);
    };
  }, []);

  const handleRetryCloudSync = async () => {
    if (!authUser) return;
    setCloudSyncState('syncing');
    const ok = await pushCloudSync(authUser, latestProgressRef.current, latestSettingsRef.current);
    setCloudSyncState(ok ? 'synced' : 'error');
  };

  const handleDeleteCloudData = async (): Promise<boolean> => {
    if (!authUser) return false;
    setCloudSyncState('syncing');
    const ok = await deleteCloudSync(authUser.id);
    if (ok) {
      const resetProgress: UserProgress = {
        ...DEFAULT_PROGRESS,
        resetAt: Date.now(),
        profile: latestProgressRef.current.profile,
      };
      latestProgressRef.current = resetProgress;
      setProgress(resetProgress);
      setCloudSyncState('synced');
    } else {
      setCloudSyncState('error');
    }
    return ok;
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    // Flush latest progress before signing out, then clear local account data to prevent cross-account leaks
    if (authUser && cloudHydratedRef.current) {
      await pushCloudSync(authUser, latestProgressRef.current, latestSettingsRef.current);
    }
    await supabase.auth.signOut();
    clearLocalAccountProgress();
    const freshGuest: UserProgress = { ...DEFAULT_PROGRESS };
    latestProgressRef.current = freshGuest;
    setProgress(freshGuest);
    setAuthUser(null);
    hydratedUidRef.current = null;
    cloudHydratedRef.current = false;
    setCloudSyncState('idle');
  };

  const isEn = (settings.language ?? 'en') === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  useEffect(() => {
    saveSettings(settings);
    setEngineFlavor(settings.engineFlavor ?? 'lite');
    document.title =
      (settings.language ?? 'en') === 'en'
        ? 'OpenChess | Chess Opening Trainer & Game Analysis'
        : 'OpenChess | Latihan Pembukaan & Analisis Catur';
    document.documentElement.lang = (settings.language ?? 'en') === 'en' ? 'en' : 'id';
  }, [settings]);

  const expandedBuiltins = useMemo(
    () =>
      expandCoursesWithEco(BUILTIN_COURSES, ecoOpenings, settings.language).map((c) =>
        localizeCourse(c, settings.language)
      ),
    [ecoOpenings, settings.language]
  );

  const expandedCommunityCourses = useMemo<CommunityCuratedCourse[]>(() => {
    const expanded = expandCoursesWithEco(
      COMMUNITY_CURATED_COURSES,
      ecoOpenings,
      settings.language
    );
    return expanded.map((c, idx) =>
      localizeCommunityCourse(
        {
          ...COMMUNITY_CURATED_COURSES[idx],
          ...c,
        },
        settings.language
      )
    );
  }, [ecoOpenings, settings.language]);

  const allCourses = useMemo(
    () => [...progress.customCourses, ...expandedBuiltins],
    [progress.customCourses, expandedBuiltins]
  );

  // Keep refs updated for popstate (Mouse M4 Back / M5 Forward) restoration
  allCoursesRef.current = allCourses;
  communityCoursesRef.current = expandedCommunityCourses;

  // Restore direct #/trainer/<id> URL on first load
  useEffect(() => {
    const pendingId = pendingCourseIdRef.current;
    if (!pendingId) return;
    const found =
      courseCacheRef.current.get(pendingId) ??
      allCourses.find((c) => c.id === pendingId) ??
      expandedCommunityCourses.find((c) => c.id === pendingId);
    if (found) {
      pendingCourseIdRef.current = null;
      setActiveCourse(attachSavedSf19Lines(found));
      setRoute('trainer');
    } else if (!ecoLoading) {
      pendingCourseIdRef.current = null;
      setRoute('catalog');
      window.history.replaceState({ route: 'catalog', courseId: null, bookId: null }, '', '/');
    }
  }, [allCourses, expandedCommunityCourses, ecoLoading]);

  // Browser History API sync with clean pathname URLs (/path, /books/..., /analysis)
  const pushHistory = (next: NavHistoryState) => {
    const nextPath = buildPathUrl(next);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(next, '', nextPath);
    }
  };

  useEffect(() => {
    const initState: NavHistoryState = {
      route: initialNav.route === 'trainer' && !initialNav.courseId ? 'catalog' : initialNav.route,
      courseId: initialNav.courseId ?? null,
      bookId: initialNav.bookId ?? null,
    };
    window.history.replaceState(initState, '', buildPathUrl(initState));

    const onPopState = (e: PopStateEvent) => {
      const state: NavHistoryState =
        e.state && typeof e.state === 'object' && VALID_ROUTES.has(e.state.route)
          ? (e.state as NavHistoryState)
          : parseUrlLocation();

      setSelectedBookId(state.route === 'books' ? state.bookId ?? null : null);

      if (state.route === 'trainer') {
        const cid = state.courseId ?? null;
        const found = cid
          ? courseCacheRef.current.get(cid) ??
            allCoursesRef.current.find((c) => c.id === cid) ??
            communityCoursesRef.current.find((c) => c.id === cid)
          : null;
        if (found) {
          setActiveCourse(found);
          setRoute('trainer');
        } else {
          setRoute('catalog');
        }
      } else {
        setRoute(state.route);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialNav]);

  // Helper: append any permanently saved Stockfish 19 expanded lines for a course (deduplicated)
  const attachSavedSf19Lines = (course: Course): Course => {
    const saved = progress.sf19ExpandedLines?.[course.id];
    if (!saved || saved.length === 0) return course;
    const existingIds = new Set(course.lines.map((l) => l.id));
    const existingKeys = new Set(course.lines.map((l) => l.moves.map((m) => m.san).join(' ')));
    const extra = saved.filter(
      (l) => !existingIds.has(l.id) && !existingKeys.has(l.moves.map((m) => m.san).join(' '))
    );
    return extra.length > 0 ? { ...course, lines: [...course.lines, ...extra] } : course;
  };

  // Keep activeCourse synced when eco expansion, language, or saved SF19 lines update
  const syncedActiveCourse = useMemo(() => {
    if (!activeCourse) return null;
    const match =
      allCourses.find((c) => c.id === activeCourse.id) ??
      expandedCommunityCourses.find((c) => c.id === activeCourse.id);
    const base =
      match && match.lines.length >= activeCourse.lines.length
        ? match
        : activeCourse;
    return localizeCourse(attachSavedSf19Lines(base), settings.language);
  }, [activeCourse, allCourses, expandedCommunityCourses, progress.sf19ExpandedLines, settings.language]);

  const handleRestoreBackup = (data: { progress?: UserProgress; settings?: AppSettings }) => {
    if (data.progress) setProgress(data.progress);
    if (data.settings) setSettings(data.settings);
  };

  const handleSelectCourse = (course: Course) => {
    const enriched = attachSavedSf19Lines(course);
    courseCacheRef.current.set(enriched.id, enriched);
    setActiveCourse(enriched);
    setSelectedBookId(null);
    setRoute('trainer');
    pushHistory({ route: 'trainer', courseId: enriched.id, bookId: null });
    window.scrollTo(0, 0);
  };

  const handleUpdateActiveCourse = (updated: Course) => {
    courseCacheRef.current.set(updated.id, updated);
    setActiveCourse(updated);
    const sf19Lines = updated.lines.filter((l) => l.id.startsWith('sf19-exp-'));
    if (sf19Lines.length > 0) {
      setProgress((prev) => ({
        ...prev,
        sf19ExpandedLines: {
          ...(prev.sf19ExpandedLines ?? {}),
          [updated.id]: sf19Lines,
        },
      }));
    }
  };

  const handleNavigate = (next: AppRoute) => {
    setRoute(next);
    setSelectedBookId(null);
    if (next === 'path') {
      setSelectedMiddlegameId(null);
      setPathOverviewNonce((n) => n + 1);
    }
    pushHistory({ route: next, courseId: null, bookId: null });
    window.scrollTo(0, 0);
  };

  const handleOpenMiddlegame = (challengeId: string) => {
    setSelectedMiddlegameId(challengeId);
    setSelectedBookId(null);
    setRoute('path');
    pushHistory({ route: 'path', courseId: null, bookId: null });
    window.scrollTo(0, 0);
  };

  const handleOpenTrack = (courseId?: string) => {
    setSelectedMiddlegameId(null);
    setSelectedTrackCourseId(courseId ?? null);
    setSelectedBookId(null);
    setRoute('path');
    pushHistory({ route: 'path', courseId: null, bookId: null });
    window.scrollTo(0, 0);
  };

  const handleOpenEndgame = (challengeId?: string) => {
    setSelectedEndgameId(challengeId ?? null);
    setSelectedBookId(null);
    setRoute('endgames');
    pushHistory({ route: 'endgames', courseId: null, bookId: null });
    window.scrollTo(0, 0);
  };

  const handleSelectBookId = (bookId: string | null) => {
    setSelectedBookId(bookId);
    setRoute('books');
    pushHistory({ route: 'books', bookId, courseId: null });
    window.scrollTo(0, 0);
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    if (patch.engineFlavor === 'full' && (settings.engineFlavor ?? 'lite') !== 'full') {
      let alreadyConfirmed = false;
      try {
        alreadyConfirmed = localStorage.getItem('openchess_sf_full_confirmed') === '1';
      } catch {
        alreadyConfirmed = false;
      }
      if (!alreadyConfirmed) {
        const { engineFlavor: _ignored, ...rest } = patch;
        if (Object.keys(rest).length > 0) {
          setSettings((prev) => ({ ...prev, ...rest }));
        }
        setShowFullEngineConfirm(true);
        return;
      }
    }
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleConfirmFullEngine = () => {
    try {
      localStorage.setItem('openchess_sf_full_confirmed', '1');
    } catch {
      // ignore storage errors
    }
    setShowFullEngineConfirm(false);
    setSettings((prev) => ({ ...prev, engineFlavor: 'full' }));
  };

  const handleSaveCustomCourse = (course: Course) => {
    setProgress((prev) => ({
      ...prev,
      customCourses: [course, ...prev.customCourses],
    }));
    handleSelectCourse(course);
  };

  const handleDeleteCustomCourse = (courseId: string) => {
    setProgress((prev) => ({
      ...prev,
      customCourses: prev.customCourses.filter((c) => c.id !== courseId),
    }));
  };

  const sidebarNavItems: Array<{
    id: AppRoute;
    label: string;
    icon: NavChessIconName;
    match: AppRoute[];
  }> = [
    { id: 'catalog', label: t('Beranda', 'Home'), icon: 'pawn', match: ['catalog', 'trainer', 'creator'] },
    { id: 'path', label: t('Jalur Belajar', 'Learning Path'), icon: 'rook', match: ['path', 'endgames'] },
    { id: 'analysis', label: 'Game Review', icon: 'queen', match: ['analysis', 'review'] },
    { id: 'books', label: t('Buku Catur', 'Chess Books'), icon: 'bishop', match: ['books'] },
    { id: 'eco', label: t('Komunitas', 'Community'), icon: 'grid', match: ['eco'] },
  ];

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-[#09090b] text-zinc-100">
      {/* ===================================================================
          EXACT CHESS.COM FIXED LEFT VERTICAL SIDEBAR (DESKTOP lg+)
      =================================================================== */}
      <aside className="hidden lg:flex flex-col justify-between w-[196px] shrink-0 bg-[#121215] border-r border-zinc-800/70 sticky top-0 h-dvh select-none z-40">
        <div className="flex flex-col py-4 px-3 gap-1">
          {/* Brand — Crisp balanced Crowned Pawn + Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('catalog')}
            className="flex items-center gap-2.5 px-2.5 py-2 mb-3 hover:opacity-90 transition-opacity text-left"
            aria-label={t('Beranda OpenChess', 'OpenChess Home')}
          >
            <OpenChessLogo className="w-6 h-6 shrink-0" />
            <span className="font-nunito font-black text-[19px] tracking-tight text-white leading-none">
              OpenChess
            </span>
          </button>

          {/* Vertical Nav Links — Crisp 18x18 Vector Chess Icons */}
          <nav aria-label={t('Navigasi utama', 'Main navigation')} className="flex flex-col gap-0.5">
            {sidebarNavItems.map((item) => {
              const active = item.match.includes(route);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`h-10 px-2.5 rounded-lg flex items-center gap-3 text-[13.5px] font-nunito font-bold transition-colors text-left ${
                    active
                      ? 'bg-[#202026] text-white'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/45'
                  }`}
                >
                  <NavChessIcon
                    name={item.icon}
                    className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                      active ? 'text-white' : 'text-zinc-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Pinned Records, Account Sync & Profile */}
        <div className="p-3 border-t border-zinc-800/70 space-y-1.5">
          <button
            type="button"
            onClick={() => handleNavigate('leaderboards')}
            className={`w-full h-9 px-2.5 rounded-lg flex items-center justify-between text-xs font-nunito font-bold transition-colors ${
              route === 'leaderboards'
                ? 'bg-[#202026] text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/45'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Trophy className="w-4 h-4 shrink-0" />
              {t('Rekor', 'Records')}
            </span>
            <span className="font-mono text-[11px] text-amber-400 flex items-center gap-0.5">
              <Flame className="w-3.5 h-3.5 fill-amber-500" />
              {progress.streak.count}
            </span>
          </button>

          {!authUser ? (
            isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="w-full h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-xs font-nunito font-bold text-zinc-300 hover:text-white bg-zinc-800/45 hover:bg-zinc-800 transition-colors"
              >
                <LogIn className="w-4 h-4 text-[#81b64c] shrink-0" />
                <span className="truncate">{t('Masuk / Sync', 'Sign In')}</span>
              </button>
            )
          ) : (
            <div className="w-full h-8 px-2.5 rounded-lg flex items-center justify-between text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5 truncate">
                <Cloud
                  className={`w-3.5 h-3.5 shrink-0 ${
                    cloudSyncState === 'syncing'
                      ? 'text-amber-400 animate-pulse'
                      : cloudSyncState === 'error'
                      ? 'text-red-400'
                      : 'text-[#81b64c]'
                  }`}
                />
                {cloudSyncState === 'error' ? (
                  <button
                    type="button"
                    onClick={handleRetryCloudSync}
                    className="truncate text-red-400 hover:text-red-300 underline"
                  >
                    {t('Gagal · Coba lagi', 'Sync failed · Retry')}
                  </button>
                ) : (
                  <span className="truncate">
                    {cloudSyncState === 'syncing'
                      ? t('Menyinkronkan...', 'Syncing...')
                      : t('Tersinkron', 'Cloud Synced')}
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="p-1 rounded hover:text-white transition shrink-0"
                title={t('Keluar', 'Sign Out')}
                aria-label={t('Keluar', 'Sign Out')}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div
            className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border transition-colors ${
              route === 'profile'
                ? 'bg-[#202026] border-zinc-700'
                : 'bg-[#18181c] border-zinc-800/70'
            }`}
          >
            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className="flex items-center gap-2 min-w-0 flex-1 text-left"
              title={t('Buka halaman profil', 'Open profile page')}
            >
              <div
                className="size-7 rounded-md p-0.5 shrink-0"
                style={{ backgroundColor: avatarBg }}
              >
                <ChessPieceSvg
                  type={avatarPiece}
                  color={avatarColor}
                  styleVariant={settings.pieceStyle}
                />
              </div>
              <span className="font-nunito font-bold text-xs text-zinc-100 truncate">
                {savedUsername}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowGlobalSettings(true)}
              className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition shrink-0"
              title={t('Pengaturan', 'Settings')}
              aria-label={t('Pengaturan', 'Settings')}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ===================================================================
          COMPACT MOBILE & TABLET TOP BAR (< lg)
      =================================================================== */}
      <header className="lg:hidden sticky top-0 z-40 w-full bg-[#121215]/95 backdrop-blur-md border-b border-zinc-800/70 px-3 sm:px-5 pt-[env(safe-area-inset-top)]">
        <div className="h-13 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleNavigate('catalog')}
            className="flex items-center gap-2 min-h-[44px] pr-2"
            aria-label={t('Beranda OpenChess', 'OpenChess Home')}
          >
            <OpenChessLogo className="w-6 h-6 shrink-0" />
            <span className="font-nunito font-black text-[17px] tracking-tight text-white">
              OpenChess
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            {!authUser ? (
              isSupabaseConfigured && (
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className="h-10 px-2.5 rounded-lg bg-zinc-800/70 hover:bg-zinc-800 border border-zinc-700/70 flex items-center gap-1.5 text-xs font-nunito font-bold text-zinc-100"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#81b64c] shrink-0" />
                  <span>{t('Masuk', 'Sign In')}</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={cloudSyncState === 'error' ? handleRetryCloudSync : handleSignOut}
                className="h-10 px-2.5 rounded-lg bg-[#18181c] border border-zinc-800 flex items-center gap-1.5 text-[11px] font-bold text-zinc-300"
                title={
                  cloudSyncState === 'error'
                    ? t('Gagal sinkron · Coba lagi', 'Sync failed · Retry')
                    : t('Keluar', 'Sign Out')
                }
                aria-label={
                  cloudSyncState === 'error'
                    ? t('Coba sinkronisasi lagi', 'Retry sync')
                    : t('Keluar', 'Sign Out')
                }
              >
                <Cloud
                  className={`w-3.5 h-3.5 shrink-0 ${
                    cloudSyncState === 'syncing'
                      ? 'text-amber-400 animate-pulse'
                      : cloudSyncState === 'error'
                      ? 'text-red-400'
                      : 'text-[#81b64c]'
                  }`}
                />
                <LogOut className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavigate('leaderboards')}
              className="h-10 px-2.5 rounded-lg bg-[#18181c] border border-zinc-800 flex items-center gap-1 text-xs font-mono font-bold text-white"
              title={t('Rekor & Streak', 'Records & Streak')}
              aria-label={t('Rekor & Streak', 'Records & Streak')}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-500" />
              {progress.streak.count}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className={`size-10 rounded-lg border flex items-center justify-center p-1 transition ${
                route === 'profile'
                  ? 'border-violet-500 bg-violet-500/15'
                  : 'border-zinc-800 bg-[#18181c]'
              }`}
              title={t('Profil', 'Profile')}
              aria-label={t('Profil', 'Profile')}
            >
              <span
                className="size-6 rounded-[4px] p-0.5 inline-flex items-center justify-center"
                style={{ backgroundColor: avatarBg }}
              >
                <ChessPieceSvg
                  type={avatarPiece}
                  color={avatarColor}
                  styleVariant={settings.pieceStyle}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowGlobalSettings(true)}
              className="size-10 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 flex items-center justify-center"
              aria-label={t('Pengaturan', 'Settings')}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Column (reserves bottom clearance for mobile bottom nav) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-dvh pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-zinc-700 border-t-[#81b64c] animate-spin" />
            </div>
          }
        >
        {visitedBrowseTabs.catalog && (
          <div className={route === 'catalog' ? '' : 'hidden'}>
            <CatalogView
              courses={allCourses}
              communityCourses={expandedCommunityCourses}
              ecoOpenings={ecoOpenings}
              ecoLoading={ecoLoading}
              progress={progress}
              settings={settings}
              onSelectCourse={handleSelectCourse}
              onNavigate={handleNavigate}
              onOpenMiddlegame={handleOpenMiddlegame}
              onOpenEndgame={handleOpenEndgame}
              onDeleteCustomCourse={handleDeleteCustomCourse}
            />
          </div>
        )}

        {route === 'trainer' && syncedActiveCourse && (
          <CourseTrainer
            course={syncedActiveCourse}
            progress={progress}
            settings={settings}
            onBack={() => handleNavigate('catalog')}
            onUpdateSettings={handleUpdateSettings}
            onRestoreBackup={handleRestoreBackup}
            onSetDepth={(courseId: string, depth: DepthLevel) =>
              setProgress((prev) => setCourseDepthPref(prev, courseId, depth))
            }
            onMarkLearned={(courseId: string, lineId: string) =>
              setProgress((prev) => markLineLearned(prev, courseId, lineId))
            }
            onRecordPractice={(courseId: string, lineId: string, rating: 1 | 2 | 3 | 4) =>
              setProgress((prev) => recordPracticeReview(prev, courseId, lineId, rating))
            }
            onRecordLeaderboard={(mode, course, score) =>
              setProgress((prev) => addLeaderboardScore(prev, mode, course, score))
            }
            onUpdateArenaRating={(courseId, newRating) =>
              setProgress((prev) =>
                touchDailyStreak({
                  ...prev,
                  arenaRating: { ...prev.arenaRating, [courseId]: newRating },
                })
              )
            }
            onResetCourse={(courseId) =>
              setProgress((prev) => resetCourseProgress(prev, courseId))
            }
            onUpdateCourse={handleUpdateActiveCourse}
            onGoToMiddlegame={handleOpenTrack}
          />
        )}

        {route === 'path' && (
          <LearningPathView
            courses={allCourses}
            progress={progress}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onRestoreBackup={handleRestoreBackup}
            onSelectCourse={handleSelectCourse}
            onNavigate={handleNavigate}
            initialMiddlegameId={selectedMiddlegameId}
            onConsumeInitialMiddlegame={() => setSelectedMiddlegameId(null)}
            initialTrackCourseId={selectedTrackCourseId}
            onConsumeInitialTrack={() => setSelectedTrackCourseId(null)}
            overviewNonce={pathOverviewNonce}
            onOpenEndgame={(challengeId) => {
              handleOpenEndgame(challengeId);
            }}
            onCompleteMiddlegame={(challengeId, eloDelta) =>
              setProgress((prev) => {
                const existing = prev.completedMiddlegames ?? [];
                const already = existing.includes(challengeId);
                return touchDailyStreak({
                  ...prev,
                  middlegameRating: already
                    ? prev.middlegameRating ?? 800
                    : (prev.middlegameRating ?? 800) + eloDelta,
                  completedMiddlegames: already ? existing : [...existing, challengeId],
                });
              })
            }
          />
        )}

        {route === 'analysis' && (
          <AnalysisView
            settings={settings}
            progress={progress}
            onUpdateSettings={handleUpdateSettings}
            onRestoreBackup={handleRestoreBackup}
            initialPgn={analysisInitialPgn}
            onSaveReviewedGame={(entry: SavedGameReview) =>
              setProgress((prev) => {
                const existing = prev.reviewedGames ?? [];
                const deduped = existing.filter(
                  (g) => g.id !== entry.id && g.pgn.trim() !== entry.pgn.trim()
                );
                return {
                  ...prev,
                  reviewedGames: [entry, ...deduped].slice(0, 25),
                };
              })
            }
            onDeleteReviewedGame={(id: string) =>
              setProgress((prev) => ({
                ...prev,
                reviewedGames: (prev.reviewedGames ?? []).filter((g) => g.id !== id),
              }))
            }
          />
        )}

        {route === 'endgames' && (
          <EndgameView
            progress={progress}
            settings={settings}
            initialChallengeId={selectedEndgameId}
            onConsumeInitialChallenge={() => setSelectedEndgameId(null)}
            onUpdateSettings={handleUpdateSettings}
            onRestoreBackup={handleRestoreBackup}
            onCompleteEndgame={(challengeId, eloDelta) =>
              setProgress((prev) => {
                const already = prev.completedEndgames.includes(challengeId);
                return touchDailyStreak({
                  ...prev,
                  endgameRating: already ? prev.endgameRating : prev.endgameRating + eloDelta,
                  completedEndgames: already
                    ? prev.completedEndgames
                    : [...prev.completedEndgames, challengeId],
                });
              })
            }
          />
        )}

        {route === 'books' && (
          <BooksView
            settings={settings}
            progress={progress}
            selectedBookId={selectedBookId}
            onSelectBookId={handleSelectBookId}
            onTrainChapter={handleSelectCourse}
            onAnalyzePgn={(pgn) => {
              setAnalysisInitialPgn(pgn);
              handleNavigate('analysis');
            }}
            onCompleteChapter={(chapterId) =>
              setProgress((prev) => {
                const existing = prev.completedBookChapters ?? [];
                if (existing.includes(chapterId)) return prev;
                return touchDailyStreak({
                  ...prev,
                  completedBookChapters: [...existing, chapterId],
                });
              })
            }
          />
        )}

        {route === 'creator' && (
          <CourseCreatorView
            settings={settings}
            existingCourses={allCourses}
            onUpdateSettings={handleUpdateSettings}
            onSaveCourse={handleSaveCustomCourse}
          />
        )}

        {route === 'review' && (
          <OpeningReviewView
            settings={settings}
            onOpenInAnalysis={(pgn) => {
              setAnalysisInitialPgn(pgn);
              handleNavigate('analysis');
            }}
            onTrainFromGame={handleSelectCourse}
          />
        )}

        {visitedBrowseTabs.eco && (
          <div className={route === 'eco' ? '' : 'hidden'}>
            <EcoDatabaseView
              ecoOpenings={ecoOpenings}
              customCourses={progress.customCourses}
              curatedCommunityCourses={expandedCommunityCourses}
              loading={ecoLoading}
              progress={progress}
              settings={settings}
              onSelectCourse={handleSelectCourse}
              onNavigate={handleNavigate}
              onToggleFavorite={(id) =>
                setProgress((prev) => {
                  const exists = prev.favoriteIds.includes(id);
                  return {
                    ...prev,
                    favoriteIds: exists
                      ? prev.favoriteIds.filter((x) => x !== id)
                      : [...prev.favoriteIds, id],
                  };
                })
              }
            />
          </div>
        )}

        {route === 'leaderboards' && (
          <LeaderboardsView
            progress={progress}
            courses={[...allCourses, ...expandedCommunityCourses]}
            onSelectCourse={handleSelectCourse}
            language={settings.language}
          />
        )}

        {route === 'profile' && (
          <ProfileView
            progress={progress}
            settings={settings}
            courses={[...allCourses, ...expandedCommunityCourses]}
            authEmail={authUser?.email ?? null}
            cloudSyncState={cloudSyncState}
            onOpenAuth={
              isSupabaseConfigured
                ? () => {
                    setAuthModalMode('signin');
                    setShowAuthModal(true);
                  }
                : undefined
            }
            onSignOut={handleSignOut}
            onRetrySync={handleRetryCloudSync}
            onDeleteCloudData={handleDeleteCloudData}
            onOpenPasswordChange={
              authUser
                ? () => {
                    setAuthModalMode('recovery');
                    setShowAuthModal(true);
                  }
                : undefined
            }
            onUpdateProgress={(updater) => setProgress((prev) => updater(prev))}
            onUpdateSettings={handleUpdateSettings}
            onOpenAdvancedSettings={() => setShowGlobalSettings(true)}
            onRestoreBackup={handleRestoreBackup}
          />
        )}
        </Suspense>
      </main>

      {/* Structured clean dark footer on browse pages */}
      {route !== 'trainer' && route !== 'creator' && route !== 'endgames' && route !== 'analysis' && (
        <footer className="border-t border-zinc-800/70 bg-[#0b0b0e] mt-10 sm:mt-16 px-4 sm:px-8 pt-8 sm:pt-10 pb-8">
          <div className="max-w-[1360px] mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 pb-8">
              {/* Col 1: Brand */}
              <div className="col-span-2 md:col-span-1 space-y-3">
                <button
                  type="button"
                  onClick={() => handleNavigate('catalog')}
                  className="flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <OpenChessLogo className="w-5 h-5 shrink-0" />
                  <span className="font-nunito font-black text-lg tracking-tight text-white">
                    OpenChess
                  </span>
                </button>
              </div>

              {/* Col 2: Latihan */}
              <div className="space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  {t('Latihan', 'Train')}
                </h3>
                <ul className="space-y-2 text-sm text-zinc-400">
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('path')}
                      className="hover:text-white transition-colors"
                    >
                      {t('Jalur Belajar', 'Learning Path')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('catalog')}
                      className="hover:text-white transition-colors"
                    >
                      {t(`Pembukaan (${allCourses.length})`, `Openings (${allCourses.length})`)}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('books')}
                      className="hover:text-white transition-colors"
                    >
                      {t('Buku Catur', 'Chess Books')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleOpenEndgame()}
                      className="hover:text-white transition-colors"
                    >
                      Endgame Trainer
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('eco')}
                      className="hover:text-white transition-colors"
                    >
                      {t('Course Komunitas', 'Community Courses')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Col 3: Analisis & Tools */}
              <div className="space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  {t('Analisis', 'Analysis')}
                </h3>
                <ul className="space-y-2 text-sm text-zinc-400">
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('analysis')}
                      className="hover:text-white transition-colors"
                    >
                      Game Review
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('review')}
                      className="hover:text-white transition-colors"
                    >
                      Opening Review
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('creator')}
                      className="hover:text-white transition-colors"
                    >
                      {t('Buat Course', 'Create Course')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleNavigate('leaderboards')}
                      className="hover:text-white transition-colors"
                    >
                      {t('Rekor & Jadwal Ulang', 'Records & Review')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Col 4: Ringkasan Lokal */}
              <div className="space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  {t('Ringkasan', 'Overview')}
                </h3>
                <div className="space-y-1.5 text-xs font-mono text-zinc-400">
                  <div className="flex items-center justify-between max-w-[200px]">
                    <span className="text-zinc-500">{t('Dipelajari', 'Learned')}</span>
                    <span className="text-zinc-200 font-bold">
                      {Object.keys(progress.learnedLines).length} {t('line', 'lines')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between max-w-[200px]">
                    <span className="text-zinc-500">Endgame</span>
                    <span className="text-zinc-200 font-bold">{progress.endgameRating} Elo</span>
                  </div>
                  <div className="flex items-center justify-between max-w-[200px]">
                    <span className="text-zinc-500">Streak</span>
                    <span className="text-zinc-200 font-bold">
                      {progress.streak.count}{' '}
                      {isEn ? (progress.streak.count === 1 ? 'day' : 'days') : 'hari'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Meta Strip + Language Toggle */}
            <div className="pt-6 border-t border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
              <span>© {new Date().getFullYear()} OpenChess</span>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <div className="inline-flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleUpdateSettings({ language: 'id' })}
                    className={`transition-colors ${
                      !isEn ? 'text-white font-bold' : 'text-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    Bahasa Indonesia
                  </button>
                  <span className="text-zinc-700">·</span>
                  <button
                    type="button"
                    onClick={() => handleUpdateSettings({ language: 'en' })}
                    className={`transition-colors ${
                      isEn ? 'text-white font-bold' : 'text-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    English
                  </button>
                </div>
                <span className="text-zinc-700 hidden sm:inline">|</span>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-zinc-400 hover:text-white transition-colors font-nunito font-bold"
                >
                  {t('Ke atas ↑', 'Back to top ↑')}
                </button>
              </div>
            </div>
          </div>
        </footer>
      )}
      </div>

      <SettingsModal
        open={showGlobalSettings}
        onClose={() => setShowGlobalSettings(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        progress={progress}
        onRestoreBackup={handleRestoreBackup}
      />

      <AuthModal
        open={showAuthModal}
        initialMode={authModalMode}
        onClose={() => {
          setShowAuthModal(false);
          setAuthModalMode('signin');
        }}
        language={settings.language}
      />

      <EngineDownloadModal
        open={showFullEngineConfirm}
        onCancel={() => setShowFullEngineConfirm(false)}
        onConfirm={handleConfirmFullEngine}
        language={settings.language}
      />

      {/* ===================================================================
          MOBILE & TABLET BOTTOM TAB BAR (< lg, 1-thumb primary navigation)
      =================================================================== */}
      <nav
        aria-label={t('Navigasi bawah', 'Bottom navigation')}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#121215]/95 backdrop-blur-md border-t border-zinc-800/80 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 h-15 px-1">
          {(
            [
              { id: 'catalog' as AppRoute, icon: 'pawn' as NavChessIconName, label: t('Beranda', 'Home'), match: ['catalog', 'trainer', 'review', 'creator'] as AppRoute[] },
              { id: 'path' as AppRoute, icon: 'rook' as NavChessIconName, label: t('Jalur', 'Path'), match: ['path', 'endgames'] as AppRoute[] },
              { id: 'analysis' as AppRoute, icon: 'queen' as NavChessIconName, label: t('Ulasan', 'Review'), match: ['analysis'] as AppRoute[] },
              { id: 'books' as AppRoute, icon: 'bishop' as NavChessIconName, label: t('Buku', 'Books'), match: ['books'] as AppRoute[] },
              { id: 'eco' as AppRoute, icon: 'grid' as NavChessIconName, label: t('Komunitas', 'Community'), match: ['eco'] as AppRoute[] },
            ]
          ).map((item) => {
            const active = item.match.includes(route);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-lg transition-colors ${
                  active ? 'text-white' : 'text-zinc-500 active:text-zinc-200'
                }`}
              >
                <NavChessIcon
                  name={item.icon}
                  className={`w-[19px] h-[19px] shrink-0 ${active ? 'text-[#81b64c]' : 'text-zinc-400'}`}
                />
                <span className="font-nunito font-bold text-[10px] leading-none truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
