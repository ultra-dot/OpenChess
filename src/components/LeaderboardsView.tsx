import React, { useMemo, useState } from 'react';
import { Clock, Trophy, Zap } from 'lucide-react';
import type { AppLanguage, Course, UserProgress } from '../types/chess';
import { formatDueRelative } from '../lib/fsrs';
import { lineKey } from '../lib/storage';
import { NavChessIcon } from './NavIcons';

interface LeaderboardsViewProps {
  progress: UserProgress;
  courses: Course[];
  onSelectCourse: (course: Course) => void;
  language?: AppLanguage;
}

type Timeframe = 'week' | 'month' | 'all';

export const LeaderboardsView: React.FC<LeaderboardsViewProps> = ({
  progress,
  courses,
  onSelectCourse,
  language = 'en',
}) => {
  const isEn = language === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);
  const [tab, setTab] = useState<'drill' | 'timetrial'>('drill');
  const [timeframe, setTimeframe] = useState<Timeframe>('all');

  const entries = useMemo(() => {
    const now = Date.now();
    const cutoff =
      timeframe === 'week'
        ? now - 7 * 86400000
        : timeframe === 'month'
        ? now - 30 * 86400000
        : 0;
    return progress.leaderboard
      .filter((e) => e.mode === tab && e.date >= cutoff)
      .sort((a, b) => b.score - a.score);
  }, [progress.leaderboard, tab, timeframe]);

  const top3 = entries.slice(0, 3);
  const restEntries = entries.slice(3, 18);

  const learnedCount = Object.keys(progress.learnedLines).length;
  const fsrsCards = useMemo(
    () => Object.values(progress.fsrsCards).sort((a, b) => a.due - b.due),
    [progress.fsrsCards]
  );

  // Per-course mastery summary ("Course Kamu")
  const activeCourseStats = useMemo(() => {
    return courses
      .map((c) => {
        const learned = c.lines.filter(
          (l) => progress.learnedLines[lineKey(c.id, l.id)]
        ).length;
        const arena = progress.arenaRating[c.id];
        return { course: c, learned, total: c.lines.length, arena };
      })
      .filter((x) => x.learned > 0 || typeof x.arena === 'number')
      .sort((a, b) => b.learned - a.learned);
  }, [courses, progress.learnedLines, progress.arenaRating]);

  const formatScore = (score: number) =>
    tab === 'drill'
      ? `x${score}`
      : `${score} ${t('line', score === 1 ? 'line' : 'lines')}`;

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 pt-8 pb-12 space-y-7">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-nunito text-3xl sm:text-[42px] font-extrabold tracking-tight text-white">
          {t('Rekor & Jadwal Ulang', 'Records & Review Schedule')}
        </h1>
      </div>

      {/* Personal Metrics Row — Clean Monochrome Vector Silhouettes */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="cr-card p-4 rounded-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
            <NavChessIcon name="pawn" className="w-4 h-4 text-zinc-400 shrink-0" /> {t('Streak Harian', 'Day Streak')}
          </div>
          <p className="text-2xl font-nunito font-black text-white mt-1.5 tabular-nums">
            {progress.streak.count}{' '}
            {isEn ? (progress.streak.count === 1 ? 'day' : 'days') : 'hari'}
          </p>
        </div>
        <div className="cr-card p-4 rounded-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
            <NavChessIcon name="queen" className="w-4 h-4 text-zinc-400 shrink-0" /> {t('Line Dikuasai', 'Lines Learned')}
          </div>
          <p className="text-2xl font-nunito font-black text-white mt-1.5 tabular-nums">
            {learnedCount}
          </p>
        </div>
        <div className="cr-card p-4 rounded-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
            <NavChessIcon name="king" className="w-4 h-4 text-zinc-400 shrink-0" /> Endgame Elo
          </div>
          <p className="text-2xl font-nunito font-black text-white mt-1.5 tabular-nums">
            {progress.endgameRating}
          </p>
        </div>
        <div className="cr-card p-4 rounded-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
            <NavChessIcon name="knight" className="w-4 h-4 text-zinc-400 shrink-0" /> {t('Arena Aktif', 'Active Arenas')}
          </div>
          <p className="text-2xl font-nunito font-black text-white mt-1.5 tabular-nums">
            {Object.keys(progress.arenaRating).length}
          </p>
        </div>
      </div>

      {/* Mode + Timeframe Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-[#121216] border border-zinc-800 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setTab('drill')}
            className={`px-4 py-2 rounded-lg font-nunito text-xs font-extrabold flex items-center gap-1.5 transition ${
              tab === 'drill' ? 'cr-violet-btn' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Drill Mode
          </button>
          <button
            type="button"
            onClick={() => setTab('timetrial')}
            className={`px-4 py-2 rounded-lg font-nunito text-xs font-extrabold flex items-center gap-1.5 transition ${
              tab === 'timetrial' ? 'cr-violet-btn' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Time Trial
          </button>
        </div>

        <div className="flex items-center gap-1 bg-[#121216] border border-zinc-800 rounded-xl p-1">
          {(
            [
              { id: 'week', label: t('Mingguan', 'Weekly') },
              { id: 'month', label: t('Bulanan', 'Monthly') },
              { id: 'all', label: t('Sepanjang Masa', 'All Time') },
            ] as const
          ).map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setTimeframe(tf.id)}
              className={`px-3 py-1.5 rounded-lg font-nunito text-xs font-bold transition ${
                timeframe === tf.id
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Top 3 Podium (#2 silver | #1 gold tall | #3 bronze) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {top3.length > 0 ? (
            <div className="grid grid-cols-3 gap-3 items-end pt-2">
              {/* #2 Silver (Left) */}
              <div className="rounded-2xl bg-[#15151a] border border-zinc-700/80 p-4 text-center flex flex-col justify-between min-h-[150px]">
                <span className="inline-flex mx-auto px-2.5 py-0.5 rounded-full bg-zinc-400/20 text-zinc-200 font-mono text-[11px] font-black">
                  #2
                </span>
                {top3[1] ? (
                  <>
                    <p className="font-nunito font-black text-2xl text-zinc-100 tabular-nums mt-2">
                      {formatScore(top3[1].score)}
                    </p>
                    <p className="font-nunito font-bold text-xs text-zinc-300 truncate mt-1">
                      {top3[1].courseTitle}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-zinc-500 my-auto">{t('Belum ada', 'None yet')}</p>
                )}
              </div>

              {/* #1 Gold (Center Tall) */}
              <div className="rounded-2xl bg-gradient-to-b from-amber-500/20 via-[#191713] to-[#141418] border border-amber-400/50 p-4 text-center flex flex-col justify-between min-h-[180px] shadow-lg shadow-amber-900/10">
                <div className="flex flex-col items-center gap-1">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/25 text-amber-300 font-mono text-[11px] font-black">
                    {t('#1 REKOR', '#1 RECORD')}
                  </span>
                </div>
                <p className="font-nunito font-black text-3xl text-amber-300 tabular-nums mt-2">
                  {formatScore(top3[0].score)}
                </p>
                <p className="font-nunito font-extrabold text-xs text-white truncate mt-1">
                  {top3[0].courseTitle}
                </p>
              </div>

              {/* #3 Bronze (Right) */}
              <div className="rounded-2xl bg-[#15151a] border border-orange-500/35 p-4 text-center flex flex-col justify-between min-h-[135px]">
                <span className="inline-flex mx-auto px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-mono text-[11px] font-black">
                  #3
                </span>
                {top3[2] ? (
                  <>
                    <p className="font-nunito font-black text-2xl text-orange-200 tabular-nums mt-2">
                      {formatScore(top3[2].score)}
                    </p>
                    <p className="font-nunito font-bold text-xs text-zinc-300 truncate mt-1">
                      {top3[2].courseTitle}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-zinc-500 my-auto">{t('Belum ada', 'None yet')}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-[#121216] border border-zinc-800/80 text-center">
              <p className="font-nunito text-sm font-bold text-zinc-400">
                {t(
                  `Belum ada rekor ${tab === 'drill' ? 'Drill Mode' : 'Time Trial'}.`,
                  `No ${tab === 'drill' ? 'Drill Mode' : 'Time Trial'} records yet.`
                )}
              </p>
            </div>
          )}

          {/* Remaining Entries List */}
          {restEntries.length > 0 && (
            <div className="rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-4 space-y-2">
              {restEntries.map((e, idx) => (
                <div
                  key={e.id}
                  className="p-3 rounded-xl bg-[#0e0e11] border border-zinc-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      #{idx + 4}
                    </span>
                    <div className="min-w-0">
                      <p className="font-nunito text-xs font-bold text-white truncate">
                        {e.courseTitle}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {new Date(e.date).toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-extrabold text-sm text-violet-300 shrink-0">
                    {formatScore(e.score)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Course Kamu (Per-Course Progress & Arena Ratings) */}
          {activeCourseStats.length > 0 && (
            <div className="rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-5 space-y-3">
              <h2 className="font-nunito text-sm font-extrabold text-white">
                {t('Course Kamu', 'Your Courses')} ({activeCourseStats.length})
              </h2>
              <div className="space-y-2">
                {activeCourseStats.map((item) => {
                  const pct = Math.round((item.learned / Math.max(1, item.total)) * 100);
                  return (
                    <button
                      key={item.course.id}
                      type="button"
                      onClick={() => onSelectCourse(item.course)}
                      className="w-full text-left p-3 rounded-xl bg-[#0e0e11] hover:bg-zinc-800/70 border border-zinc-800 flex items-center justify-between gap-3 transition"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-nunito text-xs font-bold text-white truncate">
                          {item.course.title}
                        </p>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                          <div
                            className="h-full bg-violet-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-xs font-bold text-zinc-200">
                          {item.learned}/{item.total}
                        </p>
                        {typeof item.arena === 'number' && (
                          <p className="font-mono text-[10px] text-teal-400">
                            Arena {item.arena}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: FSRS Upcoming Review Queue */}
        <div className="lg:col-span-5 rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-5 space-y-4">
          <h2 className="font-nunito text-base font-extrabold text-white">
            {t('Jadwal Ulang', 'Review Schedule')} ({fsrsCards.length})
          </h2>

          {fsrsCards.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#0e0e11] border border-zinc-800/80 text-center text-xs text-zinc-500">
              {t('Belum ada jadwal ulang.', 'No reviews scheduled yet.')}
            </div>
          ) : (
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {fsrsCards.slice(0, 30).map((card) => {
                const course = courses.find((c) => c.id === card.courseId);
                const line = course?.lines.find((l) => l.id === card.lineId);
                const isDue = card.due <= Date.now();
                return (
                  <button
                    key={`${card.courseId}::${card.lineId}`}
                    type="button"
                    disabled={!course}
                    onClick={() => course && onSelectCourse(course)}
                    className="w-full text-left p-3 rounded-xl bg-[#0e0e11] hover:bg-zinc-800/80 border border-zinc-800 flex items-center justify-between gap-2 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-nunito text-xs font-bold text-white truncate">
                        {line?.name ?? card.lineId}
                      </p>
                      <p className="text-[11px] text-zinc-500 truncate">
                        {course?.title ?? card.courseId} · {t('Stabilitas', 'Stability')}{' '}
                        {card.stability.toFixed(1)}
                        {t('h', 'd')}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-mono font-semibold shrink-0 px-2 py-0.5 rounded ${
                        isDue
                          ? 'bg-violet-500/20 text-violet-300'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {formatDueRelative(card.due, language)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
