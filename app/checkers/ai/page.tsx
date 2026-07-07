"use client";

import { useState } from "react";
import Navbar from "@/components/ui/Navbar";
import CheckersBoard from "@/components/board/CheckersBoard";
import type { Difficulty } from "@/lib/checkersAI";
import clsx from "clsx";

const LEVELS: { key: Difficulty; label: string }[] = [
  { key: "easy", label: "Easy" },
  { key: "medium", label: "Medium" },
  { key: "hard", label: "Hard" },
];

export default function CheckersAIPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");

  return (
    <main className="min-h-screen pb-16">
      <Navbar title="Checkers" subtitle="You play Red · vs Bot" />
      <div className="flex justify-center mb-6">
        <div className="glass-panel flex gap-1 p-1">
          {LEVELS.map((l) => (
            <button
              key={l.key}
              onClick={() => setDifficulty(l.key)}
              className={clsx(
                "px-4 py-1.5 rounded-lg text-sm transition",
                difficulty === l.key ? "bg-jade text-white font-medium" : "text-parchment/50 hover:text-parchment"
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-center px-4">
        <CheckersBoard mode="ai" difficulty={difficulty} key={difficulty} />
      </div>
    </main>
  );
}
