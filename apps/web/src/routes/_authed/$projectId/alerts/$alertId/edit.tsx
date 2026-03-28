import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import {
  AlertDialog,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTrigger,
  AlertDialogClose,
} from "~/components/ui/alert-dialog";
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
import { Spinner } from "~/components/ui/spinner";
import { Switch } from "~/components/ui/switch";
import { orpc } from "~/lib/orpc";

const schema = z.object({
  name: z.string().min(1),
  level: z.enum(["serious", "warning", "default"]),
  interval: z.string(),
  enabled: z.boolean(),
});

export const Route = createFileRoute("/_authed/$projectId/alerts/$alertId/edit")({
  component: EditAlertPage,
});

function EditAlertPage() {
  const { projectId, alertId } = useParams({ from: "/_authed/$projectId/alerts/$alertId/edit" });
  const navigate = useNavigate();
  const { data: alert } = useQuery(orpc.alert.get.queryOptions({ input: { id: Number(alertId) } }));
  const updateAlert = useMutation(orpc.alert.update.mutationOptions());
  const deleteAlert = useMutation(orpc.alert.delete.mutationOptions());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (alert)
      form.reset({
        name: alert.name,
        level: alert.level,
        interval: alert.interval,
        enabled: alert.enabled,
      });
  }, [alert]);

  const onSubmit = async (values: z.infer<typeof schema>) => {
    await updateAlert.mutateAsync({ id: Number(alertId), data: values });
    void navigate({ to: "/$projectId/alerts/$alertId", params: { projectId, alertId } });
  };

  const onDelete = async () => {
    await deleteAlert.mutateAsync({ id: Number(alertId) });
    void navigate({ to: "/$projectId/alerts", params: { projectId } });
  };

  if (!alert) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-bold">Edit Alert</h1>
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
                  <SelectItem value="1h">1 hour</SelectItem>
                  <SelectItem value="1d">1 day</SelectItem>
                  <SelectItem value="7d">7 days</SelectItem>
                </SelectPopup>
              </Select>
            )}
          />
        </div>
        <Controller
          control={form.control}
          name="enabled"
          render={({ field }) => (
            <div className="flex items-center gap-2">
              <Switch checked={field.value} onCheckedChange={field.onChange} />
              <Label>Enabled</Label>
            </div>
          )}
        />
        <div className="flex gap-2">
          <Button type="submit" className="flex-1" loading={updateAlert.isPending}>
            Save
          </Button>
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogTrigger
              render={
                <Button type="button" variant="destructive">
                  Delete
                </Button>
              }
            />
            <AlertDialogPopup>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Alert</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this alert? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogClose render={<Button variant="outline">Cancel</Button>} />
                <Button variant="destructive" loading={deleteAlert.isPending} onClick={onDelete}>
                  Delete
                </Button>
              </AlertDialogFooter>
            </AlertDialogPopup>
          </AlertDialog>
        </div>
      </form>
    </div>
  );
}
