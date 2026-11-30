// Built-in modules. They are copied to data/modules.json on first run;
// after that, add / edit / delete modules from the Admin Panel.
import masterStock from "./master-stock";
import receiving from "./receiving";
import dumpData from "./dump-data";
import openingStock from "./opening-stock";
import invoices from "./invoices";
import tasks from "./tasks";
import returns from "./returns";
import pnl from "./pnl";

export const SEED = [masterStock, receiving, openingStock, returns, dumpData, invoices, tasks, pnl];
export const sheetUrl = (m) => `https://docs.google.com/spreadsheets/d/${m.sheetId}/edit?gid=${m.gid}#gid=${m.gid}`;
// All links of a module: main sheet + any `extraLinks: [{ label, url }]` added in the module file
export const sheetLinks = (m) => [{ label: "Main Sheet", url: sheetUrl(m) }, ...(m.extraLinks || [])];
// Safe (serialisable) subset sent to the browser
export const publicMeta = (m) => ({ slug: m.slug, name: m.name, subtitle: m.subtitle || "", icon: m.icon, group: m.group || "General", url: sheetUrl(m), links: sheetLinks(m) });
