// MODULE 8 — Airavat Group P&L System (Active)
const pnl = {
  slug: "pnl",
  name: "Group P&L",
  subtitle: "Profit & loss · active",
  icon: "TrendingUp",
  group: "Finance",
  sheetId: "1hG5kMZ7TMPD-Om4jjYy6HzSniLjm8GGEiOeKdAAqiE4",
  gid: "347783208",
  fields: {
    date: ["month|date|period"],
    entity: ["entity|company|unit|division|particulars"],
    revenue: ["revenue|sales|income"],
    expense: ["expense|cost|purchase"],
    profit: ["net profit|profit|p&l|pnl|margin"],
  },
  kpis: [
    { label: "Total Revenue", type: "sum", field: "revenue", kind: "currency" },
    { label: "Total Expenses", type: "sum", field: "expense", kind: "currency" },
    { label: "Net Profit", type: "diff", field: "revenue", field2: "expense", kind: "currency" },
    { label: "Entries", type: "count", kind: "int" },
  ],
  charts: [
    { title: "Revenue – Monthly Trend", type: "trend", dateField: "date", valueField: "revenue" },
    { title: "Profit by Entity", type: "bar", groupBy: "entity", valueField: "profit" },
  ],
  alerts: [{ label: "Loss-making lines", test: "lt", field: "profit", value: 0, severity: "danger" }],
};
export default pnl;
