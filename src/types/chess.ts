export type PieceColor = 'w' | 'b';

export type DepthLevel = 'essentials' | 'advanced' | 'full';

export type TrainingMode =
  | 'learn'
  | 'practice'
  | 'drill'
  | 'timetrial'
  | 'puzzles'
  | 'arena';

export type AppRoute =
  | 'catalog'
  | 'trainer'
  | 'analysis'
  | 'endgames'
  | 'review'
  | 'creator'
  | 'leaderboards'
  | 'eco'
  | 'books'
  | 'path'
  | 'profile';

export interface MoveAnnotation {
  san: string;
  note?: string;
  arrows?: Array<{ from: string; to: string; color?: string }>;
  highlightSquares?: string[];
  /** Mark a critical move to quiz the reader in interactive Quiz Mode */
  isQuiz?: boolean;
  quizPrompt?: string;
}

export interface OpeningLine {
  id: string;
  name: string;
  depth: DepthLevel;
  eco?: string;
  moves: MoveAnnotation[];
  /** Common opponent blunder/trap for Puzzle mode */
  puzzle?: {
    fenBeforeBlunder?: string;
    deviationIndex: number; // 0-based ply where opponent deviates
    blunderSan: string;
    punishmentSans: string[];
    explanation: string;
  };
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  eco: string;
  color: PieceColor;
  category: 'utama' | 'gambit' | 'sistem' | 'pertahanan' | 'kustom';
  difficulty: 'Pemula' | 'Menengah' | 'Lanjutan' | 'Semua Level';
  description: string;
  previewFen: string;
  keyIdeas: string[];
  lines: OpeningLine[];
  isCustom?: boolean;
  createdAt?: number;
}

export interface EcoOpening {
  eco: string;
  name: string;
  pgn: string;
}

export type FsrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface FsrsCard {
  lineId: string;
  courseId: string;
  due: number; // epoch ms
  stability: number; // days
  difficulty: number; // 1..10
  reps: number;
  lapses: number;
  lastReview: number;
  state: 'new' | 'learning' | 'review' | 'relearning';
}

export interface LeaderboardEntry {
  id: string;
  mode: 'drill' | 'timetrial';
  courseId: string;
  courseTitle: string;
  score: number;
  date: number;
}

export type CloudSyncState = 'idle' | 'syncing' | 'synced' | 'error';

export interface SavedGameReview {
  id: string;
  white: string;
  black: string;
  whiteRating?: number;
  blackRating?: number;
  whiteAccuracy: number;
  blackAccuracy: number;
  openingName?: string;
  eco?: string;
  movesCount: number;
  pgn: string;
  savedAt: number;
}

export interface UserProgress {
  learnedLines: Record<string, boolean>; // key: `${courseId}::${lineId}`
  fsrsCards: Record<string, FsrsCard>; // key: `${courseId}::${lineId}`
  courseDepth: Record<string, DepthLevel>;
  arenaRating: Record<string, number>; // per course, default 950
  middlegameRating: number; // default 800
  completedMiddlegames: string[];
  endgameRating: number; // default 800
  completedEndgames: string[];
  completedBookChapters?: string[];
  reviewedGames?: SavedGameReview[];
  streak: {
    count: number;
    lastActiveDate: string; // YYYY-MM-DD
  };
  totalMovesPlayed: number;
  totalLinesCompleted: number;
  leaderboard: LeaderboardEntry[];
  customCourses: Course[];
  favoriteIds: string[];
  sf19ExpandedLines?: Record<string, OpeningLine[]>; // courseId -> Stockfish 19 generated lines
  activityLog?: Record<string, number>; // YYYY-MM-DD -> sessions/drills completed
  /** Epoch ms when the user explicitly reset progress (prevents stale devices from resurrecting old data) */
  resetAt?: number;
  profile?: {
    username: string;
    bio: string;
    avatarPiece: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
    avatarColor: 'w' | 'b';
    avatarBg: string;
  };
}

export type BoardTheme = 'wood' | 'lichess' | 'green' | 'blue' | 'darkblue';
export type PieceStyle = 'staunty' | 'classic' | 'neo' | 'minimal';
export type BoardSize = 'sm' | 'md' | 'lg' | 'full';
export type CoachNotesMode = 'auto' | 'every' | 'tap';
export type ArrowsMode = 'off' | 'notes' | 'always';
export type EngineFlavor = 'full' | 'lite';
export type AppLanguage = 'id' | 'en';

