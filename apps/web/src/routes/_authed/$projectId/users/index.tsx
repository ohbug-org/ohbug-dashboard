import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";

import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/users/")({
  component: UsersPage,
});

function UsersPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/users/" });
  const { data: users, isLoading } = useQuery(
    orpc.eventUser.list.queryOptions({
      input: { projectId: Number(projectId) },
    }),
  );

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Event Users</h1>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner className="text-muted-foreground size-6" />
        </div>
      ) : !users?.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No Event Users</EmptyTitle>
            <EmptyDescription>No event users yet.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="divide-y rounded-lg border">
          {users.map((user) => (
            <Link
              key={user.id}
              to="/$projectId/users/$userId"
              params={{ projectId, userId: user.id }}
              className="hover:bg-accent/50 block p-4 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">
                    {user.name || user.email || user.uuid || user.ipAddress}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">IP: {user.ipAddress}</p>
                </div>
                <div className="text-muted-foreground flex gap-3 text-xs">
                  <span>{user._count.issues} issues</span>
                  <span>{user._count.feedbacks} feedbacks</span>
                  <span>{formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
