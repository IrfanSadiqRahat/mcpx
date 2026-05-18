import type { AuditFinding, AuditReport, RegistryEntry } from "./types.js";

const DANGEROUS_COMMANDS = new Set(["rm", "curl", "wget", "bash", "sh", "powershell", "cmd"]);

export function auditServer(entry: RegistryEntry): AuditReport {
  const findings: AuditFinding[] = [];

  if (!entry.verified) {
    findings.push({
      severity: "warn",
      rule: "unverified-author",
      message: "Server is not verified by mcpx maintainers.",
    });
  }

  if (entry.permissions.includes("shell-exec")) {
    findings.push({
      severity: "high",
      rule: "shell-exec",
      message: "Server can execute arbitrary shell commands.",
    });
  }

  if (entry.permissions.includes("filesystem-write")) {
    findings.push({
      severity: "warn",
      rule: "filesystem-write",
      message: "Server can write to your filesystem.",
    });
  }

  if (entry.permissions.includes("credential-access")) {
    findings.push({
      severity: "high",
      rule: "credential-access",
      message: "Server requires API credentials and can access secrets.",
    });
  }

  if (entry.spec.command && DANGEROUS_COMMANDS.has(entry.spec.command)) {
    findings.push({
      severity: "critical",
      rule: "raw-shell-command",
      message: `Spec uses raw shell command: ${entry.spec.command}`,
    });
  }

  if (entry.install.remote && !entry.install.remote.url.startsWith("https://")) {
    findings.push({
      severity: "critical",
      rule: "insecure-transport",
      message: "Remote server URL is not HTTPS.",
    });
  }

  if (!entry.license) {
    findings.push({
      severity: "info",
      rule: "no-license",
      message: "No license declared.",
    });
  }

  if (!entry.repository) {
    findings.push({
      severity: "warn",
      rule: "no-source",
      message: "No public repository linked. Source code not auditable.",
    });
  }

  const score = scoreFromFindings(findings, entry);
  return { server: entry.id, score, findings, permissions: entry.permissions };
}

function scoreFromFindings(findings: AuditFinding[], entry: RegistryEntry): number {
  let score = 100;
  for (const f of findings) {
    if (f.severity === "critical") score -= 35;
    else if (f.severity === "high") score -= 15;
    else if (f.severity === "warn") score -= 6;
    else score -= 2;
  }
  if (entry.official) score += 10;
  if (entry.verified) score += 5;
  return Math.max(0, Math.min(100, score));
}
