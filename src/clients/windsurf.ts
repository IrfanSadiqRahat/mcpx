import { existsSync } from "node:fs";
import { join } from "node:path";
import { HOME } from "../config.js";
import type { ServerSpec } from "../types.js";
import { readJson, writeJson, type ClientAdapter } from "./base.js";

interface WindsurfConfig {
  mcpServers?: Record<string, ServerSpec>;
}

function path(): string {
  return join(HOME, ".codeium", "windsurf", "mcp_config.json");
}

export const windsurf: ClientAdapter = {
  id: "windsurf",
  name: "Windsurf",
  configPath: path,
  detect: () => existsSync(join(HOME, ".codeium", "windsurf")),
  async read() {
    const cfg = (await readJson<WindsurfConfig>(path())) ?? {};
    return cfg.mcpServers ?? {};
  },
  async write(servers) {
    await writeJson(path(), { mcpServers: servers });
  },
};
