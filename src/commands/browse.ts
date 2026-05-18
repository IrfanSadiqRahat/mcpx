import prompts from "prompts";
import { loadRegistry, search as searchServers } from "../registry/index.js";
import { loadSkills } from "../skills/registry.js";
import { installCmd } from "./install.js";
import { c, info } from "../ui.js";

interface BrowseOpts {
  skills?: boolean;
}

export async function browseCmd(opts: BrowseOpts): Promise<void> {
  if (opts.skills) return browseSkills();
  return browseServers();
}

async function browseServers(): Promise<void> {
  const all = await loadRegistry();
  const sorted = all.slice().sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));

  const { picked } = await prompts({
    type: "autocomplete",
    name: "picked",
    message: "Pick an MCP server to install:",
    choices: sorted.map((s) => ({
      title: `${s.id.padEnd(22)} ${c.dim(s.description.slice(0, 60))}`,
      value: s.id,
    })),
    suggest: async (input: string, choices: Array<{ title: string; value: string }>) => {
      const q = input.toLowerCase();
      return choices.filter((ch) => ch.title.toLowerCase().includes(q));
    },
  } as never);

  if (!picked) { info("Aborted."); return; }
  await installCmd(picked, {});
}

async function browseSkills(): Promise<void> {
  const all = await loadSkills();
  const sorted = all.slice().sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));

  const { picked } = await prompts({
    type: "autocomplete",
    name: "picked",
    message: "Pick a Claude Code skill to install:",
    choices: sorted.map((s) => ({
      title: `${s.id.padEnd(28)} ${c.dim(s.description.slice(0, 56))}`,
      value: s.id,
    })),
    suggest: async (input: string, choices: Array<{ title: string; value: string }>) => {
      const q = input.toLowerCase();
      return choices.filter((ch) => ch.title.toLowerCase().includes(q));
    },
  } as never);

  if (!picked) { info("Aborted."); return; }
  const { skillCmd } = await import("./skill.js");
  await skillCmd("install", picked, {});
}
