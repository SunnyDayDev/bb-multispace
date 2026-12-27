export function members<T extends { id: string }>(
  projects: readonly T[],
  selection: readonly string[] | null,
): T[] {
  const remaining = new Set(selection ?? projects.map((project) => project.id));
  return projects.filter((project) => remaining.delete(project.id));
}

export function includesRoot(
  available: readonly { id: string }[],
  projectId: string,
): boolean {
  return available.some((project) => project.id === projectId);
}

export interface TreeRow {
  id: string;
  projectId: string;
  parentThreadId: string | null;
}

export function rootProjects(rows: readonly TreeRow[]) {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const roots = new Map<string, string | undefined>();
  for (const row of byId.values()) {
    const path = new Set<string>();
    let cursor: TreeRow | undefined = row;
    while (cursor && !roots.has(cursor.id) && !path.has(cursor.id)) {
      path.add(cursor.id);
      if (!cursor.parentThreadId) {
        roots.set(cursor.id, cursor.projectId);
        break;
      }
      cursor = byId.get(cursor.parentThreadId);
    }
    const project = cursor && roots.get(cursor.id);
    for (const id of path) roots.set(id, project);
  }
  return roots;
}

export function scopedRows<T extends TreeRow>(
  rows: readonly T[],
  selection: readonly string[] | null,
  roots = rootProjects(rows),
) {
  const unique = [...new Map(rows.map((row) => [row.id, row])).values()];
  if (selection === null) return unique;
  const allowed = new Set(selection);
  return unique.filter((row) => {
    const project = roots.get(row.id);
    return project !== undefined && allowed.has(project);
  });
}
