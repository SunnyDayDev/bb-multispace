# Design

## Context

See [the proposal](proposal.md). BB 0.52.0 uses the same creation request for the native folder picker and the path dialog. Its server returns HTTP 201 even for a reused folder, but only broadcasts `project-created` for a new ID. The originating client selects the returned ID in root compose. The route alone does not identify that selection. SDK 0.6.255 exposes project events and composer scope without an originating window ID.

## Goals / Non-Goals

Keep detection local to the paired window. Preserve BB navigation, drafts, editor conflict checks and the version 1 document. Avoid patching host requests, reading folder paths, polling or observing conversation content.

## Decisions

1. Correlate three signals within a short bounded interval. Observe a successful window-local creation request via resource timing for BB's projects endpoint, a matching creation event via SDK subscription and a new local root compose selection via SDK scope. Capture the confirmed named space and invalidate unmatched evidence on scope changes or unmount. Ignore requests started before activation. A list diff includes unrelated sync and a broadcast by itself would add the project in every window. Reset after a match. Keep the matching rule independent from the browser adapter.
2. Use a single-purpose RPC with validated space and project IDs. Verify project availability and exclude personal projects. In one synchronous transaction read the RPC user's latest validated collection and append to the original space by ID only if missing. Reuse the versioned write and refresh signal. Sending a stale full document could lose another window's changes. Consume confirmed results only and keep manual edits revision checked.
3. Leave project creation under BB control. If adding membership fails, direct the user to Multispace settings and keep the last confirmed state. Manual removal remains effective after reload.

## Risks / Trade-offs

- The resource timing signal depends on the client and BB's endpoint contract. Verify in two live windows with synthetic projects. If evidence is missing or ambiguous, skip inference. Never fall back to adding every new project.
- SDK events and composer updates can arrive in either order. Test both orders, stale signals and simultaneous clients. A very late signal can require manual assignment.
- A new message may arrive before the save completes. Retain normal navigation for unrelated projects and check the first thread after confirmation.
- The RPC cannot prove UI intent. Treat it as an authenticated edit limited to the caller's own collection, with server-side validation.

## Migration Plan

No migration. Reverting the plugin leaves automatic additions as ordinary editable memberships. Recheck the native flow on BB upgrades.
