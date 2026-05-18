import { getById } from "../registry/index.js";
import { auditServer } from "../audit.js";
import { c, error, permissionColor, severityColor } from "../ui.js";

export async function infoCmd(id: string, opts: { json?: boolean }): Promise<void> {
  const entry = await getById(id);
  if (!entry) {
    error(`Server not found: ${id}`);
    process.exit(1);
  }
  if (opts.json) {
    console.log(JSON.stringify(entry, null, 2));
    return;
  }

  const audit = auditServer(entry);
  console.log();
  console.log(`${c.bold().cyan(entry.name)} ${c.dim(`(${entry.id})`)}`);
  console.log(c.dim("─".repeat(50)));
  console.log(entry.description);
  console.log();
  console.log(`${c.dim("Author     ")} ${entry.author}`);
  console.log(`${c.dim("Category   ")} ${entry.category}`);
  console.log(`${c.dim("License    ")} ${entry.license ?? "-"}`);
  console.log(`${c.dim("Repo       ")} ${entry.repository ?? "-"}`);
  console.log(`${c.dim("Tags       ")} ${entry.tags.join(", ")}`);
  if (entry.requires?.env?.length) {
    console.log(`${c.dim("Env vars   ")} ${entry.requires.env.join(", ")}`);
  }
  console.log();
  console.log(c.bold("Permissions"));
  if (entry.permissions.length === 0) {
    console.log(c.dim("  (none)"));
  } else {
    for (const p of entry.permissions) console.log(`  ${permissionColor(p)}`);
  }
  console.log();
  console.log(c.bold(`Security score: ${audit.score >= 80 ? c.green(String(audit.score)) : audit.score >= 60 ? c.yellow(String(audit.score)) : c.red(String(audit.score))}/100`));
  if (audit.findings.length > 0) {
    for (const f of audit.findings) {
      const sev = severityColor(f.severity)(`[${f.severity.toUpperCase()}]`);
      console.log(`  ${sev} ${f.message}`);
    }
  }
  console.log();
  console.log(c.bold("Install"));
  console.log(`  ${c.green("mcpx install")} ${entry.id}`);
}
