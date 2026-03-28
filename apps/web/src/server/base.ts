import { os } from "@orpc/server";

// Base procedure (no auth required)
export const pub = os;

// Authenticated procedure
export const authed = os.use(async (options, _input, _output) => {
  // Session will be checked at the route handler level
  // This is a placeholder that can be enhanced with proper context
  return options.next({ context: options.context });
});
