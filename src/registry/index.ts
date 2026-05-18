import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { fuzzy } from "fast-fuzzy";
import type { RegistryEntry, ServerCategory } from "../types.js";
import { REGISTRY_CACHE, REGISTRY_TTL_MS, ensureHome } from "../config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface RegistryFile {
  version: number;
  updatedAt: string;
  servers: RegistryEntry[];
}

let cached: RegistryEntry[] | null = null;

export async function loadRegistry(force = false): Promise<RegistryEntry[]> {
  if (cached && !force) return cached;
  ensureHome();

  if (!force && existsSync(REGISTRY_CACHE)) {
    try {
      const stat = await readFile(REGISTRY_CACHE, "utf8");
      const data = JSON.parse(stat) as RegistryFile;
      const age = Date.now() - new Date(data.updatedAt).getTime();
      if (age < REGISTRY_TTL_MS) {
        cached = data.servers;
        return cached;
      }
    } catch {
    }
  }

  const bundledPath = join(__dirname, "..", "..", "data", "registry.bundled.json");
  const altPath = join(__dirname, "..", "data", "registry.bundled.json");
  const path = existsSync(bundledPath) ? bundledPath : altPath;
  const raw = await readFile(path, "utf8");
  const data = JSON.parse(raw) as RegistryFile;
  cached = data.servers;
  await writeFile(REGISTRY_CACHE, raw);
  return cached;
}

export async function search(
  query: string,
  opts: { category?: ServerCategory; limit?: number } = {},
): Promise<RegistryEntry[]> {
  const all = await loadRegistry();
  let pool = all;
  if (opts.category) pool = pool.filter((s) => s.category === opts.category);
  if (!query) {
    return pool
      .slice()
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, opts.limit ?? 50);
  }
  const ranked = pool
    .map((s) => ({
      entry: s,
      score: Math.max(
        fuzzy(query, s.id),
        fuzzy(query, s.name),
        fuzzy(query, s.description) * 0.6,
        ...s.tags.map((t) => fuzzy(query, t) * 0.8),
      ),
    }))
    .filter((r) => r.score > 0.4)
    .sort((a, b) => b.score - a.score)
    .slice(0, opts.limit ?? 20)
    .map((r) => r.entry);
  return ranked;
}

export async function getById(id: string): Promise<RegistryEntry | null> {
  const all = await loadRegistry();
  return all.find((s) => s.id === id) ?? null;
}

export async function categories(): Promise<Record<string, number>> {
  const all = await loadRegistry();
  const counts: Record<string, number> = {};
  for (const s of all) counts[s.category] = (counts[s.category] ?? 0) + 1;
  return counts;
}
