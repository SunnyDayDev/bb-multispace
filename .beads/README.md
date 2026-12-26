# Local issue tracking

Use `bd where` from the project root. The prefix is `bb-multispace` and the embedded Dolt store lives in `.beads/embeddeddolt/`. Run `bd ready --json` for unblocked issues.

Git carries the tracker configuration. Issue history stays on this machine. A Git push cannot back it up. No Dolt remote is configured. Keep database files, exports, locks and credentials out of commits.

See [agent instructions](../AGENTS.md) for ownership and linking, and [development setup](../docs/development.md) for a new checkout.
