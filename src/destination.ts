import type { PluginBrowserBbSdk } from "@get-bb/plugin-sdk/app";
import { members, includesRoot } from "./membership";

export type API = Pick<
  PluginBrowserBbSdk["threads"],
  "list" | "experimental_listAncestors"
>;
type Target = { threadId: string } | { projectId?: string };
export async function destination(
  api: API,
  selection: readonly string[] | null,
  projects: readonly { id: string }[],
  current: string | null,
  last: string | undefined,
  archives: boolean,
): Promise<Target> {
  const available = members(projects, selection);
  if (
    current &&
    (await eligible(
      api,
      current,
      selection === null ? null : available,
      archives,
    ))
  )
    return { threadId: current };
  if (
    last &&
    last !== current &&
    (await eligible(api, last, selection === null ? null : available, archives))
  )
    return { threadId: last };
  return selection && available.length ? { projectId: available[0].id } : {};
}

async function eligible(
  api: API,
  id: string,
  available: readonly { id: string }[] | null,
  archives: boolean,
) {
  const [row] = await api.list({ threadIds: [id], limit: 1 });
  if (
    !row ||
    row.deletedAt !== null ||
    row.visibility !== "visible" ||
    (!archives && row.archivedAt !== null)
  )
    return false;
  if (!available) return true;
  if (!row.parentThreadId) return includesRoot(available, row.projectId);
  const roots = await missingRoots(api, [id]);
  const project = roots.get(id);
  return !!project && includesRoot(available, project);
}

export async function missingRoots(api: API, ids: string[]) {
  const resolved = new Map<string, string>();
  for (let i = 0; i < ids.length; i += 200) {
    const { threads } = await api.experimental_listAncestors({
      threadIds: ids.slice(i, i + 200),
    });
    const roots = new Map<string, string>();
    for (const { threadId, ancestorIds } of threads) {
      const last = ancestorIds.at(-1);
      if (
        last &&
        !ancestorIds.includes(threadId) &&
        new Set(ancestorIds).size === ancestorIds.length
      )
        roots.set(threadId, last);
    }
    if (!roots.size) continue;
    const rows = await api.list({
      threadIds: [...new Set(roots.values())],
      limit: 200,
    });
    const projects = new Map(
      rows.filter((r) => !r.parentThreadId).map((r) => [r.id, r.projectId]),
    );
    for (const [id, root] of roots) {
      const project = projects.get(root);
      if (project) resolved.set(id, project);
    }
  }
  return resolved;
}

export class WindowMemory {
  pending: { space: string | null; thread: string | null } | null = null;
  open(space: string | null, thread: string | null, navigate: () => void) {
    this.pending = { space, thread };
    try {
      navigate();
    } catch (error) {
      this.pending = null;
      throw error;
    }
  }
  confirm(thread: string | null) {
    if (!this.pending || this.pending.thread !== thread) return false;
    this.visit(this.pending.space, thread);
    this.pending = null;
    return true;
  }
  generation = 0;
  async resolve<T>(lookup: Promise<T>) {
    const generation = ++this.generation;
    try {
      const result = await lookup;
      if (generation === this.generation) return result;
    } catch (error) {
      if (generation === this.generation) throw error;
    }
  }
  selected: string | null = null;
  last = new Map<string | null, string>();
  reconcile(
    ids: string[],
    thread: string | null,
    project: string | undefined,
    selection: readonly string[] | null,
  ) {
    for (const key of this.last.keys())
      if (key !== null && !ids.includes(key)) this.last.delete(key);
    if (this.selected && !ids.includes(this.selected)) {
      this.visit(null, thread);
      return "home";
    }
    if (
      thread &&
      this.last.get(this.selected) === thread &&
      selection &&
      (!project || !selection.includes(project))
    )
      return "redirect";
    return "follow";
  }
  follow(thread: string, project: string, selection: readonly string[] | null) {
    this.visit(
      selection && !selection.includes(project) ? null : this.selected,
      thread,
    );
  }
  visit(space: string | null, thread: string | null) {
    this.selected = space;
    if (thread) this.last.set(space, thread);
  }
}
