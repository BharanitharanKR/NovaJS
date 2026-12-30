import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const cli = resolve(dirname(fileURLToPath(import.meta.url)), "../index.js");
const run = (args, cwd) =>
  execFileSync(process.execPath, [cli, ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1" }
  });

for (const template of ["basic", "router", "three"]) {
  test(`scaffolds the ${template} template`, () => {
    const cwd = mkdtempSync(join(tmpdir(), "create-novajs-"));
    const out = run(["My App", "--template", template], cwd);
    const app = join(cwd, "My App");
    assert.match(out, /Created my-app/);
    assert.ok(existsSync(join(app, ".gitignore")), ".gitignore restored from _gitignore");
    assert.ok(!existsSync(join(app, "_gitignore")));
    assert.ok(existsSync(join(app, "src/index.tsx")));
    const pkg = JSON.parse(readFileSync(join(app, "package.json"), "utf8"));
    assert.equal(pkg.name, "my-app");
    assert.match(pkg.dependencies["@nova_js/core"], /^\^\d+\.\d+\.\d+/);
    assert.match(pkg.devDependencies["@nova_js/vite-plugin"], /^\^\d+\.\d+\.\d+/);
    if (template === "router") assert.match(pkg.dependencies["@nova_js/router"], /^\^\d/);
    if (template === "three") assert.match(pkg.dependencies.three, /^\^\d/);
  });
}

test("--local links packages from a checkout", () => {
  const cwd = mkdtempSync(join(tmpdir(), "create-novajs-"));
  const repo = resolve(dirname(cli), "../..");
  run(["app", "--local", repo], cwd);
  const pkg = JSON.parse(readFileSync(join(cwd, "app/package.json"), "utf8"));
  // `file:` for npm and bun, `link:` for pnpm and yarn (read from npm_config_user_agent).
  assert.match(pkg.dependencies["@nova_js/core"], /^(file|link):/);
  assert.equal(
    pkg.dependencies["@nova_js/core"].replace(/^(file|link):/, ""),
    join(repo, "packages/nova")
  );
});

test("refuses a non-empty directory without --force", () => {
  const cwd = mkdtempSync(join(tmpdir(), "create-novajs-"));
  writeFileSync(join(cwd, "keep.txt"), "x");
  assert.throws(
    () => execFileSync(process.execPath, [cli, "."], { cwd, stdio: "pipe" }),
    /not empty/
  );
  run([".", "--force"], cwd);
  assert.ok(existsSync(join(cwd, "keep.txt")));
  assert.ok(existsSync(join(cwd, "package.json")));
});

test("rejects unknown templates", () => {
  const cwd = mkdtempSync(join(tmpdir(), "create-novajs-"));
  assert.throws(
    () => execFileSync(process.execPath, [cli, "x", "-t", "nope"], { cwd, stdio: "pipe" }),
    /Unknown template/
  );
});
