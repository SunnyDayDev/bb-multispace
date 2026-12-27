import { registerStorage } from "./src/storage";
import type { BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";
import { threadListRpcContract as layout } from "./vendor/thread-list/server.js";
import { PREFERENCES_CHANGED_CHANNEL } from "./vendor/thread-list/shared/preferences.js";

export default function multispace(bb: BbPluginApi) {
  registerStorage(bb);
  const pluginId = "thread-list";
  bb.rpc.register(layout, {
    listPreferences() {
      return bb.sdk.plugins.callRpc({
        pluginId,
        method: "listPreferences",
        input: null,
        outputSchema: layout.listPreferences.output,
      });
    },
    async setPreference(input) {
      const result = await bb.sdk.plugins.callRpc({
        pluginId,
        method: "setPreference",
        input: { ...input, value: z.json().parse(input.value) },
        outputSchema: layout.setPreference.output,
      });
      bb.realtime.publish(PREFERENCES_CHANGED_CHANNEL, {
        ...result,
        origin: input.origin ?? null,
      });
      return result;
    },
  });
}
