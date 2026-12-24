// The `server-only` guard and the client build's stylesheet crawl below a
// `'use server'` boundary (server-functions/server-styles.ts). The crawl
// loads modules the client compile cut away, which resolves their imports in
// the client environment; a `server-only` marker found there must not fail
// the build unless the module really reaches the client bundle.
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBuilder } from 'vite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import novaPlugin from './index.js';

let root: string;

beforeEach(async () => {
  root = await realpath(await mkdtemp(path.join(tmpdir(), 'nova-boundary-')));
  await symlink(
    fileURLToPath(new URL('../node_modules', import.meta.url)),
    path.join(root, 'node_modules'),
    'dir',
  );
  await mkdir(path.join(root, 'src/server'), { recursive: true });
  await writeFile(
    path.join(root, 'src/server/db.ts'),
    "import 'server-only';\nexport const rows = () => ['a', 'b'];\n",
  );
  await writeFile(path.join(root, 'src/list.css'), '.server-list { color: rebeccapurple; }\n');
  // A server component module: the db import is used only inside the
  // `'use server'` body, so the client compile drops it.
  await writeFile(
    path.join(root, 'src/list.tsx'),
    [
      "import * as db from './server/db';",
      "import './list.css';",
      'export async function getRows() {',
      "  'use server';",
      '  return db.rows();',
      '}',
      '',
    ].join('\n'),
  );
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

async function buildClient(entry: string) {
  await writeFile(path.join(root, 'src/client.tsx'), entry);
  const builder = await createBuilder({
    root,
    configFile: false,
    cacheDir: path.join(root, '.vite'),
    logLevel: 'silent',
    environments: {
      client: { build: { outDir: 'dist/client', rollupOptions: { input: 'src/client.tsx' } } },
    },
    plugins: [novaPlugin({ ssr: true, serverFunctions: { components: true } })],
  });
  await builder.build(builder.environments.client!);
  const assets = path.join(root, 'dist/client/assets');
  const files = await readdir(assets);
  const read = (ext: string) =>
    Promise.all(
      files.filter((f) => f.endsWith(ext)).map((f) => readFile(path.join(assets, f), 'utf8')),
    );
  return { js: (await read('.js')).join('\n'), css: (await read('.css')).join('\n') };
}

describe('server-only below a use server boundary', () => {
  it('builds, keeps server code out, and still ships the stylesheet', async () => {
    const out = await buildClient(
      "import { getRows } from './list';\ngetRows().then(console.log);\n",
    );
    expect(out.js).not.toContain("'a', 'b'");
    expect(out.js).not.toContain('"a", "b"');
    expect(out.css).toContain('.server-list');
  }, 60_000);

  it('still fails when a client module imports the server-only module', async () => {
    await expect(
      buildClient(
        "import { getRows } from './list';\nimport { rows } from './server/db';\ngetRows().then(() => console.log(rows()));\n",
      ),
    ).rejects.toThrow(/Attempt to import 'server-only' in a client module: .*src\/server\/db\.ts/);
  }, 60_000);
});
