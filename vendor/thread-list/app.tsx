import { useState } from "react";
import { Scope } from "../../src/scope.js";
import { ListData, useListData } from "./app/model/use-sidebar-data.js";
import {
  useBbNavigate,
  type PluginThreadListProps,
} from "@get-bb/plugin-sdk/app";
import { CompactViewportOverrideProvider } from "@/components/ui/hooks/use-compact-viewport";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PreferencesSync } from "./app/preferences/PreferencesSync.js";
import { ProjectList } from "./app/list/ProjectList.js";
import { useSidebarThreadReveal } from "./app/list/useSidebarThreadReveal.js";
import { ThreadSelectionProvider } from "./app/selection/threadSelection.js";
import { SidebarScrollAreaProvider } from "./app/ui/sidebar.js";

type Props = PluginThreadListProps & { projectIds?: readonly string[] | null };
export function ThreadList(props: Props) {
  const [attempt, setAttempt] = useState(0);
  return (
    <List key={attempt} {...props} retry={() => setAttempt((n) => n + 1)} />
  );
}
function List({
  retry,
  projectIds = null,
  activeThreadId,
  isCompactViewport,
  onNavigate,
  experimental_scrollElement,
}: Props & { retry: () => void }) {
  const data = useListData(projectIds);
  const navigate = useBbNavigate();
  return (
    <CompactViewportOverrideProvider isCompactViewport={isCompactViewport}>
      <SidebarScrollAreaProvider scrollElement={experimental_scrollElement}>
        <TooltipProvider>
          <PreferencesSync />
          <ListData.Provider value={data}>
            <Scope data={data} selection={projectIds}>
              {(data.retry || data.unavailable) && (
                <div role="alert">
                  Cannot load threads.{" "}
                  <button className="underline" onClick={data.retry ?? retry}>
                    Retry
                  </button>
                </div>
              )}
              {data.scanning && (
                <div role="status">Looking for more threads…</div>
              )}
              {data.retryRoots && (
                <div role="alert">
                  Cannot resolve thread parents.{" "}
                  <button
                    aria-label="Retry thread lookup"
                    className="underline"
                    onClick={data.retryRoots}
                  >
                    Retry
                  </button>
                </div>
              )}
              {projectIds &&
                !data.projects.length &&
                data.status === "ready" && (
                  <div className="p-3 text-sm">
                    No available projects.{" "}
                    <button
                      aria-label="Edit space membership"
                      className="underline"
                      onClick={() => navigate.experimental_toSettings()}
                    >
                      Edit space membership
                    </button>
                  </div>
                )}
              <ThreadListReveal />
              <ThreadSelectionProvider activeThreadId={activeThreadId}>
                <ProjectList
                  activeThreadId={activeThreadId}
                  onProjectSelect={onNavigate}
                />
              </ThreadSelectionProvider>
            </Scope>
          </ListData.Provider>
        </TooltipProvider>
      </SidebarScrollAreaProvider>
    </CompactViewportOverrideProvider>
  );
}

function ThreadListReveal() {
  useSidebarThreadReveal();
  return null;
}
