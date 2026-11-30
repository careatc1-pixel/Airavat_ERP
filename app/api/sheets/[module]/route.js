import { NextResponse } from "next/server";
import { getModule } from "@/lib/store";
import { publicMeta } from "@/modules";
import { fetchSheet } from "@/lib/sheets";
import { analyze } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  const cfg = await getModule(params.module);
  if (!cfg) return NextResponse.json({ error: "Unknown module" }, { status: 404 });
  const force = new URL(req.url).searchParams.get("refresh") === "1";
  try {
    const { headers, rows, fetchedAt, tabName } = await fetchSheet(cfg, { force });
    return NextResponse.json({
      meta: publicMeta(cfg), tabName, fetchedAt, headers,
      rowCount: rows.length, rows: rows.slice(0, 5000),
      ...analyze(cfg, headers, rows),
    });
  } catch (e) {
    return NextResponse.json({ meta: publicMeta(cfg), error: e.message }, { status: 502 });
  }
}
