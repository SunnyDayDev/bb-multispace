import { useAtomValue } from "jotai";
import {
  useSyncExternalStore,
  useLayoutEffect,
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";
import {
  useBbContext,
  useSdk,
  useBbNavigate,
  experimental_useSidebarThreads,
  experimental_useSidebarNavigation,
} from "@get-bb/plugin-sdk/app";
import { sidebarThreadLifecyclesAtom } from "../vendor/thread-list/app/preferences/atoms";
import { destination, WindowMemory, missingRoots } from "./destination";
import { rootProjects } from "./membership";
import { dismissDrawer } from "./providers";
import { useSpaces } from "./use-spaces";
import type { Space } from "./spaces";

const listeners = new Set<() => void>();
const memory = new WindowMemory();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function notify() {
  for (const listener of listeners) listener();
}
// Both slots must commit the same revision even when a refresh fails.
let confirmed: Space | undefined;
export function useActiveSpace() {
  return useSyncExternalStore(
    subscribe,
    () => confirmed,
    () => undefined,
  );
}
function useSelection() {
  return useSyncExternalStore(
    subscribe,
    () => memory.selected,
    () => null,
  );
}
export function useNavigation(paired: boolean) {
  const { current, addProject } = useSpaces();
  const navigate = useBbNavigate();
  const { projects, threads, status } = experimental_useSidebarThreads();
  const { isHomeActive } = experimental_useSidebarNavigation();
  const id = useSelection();
  const spaces = paired ? (current?.spaces ?? []) : [];
  const active = spaces.find((s) => s.id === id);
  useLayoutEffect(() => {
    confirmed = active;
    notify();
    return () => {
      confirmed = undefined;
      notify();
    };
  }, [active]);
  const { threadId } = useBbContext();
  const api = useSdk();
  const archives = useAtomValue(sidebarThreadLifecyclesAtom).includes(
    "archived",
  );
  const [failed, setFailed] = useState<{ id: string | null } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const choose = useCallback(
    async (space: Space | null) => {
      const next = space?.id ?? null;
      memory.pending = null;
      if (timer.current) clearTimeout(timer.current);
      setFailed(null);
      try {
        const target = await memory.resolve(
          destination(
            api.threads,
            space?.projectIds ?? null,
            projects,
            threadId,
            memory.last.get(next),
            archives,
          ),
        );
        if (!target) return;
        const expected = "threadId" in target ? target.threadId : null;
        memory.open(next, expected, () => {
          if ("threadId" in target) {
            if (target.threadId !== threadId || !isHomeActive)
              navigate.toThread(target.threadId);
          } else navigate.toCompose(target);
        });
        if (isHomeActive && memory.confirm(threadId)) {
          notify();
          dismissDrawer();
          return;
        }
        const pending = memory.pending;
        timer.current = setTimeout(() => {
          if (memory.pending === pending && pending) {
            memory.pending = null;
            setFailed({ id: next });
          }
        }, 5000);
      } catch {
        setFailed({ id: next });
      }
    },
    [threadId, api, projects, navigate, archives, isHomeActive],
  );

  const root = threadId ? rootProjects(threads).get(threadId) : undefined;
  const available = active?.projectIds.filter((project) =>
    projects.some((p) => p.id === project),
  );
  const scopeKey = JSON.stringify(available);
  useEffect(() => {
    if (!paired || !current || status !== "ready") return;
    if (memory.pending) {
      if (isHomeActive && memory.confirm(threadId)) {
        notify();
        dismissDrawer();
      }
      return;
    }
    let stale = false;
    const generation = memory.generation;
    async function reconcile() {
      let project = root;
      if (threadId && active && !project) {
        const [row] = await api.threads.list({
          threadIds: [threadId],
          limit: 1,
        });
        if (row)
          project = row.parentThreadId
            ? (await missingRoots(api.threads, [threadId])).get(threadId)
            : row.projectId;
      }
      if (stale || generation !== memory.generation || memory.selected !== id)
        return;
      const action = memory.reconcile(
        current!.spaces.map((s) => s.id),
        threadId,
        project,
        available ?? null,
      );
      if (action === "redirect" && active) {
        void choose(active);
        return;
      }
      if (threadId) memory.follow(threadId, project ?? "", available ?? null);
      notify();
    }
    void reconcile().catch(() => {
      if (!stale) setFailed({ id });
    });
    return () => {
      stale = true;
    };
  }, [
    paired,
    current,
    status,
    threadId,
    id,
    isHomeActive,
    scopeKey,
    root,
    api,
    attempt,
  ]);
  function retry() {
    if (!failed) return;
    setFailed(null);
    if (failed.id === id) setAttempt((n) => n + 1);
    else void choose(spaces.find((s) => s.id === failed.id) ?? null);
  }
  return { spaces, active, choose, failed, retry, addProject, isHomeActive };
}
