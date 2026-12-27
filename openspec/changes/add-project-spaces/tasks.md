# Tasks

Work one scenario at a time. For each observable change run its smallest failing test, confirm the intended failure, implement the behavior, run the focused regression checks and then mark the task complete. Use disposable BB data for integration checks.

## 1. Standalone providers

- [x] 1.1 Set up the plugin package, pinned SDK, build and test toolchain. Verify a clean locked install, type check, lint, test and build without changes to BB.
- [x] 1.2 Adapt the upstream Rail with its New thread header under a unique plugin identity. Test that search, badges, More, settings and customization still work.
- [ ] 1.3 Package the upstream list and required registry UI with attribution. Verify `bb plugin types --check .` and `bb plugin build` resolve without a BB source checkout.
- [ ] 1.4 Test both providers on disposable BB against the bundled pair. Confirm the full Home list and ordinary route transitions work before introducing filtering.
- [ ] 1.5 Test partial selections including Top list and temporary panel unmounts. Verify an unmatched pair cannot indicate a scoped list and the settings hint explains recovery.
- [ ] 1.6 Document setup, source revision, vendored changes and rollback. Follow the steps on a clean profile and confirm the bundled pair remains selectable.

## 2. Project membership

- [ ] 2.1 Test overlapping collections by BB project ID. Verify a rename and second worktree preserve one shared member.
- [ ] 2.2 Cover new and implicit personal projects. Verify Home includes them and named spaces require explicit membership.
- [ ] 2.3 Remove access to the last member and recreate its name with a new ID. Verify the space stays empty and the old target cannot be recalled.
- [ ] 2.4 Remove a shared project from one space. Verify only trees rooted there leave that space, with BB records and membership elsewhere unchanged.
- [ ] 2.5 Test a pinned root in A, child in B and grandchild in C. Verify A alone includes the full eligible tree without unrelated B or C roots.
- [ ] 2.6 Verify B and C without A exclude the entire tree, even when a descendant is pinned. Check Home and overlapping spaces for duplicates and unchanged BB links.
- [ ] 2.7 Move a branch to another root and then detach it in BB. Verify all descendants follow the new root after each update.
- [ ] 2.8 Document root-based membership and tree examples in the user guide and check them against the synthetic fixtures.

## 3. Space settings

- [ ] 3.1 Implement versioned, user-scoped reads and atomic saves. Test reload, isolation by server and user, and absence of thread content in storage.
- [ ] 3.2 Test invalid RPC requests and unauthorized references. Verify refusal leaves the entire previous revision intact.
- [ ] 3.3 Test stale concurrent saves and verify a conflict offers reload without overwriting newer edits.
- [ ] 3.4 Build the settings editor for names, icons, membership and ordering. Test a rename and reorder retain stable space identity.
- [ ] 3.5 Save an empty space and verify it remains selectable with a route back to membership editing.
- [ ] 3.6 Reject blank, reserved and duplicate names. Test field feedback and unchanged saved values.
- [ ] 3.7 Test cancellation and confirmation of removal. Verify Home stays fixed and deleting a space preserves all BB data.
- [ ] 3.8 Simulate a failed write and verify that a retained draft can be retried without false success.
- [ ] 3.9 Test corrupt or unavailable initial state. Verify Home and reload remain usable without writing empty defaults.
- [ ] 3.10 Test a confirmed missing reference. Verify an unavailable membership can be removed without revealing restricted project details.
- [ ] 3.11 Reconcile revisions across windows and after reconnect. Simulate an interrupted refresh and verify saved memberships survive.
- [ ] 3.12 Document the editor and recovery actions. Reproduce save, conflict and reload from the guide.

## 4. Scoped thread list

