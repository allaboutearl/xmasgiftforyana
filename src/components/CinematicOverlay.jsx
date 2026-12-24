import React from 'react';
import { Volume2 } from 'lucide-react';

export default function CinematicOverlay({
  caption,
  showTitle,
  soundUnlocked,
  onEnableSound,
  onSkip,
  onEnter,
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      {/* Top sound prompt & skip control */}
      <div className="flex items-center justify-between p-4 safe-top safe-left safe-right">
        <div>
          {!soundUnlocked && (
            <button
              type="button"
              onClick={onEnableSound}
              className="pointer-events-auto flex min-h-[44px] items-center gap-2 rounded-xl border border-[#ffe29e]/55 bg-[#291a1e]/85 px-4 text-xs font-medium text-[#fdf6e9] shadow-lg backdrop-blur-sm transition-colors hover:bg-[#3a2428] active:scale-95"
            >
              <Volume2 className="h-4 w-4 text-[#f2bc66]" />
              <span>Enable Sound</span>
            </button>
          )}
        </div>
        {!showTitle && (
          <button
            type="button"
            onClick={onSkip}
            className="pointer-events-auto min-h-[44px] rounded-xl border border-[#ebc680]/30 bg-[#181116]/65 px-4 text-xs font-medium text-[#fdf6e9] backdrop-blur-sm transition-colors hover:bg-[#291d23]/80 active:scale-95"
          >
            Skip Intro
          </button>
        )}
      </div>

      {/* Centered end title card transitioning smoothly into gameplay */}
      {showTitle ? (
        <div className="pointer-events-auto flex flex-1 flex-col items-center justify-center bg-[#0d0912]/60 px-6 text-center backdrop-blur-[2px]">
          <div className="animate-title-in max-w-lg">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#fdf6e9] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-5xl">
              Our Little Christmas Home
            </h1>
            <p className="mt-3 text-sm text-[#e4d3bc] sm:text-base">
              Yana, Usagi, Yuno, Reze, Zero Two, and Lucy together by the fire.
            </p>
            <button
              type="button"
              onClick={onEnter}
              className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#ffe29e]/70 bg-[#b33b3f] px-8 text-sm font-semibold text-[#fff9ef] shadow-xl shadow-black/45 transition-transform hover:bg-[#c5474b] active:scale-95"
            >
              Enter the House
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-center px-5 pb-8 safe-bottom">
          {caption && (
            <p className="max-w-xl rounded-xl bg-[#140e14]/70 px-5 py-2.5 text-center text-sm leading-relaxed text-[#fdf6e9] backdrop-blur-sm sm:text-base">
              {caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
