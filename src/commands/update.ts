import { loadRegistry } from "../registry/index.js";
import { spinner, success } from "../ui.js";

export async function updateCmd(): Promise<void> {
  const spin = spinner("Refreshing registry…");
  const all = await loadRegistry(true);
  spin.stop();
  success(`Registry refreshed: ${all.length} server(s).`);
}
