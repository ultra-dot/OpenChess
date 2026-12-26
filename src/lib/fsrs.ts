import type { AppLanguage, FsrsCard, FsrsRating } from '../types/chess';

/**
 * FSRS-4.5 (Free Spaced Repetition Scheduler) implementation.
 * Schedules opening line reviews right before predicted forgetting.
 */
const W = [
  0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0234, 1.616,
  0.1544, 1.0824, 1.9813, 0.0953, 0.2975, 2.2042, 0.2407, 2.9466, 0.5034,
  0.6567,
];

const REQUEST_RETENTION = 0.9;
const DECAY = -0.5;
const FACTOR = Math.pow(0.9, 1 / DECAY) - 1;
const DAY_MS = 24 * 60 * 60 * 1000;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function createFsrsCard(courseId: string, lineId: string, now = Date.now()): FsrsCard {
  return {
    courseId,
    lineId,
    due: now,
    stability: 0.4,
    difficulty: 5.0,
    reps: 0,
    lapses: 0,
    lastReview: now,
    state: 'new',
  };
}

export function getRetrievability(card: FsrsCard, now = Date.now()): number {
  if (card.reps === 0 || card.stability <= 0) return 0;
  const elapsedDays = Math.max(0, (now - card.lastReview) / DAY_MS);
  return Math.pow(1 + (FACTOR * elapsedDays) / card.stability, DECAY);
}

function nextIntervalDays(stability: number): number {
  const interval = (stability / FACTOR) * (Math.pow(REQUEST_RETENTION, 1 / DECAY) - 1);
  return Math.max(0.05, Math.min(365, interval));
}

function initDifficulty(rating: FsrsRating): number {
  return clamp(W[4] - Math.exp(W[5] * (rating - 1)) + 1, 1, 10);
}

function nextDifficulty(d: number, rating: FsrsRating): number {
  const nextD = d - W[6] * (rating - 3);
  const meanReverted = W[7] * initDifficulty(3) + (1 - W[7]) * nextD;
  return clamp(meanReverted, 1, 10);
}

function nextRecallStability(d: number, s: number, r: number, rating: FsrsRating): number {
  const hardPenalty = rating === 2 ? W[15] : 1;
  const easyBonus = rating === 4 ? W[16] : 1;
  return (
    s *
    (1 +
      Math.exp(W[8]) *
        (11 - d) *
        Math.pow(s, -W[9]) *
        (Math.exp((1 - r) * W[10]) - 1) *
        hardPenalty *
        easyBonus)
  );
}

function nextForgetStability(d: number, s: number, r: number): number {
  return (
    W[11] *
    Math.pow(d, -W[12]) *
    (Math.pow(s + 1, W[13]) - 1) *
    Math.exp((1 - r) * W[14])
  );
}

export function reviewFsrsCard(
  card: FsrsCard,
  rating: FsrsRating,
  now = Date.now()
): FsrsCard {
  const isFirst = card.reps === 0;
  let stability: number;
  let difficulty: number;
  let lapses = card.lapses;
  let state: FsrsCard['state'] = 'review';

  if (isFirst) {
    stability = W[rating - 1];
    difficulty = initDifficulty(rating);
    if (rating === 1) {
      lapses += 1;
      state = 'learning';
    }
  } else {
    const r = getRetrievability(card, now);
    difficulty = nextDifficulty(card.difficulty, rating);
    if (rating === 1) {
      stability = Math.max(0.1, nextForgetStability(difficulty, card.stability, r));
      lapses += 1;
      state = 'relearning';
    } else {
      stability = Math.max(0.2, nextRecallStability(difficulty, card.stability, r, rating));
      state = 'review';
    }
  }

  let intervalDays: number;
  if (rating === 1) {
    // Re-queue in 5 minutes for missed line
    intervalDays = 5 / (24 * 60);
  } else if (isFirst && rating === 2) {
    intervalDays = 0.5; // 12 hours
  } else if (isFirst && rating === 3) {
    intervalDays = 1; // 1 day
  } else if (isFirst && rating === 4) {
    intervalDays = 3; // 3 days
  } else {
    intervalDays = nextIntervalDays(stability);
  }

  return {
    ...card,
    stability,
    difficulty,
    reps: card.reps + 1,
    lapses,
    lastReview: now,
    due: now + Math.round(intervalDays * DAY_MS),
    state,
  };
}

/**
 * Derive FSRS rating automatically from performance on an opening line.
 */
export function gradeLinePerformance(mistakes: number, hintsUsed: number): FsrsRating {
  if (mistakes >= 2 || hintsUsed >= 2) return 1; // Again
  if (mistakes === 1 || hintsUsed === 1) return 2; // Hard
  return 3; // Good
}

export function formatDueRelative(
  dueMs: number,
  langOrNow?: AppLanguage | number,
  nowArg?: number
): string {
  const lang: AppLanguage = typeof langOrNow === 'string' ? langOrNow : 'en';
  const now = typeof langOrNow === 'number' ? langOrNow : (nowArg ?? Date.now());
  const isEn = lang === 'en';
  const diff = dueMs - now;
  if (diff <= 0) return isEn ? 'Due now' : 'Siap diulang sekarang';
  const mins = Math.round(diff / 60000);
  if (mins < 60) {
    return isEn
      ? mins === 1
        ? 'In 1 min'
        : `In ${mins} mins`
      : `Dalam ${mins} menit`;
  }
  const hours = Math.round(mins / 60);
  if (hours < 24) {
    return isEn
      ? hours === 1
        ? 'In 1 hr'
        : `In ${hours} hrs`
      : `Dalam ${hours} jam`;
  }
  const days = Math.round(hours / 24);
  return isEn
    ? days === 1
      ? 'In 1 day'
      : `In ${days} days`
    : `Dalam ${days} hari`;
}
