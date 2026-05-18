import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { fuzzy } from "fast-fuzzy";
import type { SkillCategory, SkillEntry } from "../types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface SkillFile {
  version: number;
  updatedAt: string;
  skills: SkillEntry[];
}

let cached: SkillEntry[] | null = null;

export async function loadSkills(): Promise<SkillEntry[]> {
  if (cached) return cached;
  const candidates = [
    join(__dirname, "..", "..", "data", "skills.bundled.json"),
    join(__dirname, "..", "data", "skills.bundled.json"),
    join(__dirname, "..", "..", "..", "data", "skills.bundled.json"),
  ];
  const path = candidates.find((p) => existsSync(p));
  if (!path) throw new Error("skill registry not found");
  const raw = await readFile(path, "utf8");
  cached = (JSON.parse(raw) as SkillFile).skills;
  return cached;
}

export async function searchSkills(
  query: string,
  opts: { category?: SkillCategory; limit?: number } = {},
): Promise<SkillEntry[]> {
  const all = await loadSkills();
  let pool = all;
  if (opts.category) pool = pool.filter((s) => s.category === opts.category);
  if (!query) {
    return pool
      .slice()
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, opts.limit ?? 50);
  }
  return pool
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
}

export async function getSkillById(id: string): Promise<SkillEntry | null> {
  const all = await loadSkills();
  return all.find((s) => s.id === id) ?? null;
}
