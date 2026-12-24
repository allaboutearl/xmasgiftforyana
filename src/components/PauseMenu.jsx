import React, { useEffect, useState } from 'react';
import { Play, Film, Volume2, VolumeX, Lightbulb, Sparkles, Wind, RotateCcw, X } from 'lucide-react';

export default function PauseMenu({
  open,
  musicEnabled,
  ambienceEnabled,
  sfxEnabled,
  lightsOn,
  musicVolume,
  ambienceVolume,
  sfxVolume,
  onToggleMusic,
  onToggleAmbience,
  onToggleSfx,
  onMusicVolume,
  onAmbienceVolume,
  onSfxVolume,
  onToggleLights,
  onReplayIntro,
  onRestart,
  onResume,
}) {
  const [confirmRestart, setConfirmRestart] = useState(false);

  useEffect(() => {
    if (!open) setConfirmRestart(false);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0810]/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Game menu and settings"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#ebc680]/40 bg-[#1f1519] p-5 shadow-2xl shadow-black/70">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#fdf6e9]">Paused</h2>
          <button
            type="button"
            onClick={onResume}
            aria-label="Close menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#d6c5ae] transition-colors hover:bg-white/5 hover:text-[#fdf6e9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-xs text-[#cbb89e]">
          Our Little Christmas Home · Independent Audio Channels
        </p>

        <div className="mt-5 space-y-3.5">
          {/* Music channel */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#fdf6e9]">Music</span>
              <button
                type="button"
                onClick={onToggleMusic}
                className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#ebc680]/25 bg-[#2c1f24] px-3 text-xs font-medium text-[#fdf6e9] active:scale-95"
              >
                {musicEnabled ? <Volume2 className="h-4 w-4 text-[#f2bc66]" /> : <VolumeX className="h-4 w-4 text-[#c8a99e]" />}
                <span>{musicEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={musicVolume}
              onChange={(e) => onMusicVolume(parseFloat(e.target.value))}
              aria-label="Music volume"
              className="mt-1.5 h-2 w-full cursor-pointer accent-[#d98d4e]"
            />
          </div>

          {/* Ambience channel */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#fdf6e9]">Ambience & Fire</span>
              <button
                type="button"
                onClick={onToggleAmbience}
                className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#ebc680]/25 bg-[#2c1f24] px-3 text-xs font-medium text-[#fdf6e9] active:scale-95"
              >
                <Wind className={`h-4 w-4 ${ambienceEnabled ? 'text-[#f2bc66]' : 'text-[#8e7b70]'}`} />
                <span>{ambienceEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={ambienceVolume}
              onChange={(e) => onAmbienceVolume(parseFloat(e.target.value))}
              aria-label="Ambience volume"
              className="mt-1.5 h-2 w-full cursor-pointer accent-[#d98d4e]"
            />
          </div>

          {/* Sound effects channel */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#fdf6e9]">Bells & Effects</span>
              <button
                type="button"
                onClick={onToggleSfx}
                className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#ebc680]/25 bg-[#2c1f24] px-3 text-xs font-medium text-[#fdf6e9] active:scale-95"
              >
                <Sparkles className={`h-4 w-4 ${sfxEnabled ? 'text-[#f2bc66]' : 'text-[#8e7b70]'}`} />
                <span>{sfxEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={sfxVolume}
              onChange={(e) => onSfxVolume(parseFloat(e.target.value))}
              aria-label="Sound effects volume"
              className="mt-1.5 h-2 w-full cursor-pointer accent-[#d98d4e]"
            />
          </div>

          {/* House lights quick toggle */}
          <button
            type="button"
            onClick={onToggleLights}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#ebc680]/25 bg-[#281c21] px-4 text-sm font-medium text-[#fdf6e9] transition-colors hover:bg-[#33242a] active:scale-[0.99]"
          >
            <span className="flex items-center gap-2.5">
              <Lightbulb className={`h-4 w-4 ${lightsOn ? 'text-[#f2bc66]' : 'text-[#9ec4ff]'}`} />
              House Lights
            </span>
            <span className="text-xs text-[#cbb89e]">{lightsOn ? 'Warm On' : 'Candlelight'}</span>
          </button>
        </div>

        {confirmRestart ? (
          <div className="mt-5 rounded-xl border border-[#e08b8f]/45 bg-[#2d161b] p-4 text-center">
            <p className="text-sm font-medium text-[#fdf6e9]">
              Restart the entire Christmas world from the beginning?
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#d9c1b0]">
              This resets the intro, character positions, Santa surprise event, and saved letter state.
            </p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#ebc680]/30 bg-transparent text-xs font-medium text-[#e4d3bc] transition-colors hover:bg-white/5 active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmRestart(false);
                  onRestart?.();
                }}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#a82f36] text-xs font-semibold text-[#fff9ef] transition-colors hover:bg-[#be3941] active:scale-[0.98]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Yes, Restart
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#b33b3f] text-sm font-semibold text-[#fff9ef] transition-colors hover:bg-[#c5474b] active:scale-[0.98]"
            >
              <Play className="h-4 w-4" />
              Resume
            </button>
            <button
              type="button"
              onClick={onReplayIntro}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#ebc680]/30 bg-transparent text-sm font-medium text-[#e4d3bc] transition-colors hover:bg-white/5 active:scale-[0.98]"
            >
              <Film className="h-4 w-4" />
              Replay Intro
            </button>
            <button
              type="button"
              onClick={() => setConfirmRestart(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#e08b8f]/35 bg-[#29171b]/70 text-sm font-medium text-[#f0c7c9] transition-colors hover:bg-[#3a1d23] active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" />
              Restart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
