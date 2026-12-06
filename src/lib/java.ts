// Java as the design colours it: keywords and annotations in `jk`, comments in `jc`, strings and
// characters in `js`. Only the colour is added; the code is the snippet as captures/ holds it.
import { escape } from './ansi';

const KEYWORDS = new Set(
  'abstract boolean byte case char class do double else enum extends final float for if implements import int interface long new private protected public record return short static this throw try var void while true false null'.split(
    ' ',
  ),
);

const TOKEN = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(@[A-Za-z]+)|([A-Za-z_][A-Za-z0-9_]*)/g;

/** `code` as HTML, coloured. */
export function java(code: string): string {
  let html = '';
  let at = 0;
  for (const found of code.matchAll(TOKEN)) {
    html += escape(code.slice(at, found.index));
    at = (found.index ?? 0) + found[0].length;
    const [text, comment, string, annotation, word] = found;
    if (comment) html += `<span class="jc">${escape(text)}</span>`;
    else if (string) html += `<span class="js">${escape(text)}</span>`;
    else if (annotation || (word && KEYWORDS.has(word))) html += `<span class="jk">${escape(text)}</span>`;
    else html += escape(text);
  }
  return html + escape(code.slice(at));
}
