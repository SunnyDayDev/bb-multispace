import { useNavigation, useActiveSpace } from "./src/navigation";
import { NativeProjectCreation } from "./src/native-creation";
import { Editor } from "./src/editor";
import { useSpaces } from "./src/use-spaces";
import { experimental_useSidebarThreads } from "@get-bb/plugin-sdk/app";
import { ThreadList } from "./vendor/thread-list/app.js";
import { usePair, useDrawer } from "./src/providers.js";
import {
  definePluginApp,
  type PluginThreadListProps,
} from "@get-bb/plugin-sdk/app";
import { Rail, RailNewThreadButton } from "./vendor/navigation/Rail.js";

function SpaceRail() {
  const paired = usePair("rail");
  const navigation = useNavigation(paired);
  return (
    <div className="contents" data-multispace-paired={paired}>
      {navigation.active && navigation.isHomeActive && (
        <NativeProjectCreation
          key={navigation.active.id}
          spaceId={navigation.active.id}
          addProject={navigation.addProject}
        />
      )}
      <Rail navigation={navigation} />
    </div>
  );
}

function SpaceList(props: PluginThreadListProps) {
  useDrawer(props.onNavigate);
  const paired = usePair("list");
  const selected = useActiveSpace();
  const active = paired ? selected : undefined;
  return (
    <ThreadList
      {...props}
      key={JSON.stringify([active?.id, active?.projectIds])}
      projectIds={active?.projectIds}
    />
  );
}

function SpaceSettings() {
  const paired = usePair();
  const spaces = useSpaces();
  const { projects, status } = experimental_useSidebarThreads();
  return (
    <div className="flex flex-col gap-3">
      <p role="status">
        {paired
          ? "Both providers are active."
          : "Space switching requires both providers."}
      </p>
      {(spaces.error || status === "error") && (
        <p role="alert">
          Could not load spaces or projects.{" "}
          <button className="underline" onClick={() => void spaces.reload()}>
            Reload
          </button>
        </p>
      )}
      {spaces.current && status === "ready" && (
        <Editor
          current={spaces.current}
          projects={projects}
          save={spaces.save}
        />
      )}
    </div>
  );
}

export default definePluginApp((app) => {
  app.slots.settingsSection({
    id: "spaces",
    title: "Project spaces",
    description:
      "In Settings → Appearance, choose Multispace Rail for navigation and Multispace Thread list for threads.",
    component: SpaceSettings,
  });
  app.slots.experimental_sidebarNavigation({
    id: "rail",
    title: "Multispace Rail",
    description: "Project spaces and BB destinations",
    placement: "rail",
    component: SpaceRail,
    headerComponent: RailNewThreadButton,
  });
  app.slots.experimental_threadList({
    id: "thread-list",
    title: "Multispace Thread list",
    description: "BB threads for the selected project space",
    component: SpaceList,
  });
});
