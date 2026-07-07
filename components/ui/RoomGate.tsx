"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { customAlphabet } from "nanoid";
import { Copy, Check } from "lucide-react";

const genCode = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 5);

export default function RoomGate({ game }: { game: "chess" | "checkers" }) {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState("");
  const [created, setCreated] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCreate() {
    const code = genCode();
    setCreated(code);
  }

  function handleCopy() {
    if (!created) return;
    navigator.clipboard.writeText(created);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleEnter(code: string) {
    if (code.trim().length < 4) return;
    router.push(`/${game}/online/${code.trim().toUpperCase()}`);
  }

  return (
    <div className="glass-panel p-8 max-w-md w-full flex flex-col gap-6">
      <div>
        <p className="font-mono text-[11px] tracking-widest text-brass/70 uppercase mb-1">
          Play online
        </p>
        <h2 className="font-display text-xl font-semibold">Open or join a room</h2>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-mono text-xs text-parchment/40">Create a room, share the code</span>
        {!created ? (
          <button onClick={handleCreate} className="btn-brass">
            Create room
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <div className="flex-1 font-mono text-2xl tracking-[0.3em] text-center py-3 rounded-xl bg-white/[0.03] border border-line">
              {created}
            </div>
            <button onClick={handleCopy} className="btn-ghost p-3" aria-label="Copy code">
              {copied ? <Check size={16} className="text-jade" /> : <Copy size={16} />}
            </button>
            <button onClick={() => handleEnter(created)} className="btn-brass whitespace-nowrap">
              Enter
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 text-parchment/25">
        <div className="h-px flex-1 bg-line" />
        <span className="font-mono text-[10px]">or</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-mono text-xs text-parchment/40">Join with a code</span>
        <div className="flex gap-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={6}
            placeholder="ABCDE"
            className="flex-1 font-mono tracking-[0.3em] text-center py-3 rounded-xl bg-white/[0.03] border border-line focus:border-brass/50 outline-none"
          />
          <button onClick={() => handleEnter(joinCode)} className="btn-ghost">
            Join
          </button>
        </div>
      </div>
    </div>
  );
}
