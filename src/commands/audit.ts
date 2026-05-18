import Table from "cli-table3";
import { auditServer } from "../audit.js";
import { getById, loadRegistry } from "../registry/index.js";
import { ALL_CLIENTS, getClient } from "../clients/index.js";
import { c, dim, error, severityColor, warn } from "../ui.js";
import type { ClientId } from "../types.js";

interface AuditOpts {
  client?: string;
  all?: boolean;
  json?: boolean;
}

export async function auditCmd(target: string | undefined, opts: AuditOpts): Promise<void> {
  if (target) {
    const entry = await getById(target);
    if (!entry) { error(`Server not found: ${target}`); return; }
    const report = auditServer(entry);
    if (opts.json) { console.log(JSON.stringify(report, null, 2)); return; }
    printReport(entry.name, report);
    return;
  }

  const cl = opts.client ? getClient(opts.client as ClientId) : null;
  const clients = cl ? [cl] : opts.all ? ALL_CLIENTS.filter((c) => c.detect()) : ALL_CLIENTS.filter((c) => c.detect());
  if (clients.length === 0) { warn("No clients to audit."); return; }

  const reports: { client: string; server: string; score: number; sev: string }[] = [];
  for (const cl of clients) {
    let servers: Record<string, unknown> = {};
    try { servers = await cl.read(); } catch { continue; }
    for (const name of Object.keys(servers)) {
      const entry = await getById(name);
      if (!entry) {
        reports.push({ client: cl.id, server: name, score: 0, sev: "unknown" });
        continue;
      }
      const r = auditServer(entry);
      const sev = r.findings.find((f) => f.severity === "critical") ? "critical"
        : r.findings.find((f) => f.severity === "high") ? "high"
        : r.findings.find((f) => f.severity === "warn") ? "warn" : "ok";
      reports.push({ client: cl.id, server: name, score: r.score, sev });
    }
  }

  if (opts.json) { console.log(JSON.stringify(reports, null, 2)); return; }

  const table = new Table({
    head: [c.bold("Client"), c.bold("Server"), c.bold("Score"), c.bold("Severity")],
    style: { head: [], border: ["grey"] },
  });
  for (const r of reports) {
    const score = r.score >= 80 ? c.green(String(r.score)) : r.score >= 60 ? c.yellow(String(r.score)) : c.red(String(r.score));
    table.push([r.client, r.server, score, severityColor(r.sev)(r.sev)]);
  }
  console.log(table.toString());
  dim("Run `mcpx info <id>` for full audit details.");
}

function printReport(name: string, report: ReturnType<typeof auditServer>): void {
  console.log(`\n${c.bold(name)}  score: ${report.score >= 80 ? c.green(String(report.score)) : report.score >= 60 ? c.yellow(String(report.score)) : c.red(String(report.score))}/100`);
  if (report.findings.length === 0) {
    console.log(c.green("  No findings."));
    return;
  }
  for (const f of report.findings) {
    console.log(`  ${severityColor(f.severity)(`[${f.severity}]`)} ${f.rule}: ${f.message}`);
  }
}
