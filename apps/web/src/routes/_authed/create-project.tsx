import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "~/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from "~/components/ui/select";
import { useToast } from "~/components/ui/use-toast";
import { useSession } from "~/lib/auth-client";
import { orpc } from "~/lib/orpc";

const schema = z.object({
  name: z.string().min(2).max(50),
  type: z.enum(["javascript"]),
});
type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/_authed/create-project")({
  component: CreateProjectPage,
});

function CreateProjectPage() {
  const navigate = useNavigate();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", type: "javascript" },
  });

  const createProject = useMutation(orpc.project.create.mutationOptions());

  const onSubmit = form.handleSubmit(async (values) => {
    if (!session?.user?.id) {
      toast({
        title: "Not authenticated",
        description: "Please sign in to create a project.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const apiKey = crypto.randomUUID();
      await createProject.mutateAsync({
        name: values.name,
        type: values.type,
        apiKey,
        userId: session.user.id,
      });
      void navigate({ to: "/" });
    } catch (error) {
      console.error("Failed to create project:", error);
      toast({
        title: "Failed to create project",
        description: String(error instanceof Error ? error.message : "Please try again later."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  });

  return (
    <div className="flex h-screen items-center justify-center">
      <Card className="w-80">
        <CardHeader>
          <CardTitle>Create Project</CardTitle>
          <CardDescription>Create a new project to start monitoring</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Project Name</Label>
              <Input placeholder="My Project" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-destructive text-xs">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Project Type</Label>
              <Controller
                control={form.control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectPopup>
                      <SelectItem value="javascript">JavaScript</SelectItem>
                    </SelectPopup>
                  </Select>
                )}
              />
            </div>
            <Button className="w-full" loading={loading} onClick={onSubmit}>
              Create Project
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
