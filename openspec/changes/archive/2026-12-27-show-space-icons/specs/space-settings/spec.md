# Space settings delta

## ADDED Requirements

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
