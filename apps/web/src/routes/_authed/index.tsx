import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "~/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "~/components/ui/card";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import { Spinner } from "~/components/ui/spinner";
import { useSession } from "~/lib/auth-client";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/")({
  component: HomePage,
});

function HomePage() {
  const { data: session } = useSession();
  const { data: projects, isLoading } = useQuery(
    orpc.project.listWithEventCount.queryOptions({
      input: { userId: session?.user?.id ?? "" },
      enabled: !!session?.user?.id,
    }),
  );

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Projects</h1>
        <Button render={<Link to="/create-project" />}>Create Project</Button>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner className="text-muted-foreground size-6" />
        </div>
      ) : !projects?.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No Projects Yet</EmptyTitle>
            <EmptyDescription>
              Create your first project to start monitoring errors.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card
              key={project.id}
              render={<Link to="/$projectId/issues" params={{ projectId: String(project.id) }} />}
              className="transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <CardTitle>{project.name}</CardTitle>
                <CardDescription>{project.type}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{project.eventCount} events</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
