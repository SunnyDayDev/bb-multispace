# Beads issue tracking

Use `bd where` from the project root. The prefix is `bb-multispace` and the embedded Dolt store lives in `.beads/embeddeddolt/`. Run `bd ready --json` for unblocked issues.

Git carries the tracker configuration and a [public issue snapshot](issues.jsonl). The snapshot records status at export time. An issue closed after merge will show its new status in the next snapshot. The embedded database remains authoritative. Keep Dolt history, backups, raw exports, credentials and locks local. Automatic export and remote sync stay off.

## Read or import

Read the JSONL file directly or run `bd import .beads/issues.jsonl` in a fresh, empty Beads database with this project's prefix. Run `bd list --all --json` to check the imported records. Import can update matching issues. Avoid importing into an active tracker without reviewing the differences.

## Prepare a public snapshot

From the project root, preview regular issues with `jq`. Review the text and links for secrets, personal details and private work. Only publish approved records. The projection omits owners, authors, comments, notes and machine state.

```sh
bd export | jq -c 'select(._type == "issue") |
  {_type,id,title,description,issue_type,priority,status,external_ref,
   created_at,updated_at,started_at,closed_at,close_reason,labels,
   dependencies:(.dependencies | map({issue_id,depends_on_id,type})? // null)} |
  with_entries(select(.value != null))'
```

Save reviewed lines to `.beads/issues.jsonl`, inspect the diff and include it in the authorized PR. Never redirect raw `bd export` output into the tracked file.

See [agent instructions](../AGENTS.md) for ownership and linking, and [development setup](../docs/development.md) for a new checkout.
