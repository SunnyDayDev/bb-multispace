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
