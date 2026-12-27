import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import confetti from 'canvas-confetti';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Lightbulb,
  Repeat2,
  RotateCcw,
  Settings,
  Undo2,
} from 'lucide-react';
import type { AppSettings, EndgameChallenge, UserProgress } from '../types/chess';
import { ENDGAME_CHALLENGES } from '../data/endgames';
import { ENDGAME_LESSONS, type GuidedEndgameLesson } from '../data/endgameLessons';
import { localizeEndgame } from '../lib/contentI18n';
import { ChessBoard, type BoardArrow, type BoardBadge } from './ChessBoard';
import { CapturedBar } from './CapturedBar';
import { OpenChessLogo } from './OpenChessLogo';
import { NavChessIcon } from './NavIcons';
import { SettingsModal } from './SettingsModal';
import { evaluateEndgameMoveAtElo, evaluateFenAsync } from '../lib/engine';
import { playChessSound, playSoundForMove } from '../lib/sound';
import { translateColor, translateEndgameCategory } from '../lib/i18n';
import { loadSessionJson, saveSessionJson } from '../lib/sessionState';

const ENDGAME_SESSION_KEY = 'openchess_session_endgame';

interface EndgameSession {
  selectedId: string;
  egMode: EndgameMode;
  fen: string;
  stepIdx: number;
  moveHistory: string[];
  lastMove: { from: string; to: string } | null;
  outcome: 'playing' | 'won' | 'draw' | 'lost';
  customTargetElo: number | null;
  message: string;
}

