import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect } from "react";

import { Button } from "~/components/ui/button";
import { useSession, signOut } from "~/lib/auth-client";
import { orpc } from "~/lib/orpc";
import { useStore } from "~/store";

export const Route = createFileRoute("/_authed/$projectId")({
  component: ProjectLayout,
});

const navItems = [
  { label: "Issues", to: "/$projectId/issues" },
  { label: "Feedbacks", to: "/$projectId/feedbacks" },
  { label: "Alerts", to: "/$projectId/alerts" },
  { label: "Metrics", to: "/$projectId/metrics" },
  { label: "Releases", to: "/$projectId/releases" },
  { label: "Users", to: "/$projectId/users" },
  { label: "Settings", to: "/$projectId/settings" },
] as const;

function ProjectLayout() {
  const { projectId } = useParams({ from: "/_authed/$projectId" });
  const { data: session } = useSession();
  const setCurrentProject = useStore((s) => s.setCurrentProject);

  const { data: project } = useQuery(
    orpc.project.get.queryOptions({
      input: { id: Number(projectId) },
    }),
  );

  useEffect(() => {
    if (project) {
      setCurrentProject({
        id: project.id,
        apiKey: project.apiKey,
        name: project.name,
        type: project.type,
      });
    }
  }, [project, setCurrentProject]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-background/95 sticky top-0 z-50 border-b backdrop-blur">
        <div className="container mx-auto flex h-14 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-lg font-bold">
              Ohbug
            </Link>
            {project && <span className="text-muted-foreground text-sm">{project.name}</span>}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground text-sm">{session?.user?.email}</span>
            <Button
              variant="ghost"
              size="sm"
              render={<Link to="/$projectId/profile" params={{ projectId }} />}
            >
              Profile
            </Button>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Nav */}
      <nav className="bg-background border-b">
        <div className="container mx-auto flex h-10 items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              params={{ projectId }}
              className="text-muted-foreground hover:text-foreground [&.active]:text-foreground text-sm transition-colors [&.active]:font-medium"
              activeProps={{ className: "active" }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="container mx-auto py-6">
        <Outlet />
      </main>
    </div>
  );
}
