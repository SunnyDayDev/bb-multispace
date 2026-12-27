# Capability index

## Current coverage

No plugin behavior has shipped. There are no baseline requirements, active product changes or application tests yet. The [architecture](../docs/architecture.md) records intent and open questions.

| Capability | Baseline specification | Scenario checks and evidence |
| --- | --- | --- |

When a capability lands, add a row linking to its file under [specs](specs/) and the real tests or reproducible manual checks. Record gaps explicitly. `npm run spec:check` validates structure only. `npm run ci:check` exercises CI decisions.

## Coverage policy

Cover all customer-visible product logic. Specify scenarios before changing behavior. Group requirements by capability in `openspec/specs/<capability>/spec.md`. Include product rules, CLI, UI, API, plugin and adapter behavior, visible errors and recovery. Each change needs the expected outcome and a negative or boundary case.

Keep development processes, repository maintenance, CI, helper scripts, tooling, model choices, weights and configuration details in [documentation](../docs/README.md). For mixed work specify only the customer impact. An adapter failure shown to the user belongs here. The CI command that tests it belongs in development documentation.

## Gaps and active changes

When a touched path lacks coverage, inspect code and tests or reproduce with synthetic data. First capture current behavior and directly related scenarios in the baseline. Describe the requested difference separately in the change delta.

Run `npx --no-install openspec list --specs` for baselines and `npx --no-install openspec list` for active work. Read the proposal, design, delta specs and tasks under [changes](changes/). After review, sync and update this index before moving the change to the [archive](changes/archive/).
