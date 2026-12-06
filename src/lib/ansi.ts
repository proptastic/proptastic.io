// What a property printed in colour, as the page shows it. proptastic prints a few SGR escapes, and
// each becomes one of the design's terminal classes: bold `tb`, bold red `tr`, cyan `tc`, dim `td`.
// The text itself is never touched: take the escapes out and it's the capture, character for
// character.

const ESCAPE = /\u001b\[([0-9;]*)m/g;

const CLASSES: Record<string, string> = {
  '1': 'tb',
  '1;31': 'tr',
  '31': 'tr',
  '32': 'tg',
  '36': 'tc',
  '2': 'td',
};

/** `text` safe inside HTML. */
export function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** `text` with its colour taken out. */
export function plain(text: string): string {
  return text.replace(ESCAPE, '');
}

/** `text`'s escapes as spans, the rest escaped; a colour running over a line ends is carried on. */
export function ansi(text: string): string {
  let current = '';
  return text
    .split('\n')
    .map((line) => {
      let html = current ? `<span class="${current}">` : '';
      let at = 0;
      for (const found of line.matchAll(ESCAPE)) {
        html += escape(line.slice(at, found.index));
        at = (found.index ?? 0) + found[0].length;
        if (current) html += '</span>';
        current = CLASSES[found[1]] ?? '';
        if (current) html += `<span class="${current}">`;
      }
      html += escape(line.slice(at));
      return current ? html + '</span>' : html;
    })
    .join('\n');
}

/**
 * Lines of a terminal block, each made to wrap under itself when the block is narrower than the
 * line: past its label (`rerun: `, `they saw: `) if it has one, else a little past its indent.
 * Only the layout changes: each line's text is as it was printed.
 */
export function hang(html: string): string {
  return html
    .split('\n')
    .map((line) => {
      const text = plain(line.replace(/<[^>]*>/g, '')).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      const label = text.match(/^(\s*)([a-z][a-z' ]*:\s+)?/);
      const indent = (label?.[1].length ?? 0) + (label?.[2] ? label[2].length : 2);
      // A rule, ──, is cut off at the block's edge rather than wrapped.
      if (/─{8}/.test(text)) return `<span class="l rule">${line}</span>`;
      // A word with a hyphen in it, `--tests`, never breaks at the hyphen.
      const kept = line.replace(/(^|>)([^<]*)/g, (_, open, words: string) => open + words.replace(/\S*-\S*/g, '<span class="nb">$&</span>'));
      return `<span class="l" style="--h: ${indent}">${kept}</span>`;
    })
    .join('');
}

/** The lines of `text` at the given indexes, from 0, joined: a card's excerpt of a capture. */
export function lines(text: string, picks: number[]): string {
  const all = text.replace(/\n$/, '').split('\n');
  return picks.map((i) => all[i] ?? '').join('\n');
}
