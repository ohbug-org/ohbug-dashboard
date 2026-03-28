import { eq, getDb, user as userTable, usersOnProjects } from "@ohbug-dashboard/db";
import { z } from "zod";

import { pub } from "../base";

export const userRouter = {
  get: pub.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const [u] = await db.select().from(userTable).where(eq(userTable.id, input.id));
    if (!u) throw new Error("User not found");
    return u;
  }),

  bindProjectMember: pub
    .input(z.object({ projectId: z.number(), userId: z.string() }))
    .handler(async ({ input }) => {
      const db = getDb();
      await db
        .insert(usersOnProjects)
        .values({
          userId: input.userId,
          projectId: input.projectId,
          assignedAt: new Date(),
        })
        .onConflictDoNothing();
      return { success: true };
    }),
};
