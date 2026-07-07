# The Study — Chess & Checkers

Frontend for a premium chess + checkers app. Next.js (App Router) + TypeScript + Tailwind + Framer Motion.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## What's implemented (frontend)

- **Landing page** (`/`) — game picker with Local / vs Bot / Online for each game.
- **Chess** — full rule validation via `chess.js`: legal move highlighting, check/checkmate/stalemate
  detection, castling, en passant, pawn promotion (with a picker modal), captured-piece trays, and a
  live move ledger in algebraic notation.
- **Checkers (Dama)** — custom engine (`lib/checkersEngine.ts`): diagonal-only movement, mandatory
  captures (a piece that can jump must jump), multi-jump chains, king promotion on reaching the back
  row, and a matching move ledger.
- **Local mode** — pass-and-play on one screen.
- **Vs Bot** — minimax with alpha-beta pruning for chess, minimax over the checkers engine for Dama,
  with Easy / Medium / Hard difficulty.
- **Online mode (client side)** — room creation with a shareable 5-character code, join-by-code, and a
  `lib/socket.ts` Socket.io client wired to emit `room:join` / `move:make` and react to
  `room:state` / `move:applied` broadcasts.

## What online mode still needs

The client is wired up to talk to a Socket.io server, but that server isn't part of this package.
It needs to:
1. Track rooms (`roomId -> { game, fen | board, turn, players }`).
2. Validate each incoming move server-side (re-run it through `chess.js` / the checkers engine — never
   trust the client) before broadcasting `move:applied` to both players.
3. Assign colors on join and emit `room:state` so both clients render correctly (including the board
   flip for the second player in chess).

Happy to build that Express + Socket.io server next — it's a natural follow-up to this package.

## Design system

Palette, type, and the "Ledger" component are the intentional design layer — see `tailwind.config.ts`
for the token system (brass / jade / walnut / parchment) and `app/globals.css` for the reusable
`glass-panel`, `btn-brass`, and `ledger-line` utility classes.
