import {
  count,
  desc,
  eq,
  event as eventTable,
  getDb,
  project as projectTable,
  usersOnProjects,
  user as userTable,
  sql,
} from "@ohbug-dashboard/db";
import { format, subDays, subHours, addDays, addHours } from "date-fns";
import { z } from "zod";

import { pub } from "../base";

export const projectRouter = {
  list: pub.input(z.object({ userId: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const projects = await db
      .select({ project: projectTable })
      .from(projectTable)
      .innerJoin(usersOnProjects, eq(usersOnProjects.projectId, projectTable.id))
      .where(eq(usersOnProjects.userId, input.userId))
      .orderBy(desc(projectTable.createdAt));
    return projects.map((r) => r.project);
  }),

  listWithEventCount: pub.input(z.object({ userId: z.string() })).handler(async ({ input }) => {
    const db = getDb();
    const projects = await db
      .select({ project: projectTable })
      .from(projectTable)
      .innerJoin(usersOnProjects, eq(usersOnProjects.projectId, projectTable.id))
      .where(eq(usersOnProjects.userId, input.userId))
      .orderBy(desc(projectTable.createdAt));

    const result = [];
    for (const { project } of projects) {
      const [eventCount] = await db
        .select({ count: count() })
        .from(eventTable)
        .where(eq(eventTable.apiKey, project.apiKey));
      result.push({ ...project, eventCount: eventCount?.count ?? 0 });
    }
    return result;
  }),

  get: pub.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const db = getDb();
    const [project] = await db.select().from(projectTable).where(eq(projectTable.id, input.id));
    if (!project) throw new Error("Project not found");
    return project;
  }),

  getWithMembers: pub.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const db = getDb();
    const [project] = await db.select().from(projectTable).where(eq(projectTable.id, input.id));
    if (!project) throw new Error("Project not found");

    const members = await db
      .select({ user: userTable })
      .from(usersOnProjects)
      .innerJoin(userTable, eq(userTable.id, usersOnProjects.userId))
      .where(eq(usersOnProjects.projectId, input.id));

    return { ...project, members: members.map((m) => m.user) };
  }),

  create: pub
    .input(
      z.object({
        name: z.string(),
        type: z.string(),
        apiKey: z.string(),
        userId: z.string(),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const now = new Date();

      // Check if user has any projects
      const existing = await db
        .select()
        .from(usersOnProjects)
        .where(eq(usersOnProjects.userId, input.userId));
      const isDefault = existing.length === 0;

      const [project] = await db
        .insert(projectTable)
        .values({
          name: input.name,
          type: input.type,
          apiKey: input.apiKey,
          default: isDefault,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      await db.insert(usersOnProjects).values({
        userId: input.userId,
        projectId: project.id,
        assignedAt: now,
      });

      return project;
    }),

  update: pub
    .input(
      z.object({
        id: z.number(),
        data: z.object({
          name: z.string().optional(),
          type: z.string().optional(),
          image: z.string().nullable().optional(),
        }),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const [project] = await db
        .update(projectTable)
        .set({ ...input.data, updatedAt: new Date() })
        .where(eq(projectTable.id, input.id))
        .returning();
      return project;
    }),

  getTrends: pub
    .input(
      z.object({
        id: z.number(),
        type: z.enum(["24h", "14d"]),
      }),
    )
    .handler(async ({ input }) => {
      const db = getDb();
      const [project] = await db.select().from(projectTable).where(eq(projectTable.id, input.id));
      if (!project) throw new Error("Project not found");

      const pgFormat = input.type === "14d" ? "YYYY-MM-DD" : "YYYY-MM-DD HH";
      const fnsFormat = input.type === "14d" ? "yyyy-MM-dd" : "yyyy-MM-dd HH";
      const interval = input.type === "14d" ? 14 : 24;
      const max = new Date();
      const min = input.type === "14d" ? subDays(max, interval) : subHours(max, interval);
      const addFn = input.type === "14d" ? addDays : addHours;

      const trends = await db.execute(sql`
        SELECT to_char("event"."createdAt", ${pgFormat}) AS time, count("event".*)::int
        FROM "event"
        WHERE "event"."apiKey" = ${project.apiKey}
        AND "event"."createdAt" BETWEEN ${format(min, "yyyy-MM-dd HH:mm:ss")} AND ${format(max, "yyyy-MM-dd HH:mm:ss")}
        GROUP BY time
      `);

      return Array.from({ length: interval + 1 }).map((_, index) => {
        const time = format(addFn(min, index), fnsFormat);
        const match = (trends.rows as any[]).find((v: any) => v.time === time);
        if (match) return match;
        return { time, count: 0 };
      });
    }),
};
