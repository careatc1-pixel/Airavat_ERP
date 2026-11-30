import { NextResponse } from "next/server";
import { getModules } from "@/lib/store";
import { publicMeta } from "@/modules";
export const dynamic = "force-dynamic";
export async function GET() { return NextResponse.json({ modules: (await getModules()).map(publicMeta) }); }
