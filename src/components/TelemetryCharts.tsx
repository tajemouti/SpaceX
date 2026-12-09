"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RocketSpec, YearlyCadence } from "@/types/spacex";

export function LaunchCadenceChart({ data }: { data: YearlyCadence[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[90, 100]}
            tick={{ fontSize: 11, fill: "#34d399" }}
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0b1220",
              border: "1px solid rgba(56,189,248,0.3)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#f8fafc",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Bar
            yAxisId="left"
            dataKey="launches"
            name="Orbital Launches"
            fill="#38bdf8"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            yAxisId="left"
            dataKey="landings"
            name="Booster Landings"
            fill="#0284c7"
            radius={[4, 4, 0, 0]}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="successRate"
            name="Success Rate %"
            stroke="#34d399"
            strokeWidth={2.5}
            dot={{ r: 3 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PayloadComparisonChart({ rockets }: { rockets: RocketSpec[] }) {
  const chartData = rockets
    .filter((r) => r.payloadLeoKg > 500)
    .map((r) => ({
      name: r.name,
      LEO: Math.round(r.payloadLeoKg / 1000),
      GTO: Math.round(r.payloadGtoKg / 1000),
      Mars: Math.round(r.payloadMarsKg / 1000),
    }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            unit="t"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0b1220",
              border: "1px solid rgba(56,189,248,0.3)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#f8fafc",
            }}
            formatter={(val: number) => [`${val} metric tons`, ""]}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Bar dataKey="LEO" name="LEO (t)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="GTO" name="GTO (t)" fill="#818cf8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Mars" name="Mars (t)" fill="#fb923c" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
