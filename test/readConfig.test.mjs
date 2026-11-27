import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { readConfig } from "../lib/index.js";

const projectWith = async (pkg) => {
  const dir = await mkdtemp(path.join(tmpdir(), "static-copier-"));
  await writeFile(path.join(dir, "package.json"), JSON.stringify(pkg));
  return dir;
};

test("returns the configured entries", async () => {
  const entries = [{ origin: "public", destination: "dist/public" }];
  const dir = await projectWith({ multipleStaticFileCopier: entries });
  assert.deepEqual(await readConfig(dir), entries);
});

test("rejects a missing config", async () => {
  const dir = await projectWith({ name: "x" });
  await assert.rejects(readConfig(dir), /Missing property/);
});

test("rejects a non-array config", async () => {
  const dir = await projectWith({ multipleStaticFileCopier: { origin: "a" } });
  await assert.rejects(readConfig(dir), /must be an array/);
});

test("rejects malformed entries", async () => {
  const dir = await projectWith({
    multipleStaticFileCopier: [
      { origin: "a", destination: "b" },
      { origin: 1 },
    ],
  });
  await assert.rejects(readConfig(dir), /Entry 1/);
});
