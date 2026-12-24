import React from 'react';
import { Sparkles, Play } from 'lucide-react';

// Initial Christmas starting screen shown before the opening animation begins.
// Waits strictly for the player to press Start before any animation, sound sequence, or movement starts.
export default function StartScreen({ onStart }) {
  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center safe-top safe-bottom safe-left safe-right"
      role="region"
      aria-label="Start Our Little Christmas Home"
    >
      {/* Gentle warm vignette framing the live snowy cottage canvas behind */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(16, 10, 22, 0.34) 0%, rgba(12, 8, 18, 0.68) 65%, rgba(8, 6, 14, 0.84) 100%)',
        }}
      />

      <div className="animate-title-in relative z-10 flex max-w-lg flex-col items-center">
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium tracking-[0.22em] text-[#f2d08c]/90 uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          <Sparkles className="h-3.5 w-3.5 text-[#f2bc66]" />
          <span>Christmas Eve</span>
          <Sparkles className="h-3.5 w-3.5 text-[#f2bc66]" />
        </div>

        <h1 className="font-display text-4xl font-semibold tracking-tight text-[#fdf6e9] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] sm:text-5xl">
          Our Little Christmas Home
        </h1>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#ecdcc5] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-base">
          A quiet snowy evening with Yana, Usagi, Yuno, Reze, Zero Two, and Lucy.
        </p>

        <button
          type="button"
          onClick={onStart}
          className="group mt-9 inline-flex min-h-[54px] min-w-[196px] items-center justify-center gap-2.5 rounded-2xl border border-[#ffe4a6]/80 bg-[#a82f36] px-9 text-base font-semibold tracking-wide text-[#fff9ef] shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_28px_rgba(242,188,102,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#be3941] hover:shadow-[0_18px_40px_rgba(0,0,0,0.6),0_0_34px_rgba(242,188,102,0.42)] active:translate-y-0 active:scale-95"
        >
          <Play className="h-4 w-4 fill-current transition-transform duration-200 group-hover:scale-110" />
          <span>Start</span>
        </button>
      </div>
    </div>
  );
}
