# bb-multispace

A BB plugin for organizing projects by topic in the Home sidebar. Work in progress. See [setup and rollback](docs/usage.md) and [upstream attribution](vendor/README.md).

## Quick start

Use Git, Node.js 22.20.0 or later (CI uses 24), npm and Beads (`bd` 1.3.4 here). From the repository root, run

```sh
export OPENSPEC_TELEMETRY=0
npm ci --ignore-scripts
npx --no-install openspec list --specs
npx --no-install openspec list
npm run spec:check
npm run ci:check
```

OpenSpec 2.4.2 checks the structure of specs and active changes. An empty inventory is expected at bootstrap. The CI tests exercise change classification in disposable Git repositories. Neither check demonstrates plugin behavior.

## Working on the project

Browse the [public Beads snapshot](.beads/issues.jsonl). Run `bd where` to confirm the [local Beads database](.beads/README.md), then `bd ready --json` to find available work. See [development setup](docs/development.md) to initialize a fresh clone and import the snapshot.

Start with the [architecture](docs/architecture.md), [capability index](openspec/README.md) and [contributor instructions](AGENTS.md). See the [documentation guide](docs/README.md) for workflow and checks.
