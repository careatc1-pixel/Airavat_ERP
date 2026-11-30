// MODULE 6 — Airavat Task Delegation
const tasks = {
  slug: "tasks",
  name: "Task Delegation",
  subtitle: "Assignments & follow-ups",
  icon: "ListChecks",
  group: "Operations",
  sheetId: "1rCYK2nrRDjR9plp2gor1dvU6CwJAw-FuFRuN2oa3Siw",
  gid: "0",
  fields: {
    task: ["task|work|activity|description"],
    assignee: ["assigned to|assignee|owner|responsible|doer|name"],
    dueDate: ["due|deadline|target|end date"],
    status: ["status|state|progress"],
    priority: ["priority"],
  },
  kpis: [
    { label: "Total Tasks", type: "count", kind: "int" },
    { label: "Completed", type: "countWhere", field: "status", match: "done|complete|closed", kind: "int" },
    { label: "In Progress", type: "countWhere", field: "status", match: "progress|ongoing|wip|working", kind: "int" },
    { label: "Pending", type: "countWhere", field: "status", match: "pending|not started|open|hold", kind: "int" },
  ],
  charts: [
    { title: "Tasks by Status", type: "pie", groupBy: "status" },
    { title: "Tasks by Assignee", type: "bar", groupBy: "assignee" },
  ],
  alerts: [
    { label: "Overdue tasks", test: "pastDate", field: "dueDate", statusField: "status", doneMatch: "done|complete|closed", severity: "danger" },
    { label: "High-priority tasks", test: "matches", field: "priority", value: "high|urgent|critical", severity: "warn" },
  ],
};
export default tasks;
