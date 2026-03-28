import type { Action } from "common";

interface Content {
  title: string;
  text: string;
  markdown: string;
}

function formatWebhookPayload({ title, text, markdown }: Content, action: Action) {
  const at = action?.at;
  const atText = (hasExtra: boolean) =>
    at
      ?.split(",")
      .reduce(
        (pre: string, cur: string) =>
          `${pre}\n${hasExtra ? "<" : ""}@${cur}${hasExtra ? ">" : ""} `,
        "",
      );

  switch (action?.webhookType) {
    case "dingtalk": {
      const result: Record<string, any> = {
        msgtype: "markdown",
        markdown: { title, text: markdown + atText(false) },
      };
      if (at) {
        result.at = { atMobiles: [at], isAtAll: false };
      }
      return result;
    }
    case "wechatWork": {
      const result: Record<string, any> = {
        msgtype: "text",
        text: { content: text },
      };
      if (at) {
        result.text.mentioned_mobile_list = [at];
      }
      return result;
    }
    case "others":
    default:
      return text;
  }
}

export async function sendWebhook(content: Content, action: Action) {
  const payload = formatWebhookPayload(content, action);
  await fetch(action.uri, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof payload === "string" ? payload : JSON.stringify(payload),
  });
}
