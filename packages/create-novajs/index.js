#!/usr/bin/env node
// create-novajs — scaffold a new NovaJS app.
//
//   npm create novajs@latest my-app
//   pnpm create novajs my-app --template router
//
// Zero dependencies on purpose: it runs straight from `npm create` before
// anything is installed.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { cp, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const templatesDir = join(here, "templates");

const TEMPLATES = {
  basic: "Counter, store-backed todo list and async data — the essentials",
  router: "Multi-page SPA with @nova_js/router, typed params and async routes",
  three: "Three.js scene with a NovaJS HUD on top"
};

const color = code => s =>
  process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[${code}m${s}\x1b[0m` : s;
const bold = color("1");
const dim = color("2");
const cyan = color("36");
const green = color("32");
const red = color("31");

function help() {
  console.log(`
${bold("create-novajs")} — scaffold a NovaJS app

${bold("Usage")}
  npm create novajs@latest [dir] [options]

${bold("Options")}
  -t, --template <name>  ${Object.keys(TEMPLATES).join(" | ")} (default: basic)
  -f, --force            write into a non-empty directory
      --local <path>     link the NovaJS packages from a local NovaJS checkout
                         instead of the npm registry (for trying unreleased builds)
  -h, --help             show this help

${bold("Templates")}
${Object.entries(TEMPLATES)
  .map(([name, desc]) => `  ${cyan(name.padEnd(8))} ${desc}`)
  .join("\n")}
`);
}

function parseArgs(argv) {
  const opts = { dir: undefined, template: undefined, force: false, local: undefined, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const [flag, inline] = arg.startsWith("--") ? arg.split(/=(.*)/s, 2) : [arg, undefined];
    const value = () => inline ?? argv[++i];
    switch (flag) {
      case "-h":
      case "--help":
        opts.help = true;
        break;
      case "-t":
      case "--template":
        opts.template = value();
        break;
      case "-f":
      case "--force":
        opts.force = true;
        break;
      case "--local":
        opts.local = value();
        break;
      default:
        if (flag.startsWith("-")) throw new Error(`Unknown option ${flag}`);
        if (opts.dir) throw new Error(`Unexpected argument ${flag}`);
        opts.dir = flag;
    }
  }
  return opts;
}

/** The versions a scaffolded app depends on (written by `prepack`, or read from the monorepo). */
function novaVersions() {
  const pinned = join(here, "versions.json");
  if (existsSync(pinned)) return JSON.parse(readFileSync(pinned, "utf8"));
  // Running from a NovaJS checkout: read the sibling packages.
  const read = dir =>
    JSON.parse(readFileSync(join(here, "..", dir, "package.json"), "utf8")).version;
  return {
    "@nova_js/core": read("nova"),
    "@nova_js/web": read("web"),
    "@nova_js/router": read("router"),
    "@nova_js/vite-plugin": read("vite-plugin")
  };
}

/** Package directories inside a NovaJS checkout, for --local. */
const LOCAL_PACKAGES = {
  "@nova_js/core": "packages/nova",
  "@nova_js/web": "packages/web",
  "@nova_js/router": "packages/router",
  "@nova_js/vite-plugin": "packages/vite-plugin"
};

function isEmptyDir(dir) {
  if (!existsSync(dir)) return true;
  if (!statSync(dir).isDirectory()) return false;
  return readdirSync(dir).filter(f => f !== ".git" && f !== ".DS_Store").length === 0;
}

function toPackageName(dir) {
  return (
    basename(resolve(dir))
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/^[._]/, "")
      .replace(/[^a-z0-9-~]+/g, "-") || "nova-app"
  );
}

function packageManager() {
  const agent = process.env.npm_config_user_agent ?? "";
  if (agent.startsWith("pnpm")) return "pnpm";
  if (agent.startsWith("yarn")) return "yarn";
  if (agent.startsWith("bun")) return "bun";
  return "npm";
}

async function ask(rl, question, fallback) {
  const answer = (await rl.question(`${cyan("?")} ${question} ${dim(`(${fallback})`)} `)).trim();
  return answer || fallback;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return help();

  const interactive = process.stdin.isTTY && process.stdout.isTTY;
  if (interactive && (!opts.dir || !opts.template)) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try {
      opts.dir ??= await ask(rl, "Project directory:", "nova-app");
      if (!opts.template) {
        console.log(
          Object.entries(TEMPLATES)
            .map(([name, desc]) => `  ${cyan(name)} ${dim("— " + desc)}`)
            .join("\n")
        );
        opts.template = await ask(rl, "Template:", "basic");
      }
    } finally {
      rl.close();
    }
  }
  opts.dir ??= "nova-app";
  opts.template ??= "basic";

  if (!TEMPLATES[opts.template]) {
    throw new Error(
      `Unknown template "${opts.template}". Pick one of: ${Object.keys(TEMPLATES).join(", ")}`
    );
  }

  const target = resolve(opts.dir);
  if (!isEmptyDir(target) && !opts.force) {
    throw new Error(
      `${relative(process.cwd(), target) || "."} is not empty. Pass --force to write into it anyway.`
    );
  }

  await mkdir(target, { recursive: true });
  await cp(join(templatesDir, opts.template), target, { recursive: true });
  // npm strips .gitignore from published tarballs, so templates ship it renamed.
  if (existsSync(join(target, "_gitignore")))
    await rename(join(target, "_gitignore"), join(target, ".gitignore"));

  const pkgPath = join(target, "package.json");
  const pkg = JSON.parse(await readFile(pkgPath, "utf8"));
  pkg.name = toPackageName(target);

  const pm = packageManager();
  const versions = novaVersions();
  const localRoot = opts.local ? resolve(opts.local) : undefined;
  // npm and bun symlink `file:` directories; pnpm and yarn spell that `link:`.
  const linkProtocol = pm === "npm" || pm === "bun" ? "file:" : "link:";
  if (localRoot && !existsSync(join(localRoot, LOCAL_PACKAGES["@nova_js/core"], "package.json"))) {
    throw new Error(
      `--local: ${localRoot} does not look like a NovaJS checkout (no packages/nova).`
    );
  }
  for (const field of ["dependencies", "devDependencies"]) {
    for (const name of Object.keys(pkg[field] ?? {})) {
      if (!(name in versions)) continue;
      pkg[field][name] = localRoot
        ? `${linkProtocol}${join(localRoot, LOCAL_PACKAGES[name])}`
        : `^${versions[name]}`;
    }
  }
  await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

  const run = pm === "npm" ? "npm run" : pm;
  const cd = relative(process.cwd(), target);
  console.log(`
${green("✔")} Created ${bold(pkg.name)} from the ${cyan(opts.template)} template in ${bold(cd || ".")}
${localRoot ? dim(`  NovaJS packages are linked from ${localRoot} (build it first: pnpm build:all)\n`) : ""}
Next steps:
${cd ? `  cd ${cd.includes(" ") ? JSON.stringify(cd) : cd}\n` : ""}  ${pm} install
  ${run} dev
`);
}

main().catch(err => {
  console.error(`${red("✖")} ${err.message}`);
  process.exit(1);
});
