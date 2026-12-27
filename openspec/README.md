# Capability index

## Current coverage

[Project spaces](changes/archive/2026-12-27-add-project-spaces/proposal.md) introduced four capabilities. See the [architecture](../docs/architecture.md) and [acceptance report](../docs/acceptance.md) for the BB version, integration checks and remaining gaps.

| Capability | Baseline specification | Scenario checks and evidence |
| --- | --- | --- |
| Project membership and cross-project trees | [project-spaces](specs/project-spaces/spec.md) | [Membership](../tests/membership.test.ts), [rendering](../tests/scope.test.tsx) |
| Rail, switching and window-local history | [space-navigation](specs/space-navigation/spec.md) | [Rail](../tests/rail.test.tsx), [destinations](../tests/navigation.test.ts), [providers](../tests/providers.test.tsx) |
| Settings and recovery | [space-settings](specs/space-settings/spec.md) | [Editor](../tests/editor.test.tsx), [storage](../tests/storage.test.ts), [refresh](../tests/synchronization.test.tsx) |
| Scoped list and interactions | [space-thread-list](specs/space-thread-list/spec.md) | [Scope](../tests/scope.test.tsx), [paging](../tests/pages.test.tsx), [layout](../tests/preferences-sync.test.ts), [live checks](../docs/acceptance.md) |

## Coverage policy

Cover all customer-visible product logic. Specify scenarios before changing behavior. Group requirements by capability in `openspec/specs/<capability>/spec.md`. Include product rules, CLI, UI, API, plugin and adapter behavior, visible errors and recovery. Each change needs the expected outcome and a negative or boundary case.

Keep development processes, repository maintenance, CI, helper scripts, tooling, model choices, weights and configuration details in [documentation](../docs/README.md). For mixed work specify only the customer impact. An adapter failure shown to the user belongs here. The CI command that tests it belongs in development documentation.

## Gaps and active changes

When a touched path lacks coverage, inspect code and tests or reproduce with synthetic data. First capture current behavior and directly related scenarios in the baseline. Describe the requested difference separately in the change delta.

Run `npx --no-install openspec list --specs` for baselines and `npx --no-install openspec list` for active work. Read the proposal, design, delta specs and tasks under [changes](changes/). After review, sync and update this index before moving the change to the [archive](changes/archive/).
