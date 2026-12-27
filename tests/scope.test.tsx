// @vitest-environment jsdom
import { cleanup, act } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { loadPluginApp, renderSlot } from "@get-bb/plugin-sdk/testing/app";
import {
  makePluginProject,
  makeSidebarThread,
} from "../vendor/thread-list/app/model/fixtures";
import { defaultPreferences } from "../vendor/thread-list/shared/preferences";
import {
  resetPreferencesSyncForTest,
  setPreferencesMirrorStorageForTest,
} from "../vendor/thread-list/app/preferences/preferences-sync";

await loadPluginApp(() => import("../app"));
const { ThreadList } = await import("../vendor/thread-list/app");
const projects = ["A", "B", "C"].map((id) =>
  makePluginProject({ id, name: id }),
);
const row = (
  id: string,
  projectId: string,
  parentThreadId: string | null = null,
) => makeSidebarThread({ id, title: id, projectId, parentThreadId });
const threads = [
  row("root", "A"),
  row("child", "B", "root"),
  row("leaf", "C", "child"),
  row("other", "B"),
];

afterEach(() => {
  cleanup();
  resetPreferencesSyncForTest();
});
async function mount(
  organizationMode,
  projectIds,
  activeThreadId,
  input = threads,
  prefs = {},
  options = {},
) {
  setPreferencesMirrorStorageForTest(null);
  const view = renderSlot(
    { component: ThreadList },
    {
      activeThreadId,
      activeProjectId: null,
      isCompactViewport: false,
      projectIds,
      experimental_scrollElement: document.createElement("div"),
      onNavigate: vi.fn(),
    },
    {
      sidebarThreads: { projects, sections: [], threads: input },
      ...options,
      rpc: {
        listPreferences: () => ({
          preferences: { ...defaultPreferences(), organizationMode, ...prefs },
        }),
        setPreference: (input) => input,
      },
    },
  );
  await act(async () => {});
  return view;
}
const visible = () =>
  [...document.querySelectorAll("a[data-sidebar-thread-id]")]
    .map((el) => el.getAttribute("data-sidebar-thread-id"))
    .sort();
const cases = [
  [["A"], ["child", "leaf", "root"]],
  [["B", "C"], ["other"]],
  [
    ["A", "B"],
    ["child", "leaf", "other", "root"],
  ],
  [[], []],
  [null, ["child", "leaf", "other", "root"]],
];
for (const mode of ["project", "machine", "chronological"]) {
  for (const [selection, expected] of cases) {
    it.each([null, "root", "child", "leaf", "other"])(
      mode + " " + JSON.stringify(selection) + " active %s",
      async (active) => {
        await mount(mode, selection, active);
        expect(visible()).toEqual(expected);
        expect(threads.map((t) => t.projectId)).toEqual(["A", "B", "C", "B"]);
      },
    );
  }
}

it.each([
  [["A"], ["root", "child", "leaf"]],
  [["B"], ["other"]],
  [
    ["A", "B"],
    ["root", "child", "leaf", "other"],
  ],
])(
  "publishes eligible active ids for %j before collapse",
  async (selection, expected) => {
    const view = await mount("project", selection, null, threads, {
      collapsedThreads: ["root"],
    });
    const root = document.querySelector("[data-sidebar-thread-scope]");
    const registry = window[Symbol.for("bb.sidebar.threadScope.v1")];
    const snapshot = registry?.get(root);
    expect(snapshot?.state).toBe("ready");
    expect(root.dataset.sidebarThreadScope).toBe("1:" + snapshot.revision);
    expect([...snapshot.threadIds].sort()).toEqual(expected.sort());
    view.unmount();
    expect(registry.has(root)).toBe(false);
  },
);

