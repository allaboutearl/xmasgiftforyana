import React from 'react';
import { Sparkles } from 'lucide-react';

const ENDING_SNOW = [
  { left: '8%', size: 4, delay: '0s', dur: '6.2s' },
  { left: '19%', size: 3, delay: '1.6s', dur: '6.8s' },
  { left: '31%', size: 5, delay: '0.8s', dur: '5.9s' },
  { left: '47%', size: 3, delay: '2.4s', dur: '6.5s' },
  { left: '62%', size: 4, delay: '1.1s', dur: '6.1s' },
  { left: '76%', size: 5, delay: '0.4s', dur: '6.9s' },
  { left: '89%', size: 3, delay: '2.0s', dur: '6.3s' },
];

export default function DinnerEndingOverlay({ open, onContinue }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-5 safe-top safe-bottom bg-[#120a12]/48 backdrop-blur-[2px] animate-title-in"
      role="dialog"
      aria-label="Christmas Eve dinner ending message"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {ENDING_SNOW.map((s, i) => (
          <span
            key={i}
            className="animate-banner-snow absolute -top-3 rounded-full bg-[#fff8e8]/75 shadow-[0_0_8px_rgba(255,244,214,0.65)]"
            style={{
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
              animationDuration: s.dur,
            }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-lg rounded-3xl border border-[#ebc680]/55 bg-[#201319]/92 px-7 py-8 text-center shadow-[0_26px_70px_rgba(6,2,10,0.78),0_0_46px_rgba(242,188,102,0.28)] backdrop-blur-md animate-dinner-ending">
        <div className="mx-auto mb-4 flex items-center justify-center gap-3 text-[#f2bc66]" aria-hidden="true">
          <Sparkles className="h-4 w-4 animate-gentle-pulse" />
          <span className="h-px w-14 bg-gradient-to-r from-transparent via-[#ebc680]/70 to-transparent" />
          <span className="text-base">✦</span>
          <span className="h-px w-14 bg-gradient-to-r from-transparent via-[#ebc680]/70 to-transparent" />
          <Sparkles className="h-4 w-4 animate-gentle-pulse" />
        </div>

        <p className="font-display text-2xl font-medium leading-snug tracking-wide text-[#fff4de] sm:text-3xl">
          Christmas is even more special when everyone is together. ♡
        </p>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="cursor-pointer rounded-full border border-[#ebc680]/55 bg-[#8f2d36]/85 px-7 py-2.5 text-sm font-medium tracking-wide text-[#fff6e9] shadow-lg shadow-black/40 transition hover:bg-[#a63641] active:scale-[0.98]"
          >
            Back to the House
          </button>
        </div>
      </div>
    </div>
  );
}
