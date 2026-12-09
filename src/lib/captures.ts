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

// The Rust edition's samples, pinned from proptastic-rs's docs crate (scripts/pin-rust.sh): its
// snippets are code its tests compile and run, its outputs what those tests printed. The copy must
// be what the pin names, so a hand edit fails the build.
import pin from '../captures/rust/pin.json';
import rustRaw from '../captures/rust/rust.json?raw';
import { createHash } from 'node:crypto';

const RUST = JSON.parse(rustRaw) as { snippets: Record<string, string>; outputs: Record<string, string> };
const rustSum = createHash('sha256').update(rustRaw).digest('hex');
if (rustSum !== pin.sha256) {
  throw new Error(`src/captures/rust/rust.json isn't the copy pin.json names (${rustSum}): sh scripts/pin-rust.sh`);
}

/** The Rust snippet `name`, as it ran. */
export function rustSnippet(name: string): string {
  const text = RUST.snippets[name];
  if (text === undefined) throw new Error(`no Rust snippet ${name}: sh scripts/pin-rust.sh`);
  return text.replace(/\n$/, '');
}

/** What the Rust property captured as `name` printed, with its escapes. */
export function rustOutput(name: string): string {
  const text = RUST.outputs[name];
  if (text === undefined) throw new Error(`no Rust capture ${name}: sh scripts/pin-rust.sh`);
  return text.replace(/\n$/, '');
}
