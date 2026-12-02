import { NextResponse } from "next/server";
import { currentRole } from "@/lib/auth";
import { getModules, saveModules } from "@/lib/store";
import { parseSheetLink, slugify, isHttp } from "@/lib/sheetlink";

export const dynamic = "force-dynamic";
const RESERVED = ["dashboard", "sheets", "admin", "api", "login", "m"];
const bad = (error, status = 400) => NextResponse.json({ error }, { status });
const failed = (action, error) => {
  console.error(`Admin module ${action} failed`, error);
  return bad(`Unable to ${action} module configuration. Please try again.`, 500);
};

async function guard() { return (await currentRole()) === "admin"; }

// Validate + build a module object from the admin form
function build(body, existing) {
  const name = String(body.name || "").trim();
  if (!name) return { error: "Module name is required" };
  const parsed = parseSheetLink(body.url);
  if (!parsed) return { error: "Paste a valid Google Sheet link (docs.google.com/spreadsheets/d/…)" };

  const extraLinks = (body.extraLinks || [])
    .filter((l) => l && (l.url || l.label))
    .map((l) => ({ label: String(l.label || "Link").trim().slice(0, 40), url: String(l.url || "").trim() }));
  if (extraLinks.some((l) => !isHttp(l.url))) return { error: "Every extra link needs a valid http(s) URL" };

  const mod = {
    ...(existing || {}),
    name, subtitle: String(body.subtitle || "").trim(), group: String(body.group || "General").trim() || "General",
    icon: body.icon || "FileSpreadsheet", sheetId: parsed.sheetId, gid: parsed.gid, extraLinks,
  };
  // Optional advanced config (column patterns / KPIs / charts / alerts). Empty = automatic analysis.
  const adv = String(body.advanced || "").trim();
  for (const k of ["fields", "kpis", "charts", "alerts"]) delete mod[k];
  if (adv) {
    try {
      const j = JSON.parse(adv);
      for (const k of ["fields", "kpis", "charts", "alerts"]) if (j[k]) mod[k] = j[k];
    } catch { return { error: "Advanced JSON is not valid JSON" }; }
  }
  return { mod };
}

export async function GET() {
  if (!(await guard())) return bad("Admin only", 403);
  try {
    return NextResponse.json({ modules: await getModules() });
  } catch (error) {
    return failed("load", error);
  }
}

export async function POST(req) {
  if (!(await guard())) return bad("Admin only", 403);
  let body;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid request body");
  }
  const { mod, error } = build(body);
  if (error) return bad(error);
  try {
    const list = await getModules();
    let base = slugify(mod.name) || "module", slug = base, i = 2;
    while (RESERVED.includes(slug) || list.some((m) => m.slug === slug)) slug = `${base}-${i++}`;
    list.push({ ...mod, slug });
    await saveModules(list);
    return NextResponse.json({ ok: true, slug });
  } catch (error) {
    return failed("save", error);
  }
}

export async function PUT(req) {
  if (!(await guard())) return bad("Admin only", 403);
  let body;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid request body");
  }
  try {
    const list = await getModules();
    const idx = list.findIndex((m) => m.slug === body.slug);
    if (idx < 0) return bad("Module not found", 404);
    const { mod, error } = build(body, list[idx]);
    if (error) return bad(error);
    list[idx] = { ...mod, slug: list[idx].slug };
    await saveModules(list);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failed("save", error);
  }
}

export async function DELETE(req) {
  if (!(await guard())) return bad("Admin only", 403);
  const slug = new URL(req.url).searchParams.get("slug");
  try {
    const list = await getModules();
    if (!list.some((m) => m.slug === slug)) return bad("Module not found", 404);
    await saveModules(list.filter((m) => m.slug !== slug));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failed("save", error);
  }
}
