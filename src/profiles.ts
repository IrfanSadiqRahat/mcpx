import { readFile, writeFile, readdir, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { PROFILES_DIR, ensureHome } from "./config.js";
import type { Profile } from "./types.js";

function profilePath(name: string): string {
  return join(PROFILES_DIR, `${name}.json`);
}

export async function saveProfile(profile: Profile): Promise<void> {
  ensureHome();
  await writeFile(profilePath(profile.name), JSON.stringify(profile, null, 2));
}

export async function loadProfile(name: string): Promise<Profile | null> {
  if (!existsSync(profilePath(name))) return null;
  const raw = await readFile(profilePath(name), "utf8");
  return JSON.parse(raw) as Profile;
}

export async function listProfiles(): Promise<Profile[]> {
  ensureHome();
  const files = await readdir(PROFILES_DIR).catch(() => [] as string[]);
  const out: Profile[] = [];
  for (const f of files) {
    if (!f.endsWith(".json")) continue;
    const raw = await readFile(join(PROFILES_DIR, f), "utf8");
    out.push(JSON.parse(raw) as Profile);
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export async function deleteProfile(name: string): Promise<boolean> {
  if (!existsSync(profilePath(name))) return false;
  await unlink(profilePath(name));
  return true;
}

export const BUILTIN_PROFILES: Record<string, Profile> = {
  dev: {
    name: "dev",
    description: "Day-to-day dev stack (MCP + skills)",
    servers: ["filesystem", "git", "github", "context7", "fetch"],
    skills: ["code-review-and-quality", "test-driven-development", "debugging-and-error-recovery"],
    createdAt: new Date().toISOString(),
  },
  research: {
    name: "research",
    description: "Web + paywalled data research",
    servers: ["brave-search", "exa", "tavily", "firecrawl", "fetch", "memory"],
    skills: ["valyu", "context-engineering"],
    createdAt: new Date().toISOString(),
  },
  data: {
    name: "data",
    description: "Data engineering + DB optimization",
    servers: ["postgres", "sqlite", "filesystem", "git"],
    skills: ["planetscale", "performance-optimization"],
    createdAt: new Date().toISOString(),
  },
  ops: {
    name: "ops",
    description: "DevOps + CI/CD + shipping",
    servers: ["docker", "kubernetes", "aws", "cloudflare", "sentry"],
    skills: ["ci-cd-and-automation", "git-workflow-and-versioning", "shipping-and-launch"],
    createdAt: new Date().toISOString(),
  },
  scrape: {
    name: "scrape",
    description: "Browser automation + scraping",
    servers: ["playwright", "puppeteer", "firecrawl", "fetch"],
    skills: ["webapp-testing", "browser-testing-with-devtools"],
    createdAt: new Date().toISOString(),
  },
  design: {
    name: "design",
    description: "UI/UX + diagrams + video",
    servers: ["filesystem", "github"],
    skills: ["frontend-design", "frontend-ui-engineering", "excalidraw", "mermaid", "remotion"],
    createdAt: new Date().toISOString(),
  },
  security: {
    name: "security",
    description: "Pen testing + secure code review",
    servers: ["filesystem", "github"],
    skills: ["shannon", "security-and-hardening", "code-review-and-quality"],
    createdAt: new Date().toISOString(),
  },
  docs: {
    name: "docs",
    description: "Office docs + technical writing",
    servers: ["filesystem", "github"],
    skills: ["anthropics-docx", "anthropics-pdf", "anthropics-pptx", "anthropics-xlsx", "documentation-and-adrs"],
    createdAt: new Date().toISOString(),
  },
  spec: {
    name: "spec",
    description: "Spec-first / planning-first development",
    servers: ["filesystem", "git", "github", "context7"],
    skills: ["spec-driven-development", "planning-and-task-breakdown", "api-and-interface-design"],
    createdAt: new Date().toISOString(),
  },
};
