// ---------- Generic helpers used by every module ----------

export function toNumber(v) {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  let s = String(v).trim();
  if (!s) return null;
  const neg = /^\(.*\)$/.test(s) || s.startsWith("-");
  s = s.replace(/[^0-9.]/g, "");
  if (!s || s === ".") return null;
  const n = parseFloat(s);
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}

// Understands dd/mm/yyyy (India), yyyy-mm-dd, "12 Nov 2025", dd-mm-yy
export function toDate(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v) ? null : v;
  const s = String(v).trim();
  let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (m) {
    let [, d, mo, y] = m.map(Number);
    if (y < 100) y += 2000;
    if (mo > 12 && d <= 12) [d, mo] = [mo, d];
    const dt = new Date(y, mo - 1, d);
    return isNaN(dt) ? null : dt;
  }
  m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const dt = new Date(s);
  return isNaN(dt) || !/[a-z]/i.test(s) ? null : dt;
}

export const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export function fmtNumber(n, kind = "number") {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  if (kind === "currency") {
    const abs = Math.abs(n);
    if (abs >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
    if (abs >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
    return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n)}`;
  }
  if (kind === "percent") return `${n.toFixed(1)}%`;
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: kind === "int" ? 0 : 2 }).format(n);
}
