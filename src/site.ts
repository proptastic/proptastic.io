// Where the site points, in one place.

export const SITE = 'https://proptastic.io';
export const DOCS = 'https://docs.proptastic.io';
export const REPOSITORY = 'https://github.com/proptastic/proptastic';
/** The Rust edition's repository: its library, on crates.io, and the proptastic command. */
export const REPOSITORY_CLI = 'https://github.com/proptastic/proptastic-rs';
/** The Swift edition, a SwiftPM package: its tag is its version. */
export const REPOSITORY_SWIFT = 'https://github.com/proptastic/proptastic-swift';
/** The Swift edition's release, which its own tags number apart from Java's and Rust's. */
export const SWIFT_VERSION = '1.2.0';
export const MUTASTIC = 'https://mutastic.io';
export const SPECTASTIC = 'https://spectastic.io';
/** Who holds the copyright, with the people who contributed, as the footer says. */
export const AUTHOR = { name: 'Brian Corbin', site: 'https://briancorbin.xyz' };

/** The command the hero offers: public/install.sh, proptastic-rs's installer (README.md). */
export const INSTALL = 'curl -fsSL https://proptastic.io/install.sh | sh';

/**
 * Umami, the same self-hosted, cookie-free analytics as mutastic.io and docs.proptastic.io.
 * `website` is proptastic.io's website id there. If it is ever emptied
 * (README.md, "Analytics"), the page loads no script and counts nothing.
 * Counted only on proptastic.io itself, never on a preview, and never from a browser that sends
 * Do Not Track (Site.astro's data-do-not-track).
 */
export const UMAMI = { script: 'https://umami.wazolabs.co/script.js', website: '74b6c938-d32f-4bc4-be5f-0422bc7133cf' };
