import { describe, expect, test } from 'vitest';
import { CHANGELOG, DOCS } from './config.ts';
import { neededPaths, newestReleaseTag, tagsFromLsRemote } from './source.ts';

describe('newestReleaseTag', () => {
  test('orders four-number tags by number, not by text', () => {
    expect(newestReleaseTag(['1.1.9.0', '1.1.10.0', '1.1.31.9', '1.1.31.10'])).toBe('1.1.31.10');
  });

  test('never picks a tag from an earlier numbering scheme', () => {
    expect(newestReleaseTag(['R.1.22.2', 'v2.3.2-beta', '1.1.23.0'])).toBe('1.1.23.0');
  });

  test('gives null when no tag is a release tag', () => {
    expect(newestReleaseTag(['R.1.22.2', 'v1.0.0-alpha'])).toBeNull();
  });
});

test('tagsFromLsRemote keeps tag names and drops peeled entries', () => {
  const output = [
    'aaa\trefs/tags/1.1.31.2',
    'bbb\trefs/tags/1.1.31.3',
    'ccc\trefs/tags/1.1.31.3^{}',
    'ddd\trefs/heads/main',
    '',
  ].join('\n');
  expect(tagsFromLsRemote(output)).toEqual(['1.1.31.2', '1.1.31.3']);
});

test('the checkout covers every doc and the changelog, once each', () => {
  const paths = neededPaths();
  expect(new Set(paths).size).toBe(paths.length);
  for (const doc of DOCS) expect(paths).toContain(doc.path);
  expect(paths).toContain(CHANGELOG.path);
});

test('every doc has its own slug', () => {
  const slugs = DOCS.map((d) => d.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
});
