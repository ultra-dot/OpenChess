import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudCheck,
  Copy,
  FileUp,
  Filter,
  Play,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  Course,
  EngineLine,
  LichessExplorerMove,
  MoveAnnotation,
  OpeningLine,
  PieceColor,
} from '../types/chess';
import { ChessBoard, type BoardArrow } from './ChessBoard';
import { ChessPieceSvg } from './ChessPieces';
import { NavChessIcon } from './NavIcons';
import { SettingsModal } from './SettingsModal';
import { computePreviewFen, parsePgnToLines } from '../lib/pgnParser';
import { fetchLichessExplorer, fetchLichessStudyPgn } from '../lib/lichess';
import { evaluateFenAsync, formatEvalScore, streamStockfishAnalysis } from '../lib/engine';
import { playSoundForMove } from '../lib/sound';
import { translateColor } from '../lib/i18n';

interface CourseCreatorViewProps {
  settings: AppSettings;
  existingCourses: Course[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSaveCourse: (course: Course) => void;
}

interface MoveTreeNode {
  id: string;
  san: string; // '' for root
  from: string;
  to: string;
  fen: string;
  ply: number;
  note: string;
  parentId: string | null;
  children: MoveTreeNode[];
}

function createRootNode(): MoveTreeNode {
  return {
    id: 'root',
    san: '',
    from: '',
    to: '',
    fen: new Chess().fen(),
    ply: 0,
    note: '',
    parentId: null,
    children: [],
  };
}

function cloneTree(node: MoveTreeNode): MoveTreeNode {
  return {
    ...node,
    children: node.children.map(cloneTree),
  };
}

function findNode(root: MoveTreeNode, id: string): MoveTreeNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function buildTreeFromLines(lines: OpeningLine[]): MoveTreeNode {
  const root = createRootNode();
  let counter = 1;

  for (const line of lines) {
    const ch = new Chess();
    let curr = root;
    for (let i = 0; i < line.moves.length; i++) {
      const ann = line.moves[i];
      let mv;
      try {
        mv = ch.move(ann.san);
      } catch {
        break;
      }
      if (!mv) break;

      let next = curr.children.find((c) => c.san === mv.san);
      if (!next) {
        next = {
          id: `n-${counter++}`,
          san: mv.san,
          from: mv.from,
          to: mv.to,
          fen: ch.fen(),
          ply: i + 1,
          note: ann.note || '',
          parentId: curr.id,
          children: [],
        };
        curr.children.push(next);
      } else if (!next.note && ann.note) {
        next.note = ann.note;
      }
      curr = next;
    }
  }
  return root;
}

function extractLinesFromTree(root: MoveTreeNode, courseTitle: string, isEn: boolean): OpeningLine[] {
  const lines: OpeningLine[] = [];

  function dfs(node: MoveTreeNode, path: MoveAnnotation[]) {
    if (node.children.length === 0) {
      if (path.length >= 1) {
        const idx = lines.length + 1;
        lines.push({
          id: `built-line-${idx}`,
          name:
            idx === 1
              ? isEn
                ? `${courseTitle} (Main Line)`
                : `${courseTitle} (Garis Utama)`
              : isEn
              ? `${courseTitle} (Variation #${idx})`
              : `${courseTitle} (Varian #${idx})`,
          depth: idx <= 4 ? 'essentials' : idx <= 10 ? 'advanced' : 'full',
          moves: path,
        });
      }
      return;
    }
    for (const child of node.children) {
      dfs(child, [...path, { san: child.san, note: child.note.trim() || undefined }]);
    }
  }

  dfs(root, []);
  return lines;
}

function countTreeStats(root: MoveTreeNode): { totalMoves: number; annotatedMoves: number; totalLines: number } {
  let totalMoves = 0;
  let annotatedMoves = 0;
  let totalLines = 0;

  function walk(node: MoveTreeNode) {
    if (node.id !== 'root') {
      totalMoves++;
      if (node.note.trim().length > 0) annotatedMoves++;
      if (node.children.length === 0) totalLines++;
    }
    for (const c of node.children) walk(c);
  }
  walk(root);
  return { totalMoves, annotatedMoves, totalLines };
}

export const CourseCreatorView: React.FC<CourseCreatorViewProps> = ({
  settings,
  existingCourses,
  onUpdateSettings,
  onSaveCourse,
}) => {
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  // Phase: 'setup' (exact /course-creator/new) or 'editor' (exact /course-creator/<slug>)
  const [phase, setPhase] = useState<'setup' | 'editor'>('setup');

  // Setup state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<PieceColor>('w');
  const [importInput, setImportInput] = useState('');
  const [importing, setImporting] = useState(false);
  const [dragOverImport, setDragOverImport] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showCloneModal, setShowCloneModal] = useState(false);

