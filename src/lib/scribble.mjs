// Words as pen strokes: one path a stroke, in the order a hand writes them. "(or an agent)", in a
// box 280 by 124, is for the headline (src/components/Scribble.astro) and the card a link preview
// shows (scripts/icons.mjs); "here's how" is for the arrow to how it works (Leads.astro).

// Each letter on a baseline at 0, a small one 28 high.
const LETTERS = {
  '(': { width: 13, strokes: ['M11,-43 C-1,-30 -2,-3 9,11'] },
  ')': { width: 13, strokes: ['M1,-43 C14,-31 14,-3 0,12'] },
  o: { width: 27, strokes: ['M17,-27 C6,-31 0,-20 2,-10 C4,3 21,3 24,-10 C26,-21 20,-29 12,-28'] },
  r: { width: 22, strokes: ['M3,-27 L5,0', 'M5,-14 C8,-23 13,-29 20,-26'] },
  a: { width: 30, strokes: ['M23,-23 C14,-33 1,-22 3,-9 C5,3 19,1 23,-21', 'M24,-27 C23,-14 22,-3 28,-1'] },
  n: { width: 29, strokes: ['M3,-27 L4,0', 'M4,-15 C9,-28 21,-32 22,-18 L25,0'] },
  g: { width: 30, strokes: ['M23,-23 C14,-33 1,-22 3,-9 C5,3 19,1 23,-21', 'M24,-27 C25,-8 27,11 19,18 C12,24 4,20 3,13'] },
  e: { width: 26, strokes: ['M3,-13 C12,-12 22,-16 20,-23 C17,-32 3,-28 3,-12 C3,3 17,3 24,-5'] },
  h: { width: 30, strokes: ['M4,-43 C4,-28 4,-12 5,0', 'M5,-14 C9,-27 21,-31 22,-17 L25,0'] },
  s: { width: 24, strokes: ['M19,-25 C11,-32 2,-25 6,-18 C10,-12 20,-12 18,-4 C15,3 5,2 1,-4'] },
  w: { width: 36, strokes: ['M2,-27 C3,-14 6,0 10,0 C14,0 15,-12 16,-18 C17,-8 20,0 25,-1 C30,-4 31,-16 30,-27'] },
  "'": { width: 9, strokes: ['M6,-44 L4,-34'] },
  t: { width: 21, strokes: ['M10,-41 C9,-25 7,-2 18,-1', 'M1,-27 L20,-29'] },
};

/** `text` written from `x` on a baseline at `y`: each stroke's path, and where its letter starts. */
export function write(text, x, y) {
  const written = [];
  for (const letter of text) {
    if (letter === ' ') {
      x += 13;
      continue;
    }
    written.push(...LETTERS[letter].strokes.map((d) => ({ d, x, y })));
    x += LETTERS[letter].width;
  }
  return written;
}

/** The arrow up to "someone", then "(or an agent)". */
export const strokes = [
  { d: 'M62,50 C64,38 59,28 47,21', x: 0, y: 0 },
  { d: 'M49,35 L46,20 L61,20', x: 0, y: 0 },
  ...write('(or an agent)', 4, 102),
];
