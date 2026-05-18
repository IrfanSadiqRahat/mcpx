export type TransportType = "stdio" | "http" | "sse";

export interface ServerSpec {
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
  type?: TransportType;
  headers?: Record<string, string>;
}

export interface RegistryEntry {
  id: string;
  name: string;
  description: string;
  author: string;
  homepage?: string;
  repository?: string;
  license?: string;
  tags: string[];
  category: ServerCategory;
  install: {
    npm?: { package: string; bin?: string };
    pip?: { package: string; bin?: string };
    docker?: { image: string };
    binary?: { url: Record<Platform, string> };
    remote?: { url: string; type: TransportType };
  };
  spec: ServerSpec;
  requires?: {
    env?: string[];
    node?: string;
    python?: string;
  };
  permissions: PermissionFlag[];
  popularity?: number;
  verified?: boolean;
  official?: boolean;
  source: RegistrySource;
}

export type Platform = "darwin" | "linux" | "win32";

export type ServerCategory =
  | "filesystem"
  | "git"
  | "database"
  | "search"
  | "browser"
  | "memory"
  | "communication"
  | "productivity"
  | "developer"
  | "cloud"
  | "ai"
  | "media"
  | "monitoring"
  | "other";

export type PermissionFlag =
  | "filesystem-read"
  | "filesystem-write"
  | "network"
  | "shell-exec"
  | "secrets"
  | "remote-fetch"
  | "credential-access";

export type RegistrySource = "official" | "smithery" | "mcp.so" | "awesome" | "github" | "local";

export type ClientId =
  | "claude-desktop"
  | "claude-code"
  | "cursor"
  | "windsurf"
  | "vscode"
  | "zed";

export interface ClientStatus {
  id: ClientId;
  name: string;
  installed: boolean;
  configPath: string;
  configExists: boolean;
  serverCount: number;
}

export interface InstalledServer {
  id: string;
  client: ClientId;
  spec: ServerSpec;
  profile?: string;
}

export interface Profile {
  name: string;
  description?: string;
  servers: string[];
  skills?: string[];
  clients?: ClientId[];
  createdAt: string;
}

export type SkillCategory =
  | "design"
  | "browser"
  | "review"
  | "video"
  | "productivity"
  | "search"
  | "meta"
  | "database"
  | "security"
  | "diagram"
  | "engineering"
  | "language"
  | "ai"
  | "devops"
  | "testing"
  | "frontend"
  | "backend"
  | "other";

export type SkillSourceType = "git" | "zip" | "npm" | "inline" | "marketplace";

export interface SkillSource {
  type: SkillSourceType;
  url?: string;
  ref?: string;
  subdir?: string;
  package?: string;
}

export interface SkillEntry {
  id: string;
  name: string;
  description: string;
  author: string;
  homepage?: string;
  repository?: string;
  license?: string;
  tags: string[];
  category: SkillCategory;
  source: SkillSource;
  permissions?: PermissionFlag[];
  popularity?: number;
  verified?: boolean;
  official?: boolean;
  requires?: { mcp?: string[]; env?: string[] };
  registry: "official" | "community" | "antigravity" | "anthropic" | "local";
}

export interface InstalledSkill {
  id: string;
  path: string;
  scope: "user" | "project";
}

export interface AuditFinding {
  severity: "info" | "warn" | "high" | "critical";
  rule: string;
  message: string;
  detail?: string;
}

export interface AuditReport {
  server: string;
  score: number;
  findings: AuditFinding[];
  permissions: PermissionFlag[];
}
