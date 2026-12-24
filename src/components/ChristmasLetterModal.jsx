import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Snowflake, X } from 'lucide-react';
import KlausSignature from './KlausSignature.jsx';
import { christmasAudio } from '../audio/ChristmasAudio.js';

// EXACT personal Christmas letter message — lowercase, exact wording, punctuation & spacing preserved verbatim.
const LETTER_PARAGRAPHS = [
  'merry christmas, my darling',
  'i made this little christmas world for you because i wanted to give you something different. something you could explore, something that would make you smile, and something that would remind you how special you are to me',
  'every little detail was made with you in mind. thank you for being part of my life and for giving me so many moments worth remembering. i may not always have the perfect words to express how much you mean to me, but i hope the little things i do for you can show it in their own way',
  'i hope this christmas brings you happiness, comfort, and beautiful memories. you deserve so many good things, not just today but every day ',
  'and whenever you visit this little house, i hope it reminds you that someone put so much thought into making something special just for you',
  'merry christmas, my favorite person',
];

const TOTAL_CHARS = LETTER_PARAGRAPHS.reduce((sum, p) => sum + p.length, 0);

function CornerSnowflake({ className = '' }) {
  return (
    <Snowflake
      aria-hidden="true"
      className={`pointer-events-none h-4 w-4 text-[#a97d3f]/55 ${className}`}
      strokeWidth={1.6}
    />
  );
}

