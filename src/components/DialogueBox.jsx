import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';

export default function DialogueBox({ lines, onClose, advanceSignal = 0 }) {
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState('');

  const current = lines?.[idx] || null;
  const fullText = current?.text || '';

  useEffect(() => {
    setIdx(0);
  }, [lines]);

  useEffect(() => {
    if (!fullText) return;
    setShown('');
    let i = 0;
    const timer = window.setInterval(() => {
      i += 2;
      if (i >= fullText.length) {
        setShown(fullText);
        clearInterval(timer);
      } else {
        setShown(fullText.slice(0, i));
      }
    }, 22);
    return () => clearInterval(timer);
  }, [fullText, idx]);

  const isTyping = shown.length < fullText.length;

  const handleTap = () => {
    if (!current) return;
    if (isTyping) {
      setShown(fullText);
      return;
    }
    if (idx < lines.length - 1) {
      setIdx(idx + 1);
    } else {
      onClose();
    }
  };

  useEffect(() => {
    if (advanceSignal > 0 && current) {
      handleTap();
    }
  }, [advanceSignal]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-label={`${current.speaker} dialogue`}
      onClick={handleTap}
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-4 safe-bottom sm:px-6 sm:pb-6"
    >
      <div className="flex w-full max-w-2xl cursor-pointer items-end gap-3 rounded-2xl border border-[#ebc680]/45 bg-[#1f1519]/95 p-3.5 shadow-2xl shadow-black/60 backdrop-blur-md sm:gap-4 sm:p-4">
        {current.portrait && (
          <img
            src={current.portrait}
            alt={current.speaker}
            className="pixelated h-20 w-20 shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24"
          />
        )}
        <div className="min-w-0 flex-1 pb-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-base font-semibold text-[#f2bc66] sm:text-lg">
              {current.speaker}
            </span>
            <span className="flex items-center gap-0.5 text-xs text-[#cbb89e]">
              {isTyping ? 'Tap' : idx < lines.length - 1 ? 'Next' : 'Close'}
              {!isTyping && <ChevronRight className="h-3.5 w-3.5" />}
            </span>
          </div>
          <p className="mt-1 min-h-[3.2rem] text-sm leading-relaxed text-[#fdf6e9] sm:text-[15px]">
            {shown}
          </p>
        </div>
      </div>
    </div>
  );
}
