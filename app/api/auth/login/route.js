import { NextResponse } from "next/server";
import { sign } from "@/lib/session";

export async function POST(req) {
  const { username, password } = await req.json();
  let role = null;
  const e = process.env;
  if (e.ADMIN_USERNAME && username === e.ADMIN_USERNAME && password === e.ADMIN_PASSWORD) role = "admin";
  else if (e.ERP_USERNAME && username === e.ERP_USERNAME && password === e.ERP_PASSWORD) role = "user";
  if (!role || !e.ERP_SESSION_SECRET) return NextResponse.json({ ok: false, error: "Invalid credentials" }, { status: 401 });

  const res = NextResponse.json({ ok: true, role });
  res.cookies.set("airavat_session", await sign(role), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 12, path: "/",
  });
  return res;
}
