import Table from "cli-table3";
import prompts from "prompts";
import { ALL_CLIENTS, getClient } from "../clients/index.js";
import { c, info, success, warn } from "../ui.js";
import type { ClientId, ServerSpec } from "../types.js";

interface SyncOpts {
  from: string;
  to?: string[];
  dry?: boolean;
  yes?: boolean;
}

function specKey(s: ServerSpec): string {
  return JSON.stringify({ command: s.command, args: s.args, url: s.url });
}

export async function syncCmd(opts: SyncOpts): Promise<void> {
  const src = getClient(opts.from as ClientId);
  if (!src) { warn(`Unknown source client: ${opts.from}`); return; }
  const dests = opts.to?.length
    ? opts.to.map((t) => getClient(t as ClientId)).filter(Boolean)
    : ALL_CLIENTS.filter((c) => c.id !== src.id && c.detect());
  if (dests.length === 0) { warn("No destination clients."); return; }

  const sourceServers = await src.read();
  info(`Source ${c.bold(src.name)} has ${Object.keys(sourceServers).length} server(s).`);

  const table = new Table({
    head: [c.bold("Server"), c.bold("Action"), ...dests.map((d) => c.bold(d!.name))],
    style: { head: [], border: ["grey"] },
    wordWrap: true,
  });

  const plan: Map<ClientId, Record<string, ServerSpec | null>> = new Map();
  for (const d of dests) plan.set(d!.id, {});

  for (const [name, spec] of Object.entries(sourceServers)) {
    const row: string[] = [name];
    let action = "noop";
    for (const d of dests) {
      const destSpecs = await d!.read();
      if (!(name in destSpecs)) {
        action = "add";
        plan.get(d!.id)![name] = spec;
        row.push(c.green("add"));
      } else if (specKey(destSpecs[name]) !== specKey(spec)) {
        action = "update";
        plan.get(d!.id)![name] = spec;
        row.push(c.yellow("update"));
      } else {
        row.push(c.dim("same"));
      }
    }
    row.splice(1, 0, action);
    table.push(row);
  }
  console.log(table.toString());

  if (opts.dry) { info("Dry run. No changes written."); return; }
  if (!opts.yes) {
    const { go } = await prompts({ type: "confirm", name: "go", message: "Apply changes?", initial: true });
    if (!go) { info("Aborted."); return; }
  }

  for (const d of dests) {
    const changes = plan.get(d!.id)!;
    if (Object.keys(changes).length === 0) continue;
    const current = await d!.read();
    for (const [name, spec] of Object.entries(changes)) {
      if (spec === null) delete current[name];
      else current[name] = spec;
    }
    await d!.write(current);
    success(`${d!.name} updated (${Object.keys(changes).length} change(s))`);
  }
}
