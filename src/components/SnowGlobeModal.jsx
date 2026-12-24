import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';

// Animated magical personalized Snow Globe reveal featuring miniature Klaus & Yana beneath a glowing tree!
export default function SnowGlobeModal({ open, onContinue }) {
  const snowflakes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: 16 + ((i * 37) % 68),
        top: 10 + ((i * 29) % 58),
        size: i % 3 === 0 ? 6 : 4,
        delay: (i * 0.27) % 3,
        duration: 2.6 + (i % 4) * 0.65,
      })),
    []
  );

  const sparkles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: 8 + ((i * 53) % 84),
        top: 10 + ((i * 41) % 76),
        delay: (i * 0.35) % 2.5,
      })),
    []
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090612]/82 px-5 text-center backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Christmas snow globe surprise"
    >
      {/* Floating outer golden ambient sparkles */}
      {sparkles.map((sp) => (
        <span
          key={sp.id}
          className="pointer-events-none absolute h-2 w-2 rounded-full bg-[#ffe699] animate-gentle-pulse"
          style={{
            left: `${sp.left}%`,
            top: `${sp.top}%`,
            opacity: 0.75,
            animationDelay: `${sp.delay}s`,
          }}
        />
      ))}

      <div className="animate-title-in relative flex flex-col items-center">
        {/* Warm golden halo radiating behind the snow globe */}
        <div
          className="pointer-events-none absolute -top-6 h-72 w-72 rounded-full sm:h-80 sm:w-80"
          style={{
            background:
              'radial-gradient(circle, rgba(255,214,122,0.52) 0%, rgba(255,180,90,0.20) 42%, rgba(255,180,90,0) 72%)',
          }}
        />

        {/* Real extracted personalized pixel-art Snow Globe containing Klaus & Yana beneath a tree! */}
        <div className="relative h-64 w-64 sm:h-72 sm:w-72 animate-soft-float">
          <img
            src="./assets/props/snow_globe.png"
            alt="Personalized Christmas snow globe with Klaus and Yana standing beneath a glowing Christmas tree"
            className="pixelated relative z-10 h-full w-full object-contain drop-shadow-[0_14px_30px_rgba(255,210,120,0.35)]"
          />
          {/* Floating animated snow inside the glass sphere */}
          <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-full">
            {snowflakes.map((sf) => (
              <span
                key={sf.id}
                className="absolute rounded-full bg-white/90 animate-globe-snow"
                style={{
                  left: `${sf.left}%`,
                  top: `${sf.top}%`,
                  width: `${sf.size}px`,
                  height: `${sf.size}px`,
                  animationDuration: `${sf.duration}s`,
                  animationDelay: `${sf.delay}s`,
                }}
              />
            ))}
          </div>
          {/* Soft twinkling golden starlight at top of miniature tree */}
          <Sparkles className="pointer-events-none absolute left-1/2 top-[27%] z-30 h-5 w-5 -translate-x-1/2 text-[#fff3b0] animate-gentle-pulse" />
        </div>

        <h2 className="font-display mt-4 text-3xl font-semibold text-[#fdf6e9] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-4xl">
          Merry Christmas, Yana
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#e8d6be]">
          Inside the snow globe, Klaus and you stand together beneath the softly glowing tree.
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#ffe29e]/75 bg-[#b33b3f] px-8 text-sm font-semibold text-[#fff9ef] shadow-xl shadow-black/50 transition-transform hover:bg-[#c5474b] active:scale-95"
        >
          Keep it close
        </button>
      </div>
    </div>
  );
}
