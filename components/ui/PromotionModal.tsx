"use client";

import { motion, AnimatePresence } from "framer-motion";

const PIECES: { type: "q" | "r" | "b" | "n"; label: string }[] = [
  { type: "q", label: "Queen" },
  { type: "r", label: "Rook" },
  { type: "b", label: "Bishop" },
  { type: "n", label: "Knight" },
];

const GLYPH: Record<string, string> = { q: "♕", r: "♖", b: "♗", n: "♘" };

export default function PromotionModal({
  color,
  onSelect,
}: {
  color: "w" | "b" | null;
  onSelect: (type: "q" | "r" | "b" | "n") => void;
}) {
  return (
    <AnimatePresence>
      {color && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-panel p-6 flex flex-col items-center gap-4"
          >
            <p className="font-display italic text-parchment/70">Promote to</p>
            <div className="flex gap-3">
              {PIECES.map((p) => (
                <button
                  key={p.type}
                  onClick={() => onSelect(p.type)}
                  className="btn-ghost flex flex-col items-center gap-1 px-4 py-3 hover:border-brass/50"
                >
                  <span className={`text-3xl ${color === "w" ? "text-parchment" : "text-parchment/70"}`}>
                    {GLYPH[p.type]}
                  </span>
                  <span className="text-[10px] font-mono text-parchment/40">{p.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
