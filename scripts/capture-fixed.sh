#!/bin/sh
# Runs the fixed bill in each edition, its pin kept, and writes the code and what the run printed
# to src/captures/fixed/: How it works ends on them. Each runs through the proptastic command, on
# the PATH or in $PROPTASTIC, which must be the release the site offers, as a terminal shows it.
#
# Each project is copied to a folder of its own and run there twice, as the first run also says
# what it registered. The seed is fixed, so a capture changes only when what's printed does.
#
#   scripts/capture-fixed.sh [rust|java|kotlin|swift]   # all four when not given
set -eu
cd "$(dirname "$0")/.."
proptastic=${PROPTASTIC:-proptastic}
seed=0x3a9b3a170143cbac
from=$PWD/captures
to=$PWD/src/captures/fixed
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$to"

# snippet <file> <to>: the region marked `snippet: bill-fixed`, moved left as far as it goes.
snippet() {
  python3 - "$1" > "$2" <<'PY'
import re, sys, textwrap
source = open(sys.argv[1]).read()
region = re.search(r"(?ms)^[ \t]*// snippet: bill-fixed\n(.*?)^[ \t]*// end snippet", source)
print(textwrap.dedent(region[1]).rstrip())
PY
}

# passed <edition>: runs the project in $work/<edition>, and keeps what the second run printed.
passed() {
  (
    cd "$work/$1"
    "$proptastic" run --seed="$seed" > first.txt 2>&1 || { cat first.txt >&2; exit 1; }
    "$proptastic" run --seed="$seed" --format=full --color=always > "$to/$1.ansi"
  )
}

rust() {
  cp -R "$from/fixed/rust" "$work/rust"
  passed rust
  snippet "$from/fixed/rust/src/lib.rs" "$to/bill.rs"
}

# gradle <java|kotlin> <sources>: the project with captures/'s wrapper, version and sources.
gradle() {
  cp -R "$from/fixed/$1" "$work/$1"
  cp -R "$from/gradlew" "$from/gradle" "$work/$1"
  version=$(sed -n 's/^val proptastic = "\(.*\)"$/\1/p' "$from/build.gradle.kts")
  printf 'proptastic=%s\norg.gradle.jvmargs=-Xmx1g\norg.gradle.workers.max=2\n' "$version" \
    > "$work/$1/gradle.properties"
  mkdir -p "$work/$1/src/test/$1/$2"
  cp "$from/src/test/$1/$2"/* "$work/$1/src/test/$1/$2"
  passed "$1"
}

swift() {
  cp -R "$from/fixed/swift" "$work/swift"
  passed swift
  snippet "$from/fixed/swift/Sources/Bill/Bill.swift" "$to/bill.swift"
}

java() {
  gradle java bill/fixed
  snippet "$from/src/test/java/bill/fixed/Bill.java" "$to/bill.java"
}

kotlin() {
  gradle kotlin kt/bill/fixed
  snippet "$from/src/test/kotlin/kt/bill/fixed/BillTest.kt" "$to/bill.kt"
}

for edition in "${@:-all}"; do
  case $edition in
    all) rust && java && kotlin && swift ;;
    rust | java | kotlin | swift) "$edition" ;;
    *) echo "capture-fixed: no edition $edition: rust, java, kotlin or swift" >&2; exit 2 ;;
  esac
done
git status --short -- src/captures/fixed
