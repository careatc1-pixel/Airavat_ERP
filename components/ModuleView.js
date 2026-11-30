"use client";
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ExternalLink, AlertTriangle, Loader2 } from "lucide-react";
import { Icon } from "./icons";
import { useModules } from "./ModulesProvider";
import KpiCard from "./KpiCard";
import ChartCard from "./ChartCard";
import DataTable from "./DataTable";

const sev = { danger: "bg-red-50 border-red-200 text-red-700", warn: "bg-amber-50 border-amber-200 text-amber-700" };

// Shared module screen: KPIs → alerts → charts → full data grid (live from Google Sheet)
export default function ModuleView({ slug }) {
  const { modules } = useModules();
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (refresh = false) => {
    setLoading(true); setErr("");
    try {
      const r = await fetch(`/api/sheets/${slug}${refresh ? "?refresh=1" : ""}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed to load sheet");
      setD(j);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  const meta = d?.meta || modules.find((m) => m.slug === slug) || { name: "Loading…", subtitle: "", icon: "FileSpreadsheet", url: "#", links: [] };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-airavat-700 p-3 text-white"><Icon name={meta.icon} size={22} /></div>
          <div>
            <h2 className="text-xl font-semibold text-airavat-700">{meta.name}</h2>
            <p className="text-sm text-slate-500">{meta.subtitle}{d?.fetchedAt && ` · synced ${new Date(d.fetchedAt).toLocaleTimeString("en-IN")}`}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => load(true)}><RefreshCw size={16} className={loading ? "animate-spin" : ""} />Refresh</button>
          {(meta.links?.length ? meta.links : [{ label: "Google Sheet", url: meta.url }]).map((l) => (
            <a key={l.url} className="btn-primary" href={l.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} />Open {l.label === "Main Sheet" ? "Google Sheet" : l.label}</a>
          ))}
        </div>
      </div>

      {err && (
        <div className="card p-4 border-red-200 bg-red-50 text-red-700 text-sm flex flex-wrap items-center justify-between gap-3">
          <span>{err}</span>
          <a className="btn-primary" href={meta.url} target="_blank" rel="noreferrer"><ExternalLink size={16} />Open Google Sheet directly</a>
        </div>
      )}
      {loading && !d && <div className="flex justify-center p-16 text-airavat-500"><Loader2 className="animate-spin" /></div>}

      {d && !d.error && (
        <>
          <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">{d.kpis.map((k) => <KpiCard key={k.label} kpi={k} />)}</div>

          {d.alerts.filter((a) => a.count > 0).length > 0 && (
            <div className="grid gap-3 md:grid-cols-2">
              {d.alerts.filter((a) => a.count > 0).map((a) => (
                <div key={a.label} className={`rounded-xl border p-3 flex items-center gap-3 ${sev[a.severity]}`}>
                  <AlertTriangle size={20} /><div><p className="font-semibold">{a.count} · {a.label}</p></div>
                </div>))}
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">{d.charts.map((c) => <ChartCard key={c.title} chart={c} />)}</div>
          <DataTable headers={d.headers} rows={d.rows} filename={slug} />
        </>
      )}
    </div>
  );
}
