# Development

## Local setup

Use Git, npm and Node.js 22.20.0 or newer. CI uses Node.js 24. Install the locked tooling from the repository root.

```sh
export OPENSPEC_TELEMETRY=0
npm ci --ignore-scripts
npx --no-install openspec --version
npm run spec:check
npm run ci:check
```

OpenSpec is pinned to 2.4.2. The scoped npm override selects `skills` 1.12.2 to avoid the older dependency on `tar` 7 flagged by npm audit. Recheck `npm audit` and project skill generation in a disposable directory when updating these tools. Keep the lockfile and [Codex project skills](../.agents/skills/) together. There is no global CLI requirement.

### Beads and the public issue snapshot

With `bd` 1.3.4, check `bd where` and `bd ready --json`. Verify the prefix and path against the [tracker notes](../.beads/README.md). If a different project appears, stop before writing. Each fresh clone needs its own local database or a deliberately restored backup.

Beads 1.3.4 may initialize Git and commit neighboring files. For a fresh clone without a database, run `bd init --non-interactive --skip-hooks --skip-agents --init-if-missing` in an empty directory named `bb-multispace` outside any checkout. Transfer only the new embedded store and missing Beads files, preserving existing project metadata and ignore rules. Never copy the temporary Git directory. Set `git config --local beads.role maintainer` only if no role exists. Verify the database path again before claiming work. Do not configure sync by default.

To seed a new empty database, follow the [snapshot import instructions](../.beads/README.md). Issues are shared through a reviewed JSONL snapshot. Keep the live database local.

## From idea to merge

1. Pick and claim a real Beads issue using the [project rules](../AGENTS.md). With an established Git history, branch from up-to-date `main`. Before the initial commit, exploration can proceed read-only.
2. Start a discussion with `$openspec-explore` in Codex. For an agreed feature use `$openspec-propose` or scaffold with `npx --no-install openspec new change <change-id>`. Plan the full change and refine scenarios through Update. Keep maintenance in docs.
3. During Apply, work through tasks one scenario at a time. Confirm a meaningful failing test, make it pass, refactor and rerun checks. Record completion. Keep test and implementation together. Add actual application checks to npm and CI with the first runtime code.
4. Review the diff and untracked files. Run the checks above plus applicable application commands, `git diff --check` and `git status --short --branch`. When authorized, submit a [PR](../.github/pull_request_template.md) and link it to Beads and OpenSpec.
5. Resolve review feedback. Manually trace each scenario to code and evidence. Sync deltas, update the [index](../openspec/README.md), archive in the same PR and rerun checks. Use the separate archive commit specified in [AGENTS.md](../AGENTS.md).
6. After reviewing the final diff and confirming green CI, merge only with explicit user authorization using GitHub Squash and Merge. Close the issue with the result. A release needs separate authorization.

## CI decisions

The [workflow](../.github/workflows/test.yml) installs with `npm ci --ignore-scripts` and always runs strict validation and [CI policy tests](../scripts/ci-scope.test.mjs). The build uses the installed BB CLI locally and bb-app 0.52.0 in CI. The workflow runs `lint`, `typecheck`, `build` and `test` when defined and applicable.

- [Scope detection](../scripts/ci-scope.mjs) compares push endpoints or the PR head against its merge base. A nonempty diff confined to `openspec/` skips application checks. Moves count on both sides.
- A mixed PR normally runs all checks. On synchronization, only a spec-only increment from an ancestor can reuse a successful run of this PR workflow for the exact previous SHA. The run title records the PR number and base SHA at trigger time. A push run cannot qualify.
- Empty diffs, missing history, uncertain API results, rewritten ancestry or a different base for a repeat require full checks. Local tests use temporary Git repositories and simulated run metadata.

## Hosting

The public repository is [SunnyDayDev/bb-multispace](https://github.com/SunnyDayDev/bb-multispace). Keep personal prompts and raw Beads data out of published branches.

GitHub protects `main` for everyone, including administrators. Submit changes through a PR, keep the branch up to date and wait for the GitHub Actions `checks` job to pass. Solo development requires zero approving GitHub reviews. Review the final diff yourself and address any feedback. Squash and Merge is the only enabled merge method.
