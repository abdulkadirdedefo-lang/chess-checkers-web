"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Users, Bot, Globe2 } from "lucide-react";

const rooms = [
  {
    name: "Chess",
    slug: "chess",
    plaque: "No. I",
    tagline: "Sixty-four squares. Every move written down.",
    glyph: "♞",
    ring: "hover:shadow-brassGlow",
    accent: "text-brass",
  },
  {
    name: "Checkers",
    slug: "checkers",
    plaque: "No. II",
    tagline: "The forced jump. The long diagonal. The crowning.",
    glyph: "⛃",
    ring: "hover:shadow-jadeGlow",
    accent: "text-jade",
  },
];

const modes = (slug: string) => [
  { label: "Local", href: `/${slug}/local`, icon: Users },
  { label: "Vs Bot", href: `/${slug}/ai`, icon: Bot },
  { label: "Online", href: `/${slug}/online`, icon: Globe2 },
];

export default function Landing() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-14"
      >
        <p className="font-mono text-xs tracking-[0.3em] text-brass/70 uppercase mb-3">
          Est. at your own table
        </p>
        <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">
          GLOBAL CHESS
        </h1>
        <p className="font-display italic text-parchment/50 mt-3 text-lg">
          Two rooms. Choose a board.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        {rooms.map((room, i) => (
          <motion.div
            key={room.slug}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15, duration: 0.5 }}
            className={`glass-panel relative p-8 transition-shadow duration-300 ${room.ring}`}
          >
            <div className="absolute top-6 right-7 font-mono text-[11px] tracking-widest text-parchment/30">
              {room.plaque}
            </div>

            <span className={`text-6xl block mb-4 ${room.accent}`}>{room.glyph}</span>
            <h2 className="font-display text-2xl font-semibold mb-1">{room.name}</h2>
            <p className="text-parchment/50 text-sm mb-6 max-w-[26ch]">{room.tagline}</p>

            <div className="flex flex-col gap-2">
              {modes(room.slug).map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="btn-ghost flex items-center gap-2 text-sm"
                >
                  <Icon size={15} className={room.accent} />
                  {label}
                </Link>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <p className="font-mono text-[11px] text-parchment/25 mt-14 tracking-wide">
        pass-and-play · offline bot · realtime with a room code
      </p>
    </main>
  );
}
