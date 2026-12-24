// The captures the pages show, a side for each edition, coloured and marked as the design marks
// them. Which capture is whose is said once, here.
import { ansi, escape, hang, lines } from './ansi';
import { fixed, kotlinOutput, kotlinSnippet, output, rustOutput, rustSnippet, snippet, swiftOutput, swiftSnippet } from './captures';
import * as colour from './code';
import { EDITIONS, type Sides } from './editions';

/** Each side of `sides`, through `change`. */
const each = (sides: Sides, change: (text: string, id: keyof Sides) => string): Sides =>
  Object.fromEntries(EDITIONS.map(({ id }) => [id, change(sides[id], id)])) as Sides;

const code = (sides: Sides) => each(sides, (text, id) => colour[id](text));
const printed = (sides: Sides) => each(sides, (text) => hang(ansi(text)));

/** The lines of each side from the one `first` matches: `count` of them, moved left together. */
const from = (sides: Sides, first: RegExp, count: number) =>
  each(sides, (text, id) => {
    const at = text.split('\n').findIndex((line) => first.test(plain(line)));
    if (at < 0) throw new Error(`no line ${first} in ${id}'s capture`);
    const picked = lines(text, Array.from({ length: count }, (_, i) => at + i)).split('\n');
    const indent = Math.min(...picked.map((line) => line.match(/^ */)![0].length));
    return picked.map((line) => line.slice(indent)).join('\n');
  });
const plain = (text: string) => text.replace(/\x1b\[[0-9;]*m/g, '');

/** Two excerpts, one under the other. */
const joined = (a: Sides, b: Sides) => each(a, (text, id) => `${text}\n${b[id]}`);

/** The part of each side that its text in `parts` names, marked. */
const mark = (sides: Sides, parts: Sides) =>
  each(sides, (html, id) => {
    if (!html.includes(parts[id])) throw new Error(`nothing to mark in ${id}: ${parts[id]}`);
    return html.replace(parts[id], `<span style="background: #f8e1e5">${parts[id]}</span>`);
  });

/** The pin line in a snippet, marked across its whole line. */
const markPin = (html: string) => {
  const pin = /^(.*\.example\(.*)\n/m;
  if (!pin.test(html)) throw new Error('a pinned snippet with no pin to mark');
  return html.replace(pin, '<span style="display: block; background: #f8e1e5; margin: 0 -24px; padding: 0 24px">$1</span>');
};

/** How sure a pass is, its bound marked. */
const markSure = (html: string) => {
  const bound = /under (?:<span[^>]*>)?\d+%(?:<\/span>)?/;
  if (!bound.test(html)) throw new Error('a pass with no bound to mark');
  return html.replace(bound, '<span style="background: #f8e1e5; font-weight: 700">$&</span>');
};

/** The agent format as the design colours it: the verdict, the rules, then the fenced data. */
const markAgent = (text: string) =>
  text
    .split('\n')
    .map((line) => {
      const html = escape(line);
      if (line.includes('proptastic: FAIL')) return `<span class="tb">${html.replace('FAIL', '<span class="tr">FAIL</span>')}</span>`;
      if (/^\s*rules:/.test(line)) return `<span class="tg">${html}</span>`;
      if (/^\s*<</.test(line)) return `<span class="td">${html}</span>`;
      return html;
    })
    .join('\n');

const snippets = (name: string, rust: string, swift: string): Sides => ({
  rust: rustSnippet(rust),
  java: snippet(name),
  kotlin: kotlinSnippet(name),
  swift: swiftSnippet(swift),
});
const outputs = (name: string, rust: string, swift: string): Sides => ({
  rust: rustOutput(rust),
  java: output(name),
  kotlin: kotlinOutput(name),
  swift: swiftOutput(swift),
});

/** What a run found, without the lines after it that say how it ran and where its reports are. */
const result = (sides: Sides) =>
  each(sides, (text, id) => {
    const at = text.search(/^\s+Ran  /m);
    if (at < 0) throw new Error(`no Ran line in ${id}'s passing run`);
    return text.slice(0, at).trimEnd();
  });

/** The split that loses a cent. */
export const bill = {
  code: mark(code(snippets('bill', 'bill', 'bill')), {
    rust: 'total_in_cents / u64::from(people)',
    java: 'totalInCents / people',
    kotlin: 'totalInCents / people',
    swift: 'totalInCents / people',
  }),
  example: code(snippets('bill-example', 'bill-example', 'bill-example')),
  property: code(snippets('bill-property', 'bill-property', 'bill-property')),
  failure: printed(outputs('bill', 'bill/failure', 'bill/failure')),
  pinned: each(code(snippets('bill-pinned', 'bill-pinned', 'bill-pinned')), markPin),
  fixed: mark(code({ rust: fixed('bill.rs'), java: fixed('bill.java'), kotlin: fixed('bill.kt'), swift: fixed('bill.swift') }), {
    rust: 'person &lt; left_over { share + 1 }',
    java: 'person &lt; leftOver ? share + 1',
    kotlin: '(person &lt; leftOver) share + 1',
    swift: 'person &lt; leftOver ? share + 1',
  }),
  passed: each(
    printed(result({ rust: fixed('rust.ansi'), java: fixed('java.ansi'), kotlin: fixed('kotlin.ansi'), swift: fixed('swift.ansi') })),
    (html) => html.replaceAll('class="tg"', 'class="ok"').replace(/1 passed/, '<span class="ok">$&</span>'),
  ),
};

/** The calendar that forgets every 400th year. */
const caught = outputs('leap-every-case', 'calendar/every-case', 'calendar/every-case');
export const calendar = {
  code: code({ rust: rustSnippet('calendar'), java: snippet('calendar'), kotlin: kotlinSnippet('calendar'), swift: swiftSnippet('calendar') }),
  ten: each(printed(outputs('leap-ten', 'calendar-passes/ten-tries', 'calendar-passes/ten-tries')), markSure),
  hundred: each(printed(outputs('leap-hundred', 'calendar-passes/a-hundred-tries', 'calendar-passes/a-hundred-tries')), markSure),
  cases: code(snippets('every-case', 'every-case', 'every-case')),
  plainCases: each(snippets('every-case', 'every-case', 'every-case'), escape),
  caught: printed(caught),
  caughtInShort: printed(joined(from(caught, /does not follow/, 2), from(caught, /shrunk counterexample:/, 1))),
};

/** The sort that drops a repeated number. Swift's snippet is the quickstart's whole suite: the property in it. */
const swiftSort = swiftSnippet('quickstart-property').match(/^ {2}@Test func sortKeepsSize[\s\S]*?^ {2}\}/m)?.[0].replace(/^ {2}/gm, '');
if (!swiftSort) throw new Error("no sortKeepsSize in Swift's quickstart-property");
const sorted = outputs('sort', 'quickstart/coloured', 'quickstart/first');
export const sort = {
  property: each(
    { rust: rustSnippet('quickstart-property'), java: snippet('sort-property'), kotlin: kotlinSnippet('sort-property'), swift: swiftSort },
    escape,
  ),
  failure: printed(sorted),
  inShort: printed(from(sorted, /failed after/, 3)),
  agent: each(outputs('sort-agent', 'quickstart/agent', 'quickstart/agent'), (text) => hang(markAgent(text))),
};

/** Two withdrawals at once. */
const raced = outputs('threads', 'shared-account/withdrawals', 'concurrency/at-once');
export const threads = {
  property: each(snippets('threads', 'threads', 'concurrency-check'), escape),
  failure: printed(raced),
  inShort: printed(from(raced, /no order of the threads/, 3)),
};
