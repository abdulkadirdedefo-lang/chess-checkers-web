"use client";

import { motion, AnimatePresence } from "framer-motion";

export default function CapturedTray({
  label,
  items,
  align = "left",
}: {
  label: string;
  items: string[]; // unicode glyphs or symbols to render
  align?: "left" | "right";
}) {
  return (
    <div className={`flex flex-col gap-1 ${align === "right" ? "items-end" : "items-start"}`}>
      <span className="font-mono text-[10px] tracking-widest text-parchment/35 uppercase">
        {label}
      </span>
      <div className="flex flex-wrap gap-1 min-h-[28px] max-w-[220px]">
        <AnimatePresence>
          {items.map((glyph, i) => (
            <motion.span
              key={`${glyph}-${i}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="text-xl text-parchment/60"
            >
              {glyph}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
