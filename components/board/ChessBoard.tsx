"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Chess, type Square, type Move } from "chess.js";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import {
  legalMovesFrom,
  statusLabel,
  pieceGlyph,
  buildLedger,
  capturedGlyphs,
} from "@/lib/chessEngine";
import { chooseAIMove, type Difficulty } from "@/lib/chessAI";
import { getSocket } from "@/lib/socket";
import TurnIndicator from "@/components/ui/TurnIndicator";
import CapturedTray from "@/components/ui/CapturedTray";
import Ledger from "@/components/ui/Ledger";
import PromotionModal from "@/components/ui/PromotionModal";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

type Mode = "local" | "ai" | "online";

export default function ChessBoard({
  mode,
  roomId,
  difficulty = "medium",
}: {
  mode: Mode;
  roomId?: string;
  difficulty?: Difficulty;
}) {
  const [game, setGame] = useState(() => new Chess());
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [, forceRender] = useState(0);
  const [myColor, setMyColor] = useState<"w" | "b">("w"); // relevant for online mode
  const [waitingForOpponent, setWaitingForOpponent] = useState(mode === "online");
  const gameRef = useRef(game);
  gameRef.current = game;

  const bump = useCallback(() => forceRender((n) => n + 1), []);

  // ---- Online mode: connect, join room, sync state ----
  useEffect(() => {
    if (mode !== "online" || !roomId) return;
    const socket = getSocket();
    socket.emit("room:join", { roomId, game: "chess" });

    socket.on("room:state", (payload: any) => {
      if (payload.color) setMyColor(payload.color);
      if (payload.fen) {
        gameRef.current = new Chess(payload.fen);
        setGame(gameRef.current);
      }
      setWaitingForOpponent(payload.players < 2);
    });

    socket.on("move:applied", (payload: any) => {
      gameRef.current = new Chess(payload.state.fen);
      setGame(gameRef.current);
      setLastMove(payload.move ? { from: payload.move.from, to: payload.move.to } : null);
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

  // ---- AI mode: bot replies after the human moves ----
  useEffect(() => {
    if (mode !== "ai") return;
    if (game.isGameOver()) return;
    if (game.turn() !== "b") return; // human is always White vs the bot

    const timer = setTimeout(() => {
      const aiMove = chooseAIMove(gameRef.current, difficulty);
      if (aiMove) {
        gameRef.current.move(aiMove);
        setLastMove({ from: aiMove.from, to: aiMove.to });
        bump();
      }
    }, 450);

   return () => clearTimeout(timer);
  }, [mode, difficulty, game.fen(), bump]);

  const board = game.board();
  const legalTargets = useMemo(
    () => (selected ? legalMovesFrom(game, selected).map((m) => m.to) : []),
    [selected, game]
  );
  const status = statusLabel(game);
  const captured = capturedGlyphs(game);
  const ledger = buildLedger(game);

  const isMyTurnOnline = mode !== "online" || game.turn() === myColor;
  const boardFlipped = mode === "online" && myColor === "b";

  function commitMove(from: Square, to: Square, promotion?: "q" | "r" | "b" | "n") {
    const move = game.move({ from, to, promotion });
    if (!move) return;
    setLastMove({ from, to });
    setSelected(null);

    if (mode === "online" && roomId) {
      getSocket().emit("move:make", { roomId, move: { from, to, promotion } });
    }
    bump();
  }

  function handleSquareClick(square: Square) {
    if (mode === "online" && (!isMyTurnOnline || waitingForOpponent)) return;
    if (pendingPromotion) return;

    const piece = game.get(square);

    if (selected) {
      const candidate = game.moves({ square: selected, verbose: true }).find((m: Move) => m.to === square);
      if (candidate) {
        const isPromotion = candidate.flags.includes("p");
        if (isPromotion) {
          setPendingPromotion({ from: selected, to: square });
        } else {
          commitMove(selected, square);
        }
        return;
      }
      setSelected(piece && piece.color === game.turn() ? square : null);
      return;
    }

    if (piece && piece.color === game.turn()) setSelected(square);
  }

  function handlePromotionChoice(type: "q" | "r" | "b" | "n") {
    if (!pendingPromotion) return;
    commitMove(pendingPromotion.from, pendingPromotion.to, type);
    setPendingPromotion(null);
  }

  const displayRows = boardFlipped ? [...board].reverse() : board;

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <TurnIndicator label={status.label} sublabel={status.sublabel} tone={status.tone} />
        {mode === "online" && waitingForOpponent && (
          <TurnIndicator label="Waiting for opponent" sublabel={`Room ${roomId}`} tone="warning" />
        )}
      </div>

      <div className="flex gap-6 items-start flex-wrap justify-center w-full max-w-4xl">
        <div className="hidden md:flex flex-col gap-4 pt-2">
          <CapturedTray label="White captured" items={captured.white} />
          <CapturedTray label="Black captured" items={captured.black} />
        </div>

        <div className="relative">
          <div
            className={clsx(
              "grid grid-cols-8 rounded-xl overflow-hidden border border-line shadow-glass transition-opacity",
              mode === "online" && (!isMyTurnOnline || waitingForOpponent) && "opacity-60"
            )}
          >
            {displayRows.map((row, rIdx) => {
              const displayRow = boardFlipped ? [...row].reverse() : row;
              const r = boardFlipped ? 7 - rIdx : rIdx;
              return displayRow.map((cell, cIdx) => {
                const c = boardFlipped ? 7 - cIdx : cIdx;
                const square = `${FILES[c]}${8 - r}` as Square;
                const isDark = (r + c) % 2 === 1;
                const isSelected = selected === square;
                const isLegal = legalTargets.includes(square);
                const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);
                const isCapture = isLegal && !!cell;

                return (
                  <div
                    key={square}
                    onClick={() => handleSquareClick(square)}
                    className={clsx(
                      "relative w-[11.5vw] h-[11.5vw] max-w-[62px] max-h-[62px] md:w-[62px] md:h-[62px]",
                      "flex items-center justify-center cursor-pointer select-none",
                      isDark ? "bg-walnut" : "bg-parchment",
                      isSelected && "ring-4 ring-brass ring-inset z-10",
                      isLastMove && "after:absolute after:inset-0 after:bg-brass/20"
                    )}
                  >
                    {isLegal && !isCapture && (
                      <span className="absolute w-3 h-3 rounded-full bg-jade/60 z-10" />
                    )}
                    {isCapture && (
                      <span className="absolute inset-1 rounded-md ring-2 ring-ember/70 z-10" />
                    )}
                    <AnimatePresence mode="popLayout">
                      {cell && (
                        <motion.span
                          key={`${square}-${cell.type}-${cell.color}`}
                          layoutId={`chess-${square}`}
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 320, damping: 24 }}
                          className={clsx(
                            "text-[7.5vw] md:text-4xl z-20 drop-shadow-sm",
                            cell.color === "w" ? "text-[#f4f1e8]" : "text-[#161616]"
                          )}
                        >
                          {pieceGlyph(cell.color, cell.type)}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                );
              });
            })}
          </div>

          <PromotionModal color={pendingPromotion ? game.turn() : null} onSelect={handlePromotionChoice} />
        </div>

        <div className="flex flex-col gap-4">
          <Ledger entries={ledger} title="Notation" />
          <div className="flex md:hidden gap-4">
            <CapturedTray label="White" items={captured.white} />
            <CapturedTray label="Black" items={captured.black} />
          </div>
        </div>
      </div>

      {mode !== "online" && (
        <button
          onClick={() => {
            gameRef.current = new Chess();
            setGame(gameRef.current);
            setSelected(null);
            setLastMove(null);
          }}
          className="btn-ghost text-sm"
        >
          Reset board
        </button>
      )}
    </div>
  );
}
