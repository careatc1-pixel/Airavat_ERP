"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileSpreadsheet, ExternalLink, ShieldCheck } from "lucide-react";
import { useModules } from "./ModulesProvider";
import { Icon } from "./icons";

const ORDER = ["Inventory", "Finance", "Operations", "Data"];

export default function Sidebar({ open, onClose }) {
  const path = usePathname();
  const { modules, role } = useModules();
  const present = [...new Set(modules.map((m) => m.group))];
  const groups = [...ORDER.filter((g) => present.includes(g)), ...present.filter((g) => !ORDER.includes(g))];
  const item = (href, label, icon, url) => {
    const active = path === href;
    return (
      <div key={href} className={`group flex items-center rounded-lg transition ${active ? "bg-white shadow" : "hover:bg-airavat-600/60"}`}>
        <Link href={href} onClick={onClose}
          className={`flex flex-1 min-w-0 items-center gap-3 px-3 py-2 text-sm ${active ? "text-airavat-700 font-semibold" : "text-airavat-100"}`}>
          {icon}<span className="truncate">{label}</span>
        </Link>
        {url && (
          <a href={url} target="_blank" rel="noreferrer" title="Open Google Sheet" onClick={onClose}
            className={`mr-2 rounded-md p-1.5 ${active ? "text-airavat-500 hover:bg-airavat-100" : "text-airavat-200 hover:bg-airavat-500 hover:text-white"}`}>
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    );
  };
  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />}
      <aside className={`fixed z-40 inset-y-0 left-0 w-64 bg-airavat-700 flex flex-col transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-4 py-4 border-b border-airavat-600">
          <div className="bg-white rounded-lg p-1"><img src="/logo.png" alt="Airavat" className="h-9 w-12 object-contain" /></div>
          <div><p className="text-white font-semibold leading-tight">Airavat Group</p><p className="text-[11px] text-airavat-200">Intranet ERP</p></div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {item("/dashboard", "Dashboard", <LayoutDashboard size={18} />)}
          {item("/sheets", "Google Sheets Hub", <FileSpreadsheet size={18} />)}
          {role === "admin" && item("/admin", "Admin Panel", <ShieldCheck size={18} />)}
          {groups.map((g) => (
            <div key={g}>
              <p className="px-3 mb-1 text-[11px] uppercase tracking-wider text-airavat-300">{g}</p>
              <div className="space-y-1">
                {modules.filter((m) => m.group === g).map((m) => item(`/${m.slug}`, m.name, <Icon name={m.icon} size={18} />, m.url))}
              </div>
            </div>
          ))}
        </nav>
        <p className="p-4 text-[11px] text-airavat-300 border-t border-airavat-600">© Airavat Group</p>
      </aside>
    </>
  );
}
