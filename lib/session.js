// Edge + Node safe signed session: cookie = "<role>.<hmac>"
const enc = new TextEncoder();
async function hmac(msg) {
  const key = await globalThis.crypto.subtle.importKey("raw", enc.encode(process.env.ERP_SESSION_SECRET || ""), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await globalThis.crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function sign(role) { return `${role}.${await hmac(role)}`; }
export async function verify(token) {
  if (!token || !process.env.ERP_SESSION_SECRET) return null;
  const [role, h] = token.split(".");
  if (role !== "admin" && role !== "user") return null;
  return (await hmac(role)) === h ? role : null;
}
