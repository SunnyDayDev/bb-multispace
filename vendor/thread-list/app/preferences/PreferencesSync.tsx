import { useEffect } from "react";
import { useAtomValue, useStore } from "jotai";
import {
  experimental_usePluginId,
  useRealtime,
  useRealtimeConnectionState,
  useRpc,
} from "@get-bb/plugin-sdk/app";
import type { threadListRpcContract } from "../../server.js";
import { PREFERENCES_CHANGED_CHANNEL } from "../../shared/preferences.js";
import {
  applyRemotePreferenceSignal,
  attachPreferencesStore,
  hydratePreferences,
  hydratePreferencesFromMirror,
  preferencesReadyAtom,
  layoutUnavailable,
} from "./preferences-sync.js";

export function usePreferencesReady(): boolean {
  return useAtomValue(preferencesReadyAtom());
}

let syncOwnerCount = 0;

function usePreferencesSync() {
  const rpc = useRpc<typeof threadListRpcContract>();
  const store = useStore();
  const connection = useRealtimeConnectionState();
  const pluginId = experimental_usePluginId();
  const refresh = () => {
    void hydratePreferences(rpc).catch(() => {
      // The store exposes the error to the list and keeps the last layout.
    });
  };
  useEffect(() => {
    attachPreferencesStore(store, pluginId);
    syncOwnerCount += 1;
    if (syncOwnerCount === 1 && !store.get(preferencesReadyAtom())) {
      hydratePreferencesFromMirror();
    }
    refresh();
    // BB only delivers signals from this plugin. Reconcile changes made
    // through the original list or its CLI as well as our relayed writes.
    const timer = window.setInterval(() => {
      if (!document.hidden) refresh();
    }, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      syncOwnerCount -= 1;
    };
  }, [pluginId, rpc, store, connection]);
  useRealtime(PREFERENCES_CHANGED_CHANNEL, applyRemotePreferenceSignal);
  return refresh;
}

export function PreferencesSync() {
  const refresh = usePreferencesSync();
  return useAtomValue(layoutUnavailable) ? (
    <p role="alert" className="p-2 text-sm">
      Layout unavailable. Preferences are read-only.{" "}
      <button className="underline" onClick={refresh}>Retry</button>
    </p>
  ) : null;
}
