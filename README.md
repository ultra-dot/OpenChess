# OpenChess

Free, open-source chess training platform — opening repertoire drills, structured learning path (Opening → Middlegame → Endgame), interactive classic chess books, and local **Stockfish 19** Game Review.

**Live:** [openchess-seven.vercel.app](https://openchess-seven.vercel.app)

---

## Features

- **Opening Trainer** — 49 curated & community courses expanded with 2,000+ real Lichess CC0 ECO variations. Includes **Learn** (guided arrows + coach notes), **Practice** (spaced repetition), **Drill**, **Time Trial**, **Puzzles**, **Arena**, and on-demand **Stockfish 19** line expansion.
- **Structured Learning Path** — Step-by-step **Learn · Practice · Arena** curriculum across **Openings**, **42 Middlegame modules**, and **32 Endgame modules** (basic checkmates through Lucena, Philidor, Vancura, and Bishop + Knight mate).
- **Classic Chess Books** — 8 public-domain classics (*Capablanca*, *Lasker*, *Nimzowitsch*, *Tarrasch*, *Réti*, *Fischer*, and more) with interactive **Read Mode** and **Quiz Mode**.
- **Stockfish 19 Game Review** — Import directly from **Chess.com**, **Lichess**, or **PGN/FEN**. Move classifications (Brilliant, Great, Best, Mistake, Miss, Blunder), accuracy graph, Retry Mistakes, variation branching, saved review history, annotated PGN export, and shareable replay links.
- **Course Creator & ECO Explorer** — Build custom courses on an interactive board, import PGN or Lichess Studies, or train any of 3,865 ECO openings.
- **Bilingual (English & Bahasa Indonesia)** + optional **Supabase Auth & Cloud Sync** with zero-config local guest mode.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4
- **Chess Logic & Engine:** `chess.js`, Stockfish 19 WASM (1.8 MB Lite default + optional 95 MB Full NNUE via Cloudflare R2)
- **Optional Cloud Sync:** Supabase Auth + Postgres Row-Level Security (`supabase/schema.sql`)

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Everything works locally out of the box without any API keys.

### Optional Environment Variables

Copy `.env.example` to `.env.local` if you want Cloud Sync or remote Stockfish 19 Full hosting:

```env
# Optional: Supabase Auth & Cloud Progress Sync
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional: Cloudflare R2 public URL for Stockfish 19 Full (95 MB WASM)
VITE_STOCKFISH_FULL_URL=https://pub-xxxx.r2.dev/stockfish-19-single.wasm
```

If using Supabase, run [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase SQL Editor to create `public.user_sync` with per-user RLS policies.

---

## Build & Deploy

```bash
npm run build
npm run preview
```

Designed for one-click deployment on **Vercel** (`vercel.json` includes SPA rewrites, strict CSP, HSTS, and asset cache headers).

---

## License

MIT
