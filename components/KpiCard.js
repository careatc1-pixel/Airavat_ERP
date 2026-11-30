import { fmtNumber } from "@/lib/utils";

export default function KpiCard({ kpi }) {
  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{kpi.label}</p>
      <p className="mt-1 text-2xl font-semibold text-airavat-700">{kpi.value === null ? "—" : fmtNumber(kpi.value, kpi.kind)}</p>
      {kpi.missing && <p className="mt-1 text-[11px] text-amber-600">Column “{kpi.missing}” not matched — edit modules file</p>}
    </div>
  );
}
