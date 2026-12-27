import type { AppLanguage, LichessExplorerResponse } from '../types/chess';
import { lookupLocalEcoBook } from './localBook';

export interface ExplorerResult extends LichessExplorerResponse {
  sourceLabel: string;
}

const explorerCache = new Map<string, ExplorerResult>();

/**
 * Fetch opening move statistics:
 * Uses our instant 3,865-opening Lichess CC0 ECO Book by default (0ms, zero HTTP 401 noise!).
 * If the user optionally configures a personal Lichess OAuth token in Settings, queries live explorer.lichess.ovh.
 */
export async function fetchLichessExplorer(
  fen: string,
  options?: {
    source?: 'lichess' | 'masters';
    ratings?: number[];
    speeds?: string[];
    token?: string;
    language?: AppLanguage;
  }
): Promise<ExplorerResult | null> {
  const lang = options?.language ?? 'en';
  const source = options?.source ?? 'lichess';
  const ratings = options?.ratings ?? [1000, 1200, 1400, 1600, 1800, 2000];
  const speeds = options?.speeds ?? ['blitz', 'rapid', 'classical'];
  let token = options?.token?.trim() || '';
  if (!token && typeof window !== 'undefined') {
    try {
      const saved = JSON.parse(localStorage.getItem('openchess_settings_v1') || '{}');
      token = typeof saved.lichessToken === 'string' ? saved.lichessToken.trim() : '';
    } catch {
      // ignore
    }
  }

  const cacheKey = `${lang}|${token ? 'live' : 'local'}|${source}|${fen}|${ratings.join(',')}`;
  if (explorerCache.has(cacheKey)) {
    return explorerCache.get(cacheKey)!;
  }

  if (token) {
    const params = new URLSearchParams({ fen });
    if (source === 'lichess') {
      params.set('ratings', ratings.join(','));
      params.set('speeds', speeds.join(','));
      params.set('moves', '12');
      params.set('topGames', '0');
      params.set('recentGames', '0');
    } else {
      params.set('moves', '12');
      params.set('topGames', '0');
    }

    try {
      const res = await fetch(`https://explorer.lichess.ovh/${source}?${params.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = (await res.json()) as LichessExplorerResponse;
        const result: ExplorerResult = { ...data, sourceLabel: 'Lichess Live' };
        explorerCache.set(cacheKey, result);
        return result;
      }
    } catch {
      // fallback cleanly to local ECO book
    }
  }

  const local = await lookupLocalEcoBook(fen);
  if (!local) return null;
  const fallbackResult: ExplorerResult = {
    ...local,
    sourceLabel:
      lang === 'en' ? 'Local ECO Book (3,865 Openings)' : 'Buku ECO Lokal (3.865 Pembukaan)',
  };
  explorerCache.set(cacheKey, fallbackResult);
  return fallbackResult;
}

/**
 * Pick a human-like reply move weighted by frequency at a target Arena Elo.
 */
export async function pickHumanArenaMove(
  fen: string,
  arenaElo: number
): Promise<{ uci: string; san: string; frequencyPct: number; totalGames: number } | null> {
  // Map Arena Elo to Lichess rating brackets
  const brackets =
    arenaElo < 1100
      ? [0, 1000, 1200]
      : arenaElo < 1450
      ? [1200, 1400, 1600]
      : arenaElo < 1800
      ? [1600, 1800, 2000]
      : [2000, 2200, 2500];

  const data = await fetchLichessExplorer(fen, { source: 'lichess', ratings: brackets });
  if (!data || !data.moves || data.moves.length === 0) return null;

  const movesWithTotals = data.moves.map((m) => ({
    ...m,
    total: m.white + m.draws + m.black,
  }));
  const grandTotal = movesWithTotals.reduce((acc, m) => acc + m.total, 0);
  if (grandTotal === 0) return null;

  // Weighted random pick among top plausible human moves
  let roll = Math.random() * grandTotal;
  for (const m of movesWithTotals) {
    roll -= m.total;
    if (roll <= 0) {
      return {
        uci: m.uci,
        san: m.san,
        frequencyPct: Math.round((m.total / grandTotal) * 1000) / 10,
        totalGames: m.total,
      };
    }
  }

  const fallback = movesWithTotals[0];
  return {
    uci: fallback.uci,
    san: fallback.san,
    frequencyPct: Math.round((fallback.total / grandTotal) * 1000) / 10,
    totalGames: fallback.total,
  };
}

/**
 * Import a public Lichess Study as PGN.
 * Accepts full URLs like https://lichess.org/study/AbCdEfGh or raw 8-char study ID.
 */
export async function fetchLichessStudyPgn(
  studyUrlOrId: string,
  language: AppLanguage = 'en'
): Promise<string> {
  const isEn = language === 'en';
  const match = studyUrlOrId.trim().match(/(?:lichess\.org\/study\/)?([A-Za-z0-9]{8})/);
  if (!match) {
    throw new Error(
      isEn
        ? 'Invalid Lichess Study link or ID. Example: https://lichess.org/study/AbCdEfGh'
        : 'Link atau ID Lichess Study tidak valid. Contoh: https://lichess.org/study/AbCdEfGh'
    );
  }
  const studyId = match[1];
  const res = await fetch(`https://lichess.org/api/study/${studyId}.pgn?comments=true&variations=true`, {
    headers: { Accept: 'application/x-chess-pgn' },
  });
  if (!res.ok) {
    throw new Error(
      isEn
        ? `Failed to load Lichess Study (${res.status}). Make sure the study is public.`
        : `Gagal memuat Lichess Study (${res.status}). Pastikan study bersifat publik.`
    );
  }
  return await res.text();
}

export interface ImportedUserGame {
  id: string;
  platform: 'lichess' | 'chesscom';
  white: string;
  black: string;
  whiteRating?: number;
  blackRating?: number;
  timeClass?: string;
  userColor: 'w' | 'b';
  result: string;
  openingName: string;
  eco?: string;
  pgn: string;
  movesSan: string[];
  date: string;
  url?: string;
}

/**
 * Fetch recent games for Opening Review from Lichess public API.
 */
export async function fetchLichessUserGames(
  username: string,
  maxGames = 15,
  language: AppLanguage = 'en'
): Promise<ImportedUserGame[]> {
  const isEn = language === 'en';
  const cleanUser = username.trim();
  if (!cleanUser) {
    throw new Error(
      isEn ? 'Enter a Lichess username first.' : 'Masukkan username Lichess terlebih dahulu.'
    );
  }

  const url = `https://lichess.org/api/games/user/${encodeURIComponent(
    cleanUser
  )}?max=${maxGames}&opening=true&pgnInJson=true&perfType=blitz,rapid,classical`;

  const res = await fetch(url, {
    headers: { Accept: 'application/x-ndjson' },
  });
  if (res.status === 404) {
    throw new Error(
      isEn
        ? `Lichess username "${cleanUser}" was not found.`
        : `Username Lichess "${cleanUser}" tidak ditemukan.`
    );
  }
  if (!res.ok) {
    throw new Error(
      isEn
        ? `Failed to fetch games from Lichess (HTTP ${res.status}).`
        : `Gagal mengambil game dari Lichess (HTTP ${res.status}).`
    );
  }

  const text = await res.text();
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  const results: ImportedUserGame[] = [];

  for (const line of lines) {
    try {
      const g = JSON.parse(line);
      const whiteName = g.players?.white?.user?.name || (isEn ? 'Anonymous' : 'Anonim');
      const blackName = g.players?.black?.user?.name || (isEn ? 'Anonymous' : 'Anonim');
      const userColor: 'w' | 'b' =
        whiteName.toLowerCase() === cleanUser.toLowerCase() ? 'w' : 'b';
      const winner = g.winner;
      const result =
        !winner
          ? 'Seri'
          : (winner === 'white' && userColor === 'w') ||
            (winner === 'black' && userColor === 'b')
          ? 'Menang'
          : 'Kalah';

      const movesSan = typeof g.moves === 'string' ? g.moves.split(' ').filter(Boolean) : [];
      results.push({
        id: g.id,
        platform: 'lichess',
        white: whiteName,
        black: blackName,
        whiteRating: g.players?.white?.rating,
        blackRating: g.players?.black?.rating,
        timeClass: g.speed,
        userColor,
        result,
        openingName: g.opening?.name || (isEn ? 'Unknown Opening' : 'Pembukaan Tidak Dikenal'),
        eco: g.opening?.eco,
        pgn: g.pgn || '',
        movesSan,
        date: g.createdAt ? new Date(g.createdAt).toLocaleDateString(isEn ? 'en-US' : 'id-ID') : '',
        url: `https://lichess.org/${g.id}`,
      });
    } catch {
      // skip malformed NDJSON line
    }
  }

  return results;
}

/**
 * Fetch recent games for Opening Review from Chess.com Published-Data API.
 */
export async function fetchChessComUserGames(
  username: string,
  maxGames = 15,
  language: AppLanguage = 'en'
): Promise<ImportedUserGame[]> {
  const isEn = language === 'en';
  const cleanUser = username.trim().toLowerCase();
  if (!cleanUser) {
    throw new Error(
      isEn ? 'Enter a Chess.com username first.' : 'Masukkan username Chess.com terlebih dahulu.'
    );
  }

  const archivesRes = await fetch(
    `https://api.chess.com/pub/player/${encodeURIComponent(cleanUser)}/games/archives`
  );
  if (archivesRes.status === 404) {
    throw new Error(
      isEn
        ? `Chess.com username "${username}" was not found.`
        : `Username Chess.com "${username}" tidak ditemukan.`
    );
  }
  if (!archivesRes.ok) {
    throw new Error(
      isEn
        ? `Failed to reach Chess.com API (HTTP ${archivesRes.status}).`
        : `Gagal mengakses API Chess.com (HTTP ${archivesRes.status}).`
    );
  }

  const archivesData = (await archivesRes.json()) as { archives?: string[] };
  const archives = archivesData.archives ?? [];
  if (archives.length === 0) {
    return [];
  }

  // Fetch latest archive month (and previous month if latest has fewer than maxGames)
  type RawChessComGame = {
    url?: string;
    pgn?: string;
    end_time?: number;
    time_class?: string;
    white?: { username?: string; result?: string; rating?: number };
    black?: { username?: string; result?: string; rating?: number };
    eco?: string;
  };

  const collectedRaw: RawChessComGame[] = [];
  for (let idx = archives.length - 1; idx >= 0 && collectedRaw.length < maxGames && idx >= archives.length - 2; idx--) {
    const gamesRes = await fetch(archives[idx]);
    if (!gamesRes.ok) continue;
    const gamesJson = (await gamesRes.json()) as { games?: RawChessComGame[] };
    const monthGames = (gamesJson.games ?? []).filter((g) => Boolean(g.pgn)).reverse();
    collectedRaw.push(...monthGames);
  }

  const rawGames = collectedRaw.slice(0, maxGames);
  const results: ImportedUserGame[] = [];

  for (let i = 0; i < rawGames.length; i++) {
    const g = rawGames[i];
    if (!g.pgn) continue;

    const whiteName = g.white?.username || (isEn ? 'White' : 'Putih');
    const blackName = g.black?.username || (isEn ? 'Black' : 'Hitam');
    const userColor: 'w' | 'b' =
      whiteName.toLowerCase() === cleanUser ? 'w' : 'b';
    const myRes = userColor === 'w' ? g.white?.result : g.black?.result;
    const result =
      myRes === 'win'
        ? 'Menang'
        : myRes === 'agreed' || myRes === 'repetition' || myRes === 'stalemate' || myRes === 'insufficient'
        ? 'Seri'
        : 'Kalah';

    // Extract SAN moves from PGN text
    const moveBody = g.pgn
      .replace(/\[[^\]]*\]/g, '')
      .replace(/\{[^}]*\}/g, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/\d+\.(\.\.)?/g, '')
      .replace(/(1-0|0-1|1\/2-1\/2|\*)/g, '')
      .trim();
    const movesSan = moveBody.split(/\s+/).filter(Boolean);

    // Extract opening name from ECOUrl or ECO header
    const ecoUrlMatch = g.pgn.match(/\[ECOUrl "https:\/\/www\.chess\.com\/openings\/([^"]+)"\]/);
    const ecoMatch = g.pgn.match(/\[ECO "([^"]+)"\]/);
    const openingName = ecoUrlMatch
      ? ecoUrlMatch[1].replace(/-/g, ' ').replace(/\d+\.\.\..*$/, '').trim()
      : isEn
      ? 'Chess.com Opening'
      : 'Pembukaan Chess.com';

    results.push({
      id: g.url || `chesscom-${i}`,
      platform: 'chesscom',
      white: whiteName,
      black: blackName,
      whiteRating: g.white?.rating,
      blackRating: g.black?.rating,
      timeClass: g.time_class,
      userColor,
      result,
      openingName,
      eco: ecoMatch?.[1],
      pgn: g.pgn,
      movesSan,
      date: g.end_time ? new Date(g.end_time * 1000).toLocaleDateString(isEn ? 'en-US' : 'id-ID') : '',
      url: g.url,
    });
  }

  return results;
}

