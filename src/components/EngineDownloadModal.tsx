import React, { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import type { AppLanguage } from '../types/chess';

interface EngineDownloadModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  language?: AppLanguage;
}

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
        className="w-full max-w-sm bg-[#141417] border border-zinc-800 rounded-2xl p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-nunito text-base font-extrabold text-white">
            {t('Unduh Stockfish 19 Full?', 'Download Stockfish 19 Full?')}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition shrink-0"
            aria-label={t('Tutup', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed">
          {t(
            'Engine ini memerlukan unduhan satu kali sebesar 95 MB.',
            'This engine requires a one-time 95 MB download.'
          )}
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="cr-soft-btn h-10 rounded-xl font-nunito font-bold text-xs"
          >
            {t('Batal', 'Cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs inline-flex items-center justify-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            {t('Unduh (95 MB)', 'Download (95 MB)')}
          </button>
        </div>
      </div>
    </div>
  );
};
