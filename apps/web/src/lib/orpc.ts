import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createORPCReactQueryUtils } from "@orpc/react-query";

import type { AppRouterClient } from "~/server/orpc";

const link = new RPCLink({
  url: () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/api/rpc`;
    }
    return "http://localhost:3000/api/rpc";
  },
});

export const orpcClient = createORPCClient<AppRouterClient>(link);
export const orpc = createORPCReactQueryUtils(orpcClient);
