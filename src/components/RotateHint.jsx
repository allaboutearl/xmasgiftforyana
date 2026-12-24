import React, { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';

export default function RotateHint() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const portraitNarrow = window.innerWidth < 640 && window.innerHeight > window.innerWidth;
      setShow(portraitNarrow);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  if (!show || dismissed) return null;

  return (
    <div className="fixed left-1/2 top-16 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#ebc680]/35 bg-[#1b1318]/85 px-3.5 py-2 text-xs text-[#f3e5cf] shadow-lg backdrop-blur-sm whitespace-nowrap">
      <Smartphone className="h-4 w-4 shrink-0 rotate-90 text-[#f2bc66]" />
      <span>Rotate sideways for the widest view</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss rotate suggestion"
        className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-lg text-[#cbb89e] hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
