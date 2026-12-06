// Where the site points, in one place.

export const SITE = 'https://proptastic.io';
export const DOCS = 'https://docs.proptastic.io';
export const REPOSITORY = 'https://github.com/proptastic/proptastic';
/** The proptastic command's repository, where the Rust edition's library will join it. */
export const REPOSITORY_CLI = 'https://github.com/proptastic/proptastic-rs';
export const MUTASTIC = 'https://mutastic.io';
export const SPECTASTIC = 'https://spectastic.io';

/** The command the hero offers: public/install.sh, proptastic-rs's installer (README.md). */
export const INSTALL = 'curl -fsSL https://proptastic.io/install.sh | sh';

/**
 * Umami, the same self-hosted, cookie-free analytics as mutastic.io and docs.proptastic.io.
 * `website` is proptastic.io's website id there: empty until that website is made in Umami
 * (README.md, "Analytics"), and while it's empty the page loads no script and counts nothing.
 * Counted only on proptastic.io itself, never on a preview, and never from a browser that sends
 * Do Not Track (Site.astro's data-do-not-track).
 */
export const UMAMI = { script: 'https://umami.wazolabs.co/script.js', website: '' };
