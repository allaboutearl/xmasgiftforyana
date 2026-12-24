import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';

const SNOWFLAKES = [
  { left: '6%', size: 4, delay: '0s', dur: '4.6s' },
  { left: '16%', size: 3, delay: '1.2s', dur: '5.2s' },
  { left: '29%', size: 5, delay: '0.5s', dur: '4.8s' },
  { left: '44%', size: 3, delay: '2.1s', dur: '5.4s' },
  { left: '58%', size: 4, delay: '0.8s', dur: '4.9s' },
  { left: '72%', size: 3, delay: '1.8s', dur: '5.1s' },
  { left: '84%', size: 5, delay: '0.3s', dur: '4.5s' },
  { left: '93%', size: 3, delay: '1.5s', dur: '5.3s' },
];

export default function DinnerUnlockBanner({ open, onDismiss }) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!open) {
      setClosing(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setClosing(true);
      window.setTimeout(() => onDismiss?.(), 360);
    }, 8200);
    return () => window.clearTimeout(timer);
  }, [open, onDismiss]);

  if (!open) return null;

  const handleDismiss = () => {
    setClosing(true);
    window.setTimeout(() => onDismiss?.(), 260);
  };

  return (
    <div
      className={`fixed inset-x-0 top-16 z-40 flex justify-center px-3 safe-top sm:top-20 sm:px-6 transition-all duration-300 ${
        closing ? 'pointer-events-none -translate-y-3 opacity-0' : 'opacity-100 animate-letter-in'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#ebc680]/55 bg-[#22151a]/95 px-5 py-4 text-center shadow-[0_18px_48px_rgba(8,4,12,0.72),0_0_28px_rgba(242,188,102,0.22)] backdrop-blur-md">
        {/* Subtle falling snowflakes inside the festive banner */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SNOWFLAKES.map((s, i) => (
            <span
              key={i}
              className="animate-banner-snow absolute -top-2 rounded-full bg-[#fff6e5]/75"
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

        {/* Tiny corner sparkles */}
        <Sparkles
          className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#f2bc66]/80 animate-gentle-pulse"
          aria-hidden="true"
        />
        <Sparkles
          className="pointer-events-none absolute right-9 bottom-3 h-3.5 w-3.5 text-[#f7d894]/75 animate-gentle-pulse"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="absolute right-2.5 top-2.5 rounded-full p-1 text-[#d6c5ae]/75 transition hover:bg-white/10 hover:text-[#fdf6e9]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Subtle decorative gold top garland divider */}
        <div className="relative mx-auto mb-2 flex w-28 items-center justify-center gap-2" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#ebc680]/60" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#c94149]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#f2bc66]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#356347]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#ebc680]/60" />
        </div>

        <h2 className="relative font-display text-base font-semibold tracking-wide text-[#f7d082] sm:text-lg">
          🎄 A Christmas Eve Celebration is Ready!
        </h2>
        <p className="relative mt-1 text-xs leading-relaxed text-[#fdf6e9]/92 sm:text-sm">
          Something special is waiting at the dining table!
        </p>
      </div>
    </div>
  );
}
