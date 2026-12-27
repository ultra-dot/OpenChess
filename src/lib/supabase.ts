import { createClient, type Session, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { AppSettings, UserProgress } from '../types/chess';
import { DEFAULT_PROGRESS, DEFAULT_SETTINGS } from './storage';
import { logger } from './logger';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export type AuthSession = Session;
export type AuthUser = User;

/**
 * Hydrate a clean UserProgress from remote cloud data (used when switching accounts
 * so previous account's local data is NEVER merged into a different user's account).
 */
export function normalizeRemoteProgress(remote?: Partial<UserProgress> | null): UserProgress {
  if (!remote) return { ...DEFAULT_PROGRESS };
  return {
    ...DEFAULT_PROGRESS,
    ...remote,
    learnedLines: { ...(remote.learnedLines ?? {}) },
    fsrsCards: { ...(remote.fsrsCards ?? {}) },
    courseDepth: { ...(remote.courseDepth ?? {}) },
    arenaRating: { ...(remote.arenaRating ?? {}) },
    completedMiddlegames: [...(remote.completedMiddlegames ?? [])],
    completedEndgames: [...(remote.completedEndgames ?? [])],
    completedBookChapters: [...(remote.completedBookChapters ?? [])],
    reviewedGames: [...(remote.reviewedGames ?? [])].slice(0, 25),
    favoriteIds: [...(remote.favoriteIds ?? [])],
    customCourses: [...(remote.customCourses ?? [])],
    sf19ExpandedLines: { ...(remote.sf19ExpandedLines ?? {}) },
    activityLog: { ...(remote.activityLog ?? {}) },
    leaderboard: [...(remote.leaderboard ?? [])].slice(0, 100),
    streak: { ...DEFAULT_PROGRESS.streak, ...(remote.streak ?? {}) },
    profile: {
      ...DEFAULT_PROGRESS.profile!,
      ...(remote.profile ?? {}),
    },
  };
}

/**
 * Non-destructive merge between local guest progress and cloud progress.
 * Respects explicit `resetAt` timestamps so a reset on one device is never undone by stale caches.
 */
export function mergeUserProgress(
  local: UserProgress,
  remote?: Partial<UserProgress> | null
): UserProgress {
  if (!remote) return local;

  const localReset = local.resetAt ?? 0;
  const remoteReset = remote.resetAt ?? 0;
  if (remoteReset > localReset) {
    return normalizeRemoteProgress(remote);
  }
  if (localReset > remoteReset) {
    return local;
  }

  const mergedLearned: Record<string, boolean> = {
    ...(remote.learnedLines ?? {}),
    ...local.learnedLines,
  };

  const mergedFsrs = { ...(remote.fsrsCards ?? {}) };
  for (const [k, localCard] of Object.entries(local.fsrsCards ?? {})) {
    const remoteCard = mergedFsrs[k];
    if (!remoteCard || (localCard.lastReview ?? 0) >= (remoteCard.lastReview ?? 0)) {
      mergedFsrs[k] = localCard;
    }
  }

  const mergedActivity: Record<string, number> = { ...(remote.activityLog ?? {}) };
  for (const [day, count] of Object.entries(local.activityLog ?? {})) {
    mergedActivity[day] = Math.max(mergedActivity[day] ?? 0, count);
  }

  const mergedArena: Record<string, number> = { ...(remote.arenaRating ?? {}) };
  for (const [cid, elo] of Object.entries(local.arenaRating ?? {})) {
    mergedArena[cid] = Math.max(mergedArena[cid] ?? 0, elo);
  }

  const customById = new Map((remote.customCourses ?? []).map((c) => [c.id, c]));
  for (const c of local.customCourses ?? []) {
    customById.set(c.id, c);
  }

  const mergedSf19: Record<string, NonNullable<UserProgress['sf19ExpandedLines']>[string]> = {
    ...(remote.sf19ExpandedLines ?? {}),
  };
  for (const [cid, lines] of Object.entries(local.sf19ExpandedLines ?? {})) {
    const existing = mergedSf19[cid] ?? [];
    const seen = new Set(existing.map((l) => l.id));
    mergedSf19[cid] = [...existing, ...lines.filter((l) => !seen.has(l.id))];
  }

  const mergedLeaderboard = [
    ...(local.leaderboard ?? []),
    ...(remote.leaderboard ?? []),
  ]
    .filter((entry, idx, arr) => arr.findIndex((x) => x.id === entry.id) === idx)
    .sort((a, b) => b.score - a.score)
    .slice(0, 100);

  const mergedReviews = [
    ...(local.reviewedGames ?? []),
    ...(remote.reviewedGames ?? []),
  ]
    .filter(
      (item, idx, arr) =>
        arr.findIndex((x) => x.id === item.id || x.pgn.trim() === item.pgn.trim()) === idx
    )
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, 25);

  const localStreak = local.streak ?? DEFAULT_PROGRESS.streak;
  const remoteStreak = remote.streak ?? DEFAULT_PROGRESS.streak;
  const bestStreak =
    localStreak.lastActiveDate >= remoteStreak.lastActiveDate
      ? {
          count: Math.max(localStreak.count, remoteStreak.count),
          lastActiveDate: localStreak.lastActiveDate || remoteStreak.lastActiveDate,
        }
      : {
          count: Math.max(localStreak.count, remoteStreak.count),
          lastActiveDate: remoteStreak.lastActiveDate,
        };

  return {
    ...DEFAULT_PROGRESS,
    ...remote,
    ...local,
    learnedLines: mergedLearned,
    fsrsCards: mergedFsrs,
    courseDepth: { ...(remote.courseDepth ?? {}), ...(local.courseDepth ?? {}) },
    arenaRating: mergedArena,
    middlegameRating: Math.max(local.middlegameRating ?? 800, remote.middlegameRating ?? 800),
    completedMiddlegames: Array.from(
      new Set([...(remote.completedMiddlegames ?? []), ...(local.completedMiddlegames ?? [])])
    ),
    endgameRating: Math.max(local.endgameRating ?? 800, remote.endgameRating ?? 800),
    completedEndgames: Array.from(
      new Set([...(remote.completedEndgames ?? []), ...(local.completedEndgames ?? [])])
    ),
    completedBookChapters: Array.from(
      new Set([...(remote.completedBookChapters ?? []), ...(local.completedBookChapters ?? [])])
    ),
    reviewedGames: mergedReviews,
    favoriteIds: Array.from(
      new Set([...(remote.favoriteIds ?? []), ...(local.favoriteIds ?? [])])
    ),
    customCourses: Array.from(customById.values()),
    sf19ExpandedLines: mergedSf19,
    activityLog: mergedActivity,
    leaderboard: mergedLeaderboard,
    streak: bestStreak,
    totalMovesPlayed: Math.max(local.totalMovesPlayed ?? 0, remote.totalMovesPlayed ?? 0),
    totalLinesCompleted: Math.max(local.totalLinesCompleted ?? 0, remote.totalLinesCompleted ?? 0),
    profile: {
      ...DEFAULT_PROGRESS.profile!,
      ...(remote.profile ?? {}),
      ...(local.profile ?? {}),
      username: local.profile?.username || remote.profile?.username || '',
      bio: local.profile?.bio || remote.profile?.bio || '',
    },
  };
}

