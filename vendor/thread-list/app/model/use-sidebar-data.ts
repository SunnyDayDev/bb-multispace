import { useScan } from "../../../../src/pages";
import { useRoots } from "../../../../src/use-roots";
import { members, scopedRows } from "../../../../src/membership.js";
import { createContext, useContext, useMemo } from "react";
import { useAtomValue } from "jotai";
import {
  sidebarThreadLifecyclesAtom,
  sidebarOrganizationModeAtom,
  sidebarGroupThreadsByEnvironmentAtom,
  sidebarGroupByReadStatusAtom,
  sidebarChronologicalSortAtom,
  sidebarSortDirectionAtom,
} from "../preferences/atoms.js";
import { usePreferencesReady } from "../preferences/PreferencesSync.js";
import {
  experimental_useSidebarThreads,
  type PluginSidebarProject,
  type PluginSidebarSection,
  type PluginSidebarThread,
  type PluginSidebarThreadsState,
} from "@get-bb/plugin-sdk/app";
import type { SidebarThread } from "./sidebar-thread.js";

export interface SidebarProject {
  id: string;
  name: string;
  href: string;
  settingsHref: string;
  isPersonal: boolean;
  threads: SidebarThread[];
}

export interface SidebarHost {
  id: string;
  name: string;
}

export interface SidebarData {
  status: PluginSidebarThreadsState["status"];
  sections: readonly PluginSidebarSection[];
  projects: SidebarProject[];
  personalProject: SidebarProject | null;
  hostsById: ReadonlyMap<string, SidebarHost>;
  projectNamesById: ReadonlyMap<string, string>;
}

function sameElements<T>(left: readonly T[], right: readonly T[]): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function sameHosts(
  left: ReadonlyMap<string, SidebarHost>,
  right: ReadonlyMap<string, SidebarHost>,
): boolean {
  if (left.size !== right.size) return false;
  for (const [id, host] of left) {
    const other = right.get(id);
    if (other === undefined || other.name !== host.name) return false;
  }
  return true;
}

function sameProjectNames(
  left: ReadonlyMap<string, string>,
  right: ReadonlyMap<string, string>,
): boolean {
  if (left.size !== right.size) return false;
  for (const [id, name] of left) {
    if (right.get(id) !== name) return false;
  }
  return true;
}

function sameProjectShape(
  previous: SidebarProject,
  project: PluginSidebarProject,
): boolean {
  return (
    previous.id === project.id &&
    previous.name === project.name &&
    previous.href === project.href &&
    previous.settingsHref === project.settingsHref &&
    previous.isPersonal === project.isPersonal
  );
}

const EMPTY_THREADS: SidebarThread[] = [];
const EMPTY_HOSTS: readonly SidebarHost[] = [];

export function buildSidebarData(
  status: PluginSidebarThreadsState["status"],
  threads: readonly PluginSidebarThread[],
  projects: readonly PluginSidebarProject[],
  sections: readonly PluginSidebarSection[],
  hosts: readonly SidebarHost[] = [],
  previous: SidebarData | null = null,
  roots?: ReadonlyMap<string, string | undefined>,
): SidebarData {
  const threadsByProjectId = new Map<string, SidebarThread[]>();
  const hostsById = new Map(hosts.map((host) => [host.id, host]));
  for (const thread of threads) {
    const bucketId = roots?.get(thread.id) ?? thread.projectId;
    const row =
      bucketId === thread.projectId
        ? thread
        : { ...thread, sidebarRootProjectId: bucketId };
    const bucket = threadsByProjectId.get(bucketId);
    if (bucket === undefined) {
      threadsByProjectId.set(bucketId, [row]);
    } else {
      bucket.push(row);
    }
    if (thread.host !== null && !hostsById.has(thread.host.id)) {
      hostsById.set(thread.host.id, thread.host);
    }
  }
  const previousProjectsById = new Map(
    previous?.projects.map((project) => [project.id, project]) ?? [],
  );
  const groupedProjects = projects.map<SidebarProject>((project) => {
    const bucket = threadsByProjectId.get(project.id) ?? EMPTY_THREADS;
    const before = previousProjectsById.get(project.id);
    if (
      before !== undefined &&
      sameProjectShape(before, project) &&
      sameElements(before.threads, bucket)
    ) {
      return before;
    }
    return {
      id: project.id,
      name: project.name,
      href: project.href,
      settingsHref: project.settingsHref,
      isPersonal: project.isPersonal,
      threads:
        before !== undefined && sameElements(before.threads, bucket)
          ? before.threads
          : bucket,
    };
  });
  const sharedProjects =
    previous !== null && sameElements(previous.projects, groupedProjects)
      ? previous.projects
      : groupedProjects;
  const projectNamesById = new Map(
    projects.map((project) => [project.id, project.name]),
  );
  return {
    status,
    sections,
    projects: sharedProjects,
    personalProject:
      sharedProjects.find((project) => project.isPersonal) ?? null,
    hostsById:
      previous !== null && sameHosts(previous.hostsById, hostsById)
        ? previous.hostsById
        : hostsById,
    projectNamesById:
      previous !== null &&
      sameProjectNames(previous.projectNamesById, projectNamesById)
        ? previous.projectNamesById
        : projectNamesById,
  };
}