- [ ] 4.1 Connect the bundled layout preferences and change notifications. Test parity with Home for sort, group, collapse, metadata and visibility settings.
- [ ] 4.2 Simulate unavailable layout preferences. Verify retry and fallback do not overwrite saved options.
- [ ] 4.3 Resolve roots before building project buckets, grouping, reveal and selection. Repeat the three modes, five project sets and five active-thread cases with independently expected root-based IDs. Verify original project IDs are preserved.
- [ ] 4.4 Test unread and pinned descendants in included and excluded trees. Verify only included activity contributes to rows, More and collapsed summaries, with no extra project header.
- [ ] 4.5 Test shared read, pin and archive changes across spaces. Verify one BB conversation and consistent state after each action.
- [ ] 4.6 Exercise sparse pages with active, archived and combined filters. Verify progress through excluded pages and deduplicated load-more results.
- [ ] 4.7 Test confirmed archive exhaustion and empty membership. Verify an empty result without redundant fetching.
- [ ] 4.8 Test failed and non-advancing pages, retry and late responses. Verify termination and no inclusion of rows from the previous space.
- [ ] 4.9 Verify keyboard traversal, range selection and bulk actions across virtualized trees with children from the same project but different root projects. Test clearing an old selection on switch.
- [ ] 4.10 Verify native split, rename, section move and pin ordering against Home. Check that the Move action appears only once.
- [ ] 4.11 Test lifecycle confirmation with a collapsed cross-project descendant on disposable data. Verify BB's affected count, cancellation and applicable undo.
- [ ] 4.12 Test group-specific thread creation. Verify BB receives the expected project, environment and placement defaults.
- [ ] 4.13 Cancel native compose and verify no thread, message or membership mutation.
- [ ] 4.14 Test Session Groups in an active project view with a shared project. Check grouping, masking and restoration without duplicate rows when disabled.
- [ ] 4.15 Test a child matching Session Groups with only the root project, only the child project and both selected. Expect one, zero and one reachable instances respectively.
- [ ] 4.16 Load an archived child before its root and with the root filtered out. Verify membership across pages without forcing excluded rows into view.
- [ ] 4.17 Fail an ancestor lookup and retry. Verify no premature empty result, incorrect root assignment or stale response after a switch.
- [ ] 4.18 Document global search, creation defaults, shared actions and cross-project cascades. Verify the examples against the bundled list.

## 5. Space navigation

- [ ] 5.1 Render saved space icons beneath Home in order. Test one click from Settings and from a plugin panel with exactly one current indicator.
- [ ] 5.2 Test accessible names, keyboard activation and compact drawer dismissal against native controls.
- [ ] 5.3 Return to Home twice. Verify all projects return and the current eligible thread stays open without duplicate navigation.
- [ ] 5.4 Keep the current shared thread ahead of stored recall. Test an open child whose root alone is shared, including draft continuity and subsequent destination memory.
- [ ] 5.5 Restore a remembered child beyond the loaded page by its own ID when the root project qualifies. Reject recall when only the child's project qualifies. Verify other split panes stay open.
- [ ] 5.6 Test first use, stale IDs, inaccessible threads and archive eligibility. Verify default compose selection and no automatic submission.
- [ ] 5.7 Test independent selections and last threads in two windows across a provider remount. Restart BB and verify both windows open Home with saved definitions and cleared recall.
- [ ] 5.8 Open a thread via search, link and creation. Verify Home follows a destination rooted outside the space and an included descendant keeps the active space.
- [ ] 5.9 Change root membership or reparent the focused thread. Verify destination resolution and return to Home on active space deletion in all affected windows.
- [ ] 5.10 Race two selections. Verify only the latest can commit list, route and indicator.
- [ ] 5.11 Simulate failed root lookup and navigation. Verify retry preserves the prior confirmed view and destination memory.
- [ ] 5.12 Document and reproduce switching, shared-thread precedence and the limits of per-window memory.

## 6. Integration and review evidence

- [ ] 6.1 On disposable BB, run a complete Home, Work, Personal and Home round trip across two windows with live updates and Session Groups. Record observed differences and residual risks.
- [ ] 6.2 Disable and re-enable on the same profile. Confirm the original Rail and list function independently and saved spaces return.
- [ ] 6.3 Run strict OpenSpec and CI policy checks plus lint, type, build and application tests. Map each scenario to passing evidence or a documented gap for review.

## Workflow follow-up

- After review, verify all scenarios manually, sync and archive this change, and update the capability index with verified links in the same PR.
- Validate the resulting baselines and follow the repository's separate archive commit, approval and merge rules.