export interface AppSettings {
  language: AppLanguage;
  boardTheme: BoardTheme;
  pieceStyle: PieceStyle;
  boardSize: BoardSize;
  coachTextSize: 'sm' | 'md' | 'lg';
  coachNotesMode: CoachNotesMode;
  arrowsMode: ArrowsMode;
  showEvalBar: boolean;
  skipSharedStart: boolean;
  soundEnabled: boolean;
  confettiEnabled: boolean;
  showCoordinates: boolean;
  engineFlavor: EngineFlavor;
  lichessToken?: string;
}

export interface LichessExplorerMove {
  uci: string;
  san: string;
  white: number;
  draws: number;
  black: number;
  averageRating?: number;
}

export interface LichessExplorerResponse {
  white: number;
  draws: number;
  black: number;
  moves: LichessExplorerMove[];
  opening?: { eco: string; name: string } | null;
}

export interface EngineLine {
  multipv: number;
  depth: number;
  scoreCp: number; // from white's perspective
  mate?: number; // moves to mate, positive = white mates
  pv: string[]; // UCI moves
  sanPv?: string[];
}

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder';

export interface ReviewedMove {
  ply: number; // 1-based
  san: string;
  uci: string;
  from: string;
  to: string;
  color: PieceColor;
  fenBefore: string;
  fenAfter: string;
  evalBeforeCp: number; // white perspective
  evalBeforeMate?: number;
  evalAfterCp: number; // white perspective
  evalAfterMate?: number;
  bestMoveUci: string;
  bestMoveSan: string;
  bestLineUci?: string[]; // Up to 6 plies from fenBefore (best alternative) or fenAfter (if played best)
  bestLineSan?: string[];
  bestMoveReason?: string; // Contextual Indonesian tactical/positional explanation for bestMoveSan
  isKeyMoment?: boolean;
  secondBestCp?: number;
  winPctBefore: number; // mover perspective 0..100
  winPctAfter: number; // mover perspective 0..100
  epLoss: number; // expected points lost 0..1
  accuracy: number; // 0..100
  classification: MoveClassification;
  comment: string;
  openingName?: string;
}

export interface PhaseAccuracy {
  opening: number | null;
  middlegame: number | null;
  endgame: number | null;
}

export interface GameReviewSummary {
  moves: ReviewedMove[];
  whiteAccuracy: number;
  blackAccuracy: number;
  whiteEstimatedElo: number;
  blackEstimatedElo: number;
  whitePhases: PhaseAccuracy;
  blackPhases: PhaseAccuracy;
  counts: {
    w: Record<MoveClassification, number>;
    b: Record<MoveClassification, number>;
  };
}

export interface BookChapter {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  orientation: PieceColor;
  startFen?: string;
  /** Real historical game / textbook reference metadata */
  source?: string;
  players?: {
    white: string;
    black: string;
    event?: string;
    result?: string;
  };
  moves: MoveAnnotation[];
  takeaways: string[];
}

export interface ChessBook {
  id: string;
  title: string;
  originalTitle?: string;
  author: string;
  year?: string;
  level: 'Pemula' | 'Menengah' | 'Lanjutan' | 'Semua Level';
  category: 'Pembukaan' | 'Taktik' | 'Strategi' | 'Endgame' | 'Partai Klasik';
  coverColor: string;
  description: string;
  previewFen: string;
  chapters: BookChapter[];
}

export interface EndgameChallenge {
  id: string;
  title: string;
  rating: number;
  color: PieceColor;
  goal: 'win' | 'draw';
  fen: string;
  hint: string;
  explanation: string;
  category: 'Skakmat Dasar' | 'Pion & Oposisi' | 'Benteng' | 'Taktik Akhir';
}

export interface MiddlegameChallenge {
  id: string;
  title: string;
  rating: number;
  color: PieceColor;
  category: 'Taktik & Kombinasi' | 'Rencana Posisional' | 'Serangan & Transisi';
  fen: string;
  /** Forced/key solution sequence in SAN (starting with mover, alternating opponent replies if multi-move) */
  solutionSans: string[];
  hint: string;
  explanation: string;
  /** Optional related opening course id to link Opening -> Middlegame */
  relatedCourseId?: string;
}
