import { expect, test } from 'vitest';
import { splitChangelog, versionId } from './changelog.ts';

const CHANGELOG = `# Changelog

Intro text.

## [1.1.31.3] - 2026-10-04

Patch notes.

\`\`\`text
## not a heading, inside a fence
\`\`\`

### Fixed

- One fix.

## [R.1.22.2/1.1.22.2] - 2026-08-29

### Changed

- One change.

## [1.0.0-alpha]

First.
`;

test('cuts the changelog into one part per release, newest first, intro left out', () => {
  const parts = splitChangelog(CHANGELOG);
  expect(parts.map((p) => p.label)).toEqual(['1.1.31.3', 'R.1.22.2/1.1.22.2', '1.0.0-alpha']);
  expect(parts.map((p) => p.date)).toEqual(['2026-10-04', '2026-08-29', '']);
  expect(parts[0]!.markdown).toContain('## not a heading, inside a fence');
  expect(parts[0]!.markdown).toContain('- One fix.');
  expect(parts[0]!.markdown).not.toContain('One change');
  expect(parts.some((p) => p.markdown.includes('Intro text'))).toBe(false);
});

test('a version id is safe in a file name and an address', () => {
  expect(versionId('1.1.31.3')).toBe('1.1.31.3');
  expect(versionId('R.1.22.2/1.1.22.2')).toBe('R.1.22.2-1.1.22.2');
  expect(versionId('1.0.0-alpha')).toBe('1.0.0-alpha');
});

test('two releases with the same label still get different ids', () => {
  const parts = splitChangelog('## [1.0] - a\n\nx\n\n## [1.0] - b\n\ny\n');
  expect(parts.map((p) => p.id)).toEqual(['1.0', '1.0-2']);
});
