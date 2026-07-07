"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

export default function TurnIndicator({
  label,
  sublabel,
  tone = "neutral",
}: {
  label: string;
  sublabel?: string;
  tone?: "neutral" | "warning" | "success";
}) {
  return (
    <div className="glass-panel px-5 py-2.5 flex items-center gap-3 min-w-[220px] justify-center">
      <span
        className={clsx("w-2 h-2 rounded-full", {
          "bg-brass": tone === "neutral",
          "bg-ember animate-pulse": tone === "warning",
          "bg-jade": tone === "success",
        })}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={label + sublabel}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.15 }}
          className="text-sm text-center leading-tight"
        >
          <div className="font-medium">{label}</div>
          {sublabel && <div className="text-[11px] text-parchment/40 font-mono">{sublabel}</div>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
