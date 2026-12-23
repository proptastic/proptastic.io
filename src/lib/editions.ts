// The languages the samples show, the home one first: a sample has a side for each, and the switch
// shows one. The choice is kept under the docs' own key, Starlight's for its synced tabs, with the
// label as the value. A link to the docs carries the side shown, `?edition=rust`, as the two
// sites' storage is apart: `docs` is the edition the docs know it by. Kotlin calls the Java
// edition, so its docs are Java's.
export const EDITIONS = [
  { id: 'rust', label: 'Rust', docs: 'rust' },
  { id: 'java', label: 'Java', docs: 'java' },
  { id: 'kotlin', label: 'Kotlin', docs: 'java' },
  { id: 'swift', label: 'Swift', docs: 'swift' },
] as const;

export type Edition = (typeof EDITIONS)[number]['id'];

/** A sample's sides. */
export type Sides = Record<Edition, string>;

/** The home edition's id: its side shows without JavaScript. */
export const HOME: Edition = EDITIONS[0].id;

/** The browser's stored choice: the docs' key. */
export const STORED = 'starlight-synced-tabs__edition';
