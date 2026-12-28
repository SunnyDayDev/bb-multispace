# Multispace setup

This release targets BB 0.52.0 and Plugin SDK 0.6.255. Use a disposable BB profile while evaluating it. The plugin runs with full BB privileges. Review the [upstream sources and adaptations](../vendor/README.md) before installation.

From the plugin directory with Node 24, npm and the BB CLI on PATH, run

```sh
npm ci --ignore-scripts
bb plugin types --check .
bb plugin build .
bb plugin install .
```

Open Settings → Appearance. Choose **Multispace Rail** for Navigation and **Multispace Thread list** for the thread list. BB's Automatic option can also select them. Both must be active in the same window. With only one selected, including when using Top list, Home shows the full list and spaces are unavailable. Multispace leaves BB's choices alone.

To roll back, select **Rail** and **Thread list** in Appearance, or disable Multispace in Plugins. Keep BB's bundled Navigation and Thread list plugins enabled. Their IDs are `navigation/rail` and `thread-list/thread-list`. No app rebuild is required. Uninstalling can delete plugin data.

Before downgrading to Multispace 0.1.0, save every space with one of its original icons (Layers, Folder, UserRound, Star, Zap, Home, Settings or PanelLeft). That version cannot read a collection containing any newer icon.

## Which projects appear

Home includes every available BB project. Named spaces can overlap. They use BB project IDs, so a rename or a second worktree keeps membership. Losing access to the last member leaves an empty space. A replacement with the same name has a different identity.

Select a space, open **New thread** and choose **New project** in BB's project picker. Adding a new folder saves the project in that space and keeps it available in Home, even if you leave without sending a message. Other windows keep their own selection. Creating from Home, cancelling the dialog or choosing an existing project leaves your spaces unchanged.

Use the settings below for existing projects, BB's implicit personal project and projects added outside the space. If BB cannot confirm the originating window or you switch away during creation, check the saved membership there. If saving fails, the project stays in Home. Add it manually in settings when the service recovers.

A whole tree follows its topmost parent. For a root in A, a child in B and a grandchild in C, selecting A includes all three eligible rows. Selecting B and C without A includes none of that tree, even with a pinned descendant. Other B and C roots still qualify. Move the child under D and its branch follows D. Detach it and the branch follows B. Moving a project out of a space leaves its BB threads and other spaces intact.

## Edit spaces

Open Plugins → Multispace → Settings. Choose **Add space** and enter a unique name. Click the icon beside the name to choose from 48 BB symbols. Scroll the grid to reach all rows in a short window. Home is reserved. Check the projects to include, move the space up or down with the arrows and choose **Save spaces**. An empty space is valid. Confirm removal and save to delete just the space.

To check concurrent editing, leave a draft open in a second window. Save a change in the first. The second keeps its draft and blocks an outdated save. Copy any edits you want to keep, choose **Reload** and reapply them to the newer version. After a failed write use **Retry**. If loading fails, use **Reload** to read the saved version again. Remove unavailable memberships before saving. Settings belong to your BB account on this server.

## Use the list

The bundled Thread list supplies layout preferences and the section move action. Change the layout as usual. Search stays global. Open a search result or follow a BB link to a different root project and Home takes over if the current space excludes that root. The same rule applies to newly created threads.

The global New thread button keeps BB's project picker. Start from a project or worktree to seed that project or environment. In chronological mode, the Pinned and custom section buttons request the corresponding placement. Leaving compose without submitting creates no conversation.

Pin, read, rename, move and archive actions update the same BB thread everywhere. Review BB's confirmation before archiving a collapsed parent. For the A → B → C example, the confirmation includes two descendants even when only the parent is visible. Cancel keeps all three. Use BB's Undo when available to reverse the action.

If you use Session Groups, upgrade to 0.5.0 or newer. Earlier versions can bring an excluded child back into the list. When only A is selected, the child in B can appear as an ordinary row because its own project has no group header.

## Switch between spaces

A rounded frame groups Home and the available spaces in the Rail. When there are no space buttons, Home appears on its own. Click a space below Home from any panel. Home restores the full list. To compare two spaces, add Shared to Work and Personal. Open a Shared thread in Work, type a draft and switch to Personal. The same draft stays open. Now open a Personal-only thread and return to Work. BB recalls the Shared thread in the focused pane and leaves other panes open.

When neither the current nor the remembered thread qualifies, BB opens compose with the first available member in BB order. Empty spaces use ordinary compose. Switching never sends a message. The last thread and selection live only in this window. Reopening BB starts on Home. If a switch fails, use the Rail retry button. If a page or parent lookup fails, retry in the list.
