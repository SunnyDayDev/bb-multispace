import { useCallback, useEffect, useRef, useState } from "react";
import {
  useRealtime,
  useRealtimeConnectionState,
  useRpc,
} from "@get-bb/plugin-sdk/app";
import type { definitions } from "./storage";
import { collection, type Collection } from "./spaces";

export function useSpaces() {
  const rpc = useRpc<typeof definitions>();
  const connection = useRealtimeConnectionState();
  const generation = useRef(0);
  const [current, setCurrent] = useState<Collection | null>(null);
  const [error, setError] = useState(false);
  const confirm = useCallback((data: Collection) => {
    setCurrent((old) => (old && old.revision >= data.revision ? old : data));
    setError(false);
  }, []);
  const addProject = useCallback(
    async (spaceId: string, projectId: string) => {
      const saved = await rpc.call("addProjectToSpace", { spaceId, projectId });
      confirm(collection.parse(saved));
    },
    [rpc, confirm],
  );
  const reload = useCallback(async () => {
    const token = ++generation.current;
    try {
      const data = collection.parse(await rpc.call("readSpaces", null));
      if (token === generation.current) confirm(data);
    } catch {
      if (token === generation.current) setError(true);
    }
  }, [rpc, confirm]);
  useEffect(() => {
    if (connection !== "reconnecting") void reload();
    return () => {
      generation.current++;
    };
  }, [connection, reload]);
  useRealtime("spaces-changed", reload);
  return {
    addProject,
    current,
    error,
    reload,
    save: (input: Collection) => rpc.call("saveSpaces", input),
  };
}
