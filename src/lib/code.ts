// Code as the design colours it, in each edition's language: keywords and attributes in `jk`,
// comments in `jc`, strings and characters in `js`. Only the colour is added; the code is the
// snippet as it was captured.
import { escape } from './ansi';

const COMMENT = String.raw`\/\*[\s\S]*?\*\/|\/\/[^\n]*`;
const STRING = String.raw`"(?:[^"\\\n]|\\.)*"`;
const WORD = String.raw`[A-Za-z_][A-Za-z0-9_]*`;

/** Colours a language whose strings, attributes and keywords are these. */
function language(strings: string, attributes: string, keywords: string): (code: string) => string {
  const words = new Set(keywords.split(' '));
  const token = new RegExp(`(${COMMENT})|(${strings})|(${attributes})|(${WORD})`, 'g');
  return (code) => {
    let html = '';
    let at = 0;
    for (const found of code.matchAll(token)) {
      html += escape(code.slice(at, found.index));
      at = found.index + found[0].length;
      const [text, comment, string, attribute, word] = found;
      if (comment) html += `<span class="jc">${escape(text)}</span>`;
      else if (string) html += `<span class="js">${escape(text)}</span>`;
      else if (attribute || (word && words.has(word))) html += `<span class="jk">${escape(text)}</span>`;
      else html += escape(text);
    }
    return html + escape(code.slice(at));
  };
}

const QUOTED = String.raw`'(?:[^'\\\n]|\\.)*'`;

export const java = language(
  `${STRING}|${QUOTED}`,
  '@[A-Za-z]+',
  'abstract boolean byte case char class do double else enum extends final float for if implements import int interface long new private protected public record return short static this throw try var void while true false null',
);

export const kotlin = language(
  `${STRING}|${QUOTED}`,
  '@[A-Za-z]+',
  'as break class continue data do else enum false for fun if import in interface internal is null object open override private public return super this throw true try val var when while',
);

// A lifetime, 'a, is left alone: a character is one character, or an escape, between quotes.
export const rust = language(
  String.raw`"(?:[^"\\]|\\.)*"|'(?:[^'\\\n]|\\.)'`,
  String.raw`#!?\[[^\]\n]*\]`,
  'as break const continue crate else enum false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type use where while',
);

export const swift = language(
  STRING,
  '[@#][A-Za-z]+',
  'actor as async await break case catch class continue default defer do else enum extension false for func guard if import in init inout internal is let nil private public return self Self some static struct switch throw throws true try var where while',
);
