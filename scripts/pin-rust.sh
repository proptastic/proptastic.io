#!/bin/sh
# Pins the Rust samples, in proptastic/proptastic-rs, at one commit: copies docs/rust.json, which
# its docs crate exports (every `// snippet:` region of code its tests compile and run, and every
# capture of what a property printed, held there to a real run), to src/captures/rust/rust.json,
# and writes src/captures/rust/pin.json with the commit, its date and the copy's SHA-256, as
# proptastic's docs pin the same file. The build fails if the copy isn't what the pin names, or if
# a page asks for a name the copy hasn't got (src/lib/captures.ts).
#
# A new pin that drops a snippet or a capture a page shows is refused, so moving the pin never
# breaks the page unseen: take it off the page first.
#
#   scripts/pin-rust.sh [<commit or branch>]   # main when not given
set -eu
cd "$(dirname "$0")/.."
ref=${1:-main}
repo=proptastic/proptastic-rs
path=docs/rust.json
out=src/captures/rust
commit=$(gh api "repos/$repo/commits/$ref" --jq .sha)
date=$(gh api "repos/$repo/commits/$commit" --jq .commit.committer.date)

sum() {
  if command -v sha256sum > /dev/null; then
    sha256sum "$1" | cut -d ' ' -f 1
  else
    shasum -a 256 "$1" | cut -d ' ' -f 1
  fi
}

mkdir -p "$out"
fetched=$(mktemp)
trap 'rm -f "$fetched"' EXIT
gh api -H 'Accept: application/vnd.github.raw' "repos/$repo/contents/$path?ref=$commit" > "$fetched"

# The names the pages ask for that the new copy hasn't got.
lost=$(node -e '
  const fs = require("node:fs");
  const rust = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  const lost = [];
  for (const file of fs.readdirSync("src/pages").filter((f) => f.endsWith(".astro"))) {
    const text = fs.readFileSync(`src/pages/${file}`, "utf8");
    for (const m of text.matchAll(/rustSnippet\(\x27([^\x27]+)\x27\)/g))
      if (!(m[1] in rust.snippets)) lost.push(`${file}: snippet ${m[1]}`);
    for (const m of text.matchAll(/rustOutput\(\x27([^\x27]+)\x27\)/g))
      if (!(m[1] in rust.outputs)) lost.push(`${file}: capture ${m[1]}`);
  }
  console.log(lost.join("\n"));
' "$fetched")
if [ -n "$lost" ]; then
  echo "pin-rust: the new pin drops what a page shows:" >&2
  echo "$lost" >&2
  echo "pin-rust: take each off its page, then pin again" >&2
  exit 1
fi

cp "$fetched" "$out/rust.json"
{
  printf '{\n  "repository": "https://github.com/%s",\n  "path": "%s",\n' "$repo" "$path"
  printf '  "commit": "%s",\n  "date": "%s",\n  "sha256": "%s"\n}\n' \
    "$commit" "$date" "$(sum "$out/rust.json")"
} > "$out/pin.json"
echo "pin-rust: $path at ${commit%"${commit#???????}"} ($date)"
