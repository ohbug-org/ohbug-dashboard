import {
  and,
  eq,
  event as eventTable,
  eventUser as eventUserTable,
  eventUsersOnIssues,
  eventUsersOnProjects,
  getDb,
  issue as issueTable,
  project as projectTable,
  alert as alertTable,
  feedback as feedbackTable,
  metric as metricTable,
  pageView as pageViewTable,
  userView as userViewTable,
} from "@ohbug-dashboard/db";
import { Worker } from "bullmq";
import { getConfig } from "config";

import { alertQueue } from "../queues";
import type {
  CreateEventParams,
  CreateFeedbackParams,
  CreateMetricParams,
  CreateViewParams,
} from "../types";

const connection = getConfig().db.redis;

async function handleEvent(data: CreateEventParams) {
  const db = getDb();
  const { event: ev, issueIntro, userIntro, metadata } = data;
  const now = new Date();

  // 1. Check project exists
  const [proj] = await db.select().from(projectTable).where(eq(projectTable.apiKey, ev.apiKey));
  if (!proj) throw new Error(`Project not found for apiKey: ${ev.apiKey}`);

  // 2. Upsert issue
  const [existingIssue] = await db.select().from(issueTable).where(eq(issueTable.id, issueIntro));

  if (!existingIssue) {
    await db.insert(issueTable).values({
      id: issueIntro,
      apiKey: ev.apiKey,
      appVersion: ev.appVersion,
      appType: ev.appType,
      releaseStage: ev.releaseStage,
      type: ev.type,
      metadata: JSON.stringify(metadata),
      createdAt: now,
      updatedAt: now,
    });
  } else {
    await db.update(issueTable).set({ updatedAt: now }).where(eq(issueTable.id, issueIntro));
  }

  // 3. Upsert event user
  const [existingUser] = await db
    .select()
    .from(eventUserTable)
    .where(eq(eventUserTable.id, userIntro));

  if (!existingUser) {
    await db.insert(eventUserTable).values({
      id: userIntro,
      ipAddress: ev.user.ipAddress!,
      uuid: ev.user.uuid,
      email: ev.user.email,
      name: ev.user.name,
      metadata: ev.user.metadata ? JSON.stringify(ev.user.metadata) : undefined,
      createdAt: now,
      updatedAt: now,
    });
  } else {
    await db.update(eventUserTable).set({ updatedAt: now }).where(eq(eventUserTable.id, userIntro));
  }

  // 4. Upsert eventUsersOnProjects
  const [existingEUP] = await db
    .select()
    .from(eventUsersOnProjects)
    .where(
      and(
        eq(eventUsersOnProjects.eventUserId, userIntro),
        eq(eventUsersOnProjects.apiKey, ev.apiKey),
      ),
    );
  if (!existingEUP) {
    await db.insert(eventUsersOnProjects).values({
      eventUserId: userIntro,
      apiKey: ev.apiKey,
      assignedAt: now,
    });
  }

  // 5. Create event
  const eventId = crypto.randomUUID();
  await db.insert(eventTable).values({
    id: eventId,
    apiKey: ev.apiKey,
    appVersion: ev.appVersion,
    appType: ev.appType,
    releaseStage: ev.releaseStage,
    timestamp: new Date(ev.timestamp),
    category: ev.category,
    type: ev.type,
    sdk: ev.sdk,
    detail: ev.detail,
    device: ev.device,
    actions: ev.actions,
    metadata: ev.metadata ? JSON.stringify(ev.metadata) : undefined,
    createdAt: now,
    userId: userIntro,
    issueId: issueIntro,
  });

  // 6. Upsert eventUsersOnIssues
  const [existingEUI] = await db
    .select()
    .from(eventUsersOnIssues)
    .where(
      and(
        eq(eventUsersOnIssues.issueId, issueIntro),
        eq(eventUsersOnIssues.eventUserId, userIntro),
      ),
    );
  if (!existingEUI) {
    await db.insert(eventUsersOnIssues).values({
      issueId: issueIntro,
      eventUserId: userIntro,
      assignedAt: now,
    });
  }

  // 7. Check alerts
  const alerts = await db.select().from(alertTable).where(eq(alertTable.projectId, proj.id));

  if (alerts.length > 0) {
    const [createdEvent] = await db.select().from(eventTable).where(eq(eventTable.id, eventId));
    const [iss] = await db.select().from(issueTable).where(eq(issueTable.id, issueIntro));

    if (createdEvent && iss) {
      await alertQueue.add(
        "alert",
        { event: createdEvent, issue: iss, alerts },
        { delay: 1000, removeOnComplete: true, removeOnFail: true, priority: 2 },
      );
    }
  }
}

