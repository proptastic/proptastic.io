#!/bin/sh
# Pins an edition's samples at one commit of its repository: copies docs/<edition>.json, which its
# docs package exports (every `// snippet:` region of code its tests compile and run, and every
# capture of what a property printed, held there to a real run), to
# src/captures/<edition>/<edition>.json, and writes pin.json beside it with the commit, its date
# and the copy's SHA-256, as proptastic's docs pin the same files. The build fails if the copy
# isn't what the pin names, or if a page asks for a name the copy hasn't got (src/lib/captures.ts).
#
# The site shows what a reader gets today, so pin the release's samples: the branch site/<version>
# is the release with only the site's examples changed. main prints what isn't out yet.
#
#   scripts/pin-edition.sh rust|swift [<commit or branch>]   # main when not given
set -eu
cd "$(dirname "$0")/.."
edition=${1:?rust or swift}
ref=${2:-main}
case $edition in
  rust) repo=proptastic/proptastic-rs ;;
  swift) repo=proptastic/proptastic-swift ;;
  *) echo "pin-edition: no edition $edition: rust or swift" >&2; exit 2 ;;
esac
path=docs/$edition.json
out=src/captures/$edition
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
cp "$fetched" "$out/$edition.json"
{
  printf '{\n  "repository": "https://github.com/%s",\n  "path": "%s",\n' "$repo" "$path"
  printf '  "commit": "%s",\n  "date": "%s",\n  "sha256": "%s"\n}\n' \
    "$commit" "$date" "$(sum "$out/$edition.json")"
} > "$out/pin.json"
echo "pin-edition: $path at ${commit%"${commit#???????}"} ($date)"
