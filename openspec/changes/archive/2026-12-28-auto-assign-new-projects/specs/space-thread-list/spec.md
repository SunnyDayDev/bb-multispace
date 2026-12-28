# Spec Delta

## MODIFIED Requirements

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
