"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Loader2, AlertTriangle, CheckCircle2, XCircle, ArrowRight, ExternalLink, Database, Layers, Bell, Clock } from "lucide-react";
import { Icon } from "./icons";
import ChartCard from "./ChartCard";
import { fmtNumber } from "@/lib/utils";

export default function DashboardView() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    try { const r = await fetch(`/api/dashboard${refresh ? "?refresh=1" : ""}`); setD(await r.json()); } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); const t = setInterval(() => load(), 5 * 60 * 1000); return () => clearInterval(t); }, [load]);

  if (!d) return <div className="flex justify-center p-24 text-airavat-500"><Loader2 className="animate-spin" /></div>;

  const mods = d.modules;
  const live = mods.filter((m) => m.ok);
  const totalRows = live.reduce((a, m) => a + m.rowCount, 0);
  const alerts = live.flatMap((m) => m.alerts.filter((a) => a.count > 0).map((a) => ({ ...a, module: m })));
  const featured = live.map((m) => ({ m, chart: m.charts.find((c) => c.data?.length) })).filter((x) => x.chart).slice(0, 6);

  const stat = (icon, label, value) => (
    <div className="rounded-xl bg-white/10 backdrop-blur p-4 flex items-center gap-3">{icon}
      <div><p className="text-xs text-airavat-200">{label}</p><p className="text-xl font-semibold">{value}</p></div></div>
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-airavat-800 to-airavat-600 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-2xl font-semibold">Group Dashboard</h2><p className="text-airavat-200 text-sm">Live, optimised view of every Airavat Google Sheet</p></div>
          <button onClick={() => load(true)} className="btn bg-white text-airavat-700 hover:bg-airavat-100"><RefreshCw size={16} className={loading ? "animate-spin" : ""} />Sync all sheets</button>
        </div>
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stat(<Layers />, "Modules connected", `${live.length} / ${mods.length}`)}
          {stat(<Database />, "Total records", totalRows.toLocaleString("en-IN"))}
          {stat(<Bell />, "Active alerts", alerts.length)}
          {stat(<Clock />, "Last sync", new Date(d.generatedAt).toLocaleTimeString("en-IN"))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-semibold text-airavat-700">Modules</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {mods.map((m) => (
            <div key={m.slug} className="card p-4 hover:shadow-lg transition flex flex-col">
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-airavat-100 p-2 text-airavat-700"><Icon name={m.icon} size={20} /></div>
                <div className="flex items-center gap-2">
                  {m.ok ? <CheckCircle2 size={18} className="text-emerald-500" /> : <XCircle size={18} className="text-red-500" />}
                  <a href={m.url} target="_blank" rel="noreferrer" title="Open Google Sheet"
                    className="rounded-md p-1.5 text-airavat-500 hover:bg-airavat-100"><ExternalLink size={16} /></a>
                </div>
              </div>
              <h4 className="mt-3 font-semibold text-airavat-700">{m.name}</h4>
              {m.ok ? (
                <>
                  <p className="text-xs text-slate-500">{m.rowCount.toLocaleString("en-IN")} records</p>
                  <div className="mt-3 space-y-1">
                    {m.kpis.slice(1, 4).map((k) => (
                      <div key={k.label} className="flex justify-between text-sm"><span className="text-slate-500">{k.label}</span>
                        <span className="font-medium text-airavat-700">{k.value === null ? "—" : fmtNumber(k.value, k.kind)}</span></div>))}
                  </div>
                </>
              ) : <p className="mt-2 text-xs text-red-600 line-clamp-3">{m.error}</p>}
              <div className="mt-auto pt-4 flex gap-2">
                <Link href={`/${m.slug}`} className="btn-primary flex-1 justify-center !py-1.5 text-xs">Open module <ArrowRight size={12} /></Link>
                <a href={m.url} target="_blank" rel="noreferrer" className="btn-ghost !py-1.5 text-xs"><ExternalLink size={12} />Sheet</a>
              </div>
            </div>))}
        </div>
      </section>

      {alerts.length > 0 && (
        <section className="card p-4">
          <h3 className="mb-3 font-semibold text-airavat-700">Alert Centre</h3>
          <div className="grid gap-2 md:grid-cols-2">
            {alerts.map((a, i) => (
              <Link key={i} href={`/${a.module.slug}`} className={`flex items-center gap-3 rounded-lg border p-3 text-sm ${a.severity === "danger" ? "bg-red-50 border-red-200 text-red-700" : "bg-amber-50 border-amber-200 text-amber-700"}`}>
                <AlertTriangle size={18} /><span><b>{a.count}</b> · {a.label} <span className="opacity-70">({a.module.name})</span></span>
              </Link>))}
          </div>
        </section>
      )}

      <section>
        <h3 className="mb-3 font-semibold text-airavat-700">Key Insights</h3>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {featured.map(({ m, chart }) => <ChartCard key={m.slug} chart={{ ...chart, title: `${m.name}: ${chart.title}` }} height={230} />)}
        </div>
      </section>
    </div>
  );
}
