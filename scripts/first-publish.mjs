// First publish of every NovaJS package from a maintainer's machine.
//
// npm trusted publishing (what .github/workflows/release.yml uses) can only be
// configured for a package that already exists on the registry, so the very
// first version of each package goes up from here, with the maintainer's own
// npm login and two-factor confirmation. Later releases go through CI.
//
// Usage, from the repository root, after `node scripts/first-publish.mjs --check`
// reports nothing missing:
//
//   node scripts/first-publish.mjs            # publish what is not on npm yet
//   node scripts/first-publish.mjs --check    # dry run: list what would publish
//
// Before running it:
//   1. `npm login` as a member of the `nova_js` npm organization.
//   2. `pnpm install && pnpm build:all && pnpm types` on a clean checkout of the
//      release commit.
//   3. Pass --fetch-binaries (once per checkout) to download the compiler
//      binaries GitHub built into the platform packages; `gh` must be logged in,
//      and a Mac needs the Rust toolchain in case it has to build its own.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { distTagFor, packageIsPublished, releasePackages } from "./release-packages.mjs";

const args = new Set(process.argv.slice(2));
const check = args.has("--check");

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, { stdio: "inherit", ...options });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`${command} ${commandArgs.join(" ")} exited with status ${result.status}`);
}

function output(command, commandArgs) {
  return execFileSync(command, commandArgs, { encoding: "utf8" }).trim();
}

// The platform binaries GitHub's "Compiler binaries" workflow built, moved
// into packages/compiler/npm/* the way that workflow's publish job does. The
// workflow runs only on pushes that touch packages/compiler, so the binaries
// come from the newest finished run whose packages/compiler matches HEAD's.
// A macOS target that run has no binary for (GitHub's macOS runners are often
// out of capacity) is built here on a Mac, with the workflow's own command.
function fetchBinaries() {
  const tree = ref =>
    spawnSync("git", ["rev-parse", `${ref}:packages/compiler`], { encoding: "utf8" });
  const head = tree("HEAD").stdout.trim();
  const runs = JSON.parse(
    output("gh", [
      "run",
      "list",
      "--workflow",
      "compiler-binaries.yml",
      "--status",
      "completed",
      "--json",
      "databaseId,headSha,conclusion",
      "--limit",
      "50"
    ])
  );
  const match = runs.find(r => tree(r.headSha).stdout.trim() === head);
  if (!match)
    throw new Error(
      'No finished "Compiler binaries" run built this packages/compiler. Push the commit and wait for it.'
    );
  console.log(
    `compiler binaries: run ${match.databaseId} (${match.headSha.slice(0, 7)}, ${match.conclusion})`
  );
  const dir = "packages/compiler/artifacts";
  fs.rmSync(dir, { recursive: true, force: true });
  run("gh", ["run", "download", String(match.databaseId), "--dir", dir]);
  if (process.platform === "darwin") {
    // Rust installs into ~/.cargo/bin, which a login shell may not have on PATH.
    const env = {
      ...process.env,
      CARGO_NET_GIT_FETCH_WITH_CLI: "true",
      PATH: `${path.join(os.homedir(), ".cargo", "bin")}${path.delimiter}${process.env.PATH}`
    };
    const host = `${process.arch === "arm64" ? "aarch64" : "x86_64"}-apple-darwin`;
    for (const target of ["aarch64-apple-darwin", "x86_64-apple-darwin"]) {
      if (fs.existsSync(`${dir}/bindings-${target}`)) continue;
      console.log(`compiler binaries: run has no ${target} binary; building it on this Mac`);
      if (target !== host) run("rustup", ["target", "add", target], { env });
      run(
        "pnpm",
        [
          "exec",
          "napi",
          "build",
          "--platform",
          "--no-js",
          "--release",
          "--strip",
          "--target",
          target,
          "--manifest-path",
          "./Cargo.toml",
          "--output-dir",
          `artifacts/bindings-${target}`
        ],
        { cwd: "packages/compiler", env }
      );
    }
  }
  const before = new Set(fs.readdirSync("packages/compiler"));
  run(
    "pnpm",
    ["exec", "napi", "artifacts", "--build-output-dir", "artifacts/bindings-wasm32-wasip1-threads"],
    {
      cwd: "packages/compiler"
    }
  );
  // `napi artifacts` also copies every binary next to the compiler's loader,
  // where a `compiler.<platform>.node` shadows the local dev build.
  for (const file of fs.readdirSync("packages/compiler"))
    if (!before.has(file) && /^compiler\..+\.(node|wasm)$/.test(file))
      fs.rmSync(`packages/compiler/${file}`);
}

if (args.has("--fetch-binaries")) fetchBinaries();

const user = spawnSync("npm", ["whoami"], { encoding: "utf8" });
if (user.status === 0) console.log(`npm user: ${user.stdout.trim()}`);
else if (check) console.warn("Not logged in to npm; `npm login` before publishing.");
else throw new Error("Not logged in to npm. Run `npm login` first.");

// Internal dependencies first, as release.mjs orders them.
const packages = releasePackages();
const order = [];
const seen = new Set();
function visit(name) {
  if (seen.has(name)) return;
  seen.add(name);
  const { pkg } = packages.get(name);
  for (const dep of Object.keys({
    ...pkg.dependencies,
    ...pkg.peerDependencies,
    ...pkg.optionalDependencies
  }))
    if (packages.has(dep)) visit(dep);
  order.push(packages.get(name).directory);
}
for (const name of packages.keys()) visit(name);

// The compiler's platform packages go before the compiler itself.
const platformDirs = fs
  .readdirSync("packages/compiler/npm")
  .map(d => `packages/compiler/npm/${d}`)
  .filter(d => fs.existsSync(`${d}/package.json`));
const compilerIndex = order.indexOf("packages/compiler");
order.splice(compilerIndex, 0, ...platformDirs);

const missing = [];
for (const dir of platformDirs) {
  const pkg = JSON.parse(fs.readFileSync(`${dir}/package.json`, "utf8"));
  for (const file of pkg.files ?? [pkg.main])
    if (!file || !fs.existsSync(path.join(dir, file))) missing.push(`${pkg.name}: ${file ?? "?"}`);
}
if (missing.length) {
  console.error(
    "Compiler binaries are missing (run with --fetch-binaries):\n  " + missing.join("\n  ")
  );
  if (!check) process.exit(1);
}

for (const dir of order) {
  const pkg = JSON.parse(fs.readFileSync(`${dir}/package.json`, "utf8"));
  if (packageIsPublished(pkg.name, pkg.version)) {
    console.log(`skip     ${pkg.name}@${pkg.version} (already on npm)`);
    continue;
  }
  const tag = distTagFor(pkg.version);
  if (check) {
    console.log(`would    ${pkg.name}@${pkg.version} --tag ${tag}`);
    continue;
  }
  console.log(`\npublish  ${pkg.name}@${pkg.version} --tag ${tag}`);
  run("npm", ["publish", `./${dir}`, "--access", "public", "--tag", tag]);
}
console.log(check ? "\nDry run only; nothing was published." : "\nDone.");
