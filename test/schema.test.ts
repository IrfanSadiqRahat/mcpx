import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

interface JsonSchema {
  $defs?: Record<string, JsonSchema>;
  type?: string | string[];
  required?: string[];
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  enum?: unknown[];
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  additionalProperties?: boolean | JsonSchema;
  $ref?: string;
  allOf?: JsonSchema[];
  if?: JsonSchema;
  then?: JsonSchema;
  format?: string;
  const?: unknown;
}

function resolveRef(root: JsonSchema, ref: string): JsonSchema {
  const path = ref.replace("#/", "").split("/");
  let node: JsonSchema = root;
  for (const seg of path) {
    node = (node as unknown as Record<string, JsonSchema>)[seg];
    if (!node) throw new Error(`bad $ref: ${ref}`);
  }
  return node;
}

function validate(root: JsonSchema, schema: JsonSchema, value: unknown, path: string): string[] {
  const errs: string[] = [];
  if (schema.$ref) return validate(root, resolveRef(root, schema.$ref), value, path);

  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actual = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
    if (!types.includes(actual === "number" && Number.isInteger(value) ? "integer" : actual) && !types.includes(actual)) {
      errs.push(`${path}: expected ${types.join("|")}, got ${actual}`);
      return errs;
    }
  }
  if (schema.enum && !schema.enum.includes(value as never)) {
    errs.push(`${path}: ${JSON.stringify(value)} not in enum`);
  }
  if (typeof value === "string") {
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errs.push(`${path}: pattern ${schema.pattern} failed`);
    if (schema.minLength != null && value.length < schema.minLength) errs.push(`${path}: too short`);
    if (schema.maxLength != null && value.length > schema.maxLength) errs.push(`${path}: too long`);
  }
  if (typeof value === "number") {
    if (schema.minimum != null && value < schema.minimum) errs.push(`${path}: < min`);
    if (schema.maximum != null && value > schema.maximum) errs.push(`${path}: > max`);
  }
  if (schema.type === "array" && Array.isArray(value) && schema.items) {
    for (const [i, v] of value.entries()) errs.push(...validate(root, schema.items, v, `${path}[${i}]`));
  }
  if (schema.type === "object" && value && typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    for (const r of schema.required ?? []) {
      if (!(r in obj)) errs.push(`${path}: missing required '${r}'`);
    }
    if (schema.additionalProperties === false && schema.properties) {
      for (const k of Object.keys(obj)) {
        if (!(k in schema.properties)) errs.push(`${path}: extra property '${k}'`);
      }
    }
    for (const [k, sub] of Object.entries(schema.properties ?? {})) {
      if (k in obj) errs.push(...validate(root, sub, obj[k], `${path}.${k}`));
    }
    for (const branch of schema.allOf ?? []) {
      if (branch.if && validate(root, branch.if, value, path).length === 0 && branch.then) {
        errs.push(...validate(root, branch.then, value, path));
      }
    }
  }
  return errs;
}

async function loadJson<T>(rel: string): Promise<T> {
  return JSON.parse(await readFile(join(process.cwd(), rel), "utf8")) as T;
}

describe("schema validation", () => {
  it("registry.bundled.json validates against registry.schema.json", async () => {
    const schema = await loadJson<JsonSchema>("data/registry.schema.json");
    const data = await loadJson<unknown>("data/registry.bundled.json");
    const errs = validate(schema, schema, data, "$");
    assert.deepEqual(errs, [], errs.join("\n"));
  });

  it("skills.bundled.json validates against skills.schema.json", async () => {
    const schema = await loadJson<JsonSchema>("data/skills.schema.json");
    const data = await loadJson<unknown>("data/skills.bundled.json");
    const errs = validate(schema, schema, data, "$");
    assert.deepEqual(errs, [], errs.join("\n"));
  });
});
