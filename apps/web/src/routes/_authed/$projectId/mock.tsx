import { createFileRoute } from "@tanstack/react-router";

import { Card, CardContent } from "~/components/ui/card";

export const Route = createFileRoute("/_authed/$projectId/mock")({
  component: MockPage,
});

function MockPage() {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Mock / Test</h1>
      <p className="text-muted-foreground mb-6">
        Use these buttons to generate test errors for your project.
      </p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Card
          className="hover:bg-accent/50 cursor-pointer transition-colors"
          onClick={() => {
            throw new Error("Test Uncaught Error");
          }}
        >
          <CardContent className="pt-4">
            <h3 className="text-sm font-medium">Uncaught Error</h3>
            <p className="text-muted-foreground mt-1 text-xs">Throw an uncaught error</p>
          </CardContent>
        </Card>
        <Card
          className="hover:bg-accent/50 cursor-pointer transition-colors"
          onClick={() => {
            void Promise.reject(new Error("Test Promise Rejection"));
          }}
        >
          <CardContent className="pt-4">
            <h3 className="text-sm font-medium">Promise Rejection</h3>
            <p className="text-muted-foreground mt-1 text-xs">Trigger unhandled rejection</p>
          </CardContent>
        </Card>
        <Card
          className="hover:bg-accent/50 cursor-pointer transition-colors"
          onClick={() => {
            fetch("/api/nonexistent").catch(() => {});
          }}
        >
          <CardContent className="pt-4">
            <h3 className="text-sm font-medium">Fetch Error</h3>
            <p className="text-muted-foreground mt-1 text-xs">Trigger a failed fetch request</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
