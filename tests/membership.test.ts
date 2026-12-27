import { expect, it } from "vitest";
import { members } from "../src/membership";

const projects = ["A", "B", "C", "D"].map(id => ({ id, name: id }));
const ids = (rows: readonly {id: string}[]) => rows.map(row => row.id);

it("uses unique project IDs in BB order across renames and worktrees", () => {
  const shared = { id: "C", name: "Renamed", worktrees: ["main", "next"] };
  const now = [projects[0], projects[1], shared, shared];
  expect(members(now, ["C", "A"])).toEqual([projects[0], shared]);
  expect(members(now, ["B", "C"])).toEqual([projects[1], shared]);
});

it("Home includes new and implicit projects, spaces require opt-in", () => {
  const now = [...projects, {id: "personal", name: "Personal"}];
  expect(members(now, null)).toEqual(now);
  expect(ids(members(now, ["A"]))).toEqual(["A"]);
  expect(ids(members(now, ["personal"]))).toEqual(["personal"]);
});

import { includesRoot } from "../src/membership";

it("a deleted last member cannot be recalled or replaced by its name", () => {
  const available = members([{ id: "new", name: "A" }], ["A"]);
  expect(available).toEqual([]);
  expect(includesRoot(available, "A")).toBe(false);
  expect(includesRoot(available, "new")).toBe(false);
});

import { scopedRows } from "../src/membership";

function row(id: string, projectId: string, parentThreadId: string | null = null, isPinned = false) {
  return Object.freeze({id, projectId, parentThreadId, isPinned});
}
const a = row("root", "A", null, true);
const b = row("child", "B", a.id);
const other = row("other", "B");
it("removing B leaves the B child of A and preserves other views", () => {
  const rows = [a,b,other];
  expect(scopedRows(rows, ["A","B"])).toEqual(rows);
  expect(scopedRows(rows, ["A"])).toEqual([a,b]);
  expect(scopedRows(rows, ["B"])).toEqual([other]);
  expect(scopedRows(rows, null)).toEqual(rows);
});

const c = row("leaf", "C", b.id);
const tree = [a,b,c,other,row("unrelated", "C")];
it("a pinned A root brings its entire eligible tree and no other roots", () => {
  expect(scopedRows(tree, ["A"])).toEqual([a,b,c]);
  expect(scopedRows([c,b,a], ["A"])).toEqual([c,b,a]);
});

it("pins cannot escape the root and overlapping pages preserve identity once", () => {
  const pinned = row(b.id, b.projectId, a.id, true);
  const rows = [a,pinned,c,other,c];
  expect(scopedRows(rows, ["B","C"])).toEqual([other]);
  for (const selection of [null, ["A","B","C"]]) {
    const result = scopedRows(rows, selection);
    expect(result).toEqual([a,pinned,c,other]);
    expect(result[1]).toBe(pinned);
  }
});

it("a parent update and later detachment move the whole branch", () => {
  const d = row("new-root","D");
  const moved = row(b.id, b.projectId, d.id);
  const detached = row(b.id, b.projectId);
  const changed = [a,b,c,d,moved];
  expect(scopedRows(changed, ["A"])).toEqual([a]);
  expect(scopedRows(changed, ["D"])).toEqual([moved,c,d]);
  expect(scopedRows([...changed,detached], ["B"])).toEqual([detached,c]);
  expect(scopedRows([...changed,detached], ["D"])).toEqual([d]);
});
