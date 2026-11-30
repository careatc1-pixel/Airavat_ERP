import { toNumber, toDate, monthKey } from "./utils";

// Resolve a logical field (e.g. "qty") to a real header using regex patterns from the module file
export function resolveField(headers, patterns) {
  if (!patterns) return null;
  for (const p of [].concat(patterns)) {
    const re = new RegExp(p, "i");
    const h = headers.find((x) => re.test(x));
    if (h) return h;
  }
  return null;
}

const sum = (rows, h) => rows.reduce((a, r) => a + (toNumber(r[h]) || 0), 0);

function computeKpi(k, rows, H, fields) {
  const h = k.field ? H(k.field) : null;
  if (k.field && !h) return { ...k, value: null, missing: k.field };
  switch (k.type) {
    case "count": return { ...k, value: rows.length };
    case "sum": return { ...k, value: sum(rows, h) };
    case "avg": return { ...k, value: rows.length ? sum(rows, h) / rows.length : 0 };
    case "distinct": return { ...k, value: new Set(rows.map((r) => String(r[h]).trim()).filter(Boolean)).size };
    case "countWhere": {
      const re = new RegExp(k.match, "i");
      return { ...k, value: rows.filter((r) => re.test(String(r[h]))).length };
    }
    case "sumWhere": {
      const wh = H(k.whereField); const re = new RegExp(k.match, "i");
      return { ...k, value: sum(rows.filter((r) => re.test(String(r[wh] ?? ""))), h) };
    }
    case "diff": { // field - field2
      const h2 = H(k.field2);
      return { ...k, value: h2 ? sum(rows, h) - sum(rows, h2) : null, missing: h2 ? undefined : k.field2 };
    }
    default: return { ...k, value: null };
  }
}

function computeChart(c, rows, H) {
  const g = c.groupBy ? H(c.groupBy) : null;
  const v = c.valueField ? H(c.valueField) : null;
  const d = c.dateField ? H(c.dateField) : null;
  if (c.type === "trend") {
    if (!d) return { ...c, data: [], missing: c.dateField };
    const map = {};
    rows.forEach((r) => {
      const dt = toDate(r[d]); if (!dt) return;
      const k = monthKey(dt);
      map[k] = (map[k] || 0) + (v ? toNumber(r[v]) || 0 : 1);
    });
    const data = Object.keys(map).sort().slice(-12).map((k) => ({ name: k, value: Math.round(map[k] * 100) / 100 }));
    return { ...c, data };
  }
  if (!g) return { ...c, data: [], missing: c.groupBy };
  const map = {};
  rows.forEach((r) => {
    const k = String(r[g] ?? "").trim() || "—";
    map[k] = (map[k] || 0) + (v ? toNumber(r[v]) || 0 : 1);
  });
  let data = Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 })).sort((a, b) => b.value - a.value);
  if (data.length > 8) {
    const rest = data.slice(7).reduce((a, x) => a + x.value, 0);
    data = [...data.slice(0, 7), { name: "Others", value: rest }];
  }
  return { ...c, data };
}

function computeAlert(a, rows, H) {
  const h = H(a.field);
  if (!h) return { ...a, count: null, items: [], missing: a.field };
  let match = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (a.test === "lt") match = rows.filter((r) => { const n = toNumber(r[h]); return n !== null && n < a.value; });
  else if (a.test === "gt") match = rows.filter((r) => (toNumber(r[h]) ?? -Infinity) > a.value);
  else if (a.test === "matches") match = rows.filter((r) => new RegExp(a.value, "i").test(String(r[h])));
  else if (a.test === "pastDate") {
    const sh = a.statusField ? H(a.statusField) : null;
    const done = new RegExp(a.doneMatch || "done|complete|closed", "i");
    match = rows.filter((r) => { const dt = toDate(r[h]); return dt && dt < today && !(sh && done.test(String(r[sh]))); });
  }
  return { label: a.label, severity: a.severity || "warn", count: match.length, items: match.slice(0, 5) };
}


// Auto-detect KPIs & charts for modules without a hand-written config (e.g. added from Admin Panel)
function autoConfig(headers, rows) {
  const sample = rows.slice(0, 500);
  const esc = (t) => "^" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$";
  const stats = headers.map((h) => {
    const vals = sample.map((r) => r[h]).filter((v) => String(v).trim() !== "");
    const n = vals.length || 1;
    return {
      h, n: vals.length,
      num: vals.filter((v) => /\d/.test(String(v)) && toNumber(v) !== null).length / n,
      date: vals.filter((v) => toDate(v)).length / n,
      distinct: new Set(vals.map((v) => String(v).trim())).size,
    };
  });
  const idLike = /(^|\s)(id|sr|s\.?\s?no|sno|phone|mobile|pin|code|invoice no)\b/i;
  const dateCol = stats.find((x) => x.n && x.date > 0.7);
  const numCols = stats.filter((x) => x.n && x.num > 0.7 && x.date < 0.5 && !idLike.test(x.h)).slice(0, 3);
  const catCols = stats.filter((x) => x.n && x.num < 0.3 && x.date < 0.5 && x.distinct >= 2 && x.distinct <= 15).slice(0, 2);

  const fields = {}, kpis = [{ label: "Total Records", type: "count", kind: "int" }], charts = [];
  numCols.forEach((c, i) => { fields[`n${i}`] = esc(c.h); kpis.push({ label: `Total ${c.h}`, type: "sum", field: `n${i}`, kind: "number" }); });
  catCols.forEach((c, i) => { fields[`c${i}`] = esc(c.h); });
  if (dateCol) fields.d0 = esc(dateCol.h);
  if (catCols[0]) charts.push({ title: `Records by ${catCols[0].h}`, type: "pie", groupBy: "c0" });
  if (catCols[0] && numCols[0]) charts.push({ title: `${numCols[0].h} by ${catCols[0].h}`, type: "bar", groupBy: "c0", valueField: "n0" });
  else if (catCols[1]) charts.push({ title: `Records by ${catCols[1].h}`, type: "bar", groupBy: "c1" });
  if (dateCol) charts.push({ title: numCols[0] ? `${numCols[0].h} – Monthly` : "Records – Monthly", type: "trend", dateField: "d0", valueField: numCols[0] ? "n0" : undefined });
  return { fields, kpis, charts, alerts: [] };
}

export function analyze(inCfg, headers, rows) {
  const cfg = inCfg.kpis || inCfg.charts ? inCfg : { ...inCfg, ...autoConfig(headers, rows) };
  const H = (key) => resolveField(headers, cfg.fields?.[key]);
  return {
    kpis: (cfg.kpis || []).map((k) => computeKpi(k, rows, H)),
    charts: (cfg.charts || []).map((c) => computeChart(c, rows, H)),
    alerts: (cfg.alerts || []).map((a) => computeAlert(a, rows, H)),
    mapping: Object.fromEntries(Object.keys(cfg.fields || {}).map((k) => [k, H(k)])),
  };
}
