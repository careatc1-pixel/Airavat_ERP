import fs from "fs/promises";
import path from "path";
import { get, put } from "@vercel/blob";
import { SEED } from "@/modules";

const FILE = path.join(process.cwd(), "data", "modules.json");
const BLOB_PATH = "erp/module-config.json";
const usesBlob = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export async function saveModules(list) {
  const contents = JSON.stringify(list, null, 2);
  if (usesBlob()) {
    await put(BLOB_PATH, contents, {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
    });
    return;
  }

  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, contents, "utf8");
}

async function readFileModules() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

export async function getModules() {
  if (usesBlob()) {
    const stored = await get(BLOB_PATH, { access: "private", useCache: false });
    if (stored) {
      if (stored.statusCode !== 200) throw new Error("Unexpected module configuration response");
      return JSON.parse(await new Response(stored.stream).text());
    }
  }

  const modules = await readFileModules();
  if (modules) return modules;

  const seed = JSON.parse(JSON.stringify(SEED));
  if (!usesBlob()) await saveModules(seed);
  return seed;
}
export async function getModule(slug) { return (await getModules()).find((m) => m.slug === slug); }
