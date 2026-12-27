// @vitest-environment jsdom
import { renderHook, act } from "@testing-library/react";
import { expect, it } from "vitest";
import { loadPluginApp } from "@get-bb/plugin-sdk/testing/app";
import { usePair } from "../src/providers";

it("requires both live slots and survives a temporary unmount", async () => {
  const app = await loadPluginApp(() => import("../app"));
  const list = renderHook(() => usePair("list"));
  expect(list.result.current).toBe(false); // Top list or bundled Rail
  const rail = renderHook(() => usePair("rail"));
  expect(list.result.current && rail.result.current).toBe(true);
  act(() => list.unmount());
  expect(rail.result.current).toBe(false);
  const again = renderHook(() => usePair("list"));
  expect(rail.result.current).toBe(true);
  again.unmount();
  rail.unmount();
  expect(app.settingsSections[0].description).toMatch(/Multispace Rail.*Multispace Thread list/);
});
