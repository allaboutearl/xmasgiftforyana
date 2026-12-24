import React from 'react';
import { Sparkles } from 'lucide-react';

export default function LoadingScreen({ progress = 0 }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#120e18] px-6 text-center">
      <div className="animate-soft-float mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#ebc680]/35 bg-[#23191e]">
        <Sparkles className="h-8 w-8 text-[#f2bc66]" />
      </div>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#fdf6e9] sm:text-4xl">
        Our Little Christmas Home
      </h1>
      <p className="mt-2 text-sm text-[#d6c5ae]">
        Warming the fireplace and lighting the tree...
      </p>
      <div className="mt-7 h-2 w-56 overflow-hidden rounded-full bg-[#2a1e24]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#c24242] via-[#e4964c] to-[#f2bc66] transition-[width] duration-200"
          style={{ width: `${Math.max(6, Math.min(100, progress))}%` }}
        />
      </div>
      <span className="mt-2.5 text-xs tabular-nums text-[#b8a58e]">{progress}%</span>
    </div>
  );
}
