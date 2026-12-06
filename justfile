# The site's verbs, one word each, as in proptastic and mutastic.io: `just` lists them. A recipe is
# one line over npm or a script, so the words outlive the tool beneath. A push to main deploys.

set minimum-version := "1.59.0"
set default-list
# A recipe's arguments reach its commands as "$@", each as it was typed: a glob or a space in one
# isn't split or expanded again.
set positional-arguments

# Turns on the commit message hook
[group('setup')]
setup:
    git config core.hooksPath .githooks

# Merges a pull request once its checks pass: just merge 7 body.txt [--admin]
[group('merge')]
merge N *body:
    sh .githooks/merge-pr "$@"
