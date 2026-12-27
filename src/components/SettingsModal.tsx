import React, { useEffect, useState } from 'react';
import { Copy, Cpu, Download, ExternalLink, RotateCcw, Upload, X } from 'lucide-react';
import type {
  AppSettings,
  BoardTheme,
  DepthLevel,
  EngineFlavor,
  PieceStyle,
  UserProgress,
} from '../types/chess';
import { BOARD_THEMES } from './ChessBoard';
import { exportBackupJson, parseBackupJson } from '../lib/storage';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  progress?: UserProgress;
  onRestoreBackup?: (data: { progress?: UserProgress; settings?: AppSettings }) => void;
  currentDepth?: DepthLevel;
  onChangeDepth?: (d: DepthLevel) => void;
  onResetCourse?: () => void;
  courseTitle?: string;
  shareFen?: string;
  sharePgn?: string;
  endgameTargetElo?: number;
  onChangeEndgameTargetElo?: (elo: number) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  settings,
  onUpdateSettings,
  progress,
  onRestoreBackup,
  currentDepth,
  onChangeDepth,
  onResetCourse,
  courseTitle,
  shareFen,
  sharePgn,
  endgameTargetElo,
  onChangeEndgameTargetElo,
}) => {
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('Pengaturan Tampilan dan Latihan', 'Display and Training Settings')}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#141417] border border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <h2 className="font-nunito text-lg font-extrabold text-white">
            {t('Pengaturan', 'Settings')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            aria-label={t('Tutup pengaturan', 'Close settings')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 pt-5">
          {/* Language Switcher */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
              {t('Bahasa / Language', 'Language')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'id' as const, label: 'Bahasa Indonesia' },
                  { id: 'en' as const, label: 'English' },
                ] as const
              ).map((langOpt) => (
                <button
                  key={langOpt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ language: langOpt.id })}
                  className={`h-9 rounded-xl text-xs font-bold border transition ${
                    (settings.language ?? 'en') === langOpt.id
                      ? 'border-violet-500 bg-violet-500/20 text-white'
                      : 'border-zinc-800 bg-[#1c1c20] text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  {langOpt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Board Themes */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
              {t('Tema Papan', 'Board Theme')}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {(Object.keys(BOARD_THEMES) as BoardTheme[]).map((themeKey) => {
                const themeItem = BOARD_THEMES[themeKey];
                const active = settings.boardTheme === themeKey;
                return (
                  <button
                    key={themeKey}
                    type="button"
                    onClick={() => onUpdateSettings({ boardTheme: themeKey })}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition ${
                      active
                        ? 'border-violet-500 bg-violet-500/15'
                        : 'border-zinc-800 bg-[#1c1c20] hover:border-zinc-600'
                    }`}
                  >
                    <div className="w-9 h-9 rounded overflow-hidden grid grid-cols-2 grid-rows-2 border border-black/30">
                      <div style={{ backgroundColor: themeItem.light }} />
                      <div style={{ backgroundColor: themeItem.dark }} />
                      <div style={{ backgroundColor: themeItem.dark }} />
                      <div style={{ backgroundColor: themeItem.light }} />
                    </div>
                    <span className="text-[11px] font-medium text-zinc-200 truncate w-full text-center">
                      {isEn ? themeItem.shortNameEn : themeItem.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Piece Styles */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
              {t('Gaya Bidak', 'Piece Set')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'staunty', label: 'Staunty' },
                  { id: 'classic', label: t('Klasik', 'Classic') },
                  { id: 'neo', label: 'Neo Slate' },
                  { id: 'minimal', label: 'Minimal' },
                ] as Array<{ id: PieceStyle; label: string }>
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdateSettings({ pieceStyle: p.id })}
                  className={`py-2 px-2 rounded-xl text-xs font-nunito font-bold border transition ${
                    settings.pieceStyle === p.id
                      ? 'border-violet-500 bg-violet-500/15 text-white'
                      : 'border-zinc-800 bg-[#1c1c20] text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Engine Strength Selector: Stockfish 19 Full NNUE vs Lite */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-zinc-400" />
              {t('Engine Stockfish 19 Lokal', 'Local Stockfish 19 Engine')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    id: 'full' as EngineFlavor,
                    title: 'Stockfish 19 Full',
                    desc: t('~3600 Elo · ~95 MB · Akurasi penuh', '~3600 Elo · ~95 MB · Full NNUE'),
                  },
                  {
                    id: 'lite' as EngineFlavor,
                    title: 'Stockfish 19 Lite',
                    desc: t('~3000 Elo · 1.8 MB · Cepat & ringan', '~3000 Elo · 1.8 MB · Fast & light'),
                  },
                ]
              ).map((eng) => {
                const active = (settings.engineFlavor ?? 'lite') === eng.id;
                return (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => onUpdateSettings({ engineFlavor: eng.id })}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-500/15 text-white'
                        : 'border-zinc-800 bg-[#1c1c20] text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    <p className="font-nunito font-extrabold text-xs">{eng.title}</p>
                    <p className="text-[10px] text-zinc-400 mt-0.5">{eng.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Endgame Target Elo Slider */}
          {typeof endgameTargetElo === 'number' && onChangeEndgameTargetElo && (
            <div className="p-3 rounded-xl bg-[#1c1c20] border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-200">
                  {t('Kekuatan Lawan Endgame', 'Endgame Opponent Strength')}
                </span>
                <span className="font-mono font-extrabold text-amber-400">
                  {endgameTargetElo} Elo
                </span>
              </div>
              <input
                type="range"
                min={600}
                max={2400}
                step={100}
                value={endgameTargetElo}
                onChange={(e) => onChangeEndgameTargetElo(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                <span>600 ({t('Pemula', 'Beginner')})</span>
                <span>1400 ({t('Klub', 'Club')})</span>
                <span>2400 (Master)</span>
              </div>
            </div>
          )}

          {/* Board Size & Coach Text Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {t('Ukuran Papan', 'Board Size')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'sm', label: t('Kecil', 'Small') },
                    { id: 'md', label: t('Sedang', 'Med') },
                    { id: 'lg', label: t('Besar', 'Large') },
                    { id: 'full', label: t('Penuh', 'Full') },
                  ] as const
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onUpdateSettings({ boardSize: sz.id })}
                    className={`py-2 rounded-xl text-[11px] font-bold border transition ${
                      settings.boardSize === sz.id
                        ? 'border-violet-500 bg-violet-500/15 text-white'
                        : 'border-zinc-800 bg-[#1c1c20] text-zinc-300'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {t('Ukuran Teks Coach', 'Coach Text Size')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'sm', label: t('Normal', 'Normal') },
                    { id: 'md', label: t('Besar', 'Large') },
                    { id: 'lg', label: t('Ekstra', 'Extra') },
                  ] as const
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onUpdateSettings({ coachTextSize: sz.id })}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      settings.coachTextSize === sz.id
                        ? 'border-violet-500 bg-violet-500/15 text-white'
                        : 'border-zinc-800 bg-[#1c1c20] text-zinc-300'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Arrows, Coach Notes & Depth */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {t('Panah Bantuan', 'Helper Arrows')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'off', label: t('Mati', 'Off') },
                    { id: 'notes', label: t('Catatan', 'Notes') },
                    { id: 'always', label: t('Selalu', 'Always') },
                  ] as const
                ).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onUpdateSettings({ arrowsMode: a.id })}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      settings.arrowsMode === a.id
                        ? 'border-violet-500 bg-violet-500/15 text-white'
                        : 'border-zinc-800 bg-[#1c1c20] text-zinc-300'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {t('Mode Catatan Coach', 'Coach Notes Mode')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'auto', label: t('Otomatis', 'Auto') },
                    { id: 'every', label: t('Semua', 'Every') },
                    { id: 'tap', label: t('Ketuk', 'Tap') },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUpdateSettings({ coachNotesMode: m.id })}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      settings.coachNotesMode === m.id
                        ? 'border-violet-500 bg-violet-500/15 text-white'
                        : 'border-zinc-800 bg-[#1c1c20] text-zinc-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {currentDepth && onChangeDepth && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  {t('Kedalaman Materi', 'Course Depth')}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'essentials', label: t('Dasar', 'Essentials') },
                      { id: 'advanced', label: t('Menengah', 'Advanced') },
                      { id: 'full', label: t('Penuh', 'Full') },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onChangeDepth(d.id)}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        currentDepth === d.id
                          ? 'border-violet-500 bg-violet-500/15 text-white'
                          : 'border-zinc-800 bg-[#1c1c20] text-zinc-300'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Toggles */}
          <div className="space-y-2 pt-1">
            {(
              [
                {
                  key: 'showEvalBar',
                  label: t('Tampilkan Evaluation Bar', 'Show Evaluation Bar'),
                },
                {
                  key: 'showCoordinates',
                  label: t('Koordinat Papan (a-h, 1-8)', 'Board Coordinates (a-h, 1-8)'),
                },
                {
                  key: 'skipSharedStart',
                  label: t('Lewati langkah awal yang sama', 'Skip shared starting moves'),
                },
                { key: 'soundEnabled', label: t('Suara Bidak', 'Piece Sounds') },
                { key: 'confettiEnabled', label: t('Confetti', 'Confetti') },
              ] as Array<{ key: keyof AppSettings; label: string }>
            ).map((item) => {
              const checked = Boolean(settings[item.key]);
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#1c1c20] border border-zinc-800/80 cursor-pointer"
                >
                  <span className="text-sm text-zinc-200">{item.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => onUpdateSettings({ [item.key]: !checked })}
                    className={`w-11 h-6 rounded-full transition-colors relative ${
                      checked ? 'bg-violet-600' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                        checked ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </label>
              );
            })}
          </div>

          {/* Optional Lichess OAuth Token for live Opening Explorer */}
          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
              {t(
                'Lichess Token (Opsional untuk Explorer Live)',
                'Lichess Token (Optional for Live Explorer)'
              )}
            </label>
            <input
              type="password"
              value={settings.lichessToken ?? ''}
              onChange={(e) => onUpdateSettings({ lichessToken: e.target.value })}
              placeholder={t(
                'Kosongkan untuk pakai Buku ECO Lokal 3.865 (0ms)',
                'Leave blank to use Local 3,865 ECO Book (0ms)'
              )}
              className="cr-well w-full h-9 px-3 rounded-xl ring-1 ring-zinc-700/70 text-xs text-white placeholder:text-zinc-500 focus:ring-zinc-400 focus:outline-none"
            />
          </div>

          {/* Share This Position (Settings section!) */}
          {(shareFen || sharePgn) && (
            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                {t('Bagikan Posisi Ini', 'Share This Position')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {shareFen && (
                  <a
                    href={`https://lichess.org/analysis/${encodeURIComponent(
                      shareFen.replace(/ /g, '_')
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cr-soft-btn h-9 px-2.5 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                    Lichess
                  </a>
                )}
                {sharePgn && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(sharePgn).catch(() => {});
                      setShareMsg(t('PGN disalin!', 'PGN copied!'));
                      setTimeout(() => setShareMsg(null), 2000);
                    }}
                    className="cr-soft-btn h-9 px-2.5 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5 text-zinc-400" />
                    {t('Salin PGN', 'Copy PGN')}
                  </button>
                )}
                {shareFen && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(shareFen).catch(() => {});
                      setShareMsg(t('FEN disalin!', 'FEN copied!'));
                      setTimeout(() => setShareMsg(null), 2000);
                    }}
                    className="cr-soft-btn h-9 px-2.5 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5 text-zinc-400" />
                    {t('Salin FEN', 'Copy FEN')}
                  </button>
                )}
              </div>
              {shareMsg && <p className="text-xs text-emerald-400">{shareMsg}</p>}
            </div>
          )}

          {/* Export / Import Backup Progres (JSON) */}
          {progress && onRestoreBackup && (
            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                {t(
                  'Backup & Restore Progres (Jadwal Ulang, Streak, Course Kustom)',
                  'Backup & Restore Progress (Review Schedule, Streak, Custom Courses)'
                )}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const json = exportBackupJson(progress, settings);
                    const blob = new Blob([json], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `openchess-backup-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setBackupMsg(t('Backup JSON berhasil diunduh!', 'Backup JSON downloaded!'));
                    setTimeout(() => setBackupMsg(null), 2500);
                  }}
                  className="cr-soft-btn h-9 px-3 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-zinc-400" />
                  {t('Ekspor Backup', 'Export Backup')}
                </button>
                <label className="cr-soft-btn h-9 px-3 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-zinc-400" />
                  {t('Impor Backup', 'Import Backup')}
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        try {
                          const restored = parseBackupJson(String(reader.result || ''));
                          onRestoreBackup(restored);
                          setBackupMsg(
                            t('Backup berhasil dipulihkan!', 'Backup restored successfully!')
                          );
                          setTimeout(() => setBackupMsg(null), 2500);
                        } catch (err) {
                          setBackupMsg(
                            err instanceof Error
                              ? err.message
                              : t('File backup tidak valid.', 'Invalid backup file.')
                          );
                        }
                      };
                      reader.readAsText(file);
                    }}
                  />
                </label>
              </div>
              {backupMsg && <p className="text-xs text-emerald-400">{backupMsg}</p>}
            </div>
          )}

          {onResetCourse && courseTitle && (
            <div className="pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  onResetCourse();
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-300 text-sm font-nunito font-bold flex items-center justify-center gap-2 transition"
              >
                <RotateCcw className="w-4 h-4" />
                {t(`Reset Progres "${courseTitle}"`, `Reset Progress "${courseTitle}"`)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
