import { expect, it } from 'vitest';
import novaPlugin from './index.js';

it('start.errorBoundary names its replacement', () => {
  expect(() => novaPlugin({ start: { errorBoundary: false } as never })).toThrow(
    '`start.errorBoundary` has been renamed to `start.productionErrorBoundary`',
  );
});
