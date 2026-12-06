// Rust as the design colours Java (java.ts): keywords and attributes in `jk`, comments in `jc`,
// strings and characters in `js`. Only the colour is added; the code is the snippet as
// proptastic-rs's docs crate holds it.
import { escape } from './ansi';

const KEYWORDS = new Set(
  'as break const continue crate else enum false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type use where while'.split(' '),
);

// A lifetime, 'a, is left alone: a character is one character, or an escape, between quotes.
const TOKEN = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\\n]|\\.)')|(#!?\[[^\]\n]*\])|([A-Za-z_][A-Za-z0-9_]*)/g;

/** `code` as HTML, coloured. */
export function rust(code: string): string {
  let html = '';
  let at = 0;
  for (const found of code.matchAll(TOKEN)) {
    html += escape(code.slice(at, found.index));
    at = (found.index ?? 0) + found[0].length;
    const [text, comment, string, attribute, word] = found;
    if (comment) html += `<span class="jc">${escape(text)}</span>`;
    else if (string) html += `<span class="js">${escape(text)}</span>`;
    else if (attribute || (word && KEYWORDS.has(word))) html += `<span class="jk">${escape(text)}</span>`;
    else html += escape(text);
  }
  return html + escape(code.slice(at));
}
