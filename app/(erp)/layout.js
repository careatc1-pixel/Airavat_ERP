"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ModulesProvider from "@/components/ModulesProvider";

export default function ErpLayout({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <ModulesProvider>
      <div className="min-h-screen">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <div className="lg:pl-64">
          <Topbar onMenu={() => setOpen(true)} />
          <main className="p-4 lg:p-6 max-w-[1500px] mx-auto">{children}</main>
        </div>
      </div>
    </ModulesProvider>
  );
}
