import type { ClientId, ClientStatus, ServerSpec } from "../types.js";
import type { ClientAdapter } from "./base.js";
import { claudeDesktop } from "./claude-desktop.js";
import { claudeCode } from "./claude-code.js";
import { cursor } from "./cursor.js";
import { windsurf } from "./windsurf.js";
import { vscode } from "./vscode.js";
import { zed } from "./zed.js";

export const ALL_CLIENTS: ClientAdapter[] = [
  claudeDesktop,
  claudeCode,
  cursor,
  windsurf,
  vscode,
  zed,
];

export function getClient(id: ClientId): ClientAdapter | undefined {
  return ALL_CLIENTS.find((c) => c.id === id);
}

export function detectClients(): ClientAdapter[] {
  return ALL_CLIENTS.filter((c) => c.detect());
}

export async function clientStatus(): Promise<ClientStatus[]> {
  const out: ClientStatus[] = [];
  for (const c of ALL_CLIENTS) {
    const installed = c.detect();
    const path = c.configPath();
    let count = 0;
    try {
      const servers = await c.read();
      count = Object.keys(servers).length;
    } catch {
    }
    out.push({
      id: c.id,
      name: c.name,
      installed,
      configPath: path,
      configExists: installed,
      serverCount: count,
    });
  }
  return out;
}

export async function applyToClients(
  clients: ClientAdapter[],
  serverId: string,
  spec: ServerSpec | null,
): Promise<{ client: string; ok: boolean; error?: string }[]> {
  const results: { client: string; ok: boolean; error?: string }[] = [];
  for (const c of clients) {
    try {
      const current = await c.read();
      if (spec === null) {
        delete current[serverId];
      } else {
        current[serverId] = spec;
      }
      await c.write(current);
      results.push({ client: c.id, ok: true });
    } catch (e) {
      results.push({ client: c.id, ok: false, error: (e as Error).message });
    }
  }
  return results;
}

export { type ClientAdapter };
