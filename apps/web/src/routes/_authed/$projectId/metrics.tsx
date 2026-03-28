import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useState } from "react";

import { Card, CardContent } from "~/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from "~/components/ui/select";
import { orpc } from "~/lib/orpc";

const METRICS = ["CLS", "FID", "LCP", "INP", "FCP", "TTFB"] as const;
type MetricType = (typeof METRICS)[number];

const metricInfo: Record<MetricType, { label: string; unit: string; good: number; poor: number }> =
  {
    CLS: { label: "Cumulative Layout Shift", unit: "", good: 0.1, poor: 0.25 },
    FID: { label: "First Input Delay", unit: "ms", good: 100, poor: 300 },
    LCP: { label: "Largest Contentful Paint", unit: "ms", good: 2500, poor: 4000 },
    INP: { label: "Interaction to Next Paint", unit: "ms", good: 200, poor: 500 },
    FCP: { label: "First Contentful Paint", unit: "ms", good: 1800, poor: 3000 },
    TTFB: { label: "Time to First Byte", unit: "ms", good: 800, poor: 1800 },
  };

export const Route = createFileRoute("/_authed/$projectId/metrics")({
  component: MetricsPage,
});

function MetricsPage() {
  const { projectId } = useParams({ from: "/_authed/$projectId/metrics" });
  const [timeRange, setTimeRange] = useState<"24h" | "14d">("24h");

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Web Vitals</h1>
        <Select value={timeRange} onValueChange={(val) => setTimeRange(val as "24h" | "14d")}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            <SelectItem value="24h">Last 24 Hours</SelectItem>
            <SelectItem value="14d">Last 14 Days</SelectItem>
          </SelectPopup>
        </Select>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {METRICS.map((metric) => (
          <MetricCard
            key={metric}
            projectId={Number(projectId)}
            metric={metric}
            timeRange={timeRange}
          />
        ))}
      </div>
    </div>
  );
}

function MetricCard({
  projectId,
  metric,
  timeRange,
}: {
  projectId: number;
  metric: MetricType;
  timeRange: "24h" | "14d";
}) {
  const { data: trends } = useQuery(
    orpc.metric.getTrends.queryOptions({
      input: { projectId, metric, type: timeRange },
    }),
  );

  const info = metricInfo[metric];
  const latestValue = trends?.at(-1)?.value ?? 0;

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <h3 className="text-sm font-medium">{metric}</h3>
            <p className="text-muted-foreground text-xs">{info.label}</p>
          </div>
          <span className="text-lg font-bold">
            {typeof latestValue === "number" ? latestValue.toFixed(metric === "CLS" ? 3 : 0) : 0}
            <span className="text-muted-foreground ml-1 text-xs">{info.unit}</span>
          </span>
        </div>
        <div className="mt-2 flex h-12 items-end gap-[2px]">
          {trends?.map((t: any, i: number) => {
            const maxVal = Math.max(...(trends?.map((x: any) => x.value) ?? [1]), 0.001);
            return (
              <div
                key={i}
                className="bg-primary/70 min-h-[2px] flex-1 rounded-t-sm"
                style={{ height: `${Math.max(2, (t.value / maxVal) * 100)}%` }}
              />
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
