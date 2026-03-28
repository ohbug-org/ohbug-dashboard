import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";

import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/feedbacks/")({
  component: FeedbacksPage,
});

function FeedbacksPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/feedbacks/" });
  const { data: feedbacks, isLoading } = useQuery(
    orpc.feedback.list.queryOptions({
      input: { projectId: Number(projectId) },
    }),
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Feedbacks</h1>
      {!feedbacks?.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No Feedbacks</EmptyTitle>
            <EmptyDescription>No feedbacks yet.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="divide-y rounded-lg border">
          {feedbacks.map((fb) => (
            <Link
              key={fb.id}
              to="/$projectId/feedbacks/$feedbackId"
              params={{ projectId, feedbackId: fb.id }}
              className="hover:bg-accent/50 block p-4 transition-colors"
            >
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium">{fb.type}</p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {fb.user?.name || fb.user?.email || fb.user?.ipAddress || "anonymous"}
                  </p>
                </div>
                <span className="text-muted-foreground text-xs">
                  {formatDistanceToNow(new Date(fb.createdAt), { addSuffix: true })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
