import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";

import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Empty, EmptyHeader, EmptyDescription } from "~/components/ui/empty";
import { Separator } from "~/components/ui/separator";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/users/$userId")({
  component: UserDetailPage,
});

function UserDetailPage() {
  const { userId } = useParams({ from: "/_authed/$projectId/users/$userId" });
  const { data: user } = useQuery(orpc.eventUser.get.queryOptions({ input: { id: userId } }));

  if (!user) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {user.name || user.email || user.uuid || user.ipAddress}
        </h1>
        <div className="text-muted-foreground mt-2 flex gap-4 text-sm">
          <span>IP: {user.ipAddress}</span>
          {user.email && <span>Email: {user.email}</span>}
          {user.uuid && <span>UUID: {user.uuid}</span>}
        </div>
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Recent Events ({user.events.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!user.events.length ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyDescription>No events.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div>
              {user.events.map((ev: any, index: number) => (
                <div key={ev.id}>
                  {index > 0 && <Separator />}
                  <div className="flex justify-between p-4 text-sm">
                    <span>{ev.type}</span>
                    <span className="text-muted-foreground">
                      {formatDistanceToNow(new Date(ev.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Recent Feedbacks ({user.feedbacks.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!user.feedbacks.length ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyDescription>No feedbacks.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div>
              {user.feedbacks.map((fb: any, index: number) => (
                <div key={fb.id}>
                  {index > 0 && <Separator />}
                  <div className="flex justify-between p-4 text-sm">
                    <span>{fb.type}</span>
                    <span className="text-muted-foreground">
                      {formatDistanceToNow(new Date(fb.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
