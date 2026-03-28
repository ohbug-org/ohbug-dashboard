import {
  alert as alertTable,
  alertEvent as alertEventTable,
  count,
  eq,
  event as eventTable,
  eventUsersOnIssues,
  getDb,
} from "@ohbug-dashboard/db";
import { Worker } from "bullmq";
import type { Action } from "common";
import { getConfig } from "config";

import { getAlertContent, getAlertStatus } from "../lib/alert-core";
import { sendEmail } from "../lib/email";
import { sendWebhook } from "../lib/webhook";
import type { GetAlertStatusParams } from "../types";

const connection = getConfig().db.redis;

export function createAlertWorker() {
  return new Worker(
    "alert",
    async (job) => {
      try {
        const data = job.data as GetAlertStatusParams;
        if (!data) return;

        const db = getDb();

        const [issueEventsResult] = await db
          .select({ count: count() })
          .from(eventTable)
          .where(eq(eventTable.issueId, data.issue.id));
        const issueEventsCount = issueEventsResult?.count ?? 0;

        const issueUsers = await db
          .select()
          .from(eventUsersOnIssues)
          .where(eq(eventUsersOnIssues.issueId, data.issue.id));
        const issueUsersCount = issueUsers.length;

        const status = await getAlertStatus(data.event, data.issue, issueEventsCount, data.alerts);

        if (status.length === 0) return;

        for (const item of status) {
          if (!item.alert) continue;

          const alertContent = getAlertContent(
            data.event,
            data.issue,
            issueEventsCount,
            issueUsersCount,
            item.alert,
          );

          for (const action of item.alert.actions as unknown as Action[]) {
            if (action.type === "email") {
              const config = getConfig();
              if (config.email?.server && config.email?.from) {
                await sendEmail({
                  server: config.email.server,
                  from: config.email.from,
                  to: action.uri,
                  title: alertContent.title,
                  text: alertContent.text,
                  html: alertContent.html,
                });
              }
            } else if (action.type === "webhook") {
              await sendWebhook(
                {
                  title: alertContent.title,
                  text: alertContent.text,
                  markdown: alertContent.markdown,
                },
                action,
              );
            }
          }

          // Record alert event
          await db.insert(alertEventTable).values({
            alertId: item.alert.id,
            eventId: data.event.id,
            issueId: data.issue.id,
            createdAt: new Date(),
          });

          // Update alert recentlyAt
          await db
            .update(alertTable)
            .set({ recentlyAt: new Date() })
            .where(eq(alertTable.id, item.alert.id));
        }
      } catch (error) {
        console.error("[AlertWorker] Error:", error);
        throw error;
      }
    },
    { connection },
  );
}
