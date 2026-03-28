import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { format } from "date-fns";

import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/issues/$issueId")({
  component: IssueDetailPage,
});

function IssueDetailPage() {
  const { issueId } = useParams({ from: "/_authed/$projectId/issues/$issueId" });

  const { data: issue } = useQuery(orpc.issue.get.queryOptions({ input: { id: issueId } }));
  const { data: event } = useQuery(orpc.event.get.queryOptions({ input: { issueId } }));
  const { data: trends14d } = useQuery(
    orpc.issue.getTrends.queryOptions({
      input: { ids: issueId, type: "14d" },
    }),
  );
  const { data: trends24h } = useQuery(
    orpc.issue.getTrends.queryOptions({
      input: { ids: issueId, type: "24h" },
    }),
  );

  if (!issue) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  const metadata = JSON.parse(issue.metadata || "{}");

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold">{issue.type}</h1>
        <p className="text-muted-foreground mt-1">{metadata.message || "No message"}</p>
        <div className="text-muted-foreground mt-2 flex gap-4 text-sm">
          <span>{issue._count.events} events</span>
          <span>{issue._count.users} users</span>
          <span>First seen: {format(new Date(issue.createdAt), "yyyy-MM-dd HH:mm")}</span>
          <span>Last seen: {format(new Date(issue.updatedAt), "yyyy-MM-dd HH:mm")}</span>
        </div>
      </div>

      {/* Trends */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-4">
            <h3 className="mb-2 text-sm font-medium">Last 24 Hours</h3>
            <div className="flex h-16 items-end gap-[2px]">
              {trends24h?.[issueId]?.map((t: any, i: number) => (
                <div
                  key={i}
                  className="bg-primary/80 min-h-[2px] flex-1 rounded-t-sm"
                  style={{
                    height: `${Math.max(2, (t.count / Math.max(...(trends24h[issueId]?.map((x: any) => x.count) ?? [1]), 1)) * 100)}%`,
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <h3 className="mb-2 text-sm font-medium">Last 14 Days</h3>
            <div className="flex h-16 items-end gap-[2px]">
              {trends14d?.[issueId]?.map((t: any, i: number) => (
                <div
                  key={i}
                  className="bg-primary/80 min-h-[2px] flex-1 rounded-t-sm"
                  style={{
                    height: `${Math.max(2, (t.count / Math.max(...(trends14d[issueId]?.map((x: any) => x.count) ?? [1]), 1)) * 100)}%`,
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Event Detail */}
      {event && (
        <Card>
          <CardHeader>
            <CardTitle>Latest Event</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Type:</span> {event.type}
              </div>
              <div>
                <span className="text-muted-foreground">Time:</span>{" "}
                {format(new Date(event.timestamp), "yyyy-MM-dd HH:mm:ss")}
              </div>
              {event.user && (
                <>
                  <div>
                    <span className="text-muted-foreground">IP:</span> {event.user.ipAddress}
                  </div>
                  <div>
                    <span className="text-muted-foreground">User:</span>{" "}
                    {event.user.name || event.user.email || event.user.uuid || "anonymous"}
                  </div>
                </>
              )}
            </div>
            {event.detail && (
              <div>
                <h4 className="mb-2 text-sm font-medium">Detail</h4>
                <pre className="bg-muted max-h-64 overflow-auto rounded-md p-3 text-xs">
                  {JSON.stringify(event.detail, null, 2)}
                </pre>
              </div>
            )}
            {event.source && (
              <div>
                <h4 className="mb-2 text-sm font-medium">Source (from SourceMap)</h4>
                <pre className="bg-muted max-h-64 overflow-auto rounded-md p-3 text-xs">
                  {JSON.stringify(event.source, null, 2)}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
