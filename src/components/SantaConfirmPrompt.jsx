import React from 'react';
import { Gift } from 'lucide-react';

export default function SantaConfirmPrompt({ open, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0810]/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Open your Christmas surprise"
    >
      <div className="animate-title-in w-full max-w-sm rounded-2xl border border-[#ebc680]/50 bg-[#1f1519] p-6 text-center shadow-2xl shadow-black/75">
        <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-2xl border border-[#ebc680]/30 bg-[#160f14]">
          <img
            src="./assets/props/special_gift.png"
            alt="Special wrapped Christmas present"
            className="pixelated h-20 w-auto object-contain animate-soft-float"
          />
        </div>
        <h2 className="font-display text-2xl font-semibold text-[#fdf6e9]">
          Open your Christmas surprise?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#d6c5ae]">
          A special wrapped present is waiting gently beneath the tree.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#ffe29e]/65 bg-[#b33b3f] px-4 text-sm font-semibold text-[#fff9ef] shadow-lg shadow-black/40 transition-colors hover:bg-[#c5474b] active:scale-[0.98]"
          >
            <Gift className="h-4 w-4" />
            Start the Christmas surprise
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#ebc680]/25 bg-transparent px-4 text-sm font-medium text-[#e4d3bc] transition-colors hover:bg-white/5 active:scale-[0.98]"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
