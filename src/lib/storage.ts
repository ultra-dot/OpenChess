import type { AppSettings, Course, DepthLevel, FsrsRating, UserProgress } from '../types/chess';
import { createFsrsCard, reviewFsrsCard } from './fsrs';

const PROGRESS_KEY = 'openchess_progress_v1';
const SETTINGS_KEY = 'openchess_settings_v1';
export const CHESSCOM_USER_KEY = 'openchess_chesscom_user';
const OWNER_UID_KEY = 'openchess_owner_uid';

export function getStoredOwnerUid(): string | null {
  try {
    const val = localStorage.getItem(OWNER_UID_KEY)?.trim();
    return val || null;
  } catch {
    return null;
  }
}

export function setStoredOwnerUid(uid: string | null): void {
  try {
    if (uid) {
      localStorage.setItem(OWNER_UID_KEY, uid);
    } else {
      localStorage.removeItem(OWNER_UID_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearLocalAccountProgress(): void {
  try {
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(CHESSCOM_USER_KEY);
    localStorage.removeItem(OWNER_UID_KEY);
  } catch {
    // ignore storage errors
  }
}

const LEGACY_PROGRESS_KEY = 'catur' + 'reps_progress_v1';
const LEGACY_SETTINGS_KEY = 'catur' + 'reps_settings_v1';
const LEGACY_USER_KEY = 'catur' + 'reps_chesscom_user';

export function getSavedChessComUser(): string {
  try {
    const current = localStorage.getItem(CHESSCOM_USER_KEY);
    if (current !== null) return current;
    const legacy = localStorage.getItem(LEGACY_USER_KEY);
    if (legacy !== null) {
      localStorage.setItem(CHESSCOM_USER_KEY, legacy);
      return legacy;
    }
    return '';
  } catch {
    return '';
  }
}

export function setSavedChessComUser(username: string): void {
  try {
    localStorage.setItem(CHESSCOM_USER_KEY, username);
  } catch {
    // ignore storage errors
  }
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  boardTheme: 'wood',
  pieceStyle: 'staunty',
  boardSize: 'lg',
  coachTextSize: 'md',
  coachNotesMode: 'auto',
  arrowsMode: 'notes',
  showEvalBar: true,
  skipSharedStart: true,
  soundEnabled: true,
  confettiEnabled: true,
  showCoordinates: true,
  lichessToken: '',
  // Fast 1.8 MB Lite NNUE by default; switching to Full (~95 MB) prompts user confirmation once
  engineFlavor: 'lite',
};

export const DEFAULT_PROGRESS: UserProgress = {
  learnedLines: {},
  fsrsCards: {},
  courseDepth: {},
  arenaRating: {},
  middlegameRating: 800,
  completedMiddlegames: [],
  endgameRating: 800,
  completedEndgames: [],
  completedBookChapters: [],
  reviewedGames: [],
  streak: {
    count: 0,
    lastActiveDate: '',
  },
  totalMovesPlayed: 0,
  totalLinesCompleted: 0,
  leaderboard: [],
  customCourses: [],
  favoriteIds: [],
  sf19ExpandedLines: {},
  activityLog: {},
  profile: {
    username: '',
    bio: '',
    avatarPiece: 'p',
    avatarColor: 'w',
    avatarBg: '#e4e4e7',
  },
};

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayIso(): string {
  const d = new Date(Date.now() - 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadProgress(): UserProgress {
  try {
    let raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      raw = localStorage.getItem(LEGACY_PROGRESS_KEY);
      if (raw) localStorage.setItem(PROGRESS_KEY, raw);
    }
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedEndgames: parsed.completedEndgames ?? [],
      completedBookChapters: parsed.completedBookChapters ?? [],
      streak: {
        ...DEFAULT_PROGRESS.streak,
        ...(parsed.streak ?? {}),
      },
      activityLog: {
        ...(parsed.activityLog ?? {}),
      },
      sf19ExpandedLines: {
        ...(parsed.sf19ExpandedLines ?? {}),
      },
      profile: {
        ...DEFAULT_PROGRESS.profile!,
        ...(parsed.profile ?? {}),
      },
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function loadSettings(): AppSettings {
  try {
    let raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      raw = localStorage.getItem(LEGACY_SETTINGS_KEY);
      if (raw) localStorage.setItem(SETTINGS_KEY, raw);
    }
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function lineKey(courseId: string, lineId: string): string {
  return `${courseId}::${lineId}`;
}

export function touchDailyStreak(progress: UserProgress): UserProgress {
  const today = getTodayIso();
  const prevLog = progress.activityLog ?? {};
  const nextLog = {
    ...prevLog,
    [today]: (prevLog[today] ?? 0) + 1,
  };
  if (progress.streak.lastActiveDate === today) {
    return {
      ...progress,
      activityLog: nextLog,
    };
  }
  const yesterday = getYesterdayIso();
  const nextCount =
    progress.streak.lastActiveDate === yesterday ? progress.streak.count + 1 : 1;
  return {
    ...progress,
    activityLog: nextLog,
    streak: {
      count: nextCount,
      lastActiveDate: today,
    },
  };
}

export function markLineLearned(
  progress: UserProgress,
  courseId: string,
  lineId: string
): UserProgress {
  const key = lineKey(courseId, lineId);
  const alreadyLearned = Boolean(progress.learnedLines[key]);
  const existingCard = progress.fsrsCards[key] ?? createFsrsCard(courseId, lineId);
  // Make newly learned lines immediately eligible for Practice mode
  const nextCard = alreadyLearned ? existingCard : { ...existingCard, due: Date.now() };

  const updated = touchDailyStreak({
    ...progress,
    learnedLines: {
      ...progress.learnedLines,
      [key]: true,
    },
    fsrsCards: {
      ...progress.fsrsCards,
      [key]: nextCard,
    },
    totalLinesCompleted: progress.totalLinesCompleted + 1,
  });
  return updated;
}

export function recordPracticeReview(
  progress: UserProgress,
  courseId: string,
  lineId: string,
  rating: FsrsRating
): UserProgress {
  const key = lineKey(courseId, lineId);
  const card = progress.fsrsCards[key] ?? createFsrsCard(courseId, lineId);
  const reviewed = reviewFsrsCard(card, rating);

  return touchDailyStreak({
    ...progress,
    learnedLines: {
      ...progress.learnedLines,
      [key]: true,
    },
    fsrsCards: {
      ...progress.fsrsCards,
      [key]: reviewed,
    },
  });
}

export function resetCourseProgress(progress: UserProgress, courseId: string): UserProgress {
  const prefix = `${courseId}::`;
  const learnedLines = { ...progress.learnedLines };
  const fsrsCards = { ...progress.fsrsCards };
  for (const k of Object.keys(learnedLines)) {
    if (k.startsWith(prefix)) delete learnedLines[k];
  }
  for (const k of Object.keys(fsrsCards)) {
    if (k.startsWith(prefix)) delete fsrsCards[k];
  }
  const arenaRating = { ...progress.arenaRating };
  delete arenaRating[courseId];
  return {
    ...progress,
    learnedLines,
    fsrsCards,
    arenaRating,
  };
}

export function setCourseDepthPref(
  progress: UserProgress,
  courseId: string,
  depth: DepthLevel
): UserProgress {
  return {
    ...progress,
    courseDepth: {
      ...progress.courseDepth,
      [courseId]: depth,
    },
  };
}

export function addLeaderboardScore(
  progress: UserProgress,
  mode: 'drill' | 'timetrial',
  course: Course,
  score: number
): UserProgress {
  if (score <= 0) return progress;
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode,
    courseId: course.id,
    courseTitle: course.title,
    score,
    date: Date.now(),
  };
  const nextBoard = [entry, ...progress.leaderboard]
    .sort((a, b) => b.score - a.score)
    .slice(0, 100);
  return touchDailyStreak({
    ...progress,
    leaderboard: nextBoard,
  });
}

export function exportBackupJson(progress: UserProgress, settings: AppSettings): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      progress,
      settings,
    },
    null,
    2
  );
}

const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB DoS guard
const FORBIDDEN_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function parseBackupJson(raw: string): {
  progress?: UserProgress;
  settings?: AppSettings;
} {
  if (raw.length > MAX_BACKUP_BYTES) {
    throw new Error('Backup file exceeds maximum allowed size (2 MB).');
  }
  const parsed = JSON.parse(raw, (key, value) =>
    FORBIDDEN_JSON_KEYS.has(key) ? undefined : value
  ) as {
    progress?: Partial<UserProgress>;
    settings?: Partial<AppSettings>;
  };
  if (!parsed || typeof parsed !== 'object' || (!parsed.progress && !parsed.settings)) {
    throw new Error('Invalid OpenChess backup file format.');
  }
  return {
    progress: parsed.progress
      ? {
          ...DEFAULT_PROGRESS,
          ...parsed.progress,
          completedEndgames: parsed.progress.completedEndgames ?? [],
          completedBookChapters: parsed.progress.completedBookChapters ?? [],
          streak: { ...DEFAULT_PROGRESS.streak, ...(parsed.progress.streak ?? {}) },
        }
      : undefined,
    settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : undefined,
  };
}
