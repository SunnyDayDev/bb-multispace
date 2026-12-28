# Spec Delta

## MODIFIED Requirements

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
