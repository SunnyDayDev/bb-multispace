import { useLayoutEffect, useRef } from "react";
import {
  experimental_useActiveComposer,
  useSdk,
  experimental_showErrorToast,
} from "@get-bb/plugin-sdk/app";
import { ProjectCreation } from "./creation";

// Isolate composer updates from the Rail. Remount on every space change to
// discard incomplete matches, including late responses from the previous view.
export function NativeProjectCreation({
  spaceId,
  addProject,
}: {
  spaceId: string;
  addProject: (spaceId: string, projectId: string) => Promise<void>;
}) {
  const api = useSdk();
  const scope = experimental_useActiveComposer()?.scope;
  const selected = scope?.kind === "new-thread" ? scope.projectId : null;
  const tracker = useRef<ProjectCreation | null>(null);
  useLayoutEffect(() => {
    if (typeof PerformanceObserver === "undefined") return;
    const since = performance.now();
    const creation = new ProjectCreation((id) => {
      if (tracker.current !== creation) return;
      void addProject(spaceId, id).catch((error) => {
        experimental_showErrorToast({
          error,
          fallbackMessage:
            "Project created. Check its space in Multispace settings and add it if missing.",
        });
      });
    });
    tracker.current = creation;
    const observer = new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries() as PerformanceResourceTiming[]) {
        if (
          entry.initiatorType !== "fetch" ||
          entry.responseStatus !== 201 ||
          entry.startTime < since
        )
          continue;
        const url = new URL(entry.name);
        if (
          url.origin === location.origin &&
          url.pathname === "/api/v1/projects"
        )
          creation.request(entry.startTime, entry.responseEnd);
      }
    });
    observer.observe({ type: "resource" });
    const unsubscribe = api.subscribe({
      event: "project:changed",
      callback(event) {
        if (event.id && event.changes.includes("project-created"))
          creation.created(event.id, performance.now());
      },
    });
    return () => {
      tracker.current = null;
      observer.disconnect();
      unsubscribe();
    };
  }, [api, spaceId, addProject]);
  useLayoutEffect(() => {
    if (selected) tracker.current?.select(selected, performance.now());
  }, [selected]);
  return null;
}
