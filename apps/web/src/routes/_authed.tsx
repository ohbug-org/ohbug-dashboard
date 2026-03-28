import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { Spinner } from "~/components/ui/spinner";
import { useSession } from "~/lib/auth-client";

function AuthedLayout() {
  const { data: session, isPending } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPending && !session?.user) {
      void navigate({ to: "/auth/signin" });
    }
  }, [isPending, session, navigate]);

  if (isPending) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  return <Outlet />;
}

export const Route = createFileRoute("/_authed")({
  component: AuthedLayout,
});
