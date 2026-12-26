import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import confetti from 'canvas-confetti';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  List,
  RotateCcw,
  Settings,
} from 'lucide-react';
import type { AppSettings, EndgameChallenge, UserProgress } from '../types/chess';
import { ENDGAME_CHALLENGES } from '../data/endgames';
import { localizeEndgame } from '../lib/contentI18n';
import { ChessBoard, type BoardArrow } from './ChessBoard';
import { CapturedBar } from './CapturedBar';
import { OpenChessLogo } from './OpenChessLogo';
import { NavChessIcon } from './NavIcons';
import { SettingsModal } from './SettingsModal';
import { evaluateEndgameMoveAtElo, evaluateFenAsync } from '../lib/engine';
import { playSoundForMove } from '../lib/sound';
import { translateColor, translateEndgameCategory } from '../lib/i18n';

interface EndgameViewProps {
  progress: UserProgress;
  settings: AppSettings;
  initialChallengeId?: string | null;
  onConsumeInitialChallenge?: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreBackup?: (data: { progress?: UserProgress; settings?: AppSettings }) => void;
  onCompleteEndgame: (challengeId: string, eloDelta: number) => void;
}

export const EndgameView: React.FC<EndgameViewProps> = ({
  progress,
  settings,
  initialChallengeId,
  onConsumeInitialChallenge,
  onUpdateSettings,
  onRestoreBackup,
  onCompleteEndgame,
}) => {
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  const localizedChallenges = useMemo(
    () => ENDGAME_CHALLENGES.map((eg) => localizeEndgame(eg, lang)),
    [lang]
  );

  const initialIndex = (() => {
    if (!initialChallengeId) return 0;
    const found = ENDGAME_CHALLENGES.findIndex((c) => c.id === initialChallengeId);
    return found >= 0 ? found : 0;
  })();
  const [selectedIdx, setSelectedIdx] = useState(initialIndex);
  const selected: EndgameChallenge = localizedChallenges[selectedIdx] ?? localizedChallenges[0];

  const [fen, setFen] = useState(selected.fen);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [thinking, setThinking] = useState(false);
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0); // 0=none, 1=teal square (-50 Elo), 2=best move arrow
  const [hintBestUci, setHintBestUci] = useState<string | null>(null);
  const [hintBestSan, setHintBestSan] = useState<string | null>(null);
  const [hintPenaltyUsed, setHintPenaltyUsed] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);

  const [outcome, setOutcome] = useState<'playing' | 'won' | 'draw' | 'lost'>('playing');
  const [message, setMessage] = useState(selected.explanation);
  const [evalCp, setEvalCp] = useState(400);
  const [evalMate, setEvalMate] = useState<number | undefined>(undefined);

  const [showChallengesDrawer, setShowChallengesDrawer] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [customTargetElo, setCustomTargetElo] = useState<number | null>(null);
  // Maintain full Chess instance with move history so 3-fold repetition & 50-move draws are detected accurately,
  // plus a session counter to discard stale async Stockfish replies when resetting or switching challenges!
  const gameRef = useRef<Chess>(new Chess(selected.fen));
  const sessionIdRef = useRef<number>(1);

  const activeElo = customTargetElo ?? selected.rating;

  // Keep initial explanation synced when switching language before making a move
  useEffect(() => {
    if (moveHistory.length === 0 && outcome === 'playing' && hintStep === 0) {
      setMessage(selected.explanation);
    }
  }, [selected.explanation, moveHistory.length, outcome, hintStep]);

  const loadChallenge = useCallback(
    (idx: number) => {
      const ch = localizedChallenges[idx] ?? localizedChallenges[0];
      sessionIdRef.current += 1;
      gameRef.current = new Chess(ch.fen);
      setSelectedIdx(idx);
      setFen(ch.fen);
      setMoveHistory([]);
      setLastMove(null);
      setThinking(false);
      setHintStep(0);
      setHintBestUci(null);
      setHintBestSan(null);
      setHintPenaltyUsed(false);
      setHintLoading(false);
      setOutcome('playing');
      setMessage(ch.explanation);
      setShowChallengesDrawer(false);
    },
    [localizedChallenges]
  );

  useEffect(() => {
    if (!initialChallengeId) return;
    const found = ENDGAME_CHALLENGES.findIndex((c) => c.id === initialChallengeId);
    if (found >= 0) {
      loadChallenge(found);
    }
    onConsumeInitialChallenge?.();
  }, [initialChallengeId, loadChallenge, onConsumeInitialChallenge]);

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    // Pause Eval Bar search while Stockfish is computing the opponent reply so the worker is never contended!
    if (!settings.showEvalBar || thinking) return;
    evaluateFenAsync(fen, { depth: 10, multiPv: 1, timeMs: 320 }).then((lines) => {
      if (!cancelled && lines[0]) {
        setEvalCp(lines[0].scoreCp);
        setEvalMate(lines[0].mate);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fen, settings.showEvalBar, thinking]);

  // 2-Stage Stockfish Hint:
  // Click 1 -> Teal highlight on source square (-50 Elo notice) + button turns into "✓ Langkah Terbaik"
  // Click 2 -> Shows emerald arrow & plays/reveals exact Stockfish best move
  const handleHintClick = async () => {
    if (outcome !== 'playing' || thinking || hintLoading) return;
    if (hintStep === 1 && hintBestUci) {
      setHintStep(2);
      setMessage(
        t(
          `Langkah terbaik Stockfish 19: ${hintBestSan ?? hintBestUci}. ${selected.hint}`,
          `Stockfish 19 best move: ${hintBestSan ?? hintBestUci}. ${selected.hint}`
        )
      );
      return;
    }
    const mySession = sessionIdRef.current;
    setHintLoading(true);
    const lines = await evaluateFenAsync(fen, { depth: 14, multiPv: 1, timeMs: 700 });
    if (sessionIdRef.current !== mySession) return;
    setHintLoading(false);
    const best = lines[0];
    const uci = best?.pv[0] ?? null;
    const san = best?.sanPv?.[0] ?? null;
    if (uci) {
      setHintBestUci(uci);
      setHintBestSan(san);
      setHintStep(1);
      setHintPenaltyUsed(true);
      setMessage(
        t(
          `Petunjuk: Fokus pada bidak di petak ${uci.slice(0, 2)}. ${selected.hint}`,
          `Hint: Focus on the piece on square ${uci.slice(0, 2)}. ${selected.hint}`
        )
      );
    } else {
      setMessage(t(`Petunjuk: ${selected.hint}`, `Hint: ${selected.hint}`));
    }
  };

  const describeDrawReason = (ch: Chess): string => {
    if (ch.isStalemate()) {
      return t(
        'Stalemate (Seri)! Hati-hati jangan mengunci Raja lawan tanpa memberi skak.',
        'Stalemate (Draw)! Be careful not to trap the opponent King without giving check.'
      );
    }
    if (ch.isInsufficientMaterial()) {
      return t('Materi tidak cukup untuk skakmat (Seri)!', 'Insufficient material to checkmate (Draw)!');
    }
    if (ch.isThreefoldRepetition()) {
      return t('Seri karena pengulangan posisi 3 kali!', 'Draw by threefold repetition!');
    }
    return t(
      'Permainan berakhir seri (aturan 50 langkah / seri).',
      'Game ended in a draw (50-move rule / draw).'
    );
  };

  const handleMove = (from: string, to: string, promotion?: string) => {
    if (outcome !== 'playing' || thinking) return false;
    const ch = gameRef.current;
    // Extra guard: verify move does not capture king
    const legalCandidate = ch
      .moves({ square: from as import('chess.js').Square, verbose: true })
      .find((m) => m.to === to && m.captured !== 'k');
    if (!legalCandidate) return false;

    const mv = ch.move({ from, to, promotion: promotion || legalCandidate.promotion });
    if (!mv) return false;

    const mySession = sessionIdRef.current;

    playSoundForMove(ch, mv, settings.soundEnabled);
    setFen(ch.fen());
    setMoveHistory((prev) => [...prev, mv.san]);
    setLastMove({ from: mv.from, to: mv.to });
    setHintStep(0);
    setHintBestUci(null);
    setHintBestSan(null);

    const winDelta = hintPenaltyUsed ? 10 : 25;

    if (ch.isCheckmate()) {
      setOutcome('won');
      setMessage(
        t(
          `Skakmat! Tantangan endgame berhasil kamu tuntaskan (+${winDelta} Elo).`,
          `Checkmate! You completed the endgame challenge (+${winDelta} Elo).`
        )
      );
      if (settings.confettiEnabled) {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      }
      onCompleteEndgame(selected.id, winDelta);
      return true;
    }

    if (ch.isDraw() || ch.isStalemate() || ch.isThreefoldRepetition() || ch.isInsufficientMaterial()) {
      const isSuccess = selected.goal === 'draw';
      setOutcome(isSuccess ? 'won' : 'draw');
      setMessage(
        isSuccess
          ? t(
              `Tepat! Kamu berhasil menahan posisi seri dengan teknik bertahan yang akurat (+${winDelta} Elo).`,
              `Spot on! You successfully held the draw with accurate defensive technique (+${winDelta} Elo).`
            )
          : describeDrawReason(ch)
      );
      if (isSuccess) {
        onCompleteEndgame(selected.id, winDelta);
      }
      return true;
    }

    // Calibrated Stockfish 19 opponent scaled via UCI Skill Level to match activeElo!
    setThinking(true);
    evaluateEndgameMoveAtElo(ch.fen(), activeElo).then((lines) => {
      if (sessionIdRef.current !== mySession) return;
      const uci = lines[0]?.pv[0];
      let reply = null;
      if (uci && uci.length >= 4) {
        try {
          reply = ch.move({
            from: uci.slice(0, 2),
            to: uci.slice(2, 4),
            promotion: uci[4] || undefined,
          });
        } catch {
          reply = null;
        }
      }
      // Guarantee opponent always replies legally even if engine was briefly busy
      if (!reply) {
        const legalReplies = ch.moves({ verbose: true }).filter((m) => m.captured !== 'k');
        if (legalReplies.length > 0) {
          const pick = legalReplies[0];
          reply = ch.move({ from: pick.from, to: pick.to, promotion: pick.promotion });
        }
      }
      setThinking(false);
      if (reply) {
        playSoundForMove(ch, reply, settings.soundEnabled);
        setFen(ch.fen());
        setMoveHistory((prev) => [...prev, reply.san]);
        setLastMove({ from: reply.from, to: reply.to });

        if (ch.isCheckmate()) {
          setOutcome('lost');
          setMessage(
            t(
              'Kamu kena skakmat! Klik Ulangi untuk mencoba rencana lain.',
              'You were checkmated! Click Reset to try another plan.'
            )
          );
        } else if (
          ch.isDraw() ||
          ch.isStalemate() ||
          ch.isThreefoldRepetition() ||
          ch.isInsufficientMaterial()
        ) {
          const isSuccess = selected.goal === 'draw';
          setOutcome(isSuccess ? 'won' : 'draw');
          setMessage(
            isSuccess ? t('Berhasil menahan seri!', 'Successfully held the draw!') : describeDrawReason(ch)
          );
          if (isSuccess) onCompleteEndgame(selected.id, winDelta);
        }
      }
    });

    return true;
  };

  const hintSquare = hintStep >= 1 && hintBestUci ? hintBestUci.slice(0, 2) : null;
  const boardArrows: BoardArrow[] =
    hintStep === 2 && hintBestUci && hintBestUci.length >= 4
      ? [{ from: hintBestUci.slice(0, 2), to: hintBestUci.slice(2, 4), color: '#2dd4bf' }]
      : [];

  const completionPct = Math.round(
    (progress.completedEndgames.length / ENDGAME_CHALLENGES.length) * 100
  );

  return (
    <div className="w-full pb-8">
      {/* Thin Full-Width Top Progress Strip */}
      <div className="w-full h-1 bg-zinc-900 mb-3">
        <div
          className="h-full bg-amber-400 transition-all duration-300"
          style={{ width: `${completionPct}%` }}
        />
      </div>

      {/* Split-Screen Endgame Arena */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-5">
        {/* Left: Captured Bar + Eval Bar + Chessboard */}
        <div className="w-full max-w-[660px] flex flex-col gap-1.5">
          <CapturedBar
            fen={fen}
            side={selected.color === 'w' ? 'b' : 'w'}
            label={`Stockfish 19 (~${activeElo} Elo)`}
            pieceStyle={settings.pieceStyle}
          />
          <ChessBoard
            fen={fen}
            orientation={selected.color}
            interactive={outcome === 'playing' && !thinking}
            allowedColor={selected.color}
            theme={settings.boardTheme}
            pieceStyle={settings.pieceStyle}
            showCoordinates={settings.showCoordinates}
            lastMove={lastMove}
            hintSquare={hintSquare}
            arrows={boardArrows}
            showEvalBar={settings.showEvalBar}
            evalCp={evalCp}
            evalMate={evalMate}
            onMove={handleMove}
          />
          <CapturedBar
            fen={fen}
            side={selected.color}
            label={`${t('Kamu', 'You')} (${translateColor(selected.color, lang)})`}
            pieceStyle={settings.pieceStyle}
          />
        </div>

        {/* Right: Clean 1:1 OpenChess Endgame Dark Zinc Panel */}
        <div className="w-full lg:w-[420px] shrink-0 rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4 flex flex-col justify-between gap-3.5 lg:max-h-[690px]">
          {/* Header with Rating & Collapsible Challenge Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-800/70">
              <div className="flex items-center gap-2 min-w-0">
                <NavChessIcon name="king" className="w-[18px] h-[18px] text-zinc-300 shrink-0" />
                <h1 className="font-nunito font-extrabold text-base text-white truncate">
                  Endgame Arena
                </h1>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="px-2.5 py-1 rounded-lg bg-[#1c1c20] border border-zinc-800 flex items-center gap-1.5">
                  <span className="font-mono font-bold text-xs text-zinc-200">
                    {progress.endgameRating} Elo
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowChallengesDrawer((v) => !v)}
                  className="cr-soft-btn h-7 px-2.5 rounded-lg text-[11px] font-nunito font-bold flex items-center gap-1"
                >
                  <List className="w-3.5 h-3.5 text-zinc-400" />
                  #{selectedIdx + 1}/{ENDGAME_CHALLENGES.length}
                  <ChevronDown className="w-3 h-3 text-zinc-400" />
                </button>
              </div>
            </div>

            {/* Collapsible 16-Challenge Picker */}
            {showChallengesDrawer && (
              <div className="max-h-56 overflow-y-auto space-y-1 p-2 rounded-xl bg-[#0e0e11] border border-zinc-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-1 mb-1">
                  {t('Pilih Tantangan', 'Choose Challenge')} ({progress.completedEndgames.length}/
                  {ENDGAME_CHALLENGES.length} {t('selesai', 'completed')})
                </p>
                {localizedChallenges.map((eg, idx) => {
                  const done = progress.completedEndgames.includes(eg.id);
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={eg.id}
                      type="button"
                      onClick={() => loadChallenge(idx)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 transition ${
                        active
                          ? 'bg-violet-600/20 border border-violet-500/60 text-white'
                          : 'hover:bg-zinc-800/70 text-zinc-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-nunito font-bold text-xs truncate">
                          #{idx + 1} {eg.title}
                        </p>
                        <p className="text-[10px] text-zinc-500 font-mono">
                          {eg.rating} Elo · {translateEndgameCategory(eg.category, lang)}
                        </p>
                      </div>
                      {done && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Crowned Pawn + White Coach Bubble */}
          <div className="flex items-start gap-2.5">
            <OpenChessLogo className="w-7 h-7 shrink-0 mt-1" />
            <div className="relative flex-1">
              <span
                className={`absolute -left-1.5 top-3.5 w-3 h-3 rotate-45 ${
                  outcome === 'won' ? 'bg-emerald-50' : 'bg-white'
                }`}
                aria-hidden="true"
              />
              <div
                className={`relative z-10 rounded-xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  outcome === 'won'
                    ? 'bg-emerald-50 text-emerald-950'
                    : 'bg-white text-zinc-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-nunito font-black text-xs uppercase tracking-wider text-violet-700">
                    {activeElo} Elo ·{' '}
                    {selected.goal === 'win' ? t('Menangkan', 'Win') : t('Tahan Seri', 'Draw')}
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-500">
                    {translateEndgameCategory(selected.category, lang)}
                  </span>
                </div>
                <p className="font-nunito font-extrabold text-[15px] text-zinc-950 mb-1">
                  {selected.title}
                </p>
                <p className="text-[13.5px] font-medium text-zinc-700">
                  {thinking ? t('Stockfish 19 sedang membalas...', 'Stockfish 19 is thinking...') : message}
                </p>
                {outcome === 'won' && (
                  <button
                    type="button"
                    onClick={() => loadChallenge((selectedIdx + 1) % ENDGAME_CHALLENGES.length)}
                    className="mt-3 w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-nunito font-bold text-xs"
                  >
                    {t('Tantangan Berikutnya →', 'Next Challenge →')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Move List (Clean Move History Well) */}
          <div className="flex-1 min-h-[140px] flex flex-col">
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                {t('Riwayat Langkah', 'Move History')} ({moveHistory.length} ply)
              </span>
              {hintPenaltyUsed && (
                <span className="text-[10px] font-mono text-amber-400">
                  {t('Petunjuk digunakan', 'Hint used')}
                </span>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-3 rounded-xl bg-[#09090b] border border-zinc-800/90 font-mono text-xs flex flex-wrap gap-1.5 content-start">
              {moveHistory.length === 0 ? (
                <span className="text-zinc-500 font-sans text-xs">
                  {t('Mainkan langkah pertamamu di papan.', 'Play your first move on the board.')}
                </span>
              ) : (
                moveHistory.map((san, idx) => (
                  <span
                    key={`${idx}-${san}`}
                    className="px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-200"
                  >
                    {idx % 2 === 0 && (
                      <span className="text-zinc-500 mr-1">{Math.floor(idx / 2) + 1}.</span>
                    )}
                    {san}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Bottom 44px Toolbar: [Gear] [Hint / ✓ Best Move] [Reset] ... [< | >] */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="cr-soft-btn size-11 rounded-xl flex items-center justify-center shrink-0"
                title={t('Pengaturan Endgame & Elo', 'Endgame & Elo Settings')}
                aria-label={t('Pengaturan Endgame', 'Endgame Settings')}
              >
                <Settings className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                onClick={handleHintClick}
                disabled={outcome !== 'playing' || thinking || hintLoading}
                className={`h-11 px-3 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5 disabled:opacity-40 transition ${
                  hintStep === 1
                    ? 'bg-teal-600 hover:bg-teal-500 text-white border border-teal-400/50'
                    : 'cr-soft-btn'
                }`}
                title={t('Gunakan Stockfish 19 untuk petunjuk bidak', 'Use Stockfish 19 for a piece hint')}
              >
                {hintStep === 1 ? (
                  <>
                    <Check className="w-4 h-4" />
                    {t('Langkah Terbaik', 'Best Move')}
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-4 h-4 text-zinc-400" />
                    {hintLoading ? t('Hitung...', 'Thinking...') : t('Petunjuk', 'Hint')}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => loadChallenge(selectedIdx)}
                className="cr-soft-btn h-11 px-3 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5"
                title={t('Ulangi posisi', 'Reset position')}
              >
                <RotateCcw className="w-4 h-4" />
                {t('Ulangi', 'Reset')}
              </button>
            </div>

            <div className="inline-flex h-11 rounded-xl overflow-hidden cr-soft-btn divide-x divide-zinc-800/80 shrink-0">
              <button
                type="button"
                onClick={() =>
                  loadChallenge(
                    (selectedIdx - 1 + ENDGAME_CHALLENGES.length) % ENDGAME_CHALLENGES.length
                  )
                }
                className="w-10 h-11 flex items-center justify-center hover:bg-[#26262b]"
                aria-label={t('Tantangan sebelumnya', 'Previous challenge')}
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                onClick={() => loadChallenge((selectedIdx + 1) % ENDGAME_CHALLENGES.length)}
                className="w-10 h-11 flex items-center justify-center hover:bg-[#26262b]"
                aria-label={t('Tantangan berikutnya', 'Next challenge')}
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal with Target Rating Slider & Share Position */}
      <SettingsModal
        open={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        progress={progress}
        onRestoreBackup={onRestoreBackup}
        shareFen={fen}
        sharePgn={
          moveHistory.length > 0
            ? moveHistory
                .map((m, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${m}` : m))
                .join(' ')
            : undefined
        }
        endgameTargetElo={activeElo}
        onChangeEndgameTargetElo={(elo) => setCustomTargetElo(elo)}
      />
    </div>
  );
};