  // Editor state
  const [treeRoot, setTreeRoot] = useState<MoveTreeNode>(() => createRootNode());
  const [selectedNodeId, setSelectedNodeId] = useState<string>('root');
  const [analysisEnabled, setAnalysisEnabled] = useState(false);
  const [commonMovesEnabled, setCommonMovesEnabled] = useState(true);
  const [ratingFilter, setRatingFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Live Engine & Common Moves Explorer state
  const [evalCp, setEvalCp] = useState(0);
  const [evalMate, setEvalMate] = useState<number | undefined>(undefined);
  const [engineLines, setEngineLines] = useState<EngineLine[]>([]);
  const [commonMoves, setCommonMoves] = useState<LichessExplorerMove[]>([]);
  const [commonSourceLabel, setCommonSourceLabel] = useState<string>('');
  const nodeIdCounter = useRef(1000);

  const selectedNode = useMemo(
    () => findNode(treeRoot, selectedNodeId) ?? treeRoot,
    [treeRoot, selectedNodeId]
  );

  const currentFen = phase === 'setup' ? new Chess().fen() : selectedNode.fen;
  const lastMove =
    phase === 'editor' && selectedNode.from && selectedNode.to
      ? { from: selectedNode.from, to: selectedNode.to }
      : null;

  // Close "Bangun dari Course yang Ada" modal on Escape key
  useEffect(() => {
    if (!showCloneModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCloneModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showCloneModal]);

  // Stockfish 19 NNUE evaluation (live 3-line stream when Analysis switch is ON; fast depth-10 for Eval Bar)
  useEffect(() => {
    if (phase === 'setup') {
      setEvalCp(0);
      setEvalMate(undefined);
      setEngineLines([]);
      return;
    }
    if (analysisEnabled) {
      const cancel = streamStockfishAnalysis(currentFen, {
        depth: 16,
        multiPv: 3,
        onUpdate: (lines) => {
          if (lines[0]) {
            setEvalCp(lines[0].scoreCp);
            setEvalMate(lines[0].mate);
          }
          setEngineLines(lines);
        },
      });
      return () => cancel();
    } else {
      let cancelled = false;
      setEngineLines([]);
      evaluateFenAsync(currentFen, { depth: 10, multiPv: 1, timeMs: 320 }).then((lines) => {
        if (!cancelled && lines[0]) {
          setEvalCp(lines[0].scoreCp);
          setEvalMate(lines[0].mate);
        }
      });
      return () => {
        cancelled = true;
      };
    }
  }, [currentFen, phase, analysisEnabled]);

  // Fetch Common Moves Explorer in Editor phase
  useEffect(() => {
    let cancelled = false;
    if (phase !== 'editor' || !commonMovesEnabled) {
      setCommonMoves([]);
      return;
    }
    const ratings =
      ratingFilter === 'beginner'
        ? [0, 1000, 1200]
        : ratingFilter === 'intermediate'
        ? [1200, 1400, 1600]
        : ratingFilter === 'advanced'
        ? [1800, 2000, 2200, 2500]
        : [1000, 1200, 1400, 1600, 1800, 2000];

    fetchLichessExplorer(currentFen, { source: 'lichess', ratings, language: lang }).then((data) => {
      if (!cancelled) {
        setCommonMoves(data?.moves ?? []);
        setCommonSourceLabel(data?.sourceLabel ?? (isEn ? 'Local ECO Book' : 'Buku ECO Lokal'));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentFen, phase, commonMovesEnabled, ratingFilter, isEn, lang]);

  // Add or navigate to a move inside the branching Move Tree
  const applySanToTree = useCallback(
    (sanOrMove: string | { from: string; to: string; promotion?: string }) => {
      const ch = new Chess(selectedNode.fen);
      let mv;
      try {
        mv = ch.move(sanOrMove);
      } catch {
        return false;
      }
      if (!mv) return false;

      playSoundForMove(ch, mv, settings.soundEnabled);

      // Check if move already exists as child of selectedNode
      const existing = selectedNode.children.find((c) => c.san === mv.san);
      if (existing) {
        setSelectedNodeId(existing.id);
        return true;
      }

      const newId = `n-${++nodeIdCounter.current}`;
      const newChild: MoveTreeNode = {
        id: newId,
        san: mv.san,
        from: mv.from,
        to: mv.to,
        fen: ch.fen(),
        ply: selectedNode.ply + 1,
        note: '',
        parentId: selectedNode.id,
        children: [],
      };

      setTreeRoot((prev) => {
        const nextRoot = cloneTree(prev);
        const parent = findNode(nextRoot, selectedNode.id);
        if (parent) {
          parent.children.push(newChild);
        }
        return nextRoot;
      });
      setSelectedNodeId(newId);
      return true;
    },
    [selectedNode, settings.soundEnabled]
  );

  // Board move handler (works in both Editor and Setup: playing on setup board automatically opens Editor!)
  const handleBoardMove = (from: string, to: string, promotion?: string) => {
    if (phase === 'setup') {
      if (!title.trim()) setTitle(t('Repertoar Baru', 'New Repertoire'));
      setPhase('editor');
      const ch = new Chess();
      const mv = ch.move({ from, to, promotion: promotion || 'q' });
      if (!mv) return false;
      playSoundForMove(ch, mv, settings.soundEnabled);
      const root = createRootNode();
      const firstId = `n-${++nodeIdCounter.current}`;
      root.children.push({
        id: firstId,
        san: mv.san,
        from: mv.from,
        to: mv.to,
        fen: ch.fen(),
        ply: 1,
        note: '',
        parentId: 'root',
        children: [],
      });
      setTreeRoot(root);
      setSelectedNodeId(firstId);
      return true;
    }
    return applySanToTree({ from, to, promotion: promotion || 'q' });
  };

  const handleUpdateNote = (text: string) => {
    setTreeRoot((prev) => {
      const next = cloneTree(prev);
      const target = findNode(next, selectedNode.id);
      if (target) target.note = text;
      return next;
    });
  };

  const handleDeleteCurrentBranch = () => {
    if (selectedNode.id === 'root' || !selectedNode.parentId) return;
    const parentId = selectedNode.parentId;
    setTreeRoot((prev) => {
      const next = cloneTree(prev);
      const parent = findNode(next, parentId);
      if (parent) {
        parent.children = parent.children.filter((c) => c.id !== selectedNode.id);
      }
      return next;
    });
    setSelectedNodeId(parentId);
  };

  const handleStartBuilding = () => {
    setErrorMsg(null);
    if (!title.trim()) {
      setTitle(t('Course Baru', 'New Course'));
    }
    setPhase('editor');
  };

  const handleCloneExisting = (c: Course) => {
    setTitle(`${c.title} (${t('Modifikasi', 'Modified')})`);
    setDescription(c.description);
    setColor(c.color);
    const built = buildTreeFromLines(c.lines);
    setTreeRoot(built);
    setSelectedNodeId(built.children[0]?.id ?? 'root');
    setShowCloneModal(false);
    setPhase('editor');
  };

  const handleImportContent = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setErrorMsg(null);
    setImporting(true);
    try {
      let pgnSource = trimmed;
      if (/lichess\.org\/study\/[A-Za-z0-9]{8}/.test(trimmed) || /^[A-Za-z0-9]{8}$/.test(trimmed)) {
        pgnSource = await fetchLichessStudyPgn(trimmed, lang);
      }
      const parsed = parsePgnToLines(pgnSource, title.trim() || t('Variasi', 'Variation'), lang);
      if (parsed.length === 0) {
        setErrorMsg(
          t(
            'Tidak ditemukan langkah catur valid. Pastikan format PGN atau link Lichess Study benar.',
            'No valid chess moves found. Make sure your PGN format or Lichess Study link is valid.'
          )
        );
        return;
      }
      const built = buildTreeFromLines(parsed);
      if (!title.trim()) {
        setTitle(parsed[0].name.replace(/\s*\(Varian.*\)$/, '') || t('Course Impor', 'Imported Course'));
      }
      setTreeRoot(built);
      setSelectedNodeId(built.children[0]?.id ?? 'root');
      setPhase('editor');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t('Gagal mengimpor data.', 'Failed to import data.'));
    } finally {
      setImporting(false);
    }
  };

  const handleUploadFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      setImportInput(txt);
      handleImportContent(txt);
    };
    reader.readAsText(file);
  };

  const handleSaveAndTrain = () => {
    const finalTitle = title.trim() || t('Course Kustom', 'Custom Course');
    const lines = extractLinesFromTree(treeRoot, finalTitle, isEn);
    if (lines.length === 0) {
      setErrorMsg(
        t(
          'Mainkan minimal 1 langkah di papan sebelum menyimpan course.',
          'Play at least 1 move on the board before saving the course.'
        )
      );
      return;
    }
    const newCourse: Course = {
      id: `custom-${Date.now()}`,
      title: finalTitle,
      subtitle: t(`Course buatan sendiri · ${lines.length} line`, `Custom course · ${lines.length} lines`),
      eco: 'A00',
      color,
      category: 'kustom',
      difficulty: 'Semua Level',
      description:
        description.trim() ||
        treeRoot.note.trim() ||
        t(
          `Repertoar ${color === 'w' ? 'Putih' : 'Hitam'} dengan ${lines.length} variasi latihan.`,
          `${color === 'w' ? 'White' : 'Black'} repertoire with ${lines.length} training variations.`
        ),
      previewFen: computePreviewFen(lines),
      keyIdeas: [
        t(
          'Repertoar buatan sendiri yang dapat dilatih di semua 6 mode.',
          'Custom repertoire trainable across all 6 modes.'
        ),
      ],
      lines,
      isCustom: true,
      createdAt: Date.now(),
    };
    onSaveCourse(newCourse);
  };

  // Top arrow in editor (amber #fa0 arrow for top common move or engine best move)
  const editorArrows: BoardArrow[] = useMemo(() => {
    if (phase !== 'editor') return [];
    if (analysisEnabled && engineLines[0]?.pv[0]) {
      const uci = engineLines[0].pv[0];
      return [{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: '#8b5cf6' }];
    }
    if (commonMovesEnabled && commonMoves[0]?.uci) {
      const uci = commonMoves[0].uci;
      return [{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: '#fa0' }];
    }
    return [];
  }, [phase, analysisEnabled, engineLines, commonMovesEnabled, commonMoves]);

  const stats = useMemo(() => countTreeStats(treeRoot), [treeRoot]);

  // Recursive renderer for the interactive branching Move Tree Canvas (orange active pill)
  const renderMoveBranch = (node: MoveTreeNode, isSubVariation = false): React.ReactNode => {
    if (node.children.length === 0) return null;

    const elements: React.ReactNode[] = [];
    let curr: MoveTreeNode | undefined = node.children[0];
    let siblings: MoveTreeNode[] = node.children.slice(1);
    let forceMoveNum = isSubVariation;

    while (curr) {
      const targetNode: MoveTreeNode = curr;
      const moveNum = Math.ceil(targetNode.ply / 2);
      const isWhiteMove = targetNode.ply % 2 === 1;
      const isActive = targetNode.id === selectedNodeId;

      elements.push(
        <span key={targetNode.id} className="inline-flex items-center mr-1 mb-1">
          {(isWhiteMove || forceMoveNum) && (
            <span className="text-zinc-500 text-xs font-mono mr-1 select-none">
              {moveNum}.{!isWhiteMove ? '..' : ''}
            </span>
          )}
          <button
            type="button"
            onClick={() => setSelectedNodeId(targetNode.id)}
            className={`cursor-pointer rounded-[4px] px-1.5 py-0.5 text-sm font-semibold transition ${
              isActive
                ? 'bg-zinc-700 text-orange-400'
                : 'text-zinc-200 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            {targetNode.san}
            {targetNode.note.trim() && (
              <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-violet-400 align-middle" />
            )}
          </button>
        </span>
      );

      forceMoveNum = false;

      // Render side variations branching from the same parent ply
      if (siblings.length > 0) {
        const branchList = siblings;
        elements.push(
          <div
            key={`vars-${targetNode.id}`}
            className="w-full my-1 pl-3 border-l-2 border-zinc-800 space-y-1"
          >
            {branchList.map((alt) => (
              <div key={alt.id} className="flex flex-wrap items-center text-xs">
                <span className="text-zinc-500 font-mono mr-1">
                  {Math.ceil(alt.ply / 2)}.{alt.ply % 2 === 0 ? '..' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(alt.id)}
                  className={`cursor-pointer rounded-[4px] px-1.5 py-0.5 font-semibold mr-1 transition ${
                    alt.id === selectedNodeId
                      ? 'bg-zinc-700 text-orange-400'
                      : 'text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {alt.san}
                </button>
                {renderMoveBranch(alt, true)}
              </div>
            ))}
          </div>
        );
        forceMoveNum = true;
      }

      siblings = targetNode.children.slice(1);
      curr = targetNode.children[0];
    }

