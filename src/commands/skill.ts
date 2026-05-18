import Table from "cli-table3";
import prompts from "prompts";
import { getSkillById, searchSkills } from "../skills/registry.js";
import { installSkill, listInstalledSkills, removeSkill, skillsDir, type SkillScope } from "../skills/installer.js";
import { c, dim, error, info, spinner, success, warn, permissionColor } from "../ui.js";
import type { SkillCategory } from "../types.js";

interface SearchOpts { category?: SkillCategory; limit?: number; json?: boolean }
interface InstallOpts { scope?: SkillScope; yes?: boolean; project?: boolean }
interface ListOpts { scope?: SkillScope; json?: boolean }

function scopeFrom(opts: { scope?: SkillScope; project?: boolean }): SkillScope {
  if (opts.scope === "project" || opts.project) return "project";
  return opts.scope === "user" ? "user" : "user";
}

async function searchSubcmd(query: string | undefined, opts: SearchOpts): Promise<void> {
  const results = await searchSkills(query ?? "", { category: opts.category, limit: opts.limit });
  if (opts.json) { console.log(JSON.stringify(results, null, 2)); return; }
  if (results.length === 0) { console.log(c.yellow("No skills matched.")); return; }
  const table = new Table({
    head: [c.bold("ID"), c.bold("Name"), c.bold("Category"), c.bold("★"), c.bold("Description")],
    colWidths: [26, 24, 14, 5, 50],
    wordWrap: true,
    style: { head: [], border: ["grey"] },
  });
  for (const r of results) {
    const star = r.official ? c.cyan("◆") : r.verified ? c.green("✓") : " ";
    table.push([`${star} ${r.id}`, r.name, c.dim(r.category), String(r.popularity ?? "-"), r.description]);
  }
  console.log(table.toString());
  dim(`\n${results.length} skill(s). ◆ official  ✓ verified`);
}

async function infoSubcmd(id: string, opts: { json?: boolean }): Promise<void> {
  const entry = await getSkillById(id);
  if (!entry) { error(`Skill not found: ${id}`); process.exit(1); }
  if (opts.json) { console.log(JSON.stringify(entry, null, 2)); return; }
  console.log();
  console.log(`${c.bold().cyan(entry.name)} ${c.dim(`(${entry.id})`)}`);
  console.log(c.dim("─".repeat(50)));
  console.log(entry.description);
  console.log();
  console.log(`${c.dim("Author     ")} ${entry.author}`);
  console.log(`${c.dim("Category   ")} ${entry.category}`);
  console.log(`${c.dim("License    ")} ${entry.license ?? "-"}`);
  console.log(`${c.dim("Repo       ")} ${entry.repository ?? "-"}`);
  console.log(`${c.dim("Source     ")} ${entry.source.type}${entry.source.url ? ` ${entry.source.url}` : entry.source.package ? ` ${entry.source.package}` : ""}`);
  console.log(`${c.dim("Tags       ")} ${entry.tags.join(", ")}`);
  if (entry.requires?.env?.length) console.log(`${c.dim("Env vars   ")} ${entry.requires.env.join(", ")}`);
  if (entry.requires?.mcp?.length) console.log(`${c.dim("Needs MCP  ")} ${entry.requires.mcp.join(", ")}`);
  if (entry.permissions?.length) {
    console.log();
    console.log(c.bold("Permissions"));
    for (const p of entry.permissions) console.log(`  ${permissionColor(p)}`);
  }
  console.log();
  console.log(c.bold("Install"));
  console.log(`  ${c.green("mcpx skill install")} ${entry.id}            ${c.dim("# user scope")}`);
  console.log(`  ${c.green("mcpx skill install")} ${entry.id} --project  ${c.dim("# project scope")}`);
}

async function installSubcmd(id: string, opts: InstallOpts): Promise<void> {
  const entry = await getSkillById(id);
  if (!entry) { error(`Skill not found: ${id}`); process.exit(1); }
  const scope = scopeFrom(opts);

  if (!opts.yes) {
    const dest = `${scope}/${id}`;
    const { go } = await prompts({
      type: "confirm",
      name: "go",
      message: `Install ${c.bold(entry.name)} into ${c.cyan(dest)}?`,
      initial: true,
    });
    if (!go) { info("Aborted."); return; }
  }

  const spin = spinner(`Installing skill ${entry.name}…`);
  try {
    const installed = await installSkill(entry, scope);
    spin.stop();
    success(`${entry.id} → ${installed.path}`);
  } catch (e) {
    spin.stop();
    error(`install failed: ${(e as Error).message}`);
    process.exit(1);
  }
}

async function listSubcmd(opts: ListOpts): Promise<void> {
  const scope = opts.scope ?? "user";
  const installed = await listInstalledSkills(scope);
  if (opts.json) { console.log(JSON.stringify(installed, null, 2)); return; }
  console.log(`\n${c.bold().cyan("Installed skills")} ${c.dim(`(${scope}: ${skillsDir(scope)})`)}\n`);
  if (installed.length === 0) { dim("  (none)"); return; }
  for (const s of installed) console.log(`  • ${s.id}  ${c.dim(s.path)}`);
}

async function removeSubcmd(id: string, opts: { scope?: SkillScope; project?: boolean; yes?: boolean }): Promise<void> {
  const scope = scopeFrom(opts);
  if (!opts.yes) {
    const { go } = await prompts({ type: "confirm", name: "go", message: `Remove skill ${id} from ${scope} scope?`, initial: true });
    if (!go) { info("Aborted."); return; }
  }
  const ok = await removeSkill(id, scope);
  if (ok) success(`removed ${id}`);
  else error(`not installed: ${id}`);
}

export async function skillCmd(action: string, id?: string, opts: Record<string, unknown> = {}): Promise<void> {
  switch (action) {
    case "search": case "s":
      return searchSubcmd(id, opts as SearchOpts);
    case "info":
      if (!id) { error("Skill id required"); return; }
      return infoSubcmd(id, opts as { json?: boolean });
    case "install": case "i": case "add":
      if (!id) { error("Skill id required"); return; }
      return installSubcmd(id, opts as InstallOpts);
    case "list": case "ls":
      return listSubcmd(opts as ListOpts);
    case "remove": case "rm": case "uninstall":
      if (!id) { error("Skill id required"); return; }
      return removeSubcmd(id, opts as { scope?: SkillScope; project?: boolean; yes?: boolean });
    default:
      error(`Unknown skill action: ${action}`);
      warn("Try: search | info | install | list | remove");
  }
}
