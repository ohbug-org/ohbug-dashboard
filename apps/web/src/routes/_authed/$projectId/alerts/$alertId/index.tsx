import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/alerts/$alertId/")({
  component: AlertDetailPage,
});

function AlertDetailPage() {
  const { projectId, alertId } = useParams({ from: "/_authed/$projectId/alerts/$alertId/" });
  const { data: alert } = useQuery(orpc.alert.get.queryOptions({ input: { id: Number(alertId) } }));
  const { data: events } = useQuery(
    orpc.alert.getEvents.queryOptions({ input: { alertId: Number(alertId) } }),
  );
  const { data: trends } = useQuery(
    orpc.alert.getEventTrends.queryOptions({
      input: { id: Number(alertId), type: "14d" },
    }),
  );

  if (!alert) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{alert.name}</h1>
          <div className="mt-2 flex gap-2">
            <Badge
              variant={
                alert.level === "serious"
                  ? "error"
                  : alert.level === "warning"
                    ? "warning"
                    : "outline"
              }
            >
              {alert.level}
            </Badge>
            <Badge variant={alert.enabled ? "success" : "outline"}>
              {alert.enabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
        </div>
        <Button
          variant="outline"
          render={<Link to="/$projectId/alerts/$alertId/edit" params={{ projectId, alertId }} />}
        >
          Edit
        </Button>
      </div>

      {/* Trend chart */}
      {trends && (
        <Card>
          <CardContent className="pt-4">
            <h3 className="mb-2 text-sm font-medium">Alert Events (14 days)</h3>
            <div className="flex h-16 items-end gap-[2px]">
              {trends.map((t: any, i: number) => (
                <div
                  key={i}
                  className="bg-destructive/80 min-h-[2px] flex-1 rounded-t-sm"
                  style={{
                    height: `${Math.max(2, (t.count / Math.max(...trends.map((x: any) => x.count), 1)) * 100)}%`,
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Events list */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Alert Events</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {!events?.length ? (
            <Empty className="py-8">
              <EmptyHeader>
                <EmptyTitle className="text-base">No Alert Events</EmptyTitle>
                <EmptyDescription>No alert events yet.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="divide-y">
              {events.map((ae) => (
                <div key={ae.alertEvent.id} className="p-4 text-sm">
                  <div className="flex justify-between">
                    <span>
                      {ae.issue.type}:{" "}
                      {JSON.parse(ae.issue.metadata || "{}").message || "No message"}
                    </span>
                    <span className="text-muted-foreground">
                      {formatDistanceToNow(new Date(ae.alertEvent.createdAt), { addSuffix: true })}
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
