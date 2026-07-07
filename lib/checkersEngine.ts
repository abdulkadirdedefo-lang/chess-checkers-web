export type CheckerColor = "r" | "b"; // red (bottom, moves up) vs black (top, moves down)
export type CheckerPiece = { color: CheckerColor; king: boolean };
export type CheckersBoard = (CheckerPiece | null)[][]; // 8x8

export type CheckersMove = {
  from: [number, number];
  to: [number, number];
  captures: [number, number][]; // squares whose pieces are removed
};

export function initialCheckersBoard(): CheckersBoard {
  const board: CheckersBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 8; c++)
      if ((r + c) % 2 === 1) board[r][c] = { color: "b", king: false };
  for (let r = 5; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if ((r + c) % 2 === 1) board[r][c] = { color: "r", king: false };
  return board;
}

function inBounds(r: number, c: number) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

/** Returns all legal moves for `color`, enforcing the mandatory-capture rule. */
export function getAllMoves(board: CheckersBoard, color: CheckerColor): CheckersMove[] {
  const simpleMoves: CheckersMove[] = [];
  const captureMoves: CheckersMove[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;
      const { simple, captures } = movesForPieceSplit(board, r, c);
      simpleMoves.push(...simple);
      captureMoves.push(...captures);
    }
  }

  // Standard Dama / American checkers rule: if ANY capture is available, only captures are legal.
  return captureMoves.length > 0 ? captureMoves : simpleMoves;
}

function movesForPieceSplit(board: CheckersBoard, r: number, c: number): { simple: CheckersMove[]; captures: CheckersMove[] } {
  const piece = board[r][c];
  if (!piece) return { simple: [], captures: [] };
  const dirs = piece.king
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : piece.color === "r"
    ? [[-1, -1], [-1, 1]]
    : [[1, -1], [1, 1]];

  const simple: CheckersMove[] = [];
  const captures: CheckersMove[] = [];

  for (const [dr, dc] of dirs) {
    const nr = r + dr, nc = c + dc;
    const jr = r + dr * 2, jc = c + dc * 2;

    if (inBounds(nr, nc) && !board[nr][nc]) {
      simple.push({ from: [r, c], to: [nr, nc], captures: [] });
    }
    if (
      inBounds(jr, jc) &&
      inBounds(nr, nc) &&
      board[nr][nc] &&
      board[nr][nc]!.color !== piece.color &&
      !board[jr][jc]
    ) {
      captures.push({ from: [r, c], to: [jr, jc], captures: [[nr, nc]] });
    }
  }

  return { simple, captures };
}

/** Continuation captures available for a single piece mid multi-jump (used after a jump, before ending turn). */
export function getContinuationCaptures(board: CheckersBoard, r: number, c: number): CheckersMove[] {
  return movesForPieceSplit(board, r, c).captures;
}

export function applyMove(board: CheckersBoard, move: CheckersMove): CheckersBoard {
  const next = board.map((row) => [...row]);
  const piece = next[move.from[0]][move.from[1]];
  next[move.from[0]][move.from[1]] = null;
  move.captures.forEach(([r, c]) => (next[r][c] = null));

  const promoted =
    !!piece && ((piece.color === "r" && move.to[0] === 0) || (piece.color === "b" && move.to[0] === 7));

  next[move.to[0]][move.to[1]] = piece ? { color: piece.color, king: piece.king || promoted } : null;
  return next;
}

export function checkersWinner(board: CheckersBoard, toMove: CheckerColor): CheckerColor | null {
  const moves = getAllMoves(board, toMove);
  if (moves.length === 0) {
    return toMove === "r" ? "b" : "r"; // side to move has no legal moves: they lose
  }
  return null;
}

export function countPieces(board: CheckersBoard, color: CheckerColor): number {
  let n = 0;
  board.forEach((row) => row.forEach((cell) => { if (cell?.color === color) n++; }));
  return n;
}
