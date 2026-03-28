import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { signIn, useSession } from "~/lib/auth-client";

const formSchema = z.object({
  email: z.email("Must be a valid email address"),
  password: z.string().min(8).max(24),
});
type FormValues = z.infer<typeof formSchema>;

const getAuthProviders = createServerFn().handler(async () => {
  const { getConfig } = await import("config");
  const config = getConfig();
  return {
    github: !!(process.env.GITHUB_CLIENT_ID || config?.oauth?.github?.clientId),
  };
});

export const Route = createFileRoute("/auth/signin")({
  loader: () => getAuthProviders(),
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const { data: session } = useSession();
  const providers = Route.useLoaderData();
  const [error, setError] = useState<string | null>(null);

  // Redirect if already authenticated
  if (session?.user) {
    void navigate({ to: "/" });
    return null;
  }

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = useCallback(
    async (data: FormValues) => {
      setError(null);
      const result = await signIn.email({
        email: data.email,
        password: data.password,
      });
      if (result.error) {
        setError(result.error.message ?? "Sign in failed");
      } else {
        void navigate({ to: "/" });
      }
    },
    [navigate],
  );

  const handleGithubSignIn = useCallback(async () => {
    await signIn.social({ provider: "github", callbackURL: "/" });
  }, []);

  return (
    <section className="flex h-screen items-center justify-center">
      <div className="w-[450px] space-y-6 rounded-lg border p-6">
        <div>
          <h2 className="text-2xl font-bold">Sign in to Ohbug</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Choose a way to log in to your account
          </p>
        </div>

        {providers.github && (
          <>
            <div className="grid grid-cols-1 gap-4">
              <button
                type="button"
                className="hover:bg-accent flex items-center justify-center gap-2 rounded-md border px-4 py-2"
                onClick={handleGithubSignIn}
              >
                GitHub
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background text-muted-foreground px-2">Or continue with</span>
              </div>
            </div>
          </>
        )}

        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(onSubmit)}>
          {error && (
            <div className="text-destructive bg-destructive/10 rounded-md p-3 text-sm">{error}</div>
          )}
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm"
              placeholder="Email Address"
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p className="text-destructive text-xs">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm"
              placeholder="Password"
              {...form.register("password")}
            />
            {form.formState.errors.password && (
              <p className="text-destructive text-xs">{form.formState.errors.password.message}</p>
            )}
          </div>
          <button
            type="submit"
            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4"
          >
            Sign in
          </button>
        </form>
      </div>
    </section>
  );
}
