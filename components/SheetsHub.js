"use client";
import { useState } from "react";
import { ExternalLink, Copy, Check, FileSpreadsheet, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useModules } from "./ModulesProvider";
import { Icon } from "./icons";

export default function SheetsHub() {
  const { modules, role } = useModules();
  const [copied, setCopied] = useState("");
  async function copy(url) {
    try { await navigator.clipboard.writeText(url); setCopied(url); setTimeout(() => setCopied(""), 1500); } catch {}
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-airavat-700 p-3 text-white"><FileSpreadsheet size={22} /></div>
        <div>
          <h2 className="text-xl font-semibold text-airavat-700">Google Sheets Hub</h2>
          <p className="text-sm text-slate-500">Open the original Google Sheet of any Airavat module</p>
        </div>
        {role === "admin" && <Link href="/admin" className="btn-ghost ml-auto">Manage modules</Link>}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {modules.map((m) => (
          <div key={m.slug} className="card p-4 flex flex-col">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-airavat-100 p-2 text-airavat-700"><Icon name={m.icon} size={20} /></div>
              <div className="min-w-0">
                <h3 className="font-semibold text-airavat-700 truncate">{m.name}</h3>
                <p className="text-xs text-slate-500">{m.group} · {m.subtitle}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {m.links.map((l) => (
                <div key={l.url} className="flex items-center gap-2">
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 justify-center">
                    <ExternalLink size={16} />Open {l.label}
                  </a>
                  <button onClick={() => copy(l.url)} title="Copy link" className="btn-ghost !px-2.5">
                    {copied === l.url ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                  </button>
                </div>
              ))}
            </div>
            <Link href={`/${m.slug}`} className="mt-4 flex items-center gap-1 text-xs text-airavat-500 hover:gap-2 transition-all">
              View in ERP <ArrowRight size={12} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