export async function fetchCloudSync(userId: string): Promise<{
  progress?: Partial<UserProgress> | null;
  settings?: Partial<AppSettings> | null;
} | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('user_sync')
    .select('progress_json, settings_json')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    logger.warn('CloudSync', 'Failed to fetch cloud state', { code: error.code });
    return null;
  }
  if (!data) return null;
  return {
    progress: (data.progress_json as Partial<UserProgress>) ?? null,
    settings: (data.settings_json as Partial<AppSettings>) ?? null,
  };
}

export async function deleteCloudSync(userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('user_sync').delete().eq('user_id', userId);
  if (error) {
    logger.warn('CloudSync', 'Failed to delete cloud state', { code: error.code });
    return false;
  }
  return true;
}

export async function pushCloudSync(
  user: User,
  progress: UserProgress,
  settings: AppSettings
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('user_sync').upsert(
    {
      user_id: user.id,
      email: user.email ?? null,
      display_name: progress.profile?.username || user.user_metadata?.full_name || null,
      progress_json: progress,
      settings_json: { ...DEFAULT_SETTINGS, ...settings },
    },
    { onConflict: 'user_id' }
  );
  if (error) {
    logger.warn('CloudSync', 'Failed to push cloud state', { code: error.code });
    return false;
  }
  return true;
}
