import { describe, expect, it } from 'vitest';
import novaPlugin from './index.js';

describe('start.entries', () => {
  it.each([
    ['entryServer', 'entries.server'],
    ['entryClient', 'entries.client'],
  ])('start.%s names its replacement', (key, replacement) => {
    expect(() => novaPlugin({ start: { [key]: './src/entry.tsx' } as never })).toThrow(
      `\`start.${key}\` has been renamed to \`start.${replacement}\``,
    );
  });
});
