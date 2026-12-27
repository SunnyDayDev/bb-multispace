# Show space icons in settings and group them in the Rail

## Why

People choosing a space icon see an internal name such as Folder and a chevron against the edge of the field. They need to recognize the same symbol they will see in the Rail.

## What Changes

- Show the current icon beside an inset chevron.
- Expand the eight choices to 48 built-in BB icons, show them in a scrollable grid and retain accessible names and keyboard control.
- Frame Home and visible space buttons together in the normal icon color to distinguish them from other destinations.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `space-settings` covers the visual icon picker and dismissal without editing.
- `space-navigation` covers the group frame and the unframed Home state.

## Impact

[Beads](../../../../.beads/README.md) issue `bb-multispace-eu0` affects the settings editor, Rail and tests. The editor and server share the expanded icon list. Existing selections, the storage format, navigation actions and save workflow stay unchanged.
