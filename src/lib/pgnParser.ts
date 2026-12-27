import { Chess } from 'chess.js';
import type { AppLanguage, MoveAnnotation, OpeningLine } from '../types/chess';

/**
 * Splits a multi-game PGN (such as a Lichess Study export) into individual PGN strings.
 */
export function splitMultiPgn(rawPgn: string): string[] {
  const trimmed = rawPgn.trim();
  if (!trimmed) return [];

  // Split whenever a new [Event ...] header starts after content
  const chunks = trimmed.split(/(?=\[Event\s+")/g).map((c) => c.trim()).filter(Boolean);
  if (chunks.length > 0) return chunks;
  return [trimmed];
}

function extractHeader(pgn: string, tag: string): string | undefined {
  const re = new RegExp(`\\[${tag}\\s+"([^"]*)"\\]`);
  const m = pgn.match(re);
  return m?.[1];
}

interface ParsedToken {
  type: 'move' | 'comment' | 'lparen' | 'rparen';
  value: string;
}

function tokenizeMoveText(body: string): ParsedToken[] {
  const tokens: ParsedToken[] = [];
  let i = 0;
  const n = body.length;

  while (i < n) {
    const ch = body[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '{') {
      let j = i + 1;
      while (j < n && body[j] !== '}') j++;
      const comment = body.slice(i + 1, j).replace(/\[%[^\]]*\]/g, '').trim();
      if (comment) tokens.push({ type: 'comment', value: comment });
      i = j + 1;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }
    if (ch === ';') {
      while (i < n && body[i] !== '\n') i++;
      continue;
    }

    // Read word token
    let j = i;
    while (j < n && !/[\s{}();]/.test(body[j])) j++;
    const word = body.slice(i, j);
    i = j;

    // Ignore move numbers (e.g., 1., 12..., ...), NAGs ($1), results
    if (/^\d+\.+$/.test(word)) continue;
    if (/^\$\d+$/.test(word)) continue;
    if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(word)) continue;

    // Strip embedded move number prefix like "1.e4" or "1...c5"
    const cleaned = word.replace(/^\d+\.+/, '').replace(/[!?]+$/, '');
    if (cleaned) {
      tokens.push({ type: 'move', value: cleaned });
    }
  }

  return tokens;
}

/**
 * Parses a PGN (including nested variations in parentheses and {comments})
 * into flat OpeningLine[] objects, all validated with chess.js.
 */
export function parsePgnToLines(
  rawPgn: string,
  defaultNamePrefix?: string,
  language: AppLanguage = 'en'
): OpeningLine[] {
  const prefix = defaultNamePrefix ?? (language === 'en' ? 'Variation' : 'Variasi');
  const games = splitMultiPgn(rawPgn);
  const allLines: OpeningLine[] = [];
  let lineCounter = 1;

  for (const gamePgn of games) {
    const chapterName =
      extractHeader(gamePgn, 'ChapterName') ||
      extractHeader(gamePgn, 'Event') ||
      extractHeader(gamePgn, 'Opening') ||
      `${prefix} ${lineCounter}`;
    const eco = extractHeader(gamePgn, 'ECO');
    const fenHeader = extractHeader(gamePgn, 'FEN');

    // Remove header lines
    const moveText = gamePgn.replace(/\[[^\]]*\]/g, ' ').trim();
    const tokens = tokenizeMoveText(moveText);
    if (tokens.length === 0) continue;

    // Recursive expansion of variations into individual lines
    const expanded: MoveAnnotation[][] = [];

    function walk(idx: number, prefix: MoveAnnotation[]): number {
      const currentLine = [...prefix];
      let i = idx;
      let branched = false;

      while (i < tokens.length) {
        const tok = tokens[i];
        if (tok.type === 'rparen') {
          i++;
          break;
        }
        if (tok.type === 'move') {
          currentLine.push({ san: tok.value });
          i++;
        } else if (tok.type === 'comment') {
          if (currentLine.length > 0) {
            const last = currentLine[currentLine.length - 1];
            last.note = last.note ? `${last.note} ${tok.value}` : tok.value;
          }
          i++;
        } else if (tok.type === 'lparen') {
          // Branch off from position BEFORE the last move played
          const branchPrefix = currentLine.slice(0, Math.max(0, currentLine.length - 1));
          i = walk(i + 1, branchPrefix);
          branched = true;
        }
      }

      if (currentLine.length > 0 && (!branched || currentLine.length > prefix.length)) {
        expanded.push(currentLine);
      }
      return i;
    }

    walk(0, []);

    // Validate each line with chess.js
    for (let vIdx = 0; vIdx < expanded.length; vIdx++) {
      const candidate = expanded[vIdx];
      const chess = new Chess(fenHeader || undefined);
      const validMoves: MoveAnnotation[] = [];

      for (const mv of candidate) {
        try {
          const played = chess.move(mv.san);
          if (played) {
            validMoves.push({
              san: played.san,
              note: mv.note,
            });
          } else {
            break;
          }
        } catch {
          break;
        }
      }

      if (validMoves.length >= 2) {
        const cleanChapter = chapterName.replace(/\?$/, '').trim();
        allLines.push({
          id: `custom-line-${lineCounter}`,
          name:
            expanded.length > 1
              ? `${cleanChapter} (${language === 'en' ? 'Line' : 'Varian'} ${vIdx + 1})`
              : cleanChapter || `${prefix} #${lineCounter}`,
          depth: lineCounter <= 10 ? 'essentials' : lineCounter <= 25 ? 'advanced' : 'full',
          eco,
          moves: validMoves,
        });
        lineCounter++;
      }
    }
  }

  return allLines;
}

/**
 * Compute preview FEN from the first line of a course (up to 8 plies).
 */
export function computePreviewFen(lines: OpeningLine[]): string {
  const chess = new Chess();
  const first = lines[0];
  if (first) {
    const limit = Math.min(first.moves.length, 8);
    for (let i = 0; i < limit; i++) {
      try {
        chess.move(first.moves[i].san);
      } catch {
        break;
      }
    }
  }
  return chess.fen();
}
