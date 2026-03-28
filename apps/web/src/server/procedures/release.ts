import { unlink } from "node:fs/promises";

import { desc, eq, getDb, release as releaseTable } from "@ohbug-dashboard/db";
import { z } from "zod";

import { pub } from "../base";

export const releaseRouter = {
  list: pub
    .input(
      z.object({
        projectId: z.number(),
        page: z.number().default(0),
        pageSize: z.number().default(20),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      return db
        .select()
        .from(releaseTable)
        .where(eq(releaseTable.projectId, input.projectId))
        .orderBy(desc(releaseTable.updatedAt))
        .limit(input.pageSize)
        .offset(input.page * input.pageSize);
    }),

  get: pub.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const db = getDb();
    const [r] = await db.select().from(releaseTable).where(eq(releaseTable.id, input.id));
    if (!r) throw new Error("Release not found");
    return r;
  }),

  delete: pub.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const db = getDb();
    const [r] = await db.select().from(releaseTable).where(eq(releaseTable.id, input.id));
    if (r?.sourceMaps && Array.isArray(r.sourceMaps)) {
      for (const sm of r.sourceMaps as any[]) {
        if (sm?.path) await unlink(sm.path).catch(() => {});
      }
    }
    await db.delete(releaseTable).where(eq(releaseTable.id, input.id));
    return { success: true };
  }),
};
