import { z } from "zod";

export const icons = [
  "Layers",
  "Folder",
  "UserRound",
  "Star",
  "Zap",
  "Home",

  "ToolCase",
  "Target",
  "ListTodo",
  "Calendar",
  "Clock",
  "ChartColumn",

  "Code",
  "Terminal",
  "GitBranch",
  "Bug",
  "Workflow",
  "Bot",

  "Brain",
  "Beaker",
  "Puzzle",
  "Palette",
  "Explore",
  "Coffee",

  "MessageSquare",
  "Mail",
  "BellDot",
  "Megaphone02",
  "Mic",
  "Play",

  "Globe",
  "Cloud",
  "Browser",
  "Laptop",
  "Smartphone",
  "Keyboard",

  "FileText",
  "Edit",
  "Paperclip",
  "Pin",
  "Link",
  "Archive",

  "Settings",
  "PanelLeft",
  "GridView",
  "Search",
  "Lock",
  "SecurityCheck",
] as const;
export const id = z.string().trim().min(1).max(128);
const space = z.strictObject({
  id,
  name: z.string().trim().min(1).max(80),
  icon: z.enum(icons),
  projectIds: z.array(id).refine((ids) => new Set(ids).size === ids.length),
});
export const collection = z.strictObject({
  revision: z.number().int().nonnegative(),
  spaces: z
    .array(space)
    .refine(
      (rows) =>
        new Set(rows.map((s) => s.id)).size === rows.length &&
        !nameErrors(rows).some(Boolean),
    ),
});
export type Collection = z.infer<typeof collection>;
export type Space = z.infer<typeof space>;

export function nameErrors(rows: readonly { name: string }[]) {
  const used = new Set(["home"]);
  return rows.map(({ name }) => {
    const key = name.trim().toLowerCase();
    if (!key) return "Enter a space name.";
    if (used.has(key)) return "Choose a unique name. Home is reserved.";
    used.add(key);
    return "";
  });
}
