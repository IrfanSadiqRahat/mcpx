import { existsSync } from "node:fs";
import { join } from "node:path";
import { HOME, PLATFORM } from "../config.js";
import type { ServerSpec } from "../types.js";
import { readJson, writeJson, type ClientAdapter } from "./base.js";

interface DesktopConfig {
  mcpServers?: Record<string, ServerSpec>;
  [k: string]: unknown;
}

function path(): string {
  if (PLATFORM === "darwin") {
    return join(HOME, "Library", "Application Support", "Claude", "claude_desktop_config.json");
  }
  if (PLATFORM === "win32") {
    return join(process.env.APPDATA ?? join(HOME, "AppData", "Roaming"), "Claude", "claude_desktop_config.json");
  }
  return join(process.env.XDG_CONFIG_HOME ?? join(HOME, ".config"), "Claude", "claude_desktop_config.json");
}

export const claudeDesktop: ClientAdapter = {
  id: "claude-desktop",
  name: "Claude Desktop",
  configPath: path,
  detect: () => existsSync(path()),
  async read() {
    const cfg = (await readJson<DesktopConfig>(path())) ?? {};
    return cfg.mcpServers ?? {};
  },
  async write(servers) {
    const cfg = (await readJson<DesktopConfig>(path())) ?? {};
    cfg.mcpServers = servers;
    await writeJson(path(), cfg);
  },
};