export interface ChessComRatingBucket {
  rating: number | null;
  best: number | null;
  wins: number;
  losses: number;
  draws: number;
}

export interface ChessComPlayerStats {
  username: string;
  rapid: ChessComRatingBucket;
  blitz: ChessComRatingBucket;
  bullet: ChessComRatingBucket;
  tactics: { rating: number | null; best: number | null };
  fetchedAt: number;
}

const chessComStatsCache = new Map<string, ChessComPlayerStats>();

/**
 * Fetch public live Chess.com player stats (Rapid, Blitz, Bullet, Tactics) — no auth required.
 */
export async function fetchChessComPlayerStats(
  username: string,
  forceRefresh = false
): Promise<ChessComPlayerStats | null> {
  const cleanUser = username.trim().toLowerCase();
  if (!cleanUser || cleanUser === 'pemain' || cleanUser === 'player') return null;

  if (!forceRefresh && chessComStatsCache.has(cleanUser)) {
    return chessComStatsCache.get(cleanUser)!;
  }

  try {
    const res = await fetch(
      `https://api.chess.com/pub/player/${encodeURIComponent(cleanUser)}/stats`
    );
    if (!res.ok) return null;
    const raw = (await res.json()) as {
      chess_rapid?: {
        last?: { rating?: number };
        best?: { rating?: number };
        record?: { win?: number; loss?: number; draw?: number };
      };
      chess_blitz?: {
        last?: { rating?: number };
        best?: { rating?: number };
        record?: { win?: number; loss?: number; draw?: number };
      };
      chess_bullet?: {
        last?: { rating?: number };
        best?: { rating?: number };
        record?: { win?: number; loss?: number; draw?: number };
      };
      tactics?: {
        highest?: { rating?: number };
        lowest?: { rating?: number };
      };
      puzzle_rush?: {
        best?: { score?: number };
      };
    };

    const parseBucket = (
      b?: {
        last?: { rating?: number };
        best?: { rating?: number };
        record?: { win?: number; loss?: number; draw?: number };
      }
    ): ChessComRatingBucket => ({
      rating: typeof b?.last?.rating === 'number' ? b.last.rating : null,
      best: typeof b?.best?.rating === 'number' ? b.best.rating : null,
      wins: b?.record?.win ?? 0,
      losses: b?.record?.loss ?? 0,
      draws: b?.record?.draw ?? 0,
    });

    const stats: ChessComPlayerStats = {
      username: cleanUser,
      rapid: parseBucket(raw.chess_rapid),
      blitz: parseBucket(raw.chess_blitz),
      bullet: parseBucket(raw.chess_bullet),
      tactics: {
        rating:
          typeof raw.tactics?.highest?.rating === 'number'
            ? raw.tactics.highest.rating
            : null,
        best:
          typeof raw.puzzle_rush?.best?.score === 'number'
            ? raw.puzzle_rush.best.score
            : null,
      },
      fetchedAt: Date.now(),
    };

    chessComStatsCache.set(cleanUser, stats);
    return stats;
  } catch {
    return null;
  }
}
