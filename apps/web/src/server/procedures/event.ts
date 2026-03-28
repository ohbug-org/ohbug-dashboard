import {
  desc,
  eq,
  getDb,
  event as eventTable,
  eventUser as eventUserTable,
  release as releaseTable,
  project as projectTable,
} from "@ohbug-dashboard/db";
import type { ReceiveSourceMapFile } from "common";
import { z } from "zod";

import { pub } from "../base";

async function getEventSource(ev: any) {
  try {
    const { getStackFrame, getTheSourceByError } = await import("source-map-trace");
    const stackFrame = getStackFrame(ev.detail);
    if (!stackFrame) return undefined;

    const db = getDb();
    const [rel] = await db.select().from(releaseTable).where(eq(releaseTable.apiKey, ev.apiKey));
    if (!rel) return undefined;

    const sourceMaps = rel.sourceMaps as unknown as ReceiveSourceMapFile[];
    const target = sourceMaps?.find(({ originalname }) => {
      const name = originalname.split(".map")[0];
      return stackFrame.fileName?.includes(name);
    });
    if (target) return getTheSourceByError(target.path, ev.detail);
    return undefined;
  } catch {
    return undefined;
  }
}

export const eventRouter = {
  get: pub
    .input(z.object({ id: z.string().optional(), issueId: z.string().optional() }))
    .handler(async ({ input }) => {
      const db = getDb();
      let ev: any;
      if (input.id) {
        [ev] = await db.select().from(eventTable).where(eq(eventTable.id, input.id));
      } else if (input.issueId) {
        [ev] = await db
          .select()
          .from(eventTable)
          .where(eq(eventTable.issueId, input.issueId))
          .orderBy(desc(eventTable.createdAt))
          .limit(1);
      }
      if (!ev) return null;

      // Get user
      const [user] = await db.select().from(eventUserTable).where(eq(eventUserTable.id, ev.userId));
      const source = await getEventSource(ev);
      return { ...ev, user, source };
    }),

  listByIssue: pub
    .input(
      z.object({
        issueId: z.string(),
        page: z.number().default(0),
        pageSize: z.number().default(20),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const events = await db
        .select()
        .from(eventTable)
        .where(eq(eventTable.issueId, input.issueId))
        .orderBy(desc(eventTable.createdAt))
        .limit(input.pageSize)
        .offset(input.page * input.pageSize);

      // Get users for each event
      const result = [];
      for (const ev of events) {
        const [user] = await db
          .select()
          .from(eventUserTable)
          .where(eq(eventUserTable.id, ev.userId));
        result.push({ ...ev, user });
      }
      return result;
    }),

  listByProject: pub
    .input(
      z.object({
        projectId: z.number(),
        page: z.number().default(0),
        pageSize: z.number().default(20),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const [project] = await db
        .select()
        .from(projectTable)
        .where(eq(projectTable.id, input.projectId));
      if (!project) return [];
      return db
        .select()
        .from(eventTable)
        .where(eq(eventTable.apiKey, project.apiKey))
        .orderBy(desc(eventTable.createdAt))
        .limit(input.pageSize)
        .offset(input.page * input.pageSize);
    }),
};
