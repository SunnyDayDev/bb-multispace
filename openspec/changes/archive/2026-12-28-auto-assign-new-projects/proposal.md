# Proposal

## Why

Multispace users who add a project while working in a named space have to find it again in Settings before they can use it there. Beads issue `bb-multispace-obr` tracks making that choice implicit in the native BB action.

## What Changes

- Immediately save a newly created project's membership in the originating window's active named space. Keep the project available in Home.
- Preserve the native project picker and support empty spaces without requiring a first message.
- Leave existing projects, implicit personal projects, other windows' selections, Home additions and external creation alone.
- Keep BB's project accessible and explain how to recover if saving membership fails.

### Exclusions

No new controls for creation, bulk assignment, retroactive inference, changes to BB itself or automatic reassignment of existing conversations.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-spaces` includes the rules for automatic membership and isolation.
- `space-thread-list` distinguishes completing project creation from sending or cancelling a thread.
- `space-settings` covers saving a single addition alongside other edits and recovering from failure.

## Impact

The paired providers need a per-window BB adapter and the existing per-user store needs a safe way to add one project. This affects the Rail, filtered list, settings refresh, tests and usage documentation. Saved data stays compatible.
