import { DashboardIcon } from "@sanity/icons/Dashboard";
import type { Tool } from "sanity";
import { StartTool } from "./start-tool";

export function startTool(): Tool {
  return { name: "start", title: "Start", icon: DashboardIcon, component: StartTool };
}
