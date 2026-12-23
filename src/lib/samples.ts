// The captures more than one page shows, coloured and marked as the design marks them.
import { ansi, hang } from './ansi';
import { output, rustOutput, rustSnippet, snippet } from './captures';
import { java } from './java';
import { rust } from './rust';

/** The part of `html` that `text` names, marked. */
const mark = (html: string, text: string) => {
  if (!html.includes(text)) throw new Error(`nothing to mark: ${text}`);
  return html.replace(text, `<span style="background: #f8e1e5">${text}</span>`);
};

// The pin line in the pinned snippet, marked across its whole line.
const markPin = (html: string) => html.replace(
  /^(.*\.example\(.*)\n/m,
  '<span style="display: block; background: #f8e1e5; margin: 0 -24px; padding: 0 24px">$1</span>',
);

/** How sure a pass is, its bound marked. */
const markSure = (text: string) => {
  const bound = /under (?:<span[^>]*>)?\d+%(?:<\/span>)?/;
  const html = hang(ansi(text));
  if (!bound.test(html)) throw new Error('a pass with no bound to mark');
  return html.replace(bound, '<span style="background: #f8e1e5; font-weight: 700">$&</span>');
};

/** The split that loses a cent. */
export const bill = {
  code: {
    java: mark(java(snippet('bill')), 'totalInCents / people'),
    rust: mark(rust(rustSnippet('bill')), 'total_in_cents / u64::from(people)'),
  },
  property: { java: java(snippet('bill-property')), rust: rust(rustSnippet('bill-property')) },
  failure: { java: hang(ansi(output('bill'))), rust: hang(ansi(rustOutput('bill/failure'))) },
  pinned: { java: markPin(java(snippet('bill-pinned'))), rust: markPin(rust(rustSnippet('bill-pinned'))) },
};

/** The calendar that forgets every 400th year. */
export const calendar = {
  code: { java: java(snippet('calendar')), rust: rust(rustSnippet('calendar')) },
  ten: { java: markSure(output('leap-ten')), rust: markSure(rustOutput('calendar-passes/ten-tries')) },
  hundred: { java: markSure(output('leap-hundred')), rust: markSure(rustOutput('calendar-passes/a-hundred-tries')) },
  cases: { java: java(snippet('every-case')), rust: rust(rustSnippet('every-case')) },
  caught: { java: hang(ansi(output('leap-every-case'))), rust: hang(ansi(rustOutput('calendar/every-case'))) },
};
