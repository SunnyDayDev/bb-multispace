# Spec Delta

## ADDED Requirements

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
