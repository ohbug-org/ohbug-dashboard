import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/alerts/")({
  component: AlertsPage,
});

function AlertsPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/alerts/" });
  const { data: alerts, isLoading } = useQuery(
    orpc.alert.list.queryOptions({
      input: { projectId: Number(projectId) },
    }),
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Alerts</h1>
        <Button render={<Link to="/$projectId/alerts/create" params={{ projectId }} />}>
          Create Alert
        </Button>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner className="text-muted-foreground size-6" />
        </div>
      ) : !alerts?.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No Alerts</EmptyTitle>
            <EmptyDescription>No alerts configured.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="divide-y rounded-lg border">
          {alerts.map((alert) => (
            <Link
              key={alert.id}
              to="/$projectId/alerts/$alertId"
              params={{ projectId, alertId: String(alert.id) }}
              className="hover:bg-accent/50 block p-4 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{alert.name}</p>
                  <div className="mt-1 flex gap-2">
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
                <span className="text-muted-foreground text-xs">
                  {alert.recentlyAt
                    ? `Last triggered: ${formatDistanceToNow(new Date(alert.recentlyAt), { addSuffix: true })}`
                    : "Never triggered"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
