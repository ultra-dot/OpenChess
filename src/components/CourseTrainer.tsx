import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import confetti from 'canvas-confetti';
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Gamepad2,
  Hourglass,
  Lightbulb,
  Puzzle,
  RotateCcw,
  Settings,
  Swords,
  Target,
  Undo2,
  Wand2,
} from 'lucide-react';
import type {
  AppSettings,
  Course,
  DepthLevel,
  OpeningLine,
  TrainingMode,
  UserProgress,
} from '../types/chess';
import { ChessBoard, type BoardArrow, type BoardBadge } from './ChessBoard';
import { CapturedBar } from './CapturedBar';
import { OpenChessLogo } from './OpenChessLogo';
import { SettingsModal } from './SettingsModal';
import { evaluateEndgameMoveAtElo, evaluateFenAsync, formatEvalScore } from '../lib/engine';
import { expandCourseWithStockfish } from '../lib/courseExpander';
import { pickHumanArenaMove } from '../lib/lichess';
import { gradeLinePerformance } from '../lib/fsrs';
import { playChessSound, playSoundForMove } from '../lib/sound';
import { lineKey } from '../lib/storage';
import { translateColor } from '../lib/i18n';
import { getTrackByCourseId } from '../data/openingMiddlegames';
import {
  buildPlayoutMistakeMessage,
  explainRecommendedMove,
  extractSanFromUci,
  type SuggestedMoveCoach,
} from '../lib/middlegameCoach';
import { loadSessionJson, saveSessionJson } from '../lib/sessionState';

interface CourseTrainerSession {
  mode: TrainingMode;
  lineIndex: number;
  ply: number;
  fen: string;
  lastMove: { from: string; to: string } | null;
  lineComplete: boolean;
  mistakesInLine: number;
  hintsInLine: number;
  puzzleIdx: number;
  puzzleStep: number;
  arenaMoves: string[];
  arenaLastOpponentInfo: string | null;
  arenaResult: { evalCp: number; delta: number; summary: string } | null;
  playoutActive: boolean;
  playoutCoachOn: boolean;
  playoutShowArrow: boolean;
  playoutElo: number;
  playoutGameOver: string | null;
  playoutHistory: Array<{ fen: string; lastMove: { from: string; to: string } | null }>;
  feedback: { type: 'neutral' | 'correct' | 'wrong' | 'complete'; text: string };
}

interface CourseTrainerProps {
  course: Course;
  progress: UserProgress;
  settings: AppSettings;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSetDepth: (courseId: string, depth: DepthLevel) => void;
  onMarkLearned: (courseId: string, lineId: string) => void;
  onRecordPractice: (courseId: string, lineId: string, rating: 1 | 2 | 3 | 4) => void;
  onRecordLeaderboard: (mode: 'drill' | 'timetrial', course: Course, score: number) => void;
  onUpdateArenaRating: (courseId: string, newRating: number) => void;
  onResetCourse: (courseId: string) => void;
  onUpdateCourse?: (updated: Course) => void;
  onRestoreBackup?: (data: { progress?: UserProgress; settings?: AppSettings }) => void;
  onGoToMiddlegame?: (courseId?: string) => void;
}

const DEPTH_ORDER: Record<DepthLevel, number> = {
  essentials: 1,
  advanced: 2,
  full: 3,
};

