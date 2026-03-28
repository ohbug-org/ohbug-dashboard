import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";

import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "~/components/ui/empty";
import { Spinner } from "~/components/ui/spinner";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "~/components/ui/table";
import { orpc } from "~/lib/orpc";

export const Route = createFileRoute("/_authed/$projectId/releases/$releaseId/source-maps")({
  component: SourceMapsPage,
});

function SourceMapsPage() {
  const { releaseId } = useParams({ from: "/_authed/$projectId/releases/$releaseId/source-maps" });
  const { data: release } = useQuery(
    orpc.release.get.queryOptions({ input: { id: Number(releaseId) } }),
  );

  if (!release) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="text-muted-foreground size-6" />
      </div>
    );
  }

  const sourceMaps = (release.sourceMaps as any[]) ?? [];

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Source Maps — v{release.appVersion}</h1>
      {!sourceMaps.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No Source Maps</EmptyTitle>
            <EmptyDescription>No source maps in this release.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Filename</TableHead>
              <TableHead className="text-right">Size</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sourceMaps.map((sm: any) => (
              <TableRow key={sm.id || sm.filename}>
                <TableCell className="font-mono">{sm.originalname || sm.filename}</TableCell>
                <TableCell className="text-muted-foreground text-right">
                  {(sm.size / 1024).toFixed(1)} KB
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
