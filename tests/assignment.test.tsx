// @vitest-environment jsdom
import { loadPluginApp, renderSlot } from "@get-bb/plugin-sdk/testing/app";
import {
  act,
  cleanup,
  fireEvent,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { usePair } from "../src/providers";
import { useActiveSpace } from "../src/navigation";

const app = await loadPluginApp(() => import("../app"));
const rail = app.experimentalSidebarNavigations[0];
const work = { id: "w", name: "Work", icon: "Layers", projectIds: [] };
const saved = { ...work, projectIds: ["A"] };
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function setup(addProjectToSpace) {
  let observe, created;
  vi.stubGlobal(
    "PerformanceObserver",
    class {
      constructor(fn) {
        observe = fn;
      }
      observe() {}
      disconnect() {
        observe = undefined;
      }
    },
  );
  const subscribe = vi.fn(({ callback }) => {
    created = callback;
    return () => {
      created = undefined;
    };
  });
  const list = renderHook(() => usePair("list"));
  const active = renderHook(useActiveSpace);
  const view = renderSlot(
    rail,
    { placement: "rail" },
    {
      sidebarNavigation: { items: [], isHomeActive: true },
      rpc: {
        readSpaces: () => ({ revision: 1, spaces: [work] }),
        addProjectToSpace,
      },
      sdk: { subscribe },
      sidebarThreads: { projects: [], threads: [], sections: [] },
    },
  );
  fireEvent.click(await screen.findByRole("button", { name: "Work" }));
  await act(async () => {});
  expect(active.result.current).toEqual(work);
  async function add() {
    const startTime = performance.now();
    created({ id: "A", changes: ["project-created"] });
    observe({
      getEntries: () => [
        {
          startTime,
          responseEnd: performance.now(),
          responseStatus: 201,
          name: location.origin + "/api/v1/projects",
          initiatorType: "fetch",
        },
      ],
    });
    await view.setComposerScope({ kind: "new-thread", projectId: "A" });
  }
  return {
    view,
    active,
    add,
    list,
    subscribe,
    listeners: () => [created, observe],
  };
}

it("confirms an addition to an empty space before any message", async () => {
  const save = vi.fn(async () => ({ revision: 2, spaces: [saved] }));
  const { active, add } = await setup(save);
  await add();
  expect(save).toHaveBeenCalledWith({ spaceId: "w", projectId: "A" });
  expect(active.result.current).toEqual(saved);
});

it.each(["Home", "unpaired"])(
  "discards pending signals when switching to %s",
  async (destination) => {
    const save = vi.fn();
    const { view, list, listeners } = await setup(save);
    const [created, observe] = listeners();
    const startTime = performance.now();
    created({ id: "A", changes: ["project-created"] });
    await view.setComposerScope({ kind: "new-thread", projectId: "A" });
    if (destination === "Home") {
      fireEvent.click(screen.getByRole("button", { name: "Home" }));
      await act(async () => {});
    } else list.unmount();
    expect(listeners()).toEqual([undefined, undefined]);
    observe({
      getEntries: () => [
        {
          startTime,
          responseEnd: startTime,
          responseStatus: 201,
          name: location.origin + "/api/v1/projects",
          initiatorType: "fetch",
        },
      ],
    });
    expect(save).not.toHaveBeenCalled();
  },
);

it("keeps the original space and explains recovery if saving fails", async () => {
  const { active, add, view } = await setup(async () => {
    throw Error("offline");
  });
  await add();
  expect(active.result.current).toEqual(work);
  expect(view.inspection.experimental_errorToasts[0].fallbackMessage).toMatch(
    /Multispace settings/,
  );
});
