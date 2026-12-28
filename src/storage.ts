import { defineRpcContract, type BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";
import { collection, id, type Collection, type Space } from "./spaces";

export const definitions = defineRpcContract({
  readSpaces: { input: z.null(), output: collection },
  addProjectToSpace: {
    input: z.strictObject({ spaceId: id, projectId: id }),
    output: collection,
  },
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
  function update(owner: string, edit: (saved: Collection) => Space[] | null) {
    const db = database();
    const result = db
      .transaction(() => {
        const saved = read(db, owner);
        const spaces = edit(saved);
        if (!spaces) return { changed: false, current: saved };
        const current = { revision: saved.revision + 1, spaces };
        db.prepare(
          "INSERT OR REPLACE INTO definitions(owner,payload) VALUES(?,?)",
        ).run(owner, JSON.stringify({ version: 1, ...current }));
        return { changed: true, current };
      })
      .immediate();
    if (result.changed) bb.realtime.publish("spaces-changed", null);
    return result;
  }
  bb.rpc.register(definitions, {
    async readSpaces(_, ctx) {
      return read(database(), ctx.experimental_user.id);
    },
    async addProjectToSpace({ spaceId, projectId }, ctx) {
      const projects = await bb.sdk.projects.list();
      if (!projects.some((p) => p.id === projectId && p.kind === "standard"))
        throw new Error("Project unavailable.");
      return update(ctx.experimental_user.id, ({ spaces }) => {
        const space = spaces.find((s) => s.id === spaceId);
        if (!space) throw new Error("Space unavailable.");
        if (space.projectIds.includes(projectId)) return null;
        space.projectIds.push(projectId);
        return spaces;
      }).current;
    },
    async saveSpaces(input, ctx) {
      const owner = ctx.experimental_user.id;
      const projects = await bb.sdk.projects.list({ includePersonal: true });
      const allowed = new Set(projects.map((p) => p.id));
      if (input.spaces.some((s) => s.projectIds.some((id) => !allowed.has(id))))
        throw new Error("Project unavailable. Refresh memberships.");
      const { changed, current } = update(owner, (saved) =>
        saved.revision === input.revision ? input.spaces : null,
      );
      return { conflict: !changed, current };
    },
  });
}
