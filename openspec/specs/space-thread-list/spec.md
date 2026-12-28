# space-thread-list Specification

## Purpose

Preserve the behavior of BB Home when the user narrows the available projects to a space.

## Requirements

### Requirement: Home list parity

The list SHALL match BB Home for the same eligible input and display preferences in project, chronological and machine modes. Only eligible rows from trees rooted in selected projects SHALL contribute to thread ordering, status summaries, keyboard targets and selection in a space. A descendant SHALL NOT add its own project to the space.

#### Scenario: Home comparison
- **WHEN** the user compares Home with the bundled list using the same data and preferences
- **THEN** project order, empty projects, sort direction, sections, worktree groups, nesting, Pinned, More, collapse and read-status grouping match
- **AND** rows retain BB titles, draft, activity and unread indicators, provider icons and configured metadata

#### Scenario: Activity in a cross-project tree
- **GIVEN** Work includes A and excludes B
- **WHEN** a child in B under a root in A becomes unread or pinned
- **THEN** Work reflects its activity and pin under BB's normal rules, including collapsed summaries
- **AND** Work gains no separate project group for B

#### Scenario: Excluded activity
- **WHEN** a pinned or unread thread belongs to a tree rooted outside Work even though the thread's own project is in Work
- **THEN** no row, badge, collapsed activity summary or More entry in Work reflects that thread in any organization mode
- **AND** Home still reflects the update

#### Scenario: Session Groups enabled
- **GIVEN** Session Groups runs in its supported active project view
- **WHEN** the user switches between spaces with a shared project
- **THEN** matching groups remain usable in included projects without duplicate native rows or excluded project groups
- **AND** disabling Session Groups restores ordinary rows in the same scope

#### Scenario: Session Groups and cross-project descendants
- **GIVEN** a child from B under a root in A matches a Session Groups rule
- **WHEN** the user switches between spaces containing only A, only B and both projects
- **THEN** the eligible child is reachable once in the first and third spaces and absent in the second
- **AND** grouping cannot introduce an excluded tree or duplicate a native row

### Requirement: Native list interactions

Eligible rows SHALL retain BB's normal navigation, shortcuts, split opening, menus, selection, drag ordering and lifecycle actions. A space switch SHALL clear obsolete selections. BB SHALL retain control of the affected threads and confirmations.

#### Scenario: Visit and manipulate a row
- **WHEN** the user opens a row in a split, renames it, moves it to a section or reorders a pin
- **THEN** the same BB actions and ordering rules as Home apply and all matching views reflect the resulting BB state

#### Scenario: Keyboard traversal and range selection
- **GIVEN** an included tree and an excluded tree both have children from B
- **WHEN** the user scrolls through virtualized rows, uses numbered or next and previous shortcuts, or selects a range
- **THEN** each operation targets only visible eligible rows in BB order and a prior space's selection cannot enter a bulk action

#### Scenario: Cascading action
- **WHEN** a user requests archive or deletion on a parent with cross-project descendants hidden by collapse or display filters
- **THEN** BB's normal confirmation covers the full affected tree, including descendants absent from the displayed rows
- **AND** cancellation leaves the tree unchanged and confirmed actions retain BB's applicable undo behavior

### Requirement: Thread creation in context

Creation from a list group SHALL open native compose with the same project, environment and placement defaults as BB Home for that group. The global new-thread control SHALL remain available with BB's ordinary project picker. Successful project creation SHALL take effect independently of sending a message.

#### Scenario: Create from a group
- **WHEN** the user starts a conversation from an included project, environment, pin group or custom section
- **THEN** BB receives that group's normal creation context and a resulting member thread appears under the current list rules

#### Scenario: Cancel creation
- **WHEN** the user dismisses compose without submitting and without creating a project
- **THEN** the switch and creation attempt have created no conversation and changed no membership

#### Scenario: Leave compose after adding a project
- **WHEN** the user adds a new project from Work through the native picker and leaves compose without sending
- **THEN** the new project remains a member of Work and no thread was created

#### Scenario: Reuse or cancel
- **WHEN** the user picks an existing project, selects a folder BB already uses, cancels the add dialog or BB fails to create the project
- **THEN** memberships remain unchanged and the native controls retain their usual behavior

### Requirement: Complete results and recoverable loading

The list SHALL honor active and archived filters and distinguish loading, confirmed emptiness and failed reads. It SHALL keep looking through available pages until at least one match, exhaustion or failure, including when the user requests more. A change of scope SHALL invalidate outstanding results for the former view.

#### Scenario: Sparse results
- **WHEN** the first page contains only threads rooted outside the space and a later page contains an eligible thread
- **THEN** the list shows progress and finds that thread without requiring a click on an apparently empty list
- **AND** additional matching pages remain reachable without duplicate rows

#### Scenario: Archived child arrives before its root
- **GIVEN** an archived child in B belongs to a tree rooted in A
- **WHEN** the child arrives before its root or the root is outside the chosen lifecycle filter
- **THEN** membership still follows A, with no temporary entry in a B-only space
- **AND** resolving the root does not force a filtered parent into the list or duplicate the child on later pages

#### Scenario: Root lookup fails temporarily
- **WHEN** BB cannot resolve a required ancestor because of a temporary error
- **THEN** the space offers retry without assigning the unresolved branch to its own project or reporting a confirmed empty result
- **AND** a successful retry includes the branch only if its root project belongs to the current space

#### Scenario: Exhausted archive
- **WHEN** archived-only results have been exhausted without a match
- **THEN** the space shows a confirmed empty result and no active rows or further paging action

#### Scenario: Failed or stalled load
- **WHEN** BB fails to return list data or reports another page without advancing
- **THEN** loading stops with an error and retry, without presenting failure as an empty space or exposing unfiltered rows
- **AND** retry resumes in the current scope and ignores stale responses

#### Scenario: Layout service unavailable
- **WHEN** the bundled layout service cannot be read
- **THEN** the user sees the problem and can retry while the scoped list uses the last confirmed layout or BB defaults without overwriting stored preferences
