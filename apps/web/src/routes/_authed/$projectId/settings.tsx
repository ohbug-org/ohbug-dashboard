import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "~/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Separator } from "~/components/ui/separator";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

const schema = z.object({
  name: z.string().min(2).max(50),
  type: z.string(),
});

export const Route = createFileRoute("/_authed/$projectId/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/settings" });
  const { data: project } = useQuery(
    orpc.project.getWithMembers.queryOptions({
      input: { id: Number(projectId) },
    }),
  );
  const updateProject = useMutation(orpc.project.update.mutationOptions());

  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (project) form.reset({ name: project.name, type: project.type });
  }, [project]);

  const onSubmit = async (values: z.infer<typeof schema>) => {
    await updateProject.mutateAsync({ id: Number(projectId), data: values });
  };

  if (!project) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Settings</h1>

      {/* Project Info */}
      <Card>
        <CardHeader>
          <CardTitle>Project Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input {...form.register("name")} />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Input {...form.register("type")} disabled />
            </div>
            <div className="space-y-2">
              <Label>API Key</Label>
              <div className="border-input bg-muted/50 flex h-9 w-full items-center rounded-md border px-3 py-1 font-mono text-sm">
                {project.apiKey}
              </div>
            </div>
            <Button type="submit" loading={updateProject.isPending}>
              Save
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-0">
            {project.members?.map((member: any, index: number) => (
              <div key={member.id}>
                {index > 0 && <Separator className="my-3" />}
                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm font-medium">{member.name || member.email}</p>
                    <p className="text-muted-foreground text-xs">{member.email}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SDK Snippet */}
      <Card>
        <CardHeader>
          <CardTitle>SDK Integration</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted overflow-auto rounded-md p-4 text-xs">
            {`import Ohbug from '@ohbug/browser'

Ohbug.init({
  apiKey: '${project.apiKey}',
})`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
