import type { OhbugEvent } from "@ohbug/types";
import type { OhbugEventLike } from "common";
import { Hono } from "hono";

import {
  getMd5FromAggregationData,
  switchErrorDetailAndGetAggregationDataAndMetaData,
} from "../lib/report-core";
import { documentQueue } from "../queues";
import type {
  CreateEventParams,
  CreateFeedbackParams,
  CreateMetricParams,
  CreateViewParams,
} from "../types";

export const reportRoute = new Hono();

function filterEvent(event: OhbugEvent<any>): OhbugEvent<any> {
  if (!("apiKey" in event && typeof event.apiKey === "string")) {
    throw new Error(`Invalid Event: apiKey is ${event.apiKey}`);
  }
  if ("appVersion" in event && typeof event.appVersion !== "string") {
    throw new Error(`Invalid Event: appVersion is ${event.appVersion}`);
  }
  if ("appType" in event && typeof event.appType !== "string") {
    throw new Error(`Invalid Event: appType is ${event.appType}`);
  }
  if ("releaseStage" in event && typeof event.releaseStage !== "string") {
    throw new Error(`Invalid Event: releaseStage is ${event.releaseStage}`);
  }
  if (!("timestamp" in event && typeof event.timestamp === "string")) {
    throw new Error(`Invalid Event: timestamp is ${event.timestamp}`);
  }
  if ("category" in event && typeof event.category !== "string") {
    throw new Error(`Invalid Event: category is ${event.category}`);
  }
  if (!("type" in event && typeof event.type === "string")) {
    throw new Error(`Invalid Event: type is ${event.type}`);
  }
  if (!("sdk" in event && event.sdk instanceof Object)) {
    throw new Error(`Invalid Event: sdk is ${JSON.stringify(event.sdk)}`);
  }
  if (!("detail" in event)) {
    throw new Error("Invalid Event: missing detail");
  }
  if (!("device" in event)) {
    throw new Error("Invalid Event: missing device");
  }
  return event;
}

function transferEvent(event: OhbugEvent<any>, ipAddress: string): OhbugEventLike {
  return Object.assign(event, {
    user: { ...event.user, ipAddress },
  });
}

function aggregation(event: OhbugEventLike) {
  const { type, detail, apiKey } = event;
  const { agg, metadata } = switchErrorDetailAndGetAggregationDataAndMetaData(type, detail);
  const issueIntro = getMd5FromAggregationData(apiKey, ...agg);
  return { issueIntro, metadata };
}

reportRoute.post("/", async (c) => {
  try {
    let body = await c.req.text();
    let event: OhbugEvent<any> = typeof body === "string" ? JSON.parse(body) : body;

    const ip = c.req.header("x-real-ip") ?? c.req.header("x-forwarded-for") ?? "unknown";

    const filteredEvent = filterEvent(event);
    const eventLike = transferEvent(filteredEvent, ip);
    const userIntro = getMd5FromAggregationData(eventLike.apiKey, ...Object.values(eventLike.user));

    const queueOpts = {
      delay: 3000,
      removeOnComplete: true,
      removeOnFail: true,
    };

    if (eventLike.category === "performance") {
      const params: CreateMetricParams = { metric: eventLike, userIntro };
      await documentQueue.add("metric", params, queueOpts);
    } else if (eventLike.category === "feedback") {
      const params: CreateFeedbackParams = { feedback: eventLike, userIntro };
      await documentQueue.add("feedback", params, queueOpts);
    } else if (eventLike.category === "view") {
      const params: CreateViewParams = { view: eventLike, userIntro };
      if (eventLike.type === "pageView") {
        await documentQueue.add("pageView", params, queueOpts);
      }
      if (eventLike.type === "userView") {
        await documentQueue.add("userView", params, queueOpts);
      }
    } else {
      const { issueIntro, metadata } = aggregation(eventLike);
      const params: CreateEventParams = {
        event: eventLike,
        issueIntro,
        userIntro,
        metadata,
      };
      await documentQueue.add("event", params, { ...queueOpts, priority: 1 });
    }

    return c.body(null, 204);
  } catch (error) {
    console.error("Report error:", error);
    return c.json({ error: "Failed to process event" }, 400);
  }
});
