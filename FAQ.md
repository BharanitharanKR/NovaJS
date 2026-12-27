# Frequently asked questions

## What is NovaJS?

NovaJS is a TypeScript first toolkit for building user interfaces with a component model, reactivity, routing, and related packages in a monorepo under `packages/`.

## How do I start a new project?

Follow the getting started steps in the README. The examples under `examples/` are the fastest way to see a working project structure before adding your own pages and components.

## Which package manager should I use?

This repository uses pnpm workspaces, with `pnpm-workspace.yaml` and `pnpm-lock.yaml` at the root. Use the Node version in `.nvmrc` and pnpm when working in this repository so workspace links resolve as expected.

## Where does my code go?

Application code belongs in your own project or in an example you copy. Framework code lives in the packages under `packages/`, and longer guides live under `documentation/`.

## Why does an import fail?

Check that dependencies are installed, that the package name matches the package you installed, and that your TypeScript configuration includes the project files. In this monorepo, a stale install can leave workspace packages unlinked, so reinstall from the repository root.

## How do I run the tests or build?

Use the scripts defined in the root `package.json` and in the package you changed. Run the narrowest relevant test first, then the wider build before opening a pull request.

## How do I contribute?

Read `CONTRIBUTING.md` and `AGENTS.md` before starting. Keep changes focused, add or update tests for behaviour changes, and include a changeset when the contribution guide asks for one.

## Where do I report a problem?

Open an issue with your Node and pnpm versions, the NovaJS package and version, a minimal reproduction, expected behaviour, actual behaviour, and the full error text.
