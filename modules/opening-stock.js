// MODULE 4 — Opening Stock Sheet (old)
const openingStock = {
  slug: "opening-stock",
  name: "Opening Stock (Old)",
  subtitle: "Archived opening balances",
  icon: "Archive",
  group: "Inventory",
  sheetId: "134YOs72MA4YHIu8FaxrqteF3S_ygLabxr4jU5CamNLU",
  gid: "426900119",
  fields: {
    item: ["item|product|sku|name"],
    category: ["category|group|type|brand"],
    qty: ["opening|qty|quantity|stock"],
    value: ["value|amount|total"],
  },
  kpis: [
    { label: "Opening Lines", type: "count", kind: "int" },
    { label: "Opening Quantity", type: "sum", field: "qty", kind: "number" },
    { label: "Opening Value", type: "sum", field: "value", kind: "currency" },
    { label: "Categories", type: "distinct", field: "category", kind: "int" },
  ],
  charts: [
    { title: "Opening Qty by Category", type: "bar", groupBy: "category", valueField: "qty" },
    { title: "Opening Value Share", type: "pie", groupBy: "category", valueField: "value" },
  ],
  alerts: [{ label: "Lines with zero opening qty", test: "lt", field: "qty", value: 1, severity: "warn" }],
};
export default openingStock;
