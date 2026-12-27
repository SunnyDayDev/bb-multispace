import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { Rail, RailNewThreadButton } from "./vendor/navigation/Rail.js";

export default definePluginApp((app) => {
  app.slots.experimental_sidebarNavigation({
    id: "rail",
    title: "Multispace Rail",
    description: "Project spaces and BB destinations",
    placement: "rail",
    component: Rail,
    headerComponent: RailNewThreadButton,
  });
});
