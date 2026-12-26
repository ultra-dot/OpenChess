import React, { useMemo } from 'react';
import { Chess } from 'chess.js';
import { Clock } from 'lucide-react';
import type { AppLanguage, PieceColor, PieceStyle } from '../types/chess';
import { ChessPieceSvg } from './ChessPieces';

const STARTING_COUNTS: Record<'p' | 'n' | 'b' | 'r' | 'q', number> = {
  q: 1,
  r: 2,
  b: 2,
  n: 2,
  p: 8,
};

const PIECE_POINTS: Record<'p' | 'n' | 'b' | 'r' | 'q', number> = {
  q: 9,
  r: 5,
  b: 3,
  n: 3,
  p: 1,
};

interface CapturedBarProps {
  fen: string;
  /** The side whose strip this represents ('w' or 'b') */
  side: PieceColor;
  label: string;
  rating?: number | string;
  /** 'player' renders a Chess.com-style player bar with avatar badge, username & rating */
  avatarVariant?: 'compact' | 'player';
  pieceStyle?: PieceStyle;
  /** Optional Chess.com-style remaining game clock (e.g. "9:54") */
  clockText?: string | null;
  /** True when it is this player's turn (highlights clock box white like Chess.com) */
  clockActive?: boolean;
  rightSlot?: React.ReactNode;
  language?: AppLanguage;
}

/**
 * Clean Chess.com player bar + captured pieces + material advantage strip (+1, +3, etc.).
 */
export const CapturedBar: React.FC<CapturedBarProps> = ({
  fen,
  side,
  label,
  rating,
  avatarVariant = 'compact',
  pieceStyle = 'classic',
  clockText,
  clockActive = false,
  rightSlot,
  language = 'en',
}) => {
  const isEn = language === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);
  const { capturedBySide, materialAdv } = useMemo(() => {
    const ch = new Chess();
    try {
      ch.load(fen);
    } catch {
      // ignore invalid fen
    }

    const current: Record<PieceColor, Record<'p' | 'n' | 'b' | 'r' | 'q', number>> = {
      w: { q: 0, r: 0, b: 0, n: 0, p: 0 },
      b: { q: 0, r: 0, b: 0, n: 0, p: 0 },
    };

    for (const row of ch.board()) {
      for (const sq of row) {
        if (!sq || sq.type === 'k') continue;
        current[sq.color][sq.type] += 1;
      }
    }

    const opponent: PieceColor = side === 'w' ? 'b' : 'w';
    const order: Array<'q' | 'r' | 'b' | 'n' | 'p'> = ['q', 'r', 'b', 'n', 'p'];
    const capturedList: Array<'q' | 'r' | 'b' | 'n' | 'p'> = [];

    for (const pt of order) {
      const missing = Math.max(0, STARTING_COUNTS[pt] - current[opponent][pt]);
      for (let i = 0; i < missing; i++) capturedList.push(pt);
    }

    let wMat = 0;
    let bMat = 0;
    for (const pt of order) {
      wMat += current.w[pt] * PIECE_POINTS[pt];
      bMat += current.b[pt] * PIECE_POINTS[pt];
    }

    const diff = side === 'w' ? wMat - bMat : bMat - wMat;
    return {
      capturedBySide: capturedList,
      materialAdv: diff > 0 ? diff : 0,
    };
  }, [fen, side]);

  const capturedColor: PieceColor = side === 'w' ? 'b' : 'w';

  if (avatarVariant === 'player') {
    return (
      <div className="flex items-center justify-between gap-2.5 py-1 px-0.5 select-none">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Chess.com-style square player pawn avatar */}
          <div
            className={`size-8 rounded-md shrink-0 flex items-center justify-center p-1 border ${
              side === 'w'
                ? 'bg-zinc-200 border-zinc-300/80'
                : 'bg-[#26262b] border-zinc-700/80'
            }`}
            aria-hidden="true"
          >
            <ChessPieceSvg type="p" color={side} styleVariant={pieceStyle} className="w-full h-full" />
          </div>

          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 min-w-0 leading-tight">
              <span className="font-nunito font-extrabold text-[13.5px] text-white truncate">
                {label}
              </span>
              {rating !== undefined && rating !== '' && (
                <span className="font-mono text-xs font-semibold text-zinc-400 shrink-0">
                  ({rating})
                </span>
              )}
            </div>

            {(capturedBySide.length > 0 || materialAdv > 0) && (
              <div className="flex items-center gap-1 mt-0.5 h-4">
                {capturedBySide.length > 0 && (
                  <div className="flex items-center -space-x-1.5">
                    {capturedBySide.map((pt, i) => (
                      <span
                        key={`${pt}-${i}`}
                        className={`w-3.5 h-3.5 inline-block ${
                          capturedColor === 'b'
                            ? 'drop-shadow-[0_0_1.2px_rgba(255,255,255,0.65)]'
                            : 'opacity-95'
                        }`}
                      >
                        <ChessPieceSvg type={pt} color={capturedColor} styleVariant={pieceStyle} />
                      </span>
                    ))}
                  </div>
                )}
                {materialAdv > 0 && (
                  <span className="font-mono text-[11px] font-bold text-zinc-400">
                    +{materialAdv}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {(clockText || rightSlot) && (
          <div className="shrink-0 flex items-center gap-2">
            {clockText && (
              <div
                className={`h-8 min-w-[78px] px-2.5 rounded-md font-mono font-extrabold text-sm tabular-nums flex items-center justify-end gap-1.5 border transition-colors ${
                  clockActive
                    ? 'bg-white text-zinc-950 border-zinc-200 shadow-sm'
                    : 'bg-[#202025] text-zinc-400 border-zinc-800/80'
                }`}
                title={t('Sisa waktu permainan', 'Remaining game time')}
              >
                {clockActive && <Clock className="w-3.5 h-3.5 text-zinc-700 shrink-0" />}
                <span>{clockText}</span>
              </div>
            )}
            {rightSlot}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 h-6 px-1 text-xs select-none">
      <div className="flex items-center gap-2 min-w-0">
        <span
          className={`w-2.5 h-2.5 rounded-full shrink-0 border ${
            side === 'w' ? 'bg-white border-zinc-400' : 'bg-zinc-800 border-zinc-600'
          }`}
        />
        <span className="font-nunito font-bold text-zinc-300 truncate">{label}</span>

        {capturedBySide.length > 0 && (
          <div className="flex items-center -space-x-1.5 ml-1">
            {capturedBySide.map((pt, i) => (
              <span
                key={`${pt}-${i}`}
                className={`w-4 h-4 inline-block ${
                  capturedColor === 'b'
                    ? 'drop-shadow-[0_0_1.2px_rgba(255,255,255,0.65)]'
                    : 'opacity-95'
                }`}
              >
                <ChessPieceSvg type={pt} color={capturedColor} styleVariant={pieceStyle} />
              </span>
            ))}
          </div>
        )}

        {materialAdv > 0 && (
          <span className="font-mono text-[11px] font-bold text-zinc-400 ml-0.5">
            +{materialAdv}
          </span>
        )}
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};
