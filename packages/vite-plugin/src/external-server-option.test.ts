import { expect, it } from 'vitest';
import novaPlugin from './index.js';

it('start.external names its replacement', () => {
  expect(() => novaPlugin({ start: { external: true } as never, ssr: true })).toThrow(
    '`start.external` has been renamed to `start.externalServer`.',
  );
});

it('accepts start.externalServer', () => {
  expect(() => novaPlugin({ start: { externalServer: true }, ssr: true })).not.toThrow();
});
