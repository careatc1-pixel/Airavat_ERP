import { NextResponse } from "next/server";
import { verify } from "./lib/session";

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const open = pathname.startsWith("/login") || pathname.startsWith("/api/auth") || pathname.startsWith("/_next") || pathname === "/logo.png";
  if (open) return NextResponse.next();

  const role = await verify(req.cookies.get("airavat_session")?.value);
  const isApi = pathname.startsWith("/api");
  if (!role) return isApi ? NextResponse.json({ error: "Unauthorized" }, { status: 401 }) : NextResponse.redirect(new URL("/login", req.url));

  const adminOnly = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  if (adminOnly && role !== "admin")
    return isApi ? NextResponse.json({ error: "Admin only" }, { status: 403 }) : NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/((?!favicon.ico).*)"] };
