"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: { timestamp: number; latency: number }[];
  nodeName: string;
}

export function LatencyChart({ data, nodeName }: Props) {
  // Convertimos timestamp → index para que Recharts pueda dibujar la línea
  const processed = data.map((p, i) => ({
    index: i,
    latency: p.latency,
  }));

  return (
    <div className="w-full h-64 border rounded-lg p-4 bg-white">
      <h3 className="font-semibold mb-2">{nodeName} — Latencia</h3>

      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={processed}>
          <XAxis dataKey="index" />
          <YAxis />
          <Tooltip formatter={(v) => `${v} ms`} />
          <Legend />
          <Line
            type="monotone"
            dataKey="latency"
            stroke="#e91e63"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
