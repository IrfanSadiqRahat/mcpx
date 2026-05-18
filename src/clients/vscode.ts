import { existsSync } from "node:fs";
import { join } from "node:path";
import { HOME, PLATFORM } from "../config.js";
import type { ServerSpec } from "../types.js";
import { readJson, writeJson, type ClientAdapter } from "./base.js";

interface VSCodeSettings {
  "mcp.servers"?: Record<string, ServerSpec>;
  [k: string]: unknown;
}

function path(): string {
  const projectLocal = join(process.cwd(), ".vscode", "mcp.json");
  if (existsSync(projectLocal)) return projectLocal;
  if (PLATFORM === "darwin") {
    return join(HOME, "Library", "Application Support", "Code", "User", "settings.json");
  }
  if (PLATFORM === "win32") {
    return join(process.env.APPDATA ?? join(HOME, "AppData", "Roaming"), "Code", "User", "settings.json");
  }
  return join(process.env.XDG_CONFIG_HOME ?? join(HOME, ".config"), "Code", "User", "settings.json");
}

function isProjectFile(p: string): boolean {
  return p.endsWith(join(".vscode", "mcp.json"));
}

export const vscode: ClientAdapter = {
  id: "vscode",
  name: "VS Code",
  configPath: path,
  detect: () => existsSync(path()),
  async read() {
    const p = path();
    if (isProjectFile(p)) {
      const cfg = (await readJson<{ servers?: Record<string, ServerSpec> }>(p)) ?? {};
      return cfg.servers ?? {};
    }
    const cfg = (await readJson<VSCodeSettings>(p)) ?? {};
    return cfg["mcp.servers"] ?? {};
  },
  async write(servers) {
    const p = path();
    if (isProjectFile(p)) {
      await writeJson(p, { servers });
      return;
    }
    const cfg = (await readJson<VSCodeSettings>(p)) ?? {};
    cfg["mcp.servers"] = servers;
    await writeJson(p, cfg);
  },
};
