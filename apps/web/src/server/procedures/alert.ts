import {
  desc,
  eq,
  getDb,
  alert as alertTable,
  alertEvent as alertEventTable,
  event as eventTable,
  issue as issueTable,
  sql,
} from "@ohbug-dashboard/db";
import { format, subDays, subHours, addDays, addHours } from "date-fns";
import { z } from "zod";

import { pub } from "../base";

export const alertRouter = {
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
        .from(alertTable)
        .where(eq(alertTable.projectId, input.projectId))
        .orderBy(desc(alertTable.updatedAt))
        .limit(input.pageSize)
        .offset(input.page * input.pageSize);
    }),

  get: pub.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const db = getDb();
    const [a] = await db.select().from(alertTable).where(eq(alertTable.id, input.id));
    if (!a) throw new Error("Alert not found");
    return a;
  }),

  create: pub
    .input(
      z.object({
        projectId: z.number(),
        name: z.string(),
        releaseStage: z.string().default("production"),
        level: z.enum(["serious", "warning", "default"]),
        interval: z.string(),
        actions: z.any(),
        conditions: z.any(),
        filters: z.any(),
        conditionMatch: z.enum(["every", "all"]),
        filterMatch: z.enum(["every", "all"]),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const now = new Date();
      const [a] = await db
        .insert(alertTable)
        .values({
          ...input,
          enabled: true,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      return a;
    }),

  update: pub
    .input(
      z.object({
        id: z.number(),
        data: z.object({
          name: z.string().optional(),
          releaseStage: z.string().optional(),
          level: z.enum(["serious", "warning", "default"]).optional(),
          interval: z.string().optional(),
          enabled: z.boolean().optional(),
          actions: z.any().optional(),
          conditions: z.any().optional(),
          filters: z.any().optional(),
          conditionMatch: z.enum(["every", "all"]).optional(),
          filterMatch: z.enum(["every", "all"]).optional(),
        }),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const [a] = await db
        .update(alertTable)
        .set({ ...input.data, updatedAt: new Date() })
        .where(eq(alertTable.id, input.id))
        .returning();
      return a;
    }),

  delete: pub.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const db = getDb();
    await db.delete(alertTable).where(eq(alertTable.id, input.id));
    return { success: true };
  }),

  getEvents: pub.input(z.object({ alertId: z.number() })).handler(async ({ input }) => {
    const db = getDb();
    const events = await db
      .select({
        alertEvent: alertEventTable,
        event: eventTable,
        issue: issueTable,
      })
      .from(alertEventTable)
      .innerJoin(eventTable, eq(alertEventTable.eventId, eventTable.id))
      .innerJoin(issueTable, eq(alertEventTable.issueId, issueTable.id))
      .where(eq(alertEventTable.alertId, input.alertId))
      .orderBy(desc(alertEventTable.createdAt));
    return events;
  }),

  getEventTrends: pub
    .input(z.object({ id: z.number(), type: z.enum(["24h", "14d"]) }))
    .handler(async ({ input }) => {
      const db = getDb();
      const interval = input.type === "14d" ? 14 : 24;
      const pgFormat = input.type === "14d" ? "YYYY-MM-DD" : "YYYY-MM-DD HH";
      const fnsFormat = input.type === "14d" ? "yyyy-MM-dd" : "yyyy-MM-dd HH";
      const max = new Date();
      const min = input.type === "14d" ? subDays(max, interval) : subHours(max, interval);
      const addFn = input.type === "14d" ? addDays : addHours;

      const trends = (
        await db.execute(
          sql.raw(`
        SELECT to_char("alert_event"."createdAt", '${pgFormat}') AS time, count("alert_event".*)::int
        FROM "alert_event"
        WHERE "alert_event"."alertId" = ${input.id}
        AND "alert_event"."createdAt" BETWEEN '${format(min, "yyyy-MM-dd HH:mm:ss")}' AND '${format(max, "yyyy-MM-dd HH:mm:ss")}'
        GROUP BY time
      `),
        )
      ).rows as any[];

      return Array.from({ length: interval + 1 }).map((_, index) => {
        const time = format(addFn(min, index), fnsFormat);
        const match = trends.find((v: any) => v.time === time);
        return match ?? { time, count: 0 };
      });
    }),
};
