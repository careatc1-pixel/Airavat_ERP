// MODULE 7 — Airavat Return Stock Data
const returns = {
  slug: "returns",
  name: "Return Stock",
  subtitle: "Sales / purchase returns",
  icon: "Undo2",
  group: "Inventory",
  sheetId: "1d7WHRRwcLsEawFvaMWoDkryrSui8IoCWvkkMEdKP8EE",
  gid: "132982261",
  fields: {
    date: ["date"],
    item: ["item|product|sku"],
    party: ["party|customer|vendor|returned by"],
    reason: ["reason|remark|cause"],
    qty: ["qty|quantity|units|return"],
    amount: ["amount|value|total"],
    status: ["status|action|restock"],
  },
  kpis: [
    { label: "Return Entries", type: "count", kind: "int" },
    { label: "Units Returned", type: "sum", field: "qty", kind: "number" },
    { label: "Return Value", type: "sum", field: "amount", kind: "currency" },
    { label: "Parties", type: "distinct", field: "party", kind: "int" },
  ],
  charts: [
    { title: "Returns by Reason", type: "pie", groupBy: "reason", valueField: "qty" },
    { title: "Returned Units – Monthly", type: "trend", dateField: "date", valueField: "qty" },
  ],
  alerts: [{ label: "Returns awaiting action", test: "matches", field: "status", value: "pending|hold|inspect|open", severity: "warn" }],
};
export default returns;
