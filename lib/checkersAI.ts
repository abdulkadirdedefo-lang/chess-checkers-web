import { CheckersBoard, CheckerColor, CheckersMove, applyMove, getAllMoves } from "./checkersEngine";

function evaluate(board: CheckersBoard, forColor: CheckerColor): number {
  let score = 0;
  board.forEach((row) =>
    row.forEach((cell) => {
      if (!cell) return;
      const value = cell.king ? 3 : 1;
      score += cell.color === forColor ? value : -value;
    })
  );
  return score;
}

function opponent(color: CheckerColor): CheckerColor {
  return color === "r" ? "b" : "r";
}

function minimax(
  board: CheckersBoard,
  depth: number,
  color: CheckerColor,
  rootColor: CheckerColor,
  alpha: number,
  beta: number,
  maximizing: boolean
): number {
  const moves = getAllMoves(board, color);
  if (depth === 0 || moves.length === 0) return evaluate(board, rootColor);

  if (maximizing) {
    let max = -Infinity;
    for (const move of moves) {
      const next = applyMove(board, move);
      const score = minimax(next, depth - 1, opponent(color), rootColor, alpha, beta, false);
      max = Math.max(max, score);
      alpha = Math.max(alpha, score);
      if (beta <= alpha) break;
    }
    return max;
  } else {
    let min = Infinity;
    for (const move of moves) {
      const next = applyMove(board, move);
      const score = minimax(next, depth - 1, opponent(color), rootColor, alpha, beta, true);
      min = Math.min(min, score);
      beta = Math.min(beta, score);
      if (beta <= alpha) break;
    }
    return min;
  }
}

export type Difficulty = "easy" | "medium" | "hard";
const DEPTH_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 1, medium: 3, hard: 5 };

export function chooseCheckersAIMove(
  board: CheckersBoard,
  color: CheckerColor,
  difficulty: Difficulty = "medium"
): CheckersMove | null {
  const moves = getAllMoves(board, color);
  if (moves.length === 0) return null;

  if (difficulty === "easy" && Math.random() < 0.4) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = DEPTH_BY_DIFFICULTY[difficulty];
  let best: CheckersMove | null = null;
  let bestScore = -Infinity;

  for (const move of moves) {
    const next = applyMove(board, move);
    const score = minimax(next, depth - 1, opponent(color), color, -Infinity, Infinity, false);
    if (score > bestScore) {
      bestScore = score;
      best = move;
    }
  }

  return best ?? moves[0];
}
