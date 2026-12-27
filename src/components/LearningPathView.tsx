import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  List,
  RotateCcw,
  Settings,
  Swords,
  Target,
  Undo2,
} from 'lucide-react';
import type {
  AppRoute,
  AppSettings,
  Course,
  MiddlegameChallenge,
  UserProgress,
} from '../types/chess';
import { MIDDLEGAME_CHALLENGES } from '../data/middlegames';
import { MIDDLEGAME_LESSONS } from '../data/middlegameLessons';
import {
  ALL_OPENING_PLANS,
  OPENING_LEARNING_TRACKS,
  buildOpeningPlanChallenge,
  computeOpeningPlanFen,
  formatOpeningMovesPgn,
  getTrackByCourseId,
  type OpeningMiddlegamePlan,
} from '../data/openingMiddlegames';
import { ENDGAME_CHALLENGES } from '../data/endgames';
import { localizeEndgame, localizeMiddlegame } from '../lib/contentI18n';
import { ChessBoard, MiniBoard, type BoardArrow, type BoardBadge } from './ChessBoard';
import { CapturedBar } from './CapturedBar';
import { OpenChessLogo } from './OpenChessLogo';
import { NavChessIcon, type NavChessIconName } from './NavIcons';
import { SettingsModal } from './SettingsModal';
import { evaluateEndgameMoveAtElo, evaluateFenAsync } from '../lib/engine';
import { playChessSound, playSoundForMove } from '../lib/sound';
import { lineKey } from '../lib/storage';
import {
  translateColor,
  translateEndgameCategory,
  translateMiddlegameCategory,
} from '../lib/i18n';
import { loadSessionJson, saveSessionJson } from '../lib/sessionState';

const PATH_SESSION_KEY = 'openchess_session_path';

interface LearningPathSession {
  viewTab: PathViewTab;
  selectedTrackId: string;
  activeMgId: string | null;
  mgMode: 'learn' | 'practice' | 'arena';
  fen: string;
  stepIdx: number;
  moveHistory: string[];
  lastMove: { from: string; to: string } | null;
  solved: boolean;
  message: string;
}

interface LearningPathViewProps {
  courses: Course[];
  progress: UserProgress;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreBackup?: (data: { progress?: UserProgress; settings?: AppSettings }) => void;
  onSelectCourse: (course: Course) => void;
  onNavigate: (route: AppRoute) => void;
  onOpenEndgame?: (challengeId: string) => void;
  onCompleteMiddlegame: (challengeId: string, eloDelta: number) => void;
  initialMiddlegameId?: string | null;
  onConsumeInitialMiddlegame?: () => void;
  initialTrackCourseId?: string | null;
  onConsumeInitialTrack?: () => void;
  overviewNonce?: number;
}

const MG_CATEGORIES: Array<MiddlegameChallenge['category']> = [
  'Taktik & Kombinasi',
  'Rencana Posisional',
  'Serangan & Transisi',
];

const EG_CATEGORIES = ['Skakmat Dasar', 'Pion & Oposisi', 'Benteng', 'Taktik Akhir'] as const;

type PathViewTab = 'tracks' | 'middlegames' | 'endgames';

function resolveInitialChallengeFen(id: string | null | undefined): string {
  if (!id) return new Chess().fen();
  const plan = ALL_OPENING_PLANS.find((p) => p.id === id);
  if (plan) return computeOpeningPlanFen(plan);
  const mg = MIDDLEGAME_CHALLENGES.find((m) => m.id === id);
  return mg ? mg.fen : new Chess().fen();
}

