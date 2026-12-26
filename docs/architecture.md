# Architecture and design questions

## Intent

People working on unrelated topics should be able to switch between independent project collections in BB. For example, a work space and a personal space would each expose the familiar thread list for their own projects. A person should not have to maintain a second copy of their conversations.

This describes the design goal. No runtime, persistence format or integration strategy has been selected.

## Vocabulary and boundaries

| Term | Meaning in this project |
| --- | --- |
| Home | The default BB view whose list behavior is the reference for comparison. |
| Space | A proposed named view with its own set of BB projects. Independence here concerns organization. It gives no access-control guarantee. |
| Membership | The relationship between a space and a BB project. Whether a project can belong to several spaces is open. |
| Project | A project identified by BB. A checkout or worktree is an execution context for a project. |
| Thread | A BB conversation, also called a chat or session in the product brief. BB owns its history and lifecycle. |

## Design constraints

Keep membership and visibility rules independent of BB UI components and storage. Describe observable rules in [capability specs](../openspec/README.md) before implementing them. Keep host data access, navigation, persistence and error translation behind adapters. Validate persisted values and host references at these boundaries. Filtering a view must respect existing BB permissions.

The BB plugin guide describes the bundled `thread-list` plugin and an exclusive `experimental_threadList` slot. Replacing the list could lose native interactions. Explore whether the installed SDK can scope the bundled list directly before considering a replacement. Check the actual SDK and compare behavior with Home on synthetic projects. Include ordering, pinning, sections, unread state, navigation and thread creation in that comparison.

## Questions for exploration

- Does Home remain an all-project view? What happens to new projects and threads without a project?
- Can the same project appear in two spaces? What happens to the active thread when switching to a space that excludes it?
- Where do membership and the current selection live across windows, devices and restarts?
- How should deleted projects, unavailable host data and invalid saved state appear? What remains usable if the plugin is disabled?

Document decisions here when verified. The current Node.js and npm setup supports development tools only.
