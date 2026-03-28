import { md5 } from "common";

import type { AggregationDataAndMetaData, OhbugEventDetail } from "../types";

const EventTypes = {
  UNCAUGHT_ERROR: "uncaughtError",
  RESOURCE_ERROR: "resourceError",
  UNHANDLEDREJECTION_ERROR: "unhandledrejectionError",
  AJAX_ERROR: "ajaxError",
  FETCH_ERROR: "fetchError",
  WEBSOCKET_ERROR: "websocketError",
  UNKNOWN_ERROR: "unknownError",
  REACT: "react",
  VUE: "vue",
  MINIAPP_ERROR: "miniappError",
  MINIAPP_UNHANDLEDREJECTION_ERROR: "miniappUnhandledrejectionError",
  MINIAPP_PAGENOTFOUND_ERROR: "miniappPagenotfoundError",
  MINIAPP_MEMORYWARNING_ERROR: "miniappMemorywarningError",
} as const;

/**
 * 根据不同 error detail 返回可用于聚合的字段
 */
export function switchErrorDetailAndGetAggregationDataAndMetaData(
  type: string,
  detail: OhbugEventDetail,
): AggregationDataAndMetaData {
  switch (type) {
    case EventTypes.UNCAUGHT_ERROR: {
      const filename = detail.filename?.split?.("?")?.[0];
      return {
        agg: [detail.name, detail.message, filename, detail.lineno, detail.colno],
        metadata: {
          type,
          message: detail.message,
          filename: detail.filename,
          others: detail.stack,
        },
      };
    }
    case EventTypes.UNHANDLEDREJECTION_ERROR: {
      const filename = detail.filename?.split?.("?")?.[0];
      return {
        agg: [detail.name, detail.message, filename, detail.lineno, detail.colno],
        metadata: {
          type,
          message: detail.message,
          filename: detail.filename,
          others: detail.stack,
        },
      };
    }
    case EventTypes.UNKNOWN_ERROR:
      return {
        agg: [detail.message],
        metadata: { type, message: detail.message },
      };
    case EventTypes.RESOURCE_ERROR:
      return {
        agg: [
          detail.src,
          detail.tagName,
          detail.id,
          detail.className,
          detail.name,
          detail.nodeType,
          detail.selector,
        ],
        metadata: { type, message: detail.message, others: detail.selector },
      };
    case EventTypes.AJAX_ERROR:
      return {
        agg: [detail.req?.url, detail.req?.method],
        metadata: { type, message: detail.req?.url, others: detail.req?.method },
      };
    case EventTypes.FETCH_ERROR:
      return {
        agg: [detail.req?.url, detail.req?.method],
        metadata: { type, message: detail.req?.url, others: detail.req?.method },
      };
    case EventTypes.WEBSOCKET_ERROR:
      return {
        agg: [detail.url],
        metadata: { type, message: detail.url },
      };
    case EventTypes.REACT:
      return {
        agg: [detail.name, detail.message, detail.errorInfo, detail.stack],
        metadata: { type, message: detail.message, others: detail.errorInfo },
      };
    case EventTypes.VUE:
      return {
        agg: [
          detail.name,
          detail.message,
          detail.stack,
          detail.errorInfo,
          detail.component,
          detail.file,
          detail.props,
        ],
        metadata: {
          type,
          message: detail.message,
          filename: detail.file,
          others: detail.errorInfo,
        },
      };
    case EventTypes.MINIAPP_ERROR:
      return {
        agg: detail?.stack ? [detail.message, detail.stack] : [detail.message],
        metadata: { type, message: detail.message, stack: detail?.stack },
      };
    case EventTypes.MINIAPP_UNHANDLEDREJECTION_ERROR:
      return {
        agg: detail?.stack ? [detail.message, detail.stack] : [detail.message],
        metadata: { type, message: detail.message, stack: detail?.stack },
      };
    case EventTypes.MINIAPP_PAGENOTFOUND_ERROR:
      return {
        agg: [detail?.message, detail?.path, detail.query, detail.isEntryPage],
        metadata: { type, message: detail.message, path: detail.path, query: detail.query },
      };
    case EventTypes.MINIAPP_MEMORYWARNING_ERROR:
      return {
        agg: [detail?.message, detail?.level],
        metadata: { type, message: detail.message, level: detail.level },
      };
    default:
      return {
        agg: [detail.message],
        metadata: { type, message: detail.message },
      };
  }
}

/**
 * 对 AggregationData 进行 md5 加密拿到聚合依据
 */
export function getMd5FromAggregationData(...aggregationData: any[]): string {
  const data = aggregationData
    .map((item) => (typeof item === "object" ? JSON.stringify(item) : item))
    .join(",");
  return md5(data);
}
