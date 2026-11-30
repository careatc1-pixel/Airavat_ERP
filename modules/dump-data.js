// MODULE 3 — Airavat Dump Data (raw transactional dump)
const dumpData = {
  slug: "dump-data",
  name: "Dump Data",
  subtitle: "Raw transaction dump",
  icon: "Database",
  group: "Data",
  sheetId: "1uS6ViBF40-x8bG-k9Guy6uWArurbujY4mO-QEz3A5fw",
  gid: "1406187448",
  fields: {
    date: ["date"],
    category: ["category|type|channel|brand|group"],
    item: ["item|product|sku"],
    qty: ["qty|quantity|units"],
    amount: ["amount|value|total|sales"],
  },
  kpis: [
    { label: "Total Records", type: "count", kind: "int" },
    { label: "Total Quantity", type: "sum", field: "qty", kind: "number" },
    { label: "Total Amount", type: "sum", field: "amount", kind: "currency" },
    { label: "Avg per Record", type: "avg", field: "amount", kind: "currency" },
  ],
  charts: [
    { title: "Amount – Monthly Trend", type: "trend", dateField: "date", valueField: "amount" },
    { title: "Records by Category", type: "pie", groupBy: "category" },
  ],
  alerts: [],
};
export default dumpData;