export default function ChristmasLetterModal({
  open,
  reopened = false,
  onContinue,
  onClose,
}) {
  // Phases: 'writing' -> 'closing_pause' -> 'with_love' -> 'signing' -> 'complete'
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState('writing');
  const timersRef = useRef([]);
  const scrollRef = useRef(null);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const queue = useCallback((ms, fn) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const startSignatureSequence = useCallback(() => {
    setPhase('signing');
    // Soft fountain pen-writing sounds timed to the SVG stroke animation
    [0, 340, 780, 1220, 1680, 2180].forEach((ms, idx) => {
      queue(ms, () => christmasAudio.playPenStroke(idx === 5 ? 360 : 210));
    });
    queue(2920, () => {
      setPhase('complete');
      christmasAudio.playChime(783.99, 0.16);
      queue(240, () => christmasAudio.playChristmasBells(true));
    });
  }, [queue]);

  // Reset & start reveal sequence whenever modal opens
  useEffect(() => {
    clearAllTimers();
    if (!open) return;

    if (reopened) {
      setCharCount(TOTAL_CHARS);
      setPhase('complete');
      return;
    }

    setCharCount(0);
    setPhase('writing');
    return () => clearAllTimers();
  }, [open, reopened, clearAllTimers]);

  // Gradual typewriter writing cadence
  useEffect(() => {
    if (!open || reopened || phase !== 'writing') return;

    if (charCount >= TOTAL_CHARS) {
      setPhase('closing_pause');
      queue(620, () => {
        setPhase('with_love');
        queue(650, () => {
          startSignatureSequence();
        });
      });
      return;
    }

    // Subtle paragraph/punctuation rhythm for natural writing feel
    let remaining = charCount;
    let currentChar = ' ';
    let atParagraphEnd = false;
    for (const p of LETTER_PARAGRAPHS) {
      if (remaining < p.length) {
        currentChar = p[remaining];
        atParagraphEnd = remaining === p.length - 1;
        break;
      }
      remaining -= p.length;
    }

    let delay = 22;
    if (atParagraphEnd) delay = 220;
    else if (currentChar === '.' || currentChar === ',') delay = 95;

    const id = window.setTimeout(() => {
      setCharCount((c) => c + 1);
    }, delay);
    return () => clearTimeout(id);
  }, [open, reopened, phase, charCount, queue, startSignatureSequence]);

  // Auto-scroll smoothly as new lines appear on shorter mobile viewports
  useEffect(() => {
    if (!open || reopened) return;
    if (scrollRef.current && (phase === 'writing' || phase === 'with_love' || phase === 'signing' || phase === 'complete')) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, reopened, charCount, phase]);

  // Clean up timers on unmount
  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  if (!open) return null;

  // Slice visible text across paragraphs preserving exact spacing & punctuation
  let budget = charCount;
  const renderedParagraphs = LETTER_PARAGRAPHS.map((text, idx) => {
    const slice = budget >= text.length ? text : budget > 0 ? text.slice(0, budget) : '';
    budget -= text.length;
    return { idx, text: slice, started: slice.length > 0 };
  });

  const showWithLove = phase === 'with_love' || phase === 'signing' || phase === 'complete';
  const sigAnimating = phase === 'signing';
  const sigDone = phase === 'complete';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090612]/80 px-3 py-4 backdrop-blur-md safe-top safe-bottom sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-label="Personal Christmas letter from Klaus"
    >
      {/* Subtle warm candle glow radiating behind the parchment */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(242, 188, 102, 0.20) 0%, rgba(185, 68, 72, 0.08) 38%, rgba(9, 6, 18, 0) 72%)',
        }}
      />

      <div
        className="animate-letter-in parchment-paper relative flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#b88b4a]/65 text-[#38231a]"
        style={{ touchAction: 'manipulation' }}
      >
        {/* Inner thin decorative crimson & antique gold frame */}
        <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#8e2934]/35" />
        <div className="pointer-events-none absolute inset-3.5 rounded-lg border border-[#c59b52]/40" />

        {/* Corner delicate snowflakes */}
        <CornerSnowflake className="absolute left-5 top-5" />
        <CornerSnowflake className="absolute right-5 top-5" />
        <CornerSnowflake className="absolute bottom-5 left-5" />
        <CornerSnowflake className="absolute bottom-5 right-5" />

        {/* Close button when reopened after the event */}
        {reopened && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose?.();
            }}
            aria-label="Close letter"
            className="absolute right-6 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#8e2934]/30 bg-[#f6ebd3]/80 text-[#6e1828] transition-colors hover:bg-[#ecdcb9] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Scrollable parchment body — strictly no horizontal scrolling */}
        <div
          ref={scrollRef}
          className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden px-7 pb-6 pt-8 sm:px-11 sm:pb-8 sm:pt-10"
          style={{ touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }}
        >
          {/* Delicate crimson & gold header divider */}
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#8e2934]/45 sm:w-14" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#8e2934]/70" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#8e2934]/45 sm:w-14" />
          </div>

          <div className="font-letter space-y-4 text-[17px] leading-[1.68] text-[#3a241b] sm:text-[19px] sm:leading-[1.72]">
            {renderedParagraphs.map(({ idx, text, started }) => {
              if (!started) return null;
              const isGreeting = idx === 0;
              const isClosing = idx === LETTER_PARAGRAPHS.length - 1;
              return (
                <p
                  key={idx}
                  className={
                    isGreeting
                      ? 'text-[19px] font-semibold text-[#6e1828] sm:text-[22px]'
                      : isClosing
                        ? 'pt-1 text-[18px] font-medium italic text-[#5c1b26] sm:text-[20px]'
                        : 'whitespace-pre-wrap break-words'
                  }
                >
                  {text}
                </p>
              );
            })}

            {/* Brief pause, then "with love," + custom animated Klaus SVG signature */}
            {showWithLove && (
              <div className="pt-3">
                <p className="font-letter text-[18px] italic text-[#4c2b22] sm:text-[20px]">
                  with love,
                </p>
                <div className="mt-0.5 flex items-start justify-start">
                  <KlausSignature
                    animate={sigAnimating}
                    done={sigDone}
                    className="h-14 w-auto sm:h-16"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer button appears cleanly after full message & signature complete */}
        {phase === 'complete' && (
          <div className="relative z-10 flex items-center justify-center border-t border-[#c59b52]/30 bg-[#f2e2c2]/65 px-6 py-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                christmasAudio.playClick();
                if (reopened) onClose?.();
                else onContinue?.();
              }}
              className="inline-flex min-h-[46px] min-w-[168px] items-center justify-center rounded-xl border border-[#7c1f2e]/60 bg-[#7a1e2e] px-7 text-sm font-semibold tracking-wide text-[#fdf6e9] shadow-lg shadow-[#3a1218]/25 transition-colors hover:bg-[#8e2537] active:scale-95"
            >
              {reopened ? 'Close Letter' : 'Continue'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
