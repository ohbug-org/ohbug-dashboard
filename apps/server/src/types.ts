import type { alert, event, issue } from "@ohbug-dashboard/db";
import type { OhbugEventLike } from "common";

export interface OhbugEventDetail {
  name?: string;
  message?: string;
  filename?: string;
  lineno?: number;
  colno?: number;
  stack?: string;
  src?: string;
  tagName?: string;
  id?: string;
  className?: string;
  nodeType?: number;
  selector?: string;
  errorInfo?: string;
  component?: string;
  file?: string;
  props?: string;
  path?: string;
  query?: string;
  isEntryPage?: boolean;
  level?: string;
  url?: string;
  req?: { url?: string; method?: string };
  CLS?: number;
  FCP?: number;
  FID?: number;
  LCP?: number;
  TTFB?: number;
  INP?: number;
  [key: string]: any;
}

export interface MetaData {
  type: string;
  message: string;
  filename?: string;
  stack?: string;
  others?: string;
  [key: string]: any;
}

export interface AggregationDataAndMetaData {
  agg: any[];
  metadata: Record<string, any>;
}

export interface CreateEventParams {
  event: OhbugEventLike;
  issueIntro: string;
  userIntro: string;
  metadata: Record<string, any>;
}

export interface CreateMetricParams {
  metric: OhbugEventLike;
  userIntro: string;
}

export interface CreateFeedbackParams {
  feedback: OhbugEventLike;
  userIntro: string;
}

export interface CreateViewParams {
  view: OhbugEventLike;
  userIntro: string;
}

export interface GetAlertStatusParams {
  event: typeof event.$inferSelect;
  issue: typeof issue.$inferSelect;
  alerts: (typeof alert.$inferSelect)[];
}