export const CourseTrainer: React.FC<CourseTrainerProps> = ({
  course,
  progress,
  settings,
  onBack,
  onUpdateSettings,
  onSetDepth,
  onMarkLearned,
  onRecordPractice,
  onRecordLeaderboard,
  onUpdateArenaRating,
  onResetCourse,
  onUpdateCourse,
  onRestoreBackup,
  onGoToMiddlegame,
}) => {
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = useCallback((id: string, en: string) => (isEn ? en : id), [isEn]);

  const modeLabel: Record<TrainingMode, string> = {
    learn: t('Belajar', 'Learn'),
    practice: t('Latihan', 'Practice'),
    drill: 'Drill',
    timetrial: 'Time Trial',
    puzzles: t('Puzzle', 'Puzzles'),
    arena: 'Arena',
  };

  const [hoverSquareFromNote, setHoverSquareFromNote] = useState<string | null>(null);
  const [expandingSf19, setExpandingSf19] = useState(false);
  const [expandStatus, setExpandStatus] = useState('');
  const savedDepth = progress.courseDepth[course.id];
  const [depth, setDepth] = useState<DepthLevel>(savedDepth ?? 'full');
  const [showDepthModal, setShowDepthModal] = useState<boolean>(!savedDepth && course.lines.length >= 3);
  const [mode, setMode] = useState<TrainingMode>('learn');
  const [showModeDock, setShowModeDock] = useState<boolean>(
    () => typeof window === 'undefined' || window.innerWidth >= 768
  );
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showLineDropdown, setShowLineDropdown] = useState(false);

  const activeLines = useMemo(() => {
    const filtered = course.lines.filter((l) => DEPTH_ORDER[l.depth] <= DEPTH_ORDER[depth]);
    return filtered.length > 0 ? filtered : course.lines;
  }, [course.lines, depth]);

  const learnedInCourse = useMemo(
    () => activeLines.filter((l) => progress.learnedLines[lineKey(course.id, l.id)]),
    [activeLines, course.id, progress.learnedLines]
  );

  const duePracticeLines = useMemo(() => {
    const now = Date.now();
    return learnedInCourse
      .map((l) => ({
        line: l,
        card: progress.fsrsCards[lineKey(course.id, l.id)],
      }))
      .sort((a, b) => (a.card?.due ?? 0) - (b.card?.due ?? 0))
      .filter((x) => !x.card || x.card.due <= now);
  }, [learnedInCourse, course.id, progress.fsrsCards]);

  const coursePuzzles = useMemo(() => {
    const explicit = course.lines
      .filter((l) => l.puzzle)
      .map((l) => ({ line: l, puzzle: l.puzzle! }));
    if (explicit.length > 0) return explicit;
    return course.lines.slice(0, 5).map((l) => {
      const targetIdx = Math.min(Math.max(2, Math.floor(l.moves.length / 2)), l.moves.length - 1);
      const isUserEven = course.color === 'w';
      const userPly =
        (targetIdx % 2 === 0) === isUserEven ? targetIdx : Math.max(isUserEven ? 0 : 1, targetIdx - 1);
      return {
        line: l,
        puzzle: {
          deviationIndex: Math.max(0, userPly - 1),
          blunderSan: userPly > 0 ? l.moves[userPly - 1].san : l.moves[0].san,
          punishmentSans: l.moves.slice(userPly, userPly + 3).map((m) => m.san),
          explanation: t(
            `Temukan kelanjutan utama dari variasi "${l.name}" pada posisi krusial ini.`,
            `Find the main continuation of the "${l.name}" variation in this critical position.`
          ),
        },
      };
    });
  }, [course, t]);

  const [lineIndex, setLineIndex] = useState(0);
  const currentLine: OpeningLine = activeLines[lineIndex] ?? activeLines[0];

  const [fen, setFen] = useState(() => new Chess().fen());
  const [ply, setPly] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [boardBadge, setBoardBadge] = useState<BoardBadge | null>(null);
  const [wrongPending, setWrongPending] = useState<{
    prevFen: string;
    prevLastMove: { from: string; to: string } | null;
    from: string;
    to: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'neutral' | 'correct' | 'wrong' | 'complete';
    text: string;
  }>({ type: 'neutral', text: '' });
  const [hintLevel, setHintLevel] = useState(0);
  const [mistakesInLine, setMistakesInLine] = useState(0);
  const [hintsInLine, setHintsInLine] = useState(0);
  const [lineComplete, setLineComplete] = useState(false);

  // Drill & Time Trial state
  const [drillStreak, setDrillStreak] = useState(0);
  const [drillOver, setDrillOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [trialRunning, setTrialRunning] = useState(false);
  const [trialScore, setTrialScore] = useState(0);
  const [trialOver, setTrialOver] = useState(false);

  // Puzzle state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [puzzleStep, setPuzzleStep] = useState(0);

  // Arena state
  const arenaElo = progress.arenaRating[course.id] ?? 950;
  const [arenaMoves, setArenaMoves] = useState<string[]>([]);
  const [arenaThinking, setArenaThinking] = useState(false);
  const [arenaResult, setArenaResult] = useState<{
    evalCp: number;
    delta: number;
    summary: string;
  } | null>(null);
  const [arenaLastOpponentInfo, setArenaLastOpponentInfo] = useState<string | null>(null);

  // Seamless Middlegame Playout from the exact end position of a completed opening line
  const [playoutActive, setPlayoutActive] = useState(false);
  const [playoutCoachOn, setPlayoutCoachOn] = useState(true);
  const [playoutShowArrow, setPlayoutShowArrow] = useState(true);
  const [playoutThinking, setPlayoutThinking] = useState(false);
  const [playoutEvaluating, setPlayoutEvaluating] = useState(false);
  const [playoutElo, setPlayoutElo] = useState<number>(900);
  const [playoutGameOver, setPlayoutGameOver] = useState<string | null>(null);
  const [playoutSuggestion, setPlayoutSuggestion] = useState<SuggestedMoveCoach | null>(null);
  const [playoutHistory, setPlayoutHistory] = useState<
    Array<{ fen: string; lastMove: { from: string; to: string } | null }>
  >([]);
  const [playoutMistakePending, setPlayoutMistakePending] = useState<{
    prevFen: string;
    prevLastMove: { from: string; to: string } | null;
    afterFen: string;
    afterLastMove: { from: string; to: string };
    playedSan: string;
  } | null>(null);
  const hasConnectedTrack = useMemo(() => Boolean(getTrackByCourseId(course.id)), [course.id]);
  const playoutCoachOnRef = useRef(playoutCoachOn);
  playoutCoachOnRef.current = playoutCoachOn;

  const [evalCp, setEvalCp] = useState(0);
  const [evalMate, setEvalMate] = useState<number | undefined>(undefined);

  const opponentTimerRef = useRef<number | null>(null);
  const arenaSessionRef = useRef<number>(1);
  const sessionRestoredCourseRef = useRef<string | null>(null);

  const clearPendingTimer = () => {
    arenaSessionRef.current += 1;
    if (opponentTimerRef.current) {
      window.clearTimeout(opponentTimerRef.current);
      opponentTimerRef.current = null;
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (!settings.showEvalBar || arenaThinking || playoutActive || expandingSf19) return;
    evaluateFenAsync(fen, { depth: 10, multiPv: 1, timeMs: 300 }).then((lines) => {
      if (!cancelled && lines[0]) {
        setEvalCp(lines[0].scoreCp);
        setEvalMate(lines[0].mate);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fen, settings.showEvalBar, arenaThinking, playoutActive, expandingSf19]);

  const handleExpandWithStockfish = async () => {
    if (!onUpdateCourse || expandingSf19) return;
    setExpandingSf19(true);
    setExpandStatus(t('Menyiapkan Stockfish 19...', 'Preparing Stockfish 19...'));
    try {
      const extra = await expandCourseWithStockfish(
        course,
        (msg) => setExpandStatus(msg),
        lang
      );
      if (extra.length > 0) {
        onUpdateCourse({
          ...course,
          lines: [...course.lines, ...extra],
        });
        setShowLineDropdown(true);
      }
    } finally {
      setExpandingSf19(false);
      setExpandStatus('');
    }
  };

  useEffect(() => {
    if (mode !== 'timetrial' || !trialRunning || trialOver) return;
    // accelerating clock: ticks slightly faster as score rises!
    const tickMs = Math.max(450, 1000 - trialScore * 65);
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTrialRunning(false);
          setTrialOver(true);
          onRecordLeaderboard('timetrial', course, trialScore);
          return 0;
        }
        return prev - 1;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [mode, trialRunning, trialOver, trialScore, course, onRecordLeaderboard]);

  const playLineToIndex = useCallback((line: OpeningLine, targetPly: number) => {
    const ch = new Chess();
    let last: { from: string; to: string } | null = null;
    const clamped = Math.min(targetPly, line.moves.length);
    for (let i = 0; i < clamped; i++) {
      const res = ch.move(line.moves[i].san);
      if (res) last = { from: res.from, to: res.to };
    }
    setFen(ch.fen());
    setPly(clamped);
    setLastMove(last);
    return ch;
  }, []);

  const startLine = useCallback(
    (targetLineIdx: number, targetMode: TrainingMode = mode) => {
      clearPendingTimer();
      const line = activeLines[targetLineIdx] ?? activeLines[0];
      setLineIndex(targetLineIdx);
      setMistakesInLine(0);
      setHintsInLine(0);
      setHintLevel(0);
      setBoardBadge(null);
      setWrongPending(null);
      setLineComplete(false);
      setPlayoutActive(false);
      setPlayoutThinking(false);
      setPlayoutEvaluating(false);
      setPlayoutGameOver(null);
      setPlayoutSuggestion(null);
      setPlayoutHistory([]);
      setPlayoutMistakePending(null);

      let startPly = 0;
      if (settings.skipSharedStart && targetMode === 'learn' && targetLineIdx > 0) {
        const prev = activeLines[targetLineIdx - 1];
        if (prev) {
          while (
            startPly < line.moves.length - 2 &&
            startPly < prev.moves.length &&
            line.moves[startPly].san === prev.moves[startPly].san
          ) {
            startPly++;
          }
          const isWhiteTurn = startPly % 2 === 0;
          if ((course.color === 'w' && !isWhiteTurn) || (course.color === 'b' && isWhiteTurn)) {
            startPly = Math.max(0, startPly - 1);
          }
        }
      }

      const ch = playLineToIndex(line, startPly);
      const isOpponentTurn = ch.turn() !== course.color;

      if (isOpponentTurn && startPly < line.moves.length) {
        setFeedback({
          type: 'neutral',
          text:
            targetMode === 'learn'
              ? t(
                  `Selamat datang di ${course.title}! Lawan membuka dengan ${line.moves[startPly].san}...`,
                  `Welcome to ${course.title}! Opponent opens with ${line.moves[startPly].san}...`
                )
              : t('Menunggu langkah pembuka lawan...', 'Waiting for opponent opening move...'),
        });
        opponentTimerRef.current = window.setTimeout(() => {
          const mv = ch.move(line.moves[startPly].san);
          if (mv) {
            playChessSound(mv.captured ? 'capture' : 'move', settings.soundEnabled);
            setFen(ch.fen());
            setPly(startPly + 1);
            setLastMove({ from: mv.from, to: mv.to });
            const nextMove = line.moves[startPly + 1];
            setFeedback({
              type: 'neutral',
              text:
                targetMode === 'learn'
                  ? nextMove?.note ||
                    t(
                      `Giliranmu! Mainkan ${nextMove?.san ?? ''} untuk melanjutkan ${line.name}.`,
                      `Your turn! Play ${nextMove?.san ?? ''} to continue ${line.name}.`
                    )
                  : t('Bagaimana balasan kita di posisi ini?', 'How do we respond in this position?'),
            });
          }
        }, 380);
      } else {
        const expected = line.moves[startPly];
        setFeedback({
          type: 'neutral',
          text:
            targetMode === 'learn'
              ? startPly === 0 && targetLineIdx === 0
                ? t(
                    `Selamat datang di ${course.title}! ${course.description}\n\nLangkah pertama kita: ${expected?.san}. ${expected?.note ?? ''}`,
                    `Welcome to ${course.title}! ${course.description}\n\nOur first move: ${expected?.san}. ${expected?.note ?? ''}`
                  )
                : expected?.note ||
                  t(
                    `Mainkan ${expected?.san ?? ''} untuk memulai variasi "${line.name}".`,
                    `Play ${expected?.san ?? ''} to start the "${line.name}" variation.`
                  )
              : t('Bagaimana cara kita memulai pembukaan ini?', 'How do we start this opening?'),
        });
      }
    },
    [
      activeLines,
      course.color,
      course.description,
      course.title,
      mode,
      playLineToIndex,
      settings.skipSharedStart,
      settings.soundEnabled,
      t,
    ]
  );

  const startPuzzle = useCallback(
    (idx: number) => {
      clearPendingTimer();
      const item = coursePuzzles[idx % coursePuzzles.length];
      if (!item) return;
      setPuzzleIdx(idx % coursePuzzles.length);
      setPuzzleStep(0);
      setHintLevel(0);
      setBoardBadge(null);
      setWrongPending(null);
      setLineComplete(false);
      setPlayoutActive(false);
      setPlayoutThinking(false);
      setPlayoutEvaluating(false);
      setPlayoutGameOver(null);
      setPlayoutSuggestion(null);
      setPlayoutHistory([]);
      setPlayoutMistakePending(null);

      const ch = new Chess();
      let last: { from: string; to: string } | null = null;
      for (let i = 0; i < item.puzzle.deviationIndex; i++) {
        const m = ch.move(item.line.moves[i].san);
        if (m) last = { from: m.from, to: m.to };
      }
      setFen(ch.fen());
      setLastMove(last);
      setFeedback({
        type: 'neutral',
        text: t('Lawan menyimpang dari garis utama...', 'Opponent deviates from the main line...'),
      });

      opponentTimerRef.current = window.setTimeout(() => {
        const blunder = ch.move(item.puzzle.blunderSan);
        if (blunder) {
          playChessSound(blunder.captured ? 'capture' : 'move', settings.soundEnabled);
          setFen(ch.fen());
          setLastMove({ from: blunder.from, to: blunder.to });
          setFeedback({
            type: 'neutral',
            text: t(
              `Lawan baru saja main ${blunder.san}! Temukan hukuman terbaikmu (${item.puzzle.punishmentSans.length} langkah).`,
              `Opponent just played ${blunder.san}! Find the best punishment (${item.puzzle.punishmentSans.length} moves).`
            ),
          });
        }
      }, 420);
    },
    [coursePuzzles, settings.soundEnabled, t]
  );

  const startArenaGame = useCallback(() => {
    clearPendingTimer();
    const ch = new Chess();
    setFen(ch.fen());
    setLastMove(null);
    setArenaMoves([]);
    setArenaResult(null);
    setArenaLastOpponentInfo(null);
    setArenaThinking(false);
    setBoardBadge(null);
    setWrongPending(null);
    setHintLevel(0);

    if (course.color === 'b') {
      const mySession = arenaSessionRef.current;
      setArenaThinking(true);
      setFeedback({
        type: 'neutral',
        text: t(
          `Lawan Arena (${arenaElo} Elo) sedang melangkah...`,
          `Arena Opponent (${arenaElo} Elo) is making a move...`
        ),
      });
      pickHumanArenaMove(ch.fen(), arenaElo).then((picked) => {
        if (arenaSessionRef.current !== mySession) return;
        const san = picked?.san ?? 'e4';
        const res = ch.move(san);
        setArenaThinking(false);
        if (res) {
          playChessSound('move', settings.soundEnabled);
          setFen(ch.fen());
          setLastMove({ from: res.from, to: res.to });
          setArenaMoves([res.san]);
          setArenaLastOpponentInfo(
            picked
              ? t(
                  `Lawan main ${res.san} (${picked.frequencyPct}% di buku ECO)`,
                  `Opponent played ${res.san} (${picked.frequencyPct}% in ECO book)`
                )
              : t(`Lawan main ${res.san}`, `Opponent played ${res.san}`)
          );
          setFeedback({
            type: 'neutral',
            text: t(
              `Arena (${arenaElo} Elo): Mainkan repertoar ${course.title} sampai langkah ke-8!`,
              `Arena (${arenaElo} Elo): Play your ${course.title} repertoire through move 8!`
            ),
          });
        }
      });
    } else {
      setFeedback({
        type: 'neutral',
        text: t(
          `Arena (${arenaElo} Elo): Mainkan pembukaan ${course.title} selama 8 langkah penuh. Evaluasi akhir akan menentukan perubahan rating Arena-mu.`,
          `Arena (${arenaElo} Elo): Play the ${course.title} opening for 8 full moves. The final evaluation determines your Arena rating change.`
        ),
      });
    }
  }, [arenaElo, course.color, course.title, settings.soundEnabled, t]);

  const switchMode = useCallback(
    (nextMode: TrainingMode) => {
      clearPendingTimer();
      setMode(nextMode);
      setDrillOver(false);
      setTrialOver(false);
      setPlayoutActive(false);
      setPlayoutThinking(false);
      setPlayoutEvaluating(false);
      setPlayoutGameOver(null);
      setPlayoutSuggestion(null);
      setPlayoutHistory([]);
      setPlayoutMistakePending(null);

      if (nextMode === 'learn') {
        startLine(lineIndex, 'learn');
      } else if (nextMode === 'practice') {
        const target = duePracticeLines[0]?.line ?? learnedInCourse[0] ?? activeLines[0];
        const idx = Math.max(0, activeLines.findIndex((l) => l.id === target.id));
        startLine(idx, 'practice');
      } else if (nextMode === 'drill') {
        setDrillStreak(0);
        const pool = learnedInCourse.length > 0 ? learnedInCourse : activeLines;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const idx = Math.max(0, activeLines.findIndex((l) => l.id === pick.id));
        startLine(idx, 'drill');
      } else if (nextMode === 'timetrial') {
        setTimeLeft(60);
        setTrialScore(0);
        setTrialRunning(true);
        const pool = learnedInCourse.length > 0 ? learnedInCourse : activeLines;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const idx = Math.max(0, activeLines.findIndex((l) => l.id === pick.id));
        startLine(idx, 'timetrial');
      } else if (nextMode === 'puzzles') {
        startPuzzle(0);
      } else if (nextMode === 'arena') {
        startArenaGame();
      }
    },
    [activeLines, duePracticeLines, learnedInCourse, lineIndex, startArenaGame, startLine, startPuzzle]
  );

  const fireCelebration = () => {
    playChessSound('complete', settings.soundEnabled);
    if (settings.confettiEnabled) {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#8b5cf6', '#10b981', '#60a5fa'],
      });
    }
  };

  const handleLineCompleted = (mistakes: number, hints: number) => {
    setLineComplete(true);
    if (mode === 'learn') {
      onMarkLearned(course.id, currentLine.id);
      fireCelebration();
      setFeedback({
        type: 'complete',
        text: t(
          `Bagus sekali! Variasi "${currentLine.name}" sudah kamu kuasai dan masuk jadwal latihan ulang.`,
          `Great job! You've mastered "${currentLine.name}" and added it to your review schedule.`
        ),
      });
    } else if (mode === 'practice') {
      const rating = gradeLinePerformance(mistakes, hints);
      onRecordPractice(course.id, currentLine.id, rating);
      fireCelebration();
      setFeedback({
        type: 'complete',
        text: t(
          'Latihan ulang tercatat! Jadwal ulang berikutnya otomatis disesuaikan dengan daya ingatmu.',
          'Practice recorded! Your next review schedule has been automatically adjusted.'
        ),
      });
    } else if (mode === 'drill') {
      const nextStreak = drillStreak + 1;
      setDrillStreak(nextStreak);
      playChessSound('complete', settings.soundEnabled);
      setFeedback({
        type: 'complete',
        text: t(
          `Streak Drill #${nextStreak}! Lanjut ke line acak berikutnya...`,
          `Drill Streak #${nextStreak}! Loading next random line...`
        ),
      });
      opponentTimerRef.current = window.setTimeout(() => {
        const pool = learnedInCourse.length > 0 ? learnedInCourse : activeLines;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const idx = Math.max(0, activeLines.findIndex((l) => l.id === pick.id));
        startLine(idx, 'drill');
      }, 850);
    } else if (mode === 'timetrial') {
      const nextScore = trialScore + 1;
      setTrialScore(nextScore);
      if (mistakes === 0) setTimeLeft((t) => t + 5);
      playChessSound('correct', settings.soundEnabled);
      setFeedback({
        type: 'complete',
        text:
          mistakes === 0
            ? t('Sempurna! +1 skor & +5 detik bonus!', 'Flawless! +1 score & +5s bonus!')
            : t('Selesai! +1 skor!', 'Completed! +1 score!'),
      });
      opponentTimerRef.current = window.setTimeout(() => {
        const pool = learnedInCourse.length > 0 ? learnedInCourse : activeLines;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const idx = Math.max(0, activeLines.findIndex((l) => l.id === pick.id));
        startLine(idx, 'timetrial');
      }, 600);
    }
  };

  const requestPlayoutCoachSuggestion = useCallback(
    (targetFen: string, oppReplySan?: string) => {
      const mySession = arenaSessionRef.current;
      setPlayoutSuggestion(null);
      evaluateFenAsync(targetFen, { depth: 11, multiPv: 1, timeMs: 360 }).then((lines) => {
        if (arenaSessionRef.current !== mySession) return;
        const best = lines[0];
        if (!best) return;
        setEvalCp(best.scoreCp);
        setEvalMate(best.mate);
        const explained = explainRecommendedMove(targetFen, best.pv[0], lang);
        if (!explained) return;
        setPlayoutSuggestion({
          ...explained,
          evalCp: best.scoreCp,
        });
        if (playoutCoachOnRef.current) {
          const prefix = oppReplySan
            ? t(`Lawan membalas ${oppReplySan}. `, `Opponent replied ${oppReplySan}. `)
            : '';
          setFeedback({
            type: 'neutral',
            text: `${prefix}${explained.reason}`,
          });
        }
      });
    },
    [lang, t]
  );

  const triggerPlayoutEngineReply = useCallback(
    (targetFen: string, targetElo: number) => {
      const mySession = arenaSessionRef.current;
      setPlayoutThinking(true);
      setPlayoutSuggestion(null);
      setFeedback({
        type: 'neutral',
        text: t(
          `Stockfish 19 (~${targetElo} Elo) sedang berpikir...`,
          `Stockfish 19 (~${targetElo} Elo) is thinking...`
        ),
      });
      evaluateEndgameMoveAtElo(targetFen, targetElo).then((lines) => {
        if (arenaSessionRef.current !== mySession) return;
        const ch = new Chess(targetFen);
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
          const fallback = ch.moves({ verbose: true }).filter((m) => m.captured !== 'k');
          if (fallback[0]) {
            reply = ch.move({
              from: fallback[0].from,
              to: fallback[0].to,
              promotion: fallback[0].promotion,
            });
          }
        }
        setPlayoutThinking(false);
        if (reply) {
          playSoundForMove(ch, reply, settings.soundEnabled);
          const nextFen = ch.fen();
          setFen(nextFen);
          setLastMove({ from: reply.from, to: reply.to });
          setBoardBadge(null);
          if (ch.isCheckmate()) {
            const msg = t(
              'Skakmat! Stockfish memenangkan permainan ini. Kamu bisa klik Mundur untuk mencoba jalur lain.',
              'Checkmate! Stockfish won this playout. You can Step Back to try another line.'
            );
            setPlayoutGameOver(msg);
            setFeedback({ type: 'wrong', text: msg });
          } else if (ch.isStalemate() || ch.isDraw()) {
            const msg = t('Permainan berakhir seri.', 'The playout ended in a draw.');
            setPlayoutGameOver(msg);
            setFeedback({ type: 'neutral', text: msg });
          } else if (playoutCoachOnRef.current) {
            setFeedback({
              type: 'neutral',
              text: t(
                `Lawan membalas ${reply.san}. Coach sedang menyiapkan rencana berikutnya...`,
                `Opponent replied ${reply.san}. Coach is preparing your next plan...`
              ),
            });
            requestPlayoutCoachSuggestion(nextFen, reply.san);
          } else {
            setFeedback({
              type: 'neutral',
              text: t(
                `Stockfish membalas ${reply.san}. Lanjutkan rencana middlegame-mu!`,
                `Stockfish replied ${reply.san}. Continue your middlegame plan!`
              ),
            });
            if (settings.showEvalBar) {
              evaluateFenAsync(nextFen, { depth: 10, multiPv: 1, timeMs: 280 }).then((el) => {
                if (arenaSessionRef.current === mySession && el[0]) {
                  setEvalCp(el[0].scoreCp);
                  setEvalMate(el[0].mate);
                }
              });
            }
          }
        }
      });
    },
    [settings.soundEnabled, settings.showEvalBar, t, requestPlayoutCoachSuggestion]
  );

  const handlePlayoutStepBack = useCallback(() => {
    clearPendingTimer();
    setPlayoutThinking(false);
    setPlayoutEvaluating(false);
    setPlayoutGameOver(null);
    setBoardBadge(null);

    if (playoutMistakePending) {
      const { prevFen, prevLastMove } = playoutMistakePending;
      setPlayoutMistakePending(null);
      setFen(prevFen);
      setLastMove(prevLastMove);
      if (playoutCoachOnRef.current) {
        requestPlayoutCoachSuggestion(prevFen);
      } else {
        setFeedback({
          type: 'neutral',
          text: t('Langkah dibatalkan. Coba langkah lain!', 'Move undone. Try another move!'),
        });
      }
      return;
    }

    if (playoutHistory.length === 0) return;
    const prev = playoutHistory[playoutHistory.length - 1];
    setPlayoutHistory((h) => h.slice(0, -1));
    setFen(prev.fen);
    setLastMove(prev.lastMove);
    if (playoutCoachOnRef.current) {
      setFeedback({
        type: 'neutral',
        text: t('Mundur 1 giliran. Coach menyiapkan saran...', 'Stepped back 1 turn. Coach is analyzing...'),
      });
      requestPlayoutCoachSuggestion(prev.fen);
    } else {
      setFeedback({
        type: 'neutral',
        text: t('Mundur 1 giliran. Silakan pilih langkah lain!', 'Stepped back 1 turn. Choose another move!'),
      });
    }
  }, [playoutMistakePending, playoutHistory, t, requestPlayoutCoachSuggestion]);

  const handleContinueAfterMistake = useCallback(() => {
    if (!playoutMistakePending) return;
    const { prevFen, prevLastMove, afterFen } = playoutMistakePending;
    setPlayoutMistakePending(null);
    setBoardBadge(null);
    setPlayoutHistory((h) => [...h, { fen: prevFen, lastMove: prevLastMove }]);
    triggerPlayoutEngineReply(afterFen, playoutElo);
  }, [playoutMistakePending, playoutElo, triggerPlayoutEngineReply]);

  const startMiddlegamePlayout = useCallback(() => {
    clearPendingTimer();
    const ch = new Chess(fen);
    setPlayoutActive(true);
    setPlayoutGameOver(null);
    setPlayoutMistakePending(null);
    setPlayoutSuggestion(null);
    setPlayoutHistory([]);
    setLineComplete(false);
    setBoardBadge(null);
    setWrongPending(null);
    setHintLevel(0);

    if (ch.isGameOver()) {
      const msg = t('Posisi ini sudah berakhir.', 'This position is already over.');
      setPlayoutGameOver(msg);
      setFeedback({ type: 'neutral', text: msg });
      return;
    }

    if (ch.turn() !== course.color) {
      triggerPlayoutEngineReply(fen, playoutElo);
    } else if (playoutCoachOnRef.current) {
      setFeedback({
        type: 'neutral',
        text: t(
          `Middlegame Dipandu dari ${currentLine.name} — Coach sedang menyiapkan rencana terbaik...`,
          `Guided Middlegame from ${currentLine.name} — Coach is preparing your best plan...`
        ),
      });
      requestPlayoutCoachSuggestion(fen);
    } else {
      setFeedback({
        type: 'neutral',
        text: t(
          `Lanjut Middlegame dari ${currentLine.name}! Mainkan posisimu melawan Stockfish 19 (~${playoutElo} Elo).`,
          `Middlegame Playout from ${currentLine.name}! Play out your position against Stockfish 19 (~${playoutElo} Elo).`
        ),
      });
    }
  }, [
    fen,
    course.color,
    playoutElo,
    currentLine.name,
    t,
    triggerPlayoutEngineReply,
    requestPlayoutCoachSuggestion,
  ]);

  // Restore saved session on mount / M4->M5 navigation (survives accidental Back/Forward & refresh)
  useEffect(() => {
    const key = `openchess_session_course:${course.id}`;
    const saved = loadSessionJson<CourseTrainerSession>(key);
    let restored = false;

    if (saved && saved.fen && saved.mode !== 'timetrial' && saved.mode !== 'drill') {
      try {
        const ch = new Chess(saved.fen);
        const safeLineIdx = Math.max(0, Math.min(saved.lineIndex ?? 0, activeLines.length - 1));
        const hasMeaningfulProgress =
          saved.ply > 0 ||
          safeLineIdx > 0 ||
          saved.playoutActive ||
          saved.lineComplete ||
          saved.mode !== 'learn';

        if (hasMeaningfulProgress) {
          clearPendingTimer();
          setShowDepthModal(false);
          setMode(saved.mode);
          setLineIndex(safeLineIdx);
          setPly(saved.ply);
          setFen(saved.fen);
          setLastMove(saved.lastMove ?? null);
          setLineComplete(Boolean(saved.lineComplete));
          setMistakesInLine(saved.mistakesInLine ?? 0);
          setHintsInLine(saved.hintsInLine ?? 0);
          setPuzzleIdx(saved.puzzleIdx ?? 0);
          setPuzzleStep(saved.puzzleStep ?? 0);
          setArenaMoves(Array.isArray(saved.arenaMoves) ? saved.arenaMoves : []);
          setArenaLastOpponentInfo(saved.arenaLastOpponentInfo ?? null);
          setArenaResult(saved.arenaResult ?? null);
          setPlayoutActive(Boolean(saved.playoutActive));
          setPlayoutCoachOn(saved.playoutCoachOn ?? true);
          playoutCoachOnRef.current = saved.playoutCoachOn ?? true;
          setPlayoutShowArrow(saved.playoutShowArrow ?? true);
          setPlayoutElo(saved.playoutElo ?? 900);
          setPlayoutGameOver(saved.playoutGameOver ?? null);
          setPlayoutHistory(Array.isArray(saved.playoutHistory) ? saved.playoutHistory : []);
          setPlayoutMistakePending(null);
          setBoardBadge(null);
          setWrongPending(null);
          setFeedback(
            saved.feedback ?? {
              type: 'neutral',
              text: t('Sesi latihan dipulihkan.', 'Training session restored.'),
            }
          );

          if (saved.playoutActive && !saved.playoutGameOver && !ch.isGameOver()) {
            if (ch.turn() !== course.color) {
              triggerPlayoutEngineReply(saved.fen, saved.playoutElo ?? 900);
            } else if (saved.playoutCoachOn ?? true) {
              requestPlayoutCoachSuggestion(saved.fen);
            }
          } else if (
            !saved.playoutActive &&
            !saved.lineComplete &&
            (saved.mode === 'learn' || saved.mode === 'practice') &&
            ch.turn() !== course.color
          ) {
            const line = activeLines[safeLineIdx];
            const pendingOpp = line?.moves[saved.ply];
            if (pendingOpp) {
              opponentTimerRef.current = window.setTimeout(() => {
                const mv = ch.move(pendingOpp.san);
                if (mv) {
                  playChessSound(mv.captured ? 'capture' : 'move', settings.soundEnabled);
                  setFen(ch.fen());
                  setPly(saved.ply + 1);
                  setLastMove({ from: mv.from, to: mv.to });
                }
              }, 300);
            }
          }
          restored = true;
        }
      } catch {
        restored = false;
      }
    }

    if (!restored) {
      startLine(0, 'learn');
    }
    sessionRestoredCourseRef.current = course.id;
    return () => clearPendingTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course.id]);

  // Auto-save active session on every stable state update so accidental M4 -> M5 never loses board state
  useEffect(() => {
    if (sessionRestoredCourseRef.current !== course.id) return;
    if (mode === 'timetrial' || mode === 'drill') return;
    if (wrongPending || playoutMistakePending || playoutEvaluating) return;
    const payload: CourseTrainerSession = {
      mode,
      lineIndex,
      ply,
      fen,
      lastMove,
      lineComplete,
      mistakesInLine,
      hintsInLine,
      puzzleIdx,
      puzzleStep,
      arenaMoves,
      arenaLastOpponentInfo,
      arenaResult,
      playoutActive,
      playoutCoachOn,
      playoutShowArrow,
      playoutElo,
      playoutGameOver,
      playoutHistory: playoutHistory.slice(-40),
      feedback,
    };
    saveSessionJson(`openchess_session_course:${course.id}`, payload);
  }, [
    course.id,
    mode,
    lineIndex,
    ply,
    fen,
    lastMove,
    lineComplete,
    mistakesInLine,
    hintsInLine,
    puzzleIdx,
    puzzleStep,
    arenaMoves,
    arenaLastOpponentInfo,
    arenaResult,
    playoutActive,
    playoutCoachOn,
    playoutShowArrow,
    playoutElo,
    playoutGameOver,
    playoutHistory,
    feedback,
  ]);

  const handleUserMove = (from: string, to: string, promotion?: string) => {
    if (playoutActive) {
      if (playoutThinking || playoutEvaluating || playoutMistakePending || playoutGameOver) {
        return false;
      }
      const prevFen = fen;
      const prevLast = lastMove;
      const ch = new Chess(prevFen);
      const legal = ch
        .moves({ square: from as import('chess.js').Square, verbose: true })
        .find((m) => m.to === to && m.captured !== 'k');
      if (!legal) return false;
      const played = ch.move({ from, to, promotion: promotion || legal.promotion });
      if (!played) return false;

      const afterFen = ch.fen();
      const afterLast = { from: played.from, to: played.to };
      playSoundForMove(ch, played, settings.soundEnabled);
      setFen(afterFen);
      setLastMove(afterLast);
      setBoardBadge(null);

      if (ch.isCheckmate()) {
        fireCelebration();
        const msg = t(
          'Skakmat! Kamu berhasil menuntaskan posisi dari opening sampai menang!',
          'Checkmate! You converted this opening all the way to victory!'
        );
        setPlayoutHistory((h) => [...h, { fen: prevFen, lastMove: prevLast }]);
        setPlayoutGameOver(msg);
        setFeedback({ type: 'complete', text: msg });
        return true;
      }
      if (ch.isStalemate() || ch.isDraw()) {
        const msg = t('Permainan berakhir seri.', 'The playout ended in a draw.');
        setPlayoutHistory((h) => [...h, { fen: prevFen, lastMove: prevLast }]);
        setPlayoutGameOver(msg);
        setFeedback({ type: 'neutral', text: msg });
        return true;
      }

      // Guided Coach Mode: validate move quality before letting opponent punish a blunder
      if (playoutCoachOn) {
        const matchedSuggestion =
          playoutSuggestion &&
          playoutSuggestion.from === played.from &&
          playoutSuggestion.to === played.to;

        if (matchedSuggestion) {
          setBoardBadge({ square: played.to, type: 'correct' });
          setPlayoutHistory((h) => [...h, { fen: prevFen, lastMove: prevLast }]);
          triggerPlayoutEngineReply(afterFen, playoutElo);
          return true;
        }

        const mySession = arenaSessionRef.current;
        const playerSign = course.color === 'w' ? 1 : -1;
        const beforeCp = (playoutSuggestion?.evalCp ?? evalCp) * playerSign;
        const bestSanBefore = playoutSuggestion?.san;

        setPlayoutEvaluating(true);
        evaluateFenAsync(afterFen, { depth: 10, multiPv: 1, timeMs: 260 }).then((lines) => {
          if (arenaSessionRef.current !== mySession) return;
          setPlayoutEvaluating(false);
          const afterLine = lines[0];
          if (afterLine) {
            setEvalCp(afterLine.scoreCp);
            setEvalMate(afterLine.mate);
          }
          const afterCp = (afterLine?.scoreCp ?? beforeCp * playerSign) * playerSign;
          const cpDrop = Math.max(0, beforeCp - afterCp);

          if (cpDrop > 95) {
            playChessSound('wrong', settings.soundEnabled);
            setBoardBadge({ square: played.to, type: 'incorrect' });
            const refutationSan = extractSanFromUci(afterFen, afterLine?.pv[0]);
            setPlayoutMistakePending({
              prevFen,
              prevLastMove: prevLast,
              afterFen,
              afterLastMove: afterLast,
              playedSan: played.san,
            });
            setFeedback({
              type: 'wrong',
              text: buildPlayoutMistakeMessage(
                played.san,
                bestSanBefore,
                cpDrop,
                refutationSan,
                lang
              ),
            });
          } else {
            if (cpDrop <= 35) {
              setBoardBadge({ square: played.to, type: 'correct' });
            }
            setPlayoutHistory((h) => [...h, { fen: prevFen, lastMove: prevLast }]);
            triggerPlayoutEngineReply(afterFen, playoutElo);
          }
        });
        return true;
      }

      // Free Play mode: record step-back history & reply immediately
      setPlayoutHistory((h) => [...h, { fen: prevFen, lastMove: prevLast }]);
      triggerPlayoutEngineReply(afterFen, playoutElo);
      return true;
    }

    if (lineComplete || drillOver || trialOver || arenaThinking || arenaResult || wrongPending) {
      return false;
    }

    const ch = new Chess(fen);
    const played = ch.move({ from, to, promotion: promotion || 'q' });
    if (!played) return false;

    if (mode === 'arena') {
      const mySession = arenaSessionRef.current;
      playChessSound(
        ch.inCheck() ? 'check' : played.captured ? 'capture' : 'move',
        settings.soundEnabled
      );
      const nextMoves = [...arenaMoves, played.san];
      setFen(ch.fen());
      setLastMove({ from: played.from, to: played.to });
      setArenaMoves(nextMoves);

      if (nextMoves.length >= 16 || ch.isGameOver()) {
        setArenaThinking(true);
        evaluateFenAsync(ch.fen(), { depth: 12, multiPv: 1, timeMs: 650 }).then((lines) => {
          if (arenaSessionRef.current !== mySession) return;
          const cp = lines[0]?.scoreCp ?? 0;
          const userAdvantage = course.color === 'w' ? cp : -cp;
          let delta = 0;
          let summary = '';
          if (userAdvantage >= 80) {
            delta = 18;
            summary = t(
              'Pembukaan dominan! Kamu keluar dari opening dengan keunggulan jelas.',
              'Dominant opening! You came out of the opening with a clear advantage.'
            );
            fireCelebration();
          } else if (userAdvantage >= -40) {
            delta = 8;
            summary = t(
              'Pembukaan solid dan seimbang memasuki permainan tengah.',
              'Solid, balanced opening heading into the middlegame.'
            );
            playChessSound('correct', settings.soundEnabled);
          } else {
            delta = -12;
            summary = t(
              'Lawan mendapat inisiatif di pembukaan. Coba ulang lagi di Belajar/Latihan.',
              'Opponent gained the initiative in the opening. Try reviewing in Learn/Practice.'
            );
            playChessSound('wrong', settings.soundEnabled);
          }
          onUpdateArenaRating(course.id, Math.max(500, arenaElo + delta));
          setArenaResult({ evalCp: cp, delta, summary });
          setArenaThinking(false);
          setFeedback({ type: delta > 0 ? 'complete' : 'wrong', text: summary });
        });
        return true;
      }

      setArenaThinking(true);
      setFeedback({
        type: 'neutral',
        text: t(
          `Lawan Arena (${arenaElo} Elo) sedang berpikir...`,
          `Arena Opponent (${arenaElo} Elo) is thinking...`
        ),
      });

      const arenaReplyStart = performance.now();
      pickHumanArenaMove(ch.fen(), arenaElo).then(async (picked) => {
        if (arenaSessionRef.current !== mySession) return;
        let replyMove = null;
        if (picked) {
          try {
            replyMove = ch.move(picked.san);
          } catch {
            replyMove = null;
          }
        }
        if (!replyMove) {
          const engLines = await evaluateEndgameMoveAtElo(ch.fen(), arenaElo);
          if (arenaSessionRef.current !== mySession) return;
          const uci = engLines[0]?.pv[0];
          if (uci && uci.length >= 4) {
            try {
              replyMove = ch.move({
                from: uci.slice(0, 2),
                to: uci.slice(2, 4),
                promotion: uci[4] || undefined,
              });
            } catch {
              replyMove = null;
            }
          }
        }
        const waitMs = Math.round(450 + Math.random() * 320 - (performance.now() - arenaReplyStart));
        if (waitMs > 20) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, waitMs));
        }
        if (arenaSessionRef.current !== mySession) return;
        setArenaThinking(false);
        if (replyMove) {
          playChessSound(
            ch.inCheck() ? 'check' : replyMove.captured ? 'capture' : 'move',
            settings.soundEnabled
          );
          const updatedMoves = [...nextMoves, replyMove.san];
          setFen(ch.fen());
          setLastMove({ from: replyMove.from, to: replyMove.to });
          setArenaMoves(updatedMoves);
          setArenaLastOpponentInfo(
            picked
              ? t(
                  `Lawan main ${replyMove.san} (${picked.frequencyPct}% di buku ECO)`,
                  `Opponent played ${replyMove.san} (${picked.frequencyPct}% in ECO book)`
                )
              : t(`Lawan main ${replyMove.san} (Engine)`, `Opponent played ${replyMove.san} (Engine)`)
          );
          setFeedback({
            type: 'neutral',
            text: t(
              `Langkah ${Math.ceil(updatedMoves.length / 2)}/8: Giliranmu merespons ${replyMove.san}.`,
              `Move ${Math.ceil(updatedMoves.length / 2)}/8: Your turn to respond to ${replyMove.san}.`
            ),
          });
        }
      });
      return true;
    }

    if (mode === 'puzzles') {
      const currentPuzzle = coursePuzzles[puzzleIdx];
      if (!currentPuzzle) return false;
      const expectedSan = currentPuzzle.puzzle.punishmentSans[puzzleStep];
      if (played.san === expectedSan) {
        playChessSound('correct', settings.soundEnabled);
        setFen(ch.fen());
        setLastMove({ from: played.from, to: played.to });
        setBoardBadge({ square: played.to, type: 'correct' });
        setWrongPending(null);
        setHintLevel(0);

        const nextStep = puzzleStep + 1;
        if (nextStep >= currentPuzzle.puzzle.punishmentSans.length) {
          setLineComplete(true);
          fireCelebration();
          setFeedback({
            type: 'complete',
            text: `${t('Tepat sekali!', 'Spot on!')} ${currentPuzzle.puzzle.explanation}`,
          });
        } else {
          setPuzzleStep(nextStep);
          opponentTimerRef.current = window.setTimeout(() => {
            const oppMove = ch.move(currentPuzzle.puzzle.punishmentSans[nextStep]);
            if (oppMove) {
              playChessSound(oppMove.captured ? 'capture' : 'move', settings.soundEnabled);
              setBoardBadge(null);
              setFen(ch.fen());
              setLastMove({ from: oppMove.from, to: oppMove.to });
              const afterOpp = nextStep + 1;
              if (afterOpp >= currentPuzzle.puzzle.punishmentSans.length) {
                setLineComplete(true);
                fireCelebration();
                setFeedback({
                  type: 'complete',
                  text: `${t('Sempurna!', 'Perfect!')} ${currentPuzzle.puzzle.explanation}`,
                });
              } else {
                setPuzzleStep(afterOpp);
                setFeedback({
                  type: 'correct',
                  text: t(
                    `Bagus! Lanjutkan hukumanmu setelah ${oppMove.san}.`,
                    `Nice! Continue your punishment after ${oppMove.san}.`
                  ),
                });
              }
            }
          }, 460);
        }
        return true;
      } else {
        // UX: piece moves and stays on square with red X badge until Undo / Coba lagi
        playChessSound('wrong', settings.soundEnabled);
        setWrongPending({ prevFen: fen, prevLastMove: lastMove, from: played.from, to: played.to });
        setFen(ch.fen());
        setLastMove({ from: played.from, to: played.to });
        setBoardBadge({ square: played.to, type: 'incorrect' });
        setFeedback({
          type: 'wrong',
          text: t(
            `${played.san} belum menghukum blunder lawan secara maksimal. Coba lagi!`,
            `${played.san} doesn't punish the blunder maximally. Try again!`
          ),
        });
        return true;
      }
    }

    // Learn / Practice / Drill / TimeTrial
    const expected = currentLine.moves[ply];
    if (!expected) return false;

    if (played.san === expected.san) {
      playChessSound(
        ch.inCheck() ? 'check' : played.captured ? 'capture' : 'move',
        settings.soundEnabled
      );
      setFen(ch.fen());
      setLastMove({ from: played.from, to: played.to });
      setBoardBadge({ square: played.to, type: 'correct' });
      setWrongPending(null);
      setHintLevel(0);

      const nextPly = ply + 1;
      setPly(nextPly);

      if (nextPly >= currentLine.moves.length) {
        handleLineCompleted(mistakesInLine, hintsInLine);
        return true;
      }

      const oppExpected = currentLine.moves[nextPly];
      setFeedback({
        type: 'correct',
        text:
          mode === 'learn' && expected.note
            ? expected.note
            : t('Tepat! Giliran lawan...', "Correct! Opponent's turn..."),
      });

      opponentTimerRef.current = window.setTimeout(() => {
        const oppPlayed = ch.move(oppExpected.san);
        if (!oppPlayed) return;
        playChessSound(
          ch.inCheck() ? 'check' : oppPlayed.captured ? 'capture' : 'move',
          settings.soundEnabled
        );
        setBoardBadge(null);
        setFen(ch.fen());
        setLastMove({ from: oppPlayed.from, to: oppPlayed.to });
        const afterOppPly = nextPly + 1;
        setPly(afterOppPly);

        if (afterOppPly >= currentLine.moves.length) {
          handleLineCompleted(mistakesInLine, hintsInLine);
          return;
        }

        const nextUserExpected = currentLine.moves[afterOppPly];
        const combinedLearnNote = [
          oppExpected.note,
          nextUserExpected?.note
            ? `${nextUserExpected.note}\n\n${t('Mainkan', 'Play')} ${nextUserExpected.san}.`
            : nextUserExpected
            ? `${t('Mainkan', 'Play')} ${nextUserExpected.san}.`
            : undefined,
        ]
          .filter(Boolean)
          .join('\n\n');
        setFeedback({
          type: 'neutral',
          text:
            mode === 'learn'
              ? combinedLearnNote ||
                t(
                  `Lawan membalas ${oppPlayed.san}. Mainkan ${nextUserExpected?.san}.`,
                  `Opponent replied ${oppPlayed.san}. Play ${nextUserExpected?.san}.`
                )
              : t(
                  `Lawan membalas ${oppPlayed.san}. Apa langkah kita berikutnya?`,
                  `Opponent replied ${oppPlayed.san}. What is our next move?`
                ),
        });
      }, mode === 'timetrial' ? 250 : 460);

      return true;
    } else {
      // UX: wrong move glides and stays on square with red X badge until Undo / Coba lagi
      playChessSound('wrong', settings.soundEnabled);
      setMistakesInLine((m) => m + 1);

      if (mode === 'drill') {
        setFen(ch.fen());
        setLastMove({ from: played.from, to: played.to });
        setBoardBadge({ square: played.to, type: 'incorrect' });
        setDrillOver(true);
        onRecordLeaderboard('drill', course, drillStreak);
        setFeedback({
          type: 'wrong',
          text: t(
            `Drill selesai! Kamu main ${played.san}, seharusnya ${expected.san}. Total streak: ${drillStreak} line.`,
            `Drill over! You played ${played.san}, expected ${expected.san}. Total streak: ${drillStreak} lines.`
          ),
        });
        return true;
      }

      setWrongPending({ prevFen: fen, prevLastMove: lastMove, from: played.from, to: played.to });
      setFen(ch.fen());
      setLastMove({ from: played.from, to: played.to });
      setBoardBadge({ square: played.to, type: 'incorrect' });
      setFeedback({
        type: 'wrong',
        text:
          mode === 'learn'
            ? t(
                `Langkah ${played.san} legal, tapi course ini merekomendasikan ${expected.san}.`,
                `${played.san} is legal, but this course recommends ${expected.san}.`
              )
            : t(
                `Bukan ${played.san}. Coba ingat langkah repertoarmu.`,
                `Not ${played.san}. Try to recall your repertoire move.`
              ),
      });
      return true;
    }
  };

  const handleUndoWrong = useCallback(() => {
    if (!wrongPending) return;
    const restoreLast = wrongPending.prevLastMove;
    // Slide piece back smoothly from wrong destination to original square, then restore real lastMove highlight
    setLastMove({ from: wrongPending.to, to: wrongPending.from });
    setFen(wrongPending.prevFen);
    setBoardBadge(null);
    setWrongPending(null);
    window.setTimeout(() => {
      setLastMove(restoreLast);
    }, 195);
    setFeedback({
      type: 'neutral',
      text:
        mode === 'learn' && currentLine.moves[ply]?.note
          ? `${currentLine.moves[ply].note}\n\n${t('Mainkan', 'Play')} ${currentLine.moves[ply].san}.`
          : mode === 'learn' && currentLine.moves[ply]
          ? `${t('Mainkan', 'Play')} ${currentLine.moves[ply].san}.`
          : t('Silakan coba langkah lainnya.', 'Please try another move.'),
    });
  }, [wrongPending, mode, currentLine, ply, t]);

  const expectedMoveSquares = useMemo(() => {
    if (playoutActive || lineComplete || arenaThinking || mode === 'arena' || wrongPending) return null;
    try {
      const ch = new Chess(fen);
      if (ch.turn() !== course.color) return null;
      const san =
        mode === 'puzzles'
          ? coursePuzzles[puzzleIdx]?.puzzle.punishmentSans[puzzleStep]
          : currentLine.moves[ply]?.san;
      if (!san) return null;
      const m = ch.move(san);
      if (!m) return null;
      return { from: m.from, to: m.to, san: m.san, promotion: m.promotion };
    } catch {
      return null;
    }
  }, [fen, course.color, mode, playoutActive, lineComplete, arenaThinking, wrongPending, coursePuzzles, puzzleIdx, puzzleStep, currentLine, ply]);

  const { activeArrows, activeHintSquare, activeHighlights } = useMemo(() => {
    const arrows: BoardArrow[] = [];
    const seenArrows = new Set<string>();
    const pushArrow = (a: BoardArrow) => {
      const k = `${a.from}-${a.to}`;
      if (!seenArrows.has(k)) {
        seenArrows.add(k);
        arrows.push(a);
      }
    };
    const highlights: string[] = [];
    let hintSq: string | null = null;

    if (hintLevel >= 1 && expectedMoveSquares) {
      hintSq = expectedMoveSquares.from;
      pushArrow({ from: expectedMoveSquares.from, to: expectedMoveSquares.to, color: '#fa0' });
    }
    if (mode === 'learn' && !playoutActive && !lineComplete && !wrongPending) {
      const ann = currentLine.moves[ply];
      if (settings.arrowsMode !== 'off' && expectedMoveSquares && hintLevel === 0) {
        pushArrow({ from: expectedMoveSquares.from, to: expectedMoveSquares.to, color: '#fa0' });
      }
      if (settings.arrowsMode !== 'off' && ann?.arrows && hintLevel === 0) {
        for (const a of ann.arrows) {
          pushArrow({ ...a, color: a.color || '#fa0' });
        }
      }
      if (ann?.highlightSquares) {
        highlights.push(...ann.highlightSquares);
      }
    }
    if (
      playoutActive &&
      playoutCoachOn &&
      playoutShowArrow &&
      settings.arrowsMode !== 'off' &&
      !playoutThinking &&
      !playoutEvaluating &&
      !playoutMistakePending &&
      !playoutGameOver &&
      playoutSuggestion
    ) {
      pushArrow({ from: playoutSuggestion.from, to: playoutSuggestion.to, color: '#7c3aed' });
    }
    if (hoverSquareFromNote) {
      highlights.push(hoverSquareFromNote);
    }
    return { activeArrows: arrows, activeHintSquare: hintSq, activeHighlights: highlights };
  }, [
    hintLevel,
    expectedMoveSquares,
    mode,
    playoutActive,
    playoutCoachOn,
    playoutShowArrow,
    playoutThinking,
    playoutEvaluating,
    playoutMistakePending,
    playoutGameOver,
    playoutSuggestion,
    lineComplete,
    wrongPending,
    currentLine,
    ply,
    settings.arrowsMode,
    hoverSquareFromNote,
  ]);

  const handleHintOrSolve = () => {
    if (!expectedMoveSquares) return;
    if (hintLevel === 0) {
      // 1st click: teal highlight + amber arrow + button turns into "Selesaikan" (Solve)
      setHintsInLine((h) => h + 1);
      setHintLevel(1);
      setFeedback({
        type: 'neutral',
        text: t(
          `Petunjuk: mainkan bidak dari ${expectedMoveSquares.from.toUpperCase()} (${expectedMoveSquares.san}).`,
          `Hint: move the piece on ${expectedMoveSquares.from.toUpperCase()} (${expectedMoveSquares.san}).`
        ),
      });
    } else {
      // 2nd click ("Selesaikan"): auto-slide the correct move cleanly!
      setHintsInLine((h) => h + 1);
      handleUserMove(expectedMoveSquares.from, expectedMoveSquares.to, expectedMoveSquares.promotion);
    }
  };

  const handlePrevMove = () => {
    if (playoutActive) {
      handlePlayoutStepBack();
      return;
    }
    if (wrongPending) {
      handleUndoWrong();
      return;
    }
    if (mode === 'arena' || mode === 'puzzles') return;
    clearPendingTimer();
    const target = Math.max(0, ply - 2);
    playLineToIndex(currentLine, target);
    setLineComplete(false);
    setBoardBadge(null);
  };

  const handleNextMove = () => {
    if (playoutActive && playoutCoachOn && playoutSuggestion && !playoutMistakePending) {
      handleUserMove(playoutSuggestion.from, playoutSuggestion.to, playoutSuggestion.promotion);
      return;
    }
    if (mode === 'learn' && expectedMoveSquares) {
      handleUserMove(expectedMoveSquares.from, expectedMoveSquares.to, expectedMoveSquares.promotion);
    }
  };

  // Keyboard shortcuts in Trainer: H = Petunjuk/Selesaikan, R = Ulangi, Left/Right = Navigasi, Backspace/Z = Undo salah
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || showSettingsModal || showDepthModal) return;

      if (playoutActive && (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        handlePlayoutStepBack();
        return;
      }
      if (wrongPending && (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        handleUndoWrong();
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        if (playoutActive) {
          e.preventDefault();
          setPlayoutCoachOn(true);
          setPlayoutShowArrow(true);
          if (!playoutSuggestion && !playoutThinking) {
            requestPlayoutCoachSuggestion(fen);
          }
          return;
        }
        if (!wrongPending && expectedMoveSquares) {
          e.preventDefault();
          handleHintOrSolve();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (mode === 'arena') startArenaGame();
        else if (mode === 'puzzles') startPuzzle(puzzleIdx);
        else startLine(lineIndex, mode);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevMove();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextMove();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    wrongPending,
    expectedMoveSquares,
    showSettingsModal,
    showDepthModal,
    mode,
    lineIndex,
    puzzleIdx,
    ply,
    hintLevel,
    playoutActive,
    playoutMistakePending,
    playoutHistory.length,
    playoutSuggestion,
    playoutThinking,
    fen,
  ]);

  const lineProgressPct =
    mode === 'arena'
      ? Math.min(100, Math.round((arenaMoves.length / 16) * 100))
      : mode === 'puzzles'
      ? Math.min(
          100,
          Math.round(
            (puzzleStep / Math.max(1, coursePuzzles[puzzleIdx]?.puzzle.punishmentSans.length ?? 1)) *
              100
          )
        )
      : Math.min(100, Math.round((ply / Math.max(1, currentLine.moves.length)) * 100));

  const boardMaxWidthClass =
    settings.boardSize === 'sm'
      ? 'max-w-[500px]'
      : settings.boardSize === 'md'
      ? 'max-w-[580px]'
      : settings.boardSize === 'lg'
      ? 'max-w-[660px]'
      : 'max-w-[720px]';

  const coachTextSizeClass =
    settings.coachTextSize === 'sm'
      ? 'text-[14px]'
      : settings.coachTextSize === 'md'
      ? 'text-[15.5px]'
      : 'text-[17.5px]';

  const learnedCount = learnedInCourse.length;

  const secondaryModes: Array<{
    id: TrainingMode;
    label: string;
    fullTitle: string;
    dotColor: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    subtext?: string;
  }> = [
    {
      id: 'practice',
      label: t('Latihan', 'Practice'),
      fullTitle: t('Latihan', 'Practice'),
      dotColor: 'bg-amber-400',
      icon: Target,
      iconColor: 'text-rose-400',
      subtext: `${duePracticeLines.length}/${activeLines.length}`,
    },
    {
      id: 'drill',
      label: 'Drill',
      fullTitle: 'Drill',
      dotColor: 'bg-rose-400',
      icon: Flame,
      iconColor: 'text-orange-400',
    },
    {
      id: 'timetrial',
      label: t('Waktu', 'Time'),
      fullTitle: 'Time Trial',
      dotColor: 'bg-sky-400',
      icon: Hourglass,
      iconColor: 'text-sky-400',
    },
    {
      id: 'puzzles',
      label: t('Puzzle', 'Puzzles'),
      fullTitle: t('Puzzle', 'Puzzles'),
      dotColor: 'bg-emerald-400',
      icon: Puzzle,
      iconColor: 'text-emerald-400',
    },
    {
      id: 'arena',
      label: 'Arena',
      fullTitle: 'Arena',
      dotColor: 'bg-teal-400',
      icon: Swords,
      iconColor: 'text-teal-300',
      subtext: `${arenaElo}`,
    },
  ];

  // Render coach text with interactive hoverable/clickable chess squares & SAN moves (e.g. f7, Bc4, Ng5, d4)
  const renderInteractiveCoachText = (text: string) => {
    const tokenRegex = /\b([KQRBN]?[a-h]?x?[a-h][1-8][+#]?)\b/g;
    const parts = text.split(tokenRegex);
    return parts.map((part, idx) => {
      const sqMatch = part.match(/([a-h][1-8])[+#]?$/);
      if (idx % 2 === 1 && sqMatch) {
        const sq = sqMatch[1];
        return (
          <button
            key={`${idx}-${part}`}
            type="button"
            onMouseEnter={() => setHoverSquareFromNote(sq)}
            onMouseLeave={() => setHoverSquareFromNote(null)}
            onClick={() => setHoverSquareFromNote((cur) => (cur === sq ? null : sq))}
            className="inline font-bold text-violet-700 hover:bg-violet-100 rounded px-0.5 transition cursor-pointer"
            title={t(`Sorot petak ${sq.toUpperCase()} di papan`, `Highlight square ${sq.toUpperCase()} on board`)}
          >
            {part}
          </button>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="w-full pb-8">
      {/* full-width thin rounded progress track below navbar */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-1 pb-3">
        <div className="h-2.5 w-full rounded-full bg-zinc-900 overflow-hidden">
          <div
            className="h-full rounded-full bg-violet-500 transition-all duration-300"
            style={{ width: `${lineProgressPct}%` }}
          />
        </div>
      </div>

      {/* Centered Split-Screen Trainer (Responsive Phone -> Tablet -> Desktop) */}
      <div className="max-w-[1200px] mx-auto px-2.5 sm:px-6 flex flex-col md:flex-row items-center md:items-stretch justify-center gap-3.5 md:gap-4 lg:gap-5">
        {/* Left: Eval Bar + Chessboard + Captured Pieces Strips */}
        <div className={`w-full md:flex-1 min-w-0 ${boardMaxWidthClass} flex flex-col gap-1.5`}>
          <CapturedBar
            fen={fen}
            side={course.color === 'w' ? 'b' : 'w'}
            label={
              playoutActive
                ? `Stockfish 19 (~${playoutElo} Elo)`
                : mode === 'arena'
                ? t(`Lawan Arena (~${arenaElo} Elo)`, `Arena Opponent (~${arenaElo} Elo)`)
                : `${t('Lawan', 'Opponent')} (${translateColor(course.color === 'w' ? 'b' : 'w', lang)})`
            }
            pieceStyle={settings.pieceStyle}
          />
          <ChessBoard
            fen={fen}
            orientation={course.color}
            interactive={
              playoutActive
                ? !playoutThinking && !playoutEvaluating && !playoutMistakePending && !playoutGameOver
                : !lineComplete && !drillOver && !trialOver && !arenaThinking && !arenaResult && !wrongPending
            }
            allowedColor={course.color}
            theme={settings.boardTheme}
            pieceStyle={settings.pieceStyle}
            showCoordinates={settings.showCoordinates}
            lastMove={lastMove}
            arrows={activeArrows}
            hintSquare={activeHintSquare}
            highlightSquares={activeHighlights}
            badge={boardBadge}
            showEvalBar={settings.showEvalBar}
            evalCp={evalCp}
            evalMate={evalMate}
            onMove={handleUserMove}
          />
          <CapturedBar
            fen={fen}
            side={course.color}
            label={`${t('Kamu', 'You')} (${translateColor(course.color, lang)})`}
            pieceStyle={settings.pieceStyle}
            rightSlot={
              <span className="text-[11px] text-zinc-500 font-mono hidden sm:inline">
                {t('H: Petunjuk · R: Ulang · ←/→: Langkah', 'H: Hint · R: Reset · ←/→: Step')}
              </span>
            }
          />
        </div>

        {/* Right: Dark Panel (zinc-900/50 + white speech bubble + violet Learn + 5 tiles + bottom toolbar) */}
        <div className="w-full md:w-[320px] lg:w-[360px] xl:w-[400px] shrink-0 rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-3 sm:p-4 flex flex-col justify-between gap-3 sm:gap-3.5 md:max-h-[680px]">
          {/* Panel Header: Book icon + Mode + Course Title + #1 Dropdown */}
          <div className="flex items-center justify-between gap-2 relative">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setShowModeDock((v) => !v)}
                className="flex items-center gap-1.5 font-nunito font-bold text-[15px] text-white hover:text-violet-300 transition shrink-0"
              >
                <BookOpen className="w-4 h-4 text-sky-300" />
                {modeLabel[mode]}
              </button>
              <button
                type="button"
                onClick={onBack}
                title={t('Kembali ke katalog', 'Back to catalog')}
                className="text-[15px] font-medium text-zinc-400 hover:text-zinc-200 truncate transition"
              >
                {course.title}
              </button>
            </div>

            {/* Line selector #1 ⌄ (or live Time / Drill badge) */}
            {mode === 'timetrial' ? (
              <span className="font-mono text-xs font-bold text-amber-300 bg-zinc-800 px-2 py-1 rounded-lg flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {timeLeft}s
              </span>
            ) : mode === 'drill' ? (
              <span className="font-mono text-xs font-bold text-amber-300 bg-zinc-800 px-2 py-1 rounded-lg">
                Streak {drillStreak}
              </span>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowLineDropdown((v) => !v)}
                  title={t('Pilih Variasi', 'Select Variation')}
                  className="text-sm font-semibold text-zinc-400 hover:text-white flex items-center gap-1 px-1.5 py-0.5 rounded-md transition"
                >
                  #{lineIndex + 1}
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {showLineDropdown && (
                  <div className="absolute right-0 mt-1.5 w-[min(18rem,calc(100vw-2rem))] max-h-72 overflow-y-auto bg-[#18181b] border border-zinc-800 rounded-xl shadow-2xl p-1.5 z-30 space-y-1">
                    <p className="px-2 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      {t('Pilih Variasi', 'Select Variation')}
                    </p>
                    {onUpdateCourse && (
                      <button
                        type="button"
                        disabled={expandingSf19}
                        onClick={handleExpandWithStockfish}
                        className="w-full px-2.5 py-2 rounded-lg text-xs font-nunito font-bold bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 flex items-center justify-center gap-1.5 transition disabled:opacity-60"
                      >
                        <Wand2 className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                        <span className="truncate">
                          {expandingSf19
                            ? expandStatus || t('Memperluas...', 'Expanding...')
                            : t('Perluas Variasi (Stockfish 19)', 'Expand Variations (Stockfish 19)')}
                        </span>
                      </button>
                    )}
                    {activeLines.map((l, idx) => {
                      const done = Boolean(progress.learnedLines[lineKey(course.id, l.id)]);
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            setMode('learn');
                            startLine(idx, 'learn');
                            setShowLineDropdown(false);
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition ${
                            idx === lineIndex
                              ? 'bg-violet-600/25 text-white font-bold'
                              : 'text-zinc-300 hover:bg-zinc-800'
                          }`}
                        >
                          <span className="truncate">
                            #{idx + 1} {l.name}
                          </span>
                          {done && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Stockfish 19 Expansion bar when viewing a short/1-line ECO opening */}
          {onUpdateCourse && course.lines.length < 6 && (
            <button
              type="button"
              disabled={expandingSf19}
              onClick={handleExpandWithStockfish}
              className="w-full h-9 px-3 rounded-lg bg-[#18181c] hover:bg-[#202026] border border-zinc-800 text-xs font-nunito font-bold text-zinc-200 flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              <Wand2 className="w-3.5 h-3.5 text-violet-400 shrink-0" />
              <span className="truncate">
                {expandingSf19
                  ? expandStatus || t('Stockfish 19 sedang menyusun variasi...', 'Stockfish 19 is building variations...')
                  : t(
                      `Baru ${course.lines.length} variasi · Perluas Otomatis (Stockfish 19)`,
                      `Only ${course.lines.length} variations · Auto-Expand (Stockfish 19)`
                    )}
              </span>
            </button>
          )}

          {/* Middle Section: Crowned Pawn Avatar + Crisp White Speech Bubble */}
          <div className="flex items-start gap-2.5 flex-1 min-h-0">
            <OpenChessLogo className="w-7 h-7 shrink-0 mt-1" />

            <div className="relative flex-1 max-h-full flex flex-col">
              {/* Left speech bubble pointer tail */}
              <span
                className={`absolute -left-1.5 top-3.5 w-3 h-3 rotate-45 ${
                  feedback.type === 'complete' ? 'bg-emerald-50' : 'bg-white'
                }`}
                aria-hidden="true"
              />

              <div
                className={`relative z-10 rounded-xl px-4 py-3.5 overflow-y-auto max-h-[360px] leading-relaxed shadow-sm ${
                  feedback.type === 'complete'
                    ? 'bg-emerald-50 text-emerald-950'
                    : 'bg-white text-zinc-900'
                }`}
              >
                {feedback.type === 'complete' && (
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white font-nunito font-black text-[11px] uppercase tracking-wider">
                      {mode === 'learn' ? t('DIPELAJARI! +1', 'LEARNED! +1') : t('SELESAI!', 'COMPLETED!')}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-emerald-700 tabular-nums">
                      {learnedCount}/{activeLines.length} {t('line', 'lines')}
                    </span>
                  </div>
                )}

                <p className={`${coachTextSizeClass} whitespace-pre-line font-medium`}>
                  {renderInteractiveCoachText(
                    feedback.text || t('Gerakkan bidak di papan untuk memulai.', 'Move a piece on the board to begin.')
                  )}
                </p>

                {/* "Try again" button inside white bubble on wrong move */}
                {wrongPending && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={handleUndoWrong}
                      className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs inline-flex items-center gap-1.5 transition"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      {t('Coba lagi', 'Try again')}
                    </button>
                  </div>
                )}

                {mode === 'arena' && arenaLastOpponentInfo && (
                  <p className="mt-2 text-xs font-mono text-zinc-600">{arenaLastOpponentInfo}</p>
                )}

                {/* Arena finished summary */}
                {mode === 'arena' && arenaResult && (
                  <div className="mt-3 pt-3 border-t border-zinc-200 space-y-2 text-xs">
                    <div className="flex justify-between font-mono font-bold">
                      <span>{t('Evaluasi Akhir:', 'Final Evaluation:')}</span>
                      <span>{formatEvalScore(arenaResult.evalCp)}</span>
                    </div>
                    <div className="flex justify-between font-mono font-bold">
                      <span>Arena Elo:</span>
                      <span className={arenaResult.delta >= 0 ? 'text-emerald-700' : 'text-red-700'}>
                        {arenaResult.delta >= 0 ? `+${arenaResult.delta}` : arenaResult.delta} ({arenaElo})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={startArenaGame}
                      className="w-full py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs"
                    >
                      {t('Main Arena Lagi', 'Play Arena Again')}
                    </button>
                  </div>
                )}

                {/* Active Middlegame Playout controls inside coach bubble */}
                {playoutActive && (
                  <div className="mt-3 pt-3 border-t border-zinc-200 space-y-2.5">
                    {/* Blunder / Mistake quick Step Back or Continue buttons */}
                    {playoutMistakePending && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handlePlayoutStepBack}
                          className="flex-1 py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs inline-flex items-center justify-center gap-1.5 transition"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          {t('Mundur & Coba Lagi', 'Step Back & Retry')}
                        </button>
                        <button
                          type="button"
                          onClick={handleContinueAfterMistake}
                          className="py-2 px-3 rounded-lg bg-zinc-200 hover:bg-zinc-300 text-zinc-900 font-nunito font-bold text-xs transition shrink-0"
                        >
                          {t('Tetap Lanjut →', 'Keep Playing →')}
                        </button>
                      </div>
                    )}

                    {/* Guided Coach vs Free Arena Toggle + Arrow Toggle */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex rounded-lg bg-zinc-200/80 p-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPlayoutCoachOn(true);
                            playoutCoachOnRef.current = true;
                            if (!playoutThinking && !playoutMistakePending && !playoutGameOver) {
                              requestPlayoutCoachSuggestion(fen);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-md font-nunito font-bold text-[11px] transition ${
                            playoutCoachOn
                              ? 'bg-violet-600 text-white shadow-sm'
                              : 'text-zinc-700 hover:text-zinc-950'
                          }`}
                        >
                          {t('Dipandu', 'Guided')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPlayoutCoachOn(false);
                            playoutCoachOnRef.current = false;
                            setPlayoutMistakePending(null);
                            setBoardBadge(null);
                          }}
                          className={`px-2.5 py-1 rounded-md font-nunito font-bold text-[11px] transition ${
                            !playoutCoachOn
                              ? 'bg-zinc-900 text-white shadow-sm'
                              : 'text-zinc-700 hover:text-zinc-950'
                          }`}
                        >
                          {t('Bebas', 'Free Play')}
                        </button>
                      </div>

                      {playoutCoachOn && (
                        <button
                          type="button"
                          onClick={() => setPlayoutShowArrow((v) => !v)}
                          className="px-2 py-1 rounded-md bg-zinc-200/80 hover:bg-zinc-300 text-zinc-800 font-nunito font-bold text-[11px] transition"
                        >
                          {playoutShowArrow
                            ? t('Sembunyikan Panah', 'Hide Arrow')
                            : t('Tampilkan Panah', 'Show Arrow')}
                        </button>
                      )}
                    </div>

                    {/* Opponent Elo Selector */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                        {t('Level Lawan', 'Opponent Elo')}
                      </span>
                      <div className="flex items-center gap-1">
                        {[600, 900, 1200, 1600, 2000].map((elo) => (
                          <button
                            key={elo}
                            type="button"
                            onClick={() => setPlayoutElo(elo)}
                            className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold transition ${
                              playoutElo === elo
                                ? 'bg-zinc-900 text-white'
                                : 'bg-zinc-200/80 text-zinc-700 hover:bg-zinc-300'
                            }`}
                          >
                            {elo}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Step Back / Next Line / Reset Line */}
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={handlePlayoutStepBack}
                        disabled={playoutHistory.length === 0 && !playoutMistakePending}
                        className="py-2 px-2.5 rounded-lg bg-zinc-200 hover:bg-zinc-300 disabled:opacity-40 text-zinc-900 font-nunito font-bold text-xs inline-flex items-center gap-1 transition shrink-0"
                        title={t('Mundur 1 langkah (←)', 'Step back 1 turn (←)')}
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        {t('Mundur', 'Back')}
                      </button>
                      <button
                        type="button"
                        onClick={() => startLine((lineIndex + 1) % activeLines.length, mode)}
                        className="flex-1 py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-nunito font-bold text-xs transition"
                      >
                        {t('Line Berikutnya →', 'Next Line →')}
                      </button>
                      <button
                        type="button"
                        onClick={() => startLine(lineIndex, mode)}
                        className="py-2 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs transition shrink-0"
                      >
                        {t('Ulangi', 'Reset')}
                      </button>
                    </div>
                  </div>
                )}

                {/* Next Line / Play Middlegame / Next Puzzle buttons inside bubble when completed */}
                {lineComplete && !playoutActive && mode !== 'drill' && mode !== 'timetrial' && (
                  <div className="mt-3 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {mode === 'learn' && (
                        <>
                          <button
                            type="button"
                            onClick={() => startLine((lineIndex + 1) % activeLines.length, 'learn')}
                            className="flex-1 py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-nunito font-bold text-xs transition"
                          >
                            {t('Line Berikutnya →', 'Next Line →')}
                          </button>
                          <button
                            type="button"
                            onClick={startMiddlegamePlayout}
                            className="py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs inline-flex items-center gap-1 transition shrink-0"
                            title={t(
                              'Lanjut mainkan posisi akhir ini melawan Stockfish 19',
                              'Play out this exact ending position against Stockfish 19'
                            )}
                          >
                            <Swords className="w-3.5 h-3.5" />
                            {t('Lanjut Main →', 'Play Middlegame →')}
                          </button>
                        </>
                      )}
                      {mode === 'practice' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const nextDue = duePracticeLines.find((d) => d.line.id !== currentLine.id)?.line;
                              const fallback =
                                learnedInCourse[(lineIndex + 1) % Math.max(1, learnedInCourse.length)] ??
                                activeLines[0];
                              const target = nextDue ?? fallback;
                              const idx = Math.max(0, activeLines.findIndex((l) => l.id === target.id));
                              startLine(idx, 'practice');
                            }}
                            className="flex-1 py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-nunito font-bold text-xs transition"
                          >
                            {t('Ulang Line Berikutnya →', 'Practice Next Line →')}
                          </button>
                          <button
                            type="button"
                            onClick={startMiddlegamePlayout}
                            className="py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs inline-flex items-center gap-1 transition shrink-0"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            {t('Lanjut Main →', 'Play Middlegame →')}
                          </button>
                        </>
                      )}
                      {mode === 'puzzles' && (
                        <button
                          type="button"
                          onClick={() => startPuzzle(puzzleIdx + 1)}
                          className="flex-1 py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-nunito font-bold text-xs transition"
                        >
                          {t('Puzzle Berikutnya →', 'Next Puzzle →')}
                        </button>
                      )}
                    </div>
                    {onGoToMiddlegame && (mode === 'learn' || mode === 'practice') && (
                      <button
                        type="button"
                        onClick={() => onGoToMiddlegame(hasConnectedTrack ? course.id : undefined)}
                        className="w-full py-1.5 px-3 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-900 border border-emerald-600/30 font-nunito font-extrabold text-xs transition"
                      >
                        {hasConnectedTrack
                          ? t(
                              `Pelajari Rencana Middlegame ${course.title} →`,
                              `Study ${course.title} Middlegame Plans →`
                            )
                          : t('Buka Jalur Belajar Middlegame →', 'Open Middlegame Learning Path →')}
                      </button>
                    )}
                  </div>
                )}

                {/* Drill / TimeTrial game over */}
                {(drillOver || trialOver) && (
                  <div className="mt-3 pt-3 border-t border-red-200 flex items-center justify-between gap-2">
                    <span className="font-nunito font-extrabold text-xs flex items-center gap-1">
                      <Award className="w-4 h-4 text-amber-600" />
                      {drillOver ? `Streak: ${drillStreak}` : `${t('Skor', 'Score')}: ${trialScore}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => switchMode(mode)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs"
                    >
                      {t('Coba Lagi', 'Try Again')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Embedded Mode Dock (Violet Learn Card + 5 Horizontal Mode Tiles) */}
          {showModeDock && (
            <div className="space-y-2">
              {/* Primary Vivid Violet Learn Button */}
              <button
                type="button"
                onClick={() => switchMode('learn')}
                className={`cr-violet-btn w-full rounded-xl px-4 py-3 flex items-center justify-between text-left ${
                  mode === 'learn' ? 'ring-2 ring-violet-300/60' : 'opacity-90'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-white/95" />
                  <span className="font-nunito font-extrabold text-base text-white">
                    {t('Belajar', 'Learn')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right leading-tight">
                    <div className="font-nunito font-black text-lg text-white tabular-nums">
                      {learnedCount}/{activeLines.length}
                    </div>
                    <div className="text-[10px] font-semibold text-violet-100/90">
                      {t('dipelajari', 'learned')}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/80" />
                </div>
              </button>

              {/* 5-Column Secondary Mode Tiles (All Unlocked!) */}
              <div className="grid grid-cols-5 gap-1.5">
                {secondaryModes.map((m) => {
                  const Icon = m.icon;
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => switchMode(m.id)}
                      title={t(`Buka mode ${m.fullTitle}`, `Open ${m.fullTitle} mode`)}
                      className={`min-h-[54px] rounded-xl py-2 px-0.5 sm:px-1 flex flex-col items-center justify-center gap-1 border transition ${
                        active
                          ? 'bg-[#26262d] border-violet-400 text-white'
                          : 'bg-[#18181c] hover:bg-[#232329] border-zinc-800 text-zinc-200'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${m.iconColor}`} />
                      <span className="font-nunito font-bold text-[10px] sm:text-[11px] leading-none truncate max-w-full">
                        {m.label}
                      </span>
                      {m.id === 'practice' ? (
                        <span className="font-nunito font-extrabold text-[11px] text-amber-400 leading-none">
                          {m.subtext}
                        </span>
                      ) : m.id === 'arena' ? (
                        <span className="font-mono font-bold text-[10px] text-teal-400 leading-none">
                          {m.subtext}
                        </span>
                      ) : (
                        <div className="flex items-center gap-0.5 mt-0.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${m.dotColor}`} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom 44px Toolbar: [Gear] [Mode] [Petunjuk] ... [< | >] */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="cr-soft-btn size-11 rounded-xl flex items-center justify-center"
                title={t('Pengaturan', 'Settings')}
                aria-label={t('Pengaturan papan dan latihan', 'Board and training settings')}
              >
                <Settings className="w-4.5 h-4.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowModeDock((v) => !v)}
                className={`cr-soft-btn h-11 px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-2 ${
                  showModeDock ? 'ring-1 ring-zinc-600 text-white' : ''
                }`}
              >
                <Gamepad2 className="w-4 h-4" />
                Mode
              </button>

              {mode === 'arena' ? (
                <button
                  type="button"
                  onClick={startArenaGame}
                  className="cr-soft-btn h-11 px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t('Ulangi', 'Reset')}
                </button>
              ) : wrongPending ? (
                <button
                  type="button"
                  onClick={handleUndoWrong}
                  className="cr-soft-btn h-11 px-3.5 rounded-xl font-nunito font-bold text-sm flex items-center gap-1.5 text-white"
                >
                  <Undo2 className="w-4 h-4" />
                  Undo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleHintOrSolve}
                  disabled={!expectedMoveSquares}
                  className="cr-soft-btn h-11 px-3.5 rounded-xl font-nunito font-bold text-sm disabled:opacity-40 flex items-center gap-1.5"
                >
                  {hintLevel === 0 ? (
                    <>
                      <Lightbulb className="w-4 h-4" />
                      {t('Petunjuk', 'Hint')}
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 text-amber-400" />
                      {t('Selesaikan', 'Solve')}
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Connected Prev / Next Arrows */}
            <div className="inline-flex h-11 rounded-xl overflow-hidden cr-soft-btn divide-x divide-zinc-800/80">
              <button
                type="button"
                onClick={handlePrevMove}
                disabled={
                  playoutActive
                    ? playoutHistory.length === 0 && !playoutMistakePending
                    : (ply === 0 && !wrongPending) || mode === 'arena' || mode === 'puzzles'
                }
                className="w-11 h-11 flex items-center justify-center hover:bg-[#26262b] disabled:opacity-35 transition"
                aria-label={t('Langkah sebelumnya', 'Previous move')}
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                onClick={handleNextMove}
                disabled={
                  playoutActive
                    ? !playoutCoachOn || !playoutSuggestion || Boolean(playoutMistakePending)
                    : mode !== 'learn' || !expectedMoveSquares
                }
                className="w-11 h-11 flex items-center justify-center hover:bg-[#26262b] disabled:opacity-35 transition"
                aria-label={t('Langkah berikutnya', 'Next move')}
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Depth Selector Modal ("Seberapa dalam kamu ingin belajar?") */}
      {showDepthModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowDepthModal(false)}
        >
          <div
            className="w-full max-w-md bg-[#141417] border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="font-nunito text-lg font-extrabold text-white">
                {t('Seberapa dalam kamu ingin belajar?', 'How deep do you want to learn?')}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                {t(
                  `Kamu bisa mengganti kedalaman ${course.title} kapan saja di pengaturan.`,
                  `You can change the depth for ${course.title} anytime in settings.`
                )}
              </p>
            </div>

            <div className="space-y-2.5">
              {(
                [
                  {
                    id: 'essentials' as DepthLevel,
                    title: t('Esensial', 'Essentials'),
                    desc: t(
                      'Garis utama terpenting yang paling sering kamu temui.',
                      'The most essential main lines you will encounter most often.'
                    ),
                    count: course.lines.filter((l) => DEPTH_ORDER[l.depth] <= 1).length,
                  },
                  {
                    id: 'advanced' as DepthLevel,
                    title: t('Lanjutan (1200+)', 'Advanced (1200+)'),
                    desc: t(
                      'Tambahan variasi sekunder dan respons taktis populer.',
                      'Additional secondary variations and popular tactical responses.'
                    ),
                    count: course.lines.filter((l) => DEPTH_ORDER[l.depth] <= 2).length,
                  },
                  {
                    id: 'full' as DepthLevel,
                    title: t('Lengkap (1600+)', 'Full (1600+)'),
                    desc: t(
                      'Seluruh variasi lengkap yang tersedia di kursus ini.',
                      'All complete variations available in this course.'
                    ),
                    count: course.lines.length,
                  },
                ]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDepth(opt.id);
                    onSetDepth(course.id, opt.id);
                    setShowDepthModal(false);
                    setLineIndex(0);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition ${
                    depth === opt.id
                      ? 'bg-violet-600/15 border-violet-500'
                      : 'bg-[#1c1c20] border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-nunito font-extrabold text-sm text-white">
                      {opt.title}
                    </span>
                    <span className="text-xs font-mono text-violet-300">
                      {opt.count} {t('line', 'lines')}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      <SettingsModal
        open={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        progress={progress}
        onRestoreBackup={onRestoreBackup}
        currentDepth={depth}
        onChangeDepth={(d) => {
          setDepth(d);
          onSetDepth(course.id, d);
        }}
        courseTitle={course.title}
        shareFen={fen}
        sharePgn={currentLine.moves
          .slice(0, ply)
          .map((m, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${m.san}` : m.san))
          .join(' ')}
        onResetCourse={() => {
          onResetCourse(course.id);
          startLine(0, 'learn');
        }}
      />
    </div>
  );
};
