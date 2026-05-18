import prompts from "prompts";
import { ALL_CLIENTS, applyToClients, detectClients, getClient } from "../clients/index.js";
import { error, info, success, warn } from "../ui.js";
import type { ClientId } from "../types.js";

interface RemoveOpts {
  client?: string[];
  all?: boolean;
  yes?: boolean;
}

export async function removeCmd(id: string, opts: RemoveOpts): Promise<void> {
  let targets = opts.all
    ? ALL_CLIENTS
    : opts.client?.length
      ? opts.client.map((id) => getClient(id as ClientId)).filter(Boolean) as typeof ALL_CLIENTS
      : detectClients();

  if (targets.length === 0) {
    warn("No clients detected.");
    return;
  }

  if (!opts.yes) {
    const { confirm } = await prompts({
      type: "confirm",
      name: "confirm",
      message: `Remove ${id} from ${targets.length} client(s)?`,
      initial: true,
    });
    if (!confirm) { info("Aborted."); return; }
  }

  const results = await applyToClients(targets, id, null);
  for (const r of results) {
    if (r.ok) success(`removed from ${r.client}`);
    else error(`${r.client}: ${r.error}`);
  }
}
