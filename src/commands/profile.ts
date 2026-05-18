import Table from "cli-table3";
import prompts from "prompts";
import { BUILTIN_PROFILES, deleteProfile, listProfiles, loadProfile, saveProfile } from "../profiles.js";
import { getById } from "../registry/index.js";
import { ALL_CLIENTS, applyToClients, detectClients, getClient } from "../clients/index.js";
import { getSkillById } from "../skills/registry.js";
import { installSkill } from "../skills/installer.js";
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
    head: [c.bold("Name"), c.bold("Src"), c.bold("MCP"), c.bold("Skills"), c.bold("Description")],
    style: { head: [], border: ["grey"] },
    wordWrap: true,
    colWidths: [12, 9, 4, 6, 56],
  });
  for (const name of builtinNames) {
    const p = BUILTIN_PROFILES[name];
    table.push([p.name, c.dim("builtin"), String(p.servers.length), String(p.skills?.length ?? 0), p.description ?? ""]);
  }
  for (const p of userProfiles) {
    table.push([p.name, c.cyan("user"), String(p.servers.length), String(p.skills?.length ?? 0), p.description ?? ""]);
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

  for (const skid of profile.skills ?? []) {
    const skill = await getSkillById(skid);
    if (!skill) { warn(`Skipping unknown skill: ${skid}`); continue; }
    const spin = spinner(`Installing skill ${skill.name}…`);
    try {
      const out = await installSkill(skill, "user");
      spin.stop();
      success(`${skill.id} → ${out.path}`);
    } catch (e) {
      spin.stop();
      error(`${skill.id}: ${(e as Error).message}`);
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
  if (p.servers.length) {
    console.log(c.bold("MCP servers"));
    for (const s of p.servers) console.log(`  • ${s}`);
  }
  if (p.skills?.length) {
    console.log();
    console.log(c.bold("Skills"));
    for (const s of p.skills) console.log(`  • ${s}`);
  }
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
