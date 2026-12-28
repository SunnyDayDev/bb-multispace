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

### Requirement: Visual space icon picker

Settings SHALL display the selected Rail icon and an inset downward chevron with visible padding on both sides of the control. The picker SHALL present named, keyboard-accessible icon choices and preserve the existing draft and save behavior.

#### Scenario: Preview a different icon
- **WHEN** a user opens the picker for a space with the Folder icon and selects Star
- **THEN** the choices and the closed control display actual symbols without visible icon identifiers
- **AND** the closed control previews Star with a gap between the chevron and the right edge
- **AND** only that space's draft icon changes until Save spaces is used

#### Scenario: Dismiss without editing
- **WHEN** the user opens the picker by keyboard and presses Escape without choosing an icon
- **THEN** the picker closes with the original icon and draft intact
- **AND** the selected icon remains identifiable by its accessible name

### Requirement: Expanded icon collection

Settings SHALL offer 48 distinct built-in BB icons, including all eight original choices. All choices SHALL remain reachable in a short window and the saved symbol SHALL match the Rail.

#### Scenario: Save a new icon alongside existing selections
- **GIVEN** a user has spaces with previously supported icons
- **WHEN** the user chooses a new icon for one space, saves and reloads BB
- **THEN** the editor and Rail show that symbol for the edited space
- **AND** other spaces retain their original icons

#### Scenario: Reach the last choice in a short window
- **WHEN** the icon collection exceeds the available height
- **THEN** the user can scroll vertically to select the last icon without horizontal scrolling
- **AND** dismissing the picker without a selection preserves the draft

### Requirement: Save an automatic addition

Multispace SHALL durably add the new project once to the user's original space, preserve unrelated edits, and report failed membership writes independently of project creation.

#### Scenario: Another window edits settings
- **WHEN** another window saves a rename or an unrelated membership while a project is being added
- **THEN** the new membership and the other saved edits survive reload and synchronize to the user's windows
- **AND** repeated confirmation creates no duplicate or extra revision

#### Scenario: Target is gone or unavailable
- **WHEN** the original space is deleted or the new project becomes unavailable before the addition can be saved
- **THEN** no space is recreated or substituted and the saved collection stays intact
- **AND** the user receives a failure notice

#### Scenario: Save interrupted
- **WHEN** BB creates the project but Multispace cannot save its membership
- **THEN** the user can still find the project in Home and receives guidance to add it through Multispace settings
- **AND** no unconfirmed membership appears
