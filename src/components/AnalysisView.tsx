import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Cpu,
  Database,
  Download,
  FileDown,
  FlipVertical,
  History,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Square,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AppSettings,
  EngineLine,
  GameReviewSummary,
  PieceColor,
  ReviewedMove,
  SavedGameReview,
  UserProgress,
} from '../types/chess';
import { ChessBoard, type BoardArrow, type BoardBadge } from './ChessBoard';
import { CapturedBar } from './CapturedBar';
import { OpenChessLogo } from './OpenChessLogo';
import { SettingsModal } from './SettingsModal';
import confetti from 'canvas-confetti';
import { ClassificationBadge } from './ClassificationBadge';
import {
  formatEvalScore,
  streamStockfishAnalysis,
  subscribeEngineStatus,
  type EngineStatus,
} from '../lib/engine';
import {
  CLASSIFICATION_META,
  CLASSIFICATION_ORDER,
  cpToWhiteWinPct,
  exportAnnotatedPgn,
  runFullGameReview,
} from '../lib/gameReview';
import {
  fetchChessComUserGames,
  fetchLichessExplorer,
  fetchLichessUserGames,
  type ExplorerResult,
  type ImportedUserGame,
} from '../lib/lichess';
import { playChessSound, playSoundForMove } from '../lib/sound';
import { getSavedChessComUser, setSavedChessComUser } from '../lib/storage';
import { translateClassification, translateColor } from '../lib/i18n';

interface AnalysisViewProps {
  settings: AppSettings;
  progress?: UserProgress;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreBackup?: (data: { progress?: UserProgress; settings?: AppSettings }) => void;
  initialPgn?: string;
  onSaveReviewedGame?: (entry: SavedGameReview) => void;
  onDeleteReviewedGame?: (id: string) => void;
}

// Famous real Opera Game (Paul Morphy 1858) — features real piece sacrifices (Brilliant/Great), Best moves, and Blunders!
const SAMPLE_GAME_PGN = `[White "Paul Morphy"]
[Black "Duke Karl & Count Isouard"]
[WhiteElo "2690"]
[BlackElo "1850"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#`;

interface BoardPlayers {
  white: string;
  whiteRating?: number;
  black: string;
  blackRating?: number;
}

function parsePlayersFromPgn(pgn: string): BoardPlayers | null {
  const getTag = (tag: string): string | undefined => {
    const m = pgn.match(new RegExp(`\\[${tag}\\s+"([^"]+)"\\]`));
    return m?.[1]?.trim();
  };
  const white = getTag('White');
  const black = getTag('Black');
  if (!white && !black) return null;
  const wEloRaw = getTag('WhiteElo');
  const bEloRaw = getTag('BlackElo');
  const wElo = wEloRaw && /^\d+$/.test(wEloRaw) ? parseInt(wEloRaw, 10) : undefined;
  const bElo = bEloRaw && /^\d+$/.test(bEloRaw) ? parseInt(bEloRaw, 10) : undefined;
  return {
    white: white && white !== '?' ? white : '',
    whiteRating: wElo,
    black: black && black !== '?' ? black : '',
    blackRating: bElo,
  };
}

function formatClockSeconds(totalSec: number): string {
  const clamped = Math.max(0, totalSec);
  if (clamped < 20) {
    const secs = Math.floor(clamped);
    const tenths = Math.floor((clamped - secs) * 10);
    return `0:${String(secs).padStart(2, '0')}.${tenths}`;
  }
  const rounded = Math.ceil(clamped);
  const h = Math.floor(rounded / 3600);
  const m = Math.floor((rounded % 3600) / 60);
  const s = rounded % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

function parseClockStringToSeconds(raw: string): number | null {
  const parts = raw.trim().split(':');
  if (parts.length < 2 || parts.length > 3) return null;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => Number.isNaN(n))) return null;
  if (nums.length === 3) return nums[0] * 3600 + nums[1] * 60 + nums[2];
  return nums[0] * 60 + nums[1];
}

