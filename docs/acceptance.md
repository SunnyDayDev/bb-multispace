# Project spaces acceptance

Checked against BB 0.52.0 with Plugin SDK 0.6.255, Node 24 in Docker and two independent Chrome contexts. Follow [setup](usage.md) with synthetic projects A (Work), B (Personal) and C (Shared). Create a three-level tree A Plan the launch → B Draft illustrations → C Gather feedback. Add B Travel plans and C Weekly notes as separate roots. Save Work (A+C), Personal (B+C), Together (A+B) and Empty space. Include BB's implicit personal project in Home only.

## Integration results

Enable Session Groups 0.5.0 in active project mode. Match Draft illustrations in Review and Weekly notes in Notes. Expand both. Count reachable links including grouped ones. Hidden native copies do not count.

| Mode | All reachable | Draft illustrations | Weekly notes |
| --- | ---: | --- | --- |
| Home | 5 | 1 grouped | 1 grouped |
| Work | 4 | 1 native | 1 grouped |
| Personal | 2 | 0 | 1 grouped |
| Together | 4 | 1 grouped | 0 |
| Home | 5 | 1 grouped | 1 grouped |

Repeated the round trip from the Rail while the other window stayed on Travel plans in Personal. The isolated A, B and A+B filter probe also gave 1/0/1. With 0.4.0 it gave 1/1/1. Session Groups can group a child under its own project only when that header exists. Disabling it restored ordinary rows. Switching providers, including Top list, removed the filter on partial pairs. Disabling Multispace restored five reachable rows and normal thread navigation. Re-enabling restored all definitions.

## Scenario evidence

Each row names scenarios from the corresponding capability. Run the linked tests with `npm test`. The browser observations below supplement those tests.

### Project spaces

| Scenarios | Evidence |
| --- | --- |
| Overlapping collections, New and implicit projects, Last member disappears | [Membership](../tests/membership.test.ts) checks stable IDs, ordering, worktree duplication and recreation under a new ID. [Navigation](../tests/navigation.test.ts) rejects missing recall. |
| Shared updates, Removing membership | Marked Weekly notes unread, pinned, renamed and archived it. Personal and Home reflected the same ID. Undo restored it. Membership tests cover removing only one reference. |
| Three projects in one tree, Only descendant projects are selected, Overlapping project selections, BB changes the parent | Membership and [scope](../tests/scope.test.tsx) cover pins and 75 combinations of mode, project set and focus. Reparenting and detaching Draft illustrations moved the whole branch. |

### Space navigation

| Scenarios | Evidence |
| --- | --- |
| Enable both providers, Partial provider selection, Disable and re-enable | [Provider mounts](../tests/providers.test.tsx), [Rail](../tests/rail.test.tsx) and integration results above. |
| Enter from another page, Keyboard and compact access, Return to Home | Entered Work from Settings and Automations. One current indicator. Enter at 390 px closed the drawer. Home twice retained the current eligible thread. |
| Keep a shared conversation, Keep a descendant of a shared root | Shared focus survived a switch. A draft in Draft illustrations survived Work → Together. [Destination tests](../tests/navigation.test.ts) check priority. |
| Restore a different conversation, Recall follows the root, No eligible destination | ID-based SDK fixtures include missing, archived and hidden targets outside list input. Work restored the child. Personal restored Travel plans in the focused split and preserved the other pane. Empty space opened compose. |
| Independent windows, Restart BB | Temporarily switched the list provider and back. Work and Personal recovered separately. Restarted the container with its original database. Two fresh windows opened Home with the four definitions and no remembered destination. |
| Navigate outside the active space, Membership changes under an open thread | Quick palette opened Travel plans in Home and Work recalled its previous thread. Followed a link to Shared. Rail tests supply post-creation BB context. Removing A or detaching the focused child resolved to compose. Deleting Work returned both windows to Home. |
| Rapid switching, Lookup or navigation fails | Destination tests delay the first lookup, reject reads and simulate a refused route. The Rail test also covers a failed independent fetch across providers. |

### Space settings

