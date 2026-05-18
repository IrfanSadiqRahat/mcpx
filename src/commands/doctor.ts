import Table from "cli-table3";
import { execSync } from "node:child_process";
import { clientStatus } from "../clients/index.js";
import { c, dim, success, warn } from "../ui.js";

function which(cmd: string): string | null {
  try {
    const out = execSync(process.platform === "win32" ? `where ${cmd}` : `command -v ${cmd}`, {
      stdio: ["ignore", "pipe", "ignore"],
    }).toString().trim().split("\n")[0];
    return out || null;
  } catch {
    return null;
  }
}

export async function doctorCmd(): Promise<void> {
  console.log(c.bold("\nRuntime checks"));
  const runtimes = [
    { name: "node", required: true },
    { name: "npx", required: true },
    { name: "uvx", required: false },
    { name: "python", required: false },
    { name: "docker", required: false },
    { name: "git", required: false },
  ];
  const rtable = new Table({
    head: [c.bold("Tool"), c.bold("Path"), c.bold("Status")],
    style: { head: [], border: ["grey"] },
  });
  for (const r of runtimes) {
    const found = which(r.name);
    rtable.push([
      r.name,
      found ?? c.dim("(not found)"),
      found ? c.green("ok") : r.required ? c.red("missing") : c.yellow("optional"),
    ]);
  }
  console.log(rtable.toString());

  console.log(c.bold("\nClient configs"));
  const status = await clientStatus();
  const ctable = new Table({
    head: [c.bold("Client"), c.bold("Detected"), c.bold("Servers"), c.bold("Config")],
    style: { head: [], border: ["grey"] },
    wordWrap: true,
    colWidths: [16, 10, 9, 70],
  });
  for (const s of status) {
    ctable.push([
      s.name,
      s.installed ? c.green("yes") : c.dim("no"),
      String(s.serverCount),
      c.dim(s.configPath),
    ]);
  }
  console.log(ctable.toString());

  const detectedCount = status.filter((s) => s.installed).length;
  console.log();
  if (detectedCount === 0) {
    warn("No MCP clients detected on this system.");
  } else {
    success(`${detectedCount} client(s) ready.`);
  }
  dim("Run `mcpx search` to find servers, or `mcpx profile use dev` to bulk-install a stack.");
}