    return <div className="flex flex-wrap items-center">{elements}</div>;
  };

  const grandTotalCommon = useMemo(
    () => commonMoves.reduce((acc, m) => acc + m.white + m.draws + m.black, 0),
    [commonMoves]
  );

  const ratingLabel: Record<typeof ratingFilter, string> = {
    all: t('Semua rating', 'All ratings'),
    beginner: t('Pemula (<1200)', 'Beginner (<1200)'),
    intermediate: t('Menengah (1200-1600)', 'Intermediate (1200-1600)'),
    advanced: t('Mahir (1800+)', 'Advanced (1800+)'),
  };

  const cycleRatingFilter = () => {
    const order: Array<typeof ratingFilter> = ['all', 'beginner', 'intermediate', 'advanced'];
    setRatingFilter(order[(order.indexOf(ratingFilter) + 1) % order.length]);
  };

  return (
    <div className="w-full py-3 pb-8">
      {/* Split Two-Column Workspace */}
      <div className="max-w-[1220px] mx-auto px-2.5 sm:px-6 flex flex-col md:flex-row items-center md:items-stretch justify-center gap-4 lg:gap-5">
        {/* Left: Full-Height Eval Bar + Interactive Chessboard */}
        <div className="w-full md:flex-1 min-w-0 max-w-[680px] flex items-center">
          <ChessBoard
            fen={currentFen}
            orientation={color}
            interactive={true}
            allowedColor="both"
            theme={settings.boardTheme}
            pieceStyle={settings.pieceStyle}
            showCoordinates={settings.showCoordinates}
            lastMove={lastMove}
            arrows={editorArrows}
            showEvalBar={true}
            evalCp={evalCp}
            evalMate={evalMate}
            onMove={handleBoardMove}
          />
        </div>

        {/* Right Column: Setup Card (/course-creator/new) OR Course Builder Editor */}
        {phase === 'setup' ? (
          <div className="w-full md:w-[350px] lg:w-[400px] xl:w-[440px] shrink-0 rounded-xl border border-zinc-800/60 bg-zinc-900/50 px-4 sm:px-6 py-5 sm:py-7 flex flex-col justify-center">
            {/* Clean Header — No Icon Box, No Subtext */}
            <div className="mb-6 flex items-center gap-2.5">
              <NavChessIcon name="rook" className="w-5 h-5 text-zinc-300 shrink-0" />
              <h1 className="font-nunito text-xl md:text-2xl font-extrabold tracking-tight text-zinc-50 leading-tight">
                {t('Course Baru', 'Create Course')}
              </h1>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            {/* Name input */}
            <div className="mb-4">
              <label htmlFor="course-name" className="block text-sm font-semibold text-zinc-300 mb-1.5">
                {t('Nama', 'Name')}
              </label>
              <input
                id="course-name"
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('Sicilian Defense Pribadi', 'My Sicilian Defense')}
                className="cr-well h-9 w-full rounded-xl px-3 text-sm text-white placeholder:text-zinc-600 border border-transparent ring-1 ring-zinc-700/70 focus:ring-zinc-400 focus:outline-none"
              />
            </div>

            {/* Description textarea */}
            <div className="mb-5">
              <label htmlFor="course-description" className="block text-sm font-semibold text-zinc-300 mb-1.5">
                {t('Deskripsi', 'Description')}
              </label>
              <textarea
                id="course-description"
                rows={2}
                maxLength={300}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t(
                  'Pelajari ide utama dan jebakan dalam pembukaan ini',
                  'Learn the main ideas and traps in this opening'
                )}
                className="cr-well w-full rounded-xl px-3 py-2 text-sm text-white placeholder:text-zinc-600 border border-transparent ring-1 ring-zinc-700/70 focus:ring-zinc-400 focus:outline-none resize-none"
              />
            </div>

            {/* Play as: White / Black 2-column toggle */}
            <div className="mb-6">
              <span className="block text-sm font-semibold text-zinc-300 mb-1.5">
                {t('Main sebagai', 'Play as')}
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  aria-pressed={color === 'w'}
                  onClick={() => setColor('w')}
                  className={`rounded-xl border py-2.5 text-sm font-nunito font-bold flex items-center justify-center gap-2 transition ${
                    color === 'w'
                      ? 'border-zinc-300 bg-gradient-to-b from-white to-zinc-300 text-zinc-900 shadow-lg shadow-black/30'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
                  }`}
                >
                  <span className="w-5 h-5 inline-block">
                    <ChessPieceSvg type="k" color="w" styleVariant="classic" />
                  </span>
                  {translateColor('w', lang)}
                </button>
                <button
                  type="button"
                  aria-pressed={color === 'b'}
                  onClick={() => setColor('b')}
                  className={`rounded-xl border py-2.5 text-sm font-nunito font-bold flex items-center justify-center gap-2 transition ${
                    color === 'b'
                      ? 'border-zinc-400 bg-gradient-to-b from-zinc-700 to-zinc-900 text-white shadow-lg shadow-black/40'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
                  }`}
                >
                  <span className="w-5 h-5 inline-block">
                    <ChessPieceSvg type="k" color="b" styleVariant="classic" />
                  </span>
                  {translateColor('b', lang)}
                </button>
              </div>
            </div>

            {/* Primary Emerald Start Building CTA */}
            <button
              type="button"
              onClick={handleStartBuilding}
              className="cr-emerald-btn h-11 w-full rounded-xl px-4 font-nunito text-base font-bold flex items-center justify-center gap-2"
            >
              {t('Mulai Membangun', 'Start Building')}
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Secondary Soft Build on Existing Course CTA */}
            <button
              type="button"
              onClick={() => setShowCloneModal(true)}
              className="cr-soft-btn mt-3 h-11 w-full rounded-xl px-4 font-nunito text-sm font-bold flex items-center justify-center gap-2"
            >
              <Copy className="w-4 h-4 text-zinc-300" />
              {t('Bangun dari course yang ada', 'Build from Existing Course')}
            </button>

            {/* Hairline "atau impor" divider */}
            <div className="mt-6 mb-4 flex items-center gap-3 text-xs font-medium text-zinc-300">
              <span className="h-px flex-1 bg-zinc-800" />
              <span className="inline-flex items-center gap-1.5 text-zinc-400">
                <FileUp className="w-3.5 h-3.5" />
                {t('atau impor', 'or import')}
              </span>
              <span className="h-px flex-1 bg-zinc-800" />
            </div>

            {/* Unified Smart Import Dropzone (PGN + Lichess Study Link + Drag & Drop .pgn) */}
            <div
              role="group"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverImport(true);
              }}
              onDragLeave={() => setDragOverImport(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverImport(false);
                handleUploadFile(e.dataTransfer.files?.[0]);
              }}
              className={`cr-well overflow-hidden rounded-xl border border-transparent ring-1 transition ${
                dragOverImport
                  ? 'ring-emerald-400 bg-emerald-950/20'
                  : 'ring-zinc-700/70 focus-within:ring-zinc-400'
              }`}
            >
              <textarea
                id="pgn-paste"
                rows={3}
                value={importInput}
                onChange={(e) => setImportInput(e.target.value)}
                placeholder={t(
                  'Tempel PGN atau link Lichess study, atau tarik file .pgn ke sini...',
                  'Paste PGN or a Lichess study link, or drag & drop a .pgn file here...'
                )}
                className="w-full resize-none bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
              />
              <div className="flex border-t border-zinc-700/60">
                {importInput.trim().length > 0 && (
                  <button
                    type="button"
                    disabled={importing}
                    onClick={() => handleImportContent(importInput)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-nunito font-bold text-emerald-300 hover:bg-emerald-500/15 border-r border-zinc-700/60 transition"
                  >
                    {importing ? t('Mengimpor...', 'Importing...') : t('Impor Sekarang', 'Import Now')}
                  </button>
                )}
                <label className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer transition">
                  <Upload className="w-4 h-4" />
                  {t('Unggah File', 'Upload File')}
                  <input
                    type="file"
                    accept=".pgn,.txt"
                    onChange={(e) => handleUploadFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================
             COURSE BUILDER EDITOR PANEL
          ================================================================ */
          <div className="w-full md:w-[350px] lg:w-[400px] xl:w-[440px] shrink-0 rounded-xl border border-zinc-800/60 bg-zinc-900/50 flex flex-col justify-between md:h-[660px] xl:h-[680px]">
            {/* 1. Editor Header: Icon + inline editable title + Save & Train button */}
            <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <NavChessIcon name="rook" className="w-[18px] h-[18px] text-zinc-300 shrink-0" />
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  aria-label={t('Judul course', 'Course title')}
                  className="font-nunito text-base font-bold text-white bg-transparent border border-transparent hover:border-zinc-800 focus:border-zinc-700 focus:bg-zinc-900/60 rounded-lg px-2 py-1 min-w-0 flex-1 focus:outline-none"
                />
                <CloudCheck className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={handleSaveAndTrain}
                className="cr-emerald-btn h-8 px-3 rounded-lg font-nunito font-bold text-xs flex items-center gap-1.5 shrink-0"
              >
                <Play className="w-3 h-3 fill-current" />
                {t('Simpan & Latih', 'Save & Train')}
              </button>
            </div>

            {/* 2. Utility / Stats Strip: Analysis toggle + line/notes count */}
            <div className="px-4 pb-2.5 flex items-center justify-between gap-2 border-b border-zinc-800/60 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <button
                  type="button"
                  role="switch"
                  aria-checked={analysisEnabled}
                  onClick={() => setAnalysisEnabled((v) => !v)}
                  className={`w-9 h-5 rounded-full transition-colors relative ${
                    analysisEnabled ? 'bg-violet-600' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                      analysisEnabled ? 'translate-x-[18px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
                <span className="text-zinc-300 font-medium">
                  Stockfish 19{analysisEnabled && engineLines[0]?.depth ? ` · d${engineLines[0].depth}` : ''}
                </span>
              </label>

              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="text-zinc-400">
                  {stats.totalLines} {t('line', 'lines')}
                </span>
                <span
                  className={
                    stats.totalMoves > 0 && stats.annotatedMoves < stats.totalMoves
                      ? 'text-red-400 font-bold'
                      : 'text-zinc-400'
                  }
                  title={t('Jumlah langkah yang sudah memiliki catatan coach', 'Number of moves with coach notes')}
                >
                  {stats.annotatedMoves}/{stats.totalMoves} {t('catatan', 'notes')}
                </span>
              </div>
            </div>

            {/* Optional 3-Line Engine strip when Analysis toggle is ON */}
            {analysisEnabled && engineLines.length > 0 && (
              <div className="px-4 py-2 border-b border-zinc-800/60 bg-zinc-950/60 space-y-1">
                {engineLines.map((line) => (
                  <button
                    key={line.multipv}
                    type="button"
                    onClick={() => line.sanPv?.[0] && applySanToTree(line.sanPv[0])}
                    className="w-full text-left flex items-center gap-2 text-xs hover:bg-zinc-800/70 rounded px-1.5 py-0.5 transition"
                  >
                    <span className="font-mono font-bold text-zinc-100 w-10 shrink-0">
                      {formatEvalScore(line.scoreCp, line.mate)}
                    </span>
                    <span className="font-mono text-zinc-400 truncate">
                      {(line.sanPv ?? line.pv).join(' ')}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {errorMsg && (
              <div className="mx-4 mt-2 p-2.5 rounded-lg bg-red-500/15 border border-red-500/40 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            {/* 3. Scrollable Interactive Move Tree Canvas */}
            <div className="flex-1 overflow-y-auto px-4 py-3 min-h-[120px]">
              {treeRoot.children.length === 0 ? (
                <p className="text-sm italic text-zinc-500 py-4">
                  {t(
                    'Belum ada langkah. Gerakkan bidak di papan atau klik langkah di Common Moves untuk mulai membangun course-mu.',
                    'No moves yet. Move a piece on the board or click a move in Common Moves to start building your course.'
                  )}
                </p>
              ) : (
                renderMoveBranch(treeRoot)
              )}
            </div>

            {/* 4. Coach Note Input + Common Moves Explorer Table */}
            <div className="px-4 pt-2.5 pb-2 border-t border-zinc-800/60 space-y-2.5">
              {/* Coach note for selected move or course intro */}
              <textarea
                rows={2}
                value={selectedNode.note}
                onChange={(e) => handleUpdateNote(e.target.value)}
                placeholder={
                  selectedNode.id === 'root'
                    ? t('Pengantar course...', 'Course introduction...')
                    : t(`Catatan coach untuk langkah ${selectedNode.san}...`, `Coach note for move ${selectedNode.san}...`)
                }
                className="cr-well w-full rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500 ring-1 ring-zinc-700/70 focus:ring-zinc-400 focus:outline-none resize-none"
              />

              {/* Common Moves Explorer Table (rows with checkbox + % + count + winrate bar) */}
              {commonMovesEnabled && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
                    <span>{t('Langkah', 'Move')}</span>
                    <div className="flex items-center gap-4">
                      <span>%</span>
                      <span>{t('Variasi', 'Games')}</span>
                      <span className="w-24 text-right">Winrate</span>
                    </div>
                  </div>

                  <div className="max-h-36 overflow-y-auto space-y-1 pr-0.5">
                    {commonMoves.length === 0 ? (
                      <p className="text-xs italic text-zinc-500 py-2 text-center">
                        {t(
                          `Keluar dari buku ECO (${commonSourceLabel || 'Lokal'}). Mainkan langkah bebas di papan.`,
                          `Out of ECO book (${commonSourceLabel || 'Local'}). Play any move freely on the board.`
                        )}
                      </p>
                    ) : (
                      commonMoves.slice(0, 6).map((m) => {
                        const total = m.white + m.draws + m.black;
                        const pct =
                          grandTotalCommon > 0 ? Math.round((total / grandTotalCommon) * 100) : 0;
                        const wPct = total > 0 ? Math.round((m.white / total) * 100) : 33;
                        const bPct = total > 0 ? Math.round((m.black / total) * 100) : 33;
                        const dPct = Math.max(0, 100 - wPct - bPct);
                        const inCourse = selectedNode.children.some((c) => c.san === m.san);

                        return (
                          <button
                            key={m.uci}
                            type="button"
                            onClick={() => applySanToTree(m.san)}
                            className="w-full h-8 ps-1.5 pe-2 rounded-md bg-zinc-800/50 hover:bg-zinc-700/60 flex items-center justify-between gap-2 text-xs transition"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`size-[17px] rounded-[5px] border-2 flex items-center justify-center shrink-0 ${
                                  inCourse
                                    ? 'bg-violet-600 border-violet-500 text-white'
                                    : 'border-zinc-600 bg-transparent'
                                }`}
                              >
                                {inCourse && <Check className="w-3 h-3 stroke-[3]" />}
                              </span>
                              <span className="font-semibold text-zinc-200">{m.san}</span>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-zinc-400 font-mono w-8 text-right">{pct}%</span>
                              <span className="text-zinc-500 font-mono w-10 text-right">
                                {total.toLocaleString(isEn ? 'en-US' : 'id-ID')}
                              </span>
                              <div className="w-24 h-4.5 rounded-[4px] overflow-hidden flex text-[10px] font-bold">
                                <div
                                  style={{ width: `${wPct}%` }}
                                  className="bg-zinc-300 text-zinc-900 flex items-center justify-center overflow-hidden"
                                >
                                  {wPct >= 28 ? `${wPct}%` : ''}
                                </div>
                                <div
                                  style={{ width: `${dPct}%` }}
                                  className="bg-zinc-500"
                                />
                                <div
                                  style={{ width: `${bPct}%` }}
                                  className="bg-zinc-700 text-zinc-200 flex items-center justify-center overflow-hidden"
                                >
                                  {bPct >= 28 ? `${bPct}%` : ''}
                                </div>
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* Explorer Controls Bar: Purple Common Moves switch + Rating pill */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={commonMovesEnabled}
                    onClick={() => setCommonMovesEnabled((v) => !v)}
                    className={`w-9 h-5 rounded-full transition-colors relative ${
                      commonMovesEnabled ? 'bg-violet-600' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                        commonMovesEnabled ? 'translate-x-[18px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </button>
                  <span className="text-xs font-semibold text-zinc-300">Common Moves</span>
                </label>

                <button
                  type="button"
                  onClick={cycleRatingFilter}
                  className="cr-soft-btn h-8 px-3 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5"
                >
                  <Filter className="w-3.5 h-3.5 text-zinc-400" />
                  {ratingLabel[ratingFilter]}
                </button>
              </div>
            </div>

            {/* 5. Bottom Footer Toolbar: Settings + Delete Branch | < > Steppers */}
            <div className="px-4 py-3 border-t border-zinc-800/60 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(true)}
                  className="size-10 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white flex items-center justify-center transition"
                  aria-label={t('Pengaturan papan', 'Board settings')}
                >
                  <Settings className="w-4.5 h-4.5" />
                </button>
                {selectedNode.id !== 'root' && (
                  <button
                    type="button"
                    onClick={handleDeleteCurrentBranch}
                    className="h-10 px-2.5 rounded-lg text-xs text-zinc-400 hover:bg-red-500/15 hover:text-red-300 flex items-center gap-1 transition"
                    title={t('Hapus langkah & cabangnya', 'Delete move & branch')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="h-10 px-2.5 rounded-lg text-xs font-semibold text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
                >
                  Setup
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={!selectedNode.parentId}
                  onClick={() => selectedNode.parentId && setSelectedNodeId(selectedNode.parentId)}
                  className="size-10 rounded-lg text-zinc-300 hover:bg-zinc-800 disabled:opacity-30 flex items-center justify-center transition"
                  aria-label={t('Langkah sebelumnya', 'Previous move')}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  disabled={selectedNode.children.length === 0}
                  onClick={() =>
                    selectedNode.children[0] && setSelectedNodeId(selectedNode.children[0].id)
                  }
                  className="size-10 rounded-lg text-zinc-300 hover:bg-zinc-800 disabled:opacity-30 flex items-center justify-center transition"
                  aria-label={t('Langkah berikutnya', 'Next move')}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Clone Existing Course Modal ("Bangun dari course yang ada") */}
      {showCloneModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCloneModal(false)}
        >
          <div
            className="w-full max-w-md max-h-[80vh] flex flex-col bg-[#141417] border border-zinc-800 rounded-2xl p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h2 className="font-nunito font-extrabold text-base text-white">
                {t('Bangun dari Course yang Ada', 'Build from Existing Course')}
              </h2>
              <button
                type="button"
                onClick={() => setShowCloneModal(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                aria-label={t('Tutup', 'Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2 pt-3">
              {existingCourses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleCloneExisting(c)}
                  className="w-full text-left p-3 rounded-xl bg-[#1c1c20] hover:bg-[#26262b] border border-zinc-800 flex items-center justify-between gap-2 transition"
                >
                  <div className="min-w-0">
                    <p className="font-nunito font-bold text-sm text-white truncate">{c.title}</p>
                    <p className="text-xs text-zinc-400">
                      {c.eco} · {translateColor(c.color, lang)} · {c.lines.length} {t('line', 'lines')}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <SettingsModal
        open={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />
    </div>
  );
};
