// @vitest-environment jsdom

import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type {
  ExperimentalBadge,
  ExperimentalSidebarNavigationItem,
  ExperimentalSidebarNavigationProps,
} from "@get-bb/plugin-sdk/app";
import { loadPluginApp, renderSlot } from "@get-bb/plugin-sdk/testing/app";

const app = await loadPluginApp(() => import("../app"));
const rail = app.experimentalSidebarNavigations.find(
  (registration) => registration.id === "rail",
);
if (!rail) throw new Error("navigation providers not registered");
const RailHeader = rail.headerComponent;
if (!RailHeader) throw new Error("Rail registers no header");

function hostItem(
  id: string,
  label: string,
  action: ExperimentalSidebarNavigationItem["action"],
  overrides: Partial<ExperimentalSidebarNavigationItem> = {},
): ExperimentalSidebarNavigationItem {
  return {
    id,
    label,
    icon: { kind: "host", name: "extensions" },
    action,
    isDisabled: false,
    isVisible: true,
    isLoading: false,
    pluginId: null,
    shortcut: null,
    badge: null,
    ...overrides,
  };
}

function panelItem(
  pluginId: string,
  panelId: string,
  label: string,
  overrides: Partial<ExperimentalSidebarNavigationItem> = {},
): ExperimentalSidebarNavigationItem {
  return {
    id: `${pluginId}/${panelId}`,
    label,
    icon: { kind: "plugin", pluginId, icon: "BookOpen" },
    action: { kind: "open-plugin-panel", pluginId, panelId },
    isDisabled: false,
    isVisible: true,
    isLoading: false,
    pluginId,
    shortcut: null,
    badge: null,
    ...overrides,
  };
}

const NEW_THREAD = hostItem(
  "__bb__/new-thread",
  "New thread",
  { kind: "new-thread" },
  { shortcut: { label: "⌘N", ariaKeyShortcuts: "Meta+N" } },
);
const SEARCH = hostItem(
  "__bb__/search-threads",
  "Search threads",
  { kind: "search-threads" },
  { isVisible: false },
);
const PLUGINS = hostItem("__bb__/extensions", "Plugins", {
  kind: "open-extensions",
});
const DOCS = panelItem("garden", "docs", "Docs");
const ALERTS = panelItem("garden", "alerts", "Alerts");

function props(
  placement: ExperimentalSidebarNavigationProps["placement"],
): ExperimentalSidebarNavigationProps {
  return {
    isCompactViewport: false,
    placement,
    experimental_Original: () => null,
  };
}

function renderRail(
  items: readonly ExperimentalSidebarNavigationItem[],
  activeItemId: string | null = null,
) {
  return renderSlot(rail!, props("rail"), {
    sidebarNavigation: {
      items,
      activeItemId,
      isHomeActive: activeItemId === null,
    },
  });
}

function badgeOf(element: HTMLElement): HTMLElement | null {
  return element.querySelector<HTMLElement>("[data-nav-rail-badge]");
}

function withBadge(
  item: ExperimentalSidebarNavigationItem,
  badge: ExperimentalBadge,
  overrides: Partial<ExperimentalSidebarNavigationItem> = {},
): ExperimentalSidebarNavigationItem {
  return { ...item, badge, ...overrides };
}

afterEach(cleanup);

