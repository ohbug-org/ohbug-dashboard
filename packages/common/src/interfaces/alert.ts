import { type AlertConditionTopic, type AlertFilterTopic, type FilterMatch } from "../topic";

export interface Action {
  type: "email" | "webhook";
  uri: string;
  at?: string;
  webhookType?: "dingtalk" | "wechatWork" | "others";
}

export interface ConditionOption {
  topic: AlertConditionTopic;
  name: string;
  value?: string | number;
  interval?: string;
}

export interface FilterOption {
  topic: AlertFilterTopic;
  name: string;
  value?: string | number;
  attribute?: string;
  match?: FilterMatch;
}

export interface OmitAlert {
  name: string;
  releaseStage: string;
  level: "serious" | "warning" | "default";
  interval: string;
  enabled?: boolean;
  actions: Action[];
  conditions: ConditionOption[];
  filters: FilterOption[];
  conditionMatch: "every" | "all";
  filterMatch: "every" | "all";
  projectId: number;
}
