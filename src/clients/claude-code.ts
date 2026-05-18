import { existsSync } from "node:fs";
import { join } from "node:path";
import { HOME } from "../config.js";
import type { ServerSpec } from "../types.js";
import { readJson, writeJson, type ClientAdapter } from "./base.js";

interface ClaudeCodeConfig {
  mcpServers?: Record<string, ServerSpec>;
  [k: string]: unknown;
}

function path(): string {
  const explicit = process.env.CLAUDE_CONFIG;
  if (explicit) return explicit;
  const local = join(process.cwd(), ".mcp.json");
  if (existsSync(local)) return local;
  return join(HOME, ".claude.json");
}

export const claudeCode: ClientAdapter = {
  id: "claude-code",
  name: "Claude Code",
  configPath: path,
  detect: () => existsSync(path()) || existsSync(join(HOME, ".claude")),
  async read() {
    const cfg = (await readJson<ClaudeCodeConfig>(path())) ?? {};
    return cfg.mcpServers ?? {};
  },
  async write(servers) {
    const cfg = (await readJson<ClaudeCodeConfig>(path())) ?? {};
    cfg.mcpServers = servers;
    await writeJson(path(), cfg);
  },
};
