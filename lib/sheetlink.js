// Turns any Google Sheet URL into { sheetId, gid }
export function parseSheetLink(url) {
  const m = String(url || "").match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!m) return null;
  const g = String(url).match(/[#&?]gid=(\d+)/);
  return { sheetId: m[1], gid: g ? g[1] : "0" };
}
export const slugify = (s) => String(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
export const isHttp = (u) => /^https?:\/\/[^\s]+$/i.test(String(u || ""));
