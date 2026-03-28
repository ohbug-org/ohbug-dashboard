import { getDb, sql } from "@ohbug-dashboard/db";
import { format, subDays, subHours, addDays, addHours } from "date-fns";
import { z } from "zod";

import { pub } from "../base";

const VALID_METRICS = ["CLS", "FID", "LCP", "INP", "FCP", "TTFB"] as const;

export const metricRouter = {
  getTrends: pub
    .input(
      z.object({
        projectId: z.number(),
        type: z.enum(["24h", "14d"]),
        metric: z.enum(VALID_METRICS),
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

      const trends = (
        await db.execute(
          sql.raw(`
        SELECT to_char("metric"."createdAt", '${pgFormat}') AS time, avg("${input.metric}") as value
        FROM "metric"
        LEFT JOIN "project" ON "project"."apiKey" = "metric"."apiKey"
        WHERE "project"."id" = ${input.projectId}
        AND "metric"."createdAt" BETWEEN '${format(min, "yyyy-MM-dd HH:mm:ss")}' AND '${format(max, "yyyy-MM-dd HH:mm:ss")}'
        GROUP BY time
        ORDER BY time
      `),
        )
      ).rows as any[];

      return Array.from({ length: interval + 1 }).map((_, index) => {
        const time = format(addFn(min, index), fnsFormat);
        const match = trends.find((v: any) => v.time === time);
        return match ?? { time, value: 0 };
      });
    }),
};
