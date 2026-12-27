import { it, expect, vi } from "vitest";
import { destination } from "../src/destination";
const available = [{ id: "A" }, { id: "B" }];
const child = {
  id: "child",
  projectId: "B",
  parentThreadId: "parent",
  archivedAt: null,
  deletedAt: null,
  visibility: "visible",
};
const parent = { ...child, id: "parent", projectId: "A", parentThreadId: null };
function sdk(rows = [child, parent]) {
  return {
    list: vi.fn(async ({ threadIds }) =>
      rows.filter((t) => threadIds.includes(t.id)),
    ),
    experimental_listAncestors: vi.fn(async () => ({
      threads: [{ threadId: "child", ancestorIds: ["parent"] }],
    })),
  };
}
it("returning Home repeatedly retains the focused accessible thread", async () => {
  const api = sdk();
  for (let i = 0; i < 2; i++) {
    expect(
      await destination(api, null, available, "child", undefined, false),
    ).toEqual({ threadId: "child" });
  }
});

it("prefers the open child of a shared root ahead of remembered history", async () => {
  const api = sdk();
  expect(
    await destination(api, ["A"], available, "child", "parent", false),
  ).toEqual({ threadId: "child" });
  expect(
    await destination(api, ["B"], available, "child", undefined, false),
  ).toEqual({ projectId: "B" });
});

it("recalls a child outside the loaded page by its own ID only for the root project", async () => {
  const api = sdk();
  expect(
    await destination(api, ["A"], available, "missing", "child", false),
  ).toEqual({ threadId: "child" });
  expect(
    await destination(api, ["B"], available, null, "child", false),
  ).toEqual({ projectId: "B" });
});

it("applies visibility and archive policy and seeds compose in BB order", async () => {
  for (const patch of [
    { visibility: "hidden" },
    { archivedAt: 1 },
    { deletedAt: 1 },
  ]) {
    expect(
      await destination(
        sdk([{ ...parent, ...patch }]),
        ["B", "A"],
        available,
        null,
        "parent",
        false,
      ),
    ).toEqual({ projectId: "A" });
  }
  expect(
    await destination(
      sdk([{ ...parent, archivedAt: 1 }]),
      ["A"],
      available,
      null,
      "parent",
      true,
    ),
  ).toEqual({ threadId: "parent" });
  expect(
    await destination(sdk([]), [], available, "child", "missing", true),
  ).toEqual({});
});

import { WindowMemory } from "../src/destination";
it("holds an independent selection and recall in each window until restart", () => {
  const a = new WindowMemory(),
    b = new WindowMemory();
  a.visit("work", "child");
  b.visit("home", "other");
  expect(a.selected).toBe("work");
  expect(b.last.get("work")).toBeUndefined();
  expect(a.last.get("work")).toBe("child");
  expect(new WindowMemory().selected).toBeNull();
});

it("follows external destinations without replacing remembered history", () => {
  const m = new WindowMemory();
  m.visit("work", "first");
  m.follow("child", "A", ["A"]);
  expect(m.selected).toBe("work");
  m.follow("other", "B", ["A"]);
  expect(m.selected).toBeNull();
  expect(m.last.get("work")).toBe("child");
});

it("invalidates deleted spaces and handles reparenting without an external jump", () => {
  const m = new WindowMemory();
  m.visit("w", "child");
  expect(m.reconcile(["w"], "child", "B", ["A"])).toBe("redirect");
  expect(m.reconcile([], "child", "B", null)).toBe("home");
  expect(m.last.has("w")).toBe(false);
});

it("ignores an earlier lookup finishing last", async () => {
  const m = new WindowMemory();
  let release;
  const first = m.resolve(new Promise((r) => (release = r)));
  const latest = m.resolve(Promise.resolve("latest"));
  release("late");
  expect(await latest).toBe("latest");
  expect(await first).toBeUndefined();
});

it("commits only a confirmed route and can retry a failed lookup or redirect", async () => {
  const m = new WindowMemory();
  m.visit("old", "mine");
  await expect(m.resolve(Promise.reject(Error("offline")))).rejects.toThrow(
    "offline",
  );
  expect(() =>
    m.open("new", "next", () => {
      throw Error("blocked");
    }),
  ).toThrow("blocked");
  expect(m.selected).toBe("old");
  expect(m.last.has("new")).toBe(false);
  m.open("new", "next", () => {});
  expect(m.selected).toBe("old");
  expect(m.confirm("next")).toBe(true);
  expect(m.last.get("new")).toBe("next");
});
