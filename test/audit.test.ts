import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { auditServer } from "../src/audit.ts";
import type { RegistryEntry } from "../src/types.ts";

const base: RegistryEntry = {
  id: "test",
  name: "Test",
  description: "x",
  author: "tester",
  license: "MIT",
  repository: "https://github.com/x/y",
  tags: [],
  category: "other",
  install: { npm: { package: "test" } },
  spec: { command: "npx", args: ["-y", "test"] },
  permissions: [],
  source: "official",
  verified: true,
  official: true,
};

describe("auditServer", () => {
  it("scores 100 for clean official server", () => {
    const r = auditServer(base);
    assert.equal(r.score, 100);
    assert.equal(r.findings.length, 0);
  });

  it("flags shell-exec as high", () => {
    const r = auditServer({ ...base, permissions: ["shell-exec"] });
    assert.ok(r.findings.some((f) => f.severity === "high" && f.rule === "shell-exec"));
  });

  it("flags raw shell command as critical", () => {
    const r = auditServer({ ...base, spec: { command: "bash", args: ["-c", "x"] } });
    assert.ok(r.findings.some((f) => f.severity === "critical"));
  });

  it("flags missing license as info", () => {
    const r = auditServer({ ...base, license: undefined });
    assert.ok(r.findings.some((f) => f.rule === "no-license"));
  });

  it("flags non-https remote as critical", () => {
    const r = auditServer({
      ...base,
      install: { remote: { url: "http://insecure.example", type: "http" } },
    });
    assert.ok(r.findings.some((f) => f.rule === "insecure-transport"));
  });

  it("flags unverified author", () => {
    const r = auditServer({ ...base, verified: false, official: false });
    assert.ok(r.findings.some((f) => f.rule === "unverified-author"));
  });
});
