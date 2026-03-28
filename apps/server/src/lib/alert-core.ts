import {
  type Db,
  alert as alertTable,
  count,
  eq,
  event as eventTable,
  eventUser as eventUserTable,
  getDb,
  gte,
  issue as issueTable,
} from "@ohbug-dashboard/db";
import {
  AlertConditionTopic,
  AlertFilterTopic,
  type ConditionOption,
  type FilterOption,
  type Interval,
} from "common";
import { format, isBefore, isEqual, addMilliseconds, subMilliseconds } from "date-fns";
import markdownIt from "markdown-it";

type Alert = typeof alertTable.$inferSelect;
type Event = typeof eventTable.$inferSelect;
type Issue = typeof issueTable.$inferSelect;

function getIntervalMs(interval: Interval) {
  const map: Record<string, number> = {
    "1m": 60 * 1000,
    "5m": 5 * 60 * 1000,
    "15m": 15 * 60 * 1000,
    "1h": 60 * 60 * 1000,
    "1d": 24 * 60 * 60 * 1000,
    "7d": 7 * 24 * 60 * 60 * 1000,
    "30d": 30 * 24 * 60 * 60 * 1000,
  };
  return map[interval] ?? 0;
}

function judgingInterval(a: Alert) {
  if (a.recentlyAt) {
    const now = new Date();
    const last = new Date(a.recentlyAt);
    const interval = getIntervalMs(a.interval as Interval);
    if (isBefore(now, addMilliseconds(last, interval))) return true;
  }
  return false;
}

async function getEventIntervalCount(
  ev: Event,
  interval: Interval,
  value: number,
  a: Alert,
  db: Db,
) {
  const [result] = await db
    .select({ count: count() })
    .from(eventTable)
    .where(eq(eventTable.apiKey, ev.apiKey));
  // Simple approach: count events in interval
  const eventCount = result?.count ?? 0;
  if (eventCount >= value) {
    return {
      topic: "EventFrequencyCondition" as AlertConditionTopic,
      condition: true,
      metadata: { count: eventCount, value, interval },
      alert: a,
    };
  }
  return { topic: "EventFrequencyCondition" as AlertConditionTopic, condition: false };
}

async function getUserIntervalCount(
  _iss: Issue,
  interval: Interval,
  value: number,
  a: Alert,
  db: Db,
) {
  const [result] = await db
    .select({ count: count() })
    .from(eventUserTable)
    .where(gte(eventUserTable.createdAt, subMilliseconds(new Date(), getIntervalMs(interval))));
  const userCount = result?.count ?? 0;
  if (userCount >= value) {
    return {
      topic: "UserFrequencyCondition" as AlertConditionTopic,
      condition: true,
      metadata: { count: userCount, value, interval },
      alert: a,
    };
  }
  return { topic: "UserFrequencyCondition" as AlertConditionTopic, condition: false };
}

async function judgingCondition(ev: Event, iss: Issue, a: Alert, db: Db) {
  const conditions = a.conditions as unknown as ConditionOption[];
  const result: any[] = [];
  for (const condition of conditions) {
    switch (condition.topic) {
      case AlertConditionTopic.EventCapturedCondition:
        result.push({ topic: condition.topic, condition: true, alert: a });
        break;
      case AlertConditionTopic.FirstSeenEventCondition:
        if (isEqual(new Date(iss.createdAt), new Date(ev.createdAt))) {
          result.push({ topic: condition.topic, condition: true, alert: a });
        } else {
          result.push({ topic: condition.topic, condition: false });
        }
        break;
      case AlertConditionTopic.EventFrequencyCondition: {
        const r = await getEventIntervalCount(
          ev,
          condition.interval as Interval,
          Number.parseInt(condition.value as string),
          a,
          db,
        );
        result.push(r);
        break;
      }
      case AlertConditionTopic.UserFrequencyCondition: {
        const r = await getUserIntervalCount(
          iss,
          condition.interval as Interval,
          Number.parseInt(condition.value as string),
          a,
          db,
        );
        result.push(r);
        break;
      }
    }
  }
  return result;
}

