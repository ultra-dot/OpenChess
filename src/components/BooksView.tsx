import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  FlipVertical2,
  GraduationCap,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  AppSettings,
  BookChapter,
  ChessBook,
  MoveClassification,
  PieceColor,
  UserProgress,
} from '../types/chess';
import { CHESS_BOOKS } from '../data/books';
import { localizeBook } from '../lib/contentI18n';
import { ChessBoard, MiniBoard, type BoardArrow, type BoardBadge } from './ChessBoard';
import { CapturedBar } from './CapturedBar';
import { ClassificationBadge } from './ClassificationBadge';
import { OpenChessLogo } from './OpenChessLogo';
import { evaluateFenAsync } from '../lib/engine';
import { CLASSIFICATION_META } from '../lib/gameReview';
import { playChessSound, playSoundForMove } from '../lib/sound';
import {
  translateBookCategory,
  translateClassification,
  translateColor,
  translateDifficulty,
} from '../lib/i18n';

function detectBookMoveClassification(note?: string): MoveClassification | null {
  if (!note) return null;
  if (/\b(brilliant|brilian)\b|!!/i.test(note)) return 'brilliant';
  if (/\b(blunder|kesalahan fatal)\b|\?\?/i.test(note)) return 'blunder';
  if (/\b(inaccuracy|kurang akurat)\b|\?!/i.test(note)) return 'inaccuracy';
  if (/\b(mistake|kesalahan)\b|\(\?\)/i.test(note)) return 'mistake';
  if (/\b(key move|langkah kunci|great move|langkah hebat|decisive|crucial)\b|\(!\)|[KQRBN]?[a-h]?x?[a-h][1-8][+#]?!(?!!)/i.test(note)) {
    return 'great';
  }
  return null;
}

function cleanBookNotePrefix(note: string, classification: MoveClassification | null): string {
  if (!classification) return note;
  return note
    .replace(/^(BRILLIANT|BRILIAN|BLUNDER FATAL|BLUNDER|GREAT MOVE|KEY MOVE|LANGKAH KUNCI|MISTAKE|KESALAHAN)[!?:.\s—–-]+/i, '')
    .trim();
}

interface BooksViewProps {
  settings: AppSettings;
  progress: UserProgress;
  selectedBookId?: string | null;
  onSelectBookId?: (bookId: string | null) => void;
  onAnalyzePgn: (pgn: string) => void;
  onCompleteChapter: (chapterId: string) => void;
}

type ReaderMode = 'read' | 'quiz';

export const BooksView: React.FC<BooksViewProps> = ({
  settings,
  progress,
  selectedBookId,
  onSelectBookId,
  onAnalyzePgn,
  onCompleteChapter,
}) => {
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  const localizedBooks = useMemo(
    () => CHESS_BOOKS.map((b) => localizeBook(b, lang)),
    [lang]
  );

  const [internalBookId, setInternalBookId] = useState<string | null>(null);
  const activeBookId = selectedBookId !== undefined ? selectedBookId : internalBookId;
  const selectedBook = useMemo(
    () => (activeBookId ? localizedBooks.find((b) => b.id === activeBookId) ?? null : null),
    [activeBookId, localizedBooks]
  );
  const setSelectedBook = (book: ChessBook | null) => {
    if (onSelectBookId) onSelectBookId(book ? book.id : null);
    else setInternalBookId(book ? book.id : null);
  };

  const [chapterIdx, setChapterIdx] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [freeExploreFen, setFreeExploreFen] = useState<string | null>(null);
  const [evalCp, setEvalCp] = useState(0);
  const [evalMate, setEvalMate] = useState<number | undefined>(undefined);
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [chapterListOpen, setChapterListOpen] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Interactive Quiz Mode ("Tebak Langkah") state
  const [readerMode, setReaderMode] = useState<ReaderMode>('read');
  const [quizStepIdx, setQuizStepIdx] = useState(0);
  const [quizState, setQuizState] = useState<'asking' | 'wrong' | 'solved' | 'done'>('asking');
  const [quizHintLevel, setQuizHintLevel] = useState<0 | 1 | 2>(0);
  const [quizBadge, setQuizBadge] = useState<BoardBadge | null>(null);
  const [quizFirstTryCorrect, setQuizFirstTryCorrect] = useState(0);
  const [quizHadMistakeOnCurrent, setQuizHadMistakeOnCurrent] = useState(false);
  const [quizWrongSan, setQuizWrongSan] = useState<string | null>(null);

  const moveListRef = useRef<HTMLDivElement | null>(null);
  const completedChapters = progress.completedBookChapters ?? [];

  const activeChapter: BookChapter | null = selectedBook
    ? selectedBook.chapters[chapterIdx] ?? selectedBook.chapters[0]
    : null;

  // All quiz move indices (0-based into activeChapter.moves)
  const quizMoveIndices = useMemo(() => {
    if (!activeChapter) return [];
    const flagged = activeChapter.moves
      .map((m, idx) => (m.isQuiz ? idx : -1))
      .filter((idx) => idx >= 0);
    if (flagged.length > 0) return flagged;
    // Fallback: annotated moves by orientation side
    const ch = new Chess(activeChapter.startFen || undefined);
    const derived: number[] = [];
    for (let i = 0; i < activeChapter.moves.length; i++) {
      const turn = ch.turn();
      if (turn === activeChapter.orientation && activeChapter.moves[i].note) {
        derived.push(i);
      }
      try {
        ch.move(activeChapter.moves[i].san);
      } catch {
        break;
      }
    }
    return derived;
  }, [activeChapter]);

  // Precompute FEN, lastMove, and move details at every ply
  const chapterTimeline = useMemo(() => {
    if (!activeChapter) {
      return {
        fens: [new Chess().fen()],
        lastMoves: [null as { from: string; to: string } | null],
        expectedMoves: [] as Array<{
          from: string;
          to: string;
          san: string;
          promotion?: string;
          captured?: string;
        }>,
        chapterPgn: '',
      };
    }
    const ch = new Chess(activeChapter.startFen || undefined);
    const fens: string[] = [ch.fen()];
    const lastMoves: Array<{ from: string; to: string } | null> = [null];
    const expectedMoves: Array<{
      from: string;
      to: string;
      san: string;
      promotion?: string;
      captured?: string;
    }> = [];

    for (const m of activeChapter.moves) {
      try {
        const mv = ch.move(m.san);
        if (!mv) break;
        fens.push(ch.fen());
        lastMoves.push({ from: mv.from, to: mv.to });
        expectedMoves.push({
          from: mv.from,
          to: mv.to,
          san: mv.san,
          promotion: mv.promotion,
          captured: mv.captured,
        });
      } catch {
        break;
      }
    }

    return {
      fens,
      lastMoves,
      expectedMoves,
      chapterPgn: ch.pgn(),
    };
  }, [activeChapter]);

  const safeCursor = Math.min(cursor, chapterTimeline.fens.length - 1);
  const boardFen = chapterTimeline.fens[safeCursor] ?? chapterTimeline.fens[0];
  const lastMove = chapterTimeline.lastMoves[safeCursor] ?? null;
  const displayFen = freeExploreFen ?? boardFen;

  const boardOrientation: PieceColor = activeChapter
    ? flipped
      ? activeChapter.orientation === 'w'
        ? 'b'
        : 'w'
      : activeChapter.orientation
    : 'w';

  // Auto-mark chapter complete when reaching the final move in Read mode
  useEffect(() => {
    if (
      activeChapter &&
      readerMode === 'read' &&
      !freeExploreFen &&
      activeChapter.moves.length > 0 &&
      safeCursor >= activeChapter.moves.length
    ) {
      onCompleteChapter(activeChapter.id);
    }
  }, [activeChapter, readerMode, freeExploreFen, safeCursor, onCompleteChapter]);

  // Auto-play timer in Read mode
  useEffect(() => {
    if (!isAutoPlaying || !activeChapter || readerMode !== 'read') return;
    if (safeCursor >= activeChapter.moves.length) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setFreeExploreFen(null);
      setCursor((c) => {
        const next = Math.min(activeChapter.moves.length, c + 1);
        const mv = chapterTimeline.expectedMoves[next - 1];
        const nextFen = chapterTimeline.fens[next];
        if (mv && nextFen) {
          try {
            playSoundForMove(new Chess(nextFen), mv as never, settings.soundEnabled);
          } catch {
            playChessSound('move', settings.soundEnabled);
          }
        }
        return next;
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, activeChapter, readerMode, safeCursor, chapterTimeline, settings.soundEnabled]);

  // Evaluate displayed book position with Stockfish 19
  useEffect(() => {
    if (!selectedBook || !settings.showEvalBar || isAutoPlaying) return;
    let cancelled = false;
    evaluateFenAsync(displayFen, { depth: 10, multiPv: 1, timeMs: 320 }).then((lines) => {
      if (!cancelled && lines[0]) {
        setEvalCp(lines[0].scoreCp);
        setEvalMate(lines[0].mate);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [displayFen, selectedBook, settings.showEvalBar, isAutoPlaying]);

  // Keep active move visible inside Move Sheet (container scroll only — never page scroll)
  useEffect(() => {
    if (!moveListRef.current || safeCursor === 0) return;
    const el = moveListRef.current.querySelector(`[data-ply="${safeCursor}"]`) as HTMLElement | null;
    if (!el) return;
    const box = moveListRef.current;
    const elTop = el.offsetTop - box.offsetTop;
    const elBottom = elTop + el.offsetHeight;
    if (elTop < box.scrollTop) {
      box.scrollTop = Math.max(0, elTop - 8);
    } else if (elBottom > box.scrollTop + box.clientHeight) {
      box.scrollTop = elBottom - box.clientHeight + 8;
    }
  }, [safeCursor]);

  const stepTo = (nextPly: number, withSound = true) => {
    if (!activeChapter) return;
    const clamped = Math.max(0, Math.min(activeChapter.moves.length, nextPly));
    const changed = clamped !== safeCursor || Boolean(freeExploreFen);
    setIsAutoPlaying(false);
    setFreeExploreFen(null);
    setCursor(clamped);
    if (withSound && changed) {
      if (clamped > 0 && clamped >= safeCursor) {
        const mv = chapterTimeline.expectedMoves[clamped - 1];
        const nextFen = chapterTimeline.fens[clamped];
        if (mv && nextFen) {
          try {
            playSoundForMove(new Chess(nextFen), mv, settings.soundEnabled);
            return;
          } catch {
            // fallback to move sound below
          }
        }
      }
      playChessSound('move', settings.soundEnabled);
    }
  };

  // Keyboard navigation in Book Reader
  useEffect(() => {
    if (!activeChapter) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (readerMode === 'quiz') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepTo(safeCursor - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepTo(safeCursor + 1, true);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsAutoPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeChapter, readerMode, safeCursor]);

  const resetQuizForChapter = (indices: number[]) => {
    setQuizStepIdx(0);
    setQuizState(indices.length > 0 ? 'asking' : 'done');
    setQuizHintLevel(0);
    setQuizBadge(null);
    setQuizFirstTryCorrect(0);
    setQuizHadMistakeOnCurrent(false);
    setQuizWrongSan(null);
    if (indices.length > 0) {
      setCursor(indices[0]);
    }
  };

  // Reset reader state whenever the selected book changes (including via M4/M5 browser navigation)
  useEffect(() => {
    setChapterIdx(0);
    setCursor(0);
    setFreeExploreFen(null);
    setFlipped(false);
    setIsAutoPlaying(false);
    setChapterListOpen(false);
    setReaderMode('read');
    setQuizBadge(null);
  }, [activeBookId]);

  const handleOpenBook = (book: ChessBook) => {
    setSelectedBook(book);
  };

  const handleSelectChapter = (idx: number) => {
    setChapterIdx(idx);
    setCursor(0);
    setFreeExploreFen(null);
    setFlipped(false);
    setIsAutoPlaying(false);
    setChapterListOpen(false);
    setReaderMode('read');
  };

  const handleSwitchMode = (mode: ReaderMode) => {
    setIsAutoPlaying(false);
    setFreeExploreFen(null);
    setReaderMode(mode);
    if (mode === 'quiz') {
      resetQuizForChapter(quizMoveIndices);
    } else {
      setQuizBadge(null);
    }
  };

  const activeQuizMoveIdx =
    readerMode === 'quiz' && quizStepIdx < quizMoveIndices.length
      ? quizMoveIndices[quizStepIdx]
      : null;

  const activeQuizExpected =
    activeQuizMoveIdx !== null ? chapterTimeline.expectedMoves[activeQuizMoveIdx] : null;
  const activeQuizAnnotation =
    activeQuizMoveIdx !== null && activeChapter ? activeChapter.moves[activeQuizMoveIdx] : null;

  const advanceToNextQuiz = () => {
    if (!activeChapter) return;
    const nextIdx = quizStepIdx + 1;
    setQuizHintLevel(0);
    setQuizBadge(null);
    setQuizHadMistakeOnCurrent(false);
    setQuizWrongSan(null);
    if (nextIdx >= quizMoveIndices.length) {
      setQuizState('done');
      onCompleteChapter(activeChapter.id);
    } else {
      setQuizStepIdx(nextIdx);
      setQuizState('asking');
      setCursor(quizMoveIndices[nextIdx]);
    }
  };

  const handleBoardMove = (from: string, to: string, promotion?: string) => {
    if (readerMode === 'quiz' && activeChapter && activeQuizMoveIdx !== null && activeQuizExpected) {
      if (quizState !== 'asking' && quizState !== 'wrong') return false;
      const ch = new Chess(boardFen);
      const mv = ch.move({ from, to, promotion: promotion || 'q' });
      if (!mv) return false;

      const isMatch =
        mv.from === activeQuizExpected.from &&
        mv.to === activeQuizExpected.to &&
        (!activeQuizExpected.promotion || mv.promotion === activeQuizExpected.promotion);

      if (isMatch) {
        const solvedCls = detectBookMoveClassification(activeQuizAnnotation?.note);
        playSoundForMove(ch, mv, settings.soundEnabled);
        setCursor(activeQuizMoveIdx + 1);
        setQuizBadge({ square: mv.to, type: solvedCls ?? 'correct' });
        setQuizState('solved');
        setQuizWrongSan(null);
        if (!quizHadMistakeOnCurrent) {
          setQuizFirstTryCorrect((n) => n + 1);
        }
        return true;
      } else {
        playChessSound('wrong', settings.soundEnabled);
        setQuizBadge({ square: to, type: 'incorrect' });
        setQuizState('wrong');
        setQuizHadMistakeOnCurrent(true);
        setQuizWrongSan(mv.san);
        return false;
      }
    }

    // Free exploration in Read mode
    setIsAutoPlaying(false);
    const ch = new Chess(displayFen);
    const mv = ch.move({ from, to, promotion: promotion || 'q' });
    if (!mv) return false;
    playSoundForMove(ch, mv, settings.soundEnabled);
    setFreeExploreFen(ch.fen());
    return true;
  };

  const handleRevealQuizAnswer = () => {
    if (activeQuizMoveIdx === null || !activeQuizExpected) return;
    const solvedCls = detectBookMoveClassification(activeQuizAnnotation?.note);
    setQuizHadMistakeOnCurrent(true);
    setCursor(activeQuizMoveIdx + 1);
    setQuizBadge({ square: activeQuizExpected.to, type: solvedCls ?? 'best' });
    setQuizState('solved');
    setQuizWrongSan(null);
    playChessSound('move', settings.soundEnabled);
  };

  // Compute arrows & hint square for board
  const activeArrows: BoardArrow[] = useMemo(() => {
    if (!activeChapter || freeExploreFen) return [];
    if (readerMode === 'quiz') {
      if (quizState === 'solved' && activeQuizAnnotation?.arrows) {
        return activeQuizAnnotation.arrows;
      }
      if ((quizState === 'asking' || quizState === 'wrong') && quizHintLevel >= 2 && activeQuizExpected) {
        return [{ from: activeQuizExpected.from, to: activeQuizExpected.to, color: 'rgba(129, 182, 76, 0.92)' }];
      }
      return [];
    }
    if (safeCursor > 0) {
      return activeChapter.moves[safeCursor - 1]?.arrows ?? [];
    }
    return [];
  }, [activeChapter, freeExploreFen, readerMode, quizState, quizHintLevel, activeQuizAnnotation, activeQuizExpected, safeCursor]);

  const quizHintSquare =
    readerMode === 'quiz' &&
    (quizState === 'asking' || quizState === 'wrong') &&
    quizHintLevel >= 1 &&
    activeQuizExpected
      ? activeQuizExpected.from
      : null;

  const categories = ['Semua', 'Pembukaan', 'Taktik', 'Strategi', 'Endgame', 'Partai Klasik'];
  const totalChaptersCount = useMemo(
    () => localizedBooks.reduce((acc, b) => acc + b.chapters.length, 0),
    [localizedBooks]
  );
  const totalCompletedCount = useMemo(() => {
    const allIds = new Set(localizedBooks.flatMap((b) => b.chapters.map((c) => c.id)));
    return completedChapters.filter((id) => allIds.has(id)).length;
  }, [completedChapters, localizedBooks]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return localizedBooks.filter((b) => {
      if (categoryFilter !== 'Semua' && b.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.chapters.some((c) => c.title.toLowerCase().includes(q))
      );
    });
  }, [categoryFilter, searchQuery, localizedBooks]);

  // Move pairs for 2-column Chess.com-style move sheet (declared before early return)
  const moveRows = useMemo(() => {
    if (!activeChapter) return [];
    const startTurnBlack = new Chess(activeChapter.startFen || undefined).turn() === 'b';
    type SheetMove = {
      ply: number;
      san: string;
      hasNote: boolean;
      isQuiz: boolean;
      classification: MoveClassification | null;
    };
    const rows: Array<{
      moveNum: number;
      white?: SheetMove;
      black?: SheetMove;
    }> = [];
    let moveNum = activeChapter.startFen
      ? Math.max(1, parseInt(activeChapter.startFen.split(' ')[5] || '1', 10))
      : 1;

    let i = 0;
    if (startTurnBlack && activeChapter.moves.length > 0) {
      const m = activeChapter.moves[0];
      rows.push({
        moveNum,
        black: {
          ply: 1,
          san: m.san,
          hasNote: Boolean(m.note),
          isQuiz: Boolean(m.isQuiz),
          classification: detectBookMoveClassification(m.note),
        },
      });
      moveNum++;
      i = 1;
    }

    while (i < activeChapter.moves.length) {
      const wMove = activeChapter.moves[i];
      const bMove = activeChapter.moves[i + 1];
      rows.push({
        moveNum,
        white: {
          ply: i + 1,
          san: wMove.san,
          hasNote: Boolean(wMove.note),
          isQuiz: Boolean(wMove.isQuiz),
          classification: detectBookMoveClassification(wMove.note),
        },
        black: bMove
          ? {
              ply: i + 2,
              san: bMove.san,
              hasNote: Boolean(bMove.note),
              isQuiz: Boolean(bMove.isQuiz),
              classification: detectBookMoveClassification(bMove.note),
            }
          : undefined,
      });
      moveNum++;
      i += 2;
    }
    return rows;
  }, [activeChapter]);

  // =========================================================================
  // VIEW 1: REAL CHESS BOOKS LIBRARY SHELF
  // =========================================================================
  if (!selectedBook || !activeChapter) {
    return (
      <div className="max-w-[1360px] mx-auto px-3 sm:px-8 pt-5 sm:pt-10 pb-10 sm:pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-nunito text-3xl sm:text-[38px] font-extrabold tracking-tight text-white">
              {t('Buku Catur Klasik', 'Classic Chess Books')}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-400">
              {CHESS_BOOKS.length} {t('buku', 'books')} · {totalCompletedCount}/{totalChaptersCount}{' '}
              {t('bab selesai', 'chapters completed')}
            </span>
          </div>
        </div>

        {/* Search + Category Pills */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-7">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`h-9 px-3.5 rounded-xl font-nunito font-bold text-xs sm:text-sm transition ${
                  categoryFilter === cat ? 'cr-violet-btn' : 'cr-soft-btn'
                }`}
              >
                {translateBookCategory(cat, lang)}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Cari buku, penulis, atau bab...', 'Search books, authors, or chapters...')}
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#16161a] border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
            />
          </div>
        </div>

        {/* 2-Column Horizontal Book Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-7">
          {filteredBooks.map((book) => {
            const doneCount = book.chapters.filter((c) => completedChapters.includes(c.id)).length;
            const pct = Math.round((doneCount / Math.max(1, book.chapters.length)) * 100);
            const quizTotal = book.chapters.reduce(
              (acc, c) => acc + c.moves.filter((m) => m.isQuiz).length,
              0
            );

            return (
              <div
                key={book.id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpenBook(book)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenBook(book);
                  }
                }}
                className="cr-card group rounded-xl p-2.5 flex gap-3.5 md:gap-4 text-left cursor-pointer"
              >
                <div className="size-36 md:size-44 shrink-0">
                  <MiniBoard
                    fen={book.previewFen}
                    orientation="w"
                    theme={settings.boardTheme}
                    pieceStyle={settings.pieceStyle}
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between md:h-44 py-0.5 pr-1">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="h-4.5 px-2 rounded text-[10px] font-bold uppercase inline-flex items-center bg-zinc-800 text-zinc-200 border border-zinc-700/70">
                        {translateBookCategory(book.category, lang)}
                      </span>
                      <span className="text-[11px] font-bold text-zinc-400">
                        {translateDifficulty(book.level, lang)}
                      </span>
                      {book.year && (
                        <span className="text-[11px] font-mono text-zinc-500">· {book.year}</span>
                      )}
                    </div>

                    <h2 className="font-nunito text-lg md:text-[19px] font-extrabold text-zinc-50 group-hover:text-white transition-colors mt-1.5 leading-snug">
                      {book.title}
                    </h2>
                    <p className="text-xs font-semibold text-zinc-400 mt-0.5 truncate">
                      {book.author}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    {/* Thin Progress Bar */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#81b64c] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                        {doneCount}/{book.chapters.length} {t('bab', 'ch')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-nunito text-sm font-extrabold text-zinc-100 group-hover:text-white inline-flex items-center gap-1.5">
                        {doneCount > 0 && doneCount < book.chapters.length
                          ? t('Lanjutkan baca', 'Continue reading')
                          : doneCount === book.chapters.length
                            ? t('Ulas lagi', 'Review again')
                            : t('Baca buku', 'Read book')}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500">
                        {quizTotal} {t('kuis', 'quizzes')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-14 rounded-xl border border-zinc-800/70 bg-zinc-900/30">
            <p className="text-sm font-semibold text-zinc-400">
              {isEn ? (
                <>No books match your search &ldquo;{searchQuery}&rdquo;.</>
              ) : (
                <>Tidak ada buku yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.</>
              )}
            </p>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: INTERACTIVE SPLIT-SCREEN BOOK READER + QUIZ MODE
  // =========================================================================
  const isChapterDone = completedChapters.includes(activeChapter.id);

  const topColor: PieceColor = boardOrientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = boardOrientation;
  const topLabel =
    topColor === 'w'
      ? activeChapter.players?.white || translateColor('w', lang)
      : activeChapter.players?.black || translateColor('b', lang);
  const bottomLabel =
    bottomColor === 'w'
      ? activeChapter.players?.white || translateColor('w', lang)
      : activeChapter.players?.black || translateColor('b', lang);

  // Active move classification (Read mode current move OR Quiz mode solved move)
  const activeBookMove =
    !freeExploreFen && readerMode === 'read' && safeCursor > 0
      ? activeChapter.moves[safeCursor - 1] ?? null
      : !freeExploreFen && readerMode === 'quiz' && quizState === 'solved'
      ? activeQuizAnnotation ?? null
      : null;
  const activeClassification: MoveClassification | null = activeBookMove
    ? detectBookMoveClassification(activeBookMove.note)
    : null;
  const activeClassificationMeta = activeClassification
    ? CLASSIFICATION_META[activeClassification]
    : null;

  const activeBoardBadge: BoardBadge | null =
    readerMode === 'quiz'
      ? quizBadge
      : !freeExploreFen && lastMove && activeClassification
      ? { square: lastMove.to, type: activeClassification }
      : null;

  // Coach Note content
  let coachText = '';
  if (freeExploreFen) {
    coachText = t(
      'Mode eksplorasi bebas: uji variasi sendiri di papan. Klik "Kembali ke langkah buku" di atas papan untuk melanjutkan bacaan.',
      'Free explore mode: test your own variations on the board. Click "Back to book move" above the board to continue reading.'
    );
  } else if (readerMode === 'quiz') {
    if (quizState === 'done') {
      coachText = t(
        `Kuis bab selesai! Kamu menjawab tepat langsung pada percobaan pertama sebanyak ${quizFirstTryCorrect} dari ${quizMoveIndices.length} soal.`,
        `Chapter quiz complete! You got ${quizFirstTryCorrect} of ${quizMoveIndices.length} right on the first try.`
      );
    } else if (quizState === 'solved') {
      const rawNote =
        activeQuizAnnotation?.note ||
        t(
          `Tepat! ${activeQuizExpected?.san} adalah langkah kunci dari bab ini.`,
          `Correct! ${activeQuizExpected?.san} is the key move from this chapter.`
        );
      coachText = cleanBookNotePrefix(rawNote, activeClassification);
    } else if (quizState === 'wrong') {
      coachText = t(
        `${quizWrongSan} bukan langkah yang dimainkan di buku ini. Coba lagi, atau klik "Petunjuk Bidak" untuk melihat petak asalnya.`,
        `${quizWrongSan} was not played in this book. Try again, or click "Piece Hint" to see the starting square.`
      );
    } else {
      coachText =
        activeQuizAnnotation?.quizPrompt ||
        t(
          `Temukan langkah kunci ${translateColor(activeChapter.orientation, 'id')} pada posisi ini!`,
          `Find ${translateColor(activeChapter.orientation, 'en')}'s key move in this position!`
        );
    }
  } else {
    const rawRead =
      safeCursor === 0
        ? activeChapter.summary
        : activeChapter.moves[safeCursor - 1]?.note ||
          t(
            `Langkah ${Math.ceil(safeCursor / 2)}: ${activeChapter.moves[safeCursor - 1]?.san}. Tekan → atau klik langkah berikutnya.`,
            `Move ${Math.ceil(safeCursor / 2)}: ${activeChapter.moves[safeCursor - 1]?.san}. Press → or click the next move.`
          );
    coachText = safeCursor > 0 ? cleanBookNotePrefix(rawRead, activeClassification) : rawRead;
  }

  const chapterProgressPct =
    readerMode === 'quiz'
      ? Math.round((quizStepIdx / Math.max(1, quizMoveIndices.length)) * 100)
      : Math.round((safeCursor / Math.max(1, activeChapter.moves.length)) * 100);

  return (
    <div className="w-full pb-8">
      {/* Subtle full-width OpenChess green progress strip */}
      <div className="w-full h-1 bg-zinc-900 mb-3.5">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${chapterProgressPct}%`,
            backgroundColor: activeClassificationMeta?.color ?? '#81b64c',
          }}
        />
      </div>

      <div className="max-w-[1260px] mx-auto px-2.5 sm:px-6 flex flex-col md:flex-row items-center md:items-start justify-center gap-4 lg:gap-6">
        {/* Left: CapturedBar + Eval Bar + Interactive ChessBoard */}
        <div className="w-full md:flex-1 min-w-0 max-w-[650px] flex flex-col gap-1.5">
          <CapturedBar
            fen={displayFen}
            side={topColor}
            label={topLabel}
            pieceStyle={settings.pieceStyle}
            rightSlot={
              freeExploreFen ? (
                <button
                  type="button"
                  onClick={() => setFreeExploreFen(null)}
                  className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> {t('Kembali ke langkah buku', 'Back to book move')}
                </button>
              ) : activeChapter.players?.event ? (
                <span className="text-[11px] font-mono text-zinc-500">
                  {activeChapter.players.event}
                  {activeChapter.players.result ? ` · ${activeChapter.players.result}` : ''}
                </span>
              ) : null
            }
          />
          <ChessBoard
            fen={displayFen}
            orientation={boardOrientation}
            interactive={readerMode === 'read' || quizState === 'asking' || quizState === 'wrong'}
            allowedColor={readerMode === 'quiz' ? activeChapter.orientation : 'both'}
            theme={settings.boardTheme}
            pieceStyle={settings.pieceStyle}
            showCoordinates={settings.showCoordinates}
            lastMove={freeExploreFen ? null : lastMove}
            arrows={activeArrows}
            hintSquare={quizHintSquare}
            badge={activeBoardBadge}
            showEvalBar={settings.showEvalBar}
            evalCp={evalCp}
            evalMate={evalMate}
            language={lang}
            onMove={handleBoardMove}
          />
          <CapturedBar
            fen={displayFen}
            side={bottomColor}
            label={bottomLabel}
            pieceStyle={settings.pieceStyle}
            rightSlot={
              <span className="text-[11px] text-zinc-500 font-mono hidden sm:inline">
                {readerMode === 'quiz'
                  ? `${t('Kuis', 'Quiz')} ${Math.min(quizStepIdx + 1, quizMoveIndices.length)}/${quizMoveIndices.length}`
                  : t(
                      '←/→ Langkah · Spasi Putar · Bebas eksplorasi',
                      '←/→ Moves · Space Play · Free explore'
                    )}
              </span>
            }
          />
        </div>

        {/* Right: Single-Surface OpenChess Book Reader Panel */}
        <aside className="w-full md:w-[340px] lg:w-[390px] xl:w-[440px] shrink-0 rounded-2xl border border-zinc-800/80 bg-[#121216] flex flex-col md:h-[680px] xl:h-[700px] overflow-hidden">
          {/* TIER 1: Minimal Flat Header (Books Back + Title + Flip) */}
          <div className="px-4 sm:px-5 py-3 border-b border-zinc-800/70 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setSelectedBook(null);
                }}
                title={t('Kembali ke daftar buku', 'Back to books')}
                aria-label={t('Kembali ke daftar buku', 'Back to books')}
                className="p-1 -ml-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <p className="font-nunito font-extrabold text-[14px] text-white truncate leading-tight">
                  {selectedBook.title}
                </p>
                <p className="text-[11px] text-zinc-500 truncate">{selectedBook.author}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="size-8 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center transition shrink-0"
              title={t('Putar papan', 'Flip board')}
              aria-label={t('Putar papan', 'Flip board')}
            >
              <FlipVertical2 className="w-4 h-4" />
            </button>
          </div>

          {/* Flat Chapter Selector Strip */}
          <div className="relative border-b border-zinc-800/70 shrink-0">
            <button
              type="button"
              onClick={() => setChapterListOpen((v) => !v)}
              className="w-full px-4 sm:px-5 py-2.5 hover:bg-zinc-900/60 flex items-center justify-between gap-2 text-left transition"
            >
              <div className="min-w-0 flex items-center gap-2">
                {isChapterDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#81b64c] shrink-0" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-nunito font-bold text-xs text-zinc-100 truncate">
                    {activeChapter.title}
                  </p>
                  {activeChapter.source && (
                    <p className="text-[10.5px] text-zinc-500 truncate">{activeChapter.source}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[11px] font-mono text-zinc-500">
                  {chapterIdx + 1}/{selectedBook.chapters.length}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
                    chapterListOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {chapterListOpen && (
              <div className="absolute z-30 left-3 right-3 mt-1 rounded-xl bg-[#16161b] border border-zinc-800 shadow-2xl max-h-64 overflow-y-auto p-1.5 space-y-0.5">
                {selectedBook.chapters.map((ch, idx) => {
                  const chDone = completedChapters.includes(ch.id);
                  const chQuizzes = ch.moves.filter((m) => m.isQuiz).length;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectChapter(idx)}
                      className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition ${
                        idx === chapterIdx
                          ? 'bg-[#81b64c]/15 text-white font-bold'
                          : 'text-zinc-300 hover:bg-zinc-800/70'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        {chDone ? (
                          <Check className="w-3.5 h-3.5 text-[#81b64c] shrink-0" />
                        ) : (
                          <span className="text-[11px] font-mono text-zinc-500 w-3.5 text-center shrink-0">
                            {idx + 1}
                          </span>
                        )}
                        <span className="text-xs font-semibold truncate">{ch.title}</span>
                      </div>
                      {chQuizzes > 0 && (
                        <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                          {chQuizzes} {t('kuis', chQuizzes === 1 ? 'quiz' : 'quizzes')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Flat Underline Mode Tabs: Read · Quiz */}
          <div className="px-4 sm:px-5 border-b border-zinc-800/70 flex items-center gap-6 shrink-0">
            <button
              type="button"
              onClick={() => handleSwitchMode('read')}
              className={`relative py-2.5 font-nunito font-extrabold text-[13px] inline-flex items-center gap-1.5 transition ${
                readerMode === 'read' ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <BookOpen
                className={`w-3.5 h-3.5 ${
                  readerMode === 'read' ? 'text-[#81b64c]' : 'text-zinc-500'
                }`}
              />
              {t('Baca', 'Read')}
              {readerMode === 'read' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#81b64c] rounded-full" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('quiz')}
              disabled={quizMoveIndices.length === 0}
              className={`relative py-2.5 font-nunito font-extrabold text-[13px] inline-flex items-center gap-1.5 transition disabled:opacity-35 ${
                readerMode === 'quiz' ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <GraduationCap
                className={`w-3.5 h-3.5 ${
                  readerMode === 'quiz' ? 'text-[#81b64c]' : 'text-zinc-500'
                }`}
              />
              {t('Kuis', 'Quiz')}
              <span
                className={`font-mono text-[11px] font-semibold tabular-nums ${
                  readerMode === 'quiz' ? 'text-[#81b64c]' : 'text-zinc-600'
                }`}
              >
                {quizMoveIndices.length}
              </span>
              {readerMode === 'quiz' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#81b64c] rounded-full" />
              )}
            </button>
          </div>

          {/* TIER 2: Scrollable Body — Immersive Classification Note + Quiz Actions / Move Sheet + Takeaways */}
          <div className="flex-1 min-h-0 flex flex-col gap-4 overflow-y-auto px-4 sm:px-5 py-4">
            {/* Hero Coach Note with Dynamic Classification Accent & Badge */}
            <div
              className="pl-3.5 border-l-2 space-y-2 transition-colors shrink-0"
              style={{
                borderColor:
                  readerMode === 'quiz' && quizState === 'wrong'
                    ? '#ef4444'
                    : activeClassificationMeta?.color ?? '#81b64c',
              }}
            >
              {activeClassification && activeBookMove && activeClassificationMeta ? (
                <div className="flex items-center gap-2">
                  <ClassificationBadge
                    classification={activeClassification}
                    size="sm"
                    language={lang}
                  />
                  <span
                    className="font-nunito font-black text-sm tracking-tight"
                    style={{ color: activeClassificationMeta.color }}
                  >
                    {activeBookMove.san} · {translateClassification(activeClassification, lang)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <OpenChessLogo className="w-4 h-4 shrink-0" />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    {readerMode === 'quiz' && quizState !== 'done'
                      ? t(
                          `Kuis ${quizStepIdx + 1} dari ${quizMoveIndices.length}`,
                          `Quiz ${quizStepIdx + 1} of ${quizMoveIndices.length}`
                        )
                      : safeCursor === 0
                      ? t('Ringkasan Bab', 'Chapter Overview')
                      : `${t('Langkah', 'Move')} ${Math.ceil(safeCursor / 2)} · ${
                          activeChapter.moves[safeCursor - 1]?.san ?? ''
                        }`}
                  </span>
                </div>
              )}

              <p className="text-[14px] leading-relaxed text-zinc-100 font-medium">
                {coachText}
              </p>

              {/* Quiz Mode Action Controls */}
              {readerMode === 'quiz' && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {(quizState === 'asking' || quizState === 'wrong') && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setQuizHintLevel((lvl) => (lvl < 2 ? ((lvl + 1) as 1 | 2) : 2))
                        }
                        className="h-8 px-3 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800/80 font-nunito font-bold text-xs inline-flex items-center gap-1.5 transition"
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                        {quizHintLevel === 0
                          ? t('Petunjuk Bidak', 'Piece Hint')
                          : quizHintLevel === 1
                            ? t('Tunjukkan Panah', 'Show Arrow')
                            : t('Panah Aktif', 'Arrow Shown')}
                      </button>
                      <button
                        type="button"
                        onClick={handleRevealQuizAnswer}
                        className="h-8 px-3 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 font-nunito font-bold text-xs inline-flex items-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> {t('Lihat Jawaban', 'Show Answer')}
                      </button>
                    </>
                  )}
                  {quizState === 'solved' && (
                    <button
                      type="button"
                      onClick={advanceToNextQuiz}
                      className="h-9 px-4 rounded-lg bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs inline-flex items-center gap-1.5 transition"
                    >
                      {quizStepIdx + 1 < quizMoveIndices.length
                        ? t('Soal Berikutnya', 'Next Question')
                        : t('Selesaikan Kuis', 'Finish Quiz')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {quizState === 'done' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => resetQuizForChapter(quizMoveIndices)}
                        className="h-9 px-3.5 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800/80 font-nunito font-bold text-xs inline-flex items-center gap-1.5 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> {t('Ulangi Kuis', 'Retry Quiz')}
                      </button>
                      {chapterIdx + 1 < selectedBook.chapters.length && (
                        <button
                          type="button"
                          onClick={() => handleSelectChapter(chapterIdx + 1)}
                          className="h-9 px-4 rounded-lg bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-xs inline-flex items-center gap-1.5 transition"
                        >
                          {t('Bab Berikutnya', 'Next Chapter')} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 2-Column Move Sheet with Inline Classification Badges (Read Mode) */}
            {readerMode === 'read' && (
              <div
                ref={moveListRef}
                className="border-t border-zinc-800/60 pt-3 max-h-[210px] overflow-y-auto font-mono text-xs shrink-0"
              >
                {moveRows.map((row) => (
                  <div
                    key={row.moveNum}
                    className="grid grid-cols-[30px_1fr_1fr] items-center gap-1 py-0.5"
                  >
                    <span className="text-zinc-600 text-[11px]">{row.moveNum}.</span>
                    {row.white ? (
                      <button
                        type="button"
                        data-ply={row.white.ply}
                        onClick={() => stepTo(row.white!.ply, true)}
                        className={`px-2 py-1 rounded-md text-left flex items-center justify-between gap-1.5 transition ${
                          !freeExploreFen && safeCursor === row.white.ply
                            ? 'bg-zinc-800 text-white font-bold'
                            : 'text-zinc-300 hover:bg-zinc-800/50'
                        }`}
                        style={
                          !freeExploreFen && safeCursor === row.white.ply && row.white.classification
                            ? {
                                backgroundColor: `${CLASSIFICATION_META[row.white.classification].color}26`,
                                color: '#ffffff',
                              }
                            : undefined
                        }
                      >
                        <span
                          style={
                            row.white.classification === 'brilliant' ||
                            row.white.classification === 'blunder'
                              ? { color: CLASSIFICATION_META[row.white.classification].color }
                              : undefined
                          }
                        >
                          {row.white.san}
                        </span>
                        {row.white.classification ? (
                          <ClassificationBadge
                            classification={row.white.classification}
                            size="xs"
                            language={lang}
                          />
                        ) : row.white.isQuiz ? (
                          <span
                            className="size-1.5 rounded-full bg-[#81b64c]"
                            title={t('Momen Kuis', 'Quiz Moment')}
                          />
                        ) : row.white.hasNote ? (
                          <span
                            className="size-1.5 rounded-full bg-zinc-600"
                            title={t('Ada catatan', 'Has note')}
                          />
                        ) : null}
                      </button>
                    ) : (
                      <span className="px-2 text-zinc-700">…</span>
                    )}

                    {row.black ? (
                      <button
                        type="button"
                        data-ply={row.black.ply}
                        onClick={() => stepTo(row.black!.ply, true)}
                        className={`px-2 py-1 rounded-md text-left flex items-center justify-between gap-1.5 transition ${
                          !freeExploreFen && safeCursor === row.black.ply
                            ? 'bg-zinc-800 text-white font-bold'
                            : 'text-zinc-300 hover:bg-zinc-800/50'
                        }`}
                        style={
                          !freeExploreFen && safeCursor === row.black.ply && row.black.classification
                            ? {
                                backgroundColor: `${CLASSIFICATION_META[row.black.classification].color}26`,
                                color: '#ffffff',
                              }
                            : undefined
                        }
                      >
                        <span
                          style={
                            row.black.classification === 'brilliant' ||
                            row.black.classification === 'blunder'
                              ? { color: CLASSIFICATION_META[row.black.classification].color }
                              : undefined
                          }
                        >
                          {row.black.san}
                        </span>
                        {row.black.classification ? (
                          <ClassificationBadge
                            classification={row.black.classification}
                            size="xs"
                            language={lang}
                          />
                        ) : row.black.isQuiz ? (
                          <span
                            className="size-1.5 rounded-full bg-[#81b64c]"
                            title={t('Momen Kuis', 'Quiz Moment')}
                          />
                        ) : row.black.hasNote ? (
                          <span
                            className="size-1.5 rounded-full bg-zinc-600"
                            title={t('Ada catatan', 'Has note')}
                          />
                        ) : null}
                      </button>
                    ) : (
                      <span />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Key Takeaways (quiet flat list, no box-in-box!) */}
            {(readerMode === 'read' || quizState === 'done') && (
              <div className="border-t border-zinc-800/60 pt-3 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  {t('Poin Kunci Bab Ini', 'Key Takeaways')}
                </p>
                <ul className="space-y-1.5">
                  {activeChapter.takeaways.map((tip, i) => (
                    <li
                      key={i}
                      className="text-xs text-zinc-400 flex items-start gap-2 leading-relaxed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#81b64c] shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* TIER 3: Flat Ghost Playback + Footer Actions */}
          <div className="border-t border-zinc-800/70 bg-[#0f0f13] px-3 sm:px-4 py-2 space-y-1.5 shrink-0">
            {readerMode === 'read' && (
              <div className="grid grid-cols-5 gap-1">
                <button
                  type="button"
                  disabled={safeCursor === 0}
                  onClick={() => stepTo(0)}
                  className="h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center disabled:opacity-30 transition"
                  aria-label={t('Awal bab', 'Start')}
                  title={t('Awal bab', 'Start')}
                >
                  <ChevronFirst className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={safeCursor === 0}
                  onClick={() => stepTo(safeCursor - 1)}
                  className="h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center disabled:opacity-30 transition"
                  aria-label={t('Langkah sebelumnya', 'Previous move')}
                  title={t('Langkah sebelumnya', 'Previous move')}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (safeCursor >= activeChapter.moves.length) {
                      setCursor(0);
                      setIsAutoPlaying(true);
                    } else {
                      setIsAutoPlaying((p) => !p);
                    }
                  }}
                  className="h-8 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center transition"
                  aria-label={
                    isAutoPlaying ? t('Jeda otomatis', 'Pause') : t('Putar otomatis', 'Auto-play')
                  }
                  title={
                    isAutoPlaying ? t('Jeda otomatis', 'Pause') : t('Putar otomatis', 'Auto-play')
                  }
                >
                  {isAutoPlaying ? (
                    <Pause className="w-4 h-4 text-[#81b64c]" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={safeCursor >= activeChapter.moves.length}
                  onClick={() => stepTo(safeCursor + 1, true)}
                  className="h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center disabled:opacity-30 transition"
                  aria-label={t('Langkah berikutnya', 'Next move')}
                  title={t('Langkah berikutnya', 'Next move')}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={safeCursor >= activeChapter.moves.length}
                  onClick={() => stepTo(activeChapter.moves.length)}
                  className="h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 flex items-center justify-center disabled:opacity-30 transition"
                  aria-label={t('Akhir bab', 'End')}
                  title={t('Akhir bab', 'End')}
                >
                  <ChevronLast className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onAnalyzePgn(chapterTimeline.chapterPgn)}
                className="h-8 px-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 font-nunito font-bold text-xs inline-flex items-center gap-1.5 transition"
              >
                <Cpu className="w-3.5 h-3.5" /> {t('Buka di Game Review', 'Open in Game Review')}
              </button>
              {chapterIdx + 1 < selectedBook.chapters.length && readerMode === 'read' && (
                <button
                  type="button"
                  onClick={() => handleSelectChapter(chapterIdx + 1)}
                  className="h-8 px-3 rounded-lg text-[#a3d96c] hover:text-white hover:bg-[#81b64c]/15 font-nunito font-extrabold text-xs inline-flex items-center gap-1 transition shrink-0"
                  title={t('Lanjut ke bab berikutnya', 'Go to next chapter')}
                >
                  {t(`Bab ${chapterIdx + 2}`, `Ch. ${chapterIdx + 2}`)}{' '}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
