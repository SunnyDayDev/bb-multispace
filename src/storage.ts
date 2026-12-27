import { defineRpcContract, type BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";
import { collection } from "./spaces";

export const definitions = defineRpcContract({
  readSpaces: { input: z.null(), output: collection },
  saveSpaces: {
    input: collection,
    output: z.strictObject({ conflict: z.boolean(), current: collection }),
  },
});
const payload = collection.extend({ version: z.literal(1) });

export function registerStorage(bb: BbPluginApi) {
  function database() {
    const db = bb.storage.database();
    bb.storage.migrate(db, [
      "CREATE TABLE definitions (owner TEXT PRIMARY KEY, payload TEXT NOT NULL)",
    ]);
    return db;
  }
  function read(db: ReturnType<typeof database>, owner: string) {
    const row = db
      .prepare("SELECT payload FROM definitions WHERE owner=?")
      .get(owner) as { payload: string } | undefined;
    if (!row) return { revision: 0, spaces: [] };
    const { revision, spaces } = payload.parse(JSON.parse(row.payload));
    return { revision, spaces };
  }
  bb.rpc.register(definitions, {
    async readSpaces(_, ctx) {
      return read(database(), ctx.experimental_user.id);
    },
    async saveSpaces(input, ctx) {
      const db = database();
      const owner = ctx.experimental_user.id;
      const projects = await bb.sdk.projects.list({ includePersonal: true });
      const allowed = new Set(projects.map((p) => p.id));
      if (input.spaces.some((s) => s.projectIds.some((id) => !allowed.has(id))))
        throw new Error("Project unavailable. Refresh memberships.");
      const result = db
        .transaction(() => {
          const saved = read(db, owner);
          if (saved.revision !== input.revision)
            return { conflict: true, current: saved };
          const current = {
            revision: saved.revision + 1,
            spaces: input.spaces,
          };
          db.prepare(
            "INSERT OR REPLACE INTO definitions(owner,payload) VALUES(?,?)",
          ).run(owner, JSON.stringify({ version: 1, ...current }));
          return { conflict: false, current };
        })
        .immediate();
      if (!result.conflict) bb.realtime.publish("spaces-changed", null);
      return result;
    },
  });
}
