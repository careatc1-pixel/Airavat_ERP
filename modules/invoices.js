// MODULE 5 — Invoice details of FNV & DEB
const invoices = {
  slug: "invoices",
  name: "Invoices – FNV & DEB",
  subtitle: "Invoice register",
  icon: "ReceiptText",
  group: "Finance",
  sheetId: "1yLPIhjiIlCG-lmF0OoTcVYOQa-px-QuZ910NKlCZjrc",
  gid: "1589005385",
  fields: {
    date: ["invoice date|date"],
    invoiceNo: ["invoice no|invoice number|inv"],
    party: ["party|customer|client|vendor|bill to"],
    entity: ["entity|company|firm|fnv|deb"],
    amount: ["grand total|invoice amount|total|amount"],
    tax: ["gst|tax"],
    status: ["status|payment|paid"],
  },
  kpis: [
    { label: "Invoices", type: "count", kind: "int" },
    { label: "Invoice Value", type: "sum", field: "amount", kind: "currency" },
    { label: "Tax / GST", type: "sum", field: "tax", kind: "currency" },
    { label: "Parties", type: "distinct", field: "party", kind: "int" },
  ],
  charts: [
    { title: "Invoice Value – Monthly", type: "trend", dateField: "date", valueField: "amount" },
    { title: "Value by Entity (FNV / DEB)", type: "pie", groupBy: "entity", valueField: "amount" },
  ],
  alerts: [{ label: "Unpaid / pending invoices", test: "matches", field: "status", value: "unpaid|pending|due|overdue", severity: "danger" }],
};
export default invoices;
