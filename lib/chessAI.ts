import { Chess, type Move } from "chess.js";

const PIECE_VALUE: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Small positional nudge tables encourage the bot to play "normal" moves
// (control the center, develop knights/bishops) rather than shuffling randomly.
const PAWN_TABLE = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];

function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) return game.turn() === "w" ? -100000 : 100000;
  if (game.isDraw() || game.isStalemate()) return 0;

  let score = 0;
  const board = game.board();
  board.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (!cell) return;
      const base = PIECE_VALUE[cell.type];
      const posBonus = cell.type === "p" ? PAWN_TABLE[cell.color === "w" ? (7 - r) * 8 + c : r * 8 + c] * 0.5 : 0;
      score += cell.color === "w" ? base + posBonus : -(base + posBonus);
    })
  );
  return score;
}

function minimax(game: Chess, depth: number, alpha: number, beta: number, maximizing: boolean): number {
  if (depth === 0 || game.isGameOver()) return evaluateBoard(game);

  const moves = game.moves({ verbose: true }) as Move[];

  if (maximizing) {
    let max = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      max = Math.max(max, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return max;
  } else {
    let min = Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      min = Math.min(min, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return min;
  }
}

export type Difficulty = "easy" | "medium" | "hard";

const DEPTH_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

/** Picks the best move for the side to move, according to minimax search depth. */
export function chooseAIMove(game: Chess, difficulty: Difficulty = "medium"): Move | null {
  const moves = game.moves({ verbose: true }) as Move[];
  if (moves.length === 0) return null;

  // Easy mode: mostly random with a slight bias toward captures, for a beatable bot.
  if (difficulty === "easy" && Math.random() < 0.5) {
    const captures = moves.filter((m) => m.captured);
    const pool = captures.length > 0 ? captures : moves;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const depth = DEPTH_BY_DIFFICULTY[difficulty];
  const maximizing = game.turn() === "w";
  let bestMove: Move | null = null;
  let bestScore = maximizing ? -Infinity : Infinity;

  for (const move of moves) {
    game.move(move);
    const score = minimax(game, depth - 1, -Infinity, Infinity, !maximizing);
    game.undo();

    if ((maximizing && score > bestScore) || (!maximizing && score < bestScore)) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove ?? moves[0];
}
