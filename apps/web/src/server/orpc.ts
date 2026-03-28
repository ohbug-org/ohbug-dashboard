import { os } from "@orpc/server";
import type { RouterClient } from "@orpc/server";

import { alertRouter } from "./procedures/alert";
import { eventRouter } from "./procedures/event";
import { eventUserRouter } from "./procedures/event-user";
import { feedbackRouter } from "./procedures/feedback";
import { issueRouter } from "./procedures/issue";
import { metricRouter } from "./procedures/metric";
import { projectRouter } from "./procedures/project";
import { releaseRouter } from "./procedures/release";
import { userRouter } from "./procedures/user";
import { viewRouter } from "./procedures/view";

export { pub, authed } from "./base";

export const appRouter = os.router({
  project: projectRouter,
  issue: issueRouter,
  event: eventRouter,
  alert: alertRouter,
  feedback: feedbackRouter,
  metric: metricRouter,
  release: releaseRouter,
  eventUser: eventUserRouter,
  user: userRouter,
  view: viewRouter,
});

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<AppRouter>;
