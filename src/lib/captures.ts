// What the pages show, from where it was captured, never typed in by hand (README.md, "Outputs"):
//
// - outputs/<name>.ansi: what a property in captures/ printed on a real run, colour and all;
// - snippets/<name>.java: the region of captures/ marked `// snippet: <name>`, the code that ran;
// - cli/<page>.md: the proptastic command's own docs, whose marked blocks proptastic-rs's tests
//   hold to real runs, as proptastic's docs pin them (cli/pin.json).
//
// A name a page asks for that isn't there fails the build.
import { escape } from './ansi';

const read = (files: Record<string, string>, folder: string) =>
  Object.fromEntries(
    Object.entries(files).map(([path, text]) => [path.slice(path.lastIndexOf('/') + 1).replace(/\.[a-z]+$/, ''), text]),
  ) as Record<string, string>;

const OUTPUTS = read(import.meta.glob('../captures/outputs/*.ansi', { query: '?raw', import: 'default', eager: true }), 'outputs');
const SNIPPETS = read(import.meta.glob('../captures/snippets/*.java', { query: '?raw', import: 'default', eager: true }), 'snippets');
const CLI = read(import.meta.glob('../captures/cli/*.md', { query: '?raw', import: 'default', eager: true }), 'cli');

/** The version of proptastic the outputs were captured on. */
export const VERSION = (import.meta.glob('../captures/version.txt', { query: '?raw', import: 'default', eager: true })[
  '../captures/version.txt'
] as string).trim();

/** What the property captured as `name` printed, with its escapes. */
export function output(name: string): string {
  const text = OUTPUTS[name];
  if (text === undefined) throw new Error(`no capture outputs/${name}.ansi: just capture`);
  return text.replace(/\n$/, '');
}

/** The snippet `name`, as it ran. */
export function snippet(name: string): string {
  const text = SNIPPETS[name];
  if (text === undefined) throw new Error(`no snippet snippets/${name}.java: just capture`);
  return text.replace(/\n$/, '');
}

/** A block the proptastic command printed, `page/name`, and the command that printed it. */
export function cli(name: string): { command: string; text: string } {
  const [page, capture] = name.split('/');
  const doc = CLI[page];
  const found = doc?.match(
    new RegExp('(?:^```sh\\n(?<command>[^`]*?)\\n```\\n\\n)?^<!-- output: ' + capture + ' -->\\n```[^\\n]*\\n(?<body>[\\s\\S]*?)\\n```$', 'm'),
  )?.groups;
  if (!found?.body) throw new Error(`no capture ${capture} in cli/${page}.md: just sync-cli`);
  return { command: found.command ?? '', text: found.body };
}

/**
 * The proptastic command's output as the design colours it. Its captures are plain text, so the
 * colour goes on by what each line is: the text is the capture's, character for character.
 */
export function cliHtml(text: string): string {
  const e = escape;
  return text
    .split('\n')
    .map((line) => {
      let m: RegExpMatchArray | null;
      if ((m = line.match(/^ (Failed|Found) (─+)$/))) return ` <span class="tr">${m[1]}</span> <span class="td">${m[2]}</span>`;
      if ((m = line.match(/^(\s+)✗ (\S+)(\s+counterexample )([0-9a-f]+)$/)))
        return `${m[1]}<span class="tr">✗</span> <span class="tb">${e(m[2])}</span>${m[3]}<span class="tc">${m[4]}</span>`;
      if ((m = line.match(/^(\s+)(shrunk counterexample:)( .*)$/))) return `${m[1]}<span class="td">${m[2]}</span><span class="tb">${e(m[3])}</span>`;
      if ((m = line.match(/^(\s+)(pin it:|failed at:|rerun:|saved:)( .*)$/))) return `${m[1]}<span class="td">${m[2]}</span><span class="tc">${e(m[3])}</span>`;
      if ((m = line.match(/^ (Next:)(.*)$/))) return ` <span class="tb">${m[1]}</span>${e(m[2])}`;
      if ((m = line.match(/^ (Properties)(\s+)(✗ \d+ failed)(.*)$/))) return ` <span class="td">${m[1]}</span>${m[2]}<span class="tr">${m[3]}</span>${e(m[4])}`;
      if ((m = line.match(/^(\s+)(Ran|Reports)(\s.*)$/))) return `${m[1]}<span class="td">${m[2]}</span>${e(m[3])}`;
      return e(line);
    })
    .join('\n');
}

