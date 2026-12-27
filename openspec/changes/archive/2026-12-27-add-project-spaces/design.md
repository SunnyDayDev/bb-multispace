# Design

## Context

The [proposal](proposal.md) introduces the first Multispace behavior. There is no shipped plugin path to backfill. The comparison baseline below belongs to BB 0.52.0 with Plugin SDK 0.6.255. All four deltas describe additions to Multispace.

| Observed BB baseline | Evidence and consequence |
| --- | --- |
| Rail renders Home before other destinations. Home returns to the last app route. | [Rail](https://github.com/get-bb/bb/blob/d7a3c5d715c00f32decdbaf309e9b74e1ae89de7/plugins/navigation/app/Rail.tsx#L116-L147) and a synthetic click using the installed handler. The host tracks one return route. |
| The list reads its own data. The SDK project filter reads active threads for one project. Hidden groups move to More, while Pinned remains independent. | [Sidebar data](https://github.com/get-bb/bb/blob/d7a3c5d715c00f32decdbaf309e9b74e1ae89de7/plugins/thread-list/app/model/use-sidebar-data.ts#L220-L250) and installed slot declarations. Neither slot accepts a project set for the bundled list. |
| A visible ancestor can determine a child's display group. A missing parent makes the child a root. | [Tree construction](https://github.com/get-bb/bb/blob/d7a3c5d715c00f32decdbaf309e9b74e1ae89de7/plugins/thread-list/app/model/project-thread-groups.ts#L404-L453). A virtual item can include navigation targets from two projects. |
| BB owns read state, pins, sections, parent links and lifecycle operations. | Installed server handlers traverse descendants when archiving a tree. A filtered view cannot limit that operation to visible rows. |

The initial in-memory experiment checked 3 organization modes × 5 project sets × 5 active-thread choices using each thread's own project. Those results do not verify root-based membership. A separate probe of the installed list showed why the distinction matters. With A → B → C, the complete parent chain resolved to A, the last page alone resolved to C, and supplying only project A to the unmodified project buckets dropped both descendants. These probes used simulated data. The partial source build left external packages unresolved. Live installation, scrolling and persistence still need verification.

## Goals / Non-Goals

Keep membership and destination selection deterministic and testable without BB. Reuse BB's presentation and interaction logic wherever possible. Leave BB routes, project identities, permissions, search, thread storage and confirmation flows under host control. Spaces do not isolate data or isolate the effects of BB actions.

## Decisions

### Maintain two providers in one standalone plugin

Adapt the [forkable upstream components](https://github.com/get-bb/bb/blob/d7a3c5d715c00f32decdbaf309e9b74e1ae89de7/scripts/forkable-plugins.json) at the pinned revision above. Use a distinct plugin ID and the public `experimental_sidebarNavigation` (rail placement with header) and `experimental_threadList` slots. Vendor the matching registry UI dependencies, preserve license notices and record upstream revision and local edits. Resolve workspace imports and use the public SDK for runtime services. Never modify application files or load internal bundles. A separate panel loses its sidebar on normal thread navigation. DOM masking also fails on mixed virtual items.

Keep BB's provider choices intact, including Automatic. A shared client store connects the providers. Use mounted-provider signals on Home, accounting for loading, compact drawers and panels that temporarily replace the list. Validate both providers before indicating an active filter. On a partial selection prefer a visible configuration hint and ordinary Home. Verify host fallback on a disposable instance before relying on mount signals.

### Filter once for every consumer

Home passes through the full authorized input. A named space selects available project IDs, including the implicit personal project only if selected. Resolve each thread's root before applying that selection. Follow BB parent links to the topmost thread, ignoring source and lifecycle-owner links. The pure membership rule compares only the root project with the selected set. Check BB permissions for every row and apply BB's usual visibility and lifecycle filters independently. A collapsed, archived or unloaded parent does not change membership.

Use the complete accessible hierarchy where possible. For gaps, the BB adapter can request ancestor IDs with `threads.experimental_listAncestors` in batches of up to 200 IDs and resolve the root's project through authorized BB reads. An omitted ID or a broken or cyclic chain does not establish a new root. Withhold an unresolved branch from scoped results, report transient failures with retry and never expose inaccessible records. Treat a confirmed detachment as a new root. Invalidate affected descendants on reparenting, access changes or removal. Ignore late responses after scope or hierarchy changes.

Adapt the sidebar's project buckets to use the resolved root project for list membership. Preserve actual thread IDs, project IDs, parent links, action targets and pin state. Supply the same eligible rows to grouping, pin expansion, reveal, counts, selection and keyboard indexing. Retain BB's empty section controls and clear obsolete selections on a scope change. A descendant must neither disappear when its own project's bucket is absent nor add an unselected project header.

Preserve system actions and the bundled list's layout preferences. Read and update actual layout choices through the bundled list's preferences RPC, respecting its change signals and reconciling on reconnect. Use its existing Move action when available. Check action identity and avoid duplicate registrations. Never rewrite hidden groups or collapse preferences to simulate a space. Verify the project containers and row targets used by Session Groups. This plugin must work without Session Groups.

For a space, request unpaginated active rows where supported. Preserve Home's normal paging. For archives or paged active data, resolve ancestry across lifecycle and page boundaries before deciding whether a page matches. Advance one page at a time until a match, exhaustion or failure. Keep a working load-more control for remaining pages. Stop on no progress, report a retryable problem and ignore results for superseded selections. Deduplicate rows by thread ID. An ancestor lookup supplies membership information without adding a filtered ancestor to the display.

### Coordinate the route with the selected space

Rail buttons select a Home mode in the current window. Reuse the stock navigation model, icon controls, New thread header, More and customization. Read route context and use BB's navigation actions inside the provider. Keep a currently open eligible conversation, otherwise validate the destination's remembered thread directly with BB, even if its page is unloaded. Use the normal thread or compose destination from either Home or another panel. Avoid a transient visit to a different space's last conversation. Distinguish missing or forbidden targets from transport failures. Confirm route changes before remembering the destination and discard stale lookup results.

Apply this logic to the focused pane. A switch never closes other panes. Test the current and remembered thread against the same root rule as the list. Keep the child's own ID as the destination. On a confirmed change of parent or space membership, reevaluate eligibility before recalling a thread. An explicit thread opened via search, link or creation returns the list to Home only when its tree is outside the active space. A selection change must not send a prompt or replace a draft.

### Separate shared definitions from navigation state

The plugin settings editor controls each space's name, icon, project set and Rail order. Share these definitions across the same user's windows on one BB server. Keep the selected space and last focused thread per space in memory independently in each window. Retain them across provider remounts in that window. After a restart every window begins on Home with saved definitions and no previous space recall.

When recall has no eligible destination, open the native composer, seeded from the first available member in BB order when possible. Users can change the project in BB.

Store ordered records with stable space ID, display name, BB icon and distinct project IDs in a versioned plugin-owned database. Key by the BB user from the RPC context. Use a validated read and revision-checked atomic save. Reject malformed, conflicting or unauthorized changes. Resolve project references against BB, never paths, names or caller-supplied user identities. Publish only invalidation signals, then refetch on change or reconnect. Persist no thread content. A failed read must never overwrite good state with an empty collection.

## Risks / Trade-offs

- **Two upstream components can drift.** Keep the adaptations small. Compare both against their pinned sources and test upgrades together. If the standalone build or a slot fails, revisit the integration before widening scope.
- **Host dependencies can disappear.** Distinguish failed preferences, unavailable lists and missing references. Give users recovery actions and keep Home reachable. Test mixed provider choices and temporary unmounts separately.
- **Archive scans can be slow.** Show progress, avoid parallel fetch loops and test sparse results and retry. Keep BB virtualization for large active sets.
- **Session Groups uses each row's own project.** A synthetic three-project tree produced three separate buckets in its grouping helper. Test a matching child in root-only, descendant-only and combined spaces. Check for reintroduced or missing rows and duplicates before claiming compatibility. Revisit the integration if either plugin cannot respect the common scope.
- **Collapsed rows still participate in BB actions.** Preserve BB's full confirmation and undo flow. Verify that affected cross-project descendants count even when their rows are collapsed.
- **Partial experiments leave gaps.** Verify standalone builds, live navigation including compact layouts and splits, real updates and Session Groups together before claiming parity.

## Migration Plan

There is no earlier Multispace data to migrate. Start with Home and an empty collection. Compare bundled BB against the plugin on disposable projects before release. Select both providers through BB and verify rollback by reselecting the original Rail and Thread list or disabling Multispace. Retain definitions across disable and re-enable. Removal follows BB's plugin data policy.
