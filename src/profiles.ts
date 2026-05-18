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
    description: "Day-to-day developer stack: filesystem, git, github, context7, fetch",
    servers: ["filesystem", "git", "github", "context7", "fetch"],
    createdAt: new Date().toISOString(),
  },
  research: {
    name: "research",
    description: "Web research: brave-search, exa, tavily, firecrawl, fetch, memory",
    servers: ["brave-search", "exa", "tavily", "firecrawl", "fetch", "memory"],
    createdAt: new Date().toISOString(),
  },
  data: {
    name: "data",
    description: "Data engineering: postgres, sqlite, filesystem, git",
    servers: ["postgres", "sqlite", "filesystem", "git"],
    createdAt: new Date().toISOString(),
  },
  ops: {
    name: "ops",
    description: "DevOps: docker, kubernetes, aws, cloudflare, sentry",
    servers: ["docker", "kubernetes", "aws", "cloudflare", "sentry"],
    createdAt: new Date().toISOString(),
  },
  scrape: {
    name: "scrape",
    description: "Web scraping: playwright, puppeteer, firecrawl, fetch",
    servers: ["playwright", "puppeteer", "firecrawl", "fetch"],
    createdAt: new Date().toISOString(),
  },
};
