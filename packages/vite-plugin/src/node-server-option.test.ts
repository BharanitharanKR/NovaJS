import { expect, it } from 'vitest';
import novaPlugin from './index.js';

it('start.node names its replacement', () => {
  expect(() => novaPlugin({ start: { node: true } as never, ssr: true })).toThrow(
    '`start.node` has been renamed to `start.nodeServer`.',
  );
});

it('accepts start.nodeServer', () => {
  expect(() => novaPlugin({ start: { nodeServer: true }, ssr: true })).not.toThrow();
});
