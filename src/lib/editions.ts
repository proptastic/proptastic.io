// The editions the samples show, the home edition first, as proptastic's docs list them
// (docs/src/editions.mjs there): a sample has a side for each, and the switch shows one. The choice
// is kept under the docs' own key, Starlight's for its synced tabs, with the edition's label as the
// value, so the control and what it keeps are the same on both sites. A link to the docs carries
// it, `?edition=rust`, as the two sites' storage is apart.
export const EDITIONS = [
  { id: 'java', label: 'Java' },
  { id: 'rust', label: 'Rust' },
] as const;

export type Edition = (typeof EDITIONS)[number]['id'];

/** The home edition's id: its side shows without JavaScript. */
export const HOME: Edition = EDITIONS[0].id;

/** The browser's stored choice: the docs' key. */
export const STORED = 'starlight-synced-tabs__edition';
