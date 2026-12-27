import React, { useEffect } from 'react';
import { Cpu, Download, HardDrive, X } from 'lucide-react';
import type { AppLanguage } from '../types/chess';

interface EngineDownloadModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  language?: AppLanguage;
}

/**
 * Clean confirmation dialog shown before downloading the ~95 MB Stockfish 19 Full NNUE engine.
 * Only shown once per browser (persisted after user confirms and browser caches the WASM).
 */
export const EngineDownloadModal: React.FC<EngineDownloadModalProps> = ({
  open,
  onCancel,
  onConfirm,
  language = 'en',
}) => {
  const isEn = language === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('Unduh Stockfish 19 Full', 'Download Stockfish 19 Full')}
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-[#141417] border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-[#81b64c] shrink-0" />
            <h2 className="font-nunito text-lg font-extrabold text-white leading-snug">
              {t('Unduh Stockfish 19 Full?', 'Download Stockfish 19 Full?')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition shrink-0"
            aria-label={t('Tutup', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
          <p>
            {t(
              'Stockfish 19 Full NNUE membutuhkan unduhan satu kali sebesar ~95 MB untuk kekuatan evaluasi maksimal.',
              'Stockfish 19 Full NNUE requires a one-time ~95 MB download for maximum evaluation strength.'
            )}
          </p>

          <div className="rounded-xl bg-[#101013] border border-zinc-800/80 p-3 space-y-2 text-[12px] text-zinc-400">
            <div className="flex items-center justify-between">
              <span>{t('Ukuran unduhan', 'Download size')}</span>
              <span className="font-mono font-bold text-zinc-100">~94.6 MB</span>
            </div>
            <div className="flex items-center justify-between">
              <span>{t('Cache browser', 'Browser cache')}</span>
              <span className="font-mono text-zinc-200 inline-flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-zinc-400" />
                {t('1× unduh saja', 'One-time download')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>{t('Engine saat ini', 'Current engine')}</span>
              <span className="font-mono text-zinc-200">Stockfish 19 Lite (1.8 MB)</span>
            </div>
          </div>

          <p className="text-[11px] text-zinc-500">
            {t(
              'Disarankan memakai Wi-Fi jika sedang di kuota seluler. Stockfish 19 Lite tetap sangat kuat (~3100+ Elo).',
              'Wi-Fi is recommended on mobile data. Stockfish 19 Lite is already ~3100+ Elo and loads instantly.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="cr-soft-btn h-10 rounded-xl font-nunito font-bold text-xs"
          >
            {t('Tetap Lite', 'Keep Lite')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs inline-flex items-center justify-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            {t('Unduh & Aktifkan', 'Download (95 MB)')}
          </button>
        </div>
      </div>
    </div>
  );
};
