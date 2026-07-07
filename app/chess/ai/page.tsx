"use client";

import { useState } from "react";
import Navbar from "@/components/ui/Navbar";
import ChessBoard from "@/components/board/ChessBoard";
import type { Difficulty } from "@/lib/chessAI";
import clsx from "clsx";

const LEVELS: { key: Difficulty; label: string }[] = [
  { key: "easy", label: "Easy" },
  { key: "medium", label: "Medium" },
  { key: "hard", label: "Hard" },
];

export default function ChessAIPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");

  return (
    <main className="min-h-screen pb-16">
      <Navbar title="Chess" subtitle="You play White · vs Bot" />
      <div className="flex justify-center mb-6">
        <div className="glass-panel flex gap-1 p-1">
          {LEVELS.map((l) => (
            <button
              key={l.key}
              onClick={() => setDifficulty(l.key)}
              className={clsx(
                "px-4 py-1.5 rounded-lg text-sm transition",
                difficulty === l.key ? "bg-brass text-obsidian font-medium" : "text-parchment/50 hover:text-parchment"
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-center px-4">
        <ChessBoard mode="ai" difficulty={difficulty} key={difficulty} />
      </div>
    </main>
  );
}