function parseClockTimelineFromPgn(
  pgn: string,
  loadedChess: Chess,
  movesHist: string[]
): Array<{ w: string | null; b: string | null }> {
  // 1. Parse [TimeControl "..."] base time (skip daily games with '/')
  let baseClock: string | null = null;
  const tcMatch = pgn.match(/\[TimeControl\s+"([^"]+)"\]/);
  if (tcMatch && tcMatch[1] && !tcMatch[1].includes('/') && tcMatch[1] !== '-') {
    const baseSec = parseInt(tcMatch[1].split('+')[0], 10);
    if (!Number.isNaN(baseSec) && baseSec > 0) {
      baseClock = formatClockSeconds(baseSec);
    }
  }

  // 2. Map FEN -> [%clk ...] from chess.js parsed comments
  const commentByFen = new Map<string, string>();
  try {
    for (const c of loadedChess.getComments()) {
      const m = c.comment.match(/\[%clk\s+([0-9:.]+)\]/);
      if (m && m[1]) {
        const sec = parseClockStringToSeconds(m[1]);
        if (sec !== null) {
          commentByFen.set(c.fen, formatClockSeconds(sec));
        }
      }
    }
  } catch {
    // ignore
  }

  // Also fallback regex scan if duplicate FENs occurred in long games
  const rawClkMatches = [...pgn.matchAll(/\[%clk\s+([0-9:.]+)\]/g)].map((m) => {
    const sec = parseClockStringToSeconds(m[1]);
    return sec !== null ? formatClockSeconds(sec) : null;
  });

  const hasAnyClock = baseClock !== null || commentByFen.size > 0 || rawClkMatches.some(Boolean);
  if (!hasAnyClock) return [];

  const timeline: Array<{ w: string | null; b: string | null }> = [
    { w: baseClock, b: baseClock },
  ];

  const replay = new Chess();
  let curW = baseClock;
  let curB = baseClock;

  for (let i = 0; i < movesHist.length; i++) {
    const mv = replay.move(movesHist[i]);
    if (!mv) break;
    const clk =
      rawClkMatches.length === movesHist.length
        ? rawClkMatches[i]
        : commentByFen.get(replay.fen()) ?? rawClkMatches[i] ?? null;
    if (mv.color === 'w' && clk) curW = clk;
    if (mv.color === 'b' && clk) curB = clk;
    timeline.push({ w: curW, b: curB });
  }

  return timeline;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({
  settings,
  progress,
  onUpdateSettings,
  onRestoreBackup,
  initialPgn,
  onSaveReviewedGame,
  onDeleteReviewedGame,
}) => {
  const [moves, setMoves] = useState<string[]>([]);
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);
  const [clockTimeline, setClockTimeline] = useState<Array<{ w: string | null; b: string | null }>>([]);
  const [cursor, setCursor] = useState(0);
  const [customStartFen, setCustomStartFen] = useState<string | null>(null);
  const [orientation, setOrientation] = useState<PieceColor>('w');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showImporter, setShowImporter] = useState(true);
  const [engineStatus, setEngineStatus] = useState<{
    flavor: 'full' | 'lite';
    status: EngineStatus;
  }>({
    flavor: settings.engineFlavor ?? 'lite',
    status: 'idle',
  });

  const [rightTab, setRightTab] = useState<'review' | 'engine' | 'explorer'>('review');
  const [engineEnabled, setEngineEnabled] = useState(true);
  const [engineResult, setEngineResult] = useState<{ fen: string; lines: EngineLine[] }>({
    fen: '',
    lines: [],
  });
  const [engineBusy, setEngineBusy] = useState(false);

  const [explorerSource, setExplorerSource] = useState<'lichess' | 'masters'>('lichess');
  const [explorerData, setExplorerData] = useState<ExplorerResult | null>(null);
  const [explorerLoading, setExplorerLoading] = useState(false);

  // Real Stockfish 19 Game Review state (Exact 2-Stage Chess.com UX: 'summary' -> 'walkthrough')
  const [review, setReview] = useState<GameReviewSummary | null>(null);
  const [reviewStage, setReviewStage] = useState<'summary' | 'walkthrough'>('summary');
  const [reviewDepth, setReviewDepth] = useState<14 | 16 | 18>(14);
  const [reviewRunning, setReviewRunning] = useState(false);
  const [reviewProgress, setReviewProgress] = useState<{ done: number; total: number }>({
    done: 0,
    total: 0,
  });
  const [showBestMoveArrow, setShowBestMoveArrow] = useState(true);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [fastForwardTarget, setFastForwardTarget] = useState<number | null>(null);
  const [bestMovePreview, setBestMovePreview] = useState(false);
  const [showMovesPlayback, setShowMovesPlayback] = useState<{
    steps: Array<{ fen: string; san: string; from: string; to: string }>;
    stepIdx: number;
    label: string;
  } | null>(null);
  // Chess.com-style Variation Branch ("what-if" exploration on board WITHOUT resetting Game Review!)
  const [variationBranch, setVariationBranch] = useState<{
    branchPly: number;
    baseFen: string;
    steps: Array<{
      san: string;
      from: string;
      to: string;
      fen: string;
      captured?: string;
      promotion?: string;
    }>;
    stepCursor: number; // 1..steps.length
  } | null>(null);
  const activeMoveRowRef = useRef<HTMLDivElement | null>(null);
  const moveSheetContainerRef = useRef<HTMLDivElement | null>(null);
  // Interactive Chess.com Diamond "Coba Ulang Kesalahan (Retry Mistakes)" guided drill!
  const [retrySideFilter, setRetrySideFilter] = useState<'all' | 'w' | 'b'>('all');
  const [retryMode, setRetryMode] = useState<{
    queue: ReviewedMove[];
    index: number;
    solvedCount: number;
    hintLevel: 0 | 1 | 2;
    move: ReviewedMove;
    status: 'waiting' | 'solved' | 'wrong' | 'finished';
    playedFen?: string;
    playedLast?: { from: string; to: string };
    msg: string;
  } | null>(null);
  const skipClearRetryRef = useRef(false);
  const reviewSignalRef = useRef<{ aborted: boolean }>({ aborted: false });

  // Import state (Chess.com / Lichess + PGN/FEN)
  const [importSource, setImportSource] = useState<'chesscom' | 'lichess' | 'pgn'>('chesscom');
  const [accountUsername, setAccountUsername] = useState<string>(() => {
    try {
      return getSavedChessComUser();
    } catch {
      return '';
    }
  });
  const [fetchedGames, setFetchedGames] = useState<ImportedUserGame[]>([]);
  const [fetchingGames, setFetchingGames] = useState(false);
  const [players, setPlayers] = useState<BoardPlayers>({ white: '', black: '' });
  const whiteName = players.white || translateColor('w', lang);
  const blackName = players.black || translateColor('b', lang);
  const [activeGameHeader, setActiveGameHeader] = useState<string | null>(null);
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    return subscribeEngineStatus((status, flavor) => setEngineStatus({ status, flavor }));
  }, []);

  // Auto-collapse importer when a game is loaded & reviewed so summary stays front and center
  useEffect(() => {
    if (moves.length > 0 && (review || reviewRunning)) {
      setShowImporter(false);
    }
  }, [moves.length, review, reviewRunning]);

  const keyMoments = useMemo(() => {
    if (!review) return [];
    const flagged = review.moves.filter(
      (m) =>
        m.isKeyMoment ||
        ['brilliant', 'great', 'blunder', 'miss', 'mistake'].includes(m.classification)
    );
    return flagged.length > 0 ? flagged : review.moves.slice(0, 1);
  }, [review]);

  // Dynamic Chess.com-style Coach summary line for Screen 1 (Summary Overview)
  const summaryCoachTakeaway = useMemo(() => {
    if (!review || review.moves.length === 0) return '';
    const totalBrilliants = review.counts.w.brilliant + review.counts.b.brilliant;
    const totalBlunders = review.counts.w.blunder + review.counts.b.blunder;
    const totalMisses = review.counts.w.miss + review.counts.b.miss;
    const openingMoves = review.moves.filter((m) => m.openingName);
    const openingTitle = openingMoves[openingMoves.length - 1]?.openingName;
    if (totalBrilliants > 0) {
      return isEn
        ? `Incredible! There ${
            totalBrilliants === 1 ? 'is 1 Brilliant move' : `are ${totalBrilliants} Brilliant moves`
          } in this game. Click Start Review to explore the key moments!`
        : `Luar biasa! Ada ${totalBrilliants} langkah Brilian di partai ini. Klik Mulai Ulasan untuk menelusuri momen-momen kuncinya!`;
    }
    if (totalBlunders > 0 || totalMisses > 0) {
      return isEn
        ? `A dramatic game with ${totalBlunders + totalMisses} critical moments (${totalBlunders} ${
            totalBlunders === 1 ? 'blunder' : 'blunders'
          }, ${totalMisses} ${totalMisses === 1 ? 'miss' : 'misses'}). Let's break them down one by one!`
        : `Partai penuh drama dengan ${totalBlunders + totalMisses} momen kritis (${totalBlunders} blunder, ${totalMisses} terlewat). Mari bedah satu per satu!`;
    }
    if (openingTitle) {
      return isEn
        ? `A solid ${openingTitle} game! Accuracy: ${whiteName} ${review.whiteAccuracy.toFixed(
            1
          )}% vs ${blackName} ${review.blackAccuracy.toFixed(1)}%.`
        : `Partai ${openingTitle} yang solid! Akurasi ${whiteName} ${review.whiteAccuracy.toFixed(
            1
          )}% vs ${blackName} ${review.blackAccuracy.toFixed(1)}%.`;
    }
    return isEn
      ? `A fairly balanced game (${review.whiteAccuracy.toFixed(1)}% vs ${review.blackAccuracy.toFixed(
          1
        )}%). Click Start Review to inspect key moves.`
      : `Permainan cukup seimbang (${review.whiteAccuracy.toFixed(1)}% vs ${review.blackAccuracy.toFixed(
          1
        )}%). Klik Mulai Ulasan untuk memeriksa langkah penting.`;
  }, [review, whiteName, blackName, isEn]);

  const detectedOpeningName = useMemo(() => {
    if (!review) return null;
    for (let i = review.moves.length - 1; i >= 0; i--) {
      if (review.moves[i].openingName) return review.moves[i].openingName!;
    }
    return null;
  }, [review]);

  const stopAllPlayback = () => {
    setAutoPlaying(false);
    setFastForwardTarget(null);
    setShowMovesPlayback(null);
    setBestMovePreview(false);
    setVariationBranch(null);
  };

  // Play accurate chess sound (checkmate / stalemate / check / promote / castle / capture / move) for main-line ply
  const playSoundAtMainPly = (targetPly: number) => {
    if (targetPly <= 0 || targetPly > moves.length) return;
    try {
      const ch = new Chess(customStartFen || undefined);
      let lastMv = null;
      for (let i = 0; i < targetPly; i++) {
        lastMv = ch.move(moves[i]);
        if (!lastMv) break;
      }
      if (lastMv) {
        playSoundForMove(ch, lastMv, settings.soundEnabled);
      }
    } catch {
      playChessSound('move', settings.soundEnabled);
    }
  };

  // Exact Chess.com green "Selanjutnya" button: fast-forward smoothly until the next Key Moment!
  const handleNextKeyMomentFastForward = () => {
    if (!review || moves.length === 0) return;
    setAutoPlaying(false);
    setShowMovesPlayback(null);
    setBestMovePreview(false);
    setRetryMode(null);

    // If already fast-forwarding, snap straight to target immediately
    if (fastForwardTarget !== null) {
      const snap = fastForwardTarget;
      setFastForwardTarget(null);
      setCursor(snap);
      return;
    }

    const nextKm = keyMoments.find((m) => m.ply > cursor);
    const targetPly = nextKm
      ? nextKm.ply
      : cursor < moves.length
      ? moves.length
      : keyMoments[0]?.ply ?? 0;

    if (targetPly <= cursor) {
      setCursor(targetPly);
      return;
    }
    if (targetPly - cursor === 1) {
      setCursor(targetPly);
      playChessSound('move', settings.soundEnabled);
      return;
    }
    setFastForwardTarget(targetPly);
  };

  // Start Chess.com "Tunjukkan" (Show Moves) animated Stockfish best continuation on the board
  const handleToggleShowMoves = () => {
    if (showMovesPlayback) {
      setShowMovesPlayback(null);
      return;
    }
    if (!currentReviewedMove) return;
    setAutoPlaying(false);
    setFastForwardTarget(null);
    setBestMovePreview(false);
    setRetryMode(null);

    const playedIsBest = currentReviewedMove.uci === currentReviewedMove.bestMoveUci;
    const startFen = playedIsBest ? currentReviewedMove.fenAfter : currentReviewedMove.fenBefore;
    const ucis =
      currentReviewedMove.bestLineUci && currentReviewedMove.bestLineUci.length > 0
        ? currentReviewedMove.bestLineUci
        : currentReviewedMove.bestMoveUci
        ? [currentReviewedMove.bestMoveUci]
        : [];
    if (ucis.length === 0) return;

    const ch = new Chess(startFen);
    const steps: Array<{ fen: string; san: string; from: string; to: string }> = [];
    for (const u of ucis.slice(0, 6)) {
      if (!u || u.length < 4 || ch.isGameOver()) break;
      try {
        const mv = ch.move({
          from: u.slice(0, 2),
          to: u.slice(2, 4),
          promotion: u[4] || undefined,
        });
        if (!mv) break;
        steps.push({ fen: ch.fen(), san: mv.san, from: mv.from, to: mv.to });
      } catch {
        break;
      }
    }
    if (steps.length === 0) return;
    playChessSound('move', settings.soundEnabled);
    setShowMovesPlayback({
      steps,
      stepIdx: 0,
      label: playedIsBest
        ? t(
            `Lanjutan terbaik setelah ${currentReviewedMove.san}`,
            `Best continuation after ${currentReviewedMove.san}`
          )
        : t(
            `Lanjutan terbaik jika ${currentReviewedMove.bestMoveSan}`,
            `Best continuation if ${currentReviewedMove.bestMoveSan}`
          ),
    });
  };

  const allMistakes = useMemo(() => {
    if (!review) return [];
    return review.moves.filter(
      (m) =>
        ['blunder', 'mistake', 'miss'].includes(m.classification) &&
        Boolean(m.bestMoveUci) &&
        m.bestMoveUci !== m.uci
    );
  }, [review]);

  const whiteMistakes = useMemo(
    () => allMistakes.filter((m) => m.color === 'w'),
    [allMistakes]
  );
  const blackMistakes = useMemo(
    () => allMistakes.filter((m) => m.color === 'b'),
    [allMistakes]
  );

  // Auto-select user's own color for Retry Mistakes when players match accountUsername
  useEffect(() => {
    if (!review) return;
    const uname = accountUsername.trim().toLowerCase();
    if (uname && players.white.toLowerCase() === uname && whiteMistakes.length > 0) {
      setRetrySideFilter('w');
    } else if (uname && players.black.toLowerCase() === uname && blackMistakes.length > 0) {
      setRetrySideFilter('b');
    } else {
      setRetrySideFilter('all');
    }
  }, [review, accountUsername, players.white, players.black, whiteMistakes.length, blackMistakes.length]);

  const startRetryQueue = (queue: ReviewedMove[]) => {
    if (queue.length === 0) return;
    stopAllPlayback();
    setReviewStage('walkthrough');
    const first = queue[0];
    skipClearRetryRef.current = true;
    setRightTab('review');
    setOrientation(first.color);
    setCursor(first.ply);
    setRetryMode({
      queue,
      index: 0,
      solvedCount: 0,
      hintLevel: 0,
      move: first,
      status: 'waiting',
      msg: t(
        `Di game kamu main ${first.san} (${translateClassification(
          first.classification,
          lang
        )}). Cari langkah terbaik Stockfish 19 di papan!`,
        `In the game you played ${first.san} (${translateClassification(
          first.classification,
          lang
        )}). Find Stockfish 19's best move on the board!`
      ),
    });
  };

  const advanceRetryQueue = () => {
    if (!retryMode) return;
    const nextIdx = retryMode.index + 1;
    if (nextIdx >= retryMode.queue.length) {
      setRetryMode({
        ...retryMode,
        status: 'finished',
        msg: t(
          `Selesai! Kamu berhasil memperbaiki ${retryMode.solvedCount} dari ${retryMode.queue.length} kesalahan di partai ini.`,
          `Done! You successfully fixed ${retryMode.solvedCount} of ${retryMode.queue.length} mistakes in this game.`
        ),
      });
      return;
    }
    const nextMove = retryMode.queue[nextIdx];
    skipClearRetryRef.current = true;
    setOrientation(nextMove.color);
    setCursor(nextMove.ply);
    setRetryMode({
      ...retryMode,
      index: nextIdx,
      hintLevel: 0,
      move: nextMove,
      status: 'waiting',
      playedFen: undefined,
      playedLast: undefined,
      msg: t(
        `Di game kamu main ${nextMove.san} (${translateClassification(
          nextMove.classification,
          lang
        )}). Temukan langkah terbaik penggantinya!`,
        `In the game you played ${nextMove.san} (${translateClassification(
          nextMove.classification,
          lang
        )}). Find the best move instead!`
      ),
    });
  };

  const handleExportAnnotatedPgn = () => {
    if (!review) return;
    const detectedOpening = [...review.moves].reverse().find((m) => m.openingName)?.openingName;
    const pgn = exportAnnotatedPgn(review, activeGameHeader || 'OpenChess Game Review', lang, {
      white: whiteName,
      black: blackName,
      whiteRating: players.whiteRating,
      blackRating: players.blackRating,
      openingName: detectedOpening,
    });
    const blob = new Blob([pgn], { type: 'application/x-chess-pgn' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openchess-review-${new Date().toISOString().slice(0, 10)}.pgn`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(t('PGN beranotasi berhasil diunduh!', 'Annotated PGN downloaded!'));
    setTimeout(() => setStatusMsg(null), 2200);
  };

  const buildCurrentSharePgn = (moveList: string[]): string => {
    if (moveList.length === 0) return '';
    const headerLines: string[] = [];
    if (players.white) headerLines.push(`[White "${players.white}"]`);
    if (players.black) headerLines.push(`[Black "${players.black}"]`);
    if (players.whiteRating) headerLines.push(`[WhiteElo "${players.whiteRating}"]`);
    if (players.blackRating) headerLines.push(`[BlackElo "${players.blackRating}"]`);
    if (customStartFen) headerLines.push(`[FEN "${customStartFen}"]`);
    const body = moveList
      .map((san, idx) => (idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ${san}` : san))
      .join(' ');
    return headerLines.length > 0 ? `${headerLines.join('\n')}\n\n${body}` : body;
  };

  const handleShareLink = () => {
    try {
      const url = new URL('/analysis', window.location.origin);
      const compactPgn = buildCurrentSharePgn(moves);
      if (compactPgn && compactPgn.length <= 2400) {
        url.searchParams.set('pgn', compactPgn);
      } else {
        url.searchParams.set('fen', currentFen);
      }
      navigator.clipboard.writeText(url.toString()).catch(() => {});
      setStatusMsg(t('Link game disalin!', 'Share link copied!'));
      setTimeout(() => setStatusMsg(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleFetchAccountGames = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = accountUsername.trim();
    if (!clean) return;
    setImportError(null);
    setFetchingGames(true);
    try {
      try {
        setSavedChessComUser(clean);
      } catch {
        // ignore
      }
      const list =
        importSource === 'chesscom'
          ? await fetchChessComUserGames(clean, 15, lang)
          : await fetchLichessUserGames(clean, 15, lang);
      setFetchedGames(list);
      if (list.length === 0) {
        setImportError(
          t(
            `Belum ada pertandingan publik terbaru untuk "${clean}".`,
            `No recent public games found for "${clean}".`
          )
        );
      }
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : t('Gagal mengambil game.', 'Failed to fetch games.')
      );
      setFetchedGames([]);
    } finally {
      setFetchingGames(false);
    }
  };

  const handleSelectFetchedGame = (g: ImportedUserGame) => {
    setOrientation(g.userColor);
    const nextPlayers: BoardPlayers = {
      white: g.white || '',
      whiteRating: g.whiteRating,
      black: g.black || '',
      blackRating: g.blackRating,
    };
    const wLabel = nextPlayers.white || translateColor('w', lang);
    const bLabel = nextPlayers.black || translateColor('b', lang);
    setPlayers(nextPlayers);
    setActiveGameHeader(
      `${wLabel}${nextPlayers.whiteRating ? ` (${nextPlayers.whiteRating})` : ''} vs ${bLabel}${
        nextPlayers.blackRating ? ` (${nextPlayers.blackRating})` : ''
      }`
    );
    setImportInput(g.pgn);
    loadPgnOrFen(g.pgn || g.movesSan.join(' '), true, nextPlayers);
  };

  const cancelOngoingReview = () => {
    reviewSignalRef.current.aborted = true;
    setReviewRunning(false);
  };

  const loadPgnOrFen = (raw: string, autoReview = false, explicitPlayers?: BoardPlayers) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    cancelOngoingReview();
    setImportError(null);
    setReview(null);

    if (trimmed.split(' ').length >= 4 && trimmed.includes('/') && !trimmed.includes('1.')) {
      try {
        const test = new Chess(trimmed);
        // Reject illegal FENs where the opponent's king is already in check (would allow king capture!)
        const hasKingCapture = test.moves({ verbose: true }).some((m) => m.captured === 'k');
        if (hasKingCapture) {
          setImportError(
            t(
              'FEN tidak legal: Raja lawan sudah dalam kondisi skak pada giliran jalan.',
              'Illegal FEN: Opponent king is already in check on side to move.'
            )
          );
          return;
        }
        setMoves([]);
        setClockTimeline([]);
        setVariationBranch(null);
        setCursor(0);
        setCustomStartFen(test.fen());
        setPlayers({ white: '', black: '' });
        setActiveGameHeader(null);
        setStatusMsg(t('FEN dimuat.', 'FEN loaded.'));
        setTimeout(() => setStatusMsg(null), 1800);
        return;
      } catch {
        // try PGN
      }
    }

    try {
      const ch = new Chess();
      ch.loadPgn(trimmed);
      const hist = ch.history();
      if (hist.length === 0) throw new Error('Empty');
      const parsedPlayers = explicitPlayers ?? parsePlayersFromPgn(trimmed);
      if (parsedPlayers) {
        setPlayers(parsedPlayers);
        const wLabel = parsedPlayers.white || translateColor('w', lang);
        const bLabel = parsedPlayers.black || translateColor('b', lang);
        setActiveGameHeader(
          `${wLabel}${parsedPlayers.whiteRating ? ` (${parsedPlayers.whiteRating})` : ''} vs ${bLabel}${
            parsedPlayers.blackRating ? ` (${parsedPlayers.blackRating})` : ''
          }`
        );
      } else {
        setPlayers({ white: '', black: '' });
        setActiveGameHeader(null);
      }
      setCustomStartFen(null);
      setMoves(hist);
      setClockTimeline(parseClockTimelineFromPgn(trimmed, ch, hist));
      setVariationBranch(null);
      setCursor(0);
      setStatusMsg(t(`PGN dimuat (${hist.length} ply).`, `PGN loaded (${hist.length} plies).`));
      setTimeout(() => setStatusMsg(null), 2000);
      if (autoReview) {
        startGameReview(hist, undefined);
      }
    } catch {
      setImportError(t('Format PGN atau FEN tidak valid.', 'Invalid PGN or FEN format.'));
    }
  };

  useEffect(() => {
    if (initialPgn) {
      loadPgnOrFen(initialPgn, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPgn]);

  const startGameReview = async (targetMoves = moves, startFen = customStartFen ?? undefined) => {
    if (targetMoves.length === 0) {
      setImportError(
        t(
          'Mainkan langkah atau tempel PGN terlebih dahulu sebelum Review Game.',
          'Play moves or paste a PGN first before starting Game Review.'
        )
      );
      return;
    }
    cancelOngoingReview();
    const signal = { aborted: false };
    reviewSignalRef.current = signal;
    setRightTab('review');
    setReviewRunning(true);
    setReview(null);
    setReviewProgress({ done: 0, total: targetMoves.length });

    const result = await runFullGameReview(targetMoves, startFen, {
      depth: reviewDepth,
      language: lang,
      signal,
      onProgress: (done, total) => {
        if (!signal.aborted) {
          setReviewProgress({ done, total });
        }
      },
    });

    if (!signal.aborted) {
      setReview(result);
      setReviewRunning(false);
      // Exact Chess.com flow: land on Summary Overview (Screen 1) at move 0 with "Mulai Ulasan" button!
      setReviewStage('summary');
      setCursor(0);
      if (onSaveReviewedGame && targetMoves.length >= 4) {
        const savedPgn = buildCurrentSharePgn(targetMoves);
        if (savedPgn) {
          const detectedOpening = [...result.moves].reverse().find((m) => m.openingName)?.openingName;
          onSaveReviewedGame({
            id: `rev-${Date.now()}-${targetMoves.length}`,
            white: players.white || translateColor('w', lang),
            black: players.black || translateColor('b', lang),
            whiteRating: players.whiteRating,
            blackRating: players.blackRating,
            whiteAccuracy: Math.round(result.whiteAccuracy * 10) / 10,
            blackAccuracy: Math.round(result.blackAccuracy * 10) / 10,
            openingName: detectedOpening,
            movesCount: targetMoves.length,
            pgn: savedPgn,
            savedAt: Date.now(),
          });
        }
      }
    }
  };

  // Keyboard navigation (Left / Right / Home / End) — supports Variation Branch seamlessly!
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (variationBranch) {
          if (variationBranch.stepCursor <= 1) {
            setVariationBranch(null);
          } else {
            setVariationBranch((prev) =>
              prev ? { ...prev, stepCursor: prev.stepCursor - 1 } : null
            );
          }
          playChessSound('move', settings.soundEnabled);
        } else {
          setAutoPlaying(false);
          setFastForwardTarget(null);
          setCursor((c) => {
            const next = Math.max(0, c - 1);
            if (next !== c) playChessSound('move', settings.soundEnabled);
            return next;
          });
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (variationBranch) {
          if (variationBranch.stepCursor < variationBranch.steps.length) {
            const nextStep = variationBranch.steps[variationBranch.stepCursor];
            setVariationBranch((prev) =>
              prev ? { ...prev, stepCursor: prev.stepCursor + 1 } : null
            );
            if (nextStep) {
              playSoundForMove(new Chess(nextStep.fen), nextStep, settings.soundEnabled);
            }
          }
        } else {
          setAutoPlaying(false);
          setFastForwardTarget(null);
          setCursor((c) => {
            const next = Math.min(moves.length, c + 1);
            if (next > c) playSoundAtMainPly(next);
            return next;
          });
        }
      } else if (e.key === 'Home') {
        stopAllPlayback();
        setCursor(0);
      } else if (e.key === 'End') {
        if (variationBranch) {
          setVariationBranch((prev) =>
            prev ? { ...prev, stepCursor: prev.steps.length } : null
          );
        } else {
          stopAllPlayback();
          setCursor(moves.length);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moves.length, variationBranch, settings.soundEnabled]);

  const { currentFen, lastMove, currentChess } = useMemo(() => {
    const ch = new Chess(customStartFen || undefined);
    let last: { from: string; to: string } | null = null;
    for (let i = 0; i < cursor && i < moves.length; i++) {
      const m = ch.move(moves[i]);
      if (m) last = { from: m.from, to: m.to };
    }
    return { currentFen: ch.fen(), lastMove: last, currentChess: ch };
  }, [moves, cursor, customStartFen]);

  const currentReviewedMove: ReviewedMove | null = useMemo(() => {
    if (!review || cursor === 0) return null;
    return review.moves[cursor - 1] ?? null;
  }, [review, cursor]);

  // Clear retryMode & temporary previews when user moves to another ply
  useEffect(() => {
    setBestMovePreview(false);
    setShowMovesPlayback(null);
    if (skipClearRetryRef.current) {
      skipClearRetryRef.current = false;
      return;
    }
    setRetryMode(null);
  }, [cursor]);

  // Continuous Play / Pause auto-playback timer (850ms per ply with real check/checkmate/stalemate sounds!)
  useEffect(() => {
    if (!autoPlaying) return;
    if (cursor >= moves.length) {
      setAutoPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      const next = Math.min(moves.length, cursor + 1);
      if (next > cursor) playSoundAtMainPly(next);
      setCursor(next);
    }, 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlaying, cursor, moves.length, settings.soundEnabled]);

  // Key-Moment Fast-Forward animated step timer (620ms per ply so eyes can follow every move cleanly)
  useEffect(() => {
    if (fastForwardTarget === null) return;
    if (cursor >= fastForwardTarget) {
      setFastForwardTarget(null);
      return;
    }
    const id = window.setTimeout(() => {
      const next = Math.min(fastForwardTarget, cursor + 1);
      if (next > cursor) playSoundAtMainPly(next);
      setCursor(next);
    }, 620);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fastForwardTarget, cursor, settings.soundEnabled]);

  // "Tunjukkan" (Show Moves) step-by-step Stockfish best continuation animation (1050ms per ply)
  useEffect(() => {
    if (!showMovesPlayback) return;
    if (showMovesPlayback.stepIdx >= showMovesPlayback.steps.length - 1) return;
    const id = window.setTimeout(() => {
      setShowMovesPlayback((prev) => {
        if (!prev || prev.stepIdx >= prev.steps.length - 1) return prev;
        const nextIdx = prev.stepIdx + 1;
        const nextStep = prev.steps[nextIdx];
        if (nextStep) {
          try {
            playSoundForMove(new Chess(nextStep.fen), { san: nextStep.san }, settings.soundEnabled);
          } catch {
            playChessSound('move', settings.soundEnabled);
          }
        }
        return { ...prev, stepIdx: nextIdx };
      });
    }, 1050);
    return () => window.clearTimeout(id);
  }, [showMovesPlayback, settings.soundEnabled]);

  // Auto-scroll ONLY the internal 2-column move sheet container (never shifts outer page scroll)
  useEffect(() => {
    if (reviewStage === 'walkthrough' && activeMoveRowRef.current && moveSheetContainerRef.current) {
      const container = moveSheetContainerRef.current;
      const row = activeMoveRowRef.current;
      const targetTop = row.offsetTop - container.clientHeight / 2 + row.clientHeight / 2;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }
  }, [cursor, reviewStage]);

  // Compute Best-Move preview position when user toggles "★ Terbaik"
  const bestMovePreviewState = useMemo(() => {
    if (!bestMovePreview || !currentReviewedMove) return null;
    const uci = currentReviewedMove.bestMoveUci;
    if (!uci || uci.length < 4) return null;
    try {
      const ch = new Chess(currentReviewedMove.fenBefore);
      const mv = ch.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci[4] || undefined,
      });
      if (!mv) return null;
      return { fen: ch.fen(), from: mv.from, to: mv.to, san: mv.san };
    } catch {
      return null;
    }
  }, [bestMovePreview, currentReviewedMove]);

  const activeBranchStep =
    variationBranch && variationBranch.stepCursor > 0
      ? variationBranch.steps[variationBranch.stepCursor - 1] ?? null
      : null;

  const displayFen = retryMode
    ? retryMode.playedFen ?? retryMode.move.fenBefore
    : variationBranch && activeBranchStep
    ? activeBranchStep.fen
    : showMovesPlayback
    ? showMovesPlayback.steps[showMovesPlayback.stepIdx]?.fen ?? currentFen
    : bestMovePreviewState
    ? bestMovePreviewState.fen
    : currentFen;

  const displayLastMove = retryMode
    ? retryMode.playedLast ?? null
    : variationBranch && activeBranchStep
    ? { from: activeBranchStep.from, to: activeBranchStep.to }
    : showMovesPlayback
    ? {
        from: showMovesPlayback.steps[showMovesPlayback.stepIdx].from,
        to: showMovesPlayback.steps[showMovesPlayback.stepIdx].to,
      }
    : bestMovePreviewState
    ? { from: bestMovePreviewState.from, to: bestMovePreviewState.to }
    : lastMove;

  // Live Stockfish 19 Depth 18 MultiPV streaming (strictly keyed to engineTargetFen — zero stale arrows/evals!)
  const engineTargetFen = variationBranch && activeBranchStep ? activeBranchStep.fen : currentFen;
  const engineLines = engineResult.fen === engineTargetFen ? engineResult.lines : [];

  useEffect(() => {
    if (!engineEnabled || reviewRunning || fastForwardTarget !== null || autoPlaying) {
      if (!engineEnabled) setEngineResult({ fen: '', lines: [] });
      setEngineBusy(false);
      return;
    }
    const targetFen = engineTargetFen;
    setEngineResult({ fen: targetFen, lines: [] });
    setEngineBusy(true);
    let cancelStream: (() => void) | null = null;
    // Defer 40ms so React finishes painting the route/move before waking Stockfish Worker
    const startTimer = window.setTimeout(() => {
      cancelStream = streamStockfishAnalysis(targetFen, {
        depth: 18,
        multiPv: 3,
        onUpdate: (lines) => setEngineResult({ fen: targetFen, lines }),
        onDone: (lines) => {
          setEngineResult({ fen: targetFen, lines });
          setEngineBusy(false);
        },
      });
    }, 40);
    return () => {
      window.clearTimeout(startTimer);
      if (cancelStream) cancelStream();
    };
  }, [engineTargetFen, engineEnabled, reviewRunning, fastForwardTarget, autoPlaying, settings.engineFlavor]);

  // Opening book lookup
  useEffect(() => {
    let cancelled = false;
    setExplorerLoading(true);
    fetchLichessExplorer(engineTargetFen, { source: explorerSource }).then((data) => {
      if (!cancelled) {
        setExplorerData(data);
        setExplorerLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [engineTargetFen, explorerSource]);

  // Helper: execute a user move on the board — creates a Chess.com Variation Branch instead of wiping Game Review!
  const applyExploratoryMove = (chBefore: Chess, mv: { san: string; from: string; to: string; captured?: string; promotion?: string }) => {
    playSoundForMove(chBefore, mv, settings.soundEnabled);
    setAutoPlaying(false);
    setFastForwardTarget(null);
    setShowMovesPlayback(null);
    setBestMovePreview(false);

    // Case 1: Already inside a Variation Branch -> extend/fork the branch without touching the game or review!
    if (variationBranch) {
      const nextStep = {
        san: mv.san,
        from: mv.from,
        to: mv.to,
        fen: chBefore.fen(),
        captured: mv.captured,
        promotion: mv.promotion,
      };
      const kept = variationBranch.steps.slice(0, variationBranch.stepCursor);
      setVariationBranch({
        ...variationBranch,
        steps: [...kept, nextStep],
        stepCursor: kept.length + 1,
      });
      return;
    }

    // Case 2: User played the exact next move of the loaded game -> simply step forward along main line!
    if (cursor < moves.length && moves[cursor] === mv.san) {
      if (review && reviewStage === 'summary') setReviewStage('walkthrough');
      setCursor(cursor + 1);
      return;
    }

    // Case 3: Game has an active Review OR we are mid-game -> spawn a non-destructive Variation Branch!
    if (review || cursor < moves.length) {
      if (review && reviewStage === 'summary') setReviewStage('walkthrough');
      setVariationBranch({
        branchPly: cursor,
        baseFen: currentFen,
        steps: [
          {
            san: mv.san,
            from: mv.from,
            to: mv.to,
            fen: chBefore.fen(),
            captured: mv.captured,
            promotion: mv.promotion,
          },
        ],
        stepCursor: 1,
      });
      return;
    }

    // Case 4: Scratch board (no review & at end of game) -> append to main move list
    const nextMoves = [...moves, mv.san];
    setMoves(nextMoves);
    setCursor(nextMoves.length);
  };

  const handleBoardMove = (from: string, to: string, promotion?: string) => {
    // Handle Chess.com interactive "Coba Ulang Kesalahan (Retry Mistakes)" right on the board!
    if (retryMode) {
      if (retryMode.status === 'solved' || retryMode.status === 'finished') return false;
      const baseFen = retryMode.move.fenBefore;
      const ch = new Chess(baseFen);
      const mv = ch.move({ from, to, promotion: promotion || 'q' });
      if (!mv) return false;
      const playedUci = `${mv.from}${mv.to}${mv.promotion || ''}`;
      if (playedUci === retryMode.move.bestMoveUci) {
        if (ch.isCheckmate()) {
          playChessSound('checkmate', settings.soundEnabled);
        } else {
          playChessSound('complete', settings.soundEnabled);
        }
        if (settings.confettiEnabled) {
          confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
        }
        setRetryMode({
          ...retryMode,
          solvedCount: retryMode.solvedCount + 1,
          status: 'solved',
          playedFen: ch.fen(),
          playedLast: { from: mv.from, to: mv.to },
          msg: t(
            `Tepat sekali! ${mv.san} adalah langkah terbaik Stockfish 19 di posisi ini.`,
            `Spot on! ${mv.san} is Stockfish 19's best move in this position.`
          ),
        });
      } else {
        playChessSound('wrong', settings.soundEnabled);
        setRetryMode({
          ...retryMode,
          status: 'wrong',
          playedFen: ch.fen(),
          playedLast: { from: mv.from, to: mv.to },
          msg: t(
            `${mv.san} belum optimal. Klik "Coba Lagi" atau "Lihat Jawaban" untuk menemukan langkah terbaik!`,
            `${mv.san} is not optimal. Click "Try Again" or "Show Answer" to find the best move!`
          ),
        });
      }
      return true;
    }

    const baseFen = variationBranch && activeBranchStep ? activeBranchStep.fen : currentFen;
    const ch = new Chess(baseFen);
    const mv = ch.move({ from, to, promotion: promotion || 'q' });
    if (!mv) return false;
    applyExploratoryMove(ch, mv);
    return true;
  };

  const playSanMove = (san: string) => {
    const baseFen = variationBranch && activeBranchStep ? activeBranchStep.fen : currentFen;
    const ch = new Chess(baseFen);
    try {
      const mv = ch.move(san);
      if (!mv) return;
      applyExploratoryMove(ch, mv);
    } catch {
      // ignore
    }
  };

  // Board arrows: validated against displayFen so an arrow NEVER originates from an empty square!
  const boardArrows: BoardArrow[] = useMemo(() => {
    const hasPieceAt = (fenStr: string, sq: string): boolean => {
      try {
        return Boolean(new Chess(fenStr).get(sq as import('chess.js').Square));
      } catch {
        return false;
      }
    };

    if (retryMode) {
      if (retryMode.status === 'solved' || retryMode.hintLevel >= 2) {
        const uci = retryMode.move.bestMoveUci;
        if (uci.length >= 4 && hasPieceAt(displayFen, uci.slice(0, 2))) {
          return [{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: '#81b64c' }];
        }
      }
      return [];
    }
    if (variationBranch) {
      const uci = engineLines[0]?.pv[0];
      if (uci && uci.length >= 4 && hasPieceAt(displayFen, uci.slice(0, 2))) {
        return [{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: '#81b64c' }];
      }
      return [];
    }
    if (showMovesPlayback) {
      const cur = showMovesPlayback.steps[showMovesPlayback.stepIdx];
      return cur ? [{ from: cur.from, to: cur.to, color: '#81b64c' }] : [];
    }
    if (bestMovePreviewState) {
      return [{ from: bestMovePreviewState.from, to: bestMovePreviewState.to, color: '#81b64c' }];
    }
    if (
      rightTab === 'review' &&
      currentReviewedMove &&
      showBestMoveArrow &&
      currentReviewedMove.bestMoveUci !== currentReviewedMove.uci &&
      ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(currentReviewedMove.classification)
    ) {
      const uci = currentReviewedMove.bestMoveUci;
      if (uci.length >= 4 && hasPieceAt(displayFen, uci.slice(0, 2))) {
        return [{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: '#81b64c' }];
      }
    }
    if (
      engineEnabled &&
      !reviewRunning &&
      fastForwardTarget === null &&
      !autoPlaying &&
      engineLines[0]?.pv[0]
    ) {
      const uci = engineLines[0].pv[0];
      if (uci.length >= 4 && hasPieceAt(displayFen, uci.slice(0, 2))) {
        return [{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: '#81b64c' }];
      }
    }
    return [];
  }, [
    displayFen,
    retryMode,
    variationBranch,
    showMovesPlayback,
    bestMovePreviewState,
    rightTab,
    currentReviewedMove,
    showBestMoveArrow,
    engineEnabled,
    reviewRunning,
    fastForwardTarget,
    autoPlaying,
    engineLines,
  ]);

  // Board destination badge (exact Chess.com circular classification badge!)
  const boardBadge: BoardBadge | null = useMemo(() => {
    if (retryMode) {
      if (retryMode.status === 'solved' && retryMode.playedLast) {
        return { square: retryMode.playedLast.to, type: 'best' };
      }
      if (retryMode.status === 'wrong' && retryMode.playedLast) {
        return { square: retryMode.playedLast.to, type: 'incorrect' };
      }
      return null;
    }
    if (variationBranch) return null;
    if (showMovesPlayback) {
      const cur = showMovesPlayback.steps[showMovesPlayback.stepIdx];
      return cur ? { square: cur.to, type: 'best' } : null;
    }
    if (bestMovePreviewState) {
      return { square: bestMovePreviewState.to, type: 'best' };
    }
    if (!currentReviewedMove) return null;
    return {
      square: currentReviewedMove.to,
      type: currentReviewedMove.classification,
    };
  }, [retryMode, variationBranch, showMovesPlayback, bestMovePreviewState, currentReviewedMove]);

  const evalCpDisplay = variationBranch
    ? engineLines[0]?.scoreCp ?? currentReviewedMove?.evalAfterCp ?? 0
    : rightTab === 'review' && review
    ? cursor === 0
      ? 0
      : bestMovePreviewState || (retryMode && retryMode.status !== 'wrong')
      ? currentReviewedMove?.evalBeforeCp ?? 0
      : currentReviewedMove?.evalAfterCp ?? 0
    : engineLines[0]?.scoreCp ?? currentReviewedMove?.evalAfterCp ?? 0;

  const evalMateDisplay = variationBranch
    ? engineLines[0]?.mate
    : rightTab === 'review' && review
    ? cursor === 0
      ? undefined
      : bestMovePreviewState || (retryMode && retryMode.status !== 'wrong')
      ? currentReviewedMove?.evalBeforeMate
      : currentReviewedMove?.evalAfterMate
    : engineLines[0]?.mate ?? currentReviewedMove?.evalAfterMate;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      setImportInput(txt);
      loadPgnOrFen(txt, true);
    };
    reader.readAsText(file);
  };

  // Build SVG Evaluation Graph points + colored Key Moment dots (exact Chess.com chart!)
  const evalGraphPoints = useMemo(() => {
    if (!review || review.moves.length === 0) return null;
    const pts: Array<{ ply: number; x: number; y: number; winPct: number }> = [];
    const keyDots: Array<{ ply: number; x: number; y: number; color: string }> = [];
    const n = review.moves.length;
    pts.push({ ply: 0, x: 0, y: 50, winPct: 50 });
    review.moves.forEach((m, idx) => {
      const winW = cpToWhiteWinPct(m.evalAfterCp, m.evalAfterMate);
      const x = ((idx + 1) / n) * 100;
      const y = 100 - winW;
      pts.push({ ply: idx + 1, x, y, winPct: winW });
      if (['brilliant', 'great', 'mistake', 'miss', 'blunder'].includes(m.classification)) {
        keyDots.push({
          ply: idx + 1,
          x,
          y,
          color: CLASSIFICATION_META[m.classification].color,
        });
      }
    });

    const polyPoints = [
      `0,100`,
      ...pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`),
      `100,100`,
    ].join(' ');
    const linePoints = pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
    const activePt = pts[Math.min(cursor, pts.length - 1)] ?? pts[0];

    return { pts, keyDots, polyPoints, linePoints, activePt };
  }, [review, cursor]);

  // 2-column paired move rows (1. White  Black) for exact Chess.com Walkthrough move sheet
  const pairedMoves = useMemo(() => {
    const rows: Array<{
      moveNum: number;
      white?: { ply: number; san: string; rev?: ReviewedMove };
      black?: { ply: number; san: string; rev?: ReviewedMove };
    }> = [];
    for (let i = 0; i < moves.length; i += 2) {
      rows.push({
        moveNum: Math.floor(i / 2) + 1,
        white: { ply: i + 1, san: moves[i], rev: review?.moves[i] },
        black: moves[i + 1]
          ? { ply: i + 2, san: moves[i + 1], rev: review?.moves[i + 1] }
          : undefined,
      });
    }
    return rows;
  }, [moves, review]);

  const currentClocks = clockTimeline[Math.min(cursor, Math.max(0, clockTimeline.length - 1))] ?? null;
  const activeTurnSide: PieceColor = useMemo(() => {
    try {
      return new Chess(displayFen).turn();
    } catch {
      return 'w';
    }
  }, [displayFen]);

  const topSide: PieceColor = orientation === 'w' ? 'b' : 'w';
  const bottomSide: PieceColor = orientation;
  const topPlayer =
    topSide === 'w'
      ? { name: whiteName, rating: players.whiteRating, clock: currentClocks?.w ?? null }
      : { name: blackName, rating: players.blackRating, clock: currentClocks?.b ?? null };
  const bottomPlayer =
    bottomSide === 'w'
      ? { name: whiteName, rating: players.whiteRating, clock: currentClocks?.w ?? null }
      : { name: blackName, rating: players.blackRating, clock: currentClocks?.b ?? null };

  const handleResetBoard = () => {
    cancelOngoingReview();
    stopAllPlayback();
    setMoves([]);
    setClockTimeline([]);
    setCursor(0);
    setCustomStartFen(null);
    setReview(null);
    setReviewStage('summary');
    setPlayers({ white: '', black: '' });
    setActiveGameHeader(null);
    setShowImporter(true);
  };

  return (
    <div className="w-full py-3 pb-8">
      {/* Split-Screen 1:1 Chess.com Game Review & Stockfish 19 Workspace */}
      <div className="max-w-[1260px] mx-auto px-2.5 sm:px-6 flex flex-col md:flex-row items-center md:items-stretch justify-center gap-3.5 md:gap-4 lg:gap-5">
        {/* Left: Real Top Player Bar + Eval Bar & Interactive Chessboard + Real Bottom Player Bar */}
        <div className="w-full md:flex-1 min-w-0 max-w-[660px] flex flex-col justify-center gap-1.5">
          <CapturedBar
            fen={displayFen}
            side={topSide}
            label={topPlayer.name}
            rating={topPlayer.rating}
            avatarVariant="player"
            pieceStyle={settings.pieceStyle}
            clockText={topPlayer.clock}
            clockActive={Boolean(topPlayer.clock) && activeTurnSide === topSide}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition"
                title={t('Pengaturan Papan & Engine', 'Board & Engine Settings')}
                aria-label={t('Pengaturan', 'Settings')}
              >
                <Settings className="w-4 h-4" />
              </button>
            }
          />
          <ChessBoard
            fen={displayFen}
            orientation={orientation}
            interactive={!retryMode || retryMode.status === 'waiting'}
            allowedColor={retryMode ? retryMode.move.color : 'both'}
            theme={settings.boardTheme}
            pieceStyle={settings.pieceStyle}
            showCoordinates={settings.showCoordinates}
            lastMove={displayLastMove}
            arrows={boardArrows}
            hintSquare={
              retryMode && retryMode.hintLevel === 1 && retryMode.status === 'waiting'
                ? retryMode.move.bestMoveUci.slice(0, 2)
                : null
            }
            badge={boardBadge}
            showEvalBar={true}
            evalCp={evalCpDisplay}
            evalMate={evalMateDisplay}
            onMove={handleBoardMove}
          />
          <CapturedBar
            fen={displayFen}
            side={bottomSide}
            label={bottomPlayer.name}
            rating={bottomPlayer.rating}
            avatarVariant="player"
            pieceStyle={settings.pieceStyle}
            clockText={bottomPlayer.clock}
            clockActive={Boolean(bottomPlayer.clock) && activeTurnSide === bottomSide}
          />
        </div>

        {/* Right Panel: Exact Chess.com Game Review Panel with Pinned Bottom Controls */}
        <div className="w-full md:w-[350px] lg:w-[390px] xl:w-[460px] shrink-0 rounded-xl border border-zinc-800/70 bg-zinc-900/50 flex flex-col overflow-hidden md:h-[700px] xl:h-[742px]">
          {/* 3-Tab Header (with Chess.com Back-to-Summary arrow in Walkthrough mode) */}
          <div className="flex items-stretch border-b border-zinc-800/70 bg-[#121215]">
            {review && reviewStage === 'walkthrough' && rightTab === 'review' && (
              <button
                type="button"
                onClick={() => {
                  stopAllPlayback();
                  setRetryMode(null);
                  setReviewStage('summary');
                }}
                title={t('Kembali ke Ringkasan Ulasan', 'Back to Review Summary')}
                aria-label={t('Kembali ke Ringkasan Ulasan', 'Back to Review Summary')}
                className="px-3 text-zinc-400 hover:text-white hover:bg-zinc-800/60 border-r border-zinc-800/60 flex items-center justify-center transition shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex-1 grid grid-cols-3">
              <button
                type="button"
                onClick={() => setRightTab('review')}
                className={`py-3 text-xs font-nunito font-extrabold flex items-center justify-center gap-1.5 border-b-2 transition ${
                  rightTab === 'review'
                    ? 'border-[#81b64c] text-white bg-zinc-900/60'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                {t('Ulasan', 'Review')}
              </button>
              <button
                type="button"
                onClick={() => setRightTab('engine')}
                className={`py-3 text-xs font-nunito font-extrabold flex items-center justify-center gap-1.5 border-b-2 transition ${
                  rightTab === 'engine'
                    ? 'border-white text-white bg-zinc-900/60'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                {t('Engine', 'Engine')} {engineLines[0]?.depth ? `(d${engineLines[0].depth})` : ''}
              </button>
              <button
                type="button"
                onClick={() => setRightTab('explorer')}
                className={`py-3 text-xs font-nunito font-extrabold flex items-center justify-center gap-1.5 border-b-2 transition ${
                  rightTab === 'explorer'
                    ? 'border-white text-white bg-zinc-900/60'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                {t('Explorer', 'Explorer')}
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 flex flex-col">
            {/* ==============================================================
                TAB 1: EXACT 1:1 CHESS.COM 2-STAGE GAME REVIEW
            ============================================================== */}
            {rightTab === 'review' && (
              <>
                {/* Live Stockfish 19 Full NNUE / Lite + Depth Strip */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#111114] border border-zinc-800/80 text-[11px] shrink-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        engineStatus.status === 'ready'
                          ? 'bg-emerald-400'
                          : engineStatus.status === 'loading'
                          ? 'bg-amber-400 animate-pulse'
                          : 'bg-zinc-500'
                      }`}
                    />
                    <span className="font-mono font-bold text-zinc-200 truncate">
                      {engineStatus.flavor === 'full' ? 'SF19 Full' : 'SF19 Lite'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center gap-0.5 bg-zinc-900 rounded-lg p-0.5">
                      {(['full', 'lite'] as const).map((flv) => (
                        <button
                          key={flv}
                          type="button"
                          onClick={() => onUpdateSettings({ engineFlavor: flv })}
                          className={`px-2.5 py-1 rounded-md font-nunito font-bold text-[10px] transition ${
                            (settings.engineFlavor ?? 'lite') === flv
                              ? 'bg-emerald-500/25 text-emerald-300'
                              : 'text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          {flv === 'full' ? 'Full' : 'Lite'}
                        </button>
                      ))}
                    </div>
                    <select
                      value={reviewDepth}
                      onChange={(e) => setReviewDepth(Number(e.target.value) as 14 | 16 | 18)}
                      aria-label={t('Kedalaman Stockfish', 'Stockfish Depth')}
                      className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 font-mono text-[10px] font-bold text-zinc-300 focus:outline-none cursor-pointer"
                    >
                      <option value={14} className="bg-[#18181b]">d14</option>
                      <option value={16} className="bg-[#18181b]">d16</option>
                      <option value={18} className="bg-[#18181b]">d18</option>
                    </select>
                  </div>
                </div>

                {/* Live Progress Bar when analyzing */}
                {reviewRunning && (
                  <div className="p-3.5 rounded-xl bg-[#18181c] border border-zinc-800 space-y-2.5 shrink-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-nunito font-bold text-white">
                        {t('Menganalisis', 'Analyzing')} (
                        {engineStatus.flavor === 'full' ? 'SF19 Full' : 'SF19 Lite'} d{reviewDepth}
                        )...
                      </span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {reviewProgress.done}/{reviewProgress.total} {t('ply', 'plies')}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-[#81b64c] transition-all duration-200"
                        style={{
                          width: `${
                            reviewProgress.total > 0
                              ? Math.round((reviewProgress.done / reviewProgress.total) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={cancelOngoingReview}
                      className="cr-soft-btn h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5"
                    >
                      <Square className="w-3 h-3 fill-current" /> {t('Hentikan', 'Stop')}
                    </button>
                  </div>
                )}

                {/* ==========================================================
                    STAGE 2: EXACT CHESS.COM INTERACTIVE WALKTHROUGH
                    (Coach Bubble + 3-Button Row + 2-Col Move Table + Mini Graph)
                ========================================================== */}
                {review && reviewStage === 'walkthrough' && (
                  <div className="flex-1 min-h-0 flex flex-col gap-3">
                    {/* 1. Coach Speech Bubble (Move 0 Opening / Show Moves / Best Preview / Retry / Normal Verdict) */}
                    <div className="flex items-start gap-2.5 shrink-0">
                      <OpenChessLogo className="w-7 h-7 shrink-0 mt-1" />
                      <div className="relative flex-1 bg-white text-zinc-900 rounded-xl px-3.5 py-3 shadow-sm">
                        <span
                          className="absolute -left-1.5 top-3.5 w-3 h-3 rotate-45 bg-white"
                          aria-hidden="true"
                        />
                        <div className="relative z-10 space-y-1.5">
                          {variationBranch && activeBranchStep ? (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-nunito font-black text-sm text-zinc-900">
                                  {t('Cabang Variasi', 'Variation Branch')} · {activeBranchStep.san}
                                </span>
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-900 text-white shrink-0">
                                  {engineLines[0]
                                    ? formatEvalScore(engineLines[0].scoreCp, engineLines[0].mate)
                                    : '...'}
                                </span>
                              </div>
                              <p className="text-[12.5px] leading-snug text-zinc-700 font-medium">
                                {(() => {
                                  try {
                                    const ch = new Chess(activeBranchStep.fen);
                                    if (ch.isCheckmate()) {
                                      return t(
                                        'Skakmat di cabang analisis ini!',
                                        'Checkmate in this variation!'
                                      );
                                    }
                                    if (ch.isStalemate()) {
                                      return t(
                                        'Stalemate (Seri) di cabang ini.',
                                        'Stalemate (Draw) in this variation.'
                                      );
                                    }
                                    if (ch.isDraw()) {
                                      return t(
                                        'Posisi seri di cabang ini.',
                                        'Drawn position in this variation.'
                                      );
                                    }
                                  } catch {
                                    // ignore
                                  }
                                  return engineLines[0]?.sanPv?.[0]
                                    ? t(
                                        `Evaluasi langsung Stockfish 19 — balasan terbaik: ${engineLines[0].sanPv
                                          .slice(0, 4)
                                          .join(' ')}`,
                                        `Live Stockfish 19 eval — best reply: ${engineLines[0].sanPv
                                          .slice(0, 4)
                                          .join(' ')}`
                                      )
                                    : t(
                                        'Menghitung lanjutan terbaik Stockfish 19...',
                                        'Calculating best Stockfish 19 continuation...'
                                      );
                                })()}
                              </p>
                              <div className="flex items-center justify-between gap-2 pt-1">
                                <span className="text-[11px] font-mono text-zinc-500">
                                  {t('Cabang dari langkah', 'Branch from move')}{' '}
                                  {Math.ceil(variationBranch.branchPly / 2)} ·{' '}
                                  {variationBranch.stepCursor}/{variationBranch.steps.length}{' '}
                                  {t('ply', 'plies')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setVariationBranch(null)}
                                  className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-[11px] shrink-0"
                                >
                                  {t('Kembali ke Partai', 'Back to Game')}
                                </button>
                              </div>
                            </>
                          ) : cursor === 0 && !retryMode ? (
                            <>
                              <p className="font-nunito font-black text-sm text-zinc-900">
                                {t('Pembukaan', 'Opening')}
                                {detectedOpeningName ? ` · ${detectedOpeningName}` : ''}
                              </p>
                              <p className="text-[13px] leading-snug text-zinc-700 font-medium">
                                {keyMoments.length > 0
                                  ? t(
                                      `Ditemukan ${keyMoments.length} momen kunci di partai ini. Klik Selanjutnya untuk melompat cepat ke momen kunci pertama!`,
                                      `Found ${keyMoments.length} key moments in this game. Click Next to jump to the first key moment!`
                                    )
                                  : t(
                                      'Semua langkah cukup solid. Klik Selanjutnya untuk mulai menelusuri partai.',
                                      'All moves look solid. Click Next to start stepping through the game.'
                                    )}
                              </p>
                            </>
                          ) : showMovesPlayback ? (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-nunito font-black text-xs text-emerald-700 uppercase tracking-wide">
                                  {t('Memutar Lanjutan Terbaik', 'Playing Best Continuation')} (
                                  {showMovesPlayback.stepIdx + 1}/{showMovesPlayback.steps.length})
                                </span>
                              </div>
                              <p className="text-[12.5px] font-medium text-zinc-700">
                                {showMovesPlayback.label}:
                              </p>
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {showMovesPlayback.steps.map((st, sIdx) => (
                                  <button
                                    key={`${sIdx}-${st.san}`}
                                    type="button"
                                    onClick={() =>
                                      setShowMovesPlayback((prev) =>
                                        prev ? { ...prev, stepIdx: sIdx } : prev
                                      )
                                    }
                                    className={`px-1.5 py-0.5 rounded font-mono text-xs font-bold transition ${
                                      sIdx === showMovesPlayback.stepIdx
                                        ? 'bg-[#81b64c] text-zinc-950'
                                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                                    }`}
                                  >
                                    {st.san}
                                  </button>
                                ))}
                              </div>
                            </>
                          ) : bestMovePreviewState && currentReviewedMove ? (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <ClassificationBadge
                                    classification="best"
                                    size="sm"
                                    language={lang}
                                  />
                                  <span className="font-nunito font-black text-sm text-zinc-900">
                                    {bestMovePreviewState.san} ·{' '}
                                    <span className="text-[#5e962b]">{t('Terbaik', 'Best')}</span>
                                  </span>
                                </div>
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-900 text-white">
                                  {formatEvalScore(
                                    currentReviewedMove.evalBeforeCp,
                                    currentReviewedMove.evalBeforeMate
                                  )}
                                </span>
                              </div>
                              <p className="text-[13px] leading-snug text-zinc-700 font-medium">
                                {isEn ? (
                                  <>
                                    Should have played{' '}
                                    <strong className="text-zinc-950">
                                      {bestMovePreviewState.san}
                                    </strong>{' '}
                                    to{' '}
                                    {currentReviewedMove.bestMoveReason ||
                                      'maintain a strong position'}
                                    .
                                  </>
                                ) : (
                                  <>
                                    Seharusnya mainkan{' '}
                                    <strong className="text-zinc-950">
                                      {bestMovePreviewState.san}
                                    </strong>{' '}
                                    untuk{' '}
                                    {currentReviewedMove.bestMoveReason ||
                                      'menjaga keunggulan posisi'}
                                    .
                                  </>
                                )}
                              </p>
                            </>
                          ) : currentReviewedMove ? (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <ClassificationBadge
                                    classification={currentReviewedMove.classification}
                                    size="sm"
                                    language={lang}
                                  />
                                  <span className="font-nunito font-black text-sm text-zinc-900 truncate">
                                    {currentReviewedMove.san} ·{' '}
                                    <span
                                      style={{
                                        color:
                                          CLASSIFICATION_META[currentReviewedMove.classification]
                                            .color === '#f7c631'
                                            ? '#b45309'
                                            : CLASSIFICATION_META[
                                                currentReviewedMove.classification
                                              ].color,
                                      }}
                                    >
                                      {translateClassification(
                                        currentReviewedMove.classification,
                                        lang
                                      )}
                                    </span>
                                  </span>
                                </div>
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-900 text-white shrink-0">
                                  {formatEvalScore(
                                    currentReviewedMove.evalAfterCp,
                                    currentReviewedMove.evalAfterMate
                                  )}
                                </span>
                              </div>

                              <p className="text-[13px] leading-snug text-zinc-700 font-medium">
                                {retryMode ? retryMode.msg : currentReviewedMove.comment}
                              </p>

                              {/* Guided Retry Mistakes Controls */}
                              {retryMode ? (
                                <div className="mt-2 pt-2 border-t border-zinc-200 space-y-2">
                                  <div className="flex items-center justify-between text-[11px] font-mono font-bold text-zinc-500">
                                    <span>
                                      {t('Kesalahan', 'Mistake')} {retryMode.index + 1}/
                                      {retryMode.queue.length} · {t('Langkah', 'Move')}{' '}
                                      {Math.ceil(retryMode.move.ply / 2)}
                                      {retryMode.move.color === 'b' ? '...' : '.'}
                                    </span>
                                    <span className="text-emerald-700">
                                      {retryMode.solvedCount}/{retryMode.queue.length}{' '}
                                      {t('benar', 'solved')}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap gap-1.5">
                                    {retryMode.status === 'waiting' && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setRetryMode({
                                            ...retryMode,
                                            hintLevel: retryMode.hintLevel === 0 ? 1 : 2,
                                            msg:
                                              retryMode.hintLevel === 0
                                                ? t(
                                                    `Petunjuk: gerakkan bidak di petak ${retryMode.move.bestMoveUci
                                                      .slice(0, 2)
                                                      .toUpperCase()}.`,
                                                    `Hint: move the piece on ${retryMode.move.bestMoveUci
                                                      .slice(0, 2)
                                                      .toUpperCase()}.`
                                                  )
                                                : t(
                                                    `Jawaban terbaik Stockfish 19: ${retryMode.move.bestMoveSan}! Mainkan di papan untuk lanjut.`,
                                                    `Best Stockfish 19 move: ${retryMode.move.bestMoveSan}! Play it on the board to continue.`
                                                  ),
                                          })
                                        }
                                        className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-[11px]"
                                      >
                                        {retryMode.hintLevel === 0
                                          ? t('Petunjuk', 'Hint')
                                          : t('Tunjukkan Jawaban', 'Show Answer')}
                                      </button>
                                    )}

                                    {retryMode.status === 'wrong' && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setRetryMode({
                                              ...retryMode,
                                              status: 'waiting',
                                              playedFen: undefined,
                                              playedLast: undefined,
                                              msg: t(
                                                `Coba lagi! Cari langkah terbaik pengganti ${retryMode.move.san}.`,
                                                `Try again! Find the best move instead of ${retryMode.move.san}.`
                                              ),
                                            })
                                          }
                                          className="px-3 py-1 rounded-lg bg-[#81b64c] hover:bg-[#71a340] text-zinc-950 font-nunito font-extrabold text-[11px]"
                                        >
                                          {t('Coba Lagi', 'Try Again')}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setRetryMode({
                                              ...retryMode,
                                              status: 'waiting',
                                              hintLevel: 2,
                                              playedFen: undefined,
                                              playedLast: undefined,
                                              msg: t(
                                                `Langkah terbaik adalah ${retryMode.move.bestMoveSan}. Mainkan di papan!`,
                                                `The best move is ${retryMode.move.bestMoveSan}. Play it on the board!`
                                              ),
                                            })
                                          }
                                          className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-[11px]"
                                        >
                                          {t('Lihat Jawaban', 'Show Answer')}
                                        </button>
                                      </>
                                    )}

                                    {retryMode.status === 'solved' && (
                                      <button
                                        type="button"
                                        onClick={advanceRetryQueue}
                                        className="px-3 py-1 rounded-lg bg-[#81b64c] hover:bg-[#71a340] text-zinc-950 font-nunito font-extrabold text-[11px]"
                                      >
                                        {retryMode.index + 1 < retryMode.queue.length
                                          ? t('Kesalahan Berikutnya →', 'Next Mistake →')
                                          : t('Lihat Ringkasan →', 'View Summary →')}
                                      </button>
                                    )}

                                    {(retryMode.status === 'waiting' ||
                                      retryMode.status === 'wrong') &&
                                      retryMode.queue.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={advanceRetryQueue}
                                          className="px-2.5 py-1 rounded-lg bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-nunito font-bold text-[11px]"
                                        >
                                          {t('Lewati', 'Skip')}
                                        </button>
                                      )}

                                    <button
                                      type="button"
                                      onClick={() => setRetryMode(null)}
                                      className="px-2.5 py-1 rounded-lg bg-zinc-200 hover:bg-zinc-300 text-zinc-900 font-nunito font-bold text-[11px]"
                                    >
                                      {retryMode.status === 'finished'
                                        ? t('Selesai', 'Done')
                                        : t('Keluar', 'Exit')}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                currentReviewedMove.bestMoveUci !== currentReviewedMove.uci &&
                                ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(
                                  currentReviewedMove.classification
                                ) && (
                                  <div className="pt-1 flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-mono font-bold text-emerald-700">
                                      {t('Terbaik:', 'Best:')} {currentReviewedMove.bestMoveSan}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => startRetryQueue([currentReviewedMove])}
                                      className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white font-nunito font-bold text-[11px]"
                                    >
                                      {t('Coba Ulang', 'Retry')}
                                    </button>
                                  </div>
                                )
                              )}
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* 2. Exact Chess.com Action Row (Full green "Selanjutnya" on ply 0, or 3-button [Tunjukkan | Terbaik | ->] on ply >= 1) */}
                    {!retryMode && (
                      <div className="shrink-0">
                        {cursor === 0 ? (
                          <button
                            type="button"
                            onClick={handleNextKeyMomentFastForward}
                            className="w-full h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] active:translate-y-[1px] text-zinc-950 font-nunito font-black text-sm shadow-[0_3px_0_#4e7a28] flex items-center justify-center gap-2 transition"
                          >
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                            {t('Selanjutnya', 'Next')}
                          </button>
                        ) : (
                          <div className="grid grid-cols-3 gap-2">
                            {/* Btn 1: Tunjukkan (Show Moves step-by-step animation) */}
                            <button
                              type="button"
                              onClick={handleToggleShowMoves}
                              disabled={!currentReviewedMove?.bestMoveUci}
                              title={t(
                                'Putar lanjutan terbaik Stockfish 19 di papan',
                                'Play best Stockfish 19 continuation on board'
                              )}
                              className={`h-10 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-35 ${
                                showMovesPlayback
                                  ? 'bg-zinc-200 text-zinc-950'
                                  : 'cr-soft-btn text-zinc-200 hover:text-white'
                              }`}
                            >
                              <Lightbulb className="w-4 h-4 shrink-0" />
                              <span>
                                {showMovesPlayback ? t('Kembali', 'Back') : t('Tunjukkan', 'Show')}
                              </span>
                            </button>

                            {/* Btn 2: Terbaik (Toggle Best Move preview on board) */}
                            <button
                              type="button"
                              onClick={() => {
                                setShowMovesPlayback(null);
                                setAutoPlaying(false);
                                setFastForwardTarget(null);
                                if (
                                  currentReviewedMove &&
                                  currentReviewedMove.bestMoveUci !== currentReviewedMove.uci
                                ) {
                                  setBestMovePreview((v) => !v);
                                } else {
                                  setShowBestMoveArrow((v) => !v);
                                }
                              }}
                              disabled={!currentReviewedMove}
                              title={t(
                                'Tampilkan langkah terbaik beserta penjelasannya',
                                'Show best move and explanation'
                              )}
                              className={`h-10 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-35 ${
                                bestMovePreview
                                  ? 'bg-zinc-200 text-zinc-950'
                                  : 'cr-soft-btn text-zinc-200 hover:text-white'
                              }`}
                            >
                              <Star className="w-4 h-4 shrink-0" />
                              <span>
                                {bestMovePreview ? t('Langkahku', 'My Move') : t('Terbaik', 'Best')}
                              </span>
                            </button>

                            {/* Btn 3: Green Fast-Forward -> to Next Key Moment! */}
                            <button
                              type="button"
                              onClick={handleNextKeyMomentFastForward}
                              title={t(
                                'Fast-forward ke Momen Kunci berikutnya',
                                'Fast-forward to next Key Moment'
                              )}
                              className="h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] active:translate-y-[1px] text-zinc-950 font-nunito font-black text-xs shadow-[0_3px_0_#4e7a28] flex items-center justify-center gap-1.5 transition"
                            >
                              <span>
                                {fastForwardTarget !== null
                                  ? t('Lompat', 'Skip')
                                  : cursor >= moves.length
                                  ? t('Ulang', 'Restart')
                                  : t('Selanjutnya', 'Next')}
                              </span>
                              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 3. Exact Chess.com 2-Column Move Sheet */}
                    <div
                      ref={moveSheetContainerRef}
                      className="relative flex-1 min-h-[140px] overflow-y-auto rounded-xl bg-[#0e0e11] border border-zinc-800/80 divide-y divide-zinc-800/40"
                    >
                      {pairedMoves.map((row) => {
                        const rowActive =
                          !variationBranch &&
                          (row.white?.ply === cursor || row.black?.ply === cursor);
                        const hasBranchAfterRow =
                          variationBranch &&
                          ((variationBranch.branchPly === 0 && row.moveNum === 1) ||
                            row.white?.ply === variationBranch.branchPly ||
                            row.black?.ply === variationBranch.branchPly);
                        return (
                          <React.Fragment key={row.moveNum}>
                            <div
                              ref={rowActive ? activeMoveRowRef : undefined}
                              className={`grid grid-cols-[34px_1fr_1fr] items-center text-xs font-mono ${
                                row.moveNum % 2 === 0 ? 'bg-zinc-900/35' : 'bg-transparent'
                              }`}
                            >
                              <span className="px-2.5 py-1.5 text-zinc-500 text-[11px] select-none">
                                {row.moveNum}.
                              </span>
                              {row.white ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopAllPlayback();
                                    setCursor(row.white!.ply);
                                    playSoundAtMainPly(row.white!.ply);
                                  }}
                                  className={`px-2 py-1.5 text-left flex items-center gap-1.5 transition ${
                                    !variationBranch && cursor === row.white.ply
                                      ? 'bg-[#81b64c]/25 text-white font-bold'
                                      : 'text-zinc-200 hover:bg-zinc-800/70'
                                  }`}
                                >
                                  {row.white.rev && (
                                    <ClassificationBadge
                                      classification={row.white.rev.classification}
                                      size="xs"
                                      language={lang}
                                    />
                                  )}
                                  <span>{row.white.san}</span>
                                </button>
                              ) : (
                                <span />
                              )}
                              {row.black ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopAllPlayback();
                                    setCursor(row.black!.ply);
                                    playSoundAtMainPly(row.black!.ply);
                                  }}
                                  className={`px-2 py-1.5 text-left flex items-center gap-1.5 transition ${
                                    !variationBranch && cursor === row.black.ply
                                      ? 'bg-[#81b64c]/25 text-white font-bold'
                                      : 'text-zinc-200 hover:bg-zinc-800/70'
                                  }`}
                                >
                                  {row.black.rev && (
                                    <ClassificationBadge
                                      classification={row.black.rev.classification}
                                      size="xs"
                                      language={lang}
                                    />
                                  )}
                                  <span>{row.black.san}</span>
                                </button>
                              ) : (
                                <span />
                              )}
                            </div>

                            {/* Chess.com Inline Variation Branch Row (preserves main game & review!) */}
                            {hasBranchAfterRow && variationBranch && (
                              <div className="px-2.5 py-1.5 bg-[#15151a] border-l-2 border-[#81b64c] flex flex-wrap items-center gap-1 text-[11px] font-mono">
                                <span className="text-[#81b64c] font-bold mr-0.5 select-none">
                                  ↳
                                </span>
                                {variationBranch.steps.map((st, sIdx) => {
                                  const absPly = variationBranch.branchPly + sIdx + 1;
                                  const mNum = Math.ceil(absPly / 2);
                                  const isWhiteMove = absPly % 2 === 1;
                                  const isSelected = variationBranch.stepCursor === sIdx + 1;
                                  return (
                                    <button
                                      key={`${sIdx}-${st.san}`}
                                      type="button"
                                      onClick={() => {
                                        setVariationBranch((prev) =>
                                          prev ? { ...prev, stepCursor: sIdx + 1 } : null
                                        );
                                        playSoundForMove(
                                          new Chess(st.fen),
                                          st,
                                          settings.soundEnabled
                                        );
                                      }}
                                      className={`px-1.5 py-0.5 rounded transition ${
                                        isSelected
                                          ? 'bg-[#81b64c] text-zinc-950 font-extrabold'
                                          : 'text-zinc-300 hover:bg-zinc-800'
                                      }`}
                                    >
                                      {isWhiteMove
                                        ? `${mNum}.`
                                        : sIdx === 0
                                        ? `${mNum}...`
                                        : ''}
                                      {st.san}
                                    </button>
                                  );
                                })}
                                <button
                                  type="button"
                                  onClick={() => setVariationBranch(null)}
                                  title={t(
                                    'Tutup cabang & kembali ke garis utama',
                                    'Close branch & return to main line'
                                  )}
                                  className="ml-auto px-1.5 py-0.5 rounded text-[10px] font-nunito font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                                >
                                  {t('Kembali', 'Back')}
                                </button>
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* 4. Crisp Unstretched Evaluation Graph with True Circular Key-Moment Dots */}
                    {evalGraphPoints && (
                      <div className="shrink-0 rounded-xl bg-[#111114] border border-zinc-800/80 p-1.5">
                        <div
                          onClick={(e) => {
                            stopAllPlayback();
                            const rect = e.currentTarget.getBoundingClientRect();
                            const relX = Math.max(
                              0,
                              Math.min(1, (e.clientX - rect.left) / rect.width)
                            );
                            const targetPly = Math.round(relX * review.moves.length);
                            setCursor(targetPly);
                          }}
                          className="relative w-full h-[76px] rounded-lg bg-[#2b2b30] cursor-pointer overflow-hidden"
                        >
                          <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            className="w-full h-full block"
                          >
                            <polygon points={evalGraphPoints.polyPoints} fill="#f4f4f5" />
                            <line
                              x1="0"
                              y1="50"
                              x2="100"
                              y2="50"
                              stroke="#71717a"
                              strokeWidth="1"
                              vectorEffect="non-scaling-stroke"
                              strokeDasharray="3 3"
                            />
                          </svg>
                          {/* Crisp 2px vertical cursor line */}
                          <div
                            className="absolute top-0 bottom-0 w-[2px] bg-[#81b64c] pointer-events-none -translate-x-1/2"
                            style={{ left: `${evalGraphPoints.activePt.x}%` }}
                          />
                          {/* Perfectly circular key-moment dots (never stretched!) */}
                          {evalGraphPoints.keyDots.map((dot) => (
                            <span
                              key={dot.ply}
                              className="absolute size-2 rounded-full border border-[#111114] pointer-events-none -translate-x-1/2 -translate-y-1/2 shadow-sm"
                              style={{
                                left: `${dot.x}%`,
                                top: `${Math.max(10, Math.min(90, dot.y))}%`,
                                backgroundColor: dot.color,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ==========================================================
                    STAGE 1: EXACT CHESS.COM SUMMARY OVERVIEW
                    (Coach Takeaway + Dotted Graph + Players/Accuracy + 10-Row Table)
                ========================================================== */}
                {review && reviewStage === 'summary' && (
                  <div className="space-y-3.5">
                    {/* Top Coach Game Summary Bubble (matches Screenshot 1!) */}
                    {summaryCoachTakeaway && (
                      <div className="flex items-start gap-2.5">
                        <OpenChessLogo className="w-7 h-7 shrink-0 mt-1" />
                        <div className="relative flex-1 bg-white text-zinc-900 rounded-xl px-3.5 py-2.5 shadow-sm">
                          <span
                            className="absolute -left-1.5 top-3 w-3 h-3 rotate-45 bg-white"
                            aria-hidden="true"
                          />
                          <p className="relative z-10 text-[13px] leading-snug font-semibold text-zinc-800">
                            {summaryCoachTakeaway}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Interactive SVG Evaluation Advantage Graph with True Circular Key-Moment Dots */}
                    {evalGraphPoints && (
                      <div className="rounded-xl bg-[#111114] border border-zinc-800 p-2">
                        <div
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const relX = Math.max(
                              0,
                              Math.min(1, (e.clientX - rect.left) / rect.width)
                            );
                            const targetPly = Math.round(relX * review.moves.length);
                            setReviewStage('walkthrough');
                            setCursor(targetPly);
                          }}
                          className="relative w-full h-[92px] rounded-lg bg-[#2b2b30] cursor-pointer overflow-hidden"
                        >
                          <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            className="w-full h-full block"
                          >
                            <polygon points={evalGraphPoints.polyPoints} fill="#f4f4f5" />
                            <line
                              x1="0"
                              y1="50"
                              x2="100"
                              y2="50"
                              stroke="#71717a"
                              strokeWidth="1"
                              vectorEffect="non-scaling-stroke"
                              strokeDasharray="3 3"
                            />
                          </svg>
                          {evalGraphPoints.keyDots.map((dot) => (
                            <span
                              key={dot.ply}
                              className="absolute size-2.5 rounded-full border border-[#111114] pointer-events-none -translate-x-1/2 -translate-y-1/2 shadow-sm"
                              style={{
                                left: `${dot.x}%`,
                                top: `${Math.max(10, Math.min(90, dot.y))}%`,
                                backgroundColor: dot.color,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* White vs Black Accuracy % + Real Player Names */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 text-center">
                        {t('Ulasan Permainan · Akurasi', 'Game Review · Accuracy')}
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-white text-zinc-950 p-3 text-center shadow-sm">
                          <p className="text-[11px] font-nunito font-extrabold text-zinc-600 truncate">
                            {whiteName}
                          </p>
                          <p className="font-nunito text-2xl font-black tabular-nums mt-0.5">
                            {review.whiteAccuracy.toFixed(1)}%
                          </p>
                          <p className="text-[11px] font-mono font-bold text-zinc-500 mt-0.5">
                            Est. ~{review.whiteEstimatedElo} Elo
                          </p>
                        </div>
                        <div className="rounded-xl bg-[#18181c] border border-zinc-700 text-white p-3 text-center">
                          <p className="text-[11px] font-nunito font-extrabold text-zinc-300 truncate">
                            {blackName}
                          </p>
                          <p className="font-nunito text-2xl font-black tabular-nums mt-0.5">
                            {review.blackAccuracy.toFixed(1)}%
                          </p>
                          <p className="text-[11px] font-mono font-bold text-zinc-400 mt-0.5">
                            Est. ~{review.blackEstimatedElo} Elo
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Exact 10-Row Chess.com Classification Breakdown Table */}
                    <div className="rounded-xl bg-[#121215] border border-zinc-800/90 divide-y divide-zinc-800/60">
                      {CLASSIFICATION_ORDER.map((cls) => {
                        const meta = CLASSIFICATION_META[cls];
                        const wCount = review.counts.w[cls];
                        const bCount = review.counts.b[cls];
                        return (
                          <div
                            key={cls}
                            className="px-3.5 py-2 grid grid-cols-12 items-center text-xs"
                          >
                            <span
                              className="col-span-3 text-left font-mono font-extrabold text-sm tabular-nums"
                              style={{ color: wCount > 0 ? meta.color : '#52525b' }}
                            >
                              {wCount}
                            </span>
                            <div className="col-span-6 flex items-center justify-center gap-2">
                              <ClassificationBadge
                                classification={cls}
                                size="sm"
                                language={lang}
                              />
                              <span className="font-nunito font-bold text-zinc-200">
                                {translateClassification(cls, lang)}
                              </span>
                            </div>
                            <span
                              className="col-span-3 text-right font-mono font-extrabold text-sm tabular-nums"
                              style={{ color: bCount > 0 ? meta.color : '#52525b' }}
                            >
                              {bCount}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Chess.com Diamond "Coba Ulang Kesalahan" (Retry Mistakes) Action Card */}
                    {allMistakes.length > 0 && (
                      <div className="rounded-xl bg-[#141418] border border-zinc-800/90 p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-nunito font-extrabold text-xs text-white">
                            {t('Coba Ulang Kesalahan', 'Retry Mistakes')}
                          </span>
                          <div className="flex items-center gap-1 bg-[#0e0e11] border border-zinc-800 rounded-lg p-0.5">
                            {(
                              [
                                { id: 'all' as const, label: `${t('Semua', 'All')} (${allMistakes.length})` },
                                { id: 'w' as const, label: `${translateColor('w', lang)} (${whiteMistakes.length})` },
                                { id: 'b' as const, label: `${translateColor('b', lang)} (${blackMistakes.length})` },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setRetrySideFilter(opt.id)}
                                className={`px-2 py-0.5 rounded-md font-nunito font-bold text-[10px] transition ${
                                  retrySideFilter === opt.id
                                    ? 'bg-zinc-700 text-white'
                                    : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {(() => {
                          const targetList =
                            retrySideFilter === 'w'
                              ? whiteMistakes
                              : retrySideFilter === 'b'
                              ? blackMistakes
                              : allMistakes;
                          return (
                            <button
                              type="button"
                              disabled={targetList.length === 0}
                              onClick={() => startRetryQueue(targetList)}
                              className="w-full h-9 rounded-lg cr-soft-btn hover:bg-zinc-800 text-zinc-100 font-nunito font-bold text-xs transition disabled:opacity-40 flex items-center justify-center gap-1.5"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              {targetList.length > 0
                                ? t(
                                    `Latih ${targetList.length} Kesalahan Sekarang`,
                                    `Practice ${targetList.length} ${
                                      targetList.length === 1 ? 'Mistake' : 'Mistakes'
                                    } Now`
                                  )
                                : t(
                                    'Tidak ada blunder/kesalahan di sisi ini',
                                    'No mistakes on this side'
                                  )}
                            </button>
                          );
                        })()}
                      </div>
                    )}

                    {/* Phase-by-Phase Accuracy (Opening / Middlegame / Endgame) */}
                    <div className="rounded-xl bg-[#121215] border border-zinc-800/90 p-3 space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 text-center">
                        {t('Akurasi Per Fase Permainan', 'Accuracy by Game Phase')}
                      </p>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        {(
                          [
                            {
                              label: t('Pembukaan', 'Opening'),
                              w: review.whitePhases.opening,
                              b: review.blackPhases.opening,
                            },
                            {
                              label: t('Tengah', 'Middlegame'),
                              w: review.whitePhases.middlegame,
                              b: review.blackPhases.middlegame,
                            },
                            {
                              label: t('Akhir', 'Endgame'),
                              w: review.whitePhases.endgame,
                              b: review.blackPhases.endgame,
                            },
                          ] as const
                        ).map((ph) => (
                          <div
                            key={ph.label}
                            className="rounded-lg bg-[#19191e] border border-zinc-800/70 py-1.5 px-2"
                          >
                            <p className="text-[10px] font-semibold text-zinc-400">{ph.label}</p>
                            <div className="mt-1 flex items-center justify-center gap-1.5 font-mono text-[11px] font-bold tabular-nums">
                              <span className="text-white">
                                {ph.w !== null ? `${ph.w.toFixed(0)}%` : '–'}
                              </span>
                              <span className="text-zinc-600">/</span>
                              <span className="text-zinc-400">
                                {ph.b !== null ? `${ph.b.toFixed(0)}%` : '–'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Before Review: Compact Move List */}
                {!review && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      {t('Daftar Langkah', 'Move List')} ({moves.length} {t('ply', 'plies')})
                    </p>
                    <div className="min-h-[60px] max-h-40 overflow-y-auto p-2.5 rounded-xl bg-[#09090b] border border-zinc-800 flex flex-wrap gap-1 content-start font-mono text-xs">
                      {moves.length === 0 ? (
                        <span className="text-zinc-500 font-sans">
                          {t(
                            'Gerakkan bidak di papan, klik "Contoh", atau impor game Chess.com di bawah.',
                            'Move pieces on the board, click "Sample", or import a Chess.com game below.'
                          )}
                        </span>
                      ) : (
                        moves.map((san, idx) => (
                          <button
                            key={`${idx}-${san}`}
                            type="button"
                            onClick={() => {
                              stopAllPlayback();
                              setCursor(idx + 1);
                            }}
                            className={`px-1.5 py-0.5 rounded inline-flex items-center gap-1 transition ${
                              idx + 1 === cursor
                                ? 'bg-zinc-700 text-orange-300 font-bold'
                                : 'text-zinc-300 hover:bg-zinc-800'
                            }`}
                          >
                            {idx % 2 === 0 && (
                              <span className="text-zinc-500">{Math.floor(idx / 2) + 1}.</span>
                            )}
                            <span>{san}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ==============================================================
                TAB 2: LIVE STOCKFISH 19 DEPTH 16 MULTI-PV (3 LINES)
            ============================================================== */}
            {rightTab === 'engine' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">
                    Stockfish 19 NNUE {engineLines[0]?.depth ? `· Depth ${engineLines[0].depth}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEngineEnabled((v) => !v)}
                    className={`h-7 px-3 rounded-lg font-nunito text-xs font-bold ${
                      engineEnabled ? 'cr-violet-btn' : 'cr-soft-btn'
                    }`}
                  >
                    {engineEnabled ? t('Aktif', 'On') : t('Mati', 'Off')}
                  </button>
                </div>

                {!engineEnabled ? (
                  <p className="text-xs text-zinc-400 py-4">
                    {t(
                      'Stockfish sedang dimatikan. Aktifkan untuk melihat 3 variasi terbaik.',
                      'Stockfish is turned off. Turn it on to see the top 3 variations.'
                    )}
                  </p>
                ) : engineBusy && engineLines.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-4">
                    {t('Menghitung dengan Stockfish 19...', 'Calculating with Stockfish 19...')}
                  </p>
                ) : engineLines.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-4">
                    {t('Permainan berakhir di posisi ini.', 'Game over in this position.')}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {engineLines.map((line) => (
                      <button
                        key={line.multipv}
                        type="button"
                        onClick={() => line.sanPv?.[0] && playSanMove(line.sanPv[0])}
                        className="w-full text-left p-2.5 rounded-xl bg-[#09090b] hover:bg-zinc-800/70 border border-zinc-800 flex items-center gap-3 transition"
                      >
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-xs font-bold shrink-0 ${
                            (line.mate ?? line.scoreCp) >= 0
                              ? 'bg-white text-zinc-950'
                              : 'bg-zinc-800 text-zinc-100'
                          }`}
                        >
                          {formatEvalScore(line.scoreCp, line.mate)}
                        </span>
                        <span className="font-mono text-xs text-zinc-300 truncate">
                          {(line.sanPv ?? line.pv).join(' ')}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ==============================================================
                TAB 3: OPENING BOOK (3,865 ECO)
            ============================================================== */}
            {rightTab === 'explorer' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExplorerSource('lichess')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        explorerSource === 'lichess'
                          ? 'bg-zinc-800 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {t('Buku ECO', 'ECO Book')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExplorerSource('masters')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        explorerSource === 'masters'
                          ? 'bg-zinc-800 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {t('Master', 'Masters')}
                    </button>
                  </div>
                  {explorerData?.opening && (
                    <span className="text-[11px] font-mono text-violet-300 truncate">
                      {explorerData.opening.eco} {explorerData.opening.name}
                    </span>
                  )}
                </div>

                {explorerLoading ? (
                  <p className="text-xs text-zinc-400 py-3">
                    {t('Memuat buku pembukaan...', 'Loading opening book...')}
                  </p>
                ) : !explorerData || explorerData.moves.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-3">
                    {t(
                      'Posisi sudah keluar dari database 3.865 pembukaan ECO.',
                      'Position is out of the 3,865 ECO opening database.'
                    )}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {explorerData.moves.slice(0, 8).map((m) => {
                      const total = m.white + m.draws + m.black;
                      const wPct = total > 0 ? Math.round((m.white / total) * 100) : 33;
                      const bPct = total > 0 ? Math.round((m.black / total) * 100) : 33;
                      const dPct = Math.max(0, 100 - wPct - bPct);
                      return (
                        <button
                          key={m.uci}
                          type="button"
                          onClick={() => playSanMove(m.san)}
                          className="w-full p-2 rounded-lg bg-[#09090b] hover:bg-zinc-800/70 border border-zinc-800 flex items-center gap-3 text-xs transition"
                        >
                          <span className="w-12 font-mono font-bold text-white text-left">
                            {m.san}
                          </span>
                          <span className="w-14 font-mono text-[11px] text-zinc-400 text-right">
                            {total.toLocaleString(isEn ? 'en-US' : 'id-ID')}
                          </span>
                          <div className="flex-1 h-2.5 rounded-full overflow-hidden flex bg-zinc-800">
                            <div style={{ width: `${wPct}%` }} className="bg-zinc-200" />
                            <div style={{ width: `${dPct}%` }} className="bg-zinc-500" />
                            <div style={{ width: `${bPct}%` }} className="bg-zinc-700" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Collapsible Unified Importer: hidden during Walkthrough focus mode */}
            {!(rightTab === 'review' && review && reviewStage === 'walkthrough') && (
            <div className="pt-3 border-t border-zinc-800/70 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowImporter((v) => !v)}
                  className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 hover:text-white flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5 text-zinc-400" />
                  {moves.length > 0
                    ? t('Ganti Game / Impor', 'Switch Game / Import')
                    : t('Ambil Game', 'Fetch Games')}
                  {showImporter ? (
                    <ChevronUp className="w-3.5 h-3.5 text-zinc-500" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                  )}
                </button>
                {showImporter && (
                  <div className="flex items-center gap-1 bg-[#09090b] border border-zinc-800 rounded-lg p-0.5">
                    {(
                      [
                        { id: 'chesscom', label: 'Chess.com' },
                        { id: 'lichess', label: 'Lichess' },
                        { id: 'pgn', label: 'PGN / FEN' },
                      ] as const
                    ).map((src) => (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => {
                          setImportSource(src.id);
                          setImportError(null);
                        }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-nunito font-bold transition ${
                          importSource === src.id
                            ? src.id === 'chesscom'
                              ? 'bg-[#81b64c] text-zinc-950'
                              : 'bg-zinc-800 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {src.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {showImporter && (
                importSource !== 'pgn' ? (
                <div className="space-y-2.5">
                  <form onSubmit={handleFetchAccountGames} className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={accountUsername}
                        onChange={(e) => setAccountUsername(e.target.value)}
                        placeholder={
                          importSource === 'chesscom'
                            ? t(
                                'Username Chess.com (mis. Hikaru, MagnusCarlsen)...',
                                'Chess.com username (e.g. Hikaru, MagnusCarlsen)...'
                              )
                            : t('Username Lichess...', 'Lichess username...')
                        }
                        className="cr-well w-full h-9 pl-8 pr-3 rounded-xl ring-1 ring-zinc-700/70 text-xs text-white placeholder:text-zinc-500 focus:ring-zinc-400 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={fetchingGames || !accountUsername.trim()}
                      className="cr-emerald-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-xs disabled:opacity-40 whitespace-nowrap"
                    >
                      {fetchingGames ? t('Memuat...', 'Loading...') : t('Ambil Game', 'Fetch Games')}
                    </button>
                  </form>

                  {fetchedGames.length > 0 && (
                    <div className="max-h-52 overflow-y-auto space-y-1.5 pr-0.5">
                      {fetchedGames.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => handleSelectFetchedGame(g)}
                          className="w-full text-left p-2.5 rounded-xl bg-[#0e0e11] hover:bg-zinc-800/80 border border-zinc-800/90 flex items-center justify-between gap-2 transition"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-xs">
                              <span
                                className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 ${
                                  g.result === 'Menang'
                                    ? 'bg-[#81b64c]/25 text-[#a3d160]'
                                    : g.result === 'Kalah'
                                    ? 'bg-red-500/20 text-red-300'
                                    : 'bg-zinc-700 text-zinc-300'
                                }`}
                              >
                                {g.result === 'Menang'
                                  ? t('Menang', 'Win')
                                  : g.result === 'Kalah'
                                  ? t('Kalah', 'Loss')
                                  : t('Seri', 'Draw')}
                              </span>
                              <span className="font-bold text-zinc-100 truncate">
                                vs {g.userColor === 'w' ? g.black : g.white}
                                {g.userColor === 'w' && g.blackRating
                                  ? ` (${g.blackRating})`
                                  : g.userColor === 'b' && g.whiteRating
                                  ? ` (${g.whiteRating})`
                                  : ''}
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                              {g.openingName} · {g.timeClass || t('catur', 'chess')} · {g.date}
                            </p>
                          </div>
                          <span className="text-[11px] font-nunito font-extrabold text-[#81b64c] shrink-0">
                            {t('Ulas →', 'Review →')}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={importInput}
                    onChange={(e) => setImportInput(e.target.value)}
                    placeholder={t(
                      'Tempel PGN atau FEN...',
                      'Paste PGN or FEN...'
                    )}
                    className="cr-well w-full p-2.5 rounded-xl ring-1 ring-zinc-700/70 text-xs font-mono text-zinc-200 placeholder:text-zinc-500 focus:ring-zinc-400 focus:outline-none resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveGameHeader(null);
                        loadPgnOrFen(importInput, false);
                      }}
                      disabled={!importInput.trim()}
                      className="cr-soft-btn flex-1 h-9 rounded-xl font-nunito text-xs font-bold disabled:opacity-40"
                    >
                      {t('Muat PGN/FEN', 'Load PGN/FEN')}
                    </button>
                    <label className="cr-soft-btn h-9 px-3.5 rounded-xl font-nunito text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {t('Unggah .pgn', 'Upload .pgn')}
                      <input
                        type="file"
                        accept=".pgn,.txt"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ))}

              {importError && <p className="text-xs text-red-400">{importError}</p>}
              {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}

              {/* Saved Recent Game Reviews (persisted locally + Supabase Cloud Sync) */}
              {!review && !reviewRunning && (progress?.reviewedGames?.length ?? 0) > 0 && (
                <div className="pt-2.5 border-t border-zinc-800/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-zinc-500" />
                      {t('Riwayat Ulasan', 'Recent Reviews')} ({progress?.reviewedGames?.length})
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                    {(progress?.reviewedGames ?? []).slice(0, 8).map((item) => (
                      <div
                        key={item.id}
                        className="group rounded-lg bg-[#0d0d10] border border-zinc-800/80 hover:border-zinc-700 px-2.5 py-2 flex items-center justify-between gap-2 transition"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setImportInput(item.pgn);
                            loadPgnOrFen(item.pgn, true);
                          }}
                          className="min-w-0 flex-1 text-left space-y-0.5"
                        >
                          <p className="text-xs font-nunito font-bold text-zinc-100 truncate">
                            {item.white} vs {item.black}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 truncate">
                            <span className="text-zinc-200 font-bold">
                              {item.whiteAccuracy.toFixed(1)}%
                            </span>
                            <span className="text-zinc-600">/</span>
                            <span className="text-zinc-300 font-bold">
                              {item.blackAccuracy.toFixed(1)}%
                            </span>
                            {item.eco && (
                              <span className="px-1 rounded bg-zinc-800 text-zinc-300">
                                {item.eco}
                              </span>
                            )}
                            {item.openingName && (
                              <span className="truncate text-zinc-500">{item.openingName}</span>
                            )}
                          </div>
                        </button>
                        {onDeleteReviewedGame && (
                          <button
                            type="button"
                            onClick={() => onDeleteReviewedGame(item.id)}
                            className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-zinc-800/80 transition shrink-0"
                            title={t('Hapus dari riwayat', 'Remove from history')}
                            aria-label={t('Hapus dari riwayat', 'Remove from history')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            )}
          </div>

          {/* ==============================================================
              PINNED BOTTOM CHESS.COM CONTROL DECK
              - Stage 1 Summary: Giant Green "Mulai Ulasan" CTA (exact Screenshot 1!)
              - Stage 2 Walkthrough & Pre-Review: Exact 5-Button Playback Deck (|< < ▶ > >|)
          ============================================================== */}
          <div className="shrink-0 border-t border-zinc-800/80 bg-[#121215] p-3 space-y-2">
            {/* Stage 1 Summary CTA OR Pre-Review Start CTA */}
            {review && reviewStage === 'summary' && rightTab === 'review' ? (
              <button
                type="button"
                onClick={() => {
                  setReviewStage('walkthrough');
                  setCursor(0);
                }}
                className="w-full h-12 rounded-xl bg-[#81b64c] hover:bg-[#73a443] active:translate-y-[1px] text-zinc-950 font-nunito font-black text-base shadow-[0_3px_0_#4e7a28] flex items-center justify-center gap-2 transition"
              >
                {t('Mulai Ulasan', 'Start Review')}
              </button>
            ) : !review ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startGameReview()}
                  disabled={moves.length === 0 || reviewRunning}
                  className="flex-1 h-11 rounded-xl bg-[#81b64c] hover:bg-[#73a443] active:translate-y-[1px] text-zinc-950 font-nunito font-black text-sm shadow-[0_3px_0_#4e7a28] disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2 transition"
                >
                  <BarChart3 className="w-4 h-4" />
                  {reviewRunning
                    ? t('Menganalisis...', 'Analyzing...')
                    : t('Analisis Permainan', 'Analyze Game')}
                </button>
                {moves.length === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setImportInput(SAMPLE_GAME_PGN);
                      loadPgnOrFen(SAMPLE_GAME_PGN, true);
                    }}
                    className="cr-soft-btn h-11 px-3.5 rounded-xl font-nunito font-bold text-xs whitespace-nowrap"
                    title={t(
                      'Muat Opera Game (Paul Morphy 1858)',
                      'Load Opera Game (Paul Morphy 1858)'
                    )}
                  >
                    {t('Contoh', 'Sample')}
                  </button>
                )}
              </div>
            ) : null}

            {/* Exact 5-Button Chess.com Playback Bar: |<  <  ▶/⏸  >  >| */}
            {(!review || reviewStage === 'walkthrough' || rightTab !== 'review') && (
              <>
                <div className="grid grid-cols-5 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      stopAllPlayback();
                      setCursor(0);
                    }}
                    disabled={!variationBranch && cursor === 0}
                    className="cr-soft-btn h-10 rounded-xl flex items-center justify-center text-xs font-mono font-bold hover:bg-[#26262b] disabled:opacity-30 transition"
                    title={t('Awal permainan (Home)', 'Start of game (Home)')}
                    aria-label={t('Awal permainan', 'Start of game')}
                  >
                    |&lt;
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (variationBranch) {
                        if (variationBranch.stepCursor <= 1) {
                          setVariationBranch(null);
                        } else {
                          setVariationBranch((prev) =>
                            prev ? { ...prev, stepCursor: prev.stepCursor - 1 } : null
                          );
                        }
                        playChessSound('move', settings.soundEnabled);
                        return;
                      }
                      stopAllPlayback();
                      setCursor((c) => {
                        const next = Math.max(0, c - 1);
                        if (next !== c) playChessSound('move', settings.soundEnabled);
                        return next;
                      });
                    }}
                    disabled={!variationBranch && cursor === 0}
                    className="cr-soft-btn h-10 rounded-xl flex items-center justify-center hover:bg-[#26262b] disabled:opacity-30 transition"
                    title={t('Mundur 1 langkah (←)', 'Previous move (←)')}
                    aria-label={t('Mundur', 'Previous move')}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFastForwardTarget(null);
                      setShowMovesPlayback(null);
                      setBestMovePreview(false);
                      setVariationBranch(null);
                      setRetryMode(null);
                      if (autoPlaying) {
                        setAutoPlaying(false);
                      } else {
                        if (cursor >= moves.length) setCursor(0);
                        setAutoPlaying(true);
                      }
                    }}
                    disabled={moves.length === 0}
                    className={`h-10 rounded-xl flex items-center justify-center transition disabled:opacity-30 ${
                      autoPlaying
                        ? 'bg-[#81b64c] text-zinc-950'
                        : 'cr-soft-btn text-zinc-100 hover:bg-[#26262b]'
                    }`}
                    title={
                      autoPlaying ? t('Jeda pemutaran', 'Pause playback') : t('Putar otomatis', 'Auto-play')
                    }
                    aria-label={
                      autoPlaying ? t('Jeda pemutaran', 'Pause playback') : t('Putar otomatis', 'Auto-play')
                    }
                  >
                    {autoPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (variationBranch) {
                        if (variationBranch.stepCursor < variationBranch.steps.length) {
                          const nextStep = variationBranch.steps[variationBranch.stepCursor];
                          setVariationBranch((prev) =>
                            prev ? { ...prev, stepCursor: prev.stepCursor + 1 } : null
                          );
                          if (nextStep) {
                            playSoundForMove(
                              new Chess(nextStep.fen),
                              nextStep,
                              settings.soundEnabled
                            );
                          }
                        }
                        return;
                      }
                      stopAllPlayback();
                      const next = Math.min(moves.length, cursor + 1);
                      if (next > cursor) playSoundAtMainPly(next);
                      setCursor(next);
                    }}
                    disabled={
                      variationBranch
                        ? variationBranch.stepCursor >= variationBranch.steps.length
                        : cursor >= moves.length
                    }
                    className="cr-soft-btn h-10 rounded-xl flex items-center justify-center hover:bg-[#26262b] disabled:opacity-30 transition"
                    title={t('Maju 1 langkah (→)', 'Next move (→)')}
                    aria-label={t('Maju', 'Next move')}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (variationBranch) {
                        setVariationBranch((prev) =>
                          prev ? { ...prev, stepCursor: prev.steps.length } : null
                        );
                        return;
                      }
                      stopAllPlayback();
                      setCursor(moves.length);
                      playSoundAtMainPly(moves.length);
                    }}
                    disabled={
                      variationBranch
                        ? variationBranch.stepCursor >= variationBranch.steps.length
                        : cursor >= moves.length
                    }
                    className="cr-soft-btn h-10 rounded-xl flex items-center justify-center text-xs font-mono font-bold hover:bg-[#26262b] disabled:opacity-30 transition"
                    title={t('Akhir permainan (End)', 'End of game (End)')}
                    aria-label={t('Akhir permainan', 'End of game')}
                  >
                    &gt;|
                  </button>
                </div>

                {/* Compact Bottom Utility Strip (Retry Mistakes · Flip · Export · Reset) */}
                <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] font-nunito font-bold text-zinc-400">
                  {review && allMistakes.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const targetList =
                          retrySideFilter === 'w'
                            ? whiteMistakes
                            : retrySideFilter === 'b'
                            ? blackMistakes
                            : allMistakes;
                        startRetryQueue(targetList.length > 0 ? targetList : allMistakes);
                      }}
                      className="inline-flex items-center gap-1 text-zinc-300 hover:text-white transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>
                        {t('Coba Ulang', 'Retry')} ({allMistakes.length})
                      </span>
                    </button>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                      className="inline-flex items-center gap-1 hover:text-white transition"
                      title={t('Putar Papan', 'Flip Board')}
                    >
                      <FlipVertical className="w-3.5 h-3.5" />
                      <span>{t('Putar', 'Flip')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareLink}
                      className="inline-flex items-center gap-1 hover:text-white transition"
                      title={t('Salin Link Share Game', 'Copy Shareable Game Link')}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{t('Bagikan', 'Share')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (review) {
                          handleExportAnnotatedPgn();
                        } else {
                          navigator.clipboard.writeText(currentChess.pgn() || currentFen).catch(() => {});
                          setStatusMsg(t('PGN/FEN disalin!', 'PGN/FEN copied!'));
                          setTimeout(() => setStatusMsg(null), 1600);
                        }
                      }}
                      className="inline-flex items-center gap-1 hover:text-white transition"
                      title={
                        review
                          ? t('Ekspor PGN Beranotasi', 'Export Annotated PGN')
                          : t('Salin PGN/FEN', 'Copy PGN/FEN')
                      }
                    >
                      {review ? (
                        <FileDown className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{review ? t('Ekspor', 'Export') : t('Salin', 'Copy')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetBoard}
                      className="inline-flex items-center gap-1 hover:text-white transition"
                      title={t('Reset / Ganti Game', 'Reset / Switch Game')}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        open={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        progress={progress}
        onRestoreBackup={onRestoreBackup}
        shareFen={currentFen}
        sharePgn={currentChess.pgn() || undefined}
      />
    </div>
  );
};
