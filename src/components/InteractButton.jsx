import React from 'react';
import {
  MessageCircle,
  Heart,
  Gift,
  Flame,
  Lightbulb,
  Coffee,
  Moon,
  Sun,
  Snowflake,
  Sparkles,
  BookOpen,
  DoorOpen,
  Trees,
  Armchair,
  Mail,
} from 'lucide-react';

const ICON_MAP = {
  chat: MessageCircle,
  heart: Heart,
  gift: Gift,
  flame: Flame,
  light: Lightbulb,
  coffee: Coffee,
  moon: Moon,
  sun: Sun,
  snow: Snowflake,
  sparkles: Sparkles,
  book: BookOpen,
  door: DoorOpen,
  tree: Trees,
  armchair: Armchair,
  mail: Mail,
};

export default function InteractButton({ target, onInteract, visible = true }) {
  if (!visible) return null;

  const active = !!target;
  const Icon = active ? ICON_MAP[target.icon] || Sparkles : Sparkles;

  return (
    <div className="fixed bottom-6 right-5 z-30 flex flex-col items-center gap-1.5 safe-bottom safe-right">
      {active && (
        <span className="max-w-[130px] truncate text-center text-xs font-medium tracking-wide text-[#fdf6e9] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          {target.label}
        </span>
      )}
      <button
        type="button"
        disabled={!active}
        onClick={(e) => {
          e.stopPropagation();
          onInteract();
        }}
        aria-label={active ? target.label : 'Interact'}
        className={`flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 transition-all duration-150 active:scale-95 ${
          active
            ? 'border-[#ffe29e] bg-[#a8363a]/90 text-[#fff8ee] shadow-lg shadow-[#000]/45'
            : 'border-[#ebc680]/25 bg-[#1d1418]/45 text-[#d6c5ae]/40'
        } backdrop-blur-sm`}
      >
        <Icon className={`h-7 w-7 ${active ? 'scale-105' : ''}`} />
      </button>
    </div>
  );
}
