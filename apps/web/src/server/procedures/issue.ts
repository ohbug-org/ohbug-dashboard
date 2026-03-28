import {
  count,
  desc,
  eq,
  event as eventTable,
  eventUsersOnIssues,
  getDb,
  inArray,
  issue as issueTable,
  project as projectTable,
  sql,
} from "@ohbug-dashboard/db";
import { format, subDays, subHours, addDays, addHours } from "date-fns";
import { z } from "zod";

import { pub } from "../base";

export const issueRouter = {
  list: pub
    .input(
      z.object({
        projectId: z.number(),
        page: z.number().default(0),
        pageSize: z.number().default(20),
        query: z.string().optional(),
        orderBy: z.enum(["updatedAt", "createdAt", "events", "users"]).default("updatedAt"),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const [project] = await db
        .select()
        .from(projectTable)
        .where(eq(projectTable.id, input.projectId));
      if (!project) throw new Error("Project not found");

      const issues = await db
        .select()
        .from(issueTable)
        .where(eq(issueTable.apiKey, project.apiKey))
        .orderBy(
          desc(
            issueTable[
              input.orderBy === "events" || input.orderBy === "users" ? "updatedAt" : input.orderBy
            ],
          ),
        )
        .limit(input.pageSize)
        .offset(input.page * input.pageSize);

      // Get counts for each issue
      const result = [];
      for (const issue of issues) {
        const [evCount] = await db
          .select({ count: count() })
          .from(eventTable)
          .where(eq(eventTable.issueId, issue.id));
        const [userCount] = await db
          .select({ count: count() })
          .from(eventUsersOnIssues)
          .where(eq(eventUsersOnIssues.issueId, issue.id));
        result.push({
          ...issue,
          _count: {
            events: evCount?.count ?? 0,
            users: userCount?.count ?? 0,
          },
        });
      }
      return result;
    }),

  get: pub.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const [issue] = await db.select().from(issueTable).where(eq(issueTable.id, input.id));
    if (!issue) throw new Error("Issue not found");

    const [evCount] = await db
      .select({ count: count() })
      .from(eventTable)
      .where(eq(eventTable.issueId, issue.id));
    const [userCount] = await db
      .select({ count: count() })
      .from(eventUsersOnIssues)
      .where(eq(eventUsersOnIssues.issueId, issue.id));

    return {
      ...issue,
      _count: {
        events: evCount?.count ?? 0,
        users: userCount?.count ?? 0,
      },
    };
  }),

  getTrends: pub
    .input(
      z.object({
        ids: z.string(),
        type: z.enum(["24h", "14d"]),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const pgFormat = input.type === "14d" ? "YYYY-MM-DD" : "YYYY-MM-DD HH";
      const fnsFormat = input.type === "14d" ? "yyyy-MM-dd" : "yyyy-MM-dd HH";
      const interval = input.type === "14d" ? 14 : 24;
      const max = new Date();
      const min = input.type === "14d" ? subDays(max, interval) : subHours(max, interval);
      const addFn = input.type === "14d" ? addDays : addHours;

      const idList = input.ids.split(",");
      const list = `(${idList.map((v) => `'${v}'`).join(",")})`;

      const trends = (
        await db.execute(
          sql.raw(`
          SELECT "issueId", to_char("event"."createdAt", '${pgFormat}') AS time, count("event".*)::int
          FROM "event"
          WHERE "event"."issueId" IN ${list}
          AND "event"."createdAt" BETWEEN '${format(min, "yyyy-MM-dd HH:mm:ss")}' AND '${format(max, "yyyy-MM-dd HH:mm:ss")}'
          GROUP BY time, "issueId"
          ORDER BY "issueId"
        `),
        )
      ).rows as any[];

      const result: Record<string, any[]> = {};
      for (const issueId of idList) {
        result[issueId] = Array.from({ length: interval + 1 }).map((_, index) => {
          const time = format(addFn(min, index), fnsFormat);
          const match = trends.find((v: any) => v.time === time && v.issueId === issueId);
          if (match) return match;
          return { issueId, time, count: 0 };
        });
      }
      return result;
    }),

  delete: pub.input(z.object({ ids: z.array(z.string()) })).handler(async ({ input }) => {
    const db = getDb();
    await db.delete(issueTable).where(inArray(issueTable.id, input.ids));
    return { success: true };
  }),
};
