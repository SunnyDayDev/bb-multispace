import { useEffect, useMemo, useState } from "react";
import { useSdk, type PluginSidebarThread } from "@get-bb/plugin-sdk/app";
import { rootProjects } from "./membership";
import { missingRoots } from "./destination";

export function useRoots(
  rows: readonly PluginSidebarThread[],
  selection: readonly string[] | null,
) {
  const sdk = useSdk();
  const [attempt, setAttempt] = useState(0);
  const local = useMemo(() => rootProjects(rows), [rows]);
  const missing = selection?.length
    ? [...local].filter(([, p]) => !p).map(([id]) => id)
    : [];
  const key = missing.length
    ? JSON.stringify([
        attempt,
        selection,
        rows.map((r) => [r.id, r.parentThreadId, r.projectId]),
      ])
    : "";
  const [result, setResult] = useState<{
    key: string;
    roots?: Map<string, string>;
  }>();
  useEffect(() => {
    if (!key) return;
    let stale = false;
    missingRoots(sdk.threads, missing).then(
      (roots) => {
        if (!stale) setResult({ key, roots });
      },
      () => {
        if (!stale) setResult({ key });
      },
    );
    return () => {
      stale = true;
    };
  }, [key, sdk]);
  return useMemo(() => {
    if (!key) return { roots: local, status: "ready" as const };
    if (result?.key !== key)
      return { roots: local, status: "loading" as const };
    const roots = new Map(local);
    for (const [id, project] of result.roots ?? []) roots.set(id, project);
    return {
      roots,
      retry: () => setAttempt((n) => n + 1),
      status: result.roots ? ("ready" as const) : ("error" as const),
    };
  }, [key, result, local]);
}
