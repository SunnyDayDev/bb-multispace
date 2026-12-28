import { expect, it, vi } from "vitest";
import { ProjectCreation } from "../src/creation";

it.each(["event", "selection"])(
  "assigns only in the originating window with %s first",
  (first) => {
    const save = vi.fn();
    const work = new ProjectCreation(save);
    const personal = new ProjectCreation(save);
    if (first === "selection") work.select("A", 30);
    personal.created("A", 25);
    work.created("A", 25);
    if (first === "event") work.select("A", 30);
    expect(save).not.toHaveBeenCalled();
    work.request(10, 28);
    work.created("A", 31);
    expect(save.mock.calls).toEqual([["A"]]);
  },
);

it("does not mistake a reused folder or late selection for a new project", () => {
  const save = vi.fn();
  const window = new ProjectCreation(save);
  window.created("existing", 1);
  window.request(10, 20);
  window.select("existing", 21);
  window.created("remote", 30);
  window.select("remote", 10000);
  expect(save).not.toHaveBeenCalled();
});

it("consumes a reused folder response before a separate selection", () => {
  const save = vi.fn();
  const window = new ProjectCreation(save);
  window.request(10, 20);
  window.select("existing", 21);
  window.created("remote", 22);
  window.select("remote", 23);
  expect(save).not.toHaveBeenCalled();
});
