import Table from "cli-table3";
import prompts from "prompts";
import { BUILTIN_PROFILES, deleteProfile, listProfiles, loadProfile, saveProfile } from "../profiles.js";
import { getById } from "../registry/index.js";
import { ALL_CLIENTS, applyToClients, detectClients, getClient } from "../clients/index.js";
import { c, dim, error, info, success, spinner, warn } from "../ui.js";
import type { ClientId, Profile, ServerSpec } from "../types.js";

async function resolveProfile(name: string): Promise<Profile | null> {
  return (await loadProfile(name)) ?? BUILTIN_PROFILES[name] ?? null;
}

async function listAll(): Promise<void> {
  const userProfiles = await listProfiles();
  const builtinNames = new Set(Object.keys(BUILTIN_PROFILES));
  for (const u of userProfiles) builtinNames.delete(u.name);

  const table = new Table({
    head: [c.bold("Name"), c.bold("Source"), c.bold("Servers"), c.bold("Description")],
    style: { head: [], border: ["grey"] },
    wordWrap: true,
    colWidths: [14, 10, 30, 50],
  });
  for (const name of builtinNames) {
    const p = BUILTIN_PROFILES[name];
    table.push([p.name, c.dim("builtin"), p.servers.join(", "), p.description ?? ""]);
  }
  for (const p of userProfiles) {
    table.push([p.name, c.cyan("user"), p.servers.join(", "), p.description ?? ""]);
  }
  console.log(table.toString());
}

async function use(name: string, opts: { client?: string[]; yes?: boolean }): Promise<void> {
  const profile = await resolveProfile(name);
  if (!profile) { error(`Profile not found: ${name}`); process.exit(1); }
  info(`Profile ${c.bold(profile.name)}: ${profile.servers.length} server(s)`);

  const targets = opts.client?.length
    ? opts.client.map((id) => getClient(id as ClientId)).filter(Boolean) as typeof ALL_CLIENTS
    : detectClients();
  if (targets.length === 0) { warn("No clients detected."); return; }

  if (!opts.yes) {
    const { go } = await prompts({
      type: "confirm",
      name: "go",
      message: `Apply to ${targets.map((t) => t.name).join(", ")}?`,
      initial: true,
    });
    if (!go) { info("Aborted."); return; }
  }

  for (const sid of profile.servers) {
    const entry = await getById(sid);
    if (!entry) { warn(`Skipping unknown server: ${sid}`); continue; }
    const spec: ServerSpec = { ...entry.spec };
    const spin = spinner(`Installing ${entry.name}…`);
    const results = await applyToClients(targets, sid, spec);
    spin.stop();
    for (const r of results) {
      if (r.ok) success(`${entry.id} → ${r.client}`);
      else error(`${entry.id} → ${r.client}: ${r.error}`);
    }
  }
}

async function save(name: string, opts: { client?: string }): Promise<void> {
  const src = opts.client ? getClient(opts.client as ClientId) : detectClients()[0];
  if (!src) { error("No client to snapshot."); return; }
  const servers = await src.read();
  const profile: Profile = {
    name,
    description: `Snapshot of ${src.name} on ${new Date().toISOString().slice(0, 10)}`,
    servers: Object.keys(servers),
    createdAt: new Date().toISOString(),
  };
  await saveProfile(profile);
  success(`Saved profile ${c.bold(name)} (${profile.servers.length} servers)`);
}

async function rm(name: string): Promise<void> {
  const ok = await deleteProfile(name);
  if (ok) success(`Deleted profile ${name}`);
  else error(`Profile not found: ${name}`);
}

async function show(name: string): Promise<void> {
  const p = await resolveProfile(name);
  if (!p) { error(`Profile not found: ${name}`); return; }
  console.log(c.bold(p.name));
  if (p.description) dim(p.description);
  console.log();
  for (const s of p.servers) console.log(`  • ${s}`);
}

export async function profileCmd(action: string, name?: string, opts: { client?: string[] | string; yes?: boolean } = {}): Promise<void> {
  switch (action) {
    case "list": case "ls": return listAll();
    case "use": case "apply":
      if (!name) { error("Profile name required"); return; }
      return use(name, { client: Array.isArray(opts.client) ? opts.client : opts.client ? [opts.client] : undefined, yes: opts.yes });
    case "save":
      if (!name) { error("Profile name required"); return; }
      return save(name, { client: Array.isArray(opts.client) ? opts.client[0] : opts.client });
    case "show":
      if (!name) { error("Profile name required"); return; }
      return show(name);
    case "delete": case "rm":
      if (!name) { error("Profile name required"); return; }
      return rm(name);
    default:
      error(`Unknown action: ${action}`);
  }
}
