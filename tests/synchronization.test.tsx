// @vitest-environment jsdom
import { loadPluginApp, renderSlot } from "@get-bb/plugin-sdk/testing/app";
import { screen, cleanup, fireEvent } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
const app = await loadPluginApp(() => import("../app"));
afterEach(cleanup);
const work = { id: "work", name: "Work", icon: "Layers", projectIds: [] };
function settings(readSpaces) {
  return renderSlot(
    app.settingsSections[0],
    {},
    {
      rpc: { readSpaces },
      sidebarThreads: { threads: [], projects: [], sections: [] },
    },
  );
}
it("does not turn corrupt settings into an empty editable collection", async () => {
  settings(
    vi
      .fn()
      .mockResolvedValueOnce({ invalid: true })
      .mockResolvedValue({ revision: 2, spaces: [work] }),
  );
  await screen.findByText(/could not load/i);
  expect(screen.queryByText("Save spaces")).toBeNull();
  fireEvent.click(screen.getByText("Reload"));
  await screen.findByDisplayValue("Work");
});

it("retains work on interruption and reconciles on reconnect", async () => {
  const read = vi
    .fn()
    .mockResolvedValueOnce({ revision: 2, spaces: [work] })
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValue({ revision: 3, spaces: [{ ...work, name: "Team" }] });
  const view = settings(read);
  await screen.findByDisplayValue("Work");
  await view.emitRealtime("spaces-changed", null);
  await screen.findByText(/could not load/i);
  expect(screen.getByDisplayValue("Work")).toBeTruthy();
  await view.setRealtimeConnectionState("reconnecting");
  expect(read).toHaveBeenCalledTimes(2);
  await view.setRealtimeConnectionState("connected");
  await screen.findByDisplayValue("Team");
});
