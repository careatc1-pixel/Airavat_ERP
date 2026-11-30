// MODULE 1 — Airavat Master Stock System (Owner)
// Edit the regex patterns in `fields` so they match YOUR sheet's column headings.
const masterStock = {
  slug: "master-stock",
  name: "Master Stock System",
  subtitle: "Owner view · consolidated stock",
  icon: "Boxes",
  group: "Inventory",
  sheetId: "1AK_3mxrThIkZDqXadVDjbCl3oCODh5Z2YISgI3IqczU",
  gid: "1169837988",
  // Optional more links for this module (buttons appear on module page + Sheets Hub):
  // extraLinks: [{ label: "Warehouse A", url: "https://docs.google.com/spreadsheets/d/.../edit" }],
  fields: {
    item: ["item|product|sku|name|description"],
    category: ["category|group|type|brand"],
    qty: ["closing|available|stock|qty|quantity"],
    value: ["stock value|amount|value|total"],
    location: ["warehouse|location|godown|store"],
  },
  kpis: [
    { label: "Stock Lines", type: "count", kind: "int" },
    { label: "Total Quantity", type: "sum", field: "qty", kind: "number" },
    { label: "Stock Value", type: "sum", field: "value", kind: "currency" },
    { label: "Categories", type: "distinct", field: "category", kind: "int" },
  ],
  charts: [
    { title: "Stock Quantity by Category", type: "bar", groupBy: "category", valueField: "qty" },
    { title: "Stock Value by Location", type: "pie", groupBy: "location", valueField: "value" },
  ],
  alerts: [
    { label: "Items with zero / negative stock", test: "lt", field: "qty", value: 1, severity: "danger" },
    { label: "Low stock (below 10)", test: "lt", field: "qty", value: 10, severity: "warn" },
  ],
};
export default masterStock;
