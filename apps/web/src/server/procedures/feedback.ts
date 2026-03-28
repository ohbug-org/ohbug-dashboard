import {
  desc,
  eq,
  getDb,
  feedback as feedbackTable,
  eventUser as eventUserTable,
  project as projectTable,
} from "@ohbug-dashboard/db";
import { z } from "zod";

import { pub } from "../base";

export const feedbackRouter = {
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
      const feedbacks = await db
        .select()
        .from(feedbackTable)
        .where(eq(feedbackTable.apiKey, project.apiKey))
        .orderBy(desc(feedbackTable.createdAt))
        .limit(input.pageSize)
        .offset(input.page * input.pageSize);
      const result = [];
      for (const fb of feedbacks) {
        const [user] = await db
          .select()
          .from(eventUserTable)
          .where(eq(eventUserTable.id, fb.userId));
        result.push({ ...fb, user });
      }
      return result;
    }),

  get: pub.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const [fb] = await db.select().from(feedbackTable).where(eq(feedbackTable.id, input.id));
    if (!fb) throw new Error("Feedback not found");
    const [user] = await db.select().from(eventUserTable).where(eq(eventUserTable.id, fb.userId));
    return { ...fb, user };
  }),
};
