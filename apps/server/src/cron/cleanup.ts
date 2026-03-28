import {
  feedback as feedbackTable,
  getDb,
  issue as issueTable,
  lte,
  metric as metricTable,
  pageView as pageViewTable,
  userView as userViewTable,
} from "@ohbug-dashboard/db";
import { getConfig } from "config";
import { subDays } from "date-fns";
import cron from "node-cron";

export function setupCron() {
  // Every day at 3am
  cron.schedule("0 3 * * *", async () => {
    try {
      const db = getDb();
      const dataExpirationTime = getConfig().options?.dataExpirationTime ?? 7;
      const threshold = subDays(new Date(), dataExpirationTime);

      await db.delete(metricTable).where(lte(metricTable.createdAt, threshold));
      console.log(`[Cron] Metrics from ${dataExpirationTime} days ago deleted`);

      await db.delete(feedbackTable).where(lte(feedbackTable.createdAt, threshold));
      console.log(`[Cron] Feedbacks from ${dataExpirationTime} days ago deleted`);

      await db.delete(pageViewTable).where(lte(pageViewTable.createdAt, threshold));
      console.log(`[Cron] PageViews from ${dataExpirationTime} days ago deleted`);

      await db.delete(userViewTable).where(lte(userViewTable.createdAt, threshold));
      console.log(`[Cron] UserViews from ${dataExpirationTime} days ago deleted`);

      await db.delete(issueTable).where(lte(issueTable.createdAt, threshold));
      console.log(`[Cron] Issues/Events from ${dataExpirationTime} days ago deleted`);
    } catch (error) {
      console.error("[Cron] Cleanup error:", error);
    }
  });

  console.log("✅ Cron jobs scheduled: daily cleanup at 3am");
}
