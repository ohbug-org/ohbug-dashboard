import {
  and,
  count,
  eq,
  getDb,
  gte,
  lte,
  pageView as pageViewTable,
  userView as userViewTable,
  sql,
} from "@ohbug-dashboard/db";
import { z } from "zod";

import { pub } from "../base";

export const viewRouter = {
  getPageViewCount: pub
    .input(
      z.object({
        apiKey: z.string(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const conditions = [eq(pageViewTable.apiKey, input.apiKey)];
      if (input.startDate) conditions.push(gte(pageViewTable.createdAt, new Date(input.startDate)));
      if (input.endDate) conditions.push(lte(pageViewTable.createdAt, new Date(input.endDate)));
      const [r] = await db
        .select({ count: count() })
        .from(pageViewTable)
        .where(and(...conditions));
      return r?.count ?? 0;
    }),

  getUserViewCount: pub
    .input(
      z.object({
        apiKey: z.string(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const conditions = [eq(userViewTable.apiKey, input.apiKey)];
      if (input.startDate) conditions.push(gte(userViewTable.createdAt, new Date(input.startDate)));
      if (input.endDate) conditions.push(lte(userViewTable.createdAt, new Date(input.endDate)));
      const [r] = await db
        .select({ count: count() })
        .from(userViewTable)
        .where(and(...conditions));
      return r?.count ?? 0;
    }),

  getPVPathGroup: pub.input(z.object({ apiKey: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const result = await db.execute(sql`
        SELECT ("page_view"."device" -> 'url') AS value, count("page_view"."device" -> 'url')::int AS count
        FROM "page_view"
        WHERE "page_view"."apiKey" = ${input.apiKey}
        GROUP BY value ORDER BY value ASC LIMIT 10
      `);
    return result.rows as { value: string; count: number }[];
  }),

  getPVReferrerGroup: pub.input(z.object({ apiKey: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const result = await db.execute(sql`
        SELECT ("page_view"."device" -> 'referrer') AS value, count("page_view"."device" -> 'referrer')::int AS count
        FROM "page_view"
        WHERE "page_view"."apiKey" = ${input.apiKey}
        GROUP BY value ORDER BY value ASC LIMIT 10
      `);
    return result.rows as { value: string; count: number }[];
  }),
};
