# Contributing to NovaJS

Thanks for taking the time to help. This guide covers how to report a problem, set up the repo, and get a pull request merged.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug.** Open a [bug report](https://github.com/BharanitharanKR/NovaJS/issues/new?template=bug_report.yml) with a small reproduction. A StackBlitz or repo made with `npm create novajs@latest` that shows only the problem is the fastest way to a fix.
- **Confirm someone else's bug.** Reproducing a report on another OS or browser, or cutting it down to fewer lines, is real help.
- **Improve the docs.** Typos, unclear explanations, missing examples: send a pull request directly.
- **Fix a bug or build a feature.** Issues labelled [`good first issue`](https://github.com/BharanitharanKR/NovaJS/labels/good%20first%20issue) and [`help wanted`](https://github.com/BharanitharanKR/NovaJS/labels/help%20wanted) are ready to pick up. For anything bigger than a bug fix, open an issue first so the approach is agreed before you write code.

Security problems go through [SECURITY.md](SECURITY.md), not public issues.

## Setup

You need:

- Node.js 22.12 or later (`.nvmrc` pins 24)
- pnpm 11 (`corepack enable` installs it)
- A Rust toolchain, 1.95 or later, from [rustup.rs](https://rustup.rs), for the native JSX compiler

Fork the repo on GitHub, then:

```sh
git clone https://github.com/<your-username>/NovaJS.git
cd NovaJS
pnpm install
pnpm build:compiler   # the native JSX compiler; the Vite plugin, tests and examples load it
pnpm build            # every JS package and example (Turborepo)
pnpm test             # unit, type and typecheck suites
```

To work on one package or run one example:

```sh
pnpm --filter @nova_js/signals test
pnpm --filter @nova_js/core test
pnpm --filter @nova_js/web test
pnpm --filter @nova_js/router test
pnpm --filter todos-example dev
```

## How the repo is laid out

```
@nova_js/signals   the reactive engine: signals, memos, effects, async, stores
       ↓
@nova_js/core      components, flow controls, context, hydration
       ↓
@nova_js/web       DOM rendering, SSR, Portal, Dynamic
```

The compilers (`@nova_js/compiler` in Rust and `@nova_js/babel-plugin` in JavaScript) turn JSX into calls into `@nova_js/web`, and `@nova_js/vite-plugin` wires them into Vite. The [package table](README.md#packages) lists everything else.

Before you change a package, read its guide:

| If you change         | Read first                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `packages/signals`    | `.cursor/rules/signals.mdc`, and the rules in `packages/signals/docs/`: `RULES-FUNDAMENTALS.md` wins over `RULES-DERIVED.md`, which wins over `SCENARIOS.md` |
| `packages/nova`       | `.cursor/rules/nova-core.mdc`                                                                                                       |
| `packages/web`        | `.cursor/rules/web.mdc`                                                                                                             |
| Any tests             | `.cursor/rules/testing-patterns.mdc`                                                                                                |

## Making a change

1. Create a branch from `main`.
2. Write a test that fails without your change, then make it pass.
3. Run `pnpm test`, or the filtered command for the package you changed.
4. Run `pnpm format`. The pre-commit hook runs it too.
5. Add a changeset if you changed source under `packages/*/src` (see below).

Some areas have extra rules:

- **Compilers.** `packages/compiler` and `packages/babel-plugin` must produce the same output, and they share test expectations. Change both.
- **Public API.** A new or removed export, option or prop, or a changed signature or default, needs an issue before the pull request. List every public API change in the pull request under its own heading.
- **Diagnostics.** A new diagnostic code goes in the table in `documentation/nova-2.0/08-dev-diagnostics.md`. Then run `pnpm diagnostics:json`.
- **Code comments.** Say why a line exists, not what it does. In `packages/signals`, end the comment with the rule it serves, for example `(F-2)`.

## Changesets

A pull request that changes source under `packages/*/src` needs a changeset. Run `pnpm bump` and answer the prompts, or create `.changeset/<short-description>.md` yourself:

```md
---
"@nova_js/web": patch
---

Fix hydration of a Portal inside Loading.
```

Use `patch` for fixes, `minor` for features and `major` for breaking changes. The five core packages (`core`, `signals`, `web`, `universal`, `diagnostics`) always release together, so a changeset for one of them bumps all five.

Changes to tests, examples, docs or tooling don't need a changeset.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org): `fix(web): …`, `feat(router): …`, `docs: …`, `test(signals): …`, `chore: …`. The scope is the package's directory name.

## Pull requests

- Keep one change per pull request. Small ones get reviewed faster.
- Fill in the template: what changed, why, and how you tested it.
- CI runs the full test suite, the type checks and a bundle-size check. If your change makes the core runtime bigger, say why.
- Every pull request gets a review. Questions in review are normal; they're how the code stays correct.

## AI coding tools

`AGENTS.md` holds the instructions that AI coding tools (Claude Code, Codex, Cursor, Copilot and others) read in this repo. If you use one, it picks them up automatically. You're still responsible for every line you send.

## License

By contributing, you agree that your contributions are released under the [MIT License](LICENSE).
