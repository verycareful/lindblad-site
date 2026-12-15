import { expect, test } from 'vitest';
import { parseDocsHash } from './hash';

const slugs = new Set(['overview', 'api-gates']);
const versions = new Set(['1.1.31.3', 'R.1.22.2-1.1.22.2']);
const parse = (hash: string) => parseDocsHash(hash, slugs, versions, 'overview');

test('a slug opens its doc, and no address opens the default', () => {
  expect(parse('#api-gates')).toEqual({ kind: 'doc', slug: 'api-gates', section: null });
  expect(parse('')).toEqual({ kind: 'doc', slug: 'overview', section: null });
  expect(parse('#nothing-here')).toEqual({ kind: 'doc', slug: 'overview', section: null });
});

test('a heading id opens its doc at that heading', () => {
  expect(parse('#api-gates--x-gate')).toEqual({ kind: 'doc', slug: 'api-gates', section: 'api-gates--x-gate' });
  expect(parse('#api-gates--')).toEqual({ kind: 'doc', slug: 'overview', section: null });
});

test('the changelog opens at the newest release or at the one named', () => {
  expect(parse('#changelog')).toEqual({ kind: 'changelog', version: null });
  expect(parse('#changelog/R.1.22.2-1.1.22.2')).toEqual({ kind: 'changelog', version: 'R.1.22.2-1.1.22.2' });
  expect(parse('#changelog/9.9.9.9')).toEqual({ kind: 'changelog', version: null });
});
