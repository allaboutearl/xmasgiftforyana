import React, { useRef, useState } from 'react';

const MAX_RADIUS = 44;

export default function VirtualJoystick({ onMove, visible = true }) {
  const baseRef = useRef(null);
  const pointerIdRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateStick = (clientX, clientY) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / MAX_RADIUS, dy / MAX_RADIUS);
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(true);
    updateStick(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateStick(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-5 left-5 z-30 safe-bottom safe-left touch-none"
      aria-label="Movement joystick"
    >
      <div
        ref={baseRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative flex h-[116px] w-[116px] items-center justify-center rounded-full border transition-colors ${
          active
            ? 'border-[#f2bc66]/70 bg-[#261a1e]/75'
            : 'border-[#ebc680]/30 bg-[#1d1418]/55'
        } backdrop-blur-sm`}
        style={{ touchAction: 'none' }}
      >
        {/* Subtle cardinal arrows */}
        <span className="pointer-events-none absolute top-2.5 text-[9px] text-[#e8d5bc]/45">▲</span>
        <span className="pointer-events-none absolute bottom-2.5 text-[9px] text-[#e8d5bc]/45">▼</span>
        <span className="pointer-events-none absolute left-2.5 text-[9px] text-[#e8d5bc]/45">◀</span>
        <span className="pointer-events-none absolute right-2.5 text-[9px] text-[#e8d5bc]/45">▶</span>

        {/* Tactile thumb knob */}
        <div
          className={`pointer-events-none h-12 w-12 rounded-full border transition-colors ${
            active
              ? 'border-[#ffe29e] bg-[#d98d4e]/90 shadow-lg shadow-[#f2bc66]/25'
              : 'border-[#ebc680]/55 bg-[#fdf6e9]/20'
          }`}
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
            willChange: 'transform',
          }}
        />
      </div>
    </div>
  );
}
