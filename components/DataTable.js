"use client";
import { useMemo, useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight, ArrowUpDown } from "lucide-react";
import { toNumber } from "@/lib/utils";

const PAGE = 20;

export default function DataTable({ headers, rows, filename = "export" }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ h: null, dir: 1 });
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    let r = s ? rows.filter((x) => headers.some((h) => String(x[h]).toLowerCase().includes(s))) : rows;
    if (sort.h) {
      r = [...r].sort((a, b) => {
        const na = toNumber(a[sort.h]), nb = toNumber(b[sort.h]);
        if (na !== null && nb !== null) return (na - nb) * sort.dir;
        return String(a[sort.h]).localeCompare(String(b[sort.h])) * sort.dir;
      });
    }
    return r;
  }, [rows, q, sort, headers]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const view = filtered.slice(page * PAGE, page * PAGE + PAGE);

  function exportCsv() {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(","), ...filtered.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${filename}.csv`; a.click();
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-airavat-100">
        <div className="flex items-center gap-2 rounded-lg border border-airavat-200 px-3 w-full sm:w-72">
          <Search size={16} className="text-airavat-400" />
          <input className="w-full py-2 text-sm outline-none" placeholder="Search records…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
        </div>
        <button onClick={exportCsv} className="btn-ghost"><Download size={16} />Export CSV</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-airavat-700 text-white">
            <tr>{headers.map((h) => (
              <th key={h} className="px-3 py-2 text-left font-medium whitespace-nowrap cursor-pointer select-none" onClick={() => setSort((s) => ({ h, dir: s.h === h ? -s.dir : 1 }))}>
                <span className="inline-flex items-center gap-1">{h}<ArrowUpDown size={12} className="opacity-60" /></span>
              </th>))}
            </tr>
          </thead>
          <tbody>
            {view.map((r, i) => (
              <tr key={i} className={i % 2 ? "bg-airavat-50" : "bg-white"}>
                {headers.map((h) => <td key={h} className="px-3 py-2 whitespace-nowrap border-t border-airavat-100">{String(r[h])}</td>)}
              </tr>))}
            {view.length === 0 && <tr><td colSpan={headers.length} className="p-8 text-center text-slate-400">No records found</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between p-3 text-sm text-slate-600 border-t border-airavat-100">
        <span>{filtered.length.toLocaleString("en-IN")} records</span>
        <div className="flex items-center gap-2">
          <button className="btn-ghost !px-2" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button>
          <span>Page {page + 1} / {pages}</span>
          <button className="btn-ghost !px-2" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}
