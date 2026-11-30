"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [f, setF] = useState({ username: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    if (r.ok) router.replace("/dashboard"); else { setErr("Invalid username or password"); setBusy(false); }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <section className="hidden lg:flex flex-col items-center justify-center bg-gradient-to-br from-airavat-800 to-airavat-700 text-white p-12">
        <div className="bg-white rounded-3xl p-6 shadow-2xl"><img src="/logo.png" alt="Airavat" className="w-72" /></div>
        <h1 className="mt-10 text-3xl font-semibold tracking-wide">Airavat Group</h1>
        <p className="mt-2 text-airavat-200">Intranet · ERP System</p>
      </section>
      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-sm p-8 space-y-5">
          <img src="/logo.png" alt="" className="w-24 mx-auto lg:hidden" />
          <div><h2 className="text-xl font-semibold text-airavat-700">Sign in</h2><p className="text-sm text-slate-500">Access the Airavat ERP</p></div>
          <label className="block text-sm">Username
            <span className="mt-1 flex items-center gap-2 rounded-lg border border-airavat-200 px-3"><User size={16} className="text-airavat-400" />
              <input className="w-full py-2 outline-none" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required /></span></label>
          <label className="block text-sm">Password
            <span className="mt-1 flex items-center gap-2 rounded-lg border border-airavat-200 px-3"><Lock size={16} className="text-airavat-400" />
              <input type="password" className="w-full py-2 outline-none" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></span></label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button disabled={busy} className="btn-primary w-full justify-center">{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </section>
    </main>
  );
}
