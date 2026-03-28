import {
  count,
  desc,
  eq,
  getDb,
  eventUser as eventUserTable,
  eventUsersOnProjects,
  eventUsersOnIssues,
  event as eventTable,
  feedback as feedbackTable,
  metric as metricTable,
  pageView as pageViewTable,
  userView as userViewTable,
  project as projectTable,
} from "@ohbug-dashboard/db";
import { z } from "zod";

import { pub } from "../base";

export const eventUserRouter = {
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
      const [project] = await db
        .select()
        .from(projectTable)
        .where(eq(projectTable.id, input.projectId));
      if (!project) return [];

      // Get event users for this project
      const userLinks = await db
        .select()
        .from(eventUsersOnProjects)
        .where(eq(eventUsersOnProjects.apiKey, project.apiKey))
        .limit(input.pageSize)
        .offset(input.page * input.pageSize);

      const result = [];
      for (const link of userLinks) {
        const [user] = await db
          .select()
          .from(eventUserTable)
          .where(eq(eventUserTable.id, link.eventUserId));
        if (!user) continue;
        const [issueCount] = await db
          .select({ count: count() })
          .from(eventUsersOnIssues)
          .where(eq(eventUsersOnIssues.eventUserId, user.id));
        const [metricCount] = await db
          .select({ count: count() })
          .from(metricTable)
          .where(eq(metricTable.userId, user.id));
        const [feedbackCount] = await db
          .select({ count: count() })
          .from(feedbackTable)
          .where(eq(feedbackTable.userId, user.id));
        const [pvCount] = await db
          .select({ count: count() })
          .from(pageViewTable)
          .where(eq(pageViewTable.userId, user.id));
        const [uvCount] = await db
          .select({ count: count() })
          .from(userViewTable)
          .where(eq(userViewTable.userId, user.id));
        result.push({
          ...user,
          _count: {
            issues: issueCount?.count ?? 0,
            metrics: metricCount?.count ?? 0,
            feedbacks: feedbackCount?.count ?? 0,
            pageViews: pvCount?.count ?? 0,
            userViews: uvCount?.count ?? 0,
          },
        });
      }
      return result;
    }),

  get: pub.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const [user] = await db.select().from(eventUserTable).where(eq(eventUserTable.id, input.id));
    if (!user) throw new Error("EventUser not found");
    const events = await db
      .select()
      .from(eventTable)
      .where(eq(eventTable.userId, user.id))
      .orderBy(desc(eventTable.createdAt))
      .limit(10);
    const feedbacks = await db
      .select()
      .from(feedbackTable)
      .where(eq(feedbackTable.userId, user.id))
      .orderBy(desc(feedbackTable.createdAt))
      .limit(10);
    return { ...user, events, feedbacks };
  }),
};
