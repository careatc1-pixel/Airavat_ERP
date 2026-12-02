# Airavat Group ERP (Next.js 14 + React + Tailwind)

Intranet ERP whose data lives in your 8 Google Sheets. Dashboard summarises all sheets; each module has its own page.

## Run
```bash
npm install
cp .env.example .env.local     # fill in login + Google access
npm run dev                    # http://localhost:3000
```

## Structure
```
modules/            <- ONE FILE PER MODULE (sheet id, gid, column patterns, KPIs, charts, alerts)
  master-stock.js  receiving.js  opening-stock.js  returns.js
  dump-data.js     invoices.js   tasks.js          pnl.js   index.js (registry)
app/(erp)/<module>/page.js   <- ONE PAGE PER MODULE
app/(erp)/dashboard/         <- front dashboard of all sheets
app/api/sheets/[module]      <- reads + analyses one sheet
app/api/dashboard            <- reads + analyses all sheets
lib/sheets.js  lib/analytics.js  lib/utils.js
components/    Sidebar Topbar KpiCard ChartCard DataTable ModuleView DashboardView
```

## IMPORTANT: map your columns
Open each `modules/*.js` and edit `fields` so the regex patterns match your real column
headings (e.g. `qty: ["closing stock|qty"]`). Unmatched fields show an amber hint in the UI.

## Add a new module
1. Copy any file in `modules/`, change slug / sheetId / gid.
2. Register it in `modules/index.js`.
3. Create `app/(erp)/<slug>/page.js` rendering `<ModuleView slug="<slug>" />`.


## Admin Panel (add modules & links)
Log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` -> sidebar -> **Admin Panel**.
- **Add Module:** name, group, icon, paste Google Sheet link, optional extra links, "Test connection", Save.
- New modules instantly appear in sidebar, dashboard and Google Sheets Hub (KPIs/charts are auto-detected).
- Modules are stored in `data/modules.json` (first run copies the 8 built-in modules in `modules/`). Delete that file to reset.
- Local development uses `data/modules.json`. On Vercel, connect a private Blob store to the project; the app stores module configuration there because serverless files are read-only and not persistent.
