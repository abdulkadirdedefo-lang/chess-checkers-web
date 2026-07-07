"use client";

export type LedgerEntry = { turn: number; white: string; black?: string };

export default function Ledger({ entries, title = "Ledger" }: { entries: LedgerEntry[]; title?: string }) {
  return (
    <div className="glass-panel w-full max-w-[220px] flex flex-col overflow-hidden">
      <div className="px-3 py-2.5 border-b border-line flex items-center justify-between">
        <span className="font-display italic text-sm text-parchment/70">{title}</span>
        <span className="font-mono text-[10px] text-parchment/30">{entries.length}</span>
      </div>
      <div className="max-h-[420px] overflow-y-auto">
        {entries.length === 0 && (
          <p className="font-mono text-xs text-parchment/25 px-3 py-4 text-center">
            no moves yet
          </p>
        )}
        {entries.map((e) => (
          <div key={e.turn} className="ledger-line">
            <span className="text-parchment/30 w-6">{e.turn}.</span>
            <span className="flex-1">{e.white}</span>
            <span className="flex-1 text-right">{e.black ?? ""}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