export const LearningPathView: React.FC<LearningPathViewProps> = ({
  courses,
  progress,
  settings,
  onUpdateSettings,
  onRestoreBackup,
  onSelectCourse,
  onNavigate,
  onOpenEndgame,
  onCompleteMiddlegame,
  initialMiddlegameId,
  onConsumeInitialMiddlegame,
  initialTrackCourseId,
  onConsumeInitialTrack,
  overviewNonce = 0,
}) => {
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = useCallback((id: string, en: string) => (isEn ? en : id), [isEn]);

  const savedPathSession = useMemo(() => {
    if (initialMiddlegameId || initialTrackCourseId) return null;
    const raw = loadSessionJson<LearningPathSession>(PATH_SESSION_KEY);
    if (!raw) return null;
    if (raw.activeMgId) {
      const validId =
        ALL_OPENING_PLANS.some((p) => p.id === raw.activeMgId) ||
        MIDDLEGAME_CHALLENGES.some((m) => m.id === raw.activeMgId);
      if (!validId) return null;
      try {
        new Chess(raw.fen);
      } catch {
        return null;
      }
    }
    return raw;
  }, []); // initial mount only

  const initialTrackId = useMemo(() => {
    if (initialTrackCourseId && getTrackByCourseId(initialTrackCourseId)) {
      return initialTrackCourseId;
    }
    if (initialMiddlegameId) {
      const plan = ALL_OPENING_PLANS.find((p) => p.id === initialMiddlegameId);
      if (plan) return plan.courseId;
    }
    if (savedPathSession?.selectedTrackId && getTrackByCourseId(savedPathSession.selectedTrackId)) {
      return savedPathSession.selectedTrackId;
    }
    const inProgress = OPENING_LEARNING_TRACKS.find((tr) => {
      const c = courses.find((x) => x.id === tr.courseId);
      if (!c) return false;
      const learned = c.lines.filter((l) => progress.learnedLines[lineKey(c.id, l.id)]).length;
      return learned > 0;
    });
    return inProgress?.courseId ?? OPENING_LEARNING_TRACKS[0].courseId;
  }, []); // initial mount only

  const [viewTab, setViewTab] = useState<PathViewTab>(() => {
    if (initialMiddlegameId && MIDDLEGAME_CHALLENGES.some((m) => m.id === initialMiddlegameId)) {
      return 'middlegames';
    }
    if (savedPathSession?.viewTab) return savedPathSession.viewTab;
    return 'tracks';
  });
  const [selectedTrackId, setSelectedTrackId] = useState<string>(initialTrackId);
  const [mgCategoryFilter, setMgCategoryFilter] = useState<'all' | MiddlegameChallenge['category']>('all');
  const [egCategoryFilter, setEgCategoryFilter] = useState<'all' | string>('all');
  const [activeMgId, setActiveMgId] = useState<string | null>(
    initialMiddlegameId ?? savedPathSession?.activeMgId ?? null
  );

  const localizedMiddlegames = useMemo(
    () => MIDDLEGAME_CHALLENGES.map((m) => localizeMiddlegame(m, lang)),
    [lang]
  );
  const localizedEndgames = useMemo(
    () => ENDGAME_CHALLENGES.map((e) => localizeEndgame(e, lang)),
    [lang]
  );
  const localizedPlanChallenges = useMemo(() => {
    const map = new Map<string, { plan: OpeningMiddlegamePlan; challenge: MiddlegameChallenge }>();
    for (const plan of ALL_OPENING_PLANS) {
      map.set(plan.id, { plan, challenge: buildOpeningPlanChallenge(plan, lang) });
    }
    return map;
  }, [lang]);

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
  const endgameMap = useMemo(
    () => new Map(localizedEndgames.map((e) => [e.id, e])),
    [localizedEndgames]
  );

  // Resolve active challenge + sibling list (3 opening track plans OR 42 general drills)
  const activePlanEntry = activeMgId ? localizedPlanChallenges.get(activeMgId) ?? null : null;
  const activeChallenge: MiddlegameChallenge | null = useMemo(() => {
    if (!activeMgId) return null;
    if (activePlanEntry) return activePlanEntry.challenge;
    return localizedMiddlegames.find((m) => m.id === activeMgId) ?? null;
  }, [activeMgId, activePlanEntry, localizedMiddlegames]);

  const activeSiblingList: MiddlegameChallenge[] = useMemo(() => {
    if (activePlanEntry) {
      const tr = getTrackByCourseId(activePlanEntry.plan.courseId);
      if (tr) {
        return tr.plans.map(
          (p) => localizedPlanChallenges.get(p.id)?.challenge ?? buildOpeningPlanChallenge(p, lang)
        );
      }
    }
    return localizedMiddlegames;
  }, [activePlanEntry, localizedPlanChallenges, localizedMiddlegames, lang]);

  const activeSiblingIdx = useMemo(() => {
    if (!activeChallenge) return -1;
    return activeSiblingList.findIndex((c) => c.id === activeChallenge.id);
  }, [activeChallenge, activeSiblingList]);

  const initialResolvedFen =
    !initialMiddlegameId && savedPathSession?.activeMgId && savedPathSession.fen
      ? savedPathSession.fen
      : resolveInitialChallengeFen(initialMiddlegameId);

  const [fen, setFen] = useState(() => initialResolvedFen);
  const [stepIdx, setStepIdx] = useState(() =>
    !initialMiddlegameId && savedPathSession?.activeMgId ? savedPathSession.stepIdx : 0
  );
  const [moveHistory, setMoveHistory] = useState<string[]>(() =>
    !initialMiddlegameId && savedPathSession?.activeMgId ? savedPathSession.moveHistory : []
  );
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(() =>
    !initialMiddlegameId && savedPathSession?.activeMgId ? savedPathSession.lastMove : null
  );
  const [boardBadge, setBoardBadge] = useState<BoardBadge | null>(null);
  const [wrongPending, setWrongPending] = useState<{
    prevFen: string;
    prevLastMove: { from: string; to: string } | null;
  } | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [solved, setSolved] = useState(() =>
    !initialMiddlegameId && savedPathSession?.activeMgId ? Boolean(savedPathSession.solved) : false
  );
  const [mgMode, setMgMode] = useState<'learn' | 'practice' | 'arena'>(() =>
    !initialMiddlegameId && savedPathSession?.activeMgId ? savedPathSession.mgMode : 'learn'
  );
  const [sparringThinking, setSparringThinking] = useState(false);
  const [message, setMessage] = useState(() =>
    !initialMiddlegameId && savedPathSession?.activeMgId ? savedPathSession.message : ''
  );
  const [evalCp, setEvalCp] = useState(0);
  const [evalMate, setEvalMate] = useState<number | undefined>(undefined);
  const [showMgDrawer, setShowMgDrawer] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const sparringMode = mgMode === 'arena';

  const gameRef = useRef<Chess>(new Chess(initialResolvedFen));
  const sessionIdRef = useRef<number>(1);
  const timerRef = useRef<number | null>(null);
  const prevOverviewNonceRef = useRef<number>(overviewNonce);

  const clearPending = () => {
    sessionIdRef.current += 1;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPending();
  }, []);

  const buildLearnPrompt = useCallback(
    (ch: MiddlegameChallenge, ply: number, prevOppNote?: string) => {
      const planEntry = localizedPlanChallenges.get(ch.id);
      if (planEntry) {
        const { plan } = planEntry;
        const notes = isEn ? plan.moveNotesEn : plan.moveNotesId;
        const intro = isEn ? plan.introEn : plan.introId;
        const stepNote = notes[ply] ?? ch.hint;
        const parts: string[] = [];
        if (ply === 0 && intro) parts.push(intro);
        if (prevOppNote) parts.push(prevOppNote);
        if (stepNote && !parts.includes(stepNote)) parts.push(stepNote);
        return parts.join(' ');
      }
      const lesson = MIDDLEGAME_LESSONS[ch.id];
      const notes = lesson ? (isEn ? lesson.moveNotesEn : lesson.moveNotesId) : [];
      const intro = lesson ? (isEn ? lesson.introEn : lesson.introId) : '';
      const stepNote = notes[ply] ?? ch.hint;
      const parts: string[] = [];
      if (ply === 0 && intro) parts.push(intro);
      if (prevOppNote) parts.push(prevOppNote);
      if (stepNote && !parts.includes(stepNote)) parts.push(stepNote);
      return parts.join(' ');
    },
    [isEn, localizedPlanChallenges]
  );

  const openMiddlegameById = useCallback(
    (challengeId: string, forcedMode?: 'learn' | 'practice' | 'arena') => {
      clearPending();
      const planEntry = localizedPlanChallenges.get(challengeId);
      const ch =
        planEntry?.challenge ??
        localizedMiddlegames.find((m) => m.id === challengeId) ??
        localizedMiddlegames[0];
      if (!ch) return;

      if (planEntry) {
        setSelectedTrackId(planEntry.plan.courseId);
      }

      const alreadyDone = (progress.completedMiddlegames ?? []).includes(ch.id);
      const nextMode: 'learn' | 'practice' | 'arena' =
        forcedMode ?? (alreadyDone ? 'practice' : 'learn');

      gameRef.current = new Chess(ch.fen);
      setActiveMgId(ch.id);
      setFen(ch.fen);
      setStepIdx(0);
      setMoveHistory([]);
      setLastMove(null);
      setBoardBadge(null);
      setWrongPending(null);
      setHintLevel(0);
      setSolved(false);
      setMgMode(nextMode);
      setSparringThinking(false);
      setShowMgDrawer(false);

      if (nextMode === 'learn') {
        setMessage(buildLearnPrompt(ch, 0));
      } else if (nextMode === 'practice') {
        setMessage(
          t(
            `Giliran ${translateColor(ch.color, lang)}. Temukan langkah kunci terbaik tanpa panah panduan!`,
            `${translateColor(ch.color, lang)} to move. Find the best key move without guide arrows!`
          )
        );
      } else {
        setMessage(
          t(
            `Mode Arena aktif! Mainkan posisi ini melawan Stockfish 19 (~${ch.rating} Elo).`,
            `Arena mode active! Play this position out against Stockfish 19 (~${ch.rating} Elo).`
          )
        );
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [lang, t, localizedMiddlegames, localizedPlanChallenges, progress.completedMiddlegames, buildLearnPrompt]
  );

  useEffect(() => {
    if (!initialMiddlegameId) return;
    openMiddlegameById(initialMiddlegameId);
    onConsumeInitialMiddlegame?.();
  }, [initialMiddlegameId, openMiddlegameById, onConsumeInitialMiddlegame]);

  useEffect(() => {
    if (!initialTrackCourseId) return;
    if (getTrackByCourseId(initialTrackCourseId)) {
      setSelectedTrackId(initialTrackCourseId);
      setViewTab('tracks');
      setActiveMgId(null);
    }
    onConsumeInitialTrack?.();
  }, [initialTrackCourseId, onConsumeInitialTrack]);

  useEffect(() => {
    if (overviewNonce !== prevOverviewNonceRef.current) {
      prevOverviewNonceRef.current = overviewNonce;
      clearPending();
      setActiveMgId(null);
      setShowMgDrawer(false);
    }
  }, [overviewNonce]);

  // Auto-save Learning Path & active Middlegame Trainer session (survives accidental M4 -> M5)
  useEffect(() => {
    if (sparringThinking || wrongPending) return;
    saveSessionJson<LearningPathSession>(PATH_SESSION_KEY, {
      viewTab,
      selectedTrackId,
      activeMgId,
      mgMode,
      fen,
      stepIdx,
      moveHistory,
      lastMove,
      solved,
      message,
    });
  }, [
    viewTab,
    selectedTrackId,
    activeMgId,
    mgMode,
    fen,
    stepIdx,
    moveHistory,
    lastMove,
    solved,
    message,
    sparringThinking,
    wrongPending,
  ]);

  // Eval bar for active Middlegame Trainer (paused while sparringThinking so worker isn't contended)
  useEffect(() => {
    if (!activeChallenge || !settings.showEvalBar || sparringThinking) return;
    let cancelled = false;
    evaluateFenAsync(fen, { depth: 10, multiPv: 1, timeMs: 300 }).then((lines) => {
      if (!cancelled && lines[0]) {
        setEvalCp(lines[0].scoreCp);
        setEvalMate(lines[0].mate);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fen, activeChallenge, settings.showEvalBar, sparringThinking]);

  // Compute expected move squares for hint highlight / arrow (only on player's turn!)
  const expectedHintSquares = useMemo(() => {
    if (!activeChallenge || solved || sparringMode) return null;
    const expectedSan = activeChallenge.solutionSans[stepIdx];
    if (!expectedSan) return null;
    try {
      const probe = new Chess(fen);
      if (probe.turn() !== activeChallenge.color) return null;
      const mv = probe.move(expectedSan);
      if (mv) return { from: mv.from, to: mv.to, san: mv.san, promotion: mv.promotion };
    } catch {
      return null;
    }
    return null;
  }, [activeChallenge, fen, stepIdx, solved, sparringMode]);

  const handleUndoWrong = () => {
    if (!wrongPending || !activeChallenge) return;
    gameRef.current = new Chess(wrongPending.prevFen);
    setFen(wrongPending.prevFen);
    setLastMove(wrongPending.prevLastMove);
    setWrongPending(null);
    setBoardBadge(null);
    setMessage(
      mgMode === 'learn'
        ? buildLearnPrompt(activeChallenge, stepIdx)
        : `${t('Coba lagi!', 'Try again!')} ${activeChallenge.hint}`
    );
  };

  const handleBoardMove = (from: string, to: string, promotion?: string) => {
    if (!activeChallenge || wrongPending || sparringThinking) return false;
    const ch = gameRef.current;
    const legalCandidate = ch
      .moves({ square: from as Square, verbose: true })
      .find((m) => m.to === to && m.captured !== 'k');
    if (!legalCandidate) return false;

    // MODE B: Live Sparring vs Stockfish 19 from this Middlegame position
    if (sparringMode) {
      const mv = ch.move({ from, to, promotion: promotion || legalCandidate.promotion });
      if (!mv) return false;
      const mySession = sessionIdRef.current;
      playSoundForMove(ch, mv, settings.soundEnabled);
      setFen(ch.fen());
      setMoveHistory((prev) => [...prev, mv.san]);
      setLastMove({ from: mv.from, to: mv.to });
      setBoardBadge(null);

      if (ch.isCheckmate()) {
        if (settings.confettiEnabled) confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
        setMessage(
          t(
            'Skakmat! Kamu berhasil mengonversi posisi middlegame sampai tuntas!',
            'Checkmate! You converted the middlegame position all the way!'
          )
        );
        return true;
      }
      if (ch.isDraw() || ch.isStalemate()) {
        setMessage(t('Permainan sparring berakhir seri.', 'The sparring game ended in a draw.'));
        return true;
      }

      setSparringThinking(true);
      evaluateEndgameMoveAtElo(ch.fen(), activeChallenge.rating).then((lines) => {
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
          const fallback = ch.moves({ verbose: true }).filter((m) => m.captured !== 'k');
          if (fallback[0]) {
            reply = ch.move({
              from: fallback[0].from,
              to: fallback[0].to,
              promotion: fallback[0].promotion,
            });
          }
        }
        setSparringThinking(false);
        if (reply) {
          playSoundForMove(ch, reply, settings.soundEnabled);
          setFen(ch.fen());
          setMoveHistory((prev) => [...prev, reply.san]);
          setLastMove({ from: reply.from, to: reply.to });
          if (ch.isCheckmate()) {
            setMessage(
              t(
                'Kamu kena skakmat di sparring! Klik Ulangi untuk mencoba rencana lain.',
                'You were checkmated in sparring! Click Reset to try another plan.'
              )
            );
          } else {
            setMessage(
              t(
                `Stockfish membalas ${reply.san}. Lanjutkan rencanamu!`,
                `Stockfish replied ${reply.san}. Continue your plan!`
              )
            );
          }
        }
      });
      return true;
    }

    // MODE A: Guided Middlegame Solution
    if (solved) return false;
    const prevFen = ch.fen();
    const prevLast = lastMove;
    const mv = ch.move({ from, to, promotion: promotion || legalCandidate.promotion });
    if (!mv) return false;

    const expectedSan = activeChallenge.solutionSans[stepIdx];
    const cleanPlayed = mv.san.replace(/[+#]/g, '');
    const cleanExpected = (expectedSan || '').replace(/[+#]/g, '');

    if (cleanPlayed === cleanExpected) {
      playChessSound(
        ch.inCheck() ? 'check' : mv.captured ? 'capture' : 'move',
        settings.soundEnabled
      );
      setFen(ch.fen());
      setMoveHistory((prev) => [...prev, mv.san]);
      setLastMove({ from: mv.from, to: mv.to });
      setBoardBadge({ square: mv.to, type: 'correct' });
      setHintLevel(0);

      const nextStep = stepIdx + 1;
      if (nextStep >= activeChallenge.solutionSans.length) {
        setSolved(true);
        const delta = mgMode === 'learn' ? 15 : hintLevel > 0 ? 10 : 25;
        onCompleteMiddlegame(activeChallenge.id, delta);
        playChessSound('complete', settings.soundEnabled);
        if (settings.confettiEnabled) {
          confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
        }
        setMessage(activeChallenge.explanation);
        return true;
      }

      setStepIdx(nextStep);
      setMessage(t('Tepat! Lawan membalas...', 'Correct! Opponent is replying...'));
      const mySession = sessionIdRef.current;
      timerRef.current = window.setTimeout(() => {
        if (sessionIdRef.current !== mySession) return;
        const oppSan = activeChallenge.solutionSans[nextStep];
        const oppMv = ch.move(oppSan);
        if (!oppMv) return;
        playChessSound(
          ch.inCheck() ? 'check' : oppMv.captured ? 'capture' : 'move',
          settings.soundEnabled
        );
        setFen(ch.fen());
        setMoveHistory((prev) => [...prev, oppMv.san]);
        setLastMove({ from: oppMv.from, to: oppMv.to });
        setBoardBadge(null);

        const afterOpp = nextStep + 1;
        setStepIdx(afterOpp);
        if (afterOpp >= activeChallenge.solutionSans.length) {
          setSolved(true);
          onCompleteMiddlegame(activeChallenge.id, mgMode === 'learn' ? 15 : 25);
          playChessSound('complete', settings.soundEnabled);
          setMessage(activeChallenge.explanation);
        } else if (mgMode === 'learn') {
          let oppNote: string | undefined;
          if (activePlanEntry) {
            oppNote = (isEn ? activePlanEntry.plan.moveNotesEn : activePlanEntry.plan.moveNotesId)[
              nextStep
            ];
          } else {
            const lesson = MIDDLEGAME_LESSONS[activeChallenge.id];
            oppNote = lesson ? (isEn ? lesson.moveNotesEn : lesson.moveNotesId)[nextStep] : undefined;
          }
          setMessage(buildLearnPrompt(activeChallenge, afterOpp, oppNote));
        } else {
          setMessage(
            t(
              `Lawan membalas ${oppMv.san}. Lanjutkan rencanamu!`,
              `Opponent replied ${oppMv.san}. Continue your plan!`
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
        mgMode === 'learn' && expectedSan
          ? t(
              `Ikuti panah panduan — mainkan ${expectedSan}.`,
              `Follow the guide arrow — play ${expectedSan}.`
            )
          : t(
              `${mv.san} belum langkah terbaik di posisi ini. Klik Coba lagi!`,
              `${mv.san} is not the best move in this position. Click Try again!`
            )
      );
      return true;
    }
  };

  // Curriculum progress calculations
  const completedMgSet = useMemo(
    () => new Set(progress.completedMiddlegames ?? []),
    [progress.completedMiddlegames]
  );
  const completedEgSet = useMemo(
    () => new Set(progress.completedEndgames ?? []),
    [progress.completedEndgames]
  );

  const generalMgDoneCount = useMemo(
    () => MIDDLEGAME_CHALLENGES.filter((m) => completedMgSet.has(m.id)).length,
    [completedMgSet]
  );
  const openingPlansDoneCount = useMemo(
    () => ALL_OPENING_PLANS.filter((p) => completedMgSet.has(p.id)).length,
    [completedMgSet]
  );
  const egDoneCount = completedEgSet.size;

  const trackOpeningDoneCount = useMemo(
    () =>
      OPENING_LEARNING_TRACKS.filter((tr) => {
        const c = courseMap.get(tr.courseId);
        return Boolean(c && c.lines.some((l) => progress.learnedLines[lineKey(c.id, l.id)]));
      }).length,
    [courseMap, progress.learnedLines]
  );

  const totalPathSteps =
    OPENING_LEARNING_TRACKS.length +
    ALL_OPENING_PLANS.length +
    MIDDLEGAME_CHALLENGES.length +
    ENDGAME_CHALLENGES.length;
  const totalPathDone =
    trackOpeningDoneCount + openingPlansDoneCount + generalMgDoneCount + egDoneCount;
  const overallPct = Math.round((totalPathDone / Math.max(1, totalPathSteps)) * 100);

  // =========================================================================
  // SUB-VIEW 2: INTERACTIVE MIDDLEGAME TRAINER (SPLIT-SCREEN)
  // =========================================================================
  if (activeChallenge && activeSiblingIdx >= 0) {
    const showLearnArrow =
      mgMode === 'learn' &&
      settings.arrowsMode !== 'off' &&
      !solved &&
      !wrongPending &&
      Boolean(expectedHintSquares);
    const hintSquare =
      mgMode === 'practice' && hintLevel >= 1 && expectedHintSquares
        ? expectedHintSquares.from
        : null;
    const boardArrows: BoardArrow[] = showLearnArrow && expectedHintSquares
      ? [{ from: expectedHintSquares.from, to: expectedHintSquares.to, color: '#7c3aed' }]
      : mgMode === 'practice' && hintLevel >= 2 && expectedHintSquares
      ? [{ from: expectedHintSquares.from, to: expectedHintSquares.to, color: '#2dd4bf' }]
      : [];

    const siblingDoneCount = activeSiblingList.filter((c) => completedMgSet.has(c.id)).length;
    const pct = Math.round((siblingDoneCount / Math.max(1, activeSiblingList.length)) * 100);
    const activeTrackCourse = activePlanEntry ? courseMap.get(activePlanEntry.plan.courseId) : null;
    const nextSibling = activeSiblingList[(activeSiblingIdx + 1) % activeSiblingList.length];
    const prevSibling =
      activeSiblingList[(activeSiblingIdx - 1 + activeSiblingList.length) % activeSiblingList.length];

    return (
      <div className="w-full pb-8">
        {/* Top thin progress strip */}
        <div className="w-full h-1 bg-zinc-900 mb-3">
          <div className="h-full bg-violet-500 transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>

        <div className="max-w-[1200px] mx-auto px-2.5 sm:px-6 flex flex-col md:flex-row items-center md:items-stretch justify-center gap-3.5 md:gap-4 lg:gap-5">
          {/* Left: Board */}
          <div className="w-full md:flex-1 min-w-0 max-w-[660px] flex flex-col gap-1.5">
            <CapturedBar
              fen={fen}
              side={activeChallenge.color === 'w' ? 'b' : 'w'}
              label={
                sparringMode
                  ? `Stockfish 19 (~${activeChallenge.rating} Elo)`
                  : translateColor(activeChallenge.color === 'w' ? 'b' : 'w', lang)
              }
              pieceStyle={settings.pieceStyle}
            />
            <ChessBoard
              fen={fen}
              orientation={activeChallenge.color}
              interactive={!wrongPending && !sparringThinking && (!solved || sparringMode)}
              allowedColor={activeChallenge.color}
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
              onMove={handleBoardMove}
            />
            <CapturedBar
              fen={fen}
              side={activeChallenge.color}
              label={`${t('Kamu', 'You')} (${translateColor(activeChallenge.color, lang)})`}
              pieceStyle={settings.pieceStyle}
            />
          </div>

          {/* Right: Clean Dark Trainer Panel */}
          <div className="w-full md:w-[330px] lg:w-[370px] xl:w-[420px] shrink-0 rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-3 sm:p-4 flex flex-col justify-between gap-3 sm:gap-3.5 md:max-h-[690px]">
            {/* Header + 3-Mode Switcher (Learn · Practice · Arena) */}
            <div className="space-y-2.5 pb-2.5 border-b border-zinc-800/70">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearPending();
                    setActiveMgId(null);
                  }}
                  className="cr-soft-btn h-8 px-3 rounded-lg font-nunito font-bold text-xs flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> {t('Jalur Belajar', 'Learning Path')}
                </button>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  <span className="px-2 py-0.5 rounded-md bg-[#1c1c20] border border-zinc-800 text-zinc-200 font-bold">
                    {progress.middlegameRating ?? 800} Elo
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowMgDrawer((v) => !v)}
                    className="cr-soft-btn h-7 px-2.5 rounded-lg text-[11px] font-nunito font-bold flex items-center gap-1"
                  >
                    <List className="w-3.5 h-3.5 text-zinc-400" />
                    #{activeSiblingIdx + 1}/{activeSiblingList.length}
                    <ChevronDown className="w-3 h-3 text-zinc-400" />
                  </button>
                </div>
              </div>

              {/* Clean 3-Mode Dock matching Opening & Endgame Trainer */}
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    {
                      id: 'learn' as const,
                      label: t('Belajar', 'Learn'),
                      icon: BookOpen,
                      activeCls: 'bg-violet-600/25 border-violet-500/80 text-white',
                    },
                    {
                      id: 'practice' as const,
                      label: t('Latihan', 'Practice'),
                      icon: Target,
                      activeCls: 'bg-emerald-600/20 border-emerald-500/70 text-white',
                    },
                    {
                      id: 'arena' as const,
                      label: 'Arena',
                      icon: Swords,
                      activeCls: 'bg-amber-500/20 border-amber-500/70 text-white',
                    },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = mgMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => openMiddlegameById(activeChallenge.id, m.id)}
                      className={`h-9 rounded-lg border font-nunito font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                        active
                          ? m.activeCls
                          : 'bg-[#16161a] border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {/* Opening-to-Middlegame origin strip when training an opening continuation plan */}
              {activePlanEntry && (
                <div className="px-2.5 py-1.5 rounded-lg bg-[#0d0d10] border border-zinc-800/80 text-[11px] font-mono text-zinc-400 truncate">
                  <span className="text-violet-400 font-bold mr-1.5">
                    {activeTrackCourse?.title ?? activePlanEntry.plan.courseId}:
                  </span>
                  {formatOpeningMovesPgn(activePlanEntry.plan.openingMoves)}
                </div>
              )}

              {/* Collapsible Module Picker */}
              {showMgDrawer && (
                <div className="max-h-52 overflow-y-auto space-y-1 p-2 rounded-xl bg-[#0e0e11] border border-zinc-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-1 mb-1">
                    {activeTrackCourse
                      ? `${activeTrackCourse.title} · Middlegame (${siblingDoneCount}/${activeSiblingList.length})`
                      : `${t('Pilih Modul Middlegame', 'Choose Middlegame Module')} (${siblingDoneCount}/${activeSiblingList.length})`}
                  </p>
                  {activeSiblingList.map((mg, idx) => {
                    const done = completedMgSet.has(mg.id);
                    const active = mg.id === activeChallenge.id;
                    return (
                      <button
                        key={mg.id}
                        type="button"
                        onClick={() => openMiddlegameById(mg.id)}
                        className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 transition ${
                          active
                            ? 'bg-violet-600/20 border border-violet-500/60 text-white'
                            : 'hover:bg-zinc-800/70 text-zinc-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-nunito font-bold text-xs truncate">
                            #{idx + 1} {mg.title}
                          </p>
                          <p className="text-[10px] text-zinc-500 font-mono">
                            {mg.rating} Elo · {translateMiddlegameCategory(mg.category, lang)}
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

            {/* Coach Bubble */}
            <div className="flex items-start gap-2.5">
              <OpenChessLogo className="w-7 h-7 shrink-0 mt-1" />
              <div className="relative flex-1">
                <span
                  className={`absolute -left-1.5 top-3.5 w-3 h-3 rotate-45 ${
                    solved && !sparringMode ? 'bg-emerald-50' : 'bg-white'
                  }`}
                  aria-hidden="true"
                />
                <div
                  className={`relative z-10 rounded-xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    solved && !sparringMode
                      ? 'bg-emerald-50 text-emerald-950'
                      : 'bg-white text-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-nunito font-black text-[11px] uppercase tracking-wider text-violet-700">
                      {activeTrackCourse
                        ? `${activeTrackCourse.title} · ${activeChallenge.rating} Elo`
                        : `${translateMiddlegameCategory(activeChallenge.category, lang)} · ${activeChallenge.rating} Elo`}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                        mgMode === 'learn'
                          ? 'bg-violet-100 text-violet-800'
                          : mgMode === 'practice'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-900 text-white'
                      }`}
                    >
                      {mgMode === 'learn'
                        ? t('Belajar', 'Learn')
                        : mgMode === 'practice'
                        ? t('Latihan', 'Practice')
                        : 'Arena'}
                    </span>
                  </div>
                  <p className="font-nunito font-extrabold text-[15px] text-zinc-950 mb-1">
                    {activeChallenge.title}
                  </p>
                  <p className="text-[13.5px] font-medium text-zinc-700">
                    {sparringThinking ? t('Stockfish 19 sedang membalas...', 'Stockfish 19 is thinking...') : message}
                  </p>

                  {mgMode === 'learn' && !solved && !wrongPending && expectedHintSquares && (
                    <p className="mt-2 font-nunito font-extrabold text-sm text-zinc-950">
                      {t('Mainkan', 'Play')}{' '}
                      <span className="font-mono px-1.5 py-0.5 rounded bg-violet-100 text-violet-800">
                        {expectedHintSquares.san}
                      </span>
                    </p>
                  )}

                  {wrongPending && (
                    <button
                      type="button"
                      onClick={handleUndoWrong}
                      className="mt-3 px-4 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <Undo2 className="w-3.5 h-3.5" /> {t('Coba lagi', 'Try again')}
                    </button>
                  )}

                  {solved && !sparringMode && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {mgMode === 'learn' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openMiddlegameById(activeChallenge.id, 'practice')}
                            className="flex-1 py-2 px-3 rounded-lg bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
                          >
                            <Target className="w-3.5 h-3.5" />
                            {t('Uji di Latihan', 'Test in Practice')}
                          </button>
                          <button
                            type="button"
                            onClick={() => openMiddlegameById(nextSibling.id, 'learn')}
                            className="py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs"
                          >
                            {t('Berikutnya →', 'Next →')}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openMiddlegameById(nextSibling.id)}
                            className="flex-1 py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-nunito font-bold text-xs"
                          >
                            {t('Berikutnya →', 'Next →')}
                          </button>
                          {!gameRef.current.isGameOver() && (
                            <button
                              type="button"
                              onClick={() => {
                                setMgMode('arena');
                                setBoardBadge(null);
                                setMessage(
                                  t(
                                    `Mode Arena aktif! Lanjutkan posisi ini melawan Stockfish 19 (~${activeChallenge.rating} Elo).`,
                                    `Arena mode active! Continue this position against Stockfish 19 (~${activeChallenge.rating} Elo).`
                                  )
                                );
                              }}
                              className="py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-xs inline-flex items-center gap-1"
                            >
                              <Swords className="w-3.5 h-3.5" /> Arena
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Move History */}
            <div className="flex-1 min-h-[110px] flex flex-col">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5 px-0.5">
                {t('Riwayat Langkah', 'Move History')} ({moveHistory.length} ply)
              </span>
              <div className="flex-1 overflow-y-auto p-3 rounded-xl bg-[#09090b] border border-zinc-800/90 font-mono text-xs flex flex-wrap gap-1.5 content-start">
                {moveHistory.length === 0 ? (
                  <span className="text-zinc-500 font-sans text-xs">
                    {t('Mainkan langkah pertamamu di papan.', 'Play your first move on the board.')}
                  </span>
                ) : (
                  moveHistory.map((san, idx) => (
                    <span key={`${idx}-${san}`} className="px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-200">
                      {idx % 2 === 0 && (
                        <span className="text-zinc-500 mr-1">{Math.floor(idx / 2) + 1}.</span>
                      )}
                      {san}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Bottom Toolbar */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(true)}
                  className="cr-soft-btn size-11 rounded-xl flex items-center justify-center shrink-0"
                  title={t('Pengaturan', 'Settings')}
                  aria-label={t('Pengaturan', 'Settings')}
                >
                  <Settings className="w-4.5 h-4.5" />
                </button>
                {mgMode === 'practice' && !solved ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextLvl = hintLevel < 2 ? ((hintLevel + 1) as 1 | 2) : 2;
                      setHintLevel(nextLvl);
                      setMessage(activeChallenge.hint);
                    }}
                    className="cr-soft-btn h-11 px-3 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5"
                  >
                    <Lightbulb className="w-4 h-4 text-zinc-400" />
                    {hintLevel === 0 ? t('Petunjuk', 'Hint') : t('Panah', 'Arrow')}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => openMiddlegameById(activeChallenge.id, mgMode)}
                  className="cr-soft-btn h-11 px-3 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t('Ulangi', 'Reset')}
                </button>
              </div>

              <div className="inline-flex h-11 rounded-xl overflow-hidden cr-soft-btn divide-x divide-zinc-800/80 shrink-0">
                <button
                  type="button"
                  onClick={() => openMiddlegameById(prevSibling.id)}
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#26262b]"
                  aria-label={t('Sebelumnya', 'Previous')}
                >
                  <ChevronLeft className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openMiddlegameById(nextSibling.id)}
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#26262b]"
                  aria-label={t('Berikutnya', 'Next')}
                >
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <SettingsModal
          open={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          progress={progress}
          onRestoreBackup={onRestoreBackup}
          shareFen={fen}
        />
      </div>
    );
  }

  // =========================================================================
  // SUB-VIEW 1: CONNECTED OPENING -> MIDDLEGAME -> ENDGAME LEARNING PATH
  // =========================================================================
  const activeTrack =
    getTrackByCourseId(selectedTrackId) ?? OPENING_LEARNING_TRACKS[0];
  const activeTrackCourse = courseMap.get(activeTrack.courseId);
  const activeTrackLearnedLines = activeTrackCourse
    ? activeTrackCourse.lines.filter(
        (l) => progress.learnedLines[lineKey(activeTrackCourse.id, l.id)]
      ).length
    : 0;
  const activeTrackOpeningPct = activeTrackCourse
    ? Math.round((activeTrackLearnedLines / Math.max(1, activeTrackCourse.lines.length)) * 100)
    : 0;
  const activeTrackPlansDone = activeTrack.plans.filter((p) => completedMgSet.has(p.id)).length;
  const activeTrackEndgamesDone = activeTrack.endgameIds.filter((id) =>
    completedEgSet.has(id)
  ).length;

  return (
    <div className="max-w-[1260px] mx-auto px-3 sm:px-8 pt-5 sm:pt-8 pb-10 sm:pb-12 space-y-6 sm:space-y-7">
      {/* Clean Heading + Overall Progress */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="font-nunito text-2xl sm:text-[42px] font-extrabold tracking-tight text-white">
          {t('Jalur Belajar Catur', 'Chess Learning Path')}
        </h1>
        <div className="max-w-md mx-auto space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-violet-500 transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span>
              {totalPathDone}/{totalPathSteps} {t('modul selesai', 'modules completed')}
            </span>
            <span>{overallPct}%</span>
          </div>
        </div>
      </div>

      {/* Top Navigation Switcher: Opening Tracks (Connected) | General Middlegame | General Endgame */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        {(
          [
            {
              id: 'tracks' as const,
              piece: 'pawn' as NavChessIconName,
              step: t('JALUR TERHUBUNG', 'CONNECTED PATHS'),
              title: t('Jalur Opening → Endgame', 'Opening → Endgame Tracks'),
              done: trackOpeningDoneCount + openingPlansDoneCount,
              total: OPENING_LEARNING_TRACKS.length + ALL_OPENING_PLANS.length,
            },
            {
              id: 'middlegames' as const,
              piece: 'knight' as NavChessIconName,
              step: t('TAKTIK & POLA', 'TACTICS & PATTERNS'),
              title: t('Middlegame Umum', 'General Middlegames'),
              done: generalMgDoneCount,
              total: MIDDLEGAME_CHALLENGES.length,
            },
            {
              id: 'endgames' as const,
              piece: 'king' as NavChessIconName,
              step: t('FUNDAMENTAL', 'FUNDAMENTALS'),
              title: t('Semua Endgame', 'All Endgames'),
              done: egDoneCount,
              total: ENDGAME_CHALLENGES.length,
            },
          ] as const
        ).map((tab) => {
          const active = viewTab === tab.id;
          const pct = Math.round((tab.done / Math.max(1, tab.total)) * 100);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewTab(tab.id)}
              className={`rounded-xl p-3.5 sm:p-4 text-left border transition space-y-2 ${
                active
                  ? 'bg-[#1a1a20] border-violet-500/80 shadow-md'
                  : 'cr-card hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
                  <NavChessIcon name={tab.piece} className="w-4 h-4 text-zinc-300 shrink-0" />
                  {tab.step}
                </span>
                <span className="font-mono text-xs font-bold text-zinc-300 tabular-nums">
                  {tab.done}/{tab.total}
                </span>
              </div>
              <p className="font-nunito font-extrabold text-base sm:text-lg text-white leading-tight">
                {tab.title}
              </p>
              <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-violet-500 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* =================================================================
          TAB 1 (DEFAULT): CONNECTED OPENING -> MIDDLEGAME -> ENDGAME TRACKS
      ================================================================= */}
      {viewTab === 'tracks' && (
        <div className="space-y-6">
          {/* 12 Opening Track Pills */}
          <div className="flex flex-wrap gap-2">
            {OPENING_LEARNING_TRACKS.map((tr) => {
              const c = courseMap.get(tr.courseId);
              if (!c) return null;
              const isSelected = tr.courseId === activeTrack.courseId;
              const plansDone = tr.plans.filter((p) => completedMgSet.has(p.id)).length;
              const egsDone = tr.endgameIds.filter((id) => completedEgSet.has(id)).length;
              const opStarted = c.lines.some((l) => progress.learnedLines[lineKey(c.id, l.id)]) ? 1 : 0;
              const stepDone = opStarted + plansDone + egsDone;
              const stepTotal = 1 + tr.plans.length + tr.endgameIds.length;

              return (
                <button
                  key={tr.courseId}
                  type="button"
                  onClick={() => setSelectedTrackId(tr.courseId)}
                  className={`h-10 px-3 sm:px-3.5 rounded-xl border text-xs font-nunito font-bold flex items-center gap-2 transition ${
                    isSelected
                      ? 'bg-[#222229] border-violet-500 text-white shadow-sm'
                      : 'bg-[#141418] border-zinc-800/90 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full border shrink-0 ${
                      c.color === 'w'
                        ? 'bg-zinc-100 border-zinc-400'
                        : 'bg-zinc-900 border-zinc-500'
                    }`}
                  />
                  <span className="truncate">{c.title}</span>
                  <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                    {stepDone}/{stepTotal}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Connected 3-Step Vertical Roadmap for the Selected Opening */}
          {activeTrackCourse && (
            <div className="space-y-6">
              {/* STEP 1: OPENING */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="size-7 rounded-lg bg-violet-600/20 border border-violet-500/50 text-violet-300 font-mono text-xs font-black flex items-center justify-center shrink-0">
                      1
                    </span>
                    <h2 className="font-nunito font-extrabold text-base sm:text-lg text-white">
                      {t('Pembukaan', 'Opening')} · {activeTrackCourse.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    {activeTrackLearnedLines}/{activeTrackCourse.lines.length} {t('line', 'lines')}
                  </span>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectCourse(activeTrackCourse)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCourse(activeTrackCourse);
                    }
                  }}
                  className="cr-card group rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center cursor-pointer"
                >
                  <div className="size-28 sm:size-32 shrink-0">
                    <MiniBoard
                      fen={activeTrackCourse.previewFen}
                      orientation={activeTrackCourse.color}
                      theme={settings.boardTheme}
                      pieceStyle={settings.pieceStyle}
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2.5 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="cr-badge-crimson h-4 px-1.5 rounded text-[9px] font-black uppercase inline-flex items-center tracking-wide">
                        {activeTrackCourse.eco}
                      </span>
                      <span className="font-nunito text-xs font-bold text-zinc-300">
                        {translateColor(activeTrackCourse.color, lang)}
                      </span>
                    </div>
                    <h3 className="font-nunito font-extrabold text-lg sm:text-xl text-white group-hover:text-violet-300 transition-colors">
                      {activeTrackCourse.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {isEn ? activeTrack.summaryEn : activeTrack.summaryId}
                    </p>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="flex-1 max-w-xs space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                          <div
                            className="h-full bg-violet-500 transition-all duration-300"
                            style={{ width: `${activeTrackOpeningPct}%` }}
                          />
                        </div>
                      </div>
                      <span className="px-4 h-9 rounded-lg bg-[#81b64c] group-hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs inline-flex items-center justify-center gap-1.5 shrink-0">
                        {activeTrackLearnedLines > 0
                          ? t('Lanjutkan Opening', 'Continue Opening')
                          : t('Latih Opening', 'Train Opening')}{' '}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* STEP 2: MIDDLEGAME CONTINUATIONS FROM THIS OPENING */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="size-7 rounded-lg bg-emerald-600/20 border border-emerald-500/50 text-emerald-300 font-mono text-xs font-black flex items-center justify-center shrink-0">
                      2
                    </span>
                    <h2 className="font-nunito font-extrabold text-base sm:text-lg text-white">
                      {t(
                        `Lanjutan Middlegame · ${activeTrackCourse.title}`,
                        `Middlegame Plans · ${activeTrackCourse.title}`
                      )}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    {activeTrackPlansDone}/{activeTrack.plans.length} {t('selesai', 'completed')}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                  {activeTrack.plans.map((plan, idx) => {
                    const ch =
                      localizedPlanChallenges.get(plan.id)?.challenge ??
                      buildOpeningPlanChallenge(plan, lang);
                    const done = completedMgSet.has(plan.id);
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => openMiddlegameById(plan.id)}
                        className="cr-card group rounded-xl p-3 flex flex-col justify-between gap-3 text-left"
                      >
                        <div className="flex gap-3 items-start">
                          <div className="size-24 shrink-0">
                            <MiniBoard
                              fen={ch.fen}
                              orientation={plan.color}
                              theme={settings.boardTheme}
                              pieceStyle={settings.pieceStyle}
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase">
                                {t(`Rencana #${idx + 1}`, `Plan #${idx + 1}`)} · {plan.rating} Elo
                              </span>
                              {done && (
                                <span className="w-4.5 h-4.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                            <h3 className="font-nunito font-extrabold text-sm text-zinc-100 group-hover:text-white leading-snug line-clamp-2">
                              {ch.title}
                            </h3>
                            <p className="text-[11px] font-mono text-zinc-500 line-clamp-2">
                              {formatOpeningMovesPgn(plan.openingMoves)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1.5 border-t border-zinc-800/70 text-xs">
                          <span className="text-zinc-500 font-mono text-[11px]">
                            {t('Belajar · Latihan · Arena', 'Learn · Practice · Arena')}
                          </span>
                          <span className="font-nunito font-bold text-zinc-200 group-hover:text-white inline-flex items-center gap-1">
                            {done ? t('Ulangi', 'Review') : t('Latih', 'Train')}{' '}
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 3: TYPICAL ENDGAMES FROM THIS STRUCTURE */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="size-7 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-300 font-mono text-xs font-black flex items-center justify-center shrink-0">
                      3
                    </span>
                    <h2 className="font-nunito font-extrabold text-base sm:text-lg text-white">
                      {t(
                        `Endgame Khas · ${activeTrackCourse.title}`,
                        `Typical Endgames · ${activeTrackCourse.title}`
                      )}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    {activeTrackEndgamesDone}/{activeTrack.endgameIds.length}{' '}
                    {t('selesai', 'completed')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {activeTrack.endgameIds.map((egId) => {
                    const eg = endgameMap.get(egId);
                    if (!eg) return null;
                    const done = completedEgSet.has(eg.id);
                    return (
                      <button
                        key={eg.id}
                        type="button"
                        onClick={() =>
                          onOpenEndgame ? onOpenEndgame(eg.id) : onNavigate('endgames')
                        }
                        className="cr-card group rounded-xl p-2.5 flex gap-3 text-left"
                      >
                        <div className="size-24 shrink-0">
                          <MiniBoard
                            fen={eg.fen}
                            orientation={eg.color}
                            theme={settings.boardTheme}
                            pieceStyle={settings.pieceStyle}
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div>
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="font-mono text-[11px] text-zinc-400">
                                {eg.rating} Elo · {translateEndgameCategory(eg.category, lang)}
                              </span>
                              {done && (
                                <span className="w-4.5 h-4.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                            <p className="font-nunito font-extrabold text-sm text-zinc-100 group-hover:text-white mt-1 line-clamp-2 leading-snug">
                              {eg.title}
                            </p>
                          </div>
                          <span className="font-nunito font-bold text-xs text-zinc-400 group-hover:text-white inline-flex items-center gap-1">
                            {done ? t('Selesai', 'Completed') : t('Latih', 'Train')}{' '}
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================
          TAB 2: GENERAL MIDDLEGAME DRILLS (42 TACTICAL & POSITIONAL DRILLS)
      ================================================================= */}
      {viewTab === 'middlegames' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <h2 className="font-nunito font-extrabold text-lg text-white">
                {t('Middlegame Umum', 'General Middlegames')} ({generalMgDoneCount}/
                {MIDDLEGAME_CHALLENGES.length})
              </h2>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#1c1c20] border border-zinc-800 font-mono text-xs font-bold text-zinc-200">
                {progress.middlegameRating ?? 800} Elo
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('books')}
                className="cr-soft-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-xs"
              >
                {t('Buku Strategi Middlegame', 'Middlegame Strategy Books')}
              </button>
              <button
                type="button"
                onClick={() => setViewTab('endgames')}
                className="cr-soft-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5"
              >
                {t('Lanjut ke Endgame', 'Continue to Endgame')}{' '}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMgCategoryFilter('all')}
              className={`h-8 px-3 rounded-lg text-xs font-nunito font-bold transition ${
                mgCategoryFilter === 'all'
                  ? 'bg-violet-600 text-white'
                  : 'bg-[#151519] border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {t('Semua', 'All')} ({MIDDLEGAME_CHALLENGES.length})
            </button>
            {MG_CATEGORIES.map((cat) => {
              const cnt = MIDDLEGAME_CHALLENGES.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMgCategoryFilter(cat)}
                  className={`h-8 px-3 rounded-lg text-xs font-nunito font-bold transition ${
                    mgCategoryFilter === cat
                      ? 'bg-violet-600 text-white'
                      : 'bg-[#151519] border border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {translateMiddlegameCategory(cat, lang)} ({cnt})
                </button>
              );
            })}
          </div>

          {MG_CATEGORIES.filter((cat) => mgCategoryFilter === 'all' || mgCategoryFilter === cat).map(
            (cat) => {
              const items = localizedMiddlegames
                .filter((c) => c.category === cat)
                .sort((a, b) => a.rating - b.rating);
              return (
                <div key={cat} className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 px-0.5">
                    {translateMiddlegameCategory(cat, lang)} · {items.length}{' '}
                    {t('posisi', 'positions')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {items.map((c) => {
                      const done = completedMgSet.has(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => openMiddlegameById(c.id)}
                          className="cr-card group rounded-xl p-2.5 flex gap-3 text-left"
                        >
                          <div className="size-24 shrink-0">
                            <MiniBoard
                              fen={c.fen}
                              orientation={c.color}
                              theme={settings.boardTheme}
                              pieceStyle={settings.pieceStyle}
                            />
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                            <div>
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-mono text-[11px] text-zinc-400">
                                  {c.rating} Elo · {translateColor(c.color, lang)}
                                </span>
                                {done && (
                                  <span
                                    title={t('Selesai', 'Completed')}
                                    className="w-4.5 h-4.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"
                                  >
                                    <Check className="w-3 h-3" />
                                  </span>
                                )}
                              </div>
                              <p className="font-nunito font-extrabold text-sm text-zinc-100 group-hover:text-white mt-1 line-clamp-2 leading-snug">
                                {c.title}
                              </p>
                            </div>
                            <span className="font-nunito font-bold text-xs text-zinc-400 group-hover:text-white inline-flex items-center gap-1">
                              {done ? t('Selesai', 'Completed') : t('Mainkan', 'Play')}{' '}
                              <ArrowRight className="w-3 h-3" />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }
          )}
        </div>
      )}

      {/* =================================================================
          TAB 3: ALL ENDGAME FUNDAMENTALS (32 CHALLENGES)
      ================================================================= */}
      {viewTab === 'endgames' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <h2 className="font-nunito font-extrabold text-lg text-white">
                {t('Semua Endgame', 'All Endgames')} ({egDoneCount}/{ENDGAME_CHALLENGES.length})
              </h2>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#1c1c20] border border-zinc-800 font-mono text-xs font-bold text-zinc-200">
                {progress.endgameRating} Elo
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('endgames')}
              className="cr-violet-btn h-9 px-4 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5"
            >
              {t('Buka Endgame Trainer', 'Open Endgame Trainer')}{' '}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setEgCategoryFilter('all')}
              className={`h-8 px-3 rounded-lg text-xs font-nunito font-bold transition ${
                egCategoryFilter === 'all'
                  ? 'bg-violet-600 text-white'
                  : 'bg-[#151519] border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {t('Semua', 'All')} ({ENDGAME_CHALLENGES.length})
            </button>
            {EG_CATEGORIES.map((cat) => {
              const cnt = ENDGAME_CHALLENGES.filter((e) => e.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEgCategoryFilter(cat)}
                  className={`h-8 px-3 rounded-lg text-xs font-nunito font-bold transition ${
                    egCategoryFilter === cat
                      ? 'bg-violet-600 text-white'
                      : 'bg-[#151519] border border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {translateEndgameCategory(cat, lang)} ({cnt})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[...localizedEndgames]
              .filter((eg) => egCategoryFilter === 'all' || eg.category === egCategoryFilter)
              .sort((a, b) => a.rating - b.rating)
              .map((eg) => {
                const done = completedEgSet.has(eg.id);
                return (
                  <button
                    key={eg.id}
                    type="button"
                    onClick={() => (onOpenEndgame ? onOpenEndgame(eg.id) : onNavigate('endgames'))}
                    className="cr-card group rounded-xl p-2.5 flex gap-3 text-left"
                  >
                    <div className="size-24 shrink-0">
                      <MiniBoard
                        fen={eg.fen}
                        orientation={eg.color}
                        theme={settings.boardTheme}
                        pieceStyle={settings.pieceStyle}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-mono text-[11px] text-zinc-400">
                            {eg.rating} Elo · {translateEndgameCategory(eg.category, lang)}
                          </span>
                          {done && (
                            <span
                              title={t('Selesai', 'Completed')}
                              className="w-4.5 h-4.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"
                            >
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <p className="font-nunito font-extrabold text-sm text-zinc-100 group-hover:text-white mt-1 line-clamp-2 leading-snug">
                          {eg.title}
                        </p>
                      </div>
                      <span className="font-nunito font-bold text-xs text-zinc-400 group-hover:text-white inline-flex items-center gap-1">
                        {done ? t('Selesai', 'Completed') : t('Mainkan', 'Play')}{' '}
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
