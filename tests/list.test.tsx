// @vitest-environment jsdom
import { expect, it } from "vitest";
import { loadPluginApp } from "@get-bb/plugin-sdk/testing/app";

const app = await loadPluginApp(() => import("../app"));

it("packages a single list beside the Rail", () => {
  expect(app.threadLists.map(list => list.id)).toEqual(["thread-list"]);
  expect(app.experimentalSidebarNavigations.map(nav => nav.id)).toEqual(["rail"]);
});
