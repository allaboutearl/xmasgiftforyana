import React from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

export default function ZoomControls({
  visible,
  isCloseUp,
  onZoomIn,
  onZoomOut,
}) {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-auto fixed right-3 top-16 z-20 flex flex-col gap-2 safe-right sm:right-5 sm:top-20"
      role="group"
      aria-label="Camera zoom controls"
    >
      <button
        type="button"
        onClick={onZoomIn}
        disabled={isCloseUp}
        aria-label="Zoom in toward characters"
        title="Zoom in"
        className={`flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-sm transition-all duration-150 ${
          isCloseUp
            ? 'cursor-default border-[#ebc680]/20 bg-[#1d1418]/45 text-[#fdf6e9]/35'
            : 'border-[#ebc680]/40 bg-[#1d1418]/75 text-[#f7dca4] hover:border-[#ebc680]/70 hover:bg-[#2a1d22]/90 active:scale-95 shadow-lg shadow-black/35'
        }`}
      >
        <ZoomIn className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onZoomOut}
        disabled={!isCloseUp}
        aria-label="Zoom out to normal gameplay view"
        title="Zoom out"
        className={`flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-sm transition-all duration-150 ${
          !isCloseUp
            ? 'cursor-default border-[#ebc680]/20 bg-[#1d1418]/45 text-[#fdf6e9]/35'
            : 'border-[#ebc680]/40 bg-[#1d1418]/75 text-[#f7dca4] hover:border-[#ebc680]/70 hover:bg-[#2a1d22]/90 active:scale-95 shadow-lg shadow-black/35'
        }`}
      >
        <ZoomOut className="h-5 w-5" />
      </button>
    </div>
  );
}
