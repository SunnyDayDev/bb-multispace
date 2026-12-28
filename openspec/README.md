# Capability index

## Current coverage

[Project spaces](changes/archive/2026-12-27-add-project-spaces/proposal.md) introduced four capabilities. See the [architecture](../docs/architecture.md) and [acceptance report](../docs/acceptance.md) for the BB version, integration checks and remaining gaps.

| Capability | Baseline specification | Scenario checks and evidence |
| --- | --- | --- |
| Project membership and cross-project trees | [project-spaces](specs/project-spaces/spec.md) | [Membership](../tests/membership.test.ts), [rendering](../tests/scope.test.tsx) |
| Rail, switching and window-local history | [space-navigation](specs/space-navigation/spec.md) | [Rail](../tests/rail.test.tsx), [destinations](../tests/navigation.test.ts), [providers](../tests/providers.test.tsx) |
| Settings and recovery | [space-settings](specs/space-settings/spec.md) | [Editor](../tests/editor.test.tsx), [storage](../tests/storage.test.ts), [refresh](../tests/synchronization.test.tsx) |
| Scoped list and interactions | [space-thread-list](specs/space-thread-list/spec.md) | [Scope](../tests/scope.test.tsx), [paging](../tests/pages.test.tsx), [layout](../tests/preferences-sync.test.ts), [live checks](../docs/acceptance.md) |

### Icon picker and Rail acceptance

[Show space icons](changes/archive/2026-12-27-show-space-icons/proposal.md) extends space settings and navigation. The [editor](../tests/editor.test.tsx), [storage](../tests/storage.test.ts) and [Rail](../tests/rail.test.tsx) tests run alongside these BB 0.52.0 checks on synthetic data.

- Changing Folder to Star updated just the preview. Reloading without saving restored Folder. Escape returned focus without changing the draft. The chevron had a 12 px inset.
- All 48 symbols rendered. A saved new icon matched the Rail after reload. The original eight keys still round-trip. The final choice was reachable by vertical scrolling at compact width.
- The frame matched inactive icons in both themes. Only the current destination was highlighted. Home remained usable without a frame when no spaces were available.

### Automatic project membership

[Projects added through BB's native picker](changes/archive/2026-12-28-auto-assign-new-projects/proposal.md) join the active named space before the first message. See [matching tests](../tests/creation.test.ts), [provider tests](../tests/assignment.test.tsx), [storage tests](../tests/storage.test.ts) and [two-window verification](../docs/acceptance.md#native-project-creation).

## Coverage policy

Cover all customer-visible product logic. Specify scenarios before changing behavior. Group requirements by capability in `openspec/specs/<capability>/spec.md`. Include product rules, CLI, UI, API, plugin and adapter behavior, visible errors and recovery. Each change needs the expected outcome and a negative or boundary case.

Keep development processes, repository maintenance, CI, helper scripts, tooling, model choices, weights and configuration details in [documentation](../docs/README.md). For mixed work specify only the customer impact. An adapter failure shown to the user belongs here. The CI command that tests it belongs in development documentation.

## Gaps and active changes

When a touched path lacks coverage, inspect code and tests or reproduce with synthetic data. First capture current behavior and directly related scenarios in the baseline. Describe the requested difference separately in the change delta.

Run `npx --no-install openspec list --specs` for baselines and `npx --no-install openspec list` for active work. Read the proposal, design, delta specs and tasks under [changes](changes/). After review, sync and update this index before moving the change to the [archive](changes/archive/).
