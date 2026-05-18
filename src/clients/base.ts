import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname } from "node:path";
import type { ClientId, ServerSpec } from "../types.js";

export interface ClientAdapter {
  id: ClientId;
  name: string;
  configPath(): string;
  detect(): boolean;
  read(): Promise<Record<string, ServerSpec>>;
  write(servers: Record<string, ServerSpec>): Promise<void>;
}

export async function readJson<T>(path: string): Promise<T | null> {
  if (!existsSync(path)) return null;
  const raw = await readFile(path, "utf8");
  if (!raw.trim()) return null;
  return JSON.parse(raw) as T;
}

export async function writeJson(path: string, data: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  if (existsSync(path)) {
    await copyFile(path, `${path}.mcpx-bak`);
  }
  await writeFile(path, JSON.stringify(data, null, 2));
}
