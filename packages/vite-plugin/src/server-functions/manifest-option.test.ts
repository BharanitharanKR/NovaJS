import { expect, it } from 'vitest';
import novaPlugin, { serverFunctions } from '../index.js';

it('serverFunctions.manifest says the module id is fixed', () => {
  const message =
    '`serverFunctions.manifest` has been removed: the module id is always `virtual:nova-server-function-manifest`.';
  expect(() => novaPlugin({ serverFunctions: { manifest: 'virtual:custom' } as never })).toThrow(
    message,
  );
  expect(() => serverFunctions({ manifest: 'virtual:custom' } as never)).toThrow(message);
});
