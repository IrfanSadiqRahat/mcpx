import kleur from "kleur";
import ora, { type Ora } from "ora";

export const c = kleur;

export function banner(): string {
  return [
    "",
    c.cyan("  ███╗   ███╗ ██████╗██████╗ ██╗  ██╗"),
    c.cyan("  ████╗ ████║██╔════╝██╔══██╗╚██╗██╔╝"),
    c.cyan("  ██╔████╔██║██║     ██████╔╝ ╚███╔╝ "),
    c.cyan("  ██║╚██╔╝██║██║     ██╔═══╝  ██╔██╗ "),
    c.cyan("  ██║ ╚═╝ ██║╚██████╗██║     ██╔╝ ██╗"),
    c.cyan("  ╚═╝     ╚═╝ ╚═════╝╚═╝     ╚═╝  ╚═╝"),
    c.dim("       universal mcp server manager"),
    "",
  ].join("\n");
}

export function success(msg: string): void {
  console.log(`${c.green("✓")} ${msg}`);
}

export function error(msg: string): void {
  console.error(`${c.red("✗")} ${msg}`);
}

export function warn(msg: string): void {
  console.warn(`${c.yellow("!")} ${msg}`);
}

export function info(msg: string): void {
  console.log(`${c.blue("›")} ${msg}`);
}

export function dim(msg: string): void {
  console.log(c.dim(msg));
}

export function spinner(text: string): Ora {
  return ora({ text, spinner: "dots" }).start();
}

export function severityColor(severity: string): (s: string) => string {
  switch (severity) {
    case "critical": return c.red().bold;
    case "high": return c.red;
    case "warn": return c.yellow;
    case "info": return c.blue;
    default: return c.gray;
  }
}

export function permissionColor(perm: string): string {
  if (perm.includes("write") || perm.includes("exec") || perm.includes("secret")) {
    return c.red(perm);
  }
  if (perm.includes("network") || perm.includes("fetch")) {
    return c.yellow(perm);
  }
  return c.gray(perm);
}
