// @vitest-environment jsdom
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { Editor } from "../src/editor";
afterEach(cleanup);
const first = { id: "a", name: "Work", icon: "Layers", projectIds: ["A"] };
const current = { revision: 1, spaces: [first] };
const projects = [
  { id: "A", name: "App" },
  { id: "B", name: "Books" },
];
const click = (text: string) =>
  fireEvent.click(screen.getByRole("button", { name: text }));
const edit = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
function mount(
  save = vi.fn(async (input) => ({
    current: { ...input, revision: 2 },
    conflict: false,
  })),
  collection = current,
) {
  render(<Editor current={collection} projects={projects} save={save} />);
  return save;
}
it("keeps a conflicting draft until explicit reload", async () => {
  mount(
    vi.fn(async () => ({
      conflict: true,
      current: { ...current, revision: 2 },
    })),
  );
  edit("Space name", "Draft");
  click("Save spaces");
  await screen.findByText(/another window/i);
  expect(screen.getByDisplayValue("Draft")).toBeTruthy();
  click("Reload");
  expect(screen.getByDisplayValue("Work")).toBeTruthy();
});

it("adds and reorders while keeping identity and memberships", async () => {
  const save = mount();
  edit("Space name", "Team");
  click("Add space");
  fireEvent.change(screen.getAllByLabelText("Space name")[1], {
    target: { value: "Library" },
  });
  fireEvent.change(screen.getAllByLabelText("Icon")[1], {
    target: { value: "UserRound" },
  });
  fireEvent.click(screen.getAllByLabelText("Books")[1]);
  click("Move Library up");
  click("Save spaces");
  await waitFor(() => expect(save).toHaveBeenCalledOnce());
  expect(save.mock.calls[0][0].spaces).toEqual([
    {
      id: expect.any(String),
      icon: "UserRound",
      name: "Library",
      projectIds: ["B"],
    },
    { ...first, name: "Team" },
  ]);
});

it.each(["  ", " home ", " WORK "])(
  "reports invalid name %s and keeps saved values",
  (name) => {
    const save = mount();
    click("Add space");
    fireEvent.change(screen.getAllByLabelText("Space name")[1], {
      target: { value: name },
    });
    expect(screen.getByRole("alert").textContent).toMatch(/name/i);
    click("Save spaces");
    expect(save).not.toHaveBeenCalled();
  },
);

it("requires confirmation before removing a space from the draft", async () => {
  const save = mount();
  click("Remove Work");
  click("Cancel");
  expect(screen.getByDisplayValue("Work")).toBeTruthy();
  click("Remove Work");
  click("Confirm removal");
  click("Save spaces");
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith({ revision: 1, spaces: [] }),
  );
});

it("retains a failed draft for retry", async () => {
  const save = mount(
    vi
      .fn()
      .mockRejectedValueOnce(Error("offline"))
      .mockResolvedValueOnce({ current, conflict: false }),
  );
  edit("Space name", "Draft");
  click("Save spaces");
  await screen.findByText(/could not save/i);
  expect(screen.getByDisplayValue("Draft")).toBeTruthy();
  click("Retry");
  await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
});

it("can remove a missing reference without identifying it", async () => {
  const save = mount(undefined, {
    ...current,
    spaces: [{ ...first, projectIds: ["A", "restricted"] }],
  });
  expect(document.body.textContent).not.toContain("restricted");
  click("Remove unavailable project");
  click("Save spaces");
  await waitFor(() => expect(save).toHaveBeenCalledWith(current));
});
