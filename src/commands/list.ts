import Table from "cli-table3";
import { ALL_CLIENTS, getClient } from "../clients/index.js";
import { c, dim } from "../ui.js";
import type { ClientId } from "../types.js";

interface ListOpts {
  client?: string;
  json?: boolean;
}

export async function listCmd(opts: ListOpts): Promise<void> {
  const clients = opts.client
    ? [getClient(opts.client as ClientId)].filter(Boolean) as typeof ALL_CLIENTS
    : ALL_CLIENTS.filter((c) => c.detect());

  if (opts.json) {
    const out: Record<string, unknown> = {};
    for (const cl of clients) {
      try { out[cl.id] = await cl.read(); } catch { out[cl.id] = null; }
    }
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (clients.length === 0) {
    console.log(c.yellow("No clients detected."));
    return;
  }

  for (const cl of clients) {
    let servers: Record<string, unknown>;
    try { servers = await cl.read(); } catch { servers = {}; }
    const names = Object.keys(servers);
    console.log(`\n${c.bold().cyan(cl.name)} ${c.dim(`(${cl.id})`)} ${c.dim(`— ${cl.configPath()}`)}`);
    if (names.length === 0) {
      dim("  (no servers configured)");
      continue;
    }
    const table = new Table({
      head: [c.bold("Server"), c.bold("Command")],
      colWidths: [22, 70],
      wordWrap: true,
      style: { head: [], border: ["grey"] },
    });
    for (const name of names) {
      const s = servers[name] as { command?: string; args?: string[]; url?: string };
      const cmd = s.url ?? `${s.command ?? ""} ${(s.args ?? []).join(" ")}`.trim();
      table.push([name, cmd]);
    }
    console.log(table.toString());
  }
}
