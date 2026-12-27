# Working in bb-multispace

Communicate with the user in Russian by default. Write project files, OpenSpec artifacts, issues and commits in English. Preserve user edits, existing history, remotes, tracker data, specs and archives. Treat files in `prompts/` as user reference material.

## Start here

1. Read [architecture](docs/architecture.md), then the [capability index](openspec/README.md).
2. Run `npx --no-install openspec list --specs` and read each affected baseline.
3. Run `npx --no-install openspec list` and inspect relevant active proposals, designs, deltas and tasks for overlap.
4. Read [development](docs/development.md) and [OpenSpec configuration](openspec/config.yaml). Check the Git root, branch, status, staged and unstaged diffs and remotes. Keep unrelated work intact.

Use the locked local CLI. Set `OPENSPEC_TELEMETRY=0` and prefix skill commands with `npx --no-install` or prepend `$PWD/node_modules/.bin` to this shell's PATH. Use the project [skills](.agents/skills/). Do not alter global settings or use forced initialization.

## Beads

Run `bd where` and confirm this project's embedded database before writing. Find available work with `bd ready --json`, inspect `bd show <id>` and claim it with `bd update <id> --claim`. Create an issue with `bd create "Title"` only for real agreed work without an existing issue.

Beads owns priority, dependencies and status. OpenSpec owns requirements and the implementation plan in `tasks.md`. Avoid mirroring individual checklist items. Put the issue ID in the proposal and [PR](.github/pull_request_template.md), and add the change ID and PR URL as they become available with `bd update <id> --append-notes "…"`. After delivery close with `bd close <id> --reason "…"` citing verification and the merged PR. Keep the tracker local. Never enable automatic sync or reinitialize a database.

Publish only the [reviewed Beads snapshot](.beads/README.md) in `.beads/issues.jsonl` when sharing issues. Check for private content before staging it. Keep raw exports, personal identifiers, notes and the embedded store local.

## Product scope

Cover all customer-visible product logic in OpenSpec. Write scenarios before implementing any new or changed behavior. Group baselines by capability in `openspec/specs/<capability>/spec.md`. Cover product rules, CLI, UI, API, plugin and adapter behavior, errors and recovery. Each change needs an expected result and a negative or boundary scenario. Keep product rules separate from BB integration and persistence. Check SDK support before assuming host behavior.

Keep development workflow, repository maintenance, CI, helper scripts, tooling, weights, model selection and configuration details in docs. For mixed work specify only the customer-visible consequences. Infrastructure alone needs no product change.

Close gaps incrementally. For uncovered paths, use code, tests or synthetic reproduction to establish current behavior and directly related scenarios. Record these in the baseline first. Put the intended behavior difference in a separate change delta.

## Delivery

1. Treat `main` as protected. After bootstrap, start a separate branch from current `main` for each functional change. Use one OpenSpec change and one GitHub PR per change unless a split is agreed in advance. No direct pushes or local merges to `main`.
2. Explore with `openspec-explore`, propose with `openspec-propose` and refine with `openspec-update-change` when needed. Plan the full change in `openspec/changes/<change-id>/` with `proposal.md`, `design.md`, `specs/` and `tasks.md`. Resolve scenario ambiguities before coding.
3. Use `openspec-apply-change` for one scenario at a time. Write a minimal test, confirm the expected failure, implement the minimum, refactor and check regressions. Mark the task done. Include the test and implementation in the same passing commit. Do not write tests for later tasks in advance.
4. After PR review and fixes, verify every scenario against implementation and test results. Perform this manually with the current core profile, which lacks a verify skill. Record evidence and residual risks.
5. Use `openspec-sync-specs` and `openspec-archive-change` before merge. Check the resulting baselines and index, rerun strict validation and commit separately as `specs: sync and archive <change-id>` in the same PR. For an agreed multi-PR change archive in the last PR.
6. For solo development, GitHub requires zero approving reviews. Review the final diff, keep the PR up to date and require green CI and explicit user authorization before merging. Use GitHub Squash and Merge for one atomic commit per PR. Leave work unstaged and uncommitted by default. Obtain explicit instructions for remote creation, push, hosting settings, PR creation, merge and release. Permission to open a PR grants neither merge nor release.

Commit prefixes are `specs:` for OpenSpec, `docs:` for other documentation, `feat:` and `fix:` for behavior with tests, `refactor:` for behavior-preserving changes, `test:` for extra coverage, `chore:` for maintenance and `ci:` for CI.

## Checks

Always run `npm run spec:check`, `npm run ci:check` and applicable build, lint, type and test commands. Inspect new files, links and secrets, then run `git diff --check` and `git status --short --branch`. Report gaps and skipped checks. Structural validation cannot prove behavioral coverage.

Keep [CI](.github/workflows/test.yml) on push and PR. Skip application checks only for a nonempty OpenSpec-only diff or a verified repeat as described in [development](docs/development.md). Count both paths of moves. For mixed PRs require the previous SHA's successful PR run on the identical base and intact ancestry. On uncertainty run everything. Test policy changes on disposable data.
