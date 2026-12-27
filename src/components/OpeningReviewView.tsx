import React, { useState } from 'react';
import { Chess } from 'chess.js';
import {
  AlertTriangle,
  ChevronRight,
  Cpu,
  ExternalLink,
  History,
  Play,
  RefreshCw,
  Search,
  Zap,
} from 'lucide-react';
import type { AppSettings, Course, OpeningLine } from '../types/chess';
import { ChessBoard } from './ChessBoard';
import { OpenChessLogo } from './OpenChessLogo';
import { getSavedChessComUser, setSavedChessComUser } from '../lib/storage';
import { NavChessIcon } from './NavIcons';
import {
  fetchChessComUserGames,
  fetchLichessUserGames,
  type ImportedUserGame,
} from '../lib/lichess';
import { evaluateFenAsync, formatEvalScore } from '../lib/engine';
import { computePreviewFen } from '../lib/pgnParser';

interface OpeningReviewViewProps {
  settings: AppSettings;
  onOpenInAnalysis: (pgn: string) => void;
  onTrainFromGame: (course: Course) => void;
}

interface DetectedOpeningMistake {
  id: string;
  game: ImportedUserGame;
  ply: number;
  playedSan: string;
  bestSan: string;
  evalBeforeCp: number;
  evalAfterCp: number;
  dropCp: number;
  movesUpToMistake: string[];
  bestContinuation: string[];
}