it("offers the settings route for an empty space", async () => {
  const view = await mount("project", [], null);
  document.querySelector("button[aria-label='Edit space membership']")?.click();
  expect(view.inspection.navigateCalls).toContainEqual(
    expect.objectContaining({ method: "experimental_toSettings" }),
  );
});
const archivedChild = { ...threads[1], archivedAt: 8, isArchived: true };
const ancestors = async () => ({
  threads: [{ threadId: "child", ancestorIds: ["root"] }],
});
const lookup = (experimental_listAncestors = ancestors) => ({
  sdk: {
    threads: { experimental_listAncestors, list: async () => [threads[0]] },
  },
});
it("places an archived child in its absent root's project without injecting the parent", async () => {
  await mount(
    "project",
    ["A"],
    "child",
    [archivedChild],
    { threadLifecycles: ["archived"] },
    lookup(),
  );
  expect(visible()).toEqual(["child"]);
});

it("withholds failed ancestor reads until retry", async () => {
  const get = vi
    .fn()
    .mockRejectedValueOnce(Error("offline"))
    .mockImplementation(ancestors);
  await mount(
    "project",
    ["A"],
    null,
    [archivedChild],
    { threadLifecycles: ["archived"] },
    lookup(get),
  );
  expect(visible()).toEqual([]);
  const button = document.querySelector('[aria-label="Retry thread lookup"]');
  expect(button).toBeTruthy();
  await act(async () => button.click());
  expect(visible()).toEqual(["child"]);
});

it.each([
  [[], true],
  [["A"], false],
])(
  "confirms an empty archive for %j without fetching",
  async (selection, hasNextPage) => {
    const fetchNextPage = vi.fn(async () => {});
    await mount(
      "project",
      selection,
      null,
      [{ ...threads[3], isArchived: true }],
      { threadLifecycles: ["archived"] },
      {
        sidebarThreads: {
          projects,
          threads: [{ ...threads[3], isArchived: true }],
          experimental_archived: {
            status: "ready",
            hasNextPage,
            fetchNextPage,
          },
        },
      },
    );
    expect(fetchNextPage).not.toHaveBeenCalled();
    expect(document.body.textContent).toMatch(
      /No threads|No available projects/,
    );
    expect(
      document.querySelector('[aria-label="Load more archived threads"]'),
    ).toBeNull();
  },
);

const activity = threads.map((t) => ({
  ...t,
  isUnread: t.id === "child",
  indicator: t.id === "child" ? "unread" : "none",
  isPinned: t.id === "child",
  pinnedAt: t.id === "child" ? 2 : null,
}));
it.each(["project", "machine", "chronological"])(
  "keeps pinned activity with its root in %s",
  async (mode) => {
    await mount(mode, ["B"], null, activity, { hiddenGroups: ["project:A"] });
    expect(visible()).toEqual(["other"]);
    expect(document.body.textContent).not.toMatch(/More|child|Pinned/);
    cleanup();
    resetPreferencesSyncForTest();
    await mount(mode, ["A"], null, activity);
    expect(visible()).toEqual(["child", "leaf", "root"]);
    expect(document.querySelector('[aria-label="New thread in B"]')).toBeNull();
    expect(document.body.textContent).toContain("Pinned");
  },
);

it("limits collapsed project summaries to eligible activity", async () => {
  const spy = vi.spyOn(
    await import("../vendor/thread-list/app/list/groupRollups"),
    "useHiddenThreadsStatus",
  );
  await mount(
    "project",
    ["A", "B"],
    null,
    activity.map((t) => ({ ...t, isPinned: false, pinnedAt: null })),
    { collapsedProjects: ["A", "B"] },
  );
  expect(visible()).toEqual([]);
  const groups = spy.mock.calls.map(([rows]) =>
    rows.filter((t) => t.isUnread).map((t) => t.id),
  );
  spy.mockRestore();
  expect(groups).toContainEqual(["child"]);
  expect(groups).toContainEqual([]);
});

