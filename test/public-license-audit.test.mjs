import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateRegistry, inspectRoot, inspectNpmLock, auditPublic } from "../scripts/public-license-audit.mjs";

const registry = JSON.parse(await readFile(new URL("../docs/public-license-baseline.json", import.meta.url), "utf8"));
const record = registry.repositories.find(item => item.repository === "rtiqaa/rtiqa");
const sha = record.rootNotices[0].sha;
const lock = packages => ({ lockfileVersion: 3, packages });

test("registry admits only the four fixed public targets", () => {
  assert.equal(validateRegistry(registry).length, 4);
  const changed = structuredClone(registry);
  changed.repositories[0].repository = "outside/scope";
  assert.throws(() => validateRegistry(changed));
});
test("root notice matches, and changes, removals or additions are findings", () => {
  assert.deepEqual(inspectRoot(record, [{ name: "LICENSE", sha }]), []);
  assert.equal(inspectRoot(record, []).length, 1);
  assert.equal(inspectRoot(record, [{ name: "LICENSE", sha: "different" }]).length, 1);
  assert.equal(inspectRoot(record, [{ name: "LICENSE", sha }, { name: "NOTICE", sha }]).length, 1);
});
test("npm declarations count known expressions without claiming legal approval", () => {
  const result = inspectNpmLock(["MIT"], lock({ "": {}, a: { license: "MIT" } }));
  assert.equal(result.entries, 1);
  assert.deepEqual(result.counts, { MIT: 1 });
  assert.deepEqual(result.issues, []);
});
test("new and missing npm license declarations require review", () => {
  const result = inspectNpmLock(["MIT"], lock({ "": {}, a: { license: "GPL-3.0-only" }, b: {} }));
  assert.equal(result.issues.length, 2);
});
test("malformed or empty npm inventory cannot pass", () => {
  assert.throws(() => inspectNpmLock(["MIT"], {}));
  assert.throws(() => inspectNpmLock(["MIT"], lock({ "": {} })));
});
test("an unavailable public API is an audit failure", async () => {
  const result = await auditPublic(registry, async () => { throw Error("unavailable"); });
  assert.equal(result.length, 4);
  assert.ok(result.every(item => item.issues.length === 1));
});
test("an unverified public repository cannot be scanned further", async () => {
  let calls = 0;
  const result = await auditPublic(registry, async () => { calls++; return { private: true }; });
  assert.equal(calls, 4);
  assert.ok(result.every(item => item.issues.length === 1));
});
test("public scan pins each root and lockfile to the observed branch head", async () => {
  const result = await auditPublic(registry, async url => {
    const target = registry.repositories.find(item => {
      const base = "https://api.github.com/repos/" + item.repository;
      return url === base || url.startsWith(base + "/") || url.startsWith("https://raw.githubusercontent.com/" + item.repository + "/");
    });
    assert.ok(target);
    const base = "https://api.github.com/repos/" + target.repository;
    if (url === base) return { private: false, visibility: "public", full_name: target.repository, default_branch: "main" };
    if (url === base + "/branches/main") return { commit: { sha: target.observedCommit } };
    if (url === base + "/contents?ref=" + target.observedCommit) return target.rootNotices;
    assert.equal(url, "https://raw.githubusercontent.com/" + target.repository + "/" + target.observedCommit + "/package-lock.json");
    return lock({ "": {}, a: { license: "MIT" } });
  });
  assert.ok(result.every(item => item.issues.length === 0));
});
