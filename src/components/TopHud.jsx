import React from 'react';
import { Lightbulb, Pause, Volume2, VolumeX } from 'lucide-react';

export default function TopHud({
  roomName,
  lightsOn,
  musicEnabled,
  onToggleLights,
  onToggleSound,
  onOpenPause,
}) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-3 py-2.5 safe-top safe-left safe-right sm:px-5 sm:py-3.5">
      {/* Unboxed quiet room label */}
      <div className="truncate pr-3 text-sm font-medium tracking-wide text-[#fdf6e9]/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] sm:text-base">
        {roomName || 'Living Room'}
      </div>

      {/* Compact single-row touch buttons (44x44 minimum hit targets) */}
      <div className="pointer-events-auto flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleLights}
          aria-label={lightsOn ? 'Dim house lights' : 'Turn house lights on'}
          title={lightsOn ? 'Lights on' : 'Lights off'}
          className={`flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-sm transition-colors active:scale-95 ${
            lightsOn
              ? 'border-[#ebc680]/45 bg-[#291d1d]/70 text-[#f2bc66]'
              : 'border-[#9ec4ff]/35 bg-[#151829]/75 text-[#b5d2ff]'
          }`}
        >
          <Lightbulb className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={musicEnabled ? 'Mute sound' : 'Unmute sound'}
          title={musicEnabled ? 'Sound on' : 'Sound muted'}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#ebc680]/30 bg-[#1d1418]/70 text-[#fdf6e9] backdrop-blur-sm transition-colors hover:bg-[#2a1d22]/85 active:scale-95"
        >
          {musicEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5 text-[#c8a99e]" />}
        </button>

        <button
          type="button"
          onClick={onOpenPause}
          aria-label="Open pause and settings menu"
          title="Settings"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#ebc680]/30 bg-[#1d1418]/70 text-[#fdf6e9] backdrop-blur-sm transition-colors hover:bg-[#2a1d22]/85 active:scale-95"
        >
          <Pause className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
