import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { SidebarData } from "../vendor/thread-list/app/model/use-sidebar-data";

const key = Symbol.for("bb.sidebar.threadScope.v1");
type State = "home" | "ready" | "loading" | "error";
type Snapshot = {
  revision: number;
  state: State;
  threadIds?: readonly string[];
};

// Versioned inter-plugin contract. Each mounted list owns exactly one entry.
export function Scope({
  data,
  selection,
  children,
}: {
  data: SidebarData;
  selection: readonly string[] | null;
  children: ReactNode;
}) {
  const element = useRef<HTMLDivElement>(null);
  const revision = useRef(0);
  const previous = useRef("");
  useLayoutEffect(() => {
    const root = element.current!;
    const win = root.ownerDocument.defaultView as Window & {
      [key]?: WeakMap<Element, Snapshot>;
    };
    const registry = (win[key] ??= new WeakMap());
    return () => {
      registry.delete(root);
      root.dataset.sidebarThreadScope = "1:" + ++revision.current;
      previous.current = "";
    };
  }, []);
  useLayoutEffect(() => {
    const root = element.current!;
    const win = root.ownerDocument.defaultView as Window & {
      [key]?: WeakMap<Element, Snapshot>;
    };
    const state = selection === null ? "home" : data.status;
    const threads =
      state === "ready"
        ? data.projects.flatMap((p) =>
            p.threads.filter((t) => !t.isHidden && !t.isArchived),
          )
        : [];
    const signature = JSON.stringify([
      state,
      selection,
      threads.map((t) => [t.id, t.parentThreadId, t.projectId]),
    ]);
    if (previous.current === signature) return;
    previous.current = signature;
    function publish(state: State) {
      const snapshot: Snapshot = { revision: ++revision.current, state };
      if (state === "ready")
        snapshot.threadIds = Object.freeze(threads.map((t) => t.id));
      win[key]!.set(root, Object.freeze(snapshot));
      root.dataset.sidebarThreadScope = "1:" + snapshot.revision;
    }
    if (state === "ready") publish("loading");
    publish(state);
  }, [data, selection]);
  return (
    <div ref={element} className="contents" data-sidebar-thread-scope="1:0">
      {children}
    </div>
  );
}
