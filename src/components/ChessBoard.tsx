import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Chess, type Square } from 'chess.js';
import type {
  AppLanguage,
  BoardTheme,
  MoveClassification,
  PieceColor,
  PieceStyle,
} from '../types/chess';
import { ChessPieceSvg, getPieceDataUri } from './ChessPieces';
import { ClassificationBadge } from './ClassificationBadge';
import { formatEvalScore } from '../lib/engine';
import { triggerChessHaptic } from '../lib/sound';

// cm-chessboard color tokens
export const BOARD_THEMES: Record<
  BoardTheme,
  {
    name: string;
    shortName: string;
    nameEn: string;
    shortNameEn: string;
    light: string;
    dark: string;
    coordLight: string;
    coordDark: string;
    lastHighlight: string;
    hintHighlight: string;
  }
> = {
  wood: {
    name: 'Default',
    shortName: 'Default',
    nameEn: 'Default',
    shortNameEn: 'Default',
    light: '#ecdab9',
    dark: '#c5a076',
    coordLight: '#b5936d',
    coordDark: '#eeddbf',
    lastHighlight: 'rgba(228, 228, 47, 0.5)',
    hintHighlight: 'rgba(14, 162, 157, 0.5)',
  },
  lichess: {
    name: 'Lichess',
    shortName: 'Lichess',
    nameEn: 'Lichess',
    shortNameEn: 'Lichess',
    light: '#efd9b5',
    dark: '#b58864',
    coordLight: '#b58864',
    coordDark: '#efd9b5',
    lastHighlight: 'rgba(228, 228, 47, 0.5)',
    hintHighlight: 'rgba(14, 162, 157, 0.5)',
  },
  green: {
    name: 'Hijau',
    shortName: 'Hijau',
    nameEn: 'Green',
    shortNameEn: 'Green',
    light: '#e4eed9',
    dark: '#699865',
    coordLight: '#699865',
    coordDark: '#e4eed9',
    lastHighlight: 'rgba(255, 255, 51, 0.5)',
    hintHighlight: 'rgba(14, 162, 157, 0.5)',
  },
  blue: {
    name: 'Biru',
    shortName: 'Biru',
    nameEn: 'Blue',
    shortNameEn: 'Blue',
    light: '#d8ecfb',
    dark: '#86afcf',
    coordLight: '#6d98b9',
    coordDark: '#e6f3fd',
    lastHighlight: 'rgba(0, 165, 255, 0.42)',
    hintHighlight: 'rgba(255, 255, 51, 0.55)',
  },
  darkblue: {
    name: 'Biru Gelap',
    shortName: 'Gelap',
    nameEn: 'Dark Blue',
    shortNameEn: 'Dark',
    light: '#eae9d2',
    dark: '#4b7399',
    coordLight: '#4b7399',
    coordDark: '#eae9d2',
    lastHighlight: 'rgba(0, 165, 255, 0.45)',
    hintHighlight: 'rgba(255, 255, 51, 0.55)',
  },
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export interface BoardArrow {
  from: string;
  to: string;
  color?: string;
}

export interface BoardBadge {
  square: string;
  type: 'correct' | 'incorrect' | MoveClassification;
}

interface ChessBoardProps {
  fen: string;
  orientation?: PieceColor;
  interactive?: boolean;
  allowedColor?: PieceColor | 'both';
  theme?: BoardTheme;
  pieceStyle?: PieceStyle;
  showCoordinates?: boolean;
  lastMove?: { from: string; to: string } | null;
  arrows?: BoardArrow[];
  hintSquare?: string | null;
  highlightSquares?: string[];
  badge?: BoardBadge | null;
  showEvalBar?: boolean;
  evalCp?: number;
  evalMate?: number;
  language?: AppLanguage;
  onMove?: (from: string, to: string, promotion?: string) => boolean | void;
}

interface SlidingPieceAnim {
  id: number;
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: PieceColor;
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  toSquare: string;
  active: boolean;
}

interface ActiveDrag {
  from: string;
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: PieceColor;
  startX: number;
  startY: number;
  curX: number;
  curY: number;
  moved: boolean;
  wasAlreadySelected: boolean;
  hoverSquare: string | null;
}

function squareToGrid(square: string, orientation: PieceColor): { col: number; row: number } {
  const f = FILES.indexOf(square[0]);
  const r = RANKS.indexOf(square[1]);
  return {
    col: orientation === 'w' ? f : 7 - f,
    row: orientation === 'w' ? r : 7 - r,
  };
}

function gridToSquare(col: number, row: number, orientation: PieceColor): string | null {
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  const f = orientation === 'w' ? col : 7 - col;
  const r = orientation === 'w' ? row : 7 - row;
  return `${FILES[f]}${RANKS[r]}`;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation = 'w',
  interactive = true,
  allowedColor = 'both',
  theme = 'wood',
  pieceStyle = 'classic',
  showCoordinates = true,
  lastMove = null,
  arrows = [],
  hintSquare = null,
  highlightSquares = [],
  badge = null,
  showEvalBar = false,
  evalCp = 0,
  evalMate,
  language = 'en',
  onMove,
}) => {
  const isEn = language === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [hoveredSquare, setHoveredSquare] = useState<string | null>(null);
  const [drag, setDrag] = useState<ActiveDrag | null>(null);
  const [sliding, setSliding] = useState<SlidingPieceAnim | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
    color: PieceColor;
  } | null>(null);

  // User right-click arrows & square marks (Lichess behavior)
  const [userArrows, setUserArrows] = useState<BoardArrow[]>([]);
  const [userMarks, setUserMarks] = useState<string[]>([]);
  const rightDragFromRef = useRef<string | null>(null);

  const skipNextSlideRef = useRef(false);
  const prevFenRef = useRef(fen);
  const animCounterRef = useRef(0);
  const lastMoveRef = useRef(lastMove);
  lastMoveRef.current = lastMove;
  const orientationRef = useRef(orientation);
  orientationRef.current = orientation;
  const dragRef = useRef<ActiveDrag | null>(null);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);
  const chessRef = useRef(chess);
  chessRef.current = chess;

  const boardMatrix = chess.board();
  const palette = BOARD_THEMES[theme] ?? BOARD_THEMES.wood;

  // Reset sliding if board flips
  useEffect(() => {
    setSliding(null);
  }, [orientation]);

  // Trigger crisp 175ms cm-chessboard sliding animation ONLY when FEN actually changes
  // (never cancelled by unrelated parent re-renders or inline lastMove object refs!)
  useEffect(() => {
    if (prevFenRef.current === fen) return;
    prevFenRef.current = fen;
    setSelectedSquare(null);
    setHoveredSquare(null);
    setPendingPromotion(null);
    dragRef.current = null;
    setDrag(null);

    if (skipNextSlideRef.current) {
      skipNextSlideRef.current = false;
      setSliding(null);
      return;
    }

    const lm = lastMoveRef.current;
    const ch = chessRef.current;
    const orient = orientationRef.current;

    if (lm) {
      const destPiece = ch.get(lm.to as Square);
      if (destPiece) {
        const fromPos = squareToGrid(lm.from, orient);
        const toPos = squareToGrid(lm.to, orient);
        const id = ++animCounterRef.current;

        setSliding({
          id,
          type: destPiece.type,
          color: destPiece.color,
          fromCol: fromPos.col,
          fromRow: fromPos.row,
          toCol: toPos.col,
          toRow: toPos.row,
          toSquare: lm.to,
          active: false,
        });

        const raf1 = requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setSliding((cur) => (cur && cur.id === id ? { ...cur, active: true } : cur));
          });
        });

        const timer = window.setTimeout(() => {
          setSliding((cur) => (cur && cur.id === id ? null : cur));
        }, 190);

        return () => {
          cancelAnimationFrame(raf1);
          window.clearTimeout(timer);
        };
      }
    }
    setSliding(null);
  }, [fen]);

  const legalTargets = useMemo(() => {
    const src = drag?.from ?? selectedSquare;
    if (!src || !interactive) return new Map<string, boolean>();
    const map = new Map<string, boolean>();
    try {
      const moves = chess.moves({ square: src as Square, verbose: true });
      for (const m of moves) {
        // Hard chess-rule guard: a King can NEVER be captured!
        if (m.captured === 'k') continue;
        map.set(m.to, Boolean(m.captured));
      }
    } catch {
      // ignore
    }
    return map;
  }, [chess, selectedSquare, drag?.from, interactive]);

  const checkKingSquare = useMemo(() => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = boardMatrix[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          return `${FILES[c]}${RANKS[r]}`;
        }
      }
    }
    return null;
  }, [chess, boardMatrix]);

  const canMovePiece = (sq: string): boolean => {
    if (!interactive) return false;
    const piece = chess.get(sq as Square);
    if (!piece) return false;
    if (piece.color !== chess.turn()) return false;
    if (allowedColor !== 'both' && piece.color !== allowedColor) return false;
    return true;
  };

  const getSquareFromClientXY = (clientX: number, clientY: number): string | null => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    if (relX < 0 || relY < 0 || relX >= rect.width || relY >= rect.height) return null;
    const col = Math.floor((relX / rect.width) * 8);
    const row = Math.floor((relY / rect.height) * 8);
    return gridToSquare(col, row, orientation);
  };

  const commitMove = (from: string, to: string, viaDrag: boolean) => {
    if (from === to) return false;
    const piece = chess.get(from as Square);
    const legalMoves = chess
      .moves({ square: from as Square, verbose: true })
      .filter((m) => m.captured !== 'k');
    const matching = legalMoves.filter((m) => m.to === to);
    if (matching.length === 0) return false;

    if (piece?.type === 'p' && matching.some((m) => m.promotion)) {
      setPendingPromotion({ from, to, color: piece.color });
      setSelectedSquare(null);
      return true;
    }

    if (viaDrag) {
      skipNextSlideRef.current = true;
    }
    setUserArrows([]);
    setUserMarks([]);
    setSelectedSquare(null);
    onMove?.(from, to);
    return true;
  };

  // Synchronous pointer move/up handlers on board container (zero React useEffect race conditions!)
  const handleBoardPointerMove = (e: React.PointerEvent) => {
    const cur = dragRef.current;
    if (!cur) return;
    const dist = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
    const hoverSq = getSquareFromClientXY(e.clientX, e.clientY);
    const next: ActiveDrag = {
      ...cur,
      curX: e.clientX,
      curY: e.clientY,
      moved: cur.moved || dist > 5,
      hoverSquare: hoverSq,
    };
    dragRef.current = next;
    setDrag(next);
  };

  const finishDrag = (clientX: number, clientY: number) => {
    const cur = dragRef.current;
    if (!cur) return;
    dragRef.current = null;
    setDrag(null);
    const dropSq = getSquareFromClientXY(clientX, clientY);
    if (cur.moved) {
      if (dropSq && dropSq !== cur.from) {
        commitMove(cur.from, dropSq, true);
      } else {
        setSelectedSquare(null);
      }
    } else {
      // Short click: keep selected on 1st click, deselect on 2nd click
      setSelectedSquare(cur.wasAlreadySelected ? null : cur.from);
    }
  };

  const handleBoardPointerUp = (e: React.PointerEvent) => {
    if (e.button === 0 && dragRef.current) {
      try {
        boardRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      finishDrag(e.clientX, e.clientY);
    }
  };

  const handleSquarePointerDown = (e: React.PointerEvent, sq: string) => {
    // Right mouse button -> start right-click arrow / square highlight
    if (e.button === 2) {
      e.preventDefault();
      rightDragFromRef.current = sq;
      return;
    }
    if (e.button !== 0) return;

    // Clear right-click drawings on any left click
    if (userArrows.length > 0 || userMarks.length > 0) {
      setUserArrows([]);
      setUserMarks([]);
    }

    if (!interactive) return;

    // If a piece is already selected and user clicks a legal destination square -> slide move immediately!
    if (selectedSquare && legalTargets.has(sq)) {
      e.preventDefault();
      commitMove(selectedSquare, sq, false);
      return;
    }

    // If user presses on a movable piece -> begin smooth 60fps pointer drag (hybrid click+drag)
    if (canMovePiece(sq)) {
      const piece = chess.get(sq as Square);
      if (!piece) return;
      e.preventDefault();
      if (e.pointerType === 'touch') {
        triggerChessHaptic('pickup');
      }
      try {
        boardRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // ignore if synthetic event
      }
      const wasAlreadySelected = selectedSquare === sq;
      const nextDrag: ActiveDrag = {
        from: sq,
        type: piece.type,
        color: piece.color,
        startX: e.clientX,
        startY: e.clientY,
        curX: e.clientX,
        curY: e.clientY,
        moved: false,
        wasAlreadySelected,
        hoverSquare: sq,
      };
      dragRef.current = nextDrag;
      setSelectedSquare(sq);
      setDrag(nextDrag);
    } else {
      setSelectedSquare(null);
    }
  };

  const handleSquarePointerUp = (e: React.PointerEvent, sq: string) => {
    if (e.button === 2 && rightDragFromRef.current) {
      const from = rightDragFromRef.current;
      rightDragFromRef.current = null;
      if (from === sq) {
        setUserMarks((prev) =>
          prev.includes(sq) ? prev.filter((x) => x !== sq) : [...prev, sq]
        );
      } else {
        setUserArrows((prev) => {
          const exists = prev.some((a) => a.from === from && a.to === sq);
          return exists
            ? prev.filter((a) => !(a.from === from && a.to === sq))
            : [...prev, { from, to: sq, color: '#fa0' }];
        });
      }
    }
  };

  // Eval bar calculation
  const whiteEvalPct = useMemo(() => {
    if (evalMate !== undefined) return evalMate > 0 ? 97 : 3;
    const clamped = Math.max(-900, Math.min(900, evalCp));
    return Math.max(4, Math.min(96, 50 + (clamped / 900) * 45));
  }, [evalCp, evalMate]);

  const evalLabel = formatEvalScore(evalCp, evalMate).replace(/^\+0\.0$/, '0.0');
  const whiteWinning = evalMate !== undefined ? evalMate > 0 : evalCp >= 0;

  const displayRows = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const displayCols = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

  const allArrows = useMemo(() => [...arrows, ...userArrows], [arrows, userArrows]);
  const boardRect = boardRef.current?.getBoundingClientRect();
  const squarePx = boardRect ? boardRect.width / 8 : 75;

  // Render cm-chessboard arrow geometry (viewBox 0..800, 100 per square, shaft width 18px = 18% of square)
  const renderArrowGeometry = (from: string, to: string, color: string, key: string) => {
    const p1 = squareToGrid(from, orientation);
    const p2 = squareToGrid(to, orientation);
    const x1 = p1.col * 100 + 50;
    const y1 = p1.row * 100 + 50;
    const x2 = p2.col * 100 + 50;
    const y2 = p2.row * 100 + 50;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return null;
    const ux = dx / len;
    const uy = dy / len;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

    // Start slightly inside source square, end cleanly at arrowhead base
    const startOffset = 18;
    const headLen = 36;
    const headHalfW = 24;
    const shaftHalfW = 8.8;

    const sx = x1 + ux * startOffset;
    const sy = y1 + uy * startOffset;
    const tipX = x2 - ux * 6;
    const tipY = y2 - uy * 6;
    const totalDrawLen = Math.max(12, Math.hypot(tipX - sx, tipY - sy));
    const shaftLen = Math.max(4, totalDrawLen - headLen);

    return (
      <g
        key={key}
        transform={`translate(${sx}, ${sy}) rotate(${angle})`}
        opacity="0.82"
      >
        <path
          d={`M 0,${-shaftHalfW} L ${shaftLen},${-shaftHalfW} L ${shaftLen},${-headHalfW} L ${totalDrawLen},0 L ${shaftLen},${headHalfW} L ${shaftLen},${shaftHalfW} L 0,${shaftHalfW} Z`}
          fill={color}
        />
      </g>
    );
  };

  const activeHoverSq = drag?.moved ? drag.hoverSquare : hoveredSquare;
  const markerFrameSquare =
    activeHoverSq && legalTargets.has(activeHoverSq)
      ? activeHoverSq
      : drag?.from ?? selectedSquare;

  return (
    <div className="flex items-stretch gap-1.5 sm:gap-2 w-full select-none">
      {/* vertical Eval Bar */}
      {showEvalBar && (
        <div
          className="relative w-5 sm:w-7 md:w-8 rounded-[3px] overflow-hidden bg-zinc-700 flex flex-col shrink-0"
          title={t(`Evaluasi engine: ${evalLabel}`, `Engine evaluation: ${evalLabel}`)}
          aria-label={t(`Evaluasi engine ${evalLabel}`, `Engine evaluation ${evalLabel}`)}
        >
          <div
            className="w-full bg-zinc-700 transition-all duration-300"
            style={{
              order: orientation === 'w' ? 1 : 2,
              height: `${100 - whiteEvalPct}%`,
            }}
          />
          <div
            className="w-full bg-white flex-1 transition-all duration-300"
            style={{ order: orientation === 'w' ? 2 : 1 }}
          />
          <span
            className={`absolute inset-x-0 text-[9px] sm:text-[11px] font-semibold text-center leading-none py-1 sm:py-1.5 z-10 ${
              (orientation === 'w' && whiteWinning) || (orientation === 'b' && !whiteWinning)
                ? 'bottom-0'
                : 'top-0'
            } ${whiteWinning ? 'text-black' : 'text-white'}`}
          >
            {evalLabel}
          </span>
        </div>
      )}

      {/* Main Board Container */}
      <div
        ref={boardRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerMove={handleBoardPointerMove}
        onPointerUp={handleBoardPointerUp}
        onPointerCancel={handleBoardPointerUp}
        onPointerLeave={() => setHoveredSquare(null)}
        className={`relative w-full aspect-square overflow-visible rounded-[2px] shadow-[0_8px_28px_rgba(0,0,0,0.45)] touch-none ${
          drag?.moved ? 'cursor-grabbing' : ''
        }`}
      >
        {/* 8x8 Squares Layer */}
        <div className="grid grid-cols-8 grid-rows-8 w-full h-full rounded-[2px] overflow-hidden">
          {displayRows.map((r, visualRow) =>
            displayCols.map((c, visualCol) => {
              const sq = `${FILES[c]}${RANKS[r]}`;
              const piece = boardMatrix[r][c];
              const isLight = (r + c) % 2 === 0;
              const isLast = Boolean(lastMove && (lastMove.from === sq || lastMove.to === sq));
              const showMarkerFrame = markerFrameSquare === sq;
              const isHintSq = hintSquare === sq || highlightSquares.includes(sq);
              const isUserMarked = userMarks.includes(sq);
              const isCheck = checkKingSquare === sq;
              const isTarget = legalTargets.has(sq);
              const isCaptureTarget = legalTargets.get(sq) === true;

              const hidePieceForDrag = Boolean(drag?.moved && drag.from === sq);
              const hidePieceForSlide = Boolean(sliding && sliding.toSquare === sq);

              const coordColor = isLight ? palette.coordLight : palette.coordDark;
              const movable = canMovePiece(sq);

              return (
                <div
                  key={sq}
                  onPointerEnter={() => setHoveredSquare(sq)}
                  onPointerDown={(e) => handleSquarePointerDown(e, sq)}
                  onPointerUp={(e) => handleSquarePointerUp(e, sq)}
                  style={{ backgroundColor: isLight ? palette.light : palette.dark }}
                  className={`relative flex items-center justify-center ${
                    drag?.moved
                      ? 'cursor-grabbing'
                      : movable
                      ? 'cursor-grab'
                      : isTarget
                      ? 'cursor-pointer'
                      : 'cursor-default'
                  }`}
                  data-square={sq}
                >
                  {/* Exact cm-chessboard last-move-highlight (#e4e42f @ 0.5) */}
                  {isLast && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: palette.lastHighlight }}
                    />
                  )}

                  {/* Exact cm-chessboard hint-highlight (#0ea29d @ 0.5 teal) */}
                  {isHintSq && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: palette.hintHighlight }}
                    />
                  )}

                  {/* User right-click highlight */}
                  {isUserMarked && (
                    <div className="absolute inset-0 bg-amber-500/45 pointer-events-none" />
                  )}

                  {/* Check king radial glow */}
                  {isCheck && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(239,68,68,0.88) 0%, rgba(220,38,38,0.32) 56%, transparent 76%)',
                      }}
                    />
                  )}

                  {/* Exact cm-chessboard marker-frame (4 dark corner brackets: follows selected piece & moves onto hovered/dragged guide square!) */}
                  {showMarkerFrame && (
                    <svg
                      viewBox="0 0 100 100"
                      className="absolute inset-0 w-full h-full pointer-events-none z-20"
                      aria-hidden="true"
                    >
                      <path
                        d="M 4,24 L 4,4 L 24,4 M 76,4 L 96,4 L 96,24 M 96,76 L 96,96 L 76,96 M 24,96 L 4,96 L 4,76"
                        fill="none"
                        stroke="#000000"
                        strokeWidth="5.5"
                        strokeOpacity="0.48"
                        strokeLinecap="square"
                      />
                    </svg>
                  )}

                  {/* Coordinates */}
                  {showCoordinates && visualCol === 0 && (
                    <span
                      style={{ color: coordColor }}
                      className="absolute top-0.5 left-1 text-[10px] sm:text-[11px] font-semibold leading-none pointer-events-none"
                    >
                      {RANKS[r]}
                    </span>
                  )}
                  {showCoordinates && visualRow === 7 && (
                    <span
                      style={{ color: coordColor }}
                      className="absolute bottom-0.5 right-1 text-[10px] sm:text-[11px] font-semibold leading-none pointer-events-none"
                    >
                      {FILES[c]}
                    </span>
                  )}

                  {/* Piece */}
                  {piece && !hidePieceForDrag && !hidePieceForSlide && (
                    <div className="w-[89%] h-[89%] z-10 pointer-events-none">
                      <ChessPieceSvg
                        type={piece.type}
                        color={piece.color}
                        styleVariant={pieceStyle}
                      />
                    </div>
                  )}

                  {/* Exact cm-chessboard markers-top-layer: marker-dot (quiet) & marker-circle (capture) */}
                  {isTarget && !isCaptureTarget && (
                    <div
                      className="w-[27%] h-[27%] rounded-full pointer-events-none z-20"
                      style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}
                    />
                  )}
                  {isTarget && isCaptureTarget && (
                    <div
                      className="absolute inset-[5%] rounded-full pointer-events-none z-20"
                      style={{ border: '5px solid rgba(0, 0, 0, 0.28)' }}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Exact cm-chessboard Sliding Piece Overlay (175ms smooth glide) */}
        {sliding && (
          <div
            className="absolute top-0 left-0 w-[12.5%] h-[12.5%] flex items-center justify-center pointer-events-none z-30 will-change-transform"
            style={{
              transform: `translate(${(sliding.active ? sliding.toCol : sliding.fromCol) * 100}%, ${
                (sliding.active ? sliding.toRow : sliding.fromRow) * 100
              }%)`,
              transition: sliding.active
                ? 'transform 175ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            }}
          >
            <div className="w-[89%] h-[89%]">
              <ChessPieceSvg
                type={sliding.type}
                color={sliding.color}
                styleVariant={pieceStyle}
              />
            </div>
          </div>
        )}

        {/* Exact cm-chessboard Arrows Layer (sharp amber/orange shaft + clean arrowhead) */}
        {allArrows.length > 0 && (
          <svg
            viewBox="0 0 800 800"
            className="absolute inset-0 w-full h-full pointer-events-none z-25"
            aria-hidden="true"
          >
            {allArrows.map((a, idx) =>
              renderArrowGeometry(a.from, a.to, a.color || '#fa0', `arrow-${idx}-${a.from}-${a.to}`)
            )}
          </svg>
        )}

        {/* Exact Top-Right Square Badge (#correct green check / #incorrect red X / Chess.com Classification Badge) */}
        {badge &&
          (() => {
            const pos = squareToGrid(badge.square, orientation);
            const isBasic = badge.type === 'correct' || badge.type === 'incorrect';
            return (
              <div
                className="absolute top-0 left-0 w-[12.5%] h-[12.5%] pointer-events-none z-35"
                style={{
                  transform: `translate(${pos.col * 100}%, ${pos.row * 100}%)`,
                }}
              >
                {isBasic ? (
                  <div
                    className={`absolute -top-[12%] -right-[12%] w-[36%] h-[36%] rounded-full flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.45)] ring-2 ring-white/90 ${
                      badge.type === 'correct' ? 'bg-[#22c55e]' : 'bg-[#ef4444]'
                    }`}
                  >
                    {badge.type === 'correct' ? (
                      <svg viewBox="0 0 20 20" className="w-[65%] h-[65%]" fill="none">
                        <path
                          d="M4.5 10.5L8.2 14.2L15.8 6.5"
                          stroke="#ffffff"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 20 20" className="w-[62%] h-[62%]" fill="none">
                        <path
                          d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
                          stroke="#ffffff"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </div>
                ) : (
                  <div className="absolute -top-[14%] -right-[14%] w-[42%] h-[42%] rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.55)] ring-2 ring-[#09090b]/80">
                    <ClassificationBadge
                      classification={badge.type as MoveClassification}
                      size="board"
                    />
                  </div>
                )}
              </div>
            );
          })()}

        {/* Smooth 60fps Floating Dragged Piece (portaled to body so CSS containment/transforms never offset cursor) */}
        {drag?.moved &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="fixed top-0 left-0 pointer-events-none z-[9999] will-change-transform"
              style={{
                width: `${squarePx * 1.05}px`,
                height: `${squarePx * 1.05}px`,
                transform: `translate(${drag.curX - (squarePx * 1.05) / 2}px, ${
                  drag.curY - (squarePx * 1.05) / 2
                }px)`,
                filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
              }}
            >
              <ChessPieceSvg type={drag.type} color={drag.color} styleVariant={pieceStyle} />
            </div>,
            document.body
          )}

        {/* Promotion modal */}
        {pendingPromotion && (
          <div className="absolute inset-0 bg-black/70 z-40 flex items-center justify-center p-4 rounded-[2px]">
            <div className="bg-[#18181b] border border-zinc-700 rounded-xl p-4 shadow-xl text-center">
              <p className="font-nunito text-sm font-bold text-white mb-3">
                {t('Pilih Promosi', 'Choose Promotion')}
              </p>
              <div className="flex items-center gap-2">
                {(['q', 'r', 'b', 'n'] as const).map((promo) => (
                  <button
                    key={promo}
                    type="button"
                    onClick={() => {
                      onMove?.(pendingPromotion.from, pendingPromotion.to, promo);
                      setPendingPromotion(null);
                    }}
                    className="w-14 h-14 p-1.5 rounded-lg bg-zinc-800 hover:bg-violet-500/30 border border-zinc-700 transition"
                    aria-label={t(`Promosi ke ${promo}`, `Promote to ${promo}`)}
                  >
                    <ChessPieceSvg
                      type={promo}
                      color={pendingPromotion.color}
                      styleVariant={pieceStyle}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPendingPromotion(null)}
                className="mt-3 text-xs text-zinc-400 hover:text-white"
              >
                {t('Batal', 'Cancel')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Fast zero-chess.js FEN piece placement parser for thumbnail MiniBoards.
 * Avoids full move-generator instantiation (100x faster than `new Chess(fen)`).
 */
interface MiniPiece {
  row: number;
  col: number;
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: PieceColor;
}

const DEFAULT_FEN_PLACEMENT = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

function parseFenPieces(fen: string): MiniPiece[] {
  const placement = (fen || DEFAULT_FEN_PLACEMENT).split(' ')[0] || DEFAULT_FEN_PLACEMENT;
  const ranks = placement.split('/');
  if (ranks.length !== 8) {
    return fen === DEFAULT_FEN_PLACEMENT ? [] : parseFenPieces(DEFAULT_FEN_PLACEMENT);
  }
  const pieces: MiniPiece[] = [];
  for (let r = 0; r < 8; r++) {
    let c = 0;
    const rankStr = ranks[r];
    for (let i = 0; i < rankStr.length && c < 8; i++) {
      const ch = rankStr[i];
      if (ch >= '1' && ch <= '8') {
        c += ch.charCodeAt(0) - 48;
      } else {
        const lower = ch.toLowerCase();
        if (
          lower === 'p' ||
          lower === 'n' ||
          lower === 'b' ||
          lower === 'r' ||
          lower === 'q' ||
          lower === 'k'
        ) {
          pieces.push({
            row: r,
            col: c,
            type: lower,
            color: ch === lower ? 'b' : 'w',
          });
          c++;
        }
      }
    }
  }
  return pieces;
}

/**
 * Ultra-fast square thumbnail board for horizontal course/book/puzzle cards.
 * Uses a single CSS checkerboard + only occupied piece nodes (3x fewer DOM nodes, 0 chess.js calls).
 */
export const MiniBoard: React.FC<{
  fen: string;
  orientation?: PieceColor;
  theme?: BoardTheme;
  pieceStyle?: PieceStyle;
}> = React.memo(({ fen, orientation = 'w', theme = 'wood', pieceStyle = 'classic' }) => {
  const pieces = useMemo(() => parseFenPieces(fen), [fen]);
  const palette = BOARD_THEMES[theme] ?? BOARD_THEMES.wood;

  return (
    <div
      className="relative w-full h-full aspect-square rounded-lg overflow-hidden ring-1 ring-white/10 ring-inset"
      style={{
        backgroundColor: palette.light,
        backgroundImage: `conic-gradient(${palette.dark} 90deg, ${palette.light} 90deg 180deg, ${palette.dark} 180deg 270deg, ${palette.light} 270deg)`,
        backgroundSize: '25% 25%',
      }}
    >
      {pieces.map((p) => {
        const displayRow = orientation === 'w' ? p.row : 7 - p.row;
        const displayCol = orientation === 'w' ? p.col : 7 - p.col;
        return (
          <div
            key={`${p.row}-${p.col}`}
            className="absolute flex items-center justify-center pointer-events-none"
            style={{
              width: '12.5%',
              height: '12.5%',
              left: `${displayCol * 12.5}%`,
              top: `${displayRow * 12.5}%`,
            }}
          >
            <img
              src={getPieceDataUri(p.type, p.color, pieceStyle)}
              alt=""
              draggable={false}
              className="w-[88%] h-[88%] select-none pointer-events-none"
            />
          </div>
        );
      })}
    </div>
  );
});
