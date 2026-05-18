import { existsSync } from "node:fs";
import { join } from "node:path";
import { HOME } from "../config.js";
import type { ServerSpec } from "../types.js";
import { readJson, writeJson, type ClientAdapter } from "./base.js";

interface ZedSettings {
  context_servers?: Record<string, { command?: string; args?: string[]; env?: Record<string, string> }>;
  [k: string]: unknown;
}

function path(): string {
  return join(HOME, ".config", "zed", "settings.json");
}

export const zed: ClientAdapter = {
  id: "zed",
  name: "Zed",
  configPath: path,
  detect: () => existsSync(path()),
  async read() {
    const cfg = (await readJson<ZedSettings>(path())) ?? {};
    const out: Record<string, ServerSpec> = {};
    for (const [name, spec] of Object.entries(cfg.context_servers ?? {})) {
      out[name] = { command: spec.command, args: spec.args, env: spec.env };
    }
    return out;
  },
  async write(servers) {
    const cfg = (await readJson<ZedSettings>(path())) ?? {};
    cfg.context_servers = {};
    for (const [name, spec] of Object.entries(servers)) {
      cfg.context_servers[name] = { command: spec.command, args: spec.args, env: spec.env };
    }
    await writeJson(path(), cfg);
  },
};
