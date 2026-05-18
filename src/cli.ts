#!/usr/bin/env node
import { Command } from "commander";
import { banner } from "./ui.js";
import { searchCmd } from "./commands/search.js";
import { infoCmd } from "./commands/info.js";
import { installCmd } from "./commands/install.js";
import { listCmd } from "./commands/list.js";
import { removeCmd } from "./commands/remove.js";
import { doctorCmd } from "./commands/doctor.js";
import { syncCmd } from "./commands/sync.js";
import { profileCmd } from "./commands/profile.js";
import { auditCmd } from "./commands/audit.js";
import { initCmd } from "./commands/init.js";
import { updateCmd } from "./commands/update.js";
import { skillCmd } from "./commands/skill.js";
import { runCmd } from "./commands/run.js";
import { browseCmd } from "./commands/browse.js";

const program = new Command();

program
  .name("mcpx")
  .description("Universal MCP server manager: install, sync, audit, and orchestrate MCP servers across every AI client.")
  .version("0.3.0")
  .addHelpText("beforeAll", banner());

program
  .command("search [query]")
  .alias("s")
  .description("Search the MCP registry")
  .option("-c, --category <cat>", "Filter by category")
  .option("-l, --limit <n>", "Max results", (v) => parseInt(v, 10), 20)
  .option("--json", "Output JSON")
  .action(searchCmd);

program
  .command("info <id>")
  .description("Show server details and security audit")
  .option("--json", "Output JSON")
  .action(infoCmd);

program
  .command("install <id>")
  .alias("i")
  .alias("add")
  .description("Install an MCP server into one or more clients")
  .option("-c, --client <id...>", "Target clients (claude-desktop, claude-code, cursor, windsurf, vscode, zed)")
  .option("-a, --all", "Install into all known clients")
  .option("-y, --yes", "Skip confirmations")
  .option("-e, --env <kv...>", "Env vars (KEY=VALUE)")
  .action(installCmd);

program
  .command("list")
  .alias("ls")
  .description("List installed servers per client")
  .option("-c, --client <id>", "Single client")
  .option("--json", "Output JSON")
  .action(listCmd);

program
  .command("remove <id>")
  .alias("rm")
  .alias("uninstall")
  .description("Remove an MCP server from clients")
  .option("-c, --client <id...>", "Target clients")
  .option("-a, --all", "Remove from all clients")
  .option("-y, --yes", "Skip confirmation")
  .action(removeCmd);

program
  .command("doctor")
  .description("Diagnose system: runtimes, client configs, common issues")
  .action(doctorCmd);

program
  .command("sync")
  .description("Sync server configs from one client to others")
  .requiredOption("-f, --from <id>", "Source client")
  .option("-t, --to <id...>", "Destination clients")
  .option("--dry", "Preview only")
  .option("-y, --yes", "Skip confirmation")
  .action(syncCmd);

program
  .command("profile <action> [name]")
  .description("Manage profiles (list, use, save, show, delete)")
  .option("-c, --client <id...>", "Target clients (for `use`)")
  .option("-y, --yes", "Skip confirmation")
  .action((action: string, name: string | undefined, opts) => profileCmd(action, name, opts));

program
  .command("audit [server]")
  .description("Security audit installed servers or a registry entry")
  .option("-c, --client <id>", "Audit one client")
  .option("-a, --all", "Audit all detected clients")
  .option("--json", "Output JSON")
  .action(auditCmd);

program
  .command("init [name]")
  .alias("new")
  .description("Scaffold a new MCP server project")
  .option("-t, --template <id>", "Template: typescript | python")
  .option("-d, --dir <path>", "Target directory")
  .action(initCmd);

program
  .command("update")
  .description("Refresh registry cache")
  .action(updateCmd);

program
  .command("browse")
  .alias("b")
  .description("Interactive fuzzy picker (autocomplete) for installing MCP servers or skills")
  .option("--skills", "Browse skills instead of MCP servers")
  .action(browseCmd);

program
  .command("run <id>")
  .alias("test")
  .description("Spawn an MCP server, perform the JSON-RPC handshake, and list its tools")
  .option("-t, --timeout <ms>", "Handshake timeout in ms", (v) => parseInt(v, 10), 8000)
  .option("-e, --env <kv...>", "Env vars (KEY=VALUE)")
  .option("--json", "Output JSON")
  .action(runCmd);

program
  .command("skill <action> [id]")
  .description("Manage Claude Code skills (search, info, install, list, remove)")
  .option("-c, --category <cat>", "Filter (for search)")
  .option("-l, --limit <n>", "Max results", (v) => parseInt(v, 10), 30)
  .option("-s, --scope <scope>", "user or project", "user")
  .option("--project", "Shortcut for --scope project")
  .option("-y, --yes", "Skip confirmations")
  .option("--json", "Output JSON")
  .action((action: string, id: string | undefined, opts) => skillCmd(action, id, opts));

program.parseAsync(process.argv).catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
