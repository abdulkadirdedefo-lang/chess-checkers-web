"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function Navbar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="w-full flex items-center justify-between px-6 py-4 max-w-5xl mx-auto">
      <Link
        href="/"
        className="flex items-center gap-2 text-sm text-parchment/50 hover:text-brass transition"
      >
        <ArrowLeft size={16} />
        The Study
      </Link>
      <div className="text-center">
        <h1 className="font-display text-lg font-semibold leading-none">{title}</h1>
        {subtitle && (
          <p className="font-mono text-[10px] tracking-widest text-parchment/40 uppercase mt-1">
            {subtitle}
          </p>
        )}
      </div>
      <div className="w-[76px]" aria-hidden />
    </header>
  );
}