interface SidebarDataCacheEntry {
  status: PluginSidebarThreadsState["status"];
  threads: readonly PluginSidebarThread[];
  projects: readonly PluginSidebarProject[];
  sections: readonly PluginSidebarSection[];
  hosts: readonly SidebarHost[];
  data: SidebarData;
}

let sidebarDataCache: SidebarDataCacheEntry | null = null;

export function getSidebarData(state: PluginSidebarThreadsState): SidebarData {
  const cached = sidebarDataCache;
  const hosts = state.experimental_hosts ?? EMPTY_HOSTS;
  if (
    cached !== null &&
    cached.status === state.status &&
    cached.threads === state.threads &&
    cached.projects === state.projects &&
    cached.sections === state.sections &&
    cached.hosts === hosts
  ) {
    return cached.data;
  }
  const data = buildSidebarData(
    state.status,
    state.threads,
    state.projects,
    state.sections,
    hosts,
    cached?.data ?? null,
  );
  sidebarDataCache = {
    status: state.status,
    threads: state.threads,
    projects: state.projects,
    sections: state.sections,
    hosts,
    data,
  };
  return data;
}

export function resetSidebarDataCacheForTest(): void {
  sidebarDataCache = null;
}

export const SidebarProjectNamesContext = createContext<
  ReadonlyMap<string, string>
>(new Map());

export function useSidebarProjectName(
  projectId: string | null,
): string | undefined {
  const projectNamesById = useContext(SidebarProjectNamesContext);
  return projectId === null ? undefined : projectNamesById.get(projectId);
}

export function useListData(projectIds: readonly string[] | null) {
  const lifecycles = useAtomValue(sidebarThreadLifecyclesAtom);
  const preferencesReady = usePreferencesReady();
  const mode = useAtomValue(sidebarOrganizationModeAtom);
  const groupEnvironments = useAtomValue(sidebarGroupThreadsByEnvironmentAtom);
  const groupUnread = useAtomValue(sidebarGroupByReadStatusAtom);
  const sort = useAtomValue(sidebarChronologicalSortAtom);
  const direction = useAtomValue(sidebarSortDirectionAtom);
  const paginate =
    mode === "chronological" &&
    (sort === "updated" || sort === "none") &&
    direction !== "ascending" &&
    !groupEnvironments &&
    !groupUnread &&
    lifecycles.length === 1 &&
    lifecycles[0] === "active";
  const state = experimental_useSidebarThreads({
    experimental_lifecycles: lifecycles,
    experimental_enabled: preferencesReady,
    experimental_paginateActive: projectIds === null && paginate,
  });
  const resolution = useRoots(state.threads, projectIds);
  const data = useMemo(() => {
    const paging = {
      retryRoots: resolution.status === "error" ? resolution.retry : undefined,
      archived: state.experimental_archived,
      page: state.experimental_page,
    };
    if (projectIds === null) return { ...getSidebarData(state), ...paging };
    const projects = members(state.projects, projectIds);
    const { roots } = resolution;
    const rows = scopedRows(
      state.threads,
      projects.map((p) => p.id),
      roots,
    );
    return {
      ...buildSidebarData(
        resolution.status === "ready" ? state.status : resolution.status,
        rows,
        projects,
        state.sections,
        state.experimental_hosts,
        null,
        roots,
      ),
      ...paging,
    };
  }, [state, projectIds, resolution]);
  const key = JSON.stringify([projectIds, lifecycles]);
  const empty = !!projectIds && !data.projects.length;
  const enabled =
    !!projectIds && !empty && preferencesReady && data.status === "ready";
  const displayed = data.projects.flatMap((p) => p.threads);
  function ids(rows: readonly PluginSidebarThread[], archived: boolean) {
    return rows.filter((r) => r.isArchived === archived).map((r) => r.id);
  }
  const active = useScan(
    key,
    ids(state.threads, false),
    ids(displayed, false),
    data.page,
    enabled,
  );
  const archives = useScan(
    key,
    ids(state.threads, true),
    ids(displayed, true),
    data.archived ?? undefined,
    enabled && !active.loading,
  );
  const stalled = active.error || archives.error;
  const unavailable =
    !!projectIds &&
    (state.status === "error" ||
      state.experimental_archived?.status === "error");
  const loading = active.loading || archives.loading;
  const retry = active.error
    ? active.retry
    : archives.error
      ? archives.retry
      : undefined;
  return {
    ...data,
    unavailable,
    retry,
    status:
      stalled || unavailable
        ? ("error" as const)
        : loading && !displayed.length
          ? ("loading" as const)
          : data.status,
    scanning: loading,
    page:
      empty || stalled
        ? undefined
        : !projectIds || !data.page
          ? data.page
          : {
              ...data.page,
              isFetchingNextPage: active.loading,
              fetchNextPage: async () => active.more(),
            },
    archived:
      empty || stalled
        ? null
        : !projectIds || !data.archived
          ? data.archived
          : {
              ...data.archived,
              isFetchingNextPage: archives.loading,
              fetchNextPage: async () => archives.more(),
            },
  };
}

export const ListData = createContext<ReturnType<typeof useListData> | null>(
  null,
);

export function useSidebarData() {
  const data = useContext(ListData);
  if (!data) throw new Error("Missing list data");
  return data;
}

export function useSidebarMachineHosts(
  hostsById: ReadonlyMap<string, SidebarHost>,
): SidebarHost[] {
  return useMemo(() => [...hostsById.values()], [hostsById]);
}
