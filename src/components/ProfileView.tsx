import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  RefreshCw,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  BoardTheme,
  CloudSyncState,
  Course,
  EngineFlavor,
  PieceStyle,
  UserProgress,
} from '../types/chess';
import { MiniBoard } from './ChessBoard';
import { ChessPieceSvg } from './ChessPieces';
import {
  DEFAULT_PROGRESS,
  getSavedChessComUser,
  getTodayIso,
  lineKey,
  setSavedChessComUser,
} from '../lib/storage';
import { fetchChessComPlayerStats, type ChessComPlayerStats } from '../lib/lichess';

interface ProfileViewProps {
  progress: UserProgress;
  settings: AppSettings;
  courses: Course[];
  authEmail?: string | null;
  cloudSyncState?: CloudSyncState;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  onRetrySync?: () => void;
  onDeleteCloudData?: () => Promise<boolean>;
  onOpenPasswordChange?: () => void;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenAdvancedSettings: () => void;
  onRestoreBackup: (data: { progress?: UserProgress; settings?: AppSettings }) => void;
}

const PREVIEW_FEN = 'rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 3';

const BOARD_THEME_META: Array<{
  id: BoardTheme;
  label: string;
  labelEn: string;
  light: string;
  dark: string;
}> = [
  { id: 'wood', label: 'Default', labelEn: 'Default', light: '#edd6b0', dark: '#b88762' },
  { id: 'lichess', label: 'Klasik Lichess', labelEn: 'Lichess Classic', light: '#f0d9b5', dark: '#b58863' },
  { id: 'green', label: 'Hijau Turnamen', labelEn: 'Tournament Green', light: '#eeeed2', dark: '#769656' },
  { id: 'blue', label: 'Biru Laut', labelEn: 'Ocean Blue', light: '#dee3e6', dark: '#8ca2ad' },
  { id: 'darkblue', label: 'Biru Gelap', labelEn: 'Dark Blue', light: '#c3cdd6', dark: '#4d6b88' },
];

const PIECE_STYLE_META: Array<{ id: PieceStyle; label: string; labelEn: string }> = [
  { id: 'staunty', label: 'Staunty', labelEn: 'Staunty' },
  { id: 'classic', label: 'Klasik', labelEn: 'Classic' },
  { id: 'neo', label: 'Neo', labelEn: 'Neo' },
  { id: 'minimal', label: 'Minimal', labelEn: 'Minimal' },
];

const AVATAR_PRESETS: Array<{
  piece: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: 'w' | 'b';
  bg: string;
}> = [
  { piece: 'p', color: 'w', bg: '#e4e4e7' },
  { piece: 'n', color: 'w', bg: '#d4d4d8' },
  { piece: 'k', color: 'w', bg: '#cbd5e1' },
  { piece: 'q', color: 'w', bg: '#ddd6fe' },
  { piece: 'r', color: 'b', bg: '#e4e4e7' },
  { piece: 'b', color: 'b', bg: '#d4d4d8' },
  { piece: 'n', color: 'b', bg: '#a1a1aa' },
  { piece: 'k', color: 'b', bg: '#e4e4e7' },
];

