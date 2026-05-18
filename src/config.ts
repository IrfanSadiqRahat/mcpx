import { homedir, platform } from "node:os";
import { join } from "node:path";
import { existsSync, mkdirSync } from "node:fs";
import type { Platform } from "./types.js";

export const HOME = homedir();
export const PLATFORM = platform() as Platform;

export const MCPX_HOME = process.env.MCPX_HOME ?? join(HOME, ".mcpx");
export const REGISTRY_CACHE = join(MCPX_HOME, "registry.json");
export const PROFILES_DIR = join(MCPX_HOME, "profiles");
export const STATE_FILE = join(MCPX_HOME, "state.json");
export const LOG_FILE = join(MCPX_HOME, "mcpx.log");

export function ensureHome(): void {
  if (!existsSync(MCPX_HOME)) mkdirSync(MCPX_HOME, { recursive: true });
  if (!existsSync(PROFILES_DIR)) mkdirSync(PROFILES_DIR, { recursive: true });
}

export const REGISTRY_TTL_MS = 24 * 60 * 60 * 1000;

export const REGISTRY_SOURCES = {
  official: "https://raw.githubusercontent.com/modelcontextprotocol/registry/main/data/seed.json",
  awesome: "https://raw.githubusercontent.com/punkpeye/awesome-mcp-servers/main/README.md",
  bundled: "./data/registry.bundled.json",
} as const;
