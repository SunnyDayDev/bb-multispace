# space-navigation Specification

## Purpose

Switch the current BB Home view from the Rail while preserving each window's conversation context.

## Requirements

### Requirement: BB provider integration

Multispace SHALL support selection through BB's Rail and thread list provider controls without modifying BB or overriding user preferences. Space switching SHALL require both providers. The bundled providers SHALL remain available for rollback.

#### Scenario: Enable both providers
- **WHEN** BB resolves both providers to Multispace
- **THEN** the user can switch spaces while keeping BB's existing New thread header, search, destinations, badges, More, customization and Settings controls

#### Scenario: Partial provider selection
- **WHEN** Home uses only one Multispace provider, including a different navigation layout
- **THEN** Multispace applies no space restriction, claims no active space and explains the required provider choices in its settings
- **AND** BB's selected providers remain unchanged

#### Scenario: Disable and re-enable
- **WHEN** the user disables Multispace with the bundled providers available
- **THEN** BB can show its original navigation and list with all accessible projects
- **AND** re-enabling both Multispace providers restores the saved definitions

### Requirement: One-click Home modes

The Rail SHALL show an accessible button for each space immediately below Home in saved order. One activation SHALL open the chosen Home view in the current window without an intermediate panel. Home SHALL clear the project restriction.

#### Scenario: Enter from another page
- **WHEN** the user clicks Work while viewing Settings or a plugin panel
- **THEN** Work opens directly in the normal BB conversation or compose area and only Work is marked current among Home and the spaces

#### Scenario: Keyboard and compact access
- **WHEN** the user focuses a space button by its accessible name and activates it by keyboard in a compact drawer
- **THEN** it has the same result as a click and BB's usual drawer dismissal applies

#### Scenario: Return to Home
- **WHEN** the user selects Home from a space and then selects Home again
- **THEN** the full list and Home indicator remain active without reopening the current eligible conversation or creating a thread

### Requirement: Per-window conversation recall

Each window SHALL remember the last focused thread per space. On selection it SHALL prefer the current eligible thread, then the destination's eligible remembered thread, then native compose. For a named space, the tree's root project MUST belong to the space. The target itself MUST be accessible, non-deleted and non-hidden. An archived thread is eligible only when archives are included.

#### Scenario: Keep a shared conversation
- **GIVEN** Work and Personal include Shared and Personal remembers another thread
- **WHEN** the user switches from an open Shared conversation in Work to Personal
- **THEN** that conversation stays open with its draft intact and becomes Personal's last thread

#### Scenario: Keep a descendant of a shared root
- **GIVEN** Work and Research include project A and only Work includes B
- **WHEN** the user switches from Work to Research while reading a thread in B under a root in A
- **THEN** the same child stays open and becomes Research's last thread

#### Scenario: Restore a different conversation
- **WHEN** the current tree's root project is excluded and the destination has an eligible last thread beyond the loaded page
- **THEN** BB opens that exact thread in the focused pane and other split panes stay open

#### Scenario: Recall follows the root
- **GIVEN** a space containing only A remembers a child in B under a root in A
- **WHEN** the user returns with no eligible current thread
- **THEN** BB restores the child even if its parent is on another page
- **AND** a space containing only B cannot keep or recall that child while its root remains in A

#### Scenario: No eligible destination
- **WHEN** the destination has no remembered thread or BB confirms that it is missing, inaccessible or outside the current membership
- **THEN** BB opens native compose with the first available member in BB order when one exists, otherwise the ordinary empty compose screen
- **AND** no thread is created or prompt submitted by the switch

#### Scenario: Independent windows
- **WHEN** the user switches to Work and opens a thread in one window
- **THEN** another window keeps its own selection and remembered threads
- **AND** temporarily remounting the providers in either window preserves its own selection and recall

#### Scenario: Restart BB
- **WHEN** BB restarts after two windows used different spaces
- **THEN** each reopened window starts on Home with the saved space definitions
- **AND** neither window restores the previous space selection or its last-thread history

### Requirement: Resolve navigation changes safely

Multispace SHALL honor explicit BB navigation and the latest space selection, and SHALL report failed switches without recording a failed destination as visited.

#### Scenario: Navigate outside the active space
- **WHEN** the user opens a thread whose root project is outside Work through global search, a link or thread creation
- **THEN** Home becomes active and the requested thread opens without changing Work's membership or remembered thread

#### Scenario: Membership changes under an open thread
- **WHEN** an edit removes the active tree's root project from the space or BB moves the thread under a root outside the space
- **THEN** the list updates and the space resolves a destination using the same recall rules without closing other panes

#### Scenario: Rapid switching
- **WHEN** a Work lookup completes after the user has selected Personal
- **THEN** Personal retains the indicator, list and destination, and the late result cannot redirect the window

#### Scenario: Lookup or navigation fails
- **WHEN** BB temporarily cannot resolve a destination's root, verify the target or open it
- **THEN** the previous confirmed view stays usable, the user sees a retry action, and the remembered thread is retained

### Requirement: Space buttons in the Rail

When space buttons are available, the Rail SHALL enclose Home and the named spaces in one rounded frame matching the normal inactive icon color in the current theme. Other destinations SHALL remain outside the frame. The current view SHALL retain its own selection indicator.

#### Scenario: Identify spaces in both themes
- **WHEN** a user switches between Home and named spaces in the light or dark theme
- **THEN** the frame encloses only Home and the space buttons in saved order
- **AND** its color matches the ordinary inactive icons while only the current button is highlighted

#### Scenario: No visible spaces
- **WHEN** the user has no named spaces or space switching is unavailable
- **THEN** Home remains usable without a frame and the other destinations keep their usual order
