import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from "~/components/ui/select";
import { orpc } from "~/lib/orpc";

const schema = z.object({
  name: z.string().min(1),
  level: z.enum(["serious", "warning", "default"]),
  interval: z.string(),
  conditionMatch: z.enum(["every", "all"]),
  filterMatch: z.enum(["every", "all"]),
});

export const Route = createFileRoute("/_authed/$projectId/alerts/create")({
  component: CreateAlertPage,
});

function CreateAlertPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/alerts/create" });
  const navigate = useNavigate();
  const createAlert = useMutation(orpc.alert.create.mutationOptions());

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      level: "default",
      interval: "1h",
      conditionMatch: "every",
      filterMatch: "every",
    },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    await createAlert.mutateAsync({
      projectId: Number(projectId),
      ...values,
      actions: [],
      conditions: [],
      filters: [],
    });
    void navigate({ to: "/$projectId/alerts", params: { projectId } });
  };

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-bold">Create Alert</h1>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <Label>Name</Label>
          <Input {...form.register("name")} />
        </div>
        <div className="space-y-2">
          <Label>Level</Label>
          <Controller
            control={form.control}
            name="level"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectPopup>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="serious">Serious</SelectItem>
                </SelectPopup>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label>Interval</Label>
          <Controller
            control={form.control}
            name="interval"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select interval" />
                </SelectTrigger>
                <SelectPopup>
                  <SelectItem value="1m">1 minute</SelectItem>
                  <SelectItem value="5m">5 minutes</SelectItem>
                  <SelectItem value="15m">15 minutes</SelectItem>
                  <SelectItem value="1h">1 hour</SelectItem>
                  <SelectItem value="1d">1 day</SelectItem>
                  <SelectItem value="7d">7 days</SelectItem>
                  <SelectItem value="30d">30 days</SelectItem>
                </SelectPopup>
              </Select>
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Condition Match</Label>
            <Controller
              control={form.control}
              name="conditionMatch"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select match" />
                  </SelectTrigger>
                  <SelectPopup>
                    <SelectItem value="every">Any</SelectItem>
                    <SelectItem value="all">All</SelectItem>
                  </SelectPopup>
                </Select>
              )}
            />
          </div>
          <div className="space-y-2">
            <Label>Filter Match</Label>
            <Controller
              control={form.control}
              name="filterMatch"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select match" />
                  </SelectTrigger>
                  <SelectPopup>
                    <SelectItem value="every">Any</SelectItem>
                    <SelectItem value="all">All</SelectItem>
                  </SelectPopup>
                </Select>
              )}
            />
          </div>
        </div>
        <Button type="submit" className="w-full" loading={createAlert.isPending}>
          Create Alert
        </Button>
      </form>
    </div>
  );
}
