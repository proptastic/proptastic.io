// The hero's field of dots, every input the code could be given, and which of them each way of
// testing checks: the design's own drawing, run once at build time for the page as served and
// again in the browser as the buttons change it.

export type Mode = 'example' | 'property' | 'proof';

export const COLS = 20;
export const ROWS = 10;
const BAD = '9,4';
const EXAMPLES = new Set(['4,2', '12,6', '16,3']);

export const MODES: { id: Mode; label: string; caption: string }[] = [
  {
    id: 'example',
    label: 'Example tests',
    caption: 'Three inputs somebody thought of. All three hold, and the test is green. The one that breaks the rule was never tried.',
  },
  {
    id: 'property',
    label: 'A property',
    caption:
      'A hundred inputs nobody thought of, leaning to the edges where bugs live. One breaks the rule, and proptastic shrinks it to the smallest that still does.',
  },
  {
    id: 'proof',
    label: 'A proof',
    caption: 'Every input, at the cost of writing a proof. Between a property and a proof sits a model, which proptastic runs beside the code.',
  },
];

/** The 99 inputs a property draws, besides the one that breaks the rule. */
function drawn(): Set<string> {
  let s = 0x5eed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Drawn as a domain draws: the largest value 1 time in 16, a small one often, any value otherwise.
  const choice = (max: number) => {
    const b = Math.floor(rnd() * 16);
    if (b === 0) return max;
    const bound = b % 3 === 0 ? Math.min(3, max) : max;
    return Math.floor(rnd() * (bound + 1));
  };
  const found = new Set<string>();
  while (found.size < 99) {
    const k = choice(COLS - 1) + ',' + choice(ROWS - 1);
    if (k !== BAD) found.add(k);
  }
  return found;
}

const DRAWN = drawn();

/** Each dot's fill and ring, row by row, for `mode`. */
export function dots(mode: Mode): { bg: string; ring: string }[] {
  const all = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const k = x + ',' + y;
      let bg = '#dcd3ce';
      let ring = 'none';
      if (mode === 'proof') bg = '#b23a52';
      if (mode === 'example' && EXAMPLES.has(k)) bg = '#b23a52';
      if (mode === 'property' && DRAWN.has(k)) bg = '#b23a52';
      if (mode !== 'example' && k === BAD) {
        bg = '#191413';
        ring = '0 0 0 2px #f4f0ed, 0 0 0 4px #191413';
      }
      all.push({ bg, ring });
    }
  }
  return all;
}
