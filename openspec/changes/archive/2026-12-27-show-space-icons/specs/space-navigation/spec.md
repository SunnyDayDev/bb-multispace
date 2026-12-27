# Space navigation delta

## ADDED Requirements

### Requirement: Space buttons in the Rail

When space buttons are available, the Rail SHALL enclose Home and the named spaces in one rounded frame matching the normal inactive icon color in the current theme. Other destinations SHALL remain outside the frame. The current view SHALL retain its own selection indicator.

#### Scenario: Identify spaces in both themes
- **WHEN** a user switches between Home and named spaces in the light or dark theme
- **THEN** the frame encloses only Home and the space buttons in saved order
- **AND** its color matches the ordinary inactive icons while only the current button is highlighted

#### Scenario: No visible spaces
- **WHEN** the user has no named spaces or space switching is unavailable
- **THEN** Home remains usable without a frame and the other destinations keep their usual order