| Scenarios | Evidence |
| --- | --- |
| Organize the Rail, Empty collection, Invalid edit, Cancel or confirm deletion | [Editor](../tests/editor.test.tsx), Rail and scope tests. Saved four spaces and followed the empty view's settings action. |
| Successful save and reload, Concurrent edit, Invalid or unauthorized request | [Storage](../tests/storage.test.ts) covers isolation, validation and concurrent writes. Observed conflict and reload with two windows, live edits and deletion. |
| Storage write fails, Corrupt or unavailable settings, Unavailable reference, Temporary interruption | Editor and [synchronization](../tests/synchronization.test.tsx) cover retained drafts, validation failure, removal, retry and reconnect. |

### Space thread list

| Scenarios | Evidence |
| --- | --- |
| Home comparison, Activity in a cross-project tree, Excluded activity | Scope tests exercise all three modes, hidden groups, collapse, pins and unread inputs. Compared Home to bundled rows. [Layout](../tests/layout.test.ts) and [preferences](../tests/preferences-sync.test.ts) cover shared state. |
| Session Groups enabled, Session Groups and cross-project descendants | Integration matrix above. Checked repeated updates, scroll, missing insertion target and recovery, archive preview cancellation and restoration with the companion disabled. |
| Visit and manipulate a row | Opened a split, renamed, pinned and moved Weekly notes into Sprint in chronological mode. One Move to section item. Scope tests compare persisted pin order with Home. |
| Keyboard traversal and range selection | Number 2, next and previous opened child, grandchild and child. Shift selection offered Archive 3 threads. Switching cleared it. Scope tests include a virtual placeholder and two B children under different roots. |
| Cascading action | Collapsed Plan the launch. BB counted two hidden descendants. Cancel left all intact. Archive and Undo restored all three after expansion. |
| Create from a group, Cancel creation | Scope tests inspect native worktree, pinned and custom section compose arguments. Work opened its project checkout. Leaving without submitting kept the same five threads and definitions. |
| Sparse results, Archived child arrives before its root, Root lookup fails temporarily, Exhausted archive, Failed or stalled load | [Page tests](../tests/pages.test.tsx) and scope tests simulate cumulative pages, late failure, no progress, omitted parent, retry and exhaustion. |
| Layout service unavailable | Blocked the preferences read, confirmed recovery with Retry. Preference tests verify no fallback writes. |

## Native project creation

Tested the local change on a separate BB 0.52.0 server in Docker with two Chrome contexts and synthetic folders. No message was sent.

- **Add from an empty space and leave compose.** Work gained Epsilon immediately. Personal in the other window stayed empty. No thread was created.
- **Reuse or cancel.** Closing the native dialog in Personal and then choosing the existing Epsilon folder made no membership requests. Creating Zeta in Home made none either.
- **Independent windows and persistence.** Concurrent additions put Eta in Work and Theta in Personal. Both windows returned to Home on reload. The saved project IDs were intact and selecting Personal opened compose for Theta.
- **Save interrupted.** Blocking only the membership RPC for Kappa showed a notice directing the user to Multispace settings. Home retained Kappa and Work did not gain it.
- **List and synchronization.** With project grouping and empty projects visible, Lambda appeared immediately in Work and Home. The other window showed only Theta until switching to Work, where it also showed Lambda.

The Rail's route-bound composer returned a null project ID in this build. The active composer exposed the selected ID. The [adapter tests](../tests/assignment.test.tsx) simulate late delivery, provider loss and a failed save. [Storage tests](../tests/storage.test.ts) cover target deletion, access checks, repeat delivery and preserved edits. The desktop OS folder chooser and clients without HTTP status in resource timing were not exercised.

## Limits

The isolated server had no agent credentials. Synthetic threads can report provisioning errors and HTTP 409 for storage location with either provider. No live agent prompt was submitted. Post-creation routing, paging failures, virtual rows and stored pin reordering use controlled fixtures. Pointer drag across a large real archive and full visual parity for every metadata combination remain unverified. Session Groups emitted a menu trigger class warning in Chrome. It did not prevent grouping or the tested actions. Experimental BB slots and upstream list changes require renewed comparison on upgrades.
