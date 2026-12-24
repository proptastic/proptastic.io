# The site's verbs, one word each, as in proptastic and mutastic.io: `just` lists them. A recipe is
# one line over npm or a script, so the words outlive the tool beneath. A push to main deploys.

set minimum-version := "1.59.0"
set default-list
# A recipe's arguments reach its commands as "$@", each as it was typed: a glob or a space in one
# isn't split or expanded again.
set positional-arguments

# Turns on the commit message hook, then installs the site's packages
[group('setup')]
setup:
    git config core.hooksPath .githooks
    npm ci

# Serves the site with live reload, at http://localhost:4321
[group('site')]
dev:
    npm run dev

# Builds the site into dist/
[group('site')]
build:
    npm run build

# Serves dist/ as it will be deployed: just build first
[group('site')]
preview:
    npm run preview

# Makes the icons and the link card again, after the art in public/pom/ changes
[group('site')]
icons:
    npm run icons

# Runs the examples and captures what they print: just capture [local-maven-repository]
[group('outputs')]
capture *repository:
    sh scripts/capture.sh "$@"

# Runs the fixed bill and captures its pass: just capture-fixed [rust|java|kotlin|swift]
[group('outputs')]
capture-fixed *edition:
    sh scripts/capture-fixed.sh "$@"

# Copies the command's outputs and the installers from a proptastic checkout: just sync-cli [dir]
[group('outputs')]
sync-cli *checkout:
    sh scripts/sync-cli.sh "$@"

# Pins the Rust samples from proptastic-rs's docs crate: just pin-rust [commit or branch]
[group('outputs')]
pin-rust *ref:
    sh scripts/pin-edition.sh rust "$@"

# Pins the Swift samples from proptastic-swift's docs package: just pin-swift [commit or branch]
[group('outputs')]
pin-swift *ref:
    sh scripts/pin-edition.sh swift "$@"

# Merges a pull request once its checks pass: just merge 7 body.txt [--admin]
[group('merge')]
merge N *body:
    sh .githooks/merge-pr "$@"
