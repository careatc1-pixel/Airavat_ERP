"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Save, PlugZap, ExternalLink, ShieldCheck, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { Icon, ICON_NAMES } from "./icons";
import { useModules } from "./ModulesProvider";

const sheetUrl = (m) => `https://docs.google.com/spreadsheets/d/${m.sheetId}/edit?gid=${m.gid}#gid=${m.gid}`;
const EMPTY = { name: "", subtitle: "", group: "General", icon: "FileSpreadsheet", url: "", extraLinks: [], advanced: "" };

function toForm(m) {
  const adv = {};
  for (const k of ["fields", "kpis", "charts", "alerts"]) if (m[k]) adv[k] = m[k];
  return { slug: m.slug, name: m.name, subtitle: m.subtitle || "", group: m.group || "General", icon: m.icon || "FileSpreadsheet",
    url: sheetUrl(m), extraLinks: m.extraLinks || [], advanced: Object.keys(adv).length ? JSON.stringify(adv, null, 2) : "" };
}

export default function AdminPanel() {
  const { reload } = useModules();
  const [list, setList] = useState(null);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState("");
  const [test, setTest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [showAdv, setShowAdv] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/modules");
      const j = await r.json();
      if (r.ok) setList(j.modules);
      else setErr(j.error || "Failed to load modules");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to load modules");
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const open = (f) => { setForm(f); setErr(""); setTest(null); setShowAdv(!!f.advanced); };

  async function save() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/admin/modules", { method: form.slug ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const j = await r.json();
      if (!r.ok) return setErr(j.error || "Failed to save");
      setForm(null); await load(); reload();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to save module");
    } finally {
      setBusy(false);
    }
  }
  async function remove(m) {
    if (!window.confirm(`Delete module "${m.name}"? (The Google Sheet itself is NOT deleted)`)) return;
    setErr("");
    try {
      const r = await fetch(`/api/admin/modules?slug=${encodeURIComponent(m.slug)}`, { method: "DELETE" });
      const j = await r.json();
      if (!r.ok) return setErr(j.error || "Failed to delete module");
      await load(); reload();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to delete module");
    }
  }
  async function testConn() {
    setTest({ loading: true });
    const r = await fetch("/api/admin/test", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: form.url }) });
    setTest(await r.json());
  }

  const groups = [...new Set((list || []).map((m) => m.group))];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-airavat-700 p-3 text-white"><ShieldCheck size={22} /></div>
          <div><h2 className="text-xl font-semibold text-airavat-700">Admin Panel</h2>
            <p className="text-sm text-slate-500">Add, edit or remove ERP modules and their Google Sheet links</p></div>
        </div>
        <button className="btn-primary" onClick={() => open({ ...EMPTY })}><Plus size={16} />Add Module</button>
      </div>

      {err && !form && <div className="card p-4 text-sm text-red-700 bg-red-50 border-red-200">{err}</div>}
      {!list && !err && <div className="flex justify-center p-16 text-airavat-500"><Loader2 className="animate-spin" /></div>}

      {list && (
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-airavat-700 text-white"><tr>
              {["Module", "Group", "Links", "Actions"].map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((m, i) => (
                <tr key={m.slug} className={i % 2 ? "bg-airavat-50" : "bg-white"}>
                  <td className="px-3 py-2"><div className="flex items-center gap-2 text-airavat-700 font-medium"><Icon name={m.icon} size={16} />{m.name}</div>
                    <p className="text-xs text-slate-500">/{m.slug}</p></td>
                  <td className="px-3 py-2">{m.group}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <a href={sheetUrl(m)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-airavat-500 hover:underline"><ExternalLink size={12} />Main</a>
                      {(m.extraLinks || []).map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-airavat-500 hover:underline"><ExternalLink size={12} />{l.label}</a>)}
                    </div></td>
                  <td className="px-3 py-2"><div className="flex gap-2">
                    <button className="btn-ghost !py-1" onClick={() => open(toForm(m))}><Pencil size={14} />Edit</button>
                    <button className="btn-ghost !py-1 !text-red-600" onClick={() => remove(m)}><Trash2 size={14} />Delete</button></div></td>
                </tr>))}
              {list.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400">No modules yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
          <div className="card w-full max-w-2xl my-8">
            <div className="flex items-center justify-between border-b border-airavat-100 p-4">
              <h3 className="font-semibold text-airavat-700">{form.slug ? "Edit Module" : "Add New Module"}</h3>
              <button onClick={() => setForm(null)} className="p-1 hover:bg-airavat-50 rounded"><X size={18} /></button>
            </div>
            <div className="space-y-4 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm">Module name *<input className="mt-1 w-full rounded-lg border border-airavat-200 px-3 py-2" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Purchase Orders" /></label>
                <label className="text-sm">Short description<input className="mt-1 w-full rounded-lg border border-airavat-200 px-3 py-2" value={form.subtitle} onChange={(e) => set("subtitle", e.target.value)} placeholder="e.g. Vendor PO tracker" /></label>
                <label className="text-sm">Menu group<input list="groups" className="mt-1 w-full rounded-lg border border-airavat-200 px-3 py-2" value={form.group} onChange={(e) => set("group", e.target.value)} />
                  <datalist id="groups">{["Inventory", "Finance", "Operations", "Data", ...groups].map((g) => <option key={g} value={g} />)}</datalist></label>
                <label className="text-sm">Icon<select className="mt-1 w-full rounded-lg border border-airavat-200 px-3 py-2" value={form.icon} onChange={(e) => set("icon", e.target.value)}>
                  {ICON_NAMES.map((n) => <option key={n}>{n}</option>)}</select></label>
              </div>

              <div>
                <label className="text-sm">Main Google Sheet link *
                  <input className="mt-1 w-full rounded-lg border border-airavat-200 px-3 py-2" value={form.url} onChange={(e) => { set("url", e.target.value); setTest(null); }} placeholder="https://docs.google.com/spreadsheets/d/…/edit?gid=0" /></label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button type="button" className="btn-ghost !py-1.5" onClick={testConn}><PlugZap size={14} />Test connection</button>
                  {test?.loading && <Loader2 size={16} className="animate-spin text-airavat-500" />}
                  {test && !test.loading && (test.ok
                    ? <span className="flex items-center gap-1 text-sm text-emerald-600"><CheckCircle2 size={16} />Connected · {test.rowCount} rows · {test.headers.length} columns</span>
                    : <span className="flex items-center gap-1 text-sm text-red-600"><AlertTriangle size={16} />{test.error}</span>)}
                </div>
                {test?.ok && <p className="mt-1 text-xs text-slate-500">Columns: {test.headers.join(" · ")}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between"><p className="text-sm">Extra links (other sheets, forms, folders)</p>
                  <button type="button" className="btn-ghost !py-1" onClick={() => set("extraLinks", [...form.extraLinks, { label: "", url: "" }])}><Plus size={14} />Add link</button></div>
                <div className="mt-2 space-y-2">
                  {form.extraLinks.map((l, i) => (
                    <div key={i} className="flex gap-2">
                      <input className="w-1/3 rounded-lg border border-airavat-200 px-3 py-2 text-sm" placeholder="Label" value={l.label}
                        onChange={(e) => set("extraLinks", form.extraLinks.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                      <input className="flex-1 rounded-lg border border-airavat-200 px-3 py-2 text-sm" placeholder="https://…" value={l.url}
                        onChange={(e) => set("extraLinks", form.extraLinks.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                      <button type="button" className="btn-ghost !px-2 !text-red-600" onClick={() => set("extraLinks", form.extraLinks.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
                    </div>))}
                </div>
              </div>

              <div>
                <button type="button" className="text-sm text-airavat-500 hover:underline" onClick={() => setShowAdv(!showAdv)}>{showAdv ? "Hide" : "Show"} advanced (column mapping, KPIs, charts)</button>
                {showAdv && (
                  <>
                    <textarea rows={10} className="mt-2 w-full rounded-lg border border-airavat-200 p-3 font-mono text-xs" value={form.advanced} onChange={(e) => set("advanced", e.target.value)}
                      placeholder={'Leave empty = KPIs and charts are detected automatically.\n\n{ "fields": { "qty": ["closing|qty"] },\n  "kpis": [{ "label": "Total Qty", "type": "sum", "field": "qty", "kind": "number" }],\n  "charts": [], "alerts": [] }'} />
                  </>)}
              </div>
              {err && <p className="text-sm text-red-600">{err}</p>}
            </div>
            <div className="flex justify-end gap-2 border-t border-airavat-100 p-4">
              <button className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}Save Module</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
