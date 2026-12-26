# OpenChess

Free, interactive chess opening trainer, structured learning path (Opening -> Middlegame -> Endgame), classic chess book reader with quiz mode, and Stockfish 19 Game Review.

## Features

- **Opening Repertoire Trainer**: 25 core opening courses + 24 curated community courses + 3,865 ECO openings with Learn, Practice (spaced repetition), Drill, Time Trial, Puzzles, and Arena modes.
- **Structured Learning Path**: Opening curriculum -> 42 Middlegame tactical/positional drills -> 32 Endgame Arena challenges against Stockfish 19.
- **Classic Chess Books**: 8 real classic chess books (37 chapters, 100 interactive quizzes) including Capablanca, Lasker, Nimzowitsch, Tarrasch, Réti, Bobby Fischer, and Immortal Games.
- **Stockfish 19 Game Review**: Import directly from Chess.com, Lichess, or PGN/FEN with accuracy scores, move classifications, key-moment fast-forward, variation branching, and PGN export.
- **Bilingual UI**: Full English (default) and Bahasa Indonesia support.
- **Guest-First + Optional Cloud Sync**: Works locally without an account; optionally connect Supabase Auth + Postgres via `.env` to sync progress across devices.

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Production Build & Deployment (Vercel)

1. Run `supabase/schema.sql` in your Supabase SQL Editor (optional, for cloud login & progress sync).
2. Import this repository into Vercel and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Project Settings -> Environment Variables.
3. Deploy — `vercel.json` handles SPA rewrites, security headers (CSP/HSTS), and static asset caching automatically.
