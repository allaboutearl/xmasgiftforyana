// Personal Christmas letter paragraphs and handwritten SVG signature data
// Extracted verbatim from original project components.
(function () {
  window.XmasApp = window.XmasApp || {};
  window.XmasApp.LETTER_PARAGRAPHS = [
  'merry christmas, my darling',
  'i made this little christmas world for you because i wanted to give you something different. something you could explore, something that would make you smile, and something that would remind you how special you are to me.',
  "i really like having you in my life. i like hearing about your day, talking about random things with you, laughing at silly stuff, and even just spending time with you without doing anything special. it's the little things with you that make me happy and i don't think i'll ever get tired of telling you how much you mean to me. even if i say it every day, i still feel like there are so many things i want you to know. i know there are times when i can be hard to understand. there are times when i don't say the right words or show my love in the best way. i'm still learning how to be better, and i hope you can be patient with me as i learn. i'll do my best to listen to you, understand you, and make sure you never feel like your feelings don't matter to me.",
  "whenever you visit this little house, i hope it reminds you that someone put so much thought into making something special just for you. i love you, darling. not just for what we have right now, but for all the little things we have yet to share. i'm glad i get to do life with you, one day at a time",
  'merry christmas, my favorite person.',
];
  window.XmasApp.SIGNATURE_STROKES = [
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
})();
