# proptastic.io

The website for proptastic, kept private. The library and its docs are public at
[github.com/proptastic/proptastic](https://github.com/proptastic/proptastic), and the
`proptastic` command at [github.com/proptastic/proptastic-rs](https://github.com/proptastic/proptastic-rs).

`just setup` turns on the commit message hook, once in each clone.

## Commit messages

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) and 50/72: a
`type(scope): subject` of at most 50 characters, imperative and lower case, a blank line, then a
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
