# Multispace architecture

## Scope and compatibility

Multispace organizes Home by project. It grants no permissions and stores no conversations. BB 0.52.0 exposes exclusive providers for navigation and the thread list. Its SDK has no project filter on the bundled list. Multispace registers its own pair and keeps the bundled plugins available. [Source provenance](../vendor/README.md) records the exact BB revision. Upgrades require reviewing both components and the UI registry against upstream.

## Data flow

- [Settings](../src/editor.tsx) edit a local draft. The [server](../src/storage.ts) validates references, uses the RPC user's ID and replaces the versioned SQLite document only at the expected revision. Realtime signals invalidate readers. [Refresh](../src/use-spaces.ts) retains the last valid data across failed reads.
- Automatic membership validates the new standard project, then appends its ID to the original space in the latest user document inside one immediate transaction. A deleted space fails the edit. A duplicate leaves the revision unchanged. Successful changes use the same refresh signal as manual saves.
- The [native creation adapter](../src/native-creation.ts) correlates a local BB 0.52.0 project response (same-origin resource timing with HTTP 201), a project creation notification and the new-thread composer's selected project. [Matching](../src/creation.ts) accepts up to three seconds of delivery skew. A missing signal skips assignment. Recheck the endpoint, timing support and composer scope on client upgrades.
- The [Rail](../src/navigation.ts) and [list](../app.tsx) share the same confirmed definition and mounted-provider signals per window. [Destination selection](../src/destination.ts) checks the focused and remembered threads by ID. Confirmation commits the new mode. Reloading the window discards selection and recall.
- [Membership](../src/membership.ts) follows parent links before bucketing by project. [Missing roots](../src/use-roots.ts) use authorized ancestor and thread queries. The list preserves the actual project and thread IDs for actions. Named spaces request complete active input and [scan sparse pages](../src/pages.ts) until a match, exhaustion or retryable failure.
- The [layout relay](../server.ts) uses the bundled Thread list RPC contract. Preferences are shared across spaces. Only the original plugin registers the section move action.
- [Session Groups interoperability](../src/scope.tsx) uses a window-local WeakMap under `Symbol.for("bb.sidebar.threadScope.v1")`, keyed by the mounted list element. A revision marker on the element signals changes. Ready snapshots contain eligible active IDs before collapse and virtualization. Home, loading and error are explicit states. Unmount removes the entry. This contract requires Session Groups 0.5.0 or later when that plugin is present.

See the [capability index](../openspec/README.md), [setup and rollback](usage.md) and [integration evidence](acceptance.md).
