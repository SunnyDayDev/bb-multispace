import { Scope } from "../../src/scope.js";
import { ListData, useListData } from "./app/model/use-sidebar-data.js";
import { type PluginThreadListProps } from "@get-bb/plugin-sdk/app";
import { CompactViewportOverrideProvider } from "@/components/ui/hooks/use-compact-viewport";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PreferencesSync } from "./app/preferences/PreferencesSync.js";
import { ProjectList } from "./app/list/ProjectList.js";
import { useSidebarThreadReveal } from "./app/list/useSidebarThreadReveal.js";
import { ThreadSelectionProvider } from "./app/selection/threadSelection.js";
import { SidebarScrollAreaProvider } from "./app/ui/sidebar.js";

export function ThreadList({
  projectIds = null,
  activeThreadId,
  isCompactViewport,
  onNavigate,
  experimental_scrollElement,
}: PluginThreadListProps & { projectIds?: readonly string[] | null }) {
  const data = useListData(projectIds);
  return (
    <CompactViewportOverrideProvider isCompactViewport={isCompactViewport}>
      <SidebarScrollAreaProvider scrollElement={experimental_scrollElement}>
        <TooltipProvider>
          <PreferencesSync />
          <ListData.Provider value={data}>
            <Scope data={data} selection={projectIds}>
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
