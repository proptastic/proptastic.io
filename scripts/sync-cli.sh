#!/bin/sh
# Copies the `proptastic` command's captured outputs and the installers from a proptastic
# checkout (../proptastic, or the one named): the docs pin both to one proptastic-rs commit
# (docs/src/data/cli/pin.json), so the home page shows what the docs show (README.md).
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
from=$(cd "${1:-$here/../proptastic}" && pwd)
cp "$from/docs/src/data/cli/docs/run.md" "$from/docs/src/data/cli/docs/fuzz.md" \
  "$from/docs/src/data/cli/pin.json" "$here/src/captures/cli/"
cp "$from/docs/public/install.sh" "$from/docs/public/install.ps1" "$here/public/"
git -C "$here" status --short -- src/captures/cli public/install.sh public/install.ps1