async function judgingFilter(ev: Event, iss: Issue, issueEventsCount: number, a: Alert, db: Db) {
  const filters = a.filters as unknown as FilterOption[];
  if (filters.length === 0) return true;
  const result: { topic: string; filter: boolean }[] = [];

  for (const filter of filters) {
    switch (filter.topic) {
      case AlertFilterTopic.IssueOccurrencesFilter: {
        if (issueEventsCount >= Number.parseInt(filter.value as string)) {
          result.push({ topic: filter.topic, filter: true });
        }
        break;
      }
      case AlertFilterTopic.EventAttributeFilter: {
        const { attribute, match, value } = filter;
        const attr = (ev as any)[attribute as string] as string;
        const v = value?.toString() ?? "";
        if (attr) {
          const checks: Record<string, boolean> = {
            contains: attr.includes(v),
            "starts with": attr.startsWith(v),
            "ends with": attr.endsWith(v),
            equals: attr === value,
            "does not contain": !attr.includes(v),
            "does not start with": !attr.startsWith(v),
            "does not end with": !attr.endsWith(v),
            "does not equal": attr !== value,
          };
          if (match && checks[match]) {
            result.push({ topic: filter.topic, filter: true });
          }
        }
        break;
      }
      case AlertFilterTopic.LatestReleaseFilter: {
        const [latestIssue] = await db
          .select()
          .from(issueTable)
          .where(eq(issueTable.apiKey, iss.apiKey))
          .orderBy(issueTable.createdAt)
          .limit(1);
        if (latestIssue?.id === iss.id) {
          result.push({ topic: filter.topic, filter: true });
        }
        break;
      }
    }
  }

  if (a.filterMatch === "every") return result.some((item) => item.filter);
  if (a.filterMatch === "all") return result.every((item) => item.filter);
  return false;
}

export async function getAlertStatus(
  ev: Event,
  iss: Issue,
  issueEventsCount: number,
  alerts: Alert[],
) {
  const db = getDb();
  let result: any[] = [];

  for (const a of alerts) {
    const [alertNew] = await db.select().from(alertTable).where(eq(alertTable.id, a.id));
    if (!alertNew?.enabled) continue;
    if (judgingInterval(alertNew)) continue;

    const filtered = await judgingFilter(ev, iss, issueEventsCount, alertNew, db);
    if (!filtered) continue;

    const items = await judgingCondition(ev, iss, alertNew, db);

    if (a.conditionMatch === "every") {
      result = result.concat(items.filter((v: any) => v.condition));
    } else if (a.conditionMatch === "all" && items.every((item: any) => item.condition)) {
      result = result.concat(items);
    }
  }
  return result;
}

function switchLevelAndGetText(level: string) {
  const map: Record<string, string> = {
    serious: "严重",
    warning: "警告",
    default: "默认",
  };
  return map[level] ?? level;
}

const md = markdownIt();

export function getAlertContent(
  ev: Event,
  iss: Issue,
  issueEventsCount: number,
  issueUsersCount: number,
  a: Alert,
) {
  const url = (ev.device as any)?.url;
  const { type, updatedAt } = iss;
  const metadata = JSON.parse(iss.metadata || "{}");
  const message = metadata.message || "unknown message";
  const filename = metadata.filename;
  const others = metadata.others;
  const title = `「Ohbug」[问题通知] [${switchLevelAndGetText(a.level)}] ${type}`;

  const text = `
  ${title}

  Message
  ${message}

  Statistics
  总事件数：${issueEventsCount}
  总用户数：${issueUsersCount}
  时间：${format(new Date(updatedAt), "yyyy-MM-dd HH:mm:ss")}
  ${url && url !== "undefined" ? `\n  Url\n  ${url}` : ""}
  ${filename && filename !== "undefined" ? `\n  File\n  ${filename}` : ""}
  ${others && others !== "undefined" ? `\n  Others\n  ${others}` : ""}
  `;

  const markdown = `
  # ${title}

  ## Message
  - ${message}

  ## Statistics
  - 总事件数：${issueEventsCount}
  - 总用户数：${issueUsersCount}
  - 时间：${format(new Date(updatedAt), "yyyy-MM-dd HH:mm:ss")}
  ${url && url !== "undefined" ? `\n  Url\n  ${url}` : ""}
  ${filename && filename !== "undefined" ? `\n  File\n  ${filename}` : ""}
  ${others && others !== "undefined" ? `\n  Others\n  ${others}` : ""}
  `;

  const html = md.render(markdown);
  const lite = `总事件数：${issueEventsCount} 总用户数：${issueUsersCount} 时间：${format(new Date(updatedAt), "yyyy-MM-dd HH:mm:ss")}`;

  return { title, text, lite, markdown, html };
}
