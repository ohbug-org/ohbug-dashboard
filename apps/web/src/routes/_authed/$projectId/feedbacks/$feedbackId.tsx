import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { format } from "date-fns";

import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/feedbacks/$feedbackId")({
  component: FeedbackDetailPage,
});

function FeedbackDetailPage() {
  const { feedbackId } = useParams({ from: "/_authed/$projectId/feedbacks/$feedbackId" });
  const { data: feedback } = useQuery(
    orpc.feedback.get.queryOptions({ input: { id: feedbackId } }),
  );

  if (!feedback) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{feedback.type}</h1>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Time:</span>{" "}
          {format(new Date(feedback.createdAt), "yyyy-MM-dd HH:mm:ss")}
        </div>
        <div>
          <span className="text-muted-foreground">User:</span>{" "}
          {feedback.user?.name || feedback.user?.email || feedback.user?.ipAddress || "anonymous"}
        </div>
      </div>
      {!!feedback.detail && (
        <Card>
          <CardHeader>
            <CardTitle>Detail</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted max-h-96 overflow-auto rounded-md p-3 text-xs">
              {JSON.stringify(feedback.detail, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
