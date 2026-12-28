# project-spaces Specification

## Purpose

Define which BB projects and conversations belong in each Home view while preserving a single shared history.

## Requirements

### Requirement: Home and project membership

Home SHALL include all projects available to the user. Each named space SHALL include exactly its selected available BB projects. A successful native project creation in a named space SHALL automatically select the new project in that space alone. Membership SHALL follow project identity across renames, checkouts and worktrees.

#### Scenario: Overlapping collections
- **GIVEN** Work includes A and Shared, and Personal includes B and Shared
- **WHEN** the user renames Shared and opens a second worktree
- **THEN** the same project remains a single member of both spaces under its new name
- **AND** Home includes A, B and Shared

#### Scenario: New and implicit projects
- **WHEN** BB adds a project from Home, outside Multispace or with only one provider active, or adds a top-level conversation in its implicit personal project
- **THEN** Home includes it under BB's usual rules
- **AND** only spaces explicitly containing that project include it

#### Scenario: Last member disappears
- **WHEN** BB confirms that the only member was deleted or access was lost
- **THEN** the space stays empty and no same-named replacement takes its place
- **AND** the unavailable project's threads cannot be recalled through the space

#### Scenario: Add from an empty space
- **GIVEN** Work is empty and active in one window and Personal is active in another
- **WHEN** the user creates a project from Work through BB's native project picker
- **THEN** Work immediately includes the project once and Home also includes it
- **AND** Personal remains selected in the other window with its original membership

#### Scenario: Unrelated or ambiguous updates
- **WHEN** a project appears through sync, a reload or a creation that cannot be attributed to this window and space
- **THEN** the window does not automatically add it to any space
- **AND** switching spaces cannot redirect a pending addition to a different space

### Requirement: Shared conversations

A thread SHALL keep its BB identity, history, read state, pin and archive state across all matching spaces. A view change alone SHALL NOT mutate the thread.

#### Scenario: Shared updates
- **WHEN** a user marks a shared thread unread, pins it and later archives it in Work
- **THEN** Personal and Home reflect each BB update under the same lifecycle filters without duplicate conversations

#### Scenario: Removing membership
- **WHEN** the user removes Shared from Work
- **THEN** trees rooted in Shared leave Work and remain unchanged in Personal and Home
- **AND** descendants from Shared under roots still included in Work stay in Work

### Requirement: Cross-project trees

A space SHALL include a thread tree exactly when it includes the project of the topmost parent. Every descendant SHALL inherit that membership regardless of depth, individual project or pin state. BB's access and display rules still apply to each row. Filtering SHALL preserve the actual projects, parent links and pins.

#### Scenario: Three projects in one tree
- **GIVEN** a pinned root in A has a child in B and that child has a child in C
- **WHEN** the user opens a space containing only A with the tree expanded and all rows eligible
- **THEN** all three threads appear once in their original hierarchy under Pinned
- **AND** unrelated roots from B and C remain outside the space

#### Scenario: Only descendant projects are selected
- **WHEN** the user selects a space containing B and C but excluding the tree's root project A
- **THEN** no part of that tree appears, even if a descendant has its own pin
- **AND** independent roots in B and C remain eligible

#### Scenario: Overlapping project selections
- **WHEN** Home or a space includes both the root and a descendant's project
- **THEN** each eligible thread appears once under BB's grouping and pin rules without a second copy in the descendant's project

#### Scenario: BB changes the parent
- **GIVEN** a branch in B with descendants in C is nested under a root in A
- **WHEN** BB moves the branch under a root in D
- **THEN** the entire branch follows D and leaves spaces that include A but exclude D
- **WHEN** BB detaches the branch as a new root
- **THEN** the branch and its descendants follow B
