import { getDb } from "@ohbug-dashboard/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getConfig } from "config";

const config = getConfig();

export const auth = betterAuth({
  database: drizzleAdapter(getDb(), { provider: "pg" }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: (() => {
    const githubClientId = process.env.GITHUB_CLIENT_ID || config?.oauth?.github?.clientId;
    const githubClientSecret =
      process.env.GITHUB_CLIENT_SECRET || config?.oauth?.github?.clientSecret;
    if (githubClientId && githubClientSecret) {
      return {
        github: {
          clientId: githubClientId,
          clientSecret: githubClientSecret,
        },
      };
    }
    return {};
  })(),
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
});

export type Session = typeof auth.$Infer.Session;
