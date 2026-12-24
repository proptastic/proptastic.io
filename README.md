# proptastic.io

The website for proptastic. The library and its docs are at
[github.com/proptastic/proptastic](https://github.com/proptastic/proptastic), and the
`proptastic` command at [github.com/proptastic/proptastic-rs](https://github.com/proptastic/proptastic-rs).

## What's here

| Site | What it is | Where it's built |
|---|---|---|
| `proptastic.io` | The home page, how it works, how sure a pass is, the privacy page and the installers | Here: an Astro site, deployed by `.github/workflows/deploy.yml` |
| `docs.proptastic.io` | The documentation | In the proptastic repo (`docs/`), deployed by its `docs.yml` |

## Commands

```sh
just setup        # once in a clone: the commit hook, then npm ci
just dev          # http://localhost:4321
just build        # into dist/
just preview      # dist/ as it will be served
just capture      # run the examples again and keep what they print (Outputs, below)
just sync-cli     # the command's outputs and the installers, from ../proptastic
just pin-rust     # the Rust samples, from proptastic-rs's docs crate at a commit
just icons        # after changing the art in public/pom/
```

`just` lists them all, each one word, as in proptastic and mutastic.io. Install just 1.59.0 or
later with `brew install just`. Each is one line over npm or a script, so `npm run dev` and the
rest work as before. There's no deploy command: a push to `main` deploys.

## How it's built

- `src/pages/index.astro` is the design canvas's home board, with its inline styles kept as
  drawn. `src/site.ts` holds the links and the Umami settings. Every output and every code
  sample on the page comes from `src/captures/` (below), never typed in: a card can't drift
  from what proptastic prints.
- The home page shows one strong example of each idea and links to the page that tells it whole:
  `/how-it-works/` and `/how-sure/`. What pages share is in `src/lib/look.ts` (styles) and
  `src/lib/samples.ts` (captures, coloured and marked).
- `src/lib/ansi.ts` turns captured terminal colour into the design's classes, and hangs a
  long line's continuation under its label, as a terminal would. `src/lib/code.ts` colours the
  samples, each language by its own words.
- The four searches open into one `<dialog>`; without JavaScript each tile is a link to its
  docs page. The hero's dots are the design's own.
- `public/pom/` are the canvas's Pom stickers as WebP, named for Pom's mood. `public/card.png`
  and the icons are made from them by `just icons`.
- `public/install.sh` is what `curl -fsSL https://proptastic.io/install.sh | sh`, the hero's
  command, runs, and `public/install.ps1` its Windows twin. They're the docs site's copies
  (`docs/public/` in proptastic), the same bytes as `docs/src/data/cli/pin.json` names, and
  `public/_headers` serves both as plain text. `just sync-cli` copies them again.

## Outputs

`captures/` is a small Gradle project: the examples the cards show, written as real tests
against `io.proptastic:proptastic` at the version in `captures/build.gradle.kts`, the release the
site offers. `CaptureTest` runs each property with a fixed seed, in colour, at 80 columns, as a
first run would, and writes:

- `src/captures/outputs/*.ansi`, what each one prints;
- `src/captures/snippets/*.java`, the code between `// snippet: name` and `// end snippet` in its
  sources, so the code a card shows is the code that printed its output;
- `src/captures/version.txt`, the version they came from.

Most examples are the docs' own (the leap years and the shared account are copied from
`src/docs/java/`), and their outputs match the docs' captures line for line. A new release,
or a change to an example: bump the version, `just capture`, read the diff, and commit it with
the change. Before a release is on Maven Central, build it into a local repository with
proptastic's `sh scripts/install.sh <dir>` and run `just capture <dir>`.

The `proptastic` command's outputs (`src/captures/cli/`) are the docs' captures of proptastic-rs,
pinned to one of its commits in `pin.json`; `just sync-cli` copies them, and the installers, from a
proptastic checkout. They aren't captured here, so the site and the docs always show the same
run.

Every sample has a side for Rust, Java, Kotlin and Swift, and the switch shows one, Rust's first.
`src/lib/samples.ts` says which capture is whose:

- **Java and Kotlin** are run here, by `just capture`: Kotlin's are the same examples in package
  `kt`, and what they give goes into `src/captures/kotlin/`.
- **Rust and Swift** come from each edition's own docs package, code its tests compile and run and
  what those tests printed, which proptastic's docs pin too. `just pin-rust` and `just pin-swift`
  copy one to `src/captures/<edition>/` and write `pin.json` with the commit and the copy's
  SHA-256. The build fails if a copy isn't what its pin names, or hasn't got a name a page asks for.

Pin the release, not `main`, which prints what isn't out yet: the branch `site/<version>` in each
repository is that release with only the site's examples changed. After a release, pin its tag.

**The fixed bill**, which How it works ends on, runs in small projects of its own in
`captures/fixed/`: `just capture-fixed` puts its code and what its passing run printed in
`src/captures/fixed/`. Each runs through `proptastic run`, so the command on the PATH (or in
`$PROPTASTIC`) must be the release the site offers. A new release: bump the version in Rust's `Cargo.toml` and Swift's `Package.swift` there. Java's and
Kotlin's is the captures' own.

The switch keeps its choice as the docs do, under Starlight's key for its synced tabs. A link to
the docs carries the side shown, `?edition=rust`; Kotlin's are Java's docs.

## Analytics events

Umami (`UMAMI` in `src/site.ts`), self-hosted and cookie-free, counts page views and these events,
on proptastic.io only: never on a preview or locally, and nothing from a browser that sends Do Not
Track. Nothing is stored in the browser. Until `UMAMI.website` is set to the Umami website's id,
the script isn't on the page at all.
`/privacy/` (`src/pages/privacy.astro`, linked from the footer) tells visitors all of this, as the
docs' own `/privacy/` does, so a new event, or a change to what one sends, changes it too.

| Event | Data | Sent when |
|---|---|---|
| `section-time` | `section`, `seconds` (3, 15 or 60) | A section has been in view that long in all, in one page view: at least half of it on screen, or, if it's taller, across the middle of the screen. A hidden tab doesn't count. Once per section and threshold. |
| `scroll-depth` | `percent` (25, 50, 75 or 100) | The bottom of the screen reaches that far down the page. Once each per page view; a jump counts the depths it passed. |

The sections are each page's `<section data-section="…">`: on the home page `hero`, `problem`,
`how`, `searches`, `specs`, `sure`, `command`, `agents`, `family`, `editions` and `cta`;
`how-start`, `how-steps` and `patterns` on `/how-it-works/`; `sure-start`, `sure-steps` and
`sure-limits` on `/how-sure/`; and `privacy` on `/privacy/`. A new section gets its own name; keep the old ones, so counts stay comparable.
Section time and scroll depth come from `src/components/Attention.astro`, mutastic.io's, with
observers only.

## Design

`design/` holds a snapshot of the design canvas
([proptastic.io on claude.ai](https://claude.ai/artifact/d7608b97-e0e7-4500-be04-6fa424c3bfec))
(5 Dec 2026): its index (`canvas.json`) and its one board, `Main.dc.html`. Its images are
referenced by the canvas's asset ids; the ones the site uses are in `public/pom/`.

The look: Bricolage Grotesque and JetBrains Mono, self-hosted; ground `#fbf9f7`, ink `#191413`,
pomegranate `#9e1b34`.

## Copy

The site sells the outcome; how things work goes in the docs. Every claim must hold for the
release the site offers: an output is captured, never typed (Outputs), and what isn't released yet
says so where it appears. Check a claim about frameworks, JDKs or editions against the docs'
[Editions](https://docs.proptastic.io/editions/) page and the contract before changing it.

## Hosting

Cloudflare Pages, project `proptastic-site`, production branch `main`; proptastic.io's DNS is on
Cloudflare. Until the two secrets below are set, each run builds the site and says it didn't
deploy. Once:

1. **The secrets**, on this repository, the same values as proptastic's docs deploy with. From
   Bitwarden, so a value is never typed; `.github/secrets.yml` names the items:
   ```sh
   gh-secrets-bw check --repo proptastic/proptastic.io   # read only: what's wrong, what to set
   gh-secrets-bw sync  --repo proptastic/proptastic.io   # check again, then set both
   ```
   The next run of the workflow makes the project and deploys (`gh workflow run deploy.yml`).
2. **Umami**: add a website for `proptastic.io` in Umami and put its id in `UMAMI.website`.
3. **The domain**: in the Cloudflare dashboard, *Workers & Pages → proptastic-site → Custom
   domains*, add `proptastic.io` and `www.proptastic.io` (each replaces the redirect to the docs
   the domain has now), then redirect `www` to the apex with a redirect rule.

Not before 1.0.0 is on Maven Central and the `proptastic` command has a release: the hero offers
both, and `install.sh` downloads the command's latest release.

## Commit messages

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) and 42/72: a
`type(scope): subject` of at most 42 characters, imperative and lower case, a blank line, then a
body wrapped at 72 that explains why: what was wrong or missing, and what the change does about it.

- **Subject:** no full stop at the end. Imperative means "add", not "adds" or "added".
- **Type:** `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `ci`, `chore` or
  `revert`. A breaking change adds `!` before the colon (`feat(cli)!: …`), or a
  `BREAKING CHANGE:` footer.
- **Scope:** optional and lower case, the part of the site changed: `home`, `privacy`,
  `captures` (the outputs the pages show), `install` (`public/install.sh`), `design` or
  `deploy`. Leave it out when a change spans several.
- **Long lines:** URLs, indented or fenced code, and trailers such as `Co-Authored-By:` (last)
  may run past 72.

One as it would be written:

```text
fix(home): show the threads failure as 1.0 prints it

The Threads card showed the failure format from before 1.0: no "they
saw:" lines and a lock taken and let go on two lines. It now shows the
capture of the same property on proptastic 1.0.0, so a reader who runs
the example sees what the card says.
```

`.githooks/commit-msg` checks each message as you commit, and lets merge, revert, `fixup!` and
`squash!` commits through as git writes them. Turn it on once in each clone:

```sh
git config core.hooksPath .githooks
```

CI runs the same check on each new commit in a push or pull request (`.githooks/check-commits`),
counting from the commit that added the hook. `sh .githooks/test-commit-msg` tests the hook.

A pull request is squash-merged, and GitHub writes its title and " (#<number>)" as the subject on
`main`, where the check counts the whole line. So the title follows the same rules with the
suffix counted: at most 44 characters for #10 to #99, 43 for #100 to #999. CI checks it
(`.githooks/check-title`), again whenever the title is edited, and says the limit for the pull
request's number.

Merge with `.githooks/merge-pr`, not `gh pr merge` by hand. It writes the subject from the title,
takes the body from a file (wrapped at 72) or leaves it empty, checks the whole message with
`commit-msg`, and merges only once every check has passed, on the commit they ran on. It deletes
the branch on GitHub and leaves local branches and worktrees alone. `--admin` merges without
waiting for the checks, for one that can't pass; the message is still checked.

```sh
sh .githooks/merge-pr 12            # subject "<title> (#12)", no body
sh .githooks/merge-pr 12 body.txt   # with a body that says why
```
