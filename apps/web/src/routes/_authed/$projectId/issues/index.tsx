import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";

import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from "~/components/ui/select";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";
import { useStore } from "~/store";

export const Route = createFileRoute("/_authed/$projectId/issues/")({
  component: IssuesPage,
});

function IssuesPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/issues/" });
  const issueSortOrder = useStore((s) => s.issueSortOrder);
  const setIssueSortOrder = useStore((s) => s.setIssueSortOrder);

  const { data: issues, isLoading } = useQuery(
    orpc.issue.list.queryOptions({
      input: { projectId: Number(projectId), orderBy: issueSortOrder },
    }),
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  if (!issues?.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No Issues Found</EmptyTitle>
          <EmptyDescription>
            Events will appear here once your app starts reporting errors.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Issues</h1>
        <Select value={issueSortOrder} onValueChange={(val) => setIssueSortOrder(val as any)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            <SelectItem value="updatedAt">Last Seen</SelectItem>
            <SelectItem value="createdAt">First Seen</SelectItem>
            <SelectItem value="events">Events</SelectItem>
            <SelectItem value="users">Users</SelectItem>
          </SelectPopup>
        </Select>
      </div>
      <div className="divide-y rounded-lg border">
        {issues.map((issue) => {
          const metadata = JSON.parse(issue.metadata || "{}");
          return (
            <Link
              key={issue.id}
              to="/$projectId/issues/$issueId"
              params={{ projectId, issueId: issue.id }}
              className="hover:bg-accent/50 block p-4 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{issue.type}</p>
                  <p className="text-muted-foreground mt-1 truncate text-sm">
                    {metadata.message || "No message"}
                  </p>
                </div>
                <div className="text-muted-foreground ml-4 flex shrink-0 gap-4 text-xs">
                  <span>{issue._count.events} events</span>
                  <span>{issue._count.users} users</span>
                  <span>{formatDistanceToNow(new Date(issue.updatedAt), { addSuffix: true })}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
