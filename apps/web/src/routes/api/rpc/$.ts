import { RPCHandler } from "@orpc/server/fetch";
import { createFileRoute } from "@tanstack/react-router";

import { appRouter } from "~/server/orpc";

const rpcHandler = new RPCHandler(appRouter);

export const Route = createFileRoute("/api/rpc/$")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { response } = await rpcHandler.handle(request, { prefix: "/api/rpc" });
        return response ?? new Response("Not found", { status: 404 });
      },
      POST: async ({ request }) => {
        const { response } = await rpcHandler.handle(request, { prefix: "/api/rpc" });
        return response ?? new Response("Not found", { status: 404 });
      },
    },
  },
});
