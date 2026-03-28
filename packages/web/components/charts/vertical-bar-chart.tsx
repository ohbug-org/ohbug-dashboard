"use client";

import { useTheme } from "next-themes";
import { memo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { colors } from "~/styles/colors";

import Loading from "../loading";

interface Props {
  data?: object[];
  nameKey: string;
  valueKey: string;
}

const VerticalBarChart = memo<Props>(({ data, nameKey, valueKey }) => {
  if (!data) return <Loading />;

  const { resolvedTheme } = useTheme();

  return (
    <ResponsiveContainer height="100%" width="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <XAxis axisLine={false} tickLine={false} type="number" />
        <YAxis axisLine={false} dataKey={nameKey} tickLine={false} type="category" />
        <Tooltip />
        <Bar
          // barSize={20}
          dataKey={valueKey}
          fill={resolvedTheme === "light" ? colors.green[500] : colors.green[700]}
          minPointSize={1}
        />
      </BarChart>
    </ResponsiveContainer>
  );
});

VerticalBarChart.displayName = "VerticalBarChart";

export default VerticalBarChart;
