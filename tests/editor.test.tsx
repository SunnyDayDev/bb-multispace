// @vitest-environment jsdom
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { installTestPluginRuntime } from "@get-bb/plugin-sdk/testing/app";
installTestPluginRuntime();
const { Editor } = await import("../src/editor");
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
  const picker = screen.getByRole("button", {
    name: "Icon for Library: Layers",
  });
  expect(picker.textContent).toBe("");
  fireEvent.pointerDown(picker, { button: 0 });
  const choices = await screen.findAllByRole("menuitemradio");
  expect(choices).toHaveLength(48);
  expect(new Set(choices.map((item) => item.textContent)).size).toBe(48);
  expect(
    choices.every(
      (item) =>
        item.querySelector(".sr-only")?.textContent === item.textContent,
    ),
  ).toBe(true);
  expect(
    screen.getByRole("menuitemradio", { name: "Layers", checked: true }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("menuitemradio", { name: "Palette" }));
  expect(
    screen.getByRole("button", { name: "Icon for Library: Palette" }),
  ).toBe(picker);
  expect(save).not.toHaveBeenCalled();
  fireEvent.click(screen.getAllByLabelText("Books")[1]);
  click("Move Library up");
  click("Save spaces");
  await waitFor(() => expect(save).toHaveBeenCalledOnce());
  expect(save.mock.calls[0][0].spaces).toEqual([
    {
      id: expect.any(String),
      icon: "Palette",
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

it("dismisses the icon picker by keyboard without editing the draft", async () => {
  const save = mount();
  const picker = screen.getByRole("button", { name: "Icon for Work: Layers" });
  picker.focus();
  fireEvent.keyDown(picker, { key: "Enter" });
  const selected = await screen.findByRole("menuitemradio", { checked: true });
  fireEvent.keyDown(selected, { key: "Escape" });
  await waitFor(() =>
    expect(screen.queryByRole("menuitemradio", { checked: true })).toBeNull(),
  );
  await waitFor(() => expect(document.activeElement === picker).toBe(true));
  expect(picker.getAttribute("aria-label")).toBe("Icon for Work: Layers");
  expect(
    screen
      .getByRole("button", { name: "Save spaces" })
      .hasAttribute("disabled"),
  ).toBe(true);
  expect(save).not.toHaveBeenCalled();
});

it("exposes the icon names in the compact sheet", async () => {
  const { CompactViewportOverrideProvider } =
    await import("../vendor/ui/components/ui/hooks/use-compact-viewport");
  render(
    <CompactViewportOverrideProvider isCompactViewport>
      <Editor current={current} projects={projects} save={vi.fn()} />
    </CompactViewportOverrideProvider>,
  );
  click("Icon for Work: Layers");
  const last = await screen.findByRole("menuitemradio", {
    name: "SecurityCheck",
  });
  expect(screen.getAllByRole("menuitemradio").at(-1)).toBe(last);
  expect(last.parentElement.classList.contains("grid-cols-6")).toBe(true);
  fireEvent.click(last);
  expect(
    await screen.findByRole("button", { name: "Icon for Work: SecurityCheck" }),
  ).toBeTruthy();
});