type EndgameMode = 'learn' | 'practice' | 'arena';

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
  const t = useCallback((id: string, en: string) => (isEn ? en : id), [isEn]);

  const localizedChallenges = useMemo(
    () => ENDGAME_CHALLENGES.map((eg) => localizeEndgame(eg, lang)),
    [lang]
  );

  const savedEndgameSession = useMemo(() => {
    if (initialChallengeId) return null;
    const raw = loadSessionJson<EndgameSession>(ENDGAME_SESSION_KEY);
    if (!raw || !raw.selectedId || !raw.fen) return null;
    const idx = ENDGAME_CHALLENGES.findIndex((c) => c.id === raw.selectedId);
    if (idx < 0) return null;
    try {
      new Chess(raw.fen);
      return { ...raw, idx };
    } catch {
      return null;
    }
  }, []); // initial mount only

  const initialIndex = (() => {
    if (initialChallengeId) {
      const found = ENDGAME_CHALLENGES.findIndex((c) => c.id === initialChallengeId);
      if (found >= 0) return found;
    }
    if (savedEndgameSession) return savedEndgameSession.idx;
    const firstUncompleted = ENDGAME_CHALLENGES.findIndex(
      (c) => !progress.completedEndgames.includes(c.id)
    );
    return firstUncompleted >= 0 ? firstUncompleted : 0;
  })();

  const [selectedIdx, setSelectedIdx] = useState(initialIndex);
  const selected: EndgameChallenge = localizedChallenges[selectedIdx] ?? localizedChallenges[0];
  const lesson: GuidedEndgameLesson | null = ENDGAME_LESSONS[selected.id] ?? null;

  const [egMode, setEgMode] = useState<EndgameMode>(() => {
    if (savedEndgameSession) return savedEndgameSession.egMode;
    const first = ENDGAME_CHALLENGES[initialIndex] ?? ENDGAME_CHALLENGES[0];
    return progress.completedEndgames.includes(first.id) ? 'arena' : 'learn';
  });

  const initialEndgameFen = savedEndgameSession ? savedEndgameSession.fen : selected.fen;
  const [fen, setFen] = useState(initialEndgameFen);
  const [stepIdx, setStepIdx] = useState(() => savedEndgameSession?.stepIdx ?? 0);
  const [moveHistory, setMoveHistory] = useState<string[]>(
    () => savedEndgameSession?.moveHistory ?? []
  );
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    () => savedEndgameSession?.lastMove ?? null
  );
  const [boardBadge, setBoardBadge] = useState<BoardBadge | null>(null);
  const [wrongPending, setWrongPending] = useState<{
    prevFen: string;
    prevLastMove: { from: string; to: string } | null;
  } | null>(null);
  const [thinking, setThinking] = useState(false);

  // Practice/Arena 2-stage hint state
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [hintBestUci, setHintBestUci] = useState<string | null>(null);
  const [hintBestSan, setHintBestSan] = useState<string | null>(null);
  const [hintPenaltyUsed, setHintPenaltyUsed] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);

  const [outcome, setOutcome] = useState<'playing' | 'won' | 'draw' | 'lost'>(
    () => savedEndgameSession?.outcome ?? 'playing'
  );
  const [message, setMessage] = useState(() => savedEndgameSession?.message ?? '');
  const [evalCp, setEvalCp] = useState(400);
  const [evalMate, setEvalMate] = useState<number | undefined>(undefined);

  const [showChallengesDrawer, setShowChallengesDrawer] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [customTargetElo, setCustomTargetElo] = useState<number | null>(
    () => savedEndgameSession?.customTargetElo ?? null
  );

  const gameRef = useRef<Chess>(new Chess(initialEndgameFen));
  const sessionIdRef = useRef<number>(1);
  const timerRef = useRef<number | null>(null);

  const activeElo = customTargetElo ?? selected.rating;

  const clearPending = useCallback(() => {
    sessionIdRef.current += 1;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const buildLearnPrompt = useCallback(
    (ch: EndgameChallenge, ply: number, prevOppNote?: string) => {
      const l = ENDGAME_LESSONS[ch.id];
      if (!l) return ch.explanation;
      const step = l.moves[ply];
      const intro = isEn ? l.introEn : l.introId;
      const stepNote = step ? (isEn ? step.noteEn : step.noteId) : ch.hint;
      const parts: string[] = [];
      if (ply === 0 && intro) parts.push(intro);
      if (prevOppNote) parts.push(prevOppNote);
      if (stepNote && !parts.includes(stepNote)) parts.push(stepNote);
      return parts.join(' ');
    },
    [isEn]
  );

  // Sync initial message on mount or language change when before move 1
  useEffect(() => {
    if (moveHistory.length === 0 && outcome === 'playing' && hintStep === 0 && !wrongPending) {
      if (egMode === 'learn') {
        setMessage(buildLearnPrompt(selected, 0));
      } else if (egMode === 'practice') {
        setMessage(
          t(
            `Uji teknik ${selected.title} tanpa panah panduan!`,
            `Test the ${selected.title} technique without guide arrows!`
          )
        );
      } else {
        setMessage(selected.explanation);
      }
    }
  }, [selected, egMode, moveHistory.length, outcome, hintStep, wrongPending, buildLearnPrompt, t]);

  const loadChallenge = useCallback(
    (idx: number, forcedMode?: EndgameMode) => {
      clearPending();
      const ch = localizedChallenges[idx] ?? localizedChallenges[0];
      const hasLesson = Boolean(ENDGAME_LESSONS[ch.id]?.moves.length);
      const alreadyDone = progress.completedEndgames.includes(ch.id);
      const nextMode: EndgameMode =
        forcedMode ?? (hasLesson && !alreadyDone ? 'learn' : hasLesson ? 'practice' : 'arena');

      gameRef.current = new Chess(ch.fen);
      setSelectedIdx(idx);
      setEgMode(nextMode);
      setFen(ch.fen);
      setStepIdx(0);
      setMoveHistory([]);
      setLastMove(null);
      setBoardBadge(null);
      setWrongPending(null);
      setThinking(false);
      setHintStep(0);
      setHintBestUci(null);
      setHintBestSan(null);
      setHintPenaltyUsed(false);
      setHintLoading(false);
      setOutcome('playing');
      setShowChallengesDrawer(false);

      if (nextMode === 'learn') {
        setMessage(buildLearnPrompt(ch, 0));
      } else if (nextMode === 'practice') {
        setMessage(
          t(
            `Uji teknik ${ch.title} tanpa panah panduan!`,
            `Test the ${ch.title} technique without guide arrows!`
          )
        );
      } else {
        setMessage(ch.explanation);
      }
    },
    [clearPending, localizedChallenges, progress.completedEndgames, buildLearnPrompt, t]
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
    return () => clearPending();
  }, [clearPending]);

  // Auto-save Endgame Trainer session (survives accidental M4 -> M5 & refresh)
  useEffect(() => {
    if (thinking || wrongPending) return;
    saveSessionJson<EndgameSession>(ENDGAME_SESSION_KEY, {
      selectedId: selected.id,
      egMode,
      fen,
      stepIdx,
      moveHistory,
      lastMove,
      outcome,
      customTargetElo,
      message,
    });
  }, [
    selected.id,
    egMode,
    fen,
    stepIdx,
    moveHistory,
    lastMove,
    outcome,
    customTargetElo,
    message,
    thinking,
    wrongPending,
  ]);

  useEffect(() => {
    let cancelled = false;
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

  // Expected guided move squares for Learn arrow & Practice hint (only on player's turn!)
  const expectedLessonMove = useMemo(() => {
    if (egMode === 'arena' || outcome !== 'playing' || !lesson) return null;
    const step = lesson.moves[stepIdx];
    if (!step) return null;
    try {
      const probe = new Chess(fen);
      if (probe.turn() !== selected.color) return null;
      const mv = probe.move(step.san);
      if (mv) return { from: mv.from, to: mv.to, san: mv.san, promotion: mv.promotion, step };
    } catch {
      return null;
    }
    return null;
  }, [egMode, outcome, lesson, stepIdx, fen, selected.color]);

  // 2-Stage Hint (Practice uses lesson move; Arena uses Stockfish 19)
  const handleHintClick = async () => {
    if (outcome !== 'playing' || thinking || hintLoading || egMode === 'learn') return;

    if (egMode === 'practice' && expectedLessonMove) {
      if (hintStep === 0) {
        setHintStep(1);
        setHintPenaltyUsed(true);
        const stepNote = isEn ? expectedLessonMove.step.noteEn : expectedLessonMove.step.noteId;
        setMessage(
          t(
            `Petunjuk: Fokus pada bidak di ${expectedLessonMove.from}. ${stepNote}`,
            `Hint: Focus on the piece on ${expectedLessonMove.from}. ${stepNote}`
          )
        );
      } else {
        setHintStep(2);
        const stepNote = isEn ? expectedLessonMove.step.noteEn : expectedLessonMove.step.noteId;
        setMessage(
          t(
            `Mainkan ${expectedLessonMove.san}. ${stepNote}`,
            `Play ${expectedLessonMove.san}. ${stepNote}`
          )
        );
      }
      return;
    }

    // Arena Stockfish Hint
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

  const handleUndoWrong = () => {
    if (!wrongPending) return;
    gameRef.current = new Chess(wrongPending.prevFen);
    setFen(wrongPending.prevFen);
    setLastMove(wrongPending.prevLastMove);
    setWrongPending(null);
    setBoardBadge(null);
    setMessage(
      egMode === 'learn'
        ? buildLearnPrompt(selected, stepIdx)
        : `${t('Coba lagi!', 'Try again!')} ${selected.hint}`
    );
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
    if (outcome !== 'playing' || thinking || wrongPending) return false;
    const ch = gameRef.current;
    const legalCandidate = ch
      .moves({ square: from as import('chess.js').Square, verbose: true })
      .find((m) => m.to === to && m.captured !== 'k');
    if (!legalCandidate) return false;

    // =====================================================================
    // MODE A & B: GUIDED LEARN & PRACTICE (STEP-BY-STEP TECHNIQUE)
    // =====================================================================
    if ((egMode === 'learn' || egMode === 'practice') && lesson) {
      const prevFen = ch.fen();
      const prevLast = lastMove;
      const mv = ch.move({ from, to, promotion: promotion || legalCandidate.promotion });
      if (!mv) return false;

      const expectedStep = lesson.moves[stepIdx];
      const cleanPlayed = mv.san.replace(/[+#]/g, '');
      const cleanExpected = (expectedStep?.san || '').replace(/[+#]/g, '');

      if (cleanPlayed === cleanExpected) {
        playSoundForMove(ch, mv, settings.soundEnabled);
        setFen(ch.fen());
        setMoveHistory((prev) => [...prev, mv.san]);
        setLastMove({ from: mv.from, to: mv.to });
        setBoardBadge({ square: mv.to, type: 'correct' });
        setHintStep(0);

        const nextStep = stepIdx + 1;
        if (nextStep >= lesson.moves.length) {
          setOutcome('won');
          const takeaway = isEn ? lesson.takeawayEn : lesson.takeawayId;
          setMessage(takeaway);
          playChessSound('complete', settings.soundEnabled);
          if (settings.confettiEnabled) {
            confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
          }
          onCompleteEndgame(selected.id, egMode === 'learn' ? 10 : hintPenaltyUsed ? 10 : 20);
          return true;
        }

        setStepIdx(nextStep);
        setMessage(t('Tepat! Lawan merespons...', 'Correct! Opponent is replying...'));
        const mySession = sessionIdRef.current;
        timerRef.current = window.setTimeout(() => {
          if (sessionIdRef.current !== mySession) return;
          const oppStep = lesson.moves[nextStep];
          const oppMv = oppStep ? ch.move(oppStep.san) : null;
          if (!oppMv) return;
          playSoundForMove(ch, oppMv, settings.soundEnabled);
          setFen(ch.fen());
          setMoveHistory((prev) => [...prev, oppMv.san]);
          setLastMove({ from: oppMv.from, to: oppMv.to });
          setBoardBadge(null);

          const afterOpp = nextStep + 1;
          setStepIdx(afterOpp);
          if (afterOpp >= lesson.moves.length) {
            setOutcome('won');
            const takeaway = isEn ? lesson.takeawayEn : lesson.takeawayId;
            setMessage(takeaway);
            playChessSound('complete', settings.soundEnabled);
            onCompleteEndgame(selected.id, egMode === 'learn' ? 10 : 20);
          } else if (egMode === 'learn') {
            const oppNote = isEn ? oppStep.noteEn : oppStep.noteId;
            setMessage(buildLearnPrompt(selected, afterOpp, oppNote));
          } else {
            setMessage(
              t(
                `Lawan membalas ${oppMv.san}. Lanjutkan teknikmu!`,
                `Opponent played ${oppMv.san}. Continue the technique!`
              )
            );
          }
        }, 420);
        return true;
      } else {
        playChessSound('wrong', settings.soundEnabled);
        setWrongPending({ prevFen, prevLastMove: prevLast });
        setFen(ch.fen());
        setLastMove({ from: mv.from, to: mv.to });
        setBoardBadge({ square: mv.to, type: 'incorrect' });
        setMessage(
          egMode === 'learn' && expectedStep
            ? t(
                `Ikuti panah panduan — mainkan ${expectedStep.san}.`,
                `Follow the guide arrow — play ${expectedStep.san}.`
              )
            : t(
                `${mv.san} belum langkah teknik terbaik di sini. Klik Coba lagi!`,
                `${mv.san} isn’t the key technique move here. Click Try again!`
              )
        );
        return true;
      }
    }

    // =====================================================================
    // MODE C: ARENA (FULL LIVE PLAYOUT VS STOCKFISH 19)
    // =====================================================================
    const mv = ch.move({ from, to, promotion: promotion || legalCandidate.promotion });
    if (!mv) return false;

    const mySession = sessionIdRef.current;

    playSoundForMove(ch, mv, settings.soundEnabled);
    setFen(ch.fen());
    setMoveHistory((prev) => [...prev, mv.san]);
    setLastMove({ from: mv.from, to: mv.to });
    setBoardBadge(null);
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

    // Calibrated Stockfish 19 opponent scaled via UCI Skill Level to match activeElo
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

  const hintSquare =
    egMode === 'practice' && hintStep >= 1 && expectedLessonMove
      ? expectedLessonMove.from
      : egMode === 'arena' && hintStep >= 1 && hintBestUci
      ? hintBestUci.slice(0, 2)
      : null;

  const boardArrows: BoardArrow[] =
    egMode === 'learn' &&
    settings.arrowsMode !== 'off' &&
    outcome === 'playing' &&
    !wrongPending &&
    expectedLessonMove
      ? [{ from: expectedLessonMove.from, to: expectedLessonMove.to, color: '#81b64c' }]
      : egMode === 'practice' && hintStep >= 2 && expectedLessonMove
      ? [{ from: expectedLessonMove.from, to: expectedLessonMove.to, color: '#81b64c' }]
      : egMode === 'arena' && hintStep === 2 && hintBestUci && hintBestUci.length >= 4
      ? [{ from: hintBestUci.slice(0, 2), to: hintBestUci.slice(2, 4), color: '#81b64c' }]
      : [];

  const completionPct = Math.round(
    (progress.completedEndgames.length / ENDGAME_CHALLENGES.length) * 100
  );

  return (
    <div className="w-full pb-8">
      {/* Thin Full-Width Top Progress Strip — OpenChess Green */}
      <div className="w-full h-1 bg-zinc-900 mb-3.5">
        <div
          className="h-full bg-[#81b64c] transition-all duration-300"
          style={{ width: `${completionPct}%` }}
        />
      </div>

      {/* Split-Screen Endgame Trainer (Phone -> Tablet -> Desktop) */}
      <div className="max-w-[1200px] mx-auto px-2.5 sm:px-6 flex flex-col md:flex-row items-center md:items-stretch justify-center gap-4 lg:gap-6">
        {/* Left: Captured Bar + Eval Bar + Chessboard */}
        <div className="w-full md:flex-1 min-w-0 max-w-[660px] flex flex-col gap-1.5">
          <CapturedBar
            fen={fen}
            side={selected.color === 'w' ? 'b' : 'w'}
            label={
              egMode === 'arena'
                ? `Stockfish 19 (~${activeElo} Elo)`
                : translateColor(selected.color === 'w' ? 'b' : 'w', lang)
            }
            pieceStyle={settings.pieceStyle}
          />
          <ChessBoard
            fen={fen}
            orientation={selected.color}
            interactive={outcome === 'playing' && !thinking && !wrongPending}
            allowedColor={selected.color}
            theme={settings.boardTheme}
            pieceStyle={settings.pieceStyle}
            showCoordinates={settings.showCoordinates}
            lastMove={lastMove}
            hintSquare={hintSquare}
            arrows={boardArrows}
            badge={boardBadge}
            showEvalBar={settings.showEvalBar}
            evalCp={evalCp}
            evalMate={evalMate}
            language={lang}
            onMove={handleMove}
          />
          <CapturedBar
            fen={fen}
            side={selected.color}
            label={`${t('Kamu', 'You')} (${translateColor(selected.color, lang)})`}
            pieceStyle={settings.pieceStyle}
          />
        </div>

        {/* Right: Single-Surface OpenChess Panel */}
        <aside className="w-full md:w-[330px] lg:w-[375px] xl:w-[410px] shrink-0 rounded-2xl border border-zinc-800/80 bg-[#121216] flex flex-col justify-between md:max-h-[680px] overflow-hidden">
          {/* TIER 1: Minimal Flat Header */}
          <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-800/70 flex items-center justify-between gap-2 relative">
            <div className="flex items-center gap-2 min-w-0">
              <NavChessIcon name="king" className="w-4 h-4 text-zinc-400 shrink-0" />
              <h1 className="font-nunito font-extrabold text-[15px] text-white truncate">
                Endgame Trainer
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-xs font-semibold text-zinc-500 tabular-nums">
                {progress.endgameRating} Elo
              </span>
              <button
                type="button"
                onClick={() => setShowChallengesDrawer((v) => !v)}
                className="px-2 py-1 -mr-1 rounded-md text-xs font-mono font-bold text-zinc-400 hover:text-white hover:bg-zinc-800/60 inline-flex items-center gap-1 transition"
              >
                #{selectedIdx + 1}/{ENDGAME_CHALLENGES.length}
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 32-Challenge Picker Popover */}
            {showChallengesDrawer && (
              <div className="absolute right-4 top-12 z-30 w-72 max-h-64 overflow-y-auto rounded-xl border border-zinc-800 bg-[#16161b] shadow-2xl p-1.5 space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-2 pt-1 pb-1">
                  {t('Pilih Modul Endgame', 'Choose Endgame Module')} ({progress.completedEndgames.length}/
                  {ENDGAME_CHALLENGES.length})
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
                          ? 'bg-[#81b64c]/15 text-white font-bold'
                          : 'hover:bg-zinc-800/70 text-zinc-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-nunito font-bold text-xs truncate">
                          <span className="font-mono text-zinc-500 mr-1.5">#{idx + 1}</span>
                          {eg.title}
                        </p>
                        <p className="text-[10px] text-zinc-500 font-mono">
                          {eg.rating} Elo · {translateEndgameCategory(eg.category, lang)}
                        </p>
                      </div>
                      {done && <Check className="w-3.5 h-3.5 text-[#81b64c] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* TIER 2: Hero Coach Note + Flat Move Trail */}
          <div className="flex-1 px-4 sm:px-5 py-4 sm:py-5 flex flex-col justify-between gap-4 overflow-y-auto min-h-0">
            <div
              className={`pl-3.5 border-l-2 space-y-2.5 transition-colors ${
                wrongPending || outcome === 'lost'
                  ? 'border-red-500'
                  : outcome === 'won'
                  ? 'border-[#81b64c]'
                  : 'border-[#81b64c]/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <OpenChessLogo className="w-4.5 h-4.5 shrink-0" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-400 truncate">
                    {activeElo} Elo ·{' '}
                    {selected.goal === 'win' ? t('Menangkan', 'Win') : t('Tahan Seri', 'Draw')}
                  </span>
                </div>
                {outcome === 'won' && (
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#81b64c] shrink-0">
                    {t('Selesai', 'Done')}
                  </span>
                )}
              </div>

              <h2 className="font-nunito font-extrabold text-[15px] text-white leading-snug">
                {selected.title}
              </h2>

              <p className="text-[14px] leading-relaxed text-zinc-300 font-medium">
                {thinking
                  ? t('Stockfish 19 sedang membalas...', 'Stockfish 19 is thinking...')
                  : message}
              </p>

              {egMode === 'learn' && outcome === 'playing' && !wrongPending && expectedLessonMove && (
                <p className="text-sm font-nunito font-extrabold text-zinc-300">
                  {t('Mainkan', 'Play')}{' '}
                  <span className="font-mono text-[#a3d96c] bg-[#81b64c]/15 px-1.5 py-0.5 rounded">
                    {expectedLessonMove.san}
                  </span>
                </p>
              )}

              {wrongPending && (
                <div className="pt-0.5">
                  <button
                    type="button"
                    onClick={handleUndoWrong}
                    className="h-9 px-3.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-nunito font-extrabold text-xs inline-flex items-center gap-1.5 transition"
                  >
                    <Undo2 className="w-3.5 h-3.5" /> {t('Coba lagi', 'Try again')}
                  </button>
                </div>
              )}

              {outcome === 'won' && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {egMode === 'learn' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => loadChallenge(selectedIdx, 'practice')}
                        className="flex-1 h-9 px-3.5 rounded-lg bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs inline-flex items-center justify-center gap-1.5 transition"
                      >
                        <Repeat2 className="w-3.5 h-3.5" />
                        {t('Uji di Latihan', 'Test in Practice')}
                      </button>
                      <button
                        type="button"
                        onClick={() => loadChallenge(selectedIdx, 'arena')}
                        className="h-9 px-3 rounded-lg text-zinc-200 hover:text-white hover:bg-zinc-800/80 font-nunito font-bold text-xs inline-flex items-center gap-1.5 transition"
                      >
                        <Crown className="w-3.5 h-3.5 text-[#81b64c]" /> Arena
                      </button>
                    </>
                  ) : egMode === 'practice' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => loadChallenge(selectedIdx, 'arena')}
                        className="flex-1 h-9 px-3.5 rounded-lg bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs inline-flex items-center justify-center gap-1.5 transition"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        {t('Buktikan di Arena', 'Prove in Arena')}
                      </button>
                      <button
                        type="button"
                        onClick={() => loadChallenge((selectedIdx + 1) % ENDGAME_CHALLENGES.length)}
                        className="h-9 px-3 rounded-lg text-zinc-200 hover:text-white hover:bg-zinc-800/80 font-nunito font-bold text-xs transition"
                      >
                        {t('Berikutnya →', 'Next →')}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => loadChallenge((selectedIdx + 1) % ENDGAME_CHALLENGES.length)}
                      className="w-full h-9 rounded-lg bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs transition"
                    >
                      {t('Modul Berikutnya →', 'Next Module →')}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Flat Move Trail — zero container box */}
            <div className="space-y-1">
              {hintPenaltyUsed && (
                <p className="text-[10px] font-mono text-zinc-500">
                  {t('Petunjuk digunakan', 'Hint used')}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-zinc-500">
                {moveHistory.length === 0 ? (
                  <span className="font-sans text-xs text-zinc-600">
                    {t('Mainkan langkah pertamamu di papan.', 'Play your first move on the board.')}
                  </span>
                ) : (
                  moveHistory.map((san, idx) => (
                    <span
                      key={`${idx}-${san}`}
                      className={idx === moveHistory.length - 1 ? 'text-zinc-100 font-bold' : ''}
                    >
                      {idx % 2 === 0 && (
                        <span className="text-zinc-600 mr-1">{Math.floor(idx / 2) + 1}.</span>
                      )}
                      {san}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* TIER 3: Flat Underline Mode Tabs (Learn · Practice · Arena) */}
          <div className="border-t border-zinc-800/70 px-4 sm:px-5 flex items-center gap-5">
            {(
              [
                { id: 'learn' as const, label: t('Belajar', 'Learn'), icon: Compass },
                { id: 'practice' as const, label: t('Latihan', 'Practice'), icon: Repeat2 },
                { id: 'arena' as const, label: 'Arena', icon: Crown },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = egMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => loadChallenge(selectedIdx, m.id)}
                  className={`relative py-3 font-nunito text-[13px] font-extrabold inline-flex items-center gap-1.5 transition ${
                    active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[#81b64c]' : 'text-zinc-500'
                    }`}
                  />
                  <span>{m.label}</span>
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#81b64c] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* TIER 4: Flat Ghost Footer Controls */}
          <div className="border-t border-zinc-800/70 px-3 sm:px-3.5 py-2 flex items-center justify-between gap-2 bg-[#0f0f13]">
            <div className="flex items-center gap-0.5">
              {egMode !== 'learn' && (
                <button
                  type="button"
                  onClick={handleHintClick}
                  disabled={outcome !== 'playing' || thinking || hintLoading}
                  className={`h-9 px-2.5 rounded-lg text-xs font-nunito font-bold inline-flex items-center gap-1.5 disabled:opacity-35 transition ${
                    hintStep === 1
                      ? 'text-[#a3d96c] bg-[#81b64c]/15'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                  }`}
                  title={
                    egMode === 'arena'
                      ? t('Gunakan Stockfish 19 untuk petunjuk bidak', 'Use Stockfish 19 for a piece hint')
                      : t('Tampilkan petunjuk langkah', 'Show move hint')
                  }
                >
                  {hintStep === 1 ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      {t('Langkah Terbaik', 'Best Move')}
                    </>
                  ) : (
                    <>
                      <Lightbulb className="w-3.5 h-3.5" />
                      {hintLoading ? t('Hitung...', 'Thinking...') : t('Petunjuk', 'Hint')}
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => loadChallenge(selectedIdx, egMode)}
                className="h-9 px-2.5 rounded-lg text-xs font-nunito font-bold text-zinc-400 hover:text-white hover:bg-zinc-800/60 inline-flex items-center gap-1.5 transition"
                title={t('Ulangi posisi', 'Reset position')}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t('Ulangi', 'Reset')}
              </button>
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="size-9 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center transition"
                title={t('Pengaturan Endgame & Elo', 'Endgame & Elo Settings')}
                aria-label={t('Pengaturan Endgame', 'Endgame Settings')}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() =>
                  loadChallenge(
                    (selectedIdx - 1 + ENDGAME_CHALLENGES.length) % ENDGAME_CHALLENGES.length
                  )
                }
                className="size-9 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center transition"
                aria-label={t('Modul sebelumnya', 'Previous module')}
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                onClick={() => loadChallenge((selectedIdx + 1) % ENDGAME_CHALLENGES.length)}
                className="size-9 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center transition"
                aria-label={t('Modul berikutnya', 'Next module')}
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </aside>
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
