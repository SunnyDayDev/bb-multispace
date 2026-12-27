# Project spaces in BB Home

## Why

People who switch between unrelated projects see their conversations together in BB Home. Moving project groups into More leaves pinned threads visible and does not scope chronological or machine views.

## What Changes

- In plugin settings, let users choose each space's name, icon, set of BB projects and button order. Spaces can overlap. Home continues to include every accessible project.
- Put one button per space directly below Home in the Rail. One click changes the Home view, including from another BB page.
- Keep the selected space and last thread per space independent in each window. Keep a shared thread open when possible. Otherwise return to the destination's last eligible thread or open BB's new-thread screen. After restart, begin on Home with saved space definitions.
- Use the root thread's project for the entire tree, including descendants from other projects. Apply this rule to the list, pins, sections, unread indicators, archived pages, keyboard targets and conversation recall. BB permissions and display filters still apply.
- Keep BB's conversations and actions shared across spaces. Removing a space never removes a BB project or thread.

## Capabilities

### New Capabilities

- `project-spaces` defines membership, visibility, shared state and cross-project relationships.
- `space-settings` covers editing, saving, synchronizing and recovering space definitions.
- `space-navigation` covers the Rail, provider selection, switching and last-thread recall.
- `space-thread-list` covers the scoped Home list, its interactions and data recovery.

### Modified Capabilities

None. This is the first product change in the repository.

## Impact

Track this work in local Beads issue `bb-multispace-s1c` (see [tracker instructions](../../../../.beads/README.md)). A standalone plugin will adapt BB's Rail and Thread list through the two provider slots. It will require ongoing compatibility checks against BB and Session Groups. Users can return to the bundled providers without rebuilding BB.

The scope excludes a separate chat screen, changes to BB itself, access controls, filtering global search or the global project picker, replacing Top list, a new CLI and any external sync service. The [design](design.md) records the observed BB baseline, proposed defaults and remaining verification work.
