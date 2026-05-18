import { existsSync } from "node:fs";
import { join } from "node:path";
import { HOME } from "../config.js";
import type { ServerSpec } from "../types.js";
import { readJson, writeJson, type ClientAdapter } from "./base.js";

interface CursorConfig {
  mcpServers?: Record<string, ServerSpec>;
}

function path(): string {
  const projectLocal = join(process.cwd(), ".cursor", "mcp.json");
  if (existsSync(projectLocal)) return projectLocal;
  return join(HOME, ".cursor", "mcp.json");
}

export const cursor: ClientAdapter = {
  id: "cursor",
  name: "Cursor",
  configPath: path,
  detect: () => existsSync(join(HOME, ".cursor")) || existsSync(join(process.cwd(), ".cursor")),
  async read() {
    const cfg = (await readJson<CursorConfig>(path())) ?? {};
    return cfg.mcpServers ?? {};
  },
  async write(servers) {
    await writeJson(path(), { mcpServers: servers });
  },
};
