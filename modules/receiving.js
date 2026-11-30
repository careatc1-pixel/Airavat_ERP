// MODULE 2 — Receiving (Nov..)  — goods inward register
const receiving = {
  slug: "receiving",
  name: "Receiving",
  subtitle: "Goods inward register",
  icon: "PackageCheck",
  group: "Inventory",
  sheetId: "1rW8sCDHmUbnYwWaSR1aSNcTaiF5xpAOOp9dX9gpRAaI",
  gid: "615984888",
  fields: {
    date: ["date|received on|grn date"],
    supplier: ["supplier|vendor|party|received from"],
    item: ["item|product|sku|description"],
    qty: ["received|qty|quantity|pcs|units"],
    amount: ["amount|value|total"],
    status: ["status|remark|check"],
  },
  kpis: [
    { label: "Receiving Entries", type: "count", kind: "int" },
    { label: "Units Received", type: "sum", field: "qty", kind: "number" },
    { label: "Received Value", type: "sum", field: "amount", kind: "currency" },
    { label: "Suppliers", type: "distinct", field: "supplier", kind: "int" },
  ],
  charts: [
    { title: "Units Received – Monthly Trend", type: "trend", dateField: "date", valueField: "qty" },
    { title: "Top Suppliers by Units", type: "bar", groupBy: "supplier", valueField: "qty" },
  ],
  alerts: [{ label: "Entries pending / on hold", test: "matches", field: "status", value: "pending|hold|short|damage", severity: "warn" }],
};
export default receiving;
