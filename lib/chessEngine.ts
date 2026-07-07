import { Chess, type Square, type Move, type Color } from "chess.js";

export function createGame(fen?: string): Chess {
  return fen ? new Chess(fen) : new Chess();
}

export function legalMovesFrom(game: Chess, square: Square): Move[] {
  return game.moves({ square, verbose: true }) as Move[];
}

export type GameStatus = "playing" | "check" | "checkmate" | "stalemate" | "draw";

export function gameStatus(game: Chess): GameStatus {
  if (game.isCheckmate()) return "checkmate";
  if (game.isStalemate()) return "stalemate";
  if (game.isDraw()) return "draw";
  if (game.isCheck()) return "check";
  return "playing";
}

export function statusLabel(game: Chess): { label: string; sublabel: string; tone: "neutral" | "warning" | "success" } {
  const status = gameStatus(game);
  const turnName = game.turn() === "w" ? "White" : "Black";

  switch (status) {
    case "checkmate":
      return { label: "Checkmate", sublabel: `${turnName === "White" ? "Black" : "White"} wins`, tone: "success" };
    case "stalemate":
      return { label: "Stalemate", sublabel: "Draw", tone: "warning" };
    case "draw":
      return { label: "Draw", sublabel: game.isInsufficientMaterial() ? "Insufficient material" : "50-move / repetition", tone: "warning" };
    case "check":
      return { label: `${turnName} to move`, sublabel: "In check", tone: "warning" };
    default:
      return { label: `${turnName} to move`, sublabel: "", tone: "neutral" };
  }
}

const PIECE_UNICODE: Record<string, string> = {
  wp: "♙", wn: "♘", wb: "♗", wr: "♖", wq: "♕", wk: "♔",
  bp: "♟", bn: "♞", bb: "♝", br: "♜", bq: "♛", bk: "♚",
};

export function pieceGlyph(color: Color, type: string): string {
  return PIECE_UNICODE[`${color}${type}`] ?? "?";
}

/** Builds a ledger of SAN move pairs from the chess.js move history. */
export function buildLedger(game: Chess): { turn: number; white: string; black?: string }[] {
  const history = game.history();
  const entries: { turn: number; white: string; black?: string }[] = [];
  for (let i = 0; i < history.length; i += 2) {
    entries.push({ turn: i / 2 + 1, white: history[i], black: history[i + 1] });
  }
  return entries;
}

export function capturedGlyphs(game: Chess): { white: string[]; black: string[] } {
  // Pieces captured BY white are black pieces removed from the board, and vice versa.
  const startCounts: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const onBoard = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };

  game.board().forEach((row) =>
    row.forEach((cell) => {
      if (cell && cell.type !== "k") onBoard[cell.color][cell.type as "p" | "n" | "b" | "r" | "q"]++;
    })
  );

  const capturedByWhite: string[] = []; // black pieces white has captured
  const capturedByBlack: string[] = []; // white pieces black has captured

  (["p", "n", "b", "r", "q"] as const).forEach((type) => {
    const blackMissing = startCounts[type] - onBoard.b[type];
    const whiteMissing = startCounts[type] - onBoard.w[type];
    for (let i = 0; i < blackMissing; i++) capturedByWhite.push(pieceGlyph("b", type));
    for (let i = 0; i < whiteMissing; i++) capturedByBlack.push(pieceGlyph("w", type));
  });

  return { white: capturedByWhite, black: capturedByBlack };
}
