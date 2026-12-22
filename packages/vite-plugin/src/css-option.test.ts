import { expect, it } from 'vitest';
import novaPlugin from './index.js';

it('start.css names the top-level replacement', () => {
  expect(() => novaPlugin({ start: { css: { devInline: {} } } as never })).toThrow(
    '`start.css` has moved to the top-level `css` option',
  );
});

it('css.filter names its replacement', () => {
  expect(() => novaPlugin({ css: { filter: {} } as never })).toThrow(
    '`css.filter` has been renamed to `css.devInline`.',
  );
});

it('accepts css.devInline', () => {
  expect(() => novaPlugin({ css: { devInline: { include: /some-ui-lib/ } } })).not.toThrow();
});
