import { afterEach, expect, it } from "vitest";
import { createFakePluginHost } from "@get-bb/plugin-sdk/testing";
import plugin from "../server";

const space = { id: "work", name: "Work", icon: "Layers", projectIds: ["A"] };
const initial = { revision: 0, spaces: [space] };
const hosts = [];
function server() {
  const { bb, harness } = createFakePluginHost({
    pluginId: "multispace",
    sdk: {
      projects: {
        list: async () => [
          { id: "A", name: "App", kind: "standard" },
          { id: "private", name: "Personal", kind: "personal" },
        ],
      },
    },
  });
  hosts.push(harness);
  plugin(bb);
  const call = (method, input, id = "one") =>
    harness.callRpc(method, input, { experimental_user: { id } });
  return {
    bb,
    add: (input) => call("addProjectToSpace", input),
    save: (input) => call("saveSpaces", input),
    read: (id = "one") => call("readSpaces", null, id),
  };
}
afterEach(async () => {
  for (const h of hosts.splice(0)) await h.lifecycle.dispose();
});
it("stores only the user's versioned definitions on this server", async () => {
  const a = server();
  await a.save(initial);
  expect(await a.read()).toEqual({ ...initial, revision: 1 });
  expect((await a.read("two")).spaces).toEqual([]);
  expect((await server().read()).spaces).toEqual([]);
  const row = a.bb.storage
    .database()
    .prepare("SELECT payload FROM definitions")
    .get();
  expect(JSON.parse(row.payload)).toEqual({
    version: 1,
    revision: 1,
    spaces: [space],
  });
});

it("rejects foreign identities, invalid definitions and newly unavailable IDs atomically", async () => {
  const a = server();
  await a.save(initial);
  for (const invalid of [
    { owner: "two" },
    { spaces: [space, space] },
    ...[
      { icon: "Unknown" },
      { projectIds: ["A", "A"] },
      { projectIds: ["missing"] },
      { projectIds: [null] },
    ].map((patch) => ({ spaces: [{ ...space, ...patch }] })),
  ]) {
    await expect(
      a.save({ ...initial, revision: 1, ...invalid }),
    ).rejects.toThrow();
    expect(await a.read()).toEqual({ ...initial, revision: 1 });
  }
});

it("returns the newer collection for reload on a concurrent save", async () => {
  const a = server();
  const [first, second] = await Promise.all([
    a.save(initial),
    a.save({ ...initial, spaces: [] }),
  ]);
  expect(first.conflict).toBe(false);
  expect(second).toEqual({ conflict: true, current: first.current });
  expect(await a.read()).toEqual(first.current);
});

it("round-trips an expanded icon alongside all original space icons", async () => {
  const host = server();
  const original = [
    "Layers",
    "Folder",
    "UserRound",
    "Star",
    "Zap",
    "Home",
    "Settings",
    "PanelLeft",
  ];
  const spaces = [...original, "Palette"].map((icon, i) => ({
    ...space,
    id: "s" + i,
    name: "Space " + i,
    icon,
  }));
  await host.save({ revision: 0, spaces });
  expect(await host.read()).toEqual({ revision: 1, spaces });
});

it("appends once to the latest renamed space for the calling user", async () => {
  const host = server();
  const renamed = { ...space, name: "Team", projectIds: [] };
  await host.save({ revision: 0, spaces: [renamed] });
  const input = { spaceId: "work", projectId: "A" };
  await host.add(input);
  await host.add(input);
  expect(await host.read()).toEqual({
    revision: 2,
    spaces: [{ ...renamed, projectIds: ["A"] }],
  });
  expect((await host.read("two")).spaces).toEqual([]);
});

it("refuses additions to a missing space or from a missing or personal project", async () => {
  const host = server();
  await host.save(initial);
  for (const input of [
    { spaceId: "gone", projectId: "A" },
    { spaceId: "work", projectId: "missing" },
    { spaceId: "work", projectId: "private" },
    { spaceId: "work", projectId: "A", owner: "two" },
  ]) {
    await expect(host.add(input)).rejects.toThrow();
    expect(await host.read()).toEqual({ ...initial, revision: 1 });
  }
});