it("uses the same eligible sequence for windowed shortcuts, range and bulk actions", async () => {
  const { ThreadSelectionStore, collectVisibleThreadIds } =
    await import("../vendor/thread-list/app/selection/threadSelection");
  const { encodeSidebarWindowedNavigationEntries } =
    await import("../vendor/thread-list/app/list/sidebarThreadShortcuts");
  const { scopedRows } = await import("../src/membership");
  const input = [
    ...threads,
    row("outside", "C"),
    row("second", "B", "outside"),
  ];
  const included = scopedRows(input, ["A"]);
  const store = new ThreadSelectionStore();
  const scroll = document.createElement("div");
  const first = document.createElement("a"),
    last = document.createElement("a"),
    middle = document.createElement("div");
  first.dataset.sidebarThreadId = "root";
  middle.dataset.sidebarWindowedNav = encodeSidebarWindowedNavigationEntries(
    included
      .filter((t) => t.projectId === "B")
      .map((t) => ({ threadId: t.id, projectId: t.projectId })),
  );
  last.dataset.sidebarThreadId = "leaf";
  scroll.append(first, middle, last);
  store.setListedThreads(new Map(included.map((t) => [t.id, t])));
  store.setScrollElement(scroll);
  store.setActiveThreadId("root");
  expect(collectVisibleThreadIds(first, scroll)).toEqual([
    "root",
    "child",
    "leaf",
  ]);
  expect(
    store.handleClick(
      "leaf",
      { shiftKey: true, metaKey: false, ctrlKey: false },
      last,
    ),
  ).toBe(true);
  expect(store.getSelectionThreads().map((t) => t.id)).toEqual([
    "root",
    "child",
    "leaf",
  ]);
  store.setListedThreads(
    new Map(scopedRows(input, ["C"]).map((t) => [t.id, t])),
  );
  expect(store.getSelectionThreads()).toEqual([]);
});

it.each([null, ["A", "B"]])(
  "respects BB pin order in %j after a reorder",
  async (selection) => {
    const input = threads.map((t) =>
      ["root", "other"].includes(t.id)
        ? {
            ...t,
            isPinned: true,
            pinnedAt: t.id === "root" ? 10 : 1,
            pinSortKey: t.id === "root" ? "b" : "a",
          }
        : t,
    );
    await mount("project", selection, null, input);
    expect(
      [...document.querySelectorAll("a[data-sidebar-thread-id]")].map(
        (el) => el.dataset.sidebarThreadId,
      ),
    ).toEqual(["other", "root", "child", "leaf"]);
  },
);

it("sends a worktree's project and environment to native compose", async () => {
  const { makeSidebarEnvironment } =
    await import("../vendor/thread-list/app/model/fixtures");
  const environment = makeSidebarEnvironment({
    id: "worktree",
    isWorktree: true,
    branchName: "fix",
  });
  const input = [threads[0], row("sibling", "A")].map((t) => ({
    ...t,
    environment,
  }));
  const view = await mount("project", ["A"], null, input, {
    environmentGrouping: true,
  });
  document.querySelector('[aria-label="New thread in environment"]')?.click();
  expect(view.inspection.navigateCalls).toContainEqual({
    method: "toCompose",
    options: {
      environmentId: "worktree",
      projectId: "A",
      placement: { pinned: false, sectionId: null },
      focusPrompt: true,
    },
  });
});

it.each([true, false])(
  "retains pinned or custom section placement, pinned %s",
  async (pinned) => {
    const input = [
      {
        ...threads[0],
        sectionId: "s",
        pinnedAt: pinned ? 1 : null,
        isPinned: pinned,
      },
    ];
    const view = await mount(
      "chronological",
      ["A"],
      null,
      input,
      {},
      {
        sidebarThreads: {
          projects,
          threads: input,
          sections: [{ id: "s", name: "Sprint", createdAt: 1, updatedAt: 1 }],
        },
      },
    );
    document
      .querySelector(
        '[aria-label="New thread in ' +
          (pinned ? "Pinned" : "Sprint section") +
          '"]',
      )
      ?.click();
    expect(view.inspection.navigateCalls).toContainEqual({
      method: "toCompose",
      options: {
        placement: { pinned, sectionId: pinned ? null : "s" },
        focusPrompt: true,
      },
    });
  },
);
