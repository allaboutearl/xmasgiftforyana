import React from 'react';

// Authentic handwritten custom SVG ink signature for "Klaus".
// Consistent across the entire experience — never uses a generic computer cursive font.
const SIGNATURE_STROKES = [
  // Distinctive capital "K" left stem with gentle top serif and slight slant
  {
    id: 'k-stem',
    d: 'M 22 14 C 24 11, 29 10, 29 14 C 27 29, 23 44, 19 59 C 18 62, 15 62, 13 60',
    len: 72,
    dur: 0.42,
    delay: 0.0,
    width: 3.1,
  },
  // Capital "K" sweeping upper loop curving down into waist
  {
    id: 'k-upper',
    d: 'M 52 13 C 46 21, 35 30, 25 36 C 24 37, 25 38, 28 38',
    len: 46,
    dur: 0.28,
    delay: 0.34,
    width: 2.8,
  },
  // Capital "K" right leg kicking down and connecting toward "l"
  {
    id: 'k-leg',
    d: 'M 27 37 C 35 42, 42 54, 49 57 C 54 59, 60 55, 65 49',
    len: 52,
    dur: 0.32,
    delay: 0.56,
    width: 2.9,
  },
  // Flowing cursive "l" loop soaring tall then curving seamlessly down into "a"
  {
    id: 'l-stroke',
    d: 'M 64 50 C 71 39, 78 24, 79 16 C 80 12, 75 13, 72 20 C 68 31, 66 46, 68 53 C 70 57, 76 56, 82 50',
    len: 108,
    dur: 0.48,
    delay: 0.80,
    width: 2.6,
  },
  // Connected cursive "a" oval + exit tail into "u"
  {
    id: 'a-stroke',
    d: 'M 98 42 C 92 38, 83 41, 81 49 C 80 55, 86 58, 93 53 C 97 50, 99 44, 100 41 C 98 49, 98 56, 103 56 C 107 56, 111 51, 115 44',
    len: 92,
    dur: 0.44,
    delay: 1.18,
    width: 2.55,
  },
  // Connected cursive "u" twin troughs leading into "s"
  {
    id: 'u-stroke',
    d: 'M 115 44 C 113 51, 113 56, 118 56 C 123 56, 128 50, 130 43 C 128 50, 128 56, 133 56 C 138 56, 143 50, 148 41',
    len: 76,
    dur: 0.4,
    delay: 1.54,
    width: 2.55,
  },
  // Graceful cursive "s" with delicate closed curl and soft trailing tail
  {
    id: 's-stroke',
    d: 'M 148 41 C 151 37, 155 37, 154 41 C 153 45, 160 47, 158 53 C 156 58, 147 59, 145 55 C 144 52, 149 52, 155 54 C 164 56, 174 53, 184 48',
    len: 86,
    dur: 0.44,
    delay: 1.88,
    width: 2.5,
  },
  // Signature ink flourish sweeping underneath the name in one confident gesture
  {
    id: 'flourish',
    d: 'M 29 66 C 68 62, 126 60, 186 58 C 194 57.5, 198 56, 194 54',
    len: 174,
    dur: 0.56,
    delay: 2.26,
    width: 2.0,
  },
];

export default function KlausSignature({ animate = false, done = false, className = '' }) {
  return (
    <svg
      viewBox="0 0 212 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Handwritten signature: Klaus"
      className={`overflow-visible select-none ${className}`}
    >
      {SIGNATURE_STROKES.map((s) => {
        const cls = done
          ? 'sig-stroke sig-stroke-done'
          : animate
            ? 'sig-stroke sig-stroke-animate'
            : 'sig-stroke';
        return (
          <path
            key={s.id}
            d={s.d}
            stroke="#6e1828"
            strokeWidth={s.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cls}
            style={{
              '--len': `${s.len}px`,
              '--dur': `${s.dur}s`,
              '--delay': `${s.delay}s`,
            }}
          />
        );
      })}
    </svg>
  );
}
