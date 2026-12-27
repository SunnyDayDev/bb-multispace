import { expect, it, vi } from "vitest";
import { createFakePluginHost } from "@get-bb/plugin-sdk/testing";
import { defaultPreferences, PREFERENCES_CHANGED_CHANNEL } from "../vendor/thread-list/shared/preferences";
import plugin from "../server";

it("uses the bundled layout and relays confirmed edits", async () => {
  const preferences = {
    ...defaultPreferences(), organizationMode: "project", groupByReadStatus: true,
    showRowMetadata: true, showProviderIcons: false, sortDirection: "ascending",
    collapsedProjects: ["proj_a"], hiddenGroups: ["project:proj_b"],
  };
  const callRpc = vi.fn(async ({ pluginId, method, input }) => {
    expect(pluginId).toBe("thread-list");
    if (method === "listPreferences") return { preferences };
    expect(method).toBe("setPreference");
    return { key: input.key, value: input.value };
  });
  const { bb, harness } = createFakePluginHost({ pluginId: "multispace", sdk: { plugins: { callRpc } } });
  const publish = vi.spyOn(bb.realtime, "publish");
  await plugin(bb);
  expect(await harness.callRpc("listPreferences", null)).toEqual({ preferences });
  const edit = { key: "showProviderIcons", value: true, origin: "window" };
  await harness.callRpc("setPreference", edit);
  expect(publish).toHaveBeenCalledWith(PREFERENCES_CHANGED_CHANNEL, edit);
  await harness.lifecycle.dispose();
});
