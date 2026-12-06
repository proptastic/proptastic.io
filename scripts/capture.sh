#!/bin/sh
# Runs the examples in captures/ against the proptastic release in captures/build.gradle.kts and
# writes what they print, and their code, to src/captures/ (README.md, Outputs). With a folder,
# takes proptastic from that local Maven repository first: a release not yet on Central, built
# with proptastic's `scripts/install.sh <folder>`.
#
# The Mac is shared: two workers and a 1 GB heap, as everywhere else.
set -eu
repository=${1:+-Pproptastic.repository=$(cd "$1" && pwd)}
cd "$(dirname "$0")/../captures"
# shellcheck disable=SC2086 # empty when no folder is given
./gradlew -q --max-workers=2 -Dorg.gradle.jvmargs=-Xmx1g $repository test
git -C .. status --short -- src/captures
