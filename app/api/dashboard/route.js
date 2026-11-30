import { NextResponse } from "next/server";
import { getModules } from "@/lib/store";
import { publicMeta } from "@/modules";
import { fetchSheet } from "@/lib/sheets";
import { analyze } from "@/lib/analytics";

export const dynamic = "force-dynamic";

// One call that summarises ALL Google Sheets for the front dashboard
export async function GET(req) {
  const force = new URL(req.url).searchParams.get("refresh") === "1";
  const MODULES = await getModules();
  const results = await Promise.allSettled(
    MODULES.map(async (cfg) => {
      const { headers, rows, fetchedAt } = await fetchSheet(cfg, { force });
      const a = analyze(cfg, headers, rows);
      return { ...publicMeta(cfg), ok: true, rowCount: rows.length, fetchedAt, kpis: a.kpis, charts: a.charts, alerts: a.alerts };
    })
  );
  const modules = results.map((r, i) =>
    r.status === "fulfilled" ? r.value : { ...publicMeta(MODULES[i]), ok: false, error: r.reason?.message || "Failed", kpis: [], charts: [], alerts: [] }
  );
  return NextResponse.json({ generatedAt: new Date().toISOString(), modules });
}
