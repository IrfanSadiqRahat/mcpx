import { execFileSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { HOME } from "../config.js";
import type { InstalledSkill, SkillEntry } from "../types.js";

export type SkillScope = "user" | "project";

export function skillsDir(scope: SkillScope): string {
  if (scope === "project") return join(process.cwd(), ".claude", "skills");
  return join(HOME, ".claude", "skills");
}

function skillPath(scope: SkillScope, id: string): string {
  return join(skillsDir(scope), id);
}

async function runGit(args: string[], cwd?: string): Promise<void> {
  execFileSync("git", args, { cwd, stdio: "ignore" });
}

async function copyDir(src: string, dest: string): Promise<void> {
  await mkdir(dest, { recursive: true });
  const entries = await readdir(src, { withFileTypes: true });
  for (const e of entries) {
    if (e.name === ".git") continue;
    const s = join(src, e.name);
    const d = join(dest, e.name);
    if (e.isDirectory()) await copyDir(s, d);
    else {
      const buf = await readFile(s);
      await writeFile(d, buf);
    }
  }
}

export async function installSkill(entry: SkillEntry, scope: SkillScope): Promise<InstalledSkill> {
  const dest = skillPath(scope, entry.id);
  await mkdir(skillsDir(scope), { recursive: true });

  if (entry.source.type === "git" && entry.source.url) {
    const tmpDir = join(skillsDir(scope), `.tmp-${entry.id}-${Date.now()}`);
    try {
      const args = ["clone", "--depth", "1"];
      if (entry.source.ref) args.push("--branch", entry.source.ref);
      args.push(entry.source.url, tmpDir);
      await runGit(args);
      if (existsSync(dest)) await rm(dest, { recursive: true, force: true });
      const finalSrc = entry.source.subdir ? join(tmpDir, entry.source.subdir) : tmpDir;
      if (!existsSync(finalSrc)) {
        throw new Error(`subdir not found in repo: ${entry.source.subdir}`);
      }
      await copyDir(finalSrc, dest);
      await ensureSkillMd(dest, entry);
    } finally {
      if (existsSync(tmpDir)) await rm(tmpDir, { recursive: true, force: true });
    }
  } else if (entry.source.type === "npm" && entry.source.package) {
    if (existsSync(dest)) await rm(dest, { recursive: true, force: true });
    await mkdir(dest, { recursive: true });
    await writeFile(
      join(dest, "SKILL.md"),
      buildStub(entry, `Install via npm: \`npx -y ${entry.source.package}\``),
    );
  } else if (entry.source.type === "inline") {
    if (existsSync(dest)) await rm(dest, { recursive: true, force: true });
    await mkdir(dest, { recursive: true });
    await writeFile(join(dest, "SKILL.md"), buildStub(entry, ""));
  } else {
    throw new Error(`unsupported skill source: ${entry.source.type}`);
  }

  return { id: entry.id, path: dest, scope };
}

async function ensureSkillMd(dir: string, entry: SkillEntry): Promise<void> {
  const candidates = ["SKILL.md", "skill.md", "README.md"];
  for (const c of candidates) {
    if (existsSync(join(dir, c))) {
      if (c !== "SKILL.md") {
        const buf = await readFile(join(dir, c));
        await writeFile(join(dir, "SKILL.md"), buf);
      }
      return;
    }
  }
  await writeFile(join(dir, "SKILL.md"), buildStub(entry, ""));
}

function buildStub(entry: SkillEntry, extra: string): string {
  const lines = [
    "---",
    `name: ${entry.id}`,
    `description: ${entry.description}`,
    "---",
    "",
    `# ${entry.name}`,
    "",
    entry.description,
    "",
  ];
  if (entry.repository) lines.push(`Source: ${entry.repository}`, "");
  if (extra) lines.push(extra, "");
  return lines.join("\n");
}

export async function removeSkill(id: string, scope: SkillScope): Promise<boolean> {
  const dest = skillPath(scope, id);
  if (!existsSync(dest)) return false;
  await rm(dest, { recursive: true, force: true });
  return true;
}

export async function listInstalledSkills(scope: SkillScope): Promise<InstalledSkill[]> {
  const dir = skillsDir(scope);
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const out: InstalledSkill[] = [];
  for (const e of entries) {
    if (!e.isDirectory() || e.name.startsWith(".")) continue;
    const p = join(dir, e.name);
    try { await stat(p); } catch { continue; }
    out.push({ id: e.name, path: p, scope });
  }
  return out;
}
