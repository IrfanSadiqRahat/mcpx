import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readJson, writeJson } from "../src/clients/base.ts";

describe("client base helpers", () => {
  it("writeJson + readJson roundtrip", async () => {
    const dir = mkdtempSync(join(tmpdir(), "mcpx-"));
    const p = join(dir, "x.json");
    await writeJson(p, { foo: 1, nested: { bar: "y" } });
    const back = await readJson<{ foo: number; nested: { bar: string } }>(p);
    assert.deepEqual(back, { foo: 1, nested: { bar: "y" } });
  });

  it("readJson returns null for missing file", async () => {
    const back = await readJson("does-not-exist.json");
    assert.equal(back, null);
  });

  it("creates backup on overwrite", async () => {
    const dir = mkdtempSync(join(tmpdir(), "mcpx-"));
    const p = join(dir, "x.json");
    writeFileSync(p, '{"v":1}');
    await writeJson(p, { v: 2 });
    assert.ok(existsSync(`${p}.mcpx-bak`));
    assert.equal(readFileSync(`${p}.mcpx-bak`, "utf8"), '{"v":1}');
  });
});
