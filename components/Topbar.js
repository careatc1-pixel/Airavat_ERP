"use client";
import { useRouter } from "next/navigation";
import { Menu, LogOut } from "lucide-react";

export default function Topbar({ onMenu }) {
  const router = useRouter();
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/login"); }
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between bg-white/90 backdrop-blur border-b border-airavat-100 px-4 py-3">
      <button className="lg:hidden p-2 rounded-lg hover:bg-airavat-50" onClick={onMenu}><Menu size={20} className="text-airavat-700" /></button>
      <h1 className="hidden lg:block text-sm font-medium text-airavat-700">Airavat Group · Intranet System</h1>
      <button onClick={logout} className="btn-ghost"><LogOut size={16} />Logout</button>
    </header>
  );
}
