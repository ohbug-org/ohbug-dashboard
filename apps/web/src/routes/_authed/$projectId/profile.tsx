import { createFileRoute } from "@tanstack/react-router";

import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Spinner } from "~/components/ui/spinner";
import { useSession } from "~/lib/auth-client";

export const Route = createFileRoute("/_authed/$projectId/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <Card>
        <CardHeader>
          <CardTitle>User Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-muted-foreground">Name</Label>
            <p className="mt-1">{session.user.name || "—"}</p>
          </div>
          <div>
            <Label className="text-muted-foreground">Email</Label>
            <p className="mt-1">{session.user.email || "—"}</p>
          </div>
          <div>
            <Label className="text-muted-foreground">User ID</Label>
            <p className="mt-1 font-mono text-sm">{session.user.id}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
