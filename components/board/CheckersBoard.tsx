"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import {
  initialCheckersBoard,
  getAllMoves,
  getContinuationCaptures,
  applyMove,
  checkersWinner,
  countPieces,
  type CheckersBoard as BoardT,
  type CheckerColor,
  type CheckersMove,
} from "@/lib/checkersEngine";
import { chooseCheckersAIMove, type Difficulty } from "@/lib/checkersAI";
import { getSocket } from "@/lib/socket";
import TurnIndicator from "@/components/ui/TurnIndicator";
import CapturedTray from "@/components/ui/CapturedTray";
import Ledger, { type LedgerEntry } from "@/components/ui/Ledger";

type Mode = "local" | "ai" | "online";

const RED_GLYPH = "⛂";
const BLACK_GLYPH = "⛀";
const RED_KING_GLYPH = "⛁";
const BLACK_KING_GLYPH = "⛃";

export default function CheckersBoard({
  mode,
  roomId,
  difficulty = "medium",
}: {
  mode: Mode;
  roomId?: string;
  difficulty?: Difficulty;
}) {
  const [board, setBoard] = useState<BoardT>(() => initialCheckersBoard());
  const [turn, setTurn] = useState<CheckerColor>("r");
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [forcedFrom, setForcedFrom] = useState<[number, number] | null>(null); // mid multi-jump
  const [lastMove, setLastMove] = useState<CheckersMove | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [myColor, setMyColor] = useState<CheckerColor>("r");
  const [waitingForOpponent, setWaitingForOpponent] = useState(mode === "online");
  const boardRef = useRef(board);
  boardRef.current = board;
  const turnRef = useRef(turn);
  turnRef.current = turn;

  // ---- Online mode ----
  useEffect(() => {
    if (mode !== "online" || !roomId) return;
    const socket = getSocket();
    socket.emit("room:join", { roomId, game: "checkers" });

    socket.on("room:state", (payload: any) => {
      if (payload.color) setMyColor(payload.color);
      if (payload.board) setBoard(payload.board);
      if (payload.turn) setTurn(payload.turn);
      setWaitingForOpponent(payload.players < 2);
    });

    socket.on("move:applied", (payload: any) => {
      setBoard(payload.state.board);
      setTurn(payload.state.turn);
      setLastMove(payload.move);
    });

    socket.on("room:opponent-joined", () => setWaitingForOpponent(false));
    socket.on("room:opponent-left", () => setWaitingForOpponent(true));

    return () => {
      socket.emit("room:leave", { roomId });
      socket.off("room:state");
      socket.off("move:applied");
      socket.off("room:opponent-joined");
      socket.off("room:opponent-left");
    };
  }, [mode, roomId]);

  const legalMoves = useMemo(() => getAllMoves(board, turn), [board, turn]);
  const mustCapture = legalMoves.some((m) => m.captures.length > 0);
  const winner = checkersWinner(board, turn);

  const legalTargetsFromSelected = useMemo(() => {
    if (!selected) return [];
    return legalMoves
      .filter((m) => m.from[0] === selected[0] && m.from[1] === selected[1])
      .map((m) => m.to);
  }, [legalMoves, selected]);

  const squaresWithForcedCapture = useMemo(() => {
    if (!mustCapture) return new Set<string>();
    return new Set(legalMoves.filter((m) => m.captures.length > 0).map((m) => `${m.from[0]},${m.from[1]}`));
  }, [legalMoves, mustCapture]);

  const appendLedger = useCallback((color: CheckerColor, notation: string) => {
    setLedger((prev) => {
      const last = prev[prev.length - 1];
      if (color === "r") return [...prev, { turn: prev.length + 1, white: notation }];
      if (last && !last.black) return [...prev.slice(0, -1), { ...last, black: notation }];
      return [...prev, { turn: prev.length + 1, white: "", black: notation }];
    });
  }, []);

  function squareNotation([r, c]: [number, number]) {
    return `${"abcdefgh"[c]}${8 - r}`;
  }

  const performMove = useCallback(
    (move: CheckersMove) => {
      const nextBoard = applyMove(boardRef.current, move);
      setBoard(nextBoard);
      setLastMove(move);
      appendLedger(turnRef.current, `${squareNotation(move.from)}${move.captures.length ? "x" : "-"}${squareNotation(move.to)}`);

      // Multi-jump: if this was a capture and more captures are available from the landing square, continue same turn.
      if (move.captures.length > 0) {
        const chained = getContinuationCaptures(nextBoard, move.to[0], move.to[1]);
        if (chained.length > 0) {
          setSelected(move.to);
          setForcedFrom(move.to);
          return; // same player continues
        }
      }

      setSelected(null);
      setForcedFrom(null);
      const nextTurn = turnRef.current === "r" ? "b" : "r";
      setTurn(nextTurn);

      if (mode === "online" && roomId) {
        getSocket().emit("move:make", { roomId, move });
      }
    },
    [appendLedger, mode, roomId]
  );

  function handleSquareClick(r: number, c: number) {
    if (winner) return;
    if (mode === "online" && (turn !== myColor || waitingForOpponent)) return;

    const piece = board[r][c];

    if (selected) {
      const candidate = legalMoves.find(
        (m) => m.from[0] === selected[0] && m.from[1] === selected[1] && m.to[0] === r && m.to[1] === c
      );
      if (candidate) {
        performMove(candidate);
        return;
      }
      if (!forcedFrom && piece && piece.color === turn) {
        setSelected([r, c]);
        return;
      }
      return;
    }

    if (piece && piece.color === turn) {
      // If mandatory captures exist, only pieces with a capture may be selected.
      if (mustCapture && !squaresWithForcedCapture.has(`${r},${c}`)) return;
      setSelected([r, c]);
    }
  }

  // ---- AI mode ----
  useEffect(() => {
    if (mode !== "ai" || winner) return;
    if (turn !== "b") return; // human plays red, bot plays black

    const timer = setTimeout(() => {
      let currentBoard = boardRef.current;
      let currentPos: [number, number] | null = null;

      // Play out the bot's full turn, including any multi-jump chain, before yielding.
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const moves = currentPos
          ? getContinuationCaptures(currentBoard, currentPos[0], currentPos[1])
          : getAllMoves(currentBoard, "b");
        if (moves.length === 0) break;

        const move = currentPos
          ? moves[0]
          : chooseCheckersAIMove(currentBoard, "b", difficulty);
        if (!move) break;

        currentBoard = applyMove(currentBoard, move);
        appendLedger("b", `${squareNotation(move.from)}${move.captures.length ? "x" : "-"}${squareNotation(move.to)}`);

        if (move.captures.length > 0) {
          const chained = getContinuationCaptures(currentBoard, move.to[0], move.to[1]);
          if (chained.length > 0) {
            currentPos = move.to;
            continue;
          }
        }
        break;
      }

      setBoard(currentBoard);
      setLastMove(null);
      setTurn("r");
    }, 500);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, turn, winner, difficulty]);

  const redCount = countPieces(board, "r");
  const blackCount = countPieces(board, "b");

  const label = winner
    ? `${winner === "r" ? "Red" : "Black"} wins`
    : `${turn === "r" ? "Red" : "Black"} to move`;
  const sublabel = winner ? "No legal moves left" : mustCapture ? "Capture is mandatory" : "";

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <TurnIndicator
          label={label}
          sublabel={sublabel}
          tone={winner ? "success" : mustCapture ? "warning" : "neutral"}
        />
        {mode === "online" && waitingForOpponent && (
          <TurnIndicator label="Waiting for opponent" sublabel={`Room ${roomId}`} tone="warning" />
        )}
      </div>

      <div className="flex gap-6 items-start flex-wrap justify-center w-full max-w-4xl">
        <div className="hidden md:flex flex-col gap-4 pt-2">
          <CapturedTray label={`Red on board · ${redCount}`} items={Array(12 - redCount).fill(RED_GLYPH)} />
          <CapturedTray label={`Black on board · ${blackCount}`} items={Array(12 - blackCount).fill(BLACK_GLYPH)} />
        </div>

        <div
          className={clsx(
            "grid grid-cols-8 rounded-xl overflow-hidden border border-line shadow-glass transition-opacity",
            mode === "online" && (turn !== myColor || waitingForOpponent) && "opacity-60"
          )}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isDark = (r + c) % 2 === 1;
              const isSelected = selected && selected[0] === r && selected[1] === c;
              const isLegalTarget = legalTargetsFromSelected.some(([tr, tc]) => tr === r && tc === c);
              const isForcedSquare = mustCapture && squaresWithForcedCapture.has(`${r},${c}`) && !selected;
              const isLastMove = lastMove && ((lastMove.from[0] === r && lastMove.from[1] === c) || (lastMove.to[0] === r && lastMove.to[1] === c));

              return (
                <div
                  key={`${r}-${c}`}
                  onClick={() => isDark && handleSquareClick(r, c)}
                  className={clsx(
                    "relative w-[11.5vw] h-[11.5vw] max-w-[62px] max-h-[62px] md:w-[62px] md:h-[62px]",
                    "flex items-center justify-center select-none",
                    isDark ? "bg-walnut cursor-pointer" : "bg-parchment",
                    isSelected && "ring-4 ring-brass ring-inset z-10",
                    isLastMove && "after:absolute after:inset-0 after:bg-brass/20",
                    isForcedSquare && "after:absolute after:inset-0 after:bg-ember/20"
                  )}
                >
                  {isLegalTarget && <span className="absolute w-3 h-3 rounded-full bg-jade/60 z-10" />}
                  <AnimatePresence mode="popLayout">
                    {cell && (
                      <motion.span
                        key={`${r}-${c}-${cell.color}-${cell.king}`}
                        layoutId={`checker-${r}-${c}`}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 24 }}
                        className={clsx(
                          "text-[7vw] md:text-4xl z-20 drop-shadow-sm",
                          cell.color === "r" ? "text-ember" : "text-[#1a1a1a]"
                        )}
                      >
                        {cell.color === "r"
                          ? cell.king ? RED_KING_GLYPH : RED_GLYPH
                          : cell.king ? BLACK_KING_GLYPH : BLACK_GLYPH}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        <Ledger entries={ledger} title="Notation" />
      </div>

      {mode !== "online" && (
        <button
          onClick={() => {
            setBoard(initialCheckersBoard());
            setTurn("r");
            setSelected(null);
            setForcedFrom(null);
            setLastMove(null);
            setLedger([]);
          }}
          className="btn-ghost text-sm"
        >
          Reset board
        </button>
      )}
    </div>
  );
}
