import prompts from "prompts";
import { getById } from "../registry/index.js";
import { auditServer } from "../audit.js";
import { ALL_CLIENTS, applyToClients, detectClients, getClient } from "../clients/index.js";
import { c, error, info, success, warn, spinner, severityColor } from "../ui.js";
import type { ClientId, ServerSpec } from "../types.js";

interface InstallOpts {
  client?: string[];
  all?: boolean;
  yes?: boolean;
  env?: string[];
}

function parseEnvList(list: string[] = []): Record<string, string> {
  const out: Record<string, string> = {};
  for (const item of list) {
    const idx = item.indexOf("=");
    if (idx === -1) continue;
    out[item.slice(0, idx)] = item.slice(idx + 1);
  }
  return out;
}

export async function installCmd(id: string, opts: InstallOpts): Promise<void> {
  const entry = await getById(id);
  if (!entry) {
    error(`Server not found: ${id}`);
    process.exit(1);
  }

  const audit = auditServer(entry);
  if (audit.findings.some((f) => f.severity === "critical") && !opts.yes) {
    warn(`Audit found CRITICAL issues:`);
    for (const f of audit.findings.filter((x) => x.severity === "critical")) {
      console.log(`  ${severityColor(f.severity)(`[${f.severity}]`)} ${f.message}`);
    }
    const { proceed } = await prompts({
      type: "confirm",
      name: "proceed",
      message: "Install anyway?",
      initial: false,
    });
    if (!proceed) {
      info("Aborted.");
      return;
    }
  }

  let targets = opts.all
    ? ALL_CLIENTS
    : opts.client?.length
      ? opts.client.map((id) => getClient(id as ClientId)).filter(Boolean) as typeof ALL_CLIENTS
      : detectClients();

  if (targets.length === 0) {
    warn("No clients detected. Use --client <id> or --all to force.");
    return;
  }

  if (!opts.yes && !opts.client && !opts.all) {
    const { picked } = await prompts({
      type: "multiselect",
      name: "picked",
      message: "Install into which clients?",
      choices: targets.map((c) => ({ title: c.name, value: c.id, selected: true })),
    });
    if (!picked || picked.length === 0) {
      info("Aborted.");
      return;
    }
    targets = targets.filter((t) => picked.includes(t.id));
  }

  const env = parseEnvList(opts.env);
  for (const req of entry.requires?.env ?? []) {
    if (env[req]) continue;
    if (process.env[req]) {
      env[req] = process.env[req] as string;
      continue;
    }
    if (opts.yes) {
      warn(`Missing required env var ${req}, leaving empty.`);
      env[req] = "";
    } else {
      const { val } = await prompts({
        type: "password",
        name: "val",
        message: `${c.bold(req)} (required):`,
      });
      env[req] = val ?? "";
    }
  }

  const spec: ServerSpec = { ...entry.spec };
  if (Object.keys(env).length || spec.env) {
    spec.env = { ...(spec.env ?? {}), ...env };
  }

  const spin = spinner(`Installing ${entry.name} into ${targets.length} client(s)…`);
  const results = await applyToClients(targets, entry.id, spec);
  spin.stop();

  for (const r of results) {
    if (r.ok) success(`${r.client}`);
    else error(`${r.client}: ${r.error}`);
  }
}
