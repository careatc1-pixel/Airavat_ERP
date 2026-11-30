import Papa from "papaparse";
import { google } from "googleapis";

// Simple in-memory cache so 8 sheets are not hit on every page refresh
const cache = new Map();
const TTL = (parseInt(process.env.SHEET_CACHE_SECONDS || "60", 10) || 60) * 1000;

// Clean the private key from .env (quotes, literal \\n, stray commas) and validate it
function getPrivateKey() {
  let k = (process.env.GOOGLE_PRIVATE_KEY || "").trim();
  k = k.replace(/^["']+|["',]+$/g, "").replace(/\\n/g, "\n").trim();
  const m = k.match(/-----BEGIN PRIVATE KEY-----([\s\S]*?)-----END PRIVATE KEY-----/);
  if (!m) return null;
  const body = m[1].replace(/\s+/g, "");
  if (body.length < 500 || !/^[A-Za-z0-9+/=]+$/.test(body)) return null; // placeholder like "..." or truncated
  return `-----BEGIN PRIVATE KEY-----\n${body.match(/.{1,64}/g).join("\n")}\n-----END PRIVATE KEY-----\n`;
}

function hasServiceAccount() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "";
  if (!email || /your-project|example\.com/i.test(email)) return false; // placeholder from .env.example
  return !!getPrivateKey();
}

async function viaServiceAccount(sheetId, gid) {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: getPrivateKey(),
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  const api = google.sheets({ version: "v4", auth });
  const meta = await api.spreadsheets.get({ spreadsheetId: sheetId, fields: "sheets.properties(sheetId,title)" });
  const tab = meta.data.sheets.find((s) => String(s.properties.sheetId) === String(gid)) || meta.data.sheets[0];
  const res = await api.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `'${tab.properties.title.replace(/'/g, "''")}'`,
    valueRenderOption: "FORMATTED_VALUE",
  });
  return { tabName: tab.properties.title, values: res.data.values || [] };
}

async function viaCsvExport(sheetId, gid) {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  const res = await fetch(url, { cache: "no-store", redirect: "follow" });
  const text = await res.text();
  if (!res.ok || text.trim().startsWith("<")) {
    throw new Error("Sheet is private. Share it with the service account, or set 'Anyone with link: Viewer'.");
  }
  return { tabName: `gid ${gid}`, values: Papa.parse(text, { skipEmptyLines: false }).data };
}

// Pick the header row = the row (in the first 10) with the most filled text cells
function detectHeaderRow(values, forced) {
  if (typeof forced === "number") return forced;
  let best = 0, bestScore = -1;
  values.slice(0, 10).forEach((row, i) => {
    const score = (row || []).filter((c) => c && String(c).trim() && isNaN(Number(String(c).replace(/,/g, "")))).length;
    if (score > bestScore) { best = i; bestScore = score; }
  });
  return best;
}

export async function fetchSheet(cfg, { force = false } = {}) {
  const key = `${cfg.sheetId}:${cfg.gid}`;
  const hit = cache.get(key);
  if (!force && hit && Date.now() - hit.at < TTL) return hit.data;

  const raw = hasServiceAccount() ? await viaServiceAccount(cfg.sheetId, cfg.gid) : await viaCsvExport(cfg.sheetId, cfg.gid);
  const hIdx = detectHeaderRow(raw.values, cfg.headerRow);
  const seen = {};
  const headers = (raw.values[hIdx] || []).map((h, i) => {
    let name = String(h || "").trim() || `Column ${i + 1}`;
    seen[name] = (seen[name] || 0) + 1;
    return seen[name] > 1 ? `${name} (${seen[name]})` : name;
  });
  const rows = raw.values
    .slice(hIdx + 1)
    .filter((r) => r && r.some((c) => c !== "" && c !== null && c !== undefined))
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""])));

  const data = { headers, rows, tabName: raw.tabName, fetchedAt: new Date().toISOString() };
  cache.set(key, { at: Date.now(), data });
  return data;
}
