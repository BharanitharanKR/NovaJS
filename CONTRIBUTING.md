# Contributing to NovaJS

Thanks for helping build NovaJS! Please read the [Code of Conduct](CODE_OF_CONDUCT.md) first.

For anything bigger than a bug fix, open an issue describing the change before you start, so the work
lines up with where the project is heading and nobody duplicates it.

## Setup

You need Node.js 22.12+, pnpm 11 (`corepack enable`), and a Rust toolchain (1.95+, from
[rustup.rs](https://rustup.rs)) for the native JSX compiler.

```sh
pnpm install
pnpm build:compiler   # packages/compiler (Rust → compiler.<platform>.node)
pnpm build            # all JS packages and examples (Turborepo)
pnpm test             # unit, type and typecheck suites
```

Useful filters:

```sh
pnpm --filter @nova_js/core test
pnpm --filter @nova_js/web test
pnpm --filter @nova_js/router test
pnpm --filter todos-example dev
```

## Where things live

See the package table in the [README](README.md#packages) and the architecture notes in
[AGENTS.md](AGENTS.md). Package-specific guides are in `.cursor/rules/`.

## Pull requests

- Add a test that fails without your change.
- Run `pnpm format` (also run by the pre-commit hook).
- Add a changeset for user-facing changes: `pnpm bump`.
- Keep the native compiler (`packages/compiler`) and the Babel plugin (`packages/babel-plugin`) in
  parity: they share test expectations.

## Upstream

NovaJS is a fork of [SolidJS](https://github.com/solidjs/solid). Fixes that also apply upstream are
worth reporting there too; see [NOTICE.md](NOTICE.md) for the commits NovaJS is based on.
