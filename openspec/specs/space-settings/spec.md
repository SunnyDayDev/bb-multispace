# space-settings Specification

## Purpose

Let users manage their space definitions safely across BB clients connected to the same server.

## Requirements

### Requirement: Manage spaces

The plugin settings SHALL let the user create, rename, reorder and delete spaces, choose each icon and edit memberships from available BB projects. Home SHALL remain fixed. Saving SHALL preserve the identity of edited spaces.

#### Scenario: Organize the Rail
- **WHEN** the user creates Work and Personal, selects their icons and projects, then renames and reorders them
- **THEN** the Rail reflects the saved names, icons and order below Home
- **AND** renaming a space retains its memberships and remembered thread

#### Scenario: Empty collection
- **WHEN** the user saves a named space with no projects
- **THEN** it remains selectable with an empty list and a way to edit its membership

#### Scenario: Invalid edit
- **WHEN** the name is blank, duplicates another trimmed name ignoring case, or equals Home ignoring case
- **THEN** the editor identifies the name error and leaves the saved collection unchanged

#### Scenario: Cancel or confirm deletion
- **WHEN** the user requests deletion and cancels
- **THEN** the space remains unchanged
- **WHEN** the user confirms deletion
- **THEN** the space and its recall entry disappear, any window using it returns to Home, and BB projects and conversations remain intact

### Requirement: Durable and isolated settings

Saved definitions SHALL survive restarts and synchronize between the same user's windows on one BB server. Only that user's validated changes SHALL be accepted. A failed or stale write SHALL leave the last confirmed collection intact.

#### Scenario: Successful save and reload
- **WHEN** one window saves a change
- **THEN** another connected window of the same user receives it, and reopening BB shows the saved collection
- **AND** a different user or server does not inherit it

#### Scenario: Concurrent edit
- **WHEN** a second editor submits an older revision
- **THEN** the newer collection survives and the editor reports a conflict with an option to reload

#### Scenario: Invalid or unauthorized request
- **WHEN** a save requests an unknown icon, duplicate space identity, malformed membership, another user's collection or a newly unavailable project
- **THEN** the entire save is refused with a validation or access error and no partial changes

#### Scenario: Storage write fails
- **WHEN** a valid save fails before confirmation
- **THEN** the editor keeps the draft, reports the failure and offers retry without announcing success

### Requirement: Recover saved spaces

Multispace SHALL distinguish unreadable settings from an empty collection and unavailable project references from a failed BB project lookup. Recovery SHALL preserve the last confirmed data until a valid edit is saved.

#### Scenario: Corrupt or unavailable settings
- **WHEN** saved definitions fail validation or cannot be read at startup
- **THEN** Home remains usable, the settings page reports the problem and offers reload, and no empty replacement is saved

#### Scenario: Unavailable reference
- **WHEN** a successful refresh confirms that a saved project is unavailable
- **THEN** the editor indicates the missing membership without exposing restricted project details and allows its removal

#### Scenario: Temporary interruption
- **WHEN** a refresh fails and later succeeds after reconnection
- **THEN** the editor indicates the interruption, retains saved membership and reconciles the latest confirmed definitions on recovery