// The Kotlin examples: the same as Java's, run by the same capture (captures/src/test/kotlin).
const KOTLIN_OUTPUTS = read(import.meta.glob('../captures/kotlin/outputs/*.ansi', { query: '?raw', import: 'default', eager: true }), 'outputs');
const KOTLIN_SNIPPETS = read(import.meta.glob('../captures/kotlin/snippets/*.kt', { query: '?raw', import: 'default', eager: true }), 'snippets');

/** What the Kotlin property captured as `name` printed, with its escapes. */
export function kotlinOutput(name: string): string {
  const text = KOTLIN_OUTPUTS[name];
  if (text === undefined) throw new Error(`no capture kotlin/outputs/${name}.ansi: just capture`);
  return text.replace(/\n$/, '');
}

/** The Kotlin snippet `name`, as it ran. */
export function kotlinSnippet(name: string): string {
  const text = KOTLIN_SNIPPETS[name];
  if (text === undefined) throw new Error(`no snippet kotlin/snippets/${name}.kt: just capture`);
  return text.replace(/\n$/, '');
}

// The Rust and Swift samples, pinned from each edition's docs package (scripts/pin-edition.sh):
// its snippets are code its tests compile and run, its outputs what those tests printed. Each copy
// must be what its pin names, so a hand edit fails the build.
import rustPin from '../captures/rust/pin.json';
import rustRaw from '../captures/rust/rust.json?raw';
import swiftPin from '../captures/swift/pin.json';
import swiftRaw from '../captures/swift/swift.json?raw';
import { createHash } from 'node:crypto';

type Samples = { snippets: Record<string, string>; outputs: Record<string, string>; coloured?: Record<string, string> };

const pinned = (edition: string, raw: string, pin: { sha256: string }): Samples => {
  const sum = createHash('sha256').update(raw).digest('hex');
  if (sum !== pin.sha256) {
    throw new Error(`src/captures/${edition}/${edition}.json isn't the copy pin.json names (${sum}): just pin-${edition}`);
  }
  return JSON.parse(raw) as Samples;
};
const RUST = pinned('rust', rustRaw, rustPin);
const SWIFT = pinned('swift', swiftRaw, swiftPin);

const found = (text: string | undefined, what: string): string => {
  if (text === undefined) throw new Error(`no ${what}`);
  return text.replace(/\n+$/, '');
};

/** The Rust snippet `name`, as it ran. */
export const rustSnippet = (name: string) => found(RUST.snippets[name], `Rust snippet ${name}: just pin-rust`);

/** What the Rust property captured as `name` printed, with its escapes. */
export const rustOutput = (name: string) => found(RUST.outputs[name], `Rust capture ${name}: just pin-rust`);

/** The Swift snippet `name`, as it ran. */
export const swiftSnippet = (name: string) => found(SWIFT.snippets[name], `Swift snippet ${name}: just pin-swift`);

/** What the Swift property captured as `name` printed, with its escapes where it was captured in colour. */
export const swiftOutput = (name: string) => found(SWIFT.coloured?.[name] ?? SWIFT.outputs[name], `Swift capture ${name}: just pin-swift`);

// The fixed bill, which every edition runs in a project of its own (scripts/capture-fixed.sh):
// its code, bill.<extension>, and what its passing run printed, <edition>.ansi.
const FIXED = import.meta.glob('../captures/fixed/*', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** The file `name` of the fixed bill's captures. */
export const fixed = (name: string) => found(FIXED[`../captures/fixed/${name}`], `capture fixed/${name}: just capture-fixed`);
