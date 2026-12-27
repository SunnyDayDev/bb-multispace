import { test } from "vitest";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import manifest from "../package.json" with { type: "json" };

test("BB can locate both entries under a distinct plugin ID", () => {
  assert.equal(manifest.name, "bb-plugin-multispace");
  assert.equal(manifest.devDependencies["@get-bb/plugin-sdk"], "0.6.255");
  for (const entry of [manifest.bb.app, manifest.bb.server]) {
    assert.ok(existsSync(entry));
  }
});