async function handleMetric(data: CreateMetricParams) {
  const db = getDb();
  const { metric: m, userIntro } = data;
  const now = new Date();

  const [proj] = await db.select().from(projectTable).where(eq(projectTable.apiKey, m.apiKey));
  if (!proj) throw new Error(`Project not found for apiKey: ${m.apiKey}`);

  // Upsert event user
  const [existingUser] = await db
    .select()
    .from(eventUserTable)
    .where(eq(eventUserTable.id, userIntro));
  if (!existingUser) {
    await db.insert(eventUserTable).values({
      id: userIntro,
      ipAddress: m.user.ipAddress!,
      uuid: m.user.uuid,
      email: m.user.email,
      name: m.user.name,
      metadata: m.user.metadata ? JSON.stringify(m.user.metadata) : undefined,
      createdAt: now,
      updatedAt: now,
    });
    await db
      .insert(eventUsersOnProjects)
      .values({
        eventUserId: userIntro,
        apiKey: m.apiKey,
        assignedAt: now,
      })
      .onConflictDoNothing();
  }

  await db.insert(metricTable).values({
    id: crypto.randomUUID(),
    apiKey: m.apiKey,
    appVersion: m.appVersion,
    appType: m.appType,
    releaseStage: m.releaseStage,
    timestamp: new Date(m.timestamp),
    category: m.category,
    type: m.type,
    sdk: m.sdk,
    device: m.device,
    cls: m.detail.CLS,
    fcp: m.detail.FCP,
    fid: m.detail.FID,
    lcp: m.detail.LCP,
    ttfb: m.detail.TTFB,
    inp: m.detail.INP,
    createdAt: now,
    userId: userIntro,
  });
}

async function handleFeedback(data: CreateFeedbackParams) {
  const db = getDb();
  const { feedback: fb, userIntro } = data;
  const now = new Date();

  const [proj] = await db.select().from(projectTable).where(eq(projectTable.apiKey, fb.apiKey));
  if (!proj) throw new Error(`Project not found for apiKey: ${fb.apiKey}`);

  const [existingUser] = await db
    .select()
    .from(eventUserTable)
    .where(eq(eventUserTable.id, userIntro));
  if (!existingUser) {
    await db.insert(eventUserTable).values({
      id: userIntro,
      ipAddress: fb.user.ipAddress!,
      uuid: fb.user.uuid,
      email: fb.user.email,
      name: fb.user.name,
      metadata: fb.user.metadata ? JSON.stringify(fb.user.metadata) : undefined,
      createdAt: now,
      updatedAt: now,
    });
    await db
      .insert(eventUsersOnProjects)
      .values({
        eventUserId: userIntro,
        apiKey: fb.apiKey,
        assignedAt: now,
      })
      .onConflictDoNothing();
  }

  await db.insert(feedbackTable).values({
    id: crypto.randomUUID(),
    apiKey: fb.apiKey,
    appVersion: fb.appVersion,
    appType: fb.appType,
    releaseStage: fb.releaseStage,
    timestamp: new Date(fb.timestamp),
    category: fb.category,
    type: fb.type,
    sdk: fb.sdk,
    detail: fb.detail,
    device: fb.device,
    createdAt: now,
    userId: userIntro,
  });
}

async function handleView(type: "pageView" | "userView", data: CreateViewParams) {
  const db = getDb();
  const { view: v, userIntro } = data;
  const now = new Date();

  const [proj] = await db.select().from(projectTable).where(eq(projectTable.apiKey, v.apiKey));
  if (!proj) throw new Error(`Project not found for apiKey: ${v.apiKey}`);

  const [existingUser] = await db
    .select()
    .from(eventUserTable)
    .where(eq(eventUserTable.id, userIntro));
  if (!existingUser) {
    await db.insert(eventUserTable).values({
      id: userIntro,
      ipAddress: v.user.ipAddress!,
      uuid: v.user.uuid,
      email: v.user.email,
      name: v.user.name,
      metadata: v.user.metadata ? JSON.stringify(v.user.metadata) : undefined,
      createdAt: now,
      updatedAt: now,
    });
    await db
      .insert(eventUsersOnProjects)
      .values({
        eventUserId: userIntro,
        apiKey: v.apiKey,
        assignedAt: now,
      })
      .onConflictDoNothing();
  }

  const table = type === "pageView" ? pageViewTable : userViewTable;
  await db.insert(table).values({
    apiKey: v.apiKey,
    appVersion: v.appVersion,
    appType: v.appType,
    releaseStage: v.releaseStage,
    timestamp: new Date(v.timestamp),
    category: v.category,
    type: v.type,
    sdk: v.sdk,
    device: v.device,
    createdAt: now,
    userId: userIntro,
  });
}

export function createEventWorker() {
  return new Worker(
    "document",
    async (job) => {
      try {
        switch (job.name) {
          case "event":
            await handleEvent(job.data as CreateEventParams);
            break;
          case "metric":
            await handleMetric(job.data as CreateMetricParams);
            break;
          case "feedback":
            await handleFeedback(job.data as CreateFeedbackParams);
            break;
          case "pageView":
            await handleView("pageView", job.data as CreateViewParams);
            break;
          case "userView":
            await handleView("userView", job.data as CreateViewParams);
            break;
        }
      } catch (error) {
        console.error(`[EventWorker] Error processing ${job.name}:`, error);
        throw error;
      }
    },
    { connection },
  );
}
