import { useEffect, useRef, useState } from "react";
import type { PluginSidebarThreadsState } from "@get-bb/plugin-sdk/app";
type Page = PluginSidebarThreadsState["experimental_page"];

// BB exposes cumulative rows rather than a cursor. Wait for the next
// committed snapshot before deciding that a resolved fetch stalled.
export function useScan(
  key: string,
  all: string[],
  matches: string[],
  page: Page,
  enabled: boolean,
) {
  const [before, setBefore] = useState<Set<string>>();
  const [error, setError] = useState(false);
  const seeking = before
    ? !matches.some((id) => !before.has(id))
    : matches.length === 0;
  const active = !!(enabled && page?.hasNextPage && seeking);
  const pending = useRef<{ size: number } | null>(null);
  useEffect(() => {
    setBefore(undefined);
    setError(false);
    return () => {
      pending.current = null;
    };
  }, [key]);
  useEffect(() => {
    if (!page || !active) {
      pending.current = null;
      if (!seeking) setBefore(undefined);
      return;
    }
    if (
      error ||
      page.isFetchingNextPage ||
      pending.current?.size === all.length
    )
      return;
    const request = { size: all.length };
    pending.current = request;
    const fail = () => {
      if (pending.current === request) setError(true);
    };
    void page.fetchNextPage().then(() => setTimeout(fail, 250), fail);
  });
  return {
    loading: active && !error,
    error: active && error,
    more: () => setBefore(new Set(matches)),
    retry: () => {
      pending.current = null;
      setError(false);
    },
  };
}
