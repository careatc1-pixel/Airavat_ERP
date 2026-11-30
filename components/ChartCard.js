"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend, AreaChart, Area } from "recharts";

export const PALETTE = ["#0B3764", "#2D6AA3", "#5E8DBE", "#9DB9D9", "#164B80", "#C8D9EC", "#082B4F", "#7FA6CF"];

export default function ChartCard({ chart, height = 260 }) {
  const empty = !chart.data || chart.data.length === 0;
  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-airavat-700 mb-2">{chart.title}</h3>
      {empty ? (
        <div className="flex items-center justify-center text-sm text-slate-400" style={{ height }}>
          {chart.missing ? `Column “${chart.missing}” not matched` : "No data"}
        </div>
      ) : (
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            {chart.type === "pie" ? (
              <PieChart>
                <Pie data={chart.data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
                  {chart.data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Pie>
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            ) : chart.type === "trend" ? (
              <AreaChart data={chart.data}>
                <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0B3764" stopOpacity={0.35} /><stop offset="95%" stopColor="#0B3764" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EEF7" /><XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} /><Tooltip />
                <Area type="monotone" dataKey="value" stroke="#0B3764" strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            ) : (
              <BarChart data={chart.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EEF7" /><XAxis dataKey="name" fontSize={11} interval={0} tickFormatter={(v) => (v.length > 9 ? v.slice(0, 8) + "…" : v)} /><YAxis fontSize={11} /><Tooltip />
                <Bar dataKey="value" fill="#0B3764" radius={[6, 6, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
