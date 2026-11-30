import { NextResponse } from "next/server";
import { currentRole } from "@/lib/auth";
import { parseSheetLink } from "@/lib/sheetlink";
import { fetchSheet } from "@/lib/sheets";

export const dynamic = "force-dynamic";

// "Test connection" button in the Admin Panel
export async function POST(req) {
  if ((await currentRole()) !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { url } = await req.json();
  const p = parseSheetLink(url);
  if (!p) return NextResponse.json({ ok: false, error: "Not a valid Google Sheet link" });
  try {
    const { headers, rows, tabName } = await fetchSheet(p, { force: true });
    return NextResponse.json({ ok: true, tabName, rowCount: rows.length, headers: headers.slice(0, 15) });
  } catch (e) { return NextResponse.json({ ok: false, error: e.message }); }
}
