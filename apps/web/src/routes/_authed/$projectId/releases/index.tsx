import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogClose,
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import { Spinner } from "~/components/ui/spinner";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/releases/")({
  component: ReleasesPage,
});

function ReleasesPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/releases/" });
  const { data: releases, isLoading } = useQuery(
    orpc.release.list.queryOptions({
      input: { projectId: Number(projectId) },
    }),
  );
  const deleteRelease = useMutation(orpc.release.delete.mutationOptions());
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const onConfirmDelete = async () => {
    if (deleteId === null) return;
    await deleteRelease.mutateAsync({ id: deleteId });
    setDeleteId(null);
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Releases</h1>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner className="text-muted-foreground size-6" />
        </div>
      ) : !releases?.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No Releases</EmptyTitle>
            <EmptyDescription>
              No releases yet. Upload source maps to see them here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="divide-y rounded-lg border">
          {releases.map((rel) => {
            const sourceMaps = (rel.sourceMaps as any[]) ?? [];
            return (
              <div key={rel.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium">v{rel.appVersion}</p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {sourceMaps.length} source maps ·{" "}
                    {formatDistanceToNow(new Date(rel.updatedAt), { addSuffix: true })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="xs"
                    render={
                      <Link
                        to="/$projectId/releases/$releaseId/source-maps"
                        params={{ projectId, releaseId: String(rel.id) }}
                      />
                    }
                  >
                    View
                  </Button>
                  <Button
                    variant="destructive-outline"
                    size="xs"
                    onClick={() => setDeleteId(rel.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Release</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this release? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              variant="destructive"
              loading={deleteRelease.isPending}
              onClick={onConfirmDelete}
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
