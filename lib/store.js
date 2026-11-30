import fs from "fs/promises";
import path from "path";
import { SEED } from "@/modules";

// All modules live in data/modules.json (created from the 8 built-in modules on first run).
// Delete that file to reset to the built-in modules.
const FILE = path.join(process.cwd(), "data", "modules.json");

export async function saveModules(list) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2), "utf8");
}
export async function getModules() {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); }
  catch { await saveModules(SEED); return JSON.parse(JSON.stringify(SEED)); }
}
export async function getModule(slug) { return (await getModules()).find((m) => m.slug === slug); }