export const OpeningReviewView: React.FC<OpeningReviewViewProps> = ({
  settings,
  onOpenInAnalysis,
  onTrainFromGame,
}) => {
  const lang = settings.language ?? 'en';
  const isEn = lang === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  const translateResult = (res: string) => {
    if (!isEn) return res;
    if (res === 'Menang') return 'Win';
    if (res === 'Kalah') return 'Loss';
    if (res === 'Seri') return 'Draw';
    return res;
  };

  const [platform, setPlatform] = useState<'chesscom' | 'lichess' | null>(null);
  const [username, setUsername] = useState<string>(() => {
    try {
      return getSavedChessComUser();
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [games, setGames] = useState<ImportedUserGame[]>([]);
  const [connectedUser, setConnectedUser] = useState<{
    platform: 'chesscom' | 'lichess';
    username: string;
  } | null>(null);

  // Stockfish 19 Opening Mistake Scanner state
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ done: 0, total: 0 });
  const [mistakes, setMistakes] = useState<DetectedOpeningMistake[]>([]);

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPlatform = platform ?? 'chesscom';
    const clean = username.trim();
    if (!clean) return;
    setError(null);
    setMistakes([]);
    setLoading(true);
    try {
      try {
        setSavedChessComUser(clean);
      } catch {
        // ignore
      }
      const list =
        targetPlatform === 'chesscom'
          ? await fetchChessComUserGames(clean, 15, lang)
          : await fetchLichessUserGames(clean, 15, lang);
      setGames(list);
      if (list.length === 0) {
        setError(t('Tidak ditemukan pertandingan terbaru pada akun ini.', 'No recent games found for this account.'));
      } else {
        setConnectedUser({ platform: targetPlatform, username: clean });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Gagal mengambil riwayat pertandingan.', 'Failed to fetch game history.'));
      setGames([]);
    } finally {
      setLoading(false);
    }
  };

  // Scan opening phase (plies 3..12) of up to 6 recent games with Stockfish 19 Full/Lite
  const handleScanOpeningMistakes = async () => {
    if (games.length === 0) return;
    setScanning(true);
    setMistakes([]);
    const targets = games.filter((g) => g.movesSan.length >= 8).slice(0, 6);
    setScanProgress({ done: 0, total: targets.length });
    const found: DetectedOpeningMistake[] = [];

    for (let gIdx = 0; gIdx < targets.length; gIdx++) {
      const g = targets[gIdx];
      const ch = new Chess();
      const maxPly = Math.min(12, g.movesSan.length);

      for (let ply = 0; ply < maxPly; ply++) {
        const fenBefore = ch.fen();
        const moverColor = ch.turn();
        const san = g.movesSan[ply];
        let mv;
        try {
          mv = ch.move(san);
        } catch {
          break;
        }
        if (!mv) break;

        if (ply >= 2 && moverColor === g.userColor) {
          const beforeLines = await evaluateFenAsync(fenBefore, {
            depth: 10,
            multiPv: 1,
            timeMs: 360,
          });
          const afterLines = await evaluateFenAsync(ch.fen(), {
            depth: 10,
            multiPv: 1,
            timeMs: 360,
          });
          const bestBefore = beforeLines[0];
          const bestAfter = afterLines[0];
          if (bestBefore && bestAfter) {
            const sign = g.userColor === 'w' ? 1 : -1;
            const beforeMover = bestBefore.scoreCp * sign;
            const afterMover = bestAfter.scoreCp * sign;
            const drop = beforeMover - afterMover;
            const bestSan = bestBefore.sanPv?.[0] ?? san;

            if (drop >= 140 && bestSan !== san && beforeMover > -300) {
              found.push({
                id: `${g.id}-ply-${ply}`,
                game: g,
                ply: ply + 1,
                playedSan: san,
                bestSan,
                evalBeforeCp: bestBefore.scoreCp,
                evalAfterCp: bestAfter.scoreCp,
                dropCp: Math.round(drop),
                movesUpToMistake: g.movesSan.slice(0, ply),
                bestContinuation: (bestBefore.sanPv ?? [bestSan]).slice(0, 4),
              });
              break;
            }
          }
        }
      }
      setScanProgress({ done: gIdx + 1, total: targets.length });
      setMistakes([...found]);
    }

    setScanning(false);
  };

  const handleDrillOpeningFix = (m: DetectedOpeningMistake) => {
    const fixedSans = [...m.movesUpToMistake, ...m.bestContinuation];
    const line: OpeningLine = {
      id: `fix-${m.id}`,
      name: t(
        `Perbaikan ${m.game.openingName} (Langkah ${Math.ceil(m.ply / 2)}: ${m.bestSan} bukan ${m.playedSan})`,
        `Fix ${m.game.openingName} (Move ${Math.ceil(m.ply / 2)}: ${m.bestSan} instead of ${m.playedSan})`
      ),
      depth: 'essentials',
      eco: m.game.eco,
      moves: fixedSans.map((san, idx) => ({
        san,
        note:
          idx === m.movesUpToMistake.length
            ? t(
                `Di game aslimu kamu main ${m.playedSan} (turun ${(m.dropCp / 100).toFixed(
                  1
                )} pion). Stockfish 19 merekomendasikan ${m.bestSan} (${formatEvalScore(
                  m.evalBeforeCp
                )})!`,
                `In your game you played ${m.playedSan} (dropped ${(m.dropCp / 100).toFixed(
                  1
                )} pawns). Stockfish 19 recommends ${m.bestSan} (${formatEvalScore(
                  m.evalBeforeCp
                )})!`
              )
            : undefined,
      })),
    };

    const course: Course = {
      id: `fix-course-${m.id}`,
      title: t(`Perbaikan: ${m.game.openingName}`, `Fix: ${m.game.openingName}`),
      subtitle: t(`Ganti ${m.playedSan} -> ${m.bestSan}`, `Replace ${m.playedSan} -> ${m.bestSan}`),
      eco: m.game.eco || 'A00',
      color: m.game.userColor,
      category: 'kustom',
      difficulty: 'Semua Level',
      description: t(
        `Drill perbaikan otomatis dari game melawan ${
          m.game.userColor === 'w' ? m.game.black : m.game.white
        }.`,
        `Automatic fix drill from your game against ${
          m.game.userColor === 'w' ? m.game.black : m.game.white
        }.`
      ),
      previewFen: computePreviewFen([line]),
      keyIdeas: [t(`Hindari ${m.playedSan}, mainkan ${m.bestSan}`, `Avoid ${m.playedSan}, play ${m.bestSan}`)],
      lines: [line],
    };
    onTrainFromGame(course);
  };

  const handleCreateDrill = (g: ImportedUserGame) => {
    const openingSlice = g.movesSan.slice(0, 14);
    if (openingSlice.length < 4) return;
    const lines: OpeningLine[] = [
      {
        id: `rev-${g.id}`,
        name: `${g.openingName} (vs ${g.userColor === 'w' ? g.black : g.white})`,
        depth: 'essentials',
        eco: g.eco,
        moves: openingSlice.map((san, idx) => ({
          san,
          note:
            idx === 0
              ? t(
                  `Latihan ulang fase pembukaan dari game ${
                    g.platform === 'chesscom' ? 'Chess.com' : 'Lichess'
                  } kamu (${g.result}).`,
                  `Re-drill the opening phase from your ${
                    g.platform === 'chesscom' ? 'Chess.com' : 'Lichess'
                  } game (${translateResult(g.result)}).`
                )
              : undefined,
        })),
      },
    ];
    onTrainFromGame({
      id: `review-${g.id}`,
      title: `Review: ${g.openingName}`,
      subtitle: `${g.white} vs ${g.black} (${translateResult(g.result)})`,
      eco: g.eco || 'A00',
      color: g.userColor,
      category: 'kustom',
      difficulty: 'Semua Level',
      description: t(
        `Drill pembukaan dari pertandingan tanggal ${g.date}.`,
        `Opening drill from your game on ${g.date}.`
      ),
      previewFen: computePreviewFen(lines),
      keyIdeas: [t('Latih ulang pembukaan dari pertandingan nyatamu.', 'Re-practice the opening from your real game.')],
      lines,
    });
  };

  // First-State: Centered Connect Modal over 2-column Trainer Board Shell
  if (!connectedUser) {
    return (
      <div className="relative max-w-[1200px] mx-auto px-3 sm:px-6 py-4 min-h-[540px] sm:min-h-[680px] flex items-center justify-center">
        {/* Background blurred/dimmed 2-column Trainer Shell (Opening Review aesthetic) */}
        <div
          className="w-full flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-5 opacity-25 pointer-events-none select-none blur-[1.5px]"
          aria-hidden="true"
        >
          <div className="w-full max-w-[620px]">
            <ChessBoard
              fen="r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3"
              orientation="w"
              interactive={false}
              theme={settings.boardTheme}
              pieceStyle={settings.pieceStyle}
              showCoordinates={settings.showCoordinates}
              showEvalBar={true}
              evalCp={35}
            />
          </div>
          <div className="hidden lg:flex w-[400px] rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex-col justify-between">
            <div className="flex items-start gap-2.5">
              <OpenChessLogo className="w-7 h-7 shrink-0 mt-1" />
              <div className="bg-white text-zinc-900 rounded-xl p-3.5 text-sm font-medium">
                {t(
                  'Hubungkan akun Chess.com atau Lichess-mu untuk memindai blunder pembukaan dari pertandingan nyatamu.',
                  'Connect your Chess.com or Lichess account to scan opening blunders from your real games.'
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Centered Dark Connect Modal — Clean, Zero Tinted Icon Box, Zero Subtext */}
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#141418] border border-zinc-800 shadow-2xl p-6 space-y-5">
            <div className="text-center space-y-2">
              <NavChessIcon name="knight" className="w-7 h-7 text-zinc-200 mx-auto" />
              <h1 className="font-nunito text-2xl font-extrabold text-white">Opening Review</h1>
            </div>

            {!platform ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setPlatform('chesscom')}
                  className="w-full h-12 px-4 rounded-xl bg-[#81b64c] hover:bg-[#71a340] text-zinc-950 font-nunito font-extrabold text-sm flex items-center justify-between transition shadow-sm"
                >
                  <span>{t('Hubungkan Chess.com', 'Connect Chess.com')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform('lichess')}
                  className="cr-soft-btn w-full h-12 px-4 rounded-xl font-nunito font-extrabold text-sm flex items-center justify-between"
                >
                  <span>{t('Hubungkan Lichess.org', 'Connect Lichess.org')}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleFetch} className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-nunito font-bold text-zinc-300">
                    {t(
                      `Akun ${platform === 'chesscom' ? 'Chess.com' : 'Lichess.org'}`,
                      `${platform === 'chesscom' ? 'Chess.com' : 'Lichess.org'} Account`
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPlatform(null);
                      setError(null);
                    }}
                    className="text-zinc-500 hover:text-zinc-200"
                  >
                    {t('Ganti platform', 'Change platform')}
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoFocus
                    placeholder={
                      platform === 'chesscom'
                        ? t('Username Chess.com (mis. Dysnomia00)...', 'Chess.com username (e.g. Dysnomia00)...')
                        : t('Username Lichess...', 'Lichess username...')
                    }
                    className="cr-well w-full h-11 pl-10 pr-4 rounded-xl ring-1 ring-zinc-700/70 text-sm text-white placeholder:text-zinc-500 focus:ring-zinc-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !username.trim()}
                  className="cr-violet-btn w-full h-11 rounded-xl font-nunito font-extrabold text-sm disabled:opacity-40"
                >
                  {loading
                    ? t('Mengambil 15 Game Terakhir...', 'Fetching Last 15 Games...')
                    : t('Mulai Review →', 'Start Review →')}
                </button>

                {error && (
                  <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">
                    {error}
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Connected State: Auto Blunder Scanner + Recent Games Drill List
  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-8 pt-8 pb-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="font-nunito text-2xl sm:text-3xl font-extrabold text-white">
            Opening Review
          </h1>
          <span className="px-2.5 py-0.5 rounded-lg bg-zinc-800 text-xs font-mono font-bold text-zinc-300">
            {connectedUser.username} · {games.length} {t('game', 'games')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setConnectedUser(null);
            setGames([]);
            setMistakes([]);
          }}
          className="cr-soft-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
          {t('Ganti Akun', 'Switch Account')}
        </button>
      </div>

      {/* Auto Stockfish 19 Opening Mistake Scanner */}
      <div className="cr-card rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-nunito font-extrabold text-base text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-zinc-400" />
            {t('Scan Blunder Pembukaan (Stockfish 19)', 'Scan Opening Blunders (Stockfish 19)')}
          </h2>
          <button
            type="button"
            disabled={scanning}
            onClick={handleScanOpeningMistakes}
            className="cr-emerald-btn h-10 px-5 rounded-xl font-nunito font-bold text-xs disabled:opacity-50 shrink-0"
          >
            {scanning
              ? t(
                  `Memindai ${scanProgress.done}/${scanProgress.total}...`,
                  `Scanning ${scanProgress.done}/${scanProgress.total}...`
                )
              : t('Mulai Scan', 'Start Scan')}
          </button>
        </div>

        {mistakes.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-zinc-800/80">
            {mistakes.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-[#0e0e11] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="font-nunito font-extrabold text-white truncate">
                      {m.game.openingName}
                    </span>
                    <span className="font-mono text-[11px] text-red-400">
                      -{(m.dropCp / 100).toFixed(1)} {t('pion', 'pawns')}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {isEn ? (
                      <>
                        Move {Math.ceil(m.ply / 2)}: you played{' '}
                        <strong className="text-red-300 font-mono">{m.playedSan}</strong>, best was{' '}
                        <strong className="text-emerald-400 font-mono">{m.bestSan}</strong>.
                      </>
                    ) : (
                      <>
                        Langkah {Math.ceil(m.ply / 2)}: kamu main{' '}
                        <strong className="text-red-300 font-mono">{m.playedSan}</strong>, seharusnya{' '}
                        <strong className="text-emerald-400 font-mono">{m.bestSan}</strong>.
                      </>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDrillOpeningFix(m)}
                  className="cr-violet-btn h-9 px-4 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {t('Latih Perbaikan', 'Drill Fix')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Games List */}
      <div className="space-y-2.5">
        <h2 className="font-nunito text-sm font-extrabold text-zinc-300 flex items-center gap-2">
          <History className="w-4 h-4 text-zinc-400" />
          {t('Pertandingan Terbaru', 'Recent Games')} ({games.length})
        </h2>
        {games.map((g) => (
          <div
            key={g.id}
            className="cr-card p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {g.eco && (
                  <span className="cr-badge-crimson h-4 px-1.5 rounded text-[10px] font-black inline-flex items-center">
                    {g.eco}
                  </span>
                )}
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    g.result === 'Menang'
                      ? 'bg-[#81b64c]/20 text-[#a3d160]'
                      : g.result === 'Kalah'
                      ? 'bg-red-500/20 text-red-300'
                      : 'bg-zinc-700 text-zinc-300'
                  }`}
                >
                  {translateResult(g.result)}
                </span>
                <span className="text-xs text-zinc-400">
                  {g.white}
                  {g.whiteRating ? ` (${g.whiteRating})` : ''} vs {g.black}
                  {g.blackRating ? ` (${g.blackRating})` : ''} · {g.date}
                </span>
              </div>
              <p className="font-nunito text-sm font-extrabold text-white truncate">
                {g.openingName}
              </p>
              <p className="text-[11px] font-mono text-zinc-500 truncate">
                {g.movesSan
                  .slice(0, 12)
                  .map((m, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${m}` : m))
                  .join(' ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenInAnalysis(g.pgn || g.movesSan.join(' '))}
                className="cr-soft-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-xs flex items-center gap-1.5"
              >
                <Cpu className="w-3.5 h-3.5 text-zinc-400" />
                {t('Analisis', 'Analyze')}
              </button>
              <button
                type="button"
                onClick={() => handleCreateDrill(g)}
                disabled={g.movesSan.length < 4}
                className="cr-violet-btn h-9 px-3.5 rounded-xl font-nunito font-bold text-xs disabled:opacity-40 flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {t('Latih', 'Drill')}
              </button>
              {g.url && g.url.startsWith('https://') && (
                <a
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cr-soft-btn h-9 w-9 rounded-xl flex items-center justify-center"
                  aria-label={t('Buka game asli', 'Open original game')}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