const ID_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  progress,
  settings,
  courses,
  authEmail,
  cloudSyncState = 'idle',
  onOpenAuth,
  onSignOut,
  onRetrySync,
  onDeleteCloudData,
  onOpenPasswordChange,
  onUpdateProgress,
  onUpdateSettings,
  onOpenAdvancedSettings,
  onRestoreBackup,
}) => {
  const initialUsername = useMemo(() => {
    const fromProfile = progress.profile?.username?.trim();
    if (fromProfile) return fromProfile;
    try {
      const saved = getSavedChessComUser().trim();
      if (saved) return saved;
    } catch {
      // ignore
    }
    return 'Pemain';
  }, [progress.profile?.username]);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(initialUsername);
  const [bioDraft, setBioDraft] = useState(progress.profile?.bio ?? '');
  const [bioSaved, setBioSaved] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showPieceMenu, setShowPieceMenu] = useState(false);
  const [showEngineMenu, setShowEngineMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const isEn = settings.language === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);
  const [moreOpen, setMoreOpen] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDeleteCloud, setConfirmDeleteCloud] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [chessComStats, setChessComStats] = useState<ChessComPlayerStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsNotFound, setStatsNotFound] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadChessComStats = (uname: string, force = false) => {
    const clean = uname.trim();
    if (!clean || clean.toLowerCase() === 'pemain') {
      setChessComStats(null);
      setStatsNotFound(false);
      return;
    }
    setLoadingStats(true);
    setStatsNotFound(false);
    fetchChessComPlayerStats(clean, force).then((res) => {
      setChessComStats(res);
      setStatsNotFound(!res);
      setLoadingStats(false);
    });
  };

  useEffect(() => {
    loadChessComStats(initialUsername, false);
  }, [initialUsername]);

  const avatarPiece = progress.profile?.avatarPiece ?? 'p';
  const avatarColor = progress.profile?.avatarColor ?? 'w';
  const avatarBg = progress.profile?.avatarBg ?? '#e4e4e7';

  // Real Stats
  const learnedCount = Object.keys(progress.learnedLines).length;
  const perfectedOpeningsCount = useMemo(() => {
    return courses.filter((c) => {
      if (c.lines.length === 0) return false;
      const learnedInCourse = c.lines.filter(
        (l) => progress.learnedLines[lineKey(c.id, l.id)]
      ).length;
      return learnedInCourse >= c.lines.length;
    }).length;
  }, [courses, progress.learnedLines]);

  // Build 52-week (364-371 day) GitHub-style activity heatmap grid ending today
  const heatmapData = useMemo(() => {
    const log: Record<string, number> = { ...(progress.activityLog ?? {}) };
    if (progress.streak.lastActiveDate && !log[progress.streak.lastActiveDate]) {
      log[progress.streak.lastActiveDate] = Math.max(1, progress.streak.count > 0 ? 2 : 1);
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // End of current week (Saturday = 6)
    const endDay = new Date(today);
    const startDay = new Date(today);
    startDay.setDate(startDay.getDate() - 52 * 7 - startDay.getDay());

    const weeks: Array<
      Array<{ iso: string; count: number; future: boolean; label: string }>
    > = [];
    const monthLabels: Array<{ col: number; label: string }> = [];

    let cursor = new Date(startDay);
    let col = 0;
    let lastMonth = -1;

    const months = isEn ? EN_MONTHS : ID_MONTHS;
    while (cursor <= endDay || cursor.getDay() !== 0) {
      if (cursor.getDay() === 0) {
        weeks.push([]);
        const m = cursor.getMonth();
        if (m !== lastMonth && col < 53) {
          monthLabels.push({ col, label: months[m] });
          lastMonth = m;
        }
        col++;
      }
      const iso = toIsoDate(cursor);
      const isFuture = cursor > today;
      const count = isFuture ? 0 : log[iso] ?? 0;
      const label = isEn
        ? `${months[cursor.getMonth()]} ${cursor.getDate()}, ${cursor.getFullYear()} · ${count} ${count === 1 ? 'activity' : 'activities'}`
        : `${cursor.getDate()} ${months[cursor.getMonth()]} ${cursor.getFullYear()} · ${count} aktivitas`;
      weeks[weeks.length - 1].push({ iso, count, future: isFuture, label });
      cursor.setDate(cursor.getDate() + 1);
      if (weeks.length > 54) break;
    }

    if (monthLabels.length >= 2 && monthLabels[1].col - monthLabels[0].col < 3) {
      monthLabels.shift();
    }

    return { weeks, monthLabels };
  }, [progress.activityLog, progress.streak.lastActiveDate, progress.streak.count, isEn]);

  const cellColorClass = (count: number, future: boolean) => {
    if (future) return 'bg-transparent';
    if (count <= 0) return 'bg-[#1a1a1f]';
    if (count === 1) return 'bg-emerald-950 border border-emerald-800/50';
    if (count <= 3) return 'bg-emerald-800';
    if (count <= 6) return 'bg-emerald-600';
    return 'bg-emerald-400';
  };

  const handleCycleAvatar = () => {
    const idx = AVATAR_PRESETS.findIndex(
      (p) => p.piece === avatarPiece && p.color === avatarColor && p.bg === avatarBg
    );
    const next = AVATAR_PRESETS[(idx + 1) % AVATAR_PRESETS.length];
    onUpdateProgress((prev) => ({
      ...prev,
      profile: {
        username: initialUsername,
        bio: prev.profile?.bio ?? '',
        avatarPiece: next.piece,
        avatarColor: next.color,
        avatarBg: next.bg,
      },
    }));
  };

  const handleSaveUsername = () => {
    const clean = nameDraft.trim() || 'Pemain';
    try {
      setSavedChessComUser(clean);
    } catch {
      // ignore
    }
    onUpdateProgress((prev) => ({
      ...prev,
      profile: {
        username: clean,
        bio: prev.profile?.bio ?? '',
        avatarPiece,
        avatarColor,
        avatarBg,
      },
    }));
    setNameDraft(clean);
    setEditingName(false);
  };

  const handleSaveBio = () => {
    onUpdateProgress((prev) => ({
      ...prev,
      profile: {
        username: initialUsername,
        bio: bioDraft.slice(0, 1000),
        avatarPiece,
        avatarColor,
        avatarBg,
      },
    }));
    setBioSaved(true);
    window.setTimeout(() => setBioSaved(false), 1800);
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'OpenChess',
      exportedAt: new Date().toISOString(),
      progress,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openchess-backup-${getTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice(t('Backup JSON berhasil diunduh.', 'JSON backup downloaded.'));
    window.setTimeout(() => setBackupNotice(null), 2600);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.progress || parsed.settings) {
          onRestoreBackup({ progress: parsed.progress, settings: parsed.settings });
          setBackupNotice(t('Backup berhasil dipulihkan.', 'Backup restored successfully.'));
        } else {
          setBackupNotice(t('File bukan backup OpenChess yang valid.', 'Invalid OpenChess backup file.'));
        }
      } catch {
        setBackupNotice(t('Gagal membaca file JSON.', 'Failed to read JSON file.'));
      }
      window.setTimeout(() => setBackupNotice(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetProgress = () => {
    onUpdateProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      resetAt: Date.now(),
      profile: prev.profile,
    }));
    setConfirmReset(false);
    setBackupNotice(t('Seluruh progres latihan berhasil direset.', 'All training progress has been reset.'));
    window.setTimeout(() => setBackupNotice(null), 3000);
  };

  const handleDeleteCloud = async () => {
    if (!onDeleteCloudData) return;
    const ok = await onDeleteCloudData();
    setConfirmDeleteCloud(false);
    setBackupNotice(
      ok
        ? t('Data cloud berhasil dihapus.', 'Cloud data deleted.')
        : t('Gagal menghapus data cloud. Coba lagi.', 'Failed to delete cloud data. Try again.')
    );
    window.setTimeout(() => setBackupNotice(null), 3200);
  };

  const currentThemeMeta =
    BOARD_THEME_META.find((t) => t.id === settings.boardTheme) ?? BOARD_THEME_META[0];
  const currentPieceMeta =
    PIECE_STYLE_META.find((p) => p.id === settings.pieceStyle) ?? PIECE_STYLE_META[0];

  return (
    <div className="max-w-[720px] mx-auto px-3.5 sm:px-6 pt-6 sm:pt-10 pb-10 sm:pb-14 space-y-8 sm:space-y-10">
      {/* =====================================================================
          1. TOP PROFILE HEADER (Avatar + Editable Username)
      ===================================================================== */}
      <div className="flex items-center gap-3.5 sm:gap-5">
        <div className="relative shrink-0">
          <div
            className="size-16 sm:size-20 rounded-2xl border border-zinc-700/80 p-2 sm:p-2.5 flex items-center justify-center shadow-inner transition-colors"
            style={{ backgroundColor: avatarBg }}
          >
            <ChessPieceSvg
              type={avatarPiece}
              color={avatarColor}
              styleVariant={settings.pieceStyle}
            />
          </div>
          <button
            type="button"
            onClick={handleCycleAvatar}
            title={t('Ganti avatar bidak', 'Change piece avatar')}
            aria-label={t('Ganti avatar bidak', 'Change piece avatar')}
            className="absolute -bottom-1.5 -right-1.5 size-7 rounded-full bg-[#18181c] hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center shadow-md transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          {editingName ? (
            <div className="flex items-center gap-2 max-w-sm">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveUsername();
                  if (e.key === 'Escape') {
                    setNameDraft(initialUsername);
                    setEditingName(false);
                  }
                }}
                maxLength={32}
                autoFocus
                className="flex-1 h-10 px-3 rounded-lg bg-[#141418] border border-zinc-700 font-nunito font-extrabold text-xl text-white focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveUsername}
                className="size-9 rounded-lg bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center shrink-0"
                title={t('Simpan nama', 'Save name')}
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(initialUsername);
                  setEditingName(false);
                }}
                className="size-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center shrink-0"
                title={t('Batal', 'Cancel')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <h1 className="font-nunito font-black text-2xl sm:text-[34px] tracking-tight text-white truncate leading-tight">
                {initialUsername}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(initialUsername);
                  setEditingName(true);
                }}
                title={t('Ubah username', 'Edit username')}
                aria-label={t('Ubah username', 'Edit username')}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800/70 transition shrink-0"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          )}

          <p className="text-xs text-zinc-500 font-mono truncate">
            Chess.com · {initialUsername}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {authEmail ? (
              <>
                <span className="text-[11px] font-mono text-zinc-400">
                  {authEmail} ·{' '}
                  {cloudSyncState === 'error' ? (
                    <button
                      type="button"
                      onClick={onRetrySync}
                      className="text-red-400 hover:text-red-300 underline"
                    >
                      {t('Gagal sinkron · Coba lagi', 'Sync failed · Retry')}
                    </button>
                  ) : (
                    <span className={cloudSyncState === 'syncing' ? 'text-amber-400' : 'text-[#81b64c]'}>
                      {cloudSyncState === 'syncing'
                        ? t('Menyinkronkan...', 'Syncing...')
                        : t('Cloud Tersinkron', 'Cloud Synced')}
                    </span>
                  )}
                </span>
                {onSignOut && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="text-[11px] font-semibold text-zinc-400 hover:text-white underline transition"
                  >
                    {t('Keluar', 'Sign Out')}
                  </button>
                )}
              </>
            ) : (
              onOpenAuth && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="h-8 px-3.5 rounded-lg bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-extrabold text-xs transition"
                >
                  {t('Masuk & Sinkronkan Cloud', 'Sign In & Sync Cloud')}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. 3-COLUMN CENTERED STATS STRIP (Divider Row)
      ===================================================================== */}
      <div className="grid grid-cols-3 divide-x divide-zinc-800/80 py-2">
        <div className="text-center px-3">
          <p className="font-nunito font-black text-2xl sm:text-[26px] text-amber-400 tabular-nums leading-none">
            {progress.streak.count}
          </p>
          <p className="text-xs text-zinc-400 mt-1.5">{t('Streak harian', 'Day streak')}</p>
        </div>
        <div className="text-center px-3">
          <p className="font-nunito font-black text-2xl sm:text-[26px] text-violet-400 tabular-nums leading-none">
            {learnedCount}
          </p>
          <p className="text-xs text-zinc-400 mt-1.5">{t('Line dikuasai', 'Lines discovered')}</p>
        </div>
        <div className="text-center px-3">
          <p className="font-nunito font-black text-2xl sm:text-[26px] text-amber-400 tabular-nums leading-none">
            {perfectedOpeningsCount}
          </p>
          <p className="text-xs text-zinc-400 mt-1.5">{t('Pembukaan tuntas', 'Openings perfected')}</p>
        </div>
      </div>

      {/* =====================================================================
          2.5. LIVE CHESS.COM RATINGS (Clean Monochrome 4-Tile Strip)
      ===================================================================== */}
      {initialUsername.toLowerCase() !== 'pemain' && initialUsername.toLowerCase() !== 'player' && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="font-semibold">
              {t(`Rating Chess.com (${initialUsername})`, `Chess.com Ratings (${initialUsername})`)}
            </span>
            <button
              type="button"
              onClick={() => loadChessComStats(initialUsername, true)}
              disabled={loadingStats}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-200 transition disabled:opacity-50"
              title={t('Muat ulang rating Chess.com', 'Refresh Chess.com ratings')}
            >
              <RefreshCw className={`w-3 h-3 ${loadingStats ? 'animate-spin' : ''}`} />
              <span>{loadingStats ? t('Memuat...', 'Loading...') : t('Segarkan', 'Refresh')}</span>
            </button>
          </div>

          {statsNotFound ? (
            <p className="text-xs text-zinc-500">
              {t(
                `Akun Chess.com "${initialUsername}" tidak ditemukan atau belum punya riwayat rating.`,
                `Chess.com account "${initialUsername}" not found or has no rated games yet.`
              )}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  {
                    label: 'Rapid',
                    rating: chessComStats?.rapid.rating ?? null,
                    sub: chessComStats?.rapid.best
                      ? `${t('Terbaik', 'Best')} ${chessComStats.rapid.best}`
                      : chessComStats
                      ? `${chessComStats.rapid.wins}${t('M', 'W')} · ${chessComStats.rapid.losses}${t('K', 'L')}`
                      : '—',
                  },
                  {
                    label: 'Blitz',
                    rating: chessComStats?.blitz.rating ?? null,
                    sub: chessComStats?.blitz.best
                      ? `${t('Terbaik', 'Best')} ${chessComStats.blitz.best}`
                      : chessComStats
                      ? `${chessComStats.blitz.wins}${t('M', 'W')} · ${chessComStats.blitz.losses}${t('K', 'L')}`
                      : '—',
                  },
                  {
                    label: 'Bullet',
                    rating: chessComStats?.bullet.rating ?? null,
                    sub: chessComStats?.bullet.best
                      ? `${t('Terbaik', 'Best')} ${chessComStats.bullet.best}`
                      : chessComStats
                      ? `${chessComStats.bullet.wins}${t('M', 'W')} · ${chessComStats.bullet.losses}${t('K', 'L')}`
                      : '—',
                  },
                  {
                    label: t('Taktik', 'Tactics'),
                    rating: chessComStats?.tactics.rating ?? null,
                    sub: chessComStats?.tactics.best
                      ? `Rush ${chessComStats.tactics.best}`
                      : t('Tertinggi', 'Peak'),
                  },
                ] as const
              ).map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#121216] border border-zinc-800/80 px-3.5 py-3"
                >
                  <p className="text-[11px] font-semibold text-zinc-400">{item.label}</p>
                  <p className="font-nunito font-black text-xl text-white tabular-nums mt-1 leading-none">
                    {loadingStats && !chessComStats ? '...' : item.rating ?? '—'}
                  </p>
                  <p className="text-[11px] font-mono text-zinc-500 mt-1.5 truncate">
                    {item.sub}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          3. 52-WEEK ACTIVITY HEATMAP (Activity Matrix)
      ===================================================================== */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-semibold">{t('Aktivitas', 'Activity')}</span>
          <div className="flex items-center gap-1 text-[11px] text-zinc-500">
            <span className="mr-1">{t('Sedikit', 'Less')}</span>
            <span className="size-2.5 rounded-[2px] bg-[#1a1a1f]" />
            <span className="size-2.5 rounded-[2px] bg-emerald-950 border border-emerald-800/50" />
            <span className="size-2.5 rounded-[2px] bg-emerald-800" />
            <span className="size-2.5 rounded-[2px] bg-emerald-600" />
            <span className="size-2.5 rounded-[2px] bg-emerald-400" />
            <span className="ml-1">{t('Banyak', 'More')}</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex flex-col gap-1 min-w-full">
            {/* Month Labels */}
            <div className="relative h-4 ml-7 text-[10px] text-zinc-500 select-none">
              {heatmapData.monthLabels.map((m, idx) => (
                <span
                  key={`${m.label}-${idx}`}
                  className="absolute top-0"
                  style={{ left: `${m.col * 12}px` }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            <div className="flex items-start gap-1.5">
              {/* Day labels */}
              <div className="flex flex-col justify-between h-[82px] text-[10px] text-zinc-500 pr-1 py-[10px] select-none shrink-0">
                <span>{t('Sen', 'Mon')}</span>
                <span>{t('Rab', 'Wed')}</span>
                <span>{t('Jum', 'Fri')}</span>
              </div>

              {/* 53 Weeks × 7 Days Grid */}
              <div className="flex gap-[2px]">
                {heatmapData.weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[2px]">
                    {week.map((day) => (
                      <div
                        key={day.iso}
                        title={day.future ? '' : day.label}
                        className={`size-[10px] rounded-[2px] transition-colors ${cellColorClass(
                          day.count,
                          day.future
                        )}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. CREATOR / PROFILE DESCRIPTION (0/1000 + Violet Save Button)
      ===================================================================== */}
      <section className="space-y-3">
        <h2 className="font-nunito font-extrabold text-lg text-white">
          {t('Deskripsi Profil', 'Profile Description')}
        </h2>
        <textarea
          value={bioDraft}
          onChange={(e) => setBioDraft(e.target.value.slice(0, 1000))}
          maxLength={1000}
          placeholder={t(
            'Tulis deskripsi singkat tentang gaya main atau target caturmu...',
            'Short description for your chess profile or goals...'
          )}
          className="w-full h-32 rounded-xl bg-[#0e0e11] border border-zinc-800/90 p-4 text-sm text-zinc-100 placeholder:text-zinc-500 resize-none focus:border-zinc-600 focus:outline-none"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-zinc-500">{bioDraft.length}/1000</span>
          <button
            type="button"
            onClick={handleSaveBio}
            className="h-9 px-6 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-nunito font-extrabold text-xs transition flex items-center gap-1.5"
          >
            {bioSaved ? (
              <>
                <Check className="w-3.5 h-3.5" /> {t('Tersimpan', 'Saved')}
              </>
            ) : (
              t('Simpan', 'Save')
            )}
          </button>
        </div>
      </section>

      {/* =====================================================================
          5. BOARD APPEARANCE (Live Board Left + Clean Selectors Right)
      ===================================================================== */}
      <section className="space-y-4">
        <h2 className="font-nunito font-extrabold text-lg text-white">
          {t('Tampilan Papan', 'Board Appearance')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-5 sm:gap-7 items-center">
          <div className="w-[200px] h-[200px] sm:w-[220px] sm:h-[220px] mx-auto sm:mx-0">
            <MiniBoard
              fen={PREVIEW_FEN}
              orientation="w"
              theme={settings.boardTheme}
              pieceStyle={settings.pieceStyle}
            />
          </div>

          <div className="space-y-5">
            {/* Row 1: Board Color */}
            <div className="flex items-center justify-between gap-4 relative">
              <span className="text-sm font-semibold text-zinc-200">{t('Warna Papan', 'Board Color')}</span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowThemeMenu((v) => !v);
                    setShowPieceMenu(false);
                    setShowEngineMenu(false);
                  }}
                  className="h-8 px-2.5 rounded-lg hover:bg-zinc-900 text-sm text-zinc-300 hover:text-white flex items-center gap-2 transition"
                >
                  <span className="inline-flex items-center gap-0.5">
                    <span
                      className="size-3.5 rounded-[3px] border border-black/20"
                      style={{ backgroundColor: currentThemeMeta.light }}
                    />
                    <span
                      className="size-3.5 rounded-[3px] border border-black/20"
                      style={{ backgroundColor: currentThemeMeta.dark }}
                    />
                  </span>
                  <span>{isEn ? currentThemeMeta.labelEn : currentThemeMeta.label}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                </button>

                {showThemeMenu && (
                  <div className="absolute right-0 mt-1.5 w-48 bg-[#18181c] border border-zinc-800 rounded-xl shadow-2xl p-1.5 z-30 space-y-0.5">
                    {BOARD_THEME_META.map((th) => (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ boardTheme: th.id });
                          setShowThemeMenu(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition ${
                          settings.boardTheme === th.id
                            ? 'bg-violet-600/25 text-white'
                            : 'text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-0.5">
                            <span
                              className="size-3 rounded-[2px]"
                              style={{ backgroundColor: th.light }}
                            />
                            <span
                              className="size-3 rounded-[2px]"
                              style={{ backgroundColor: th.dark }}
                            />
                          </span>
                          {isEn ? th.labelEn : th.label}
                        </span>
                        {settings.boardTheme === th.id && (
                          <Check className="w-3.5 h-3.5 text-violet-400" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Piece Set */}
            <div className="flex items-center justify-between gap-4 relative">
              <span className="text-sm font-semibold text-zinc-200">{t('Set Bidak', 'Piece Set')}</span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowPieceMenu((v) => !v);
                    setShowThemeMenu(false);
                    setShowEngineMenu(false);
                  }}
                  className="h-8 px-2.5 rounded-lg hover:bg-zinc-900 text-sm text-zinc-300 hover:text-white flex items-center gap-2 transition"
                >
                  <span>{isEn ? currentPieceMeta.labelEn : currentPieceMeta.label}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                </button>

                {showPieceMenu && (
                  <div className="absolute right-0 mt-1.5 w-40 bg-[#18181c] border border-zinc-800 rounded-xl shadow-2xl p-1.5 z-30 space-y-0.5">
                    {PIECE_STYLE_META.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ pieceStyle: p.id });
                          setShowPieceMenu(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition ${
                          settings.pieceStyle === p.id
                            ? 'bg-violet-600/25 text-white'
                            : 'text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        <span>{isEn ? p.labelEn : p.label}</span>
                        {settings.pieceStyle === p.id && (
                          <Check className="w-3.5 h-3.5 text-violet-400" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Row 3: Language */}
            <div className="flex items-center justify-between gap-4 relative">
              <span className="text-sm font-semibold text-zinc-200">{t('Bahasa', 'Language')}</span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowLangMenu((v) => !v);
                    setShowThemeMenu(false);
                    setShowPieceMenu(false);
                    setShowEngineMenu(false);
                  }}
                  className="h-8 px-2.5 rounded-lg hover:bg-zinc-900 text-sm text-zinc-300 hover:text-white flex items-center gap-2 transition"
                >
                  <span>{isEn ? 'English' : 'Bahasa Indonesia'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                </button>

                {showLangMenu && (
                  <div className="absolute right-0 mt-1.5 w-44 bg-[#18181c] border border-zinc-800 rounded-xl shadow-2xl p-1.5 z-30 space-y-0.5">
                    {(
                      [
                        { id: 'id' as const, label: 'Bahasa Indonesia' },
                        { id: 'en' as const, label: 'English' },
                      ] as const
                    ).map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ language: l.id });
                          setShowLangMenu(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition ${
                          (settings.language ?? 'en') === l.id
                            ? 'bg-violet-600/25 text-white'
                            : 'text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        <span>{l.label}</span>
                        {(settings.language ?? 'en') === l.id && (
                          <Check className="w-3.5 h-3.5 text-violet-400" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Row 4: Stockfish Engine Flavor */}
            <div className="flex items-center justify-between gap-4 relative">
              <span className="text-sm font-semibold text-zinc-200">{t('Engine Stockfish', 'Stockfish Engine')}</span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowEngineMenu((v) => !v);
                    setShowThemeMenu(false);
                    setShowPieceMenu(false);
                  }}
                  className="h-8 px-2.5 rounded-lg hover:bg-zinc-900 text-sm text-zinc-300 hover:text-white flex items-center gap-2 transition"
                >
                  <span>
                    {(settings.engineFlavor ?? 'lite') === 'full' ? 'Stockfish 19 Full' : 'Stockfish 19 Lite'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                </button>

                {showEngineMenu && (
                  <div className="absolute right-0 mt-1.5 w-48 bg-[#18181c] border border-zinc-800 rounded-xl shadow-2xl p-1.5 z-30 space-y-0.5">
                    {(
                      [
                        { id: 'full' as EngineFlavor, label: 'Stockfish 19 Full' },
                        { id: 'lite' as EngineFlavor, label: 'Stockfish 19 Lite' },
                      ] as const
                    ).map((eng) => (
                      <button
                        key={eng.id}
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ engineFlavor: eng.id });
                          setShowEngineMenu(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition ${
                          (settings.engineFlavor ?? 'lite') === eng.id
                            ? 'bg-violet-600/25 text-white'
                            : 'text-zinc-300 hover:bg-zinc-800'
                        }`}
                      >
                        <span>{eng.label}</span>
                        {(settings.engineFlavor ?? 'lite') === eng.id && (
                          <Check className="w-3.5 h-3.5 text-violet-400" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. MORE SETTINGS (Collapsible Minimal Link Row)
      ===================================================================== */}
      <section className="pt-2 border-t border-zinc-800/70 space-y-4">
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="w-full flex items-center justify-between text-left group"
        >
          <h2 className="font-nunito font-extrabold text-lg text-white">
            {t('Pengaturan Lainnya', 'More Settings')}
          </h2>
          {moreOpen ? (
            <ChevronUp className="w-4 h-4 text-zinc-400 group-hover:text-white transition" />
          ) : (
            <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-white transition" />
          )}
        </button>

        {moreOpen && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-400">
              <button
                type="button"
                onClick={onOpenAdvancedSettings}
                className="hover:text-white transition"
              >
                {t('Pengaturan Lanjutan', 'Advanced Settings')}
              </button>
              <button
                type="button"
                onClick={handleExportBackup}
                className="hover:text-white transition"
              >
                {t('Ekspor Backup JSON', 'Export JSON Backup')}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="hover:text-white transition"
              >
                {t('Impor Backup JSON', 'Import JSON Backup')}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportBackup}
                className="hidden"
              />
              {authEmail && onOpenPasswordChange && (
                <button
                  type="button"
                  onClick={onOpenPasswordChange}
                  className="hover:text-white transition"
                >
                  {t('Ubah Password', 'Change Password')}
                </button>
              )}
              {authEmail && onDeleteCloudData && (
                !confirmDeleteCloud ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteCloud(true)}
                    className="hover:text-red-400 transition"
                  >
                    {t('Hapus Data Cloud', 'Delete Cloud Data')}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 text-red-400">
                    {t('Hapus data cloud?', 'Delete cloud data?')}
                    <button
                      type="button"
                      onClick={handleDeleteCloud}
                      className="font-bold underline hover:text-red-300"
                    >
                      {t('Ya, Hapus', 'Yes, Delete')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCloud(false)}
                      className="text-zinc-400 hover:text-white"
                    >
                      {t('Batal', 'Cancel')}
                    </button>
                  </span>
                )
              )}
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="hover:text-red-400 transition"
                >
                  {t('Reset Progres', 'Reset Progress')}
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 text-red-400">
                  {t('Yakin reset semua progres?', 'Reset all progress?')}
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="font-bold underline hover:text-red-300"
                  >
                    {t('Ya, Reset', 'Yes, Reset')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-zinc-400 hover:text-white"
                  >
                    {t('Batal', 'Cancel')}
                  </button>
                </span>
              )}
            </div>

            {backupNotice && (
              <p className="text-xs text-emerald-400 font-medium">{backupNotice}</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
