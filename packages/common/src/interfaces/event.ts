export interface OhbugUser {
  uuid?: string;
  ipAddress?: string;
  id?: number | string;
  name?: string;
  email?: string;
  metadata?: any;
}

export interface OhbugSDK {
  platform: string;
  version: string;
}

type OhbugReleaseStage = string;
type OhbugCategory = "error" | "message" | "feedback" | "view" | "performance" | "other";

export interface OhbugEvent<D> {
  apiKey: string;
  appVersion?: string;
  appType?: string;
  releaseStage?: OhbugReleaseStage;
  timestamp: string;
  category?: OhbugCategory;
  type: string;
  sdk: OhbugSDK;
  detail: D;
  device: Record<string, any>;
  user?: OhbugUser;
  actions?: Array<{ type: string; timestamp: string; data: Record<string, any>; message: string }>;
  metadata?: Record<string, any>;
}

export interface SourceMapTraceResult {
  source?: string;
  line?: number;
  column?: number;
  name?: string;
  code?: string[];
}

export interface OhbugEventLike extends Omit<OhbugEvent<any>, "user"> {
  id?: string;
  user: OhbugUser;
  createdAt?: Date;
  issueId?: string;
  source?: SourceMapTraceResult;
}