describe("Rail", () => {
  it("requests split navigation through the host on a modifier click", () => {
    const view = renderRail([NEW_THREAD, PLUGINS, DOCS]);

    fireEvent.click(screen.getByRole("button", { name: "Docs" }), {
      metaKey: true,
    });
    fireEvent.click(screen.getByRole("button", { name: "Plugins" }));
    fireEvent.click(screen.getByRole("button", { name: "Plugins" }), {
      metaKey: true,
    });
    fireEvent.click(screen.getByRole("button", { name: "Home" }));
    fireEvent.click(screen.getByRole("button", { name: "Home" }), {
      ctrlKey: true,
    });

    expect(view.inspection.sidebarNavigationCalls).toEqual([
      { method: "activate", itemId: DOCS.id, target: "split" },
      { method: "activate", itemId: PLUGINS.id, target: "current" },
      { method: "activate", itemId: PLUGINS.id, target: "split" },
      { method: "goHome", target: "current" },
      { method: "goHome", target: "tab" },
    ]);
  });

  it("marks More with the strongest tone hidden under it and lists the hidden badges in its name", () => {
    renderRail([
      PLUGINS,
      withBadge(DOCS, { count: 2, label: "2 drafts" }, { isVisible: false }),
      withBadge(
        ALERTS,
        { tone: "warning", label: "1 due today" },
        { isVisible: false },
      ),
    ]);

    const more = screen.getByRole("button", {
      name: "More, Docs: 2 drafts, Alerts: 1 due today",
    });
    expect(badgeOf(more)?.dataset.navBadgeTone).toBe("warning");
  });

  it("offers plugin actions only on plugin destinations", async () => {
    const view = renderRail([PLUGINS, DOCS]);

    fireEvent.contextMenu(screen.getByRole("button", { name: "Plugins" }));
    const hostMenu = await screen.findByRole("menu", {
      name: "Plugins options",
    });
    expect(
      within(hostMenu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Hide from rail", "Customize navigation"]);
    fireEvent.click(
      within(hostMenu).getByRole("menuitem", { name: "Hide from rail" }),
    );

    fireEvent.contextMenu(screen.getByRole("button", { name: "Docs" }));
    const panelMenu = await screen.findByRole("menu", {
      name: "Docs panel options",
    });
    fireEvent.click(
      within(panelMenu).getByRole("menuitem", { name: "View details" }),
    );

    expect(view.inspection.sidebarNavigationCalls).toEqual([
      { method: "setVisible", itemId: PLUGINS.id, isVisible: false },
      { method: "openDetails", itemId: DOCS.id },
    ]);
  });
});

describe("Rail header", () => {
  function renderHeader(
    items: readonly ExperimentalSidebarNavigationItem[],
    isShortcutModifierHeld = false,
  ) {
    return renderSlot(
      { component: RailHeader! },
      { width: 200, controlSize: 28, isCompactViewport: false },
      { sidebarNavigation: { items, isShortcutModifierHeld } },
    );
  }

  it("draws New thread even when it is hidden from the rail", () => {
    const view = renderHeader([{ ...NEW_THREAD, isVisible: false }, PLUGINS]);

    fireEvent.click(screen.getByRole("button", { name: "New thread (⌘N)" }));

    expect(view.inspection.sidebarNavigationCalls).toEqual([
      { method: "activate", itemId: NEW_THREAD.id, target: "current" },
    ]);
  });
});

it("hands search to BB when visible", () => {
  const view = renderRail([{ ...SEARCH, isVisible: true }]);
  fireEvent.click(screen.getByRole("button", { name: SEARCH.label }));
  expect(view.inspection.sidebarNavigationCalls).toEqual([
    { method: "activate", itemId: SEARCH.id, target: "current" },
  ]);
});

import { renderHook, act } from "@testing-library/react";
import { usePair } from "../src/providers";
const definitions = [
  { id: "w", name: "Work", icon: "Layers", projectIds: ["A"] },
  { id: "p", name: "Personal", icon: "Star", projectIds: [] },
];
it("places one-click destinations directly under Home from another panel", async () => {
  const list = renderHook(() => usePair("list"));
  const view = renderSlot(rail!, props("rail"), {
    sidebarNavigation: { items: [PLUGINS], isHomeActive: false },
    rpc: { readSpaces: () => ({ revision: 1, spaces: definitions }) },
    sidebarThreads: {
      projects: [{ id: "A", name: "Alpha" }],
      threads: [],
      sections: [],
    },
  });
  const work = await screen.findByRole("button", { name: "Work" });
  const group = screen.getByRole("group", { name: "Spaces" });
  expect(
    within(group)
      .getAllByRole("button")
      .map((b) => b.ariaLabel),
  ).toEqual(["Home", "Work", "Personal"]);
  expect(
    screen
      .getAllByRole("button")
      .slice(0, 4)
      .map((b) => b.ariaLabel),
  ).toEqual(["Home", "Work", "Personal", "Plugins"]);
  fireEvent.click(work);
  await act(async () => {});
  expect(view.inspection.navigateCalls).toContainEqual(
    expect.objectContaining({
      method: "toCompose",
      options: { projectId: "A" },
    }),
  );
  list.unmount();
});

it("follows a newly created thread after compose and a link under an included parent", async () => {
  const list = renderHook(() => usePair("list"));
  const root = { id: "root", projectId: "A", parentThreadId: null };
  const link = { id: "link", projectId: "B", parentThreadId: "root" };
  const created = { id: "new", projectId: "B", parentThreadId: null };
  const mount = async (threadId, threads) => {
    const view = renderSlot(rail!, props("rail"), {
      context: { threadId },
      sdk: { subscribe: () => () => {} },
      sidebarNavigation: { items: [PLUGINS], isHomeActive: true },
      rpc: { readSpaces: () => ({ revision: 1, spaces: definitions }) },
      sidebarThreads: {
        projects: [
          { id: "A", name: "Alpha" },
          { id: "B", name: "Beta" },
        ],
        threads,
        sections: [],
      },
    });
    await act(async () => {});
    return view;
  };
  const first = await mount(null, [root]);
  fireEvent.click(await screen.findByRole("button", { name: "Work" }));
  await act(async () => {});
  const selected = () => {
    const group = screen.getByRole("group", { name: "Spaces" });
    return within(group).getByRole("button", { current: "page" }).ariaLabel;
  };
  expect(selected()).toBe("Work");
  first.unmount();
  const second = await mount("link", [root, link]);
  expect(selected()).toBe("Work");
  second.unmount();
  const compose = await mount(null, [root, link]);
  expect(selected()).toBe("Work");
  compose.unmount();
  await mount("new", [root, link, created]);
  expect(selected()).toBe("Home");
  list.unmount();
});

it("uses the Rail's confirmed revision even if the list cannot refetch definitions", async () => {
  const { makePluginProject, makeSidebarThread } =
    await import("../vendor/thread-list/app/model/fixtures");
  const { defaultPreferences } =
    await import("../vendor/thread-list/shared/preferences");
  const sidebarThreads = {
    projects: ["A", "B"].map((id) => makePluginProject({ id, name: id })),
    threads: ["A", "B"].map((id) => makeSidebarThread({ id, projectId: id })),
    sections: [],
  };
  const list = renderSlot(
    app.threadLists[0],
    {
      activeThreadId: null,
      activeProjectId: null,
      isCompactViewport: false,
      experimental_scrollElement: document.createElement("div"),
      onNavigate: () => {},
    },
    {
      sidebarThreads,
      rpc: {
        readSpaces: async () => {
          throw Error("offline");
        },
        listPreferences: () => ({ preferences: defaultPreferences() }),
      },
    },
  );
  renderSlot(rail!, props("rail"), {
    sidebarNavigation: { items: [PLUGINS], isHomeActive: true },
    sidebarThreads,
    sdk: { subscribe: () => () => {}, threads: { list: async () => [] } },
    rpc: { readSpaces: () => ({ revision: 2, spaces: definitions }) },
  });
  fireEvent.click(await screen.findByRole("button", { name: "Work" }));
  await act(async () => {});
  expect(document.querySelector('[aria-current="page"]')?.ariaLabel).toBe(
    "Work",
  );
  expect(
    [...list.container.querySelectorAll("a[data-sidebar-thread-id]")].map(
      (el) => el.dataset.sidebarThreadId,
    ),
  ).toEqual(["A"]);
});

it.each([
  { paired: true, spaces: [] },
  { paired: false, spaces: definitions },
])(
  "leaves Home unframed without available spaces (paired $paired)",
  async ({ paired, spaces }) => {
    const list = paired ? renderHook(() => usePair("list")) : null;
    const view = renderSlot(rail!, props("rail"), {
      sidebarNavigation: { items: [PLUGINS], isHomeActive: false },
      rpc: { readSpaces: () => ({ revision: 1, spaces }) },
      sidebarThreads: { projects: [], threads: [], sections: [] },
    });
    await act(async () => {});
    expect(screen.queryByRole("group", { name: "Spaces" })).toBeNull();
    const buttons = screen.getAllByRole("button");
    expect(buttons.slice(0, 2).map((b) => b.ariaLabel)).toEqual([
      "Home",
      "Plugins",
    ]);
    fireEvent.click(buttons[0]);
    expect(view.inspection.sidebarNavigationCalls).toEqual([
      { method: "goHome", target: "current" },
    ]);
    list?.unmount();
  },
);
