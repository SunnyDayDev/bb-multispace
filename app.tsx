import { ThreadList } from "./vendor/thread-list/app.js";
import { usePair } from "./src/providers.js";
import { definePluginApp, type PluginThreadListProps } from "@get-bb/plugin-sdk/app";
import { Rail, RailNewThreadButton } from "./vendor/navigation/Rail.js";

function SpaceRail() {
  const paired = usePair("rail");
  return <div className="contents" data-multispace-paired={paired}><Rail /></div>;
}

function SpaceList(props: PluginThreadListProps) {
  usePair("list");
  return <ThreadList {...props} />;
}

function SpaceSettings() {
  const paired = usePair();
  return <p role="status">{paired ? "Both providers are active." : "Space switching requires both providers."}</p>;
}

export default definePluginApp((app) => {
  app.slots.settingsSection({
    id: "spaces",
    title: "Project spaces",
    description: "In Settings → Appearance, choose Multispace Rail for navigation and Multispace Thread list for threads.",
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
