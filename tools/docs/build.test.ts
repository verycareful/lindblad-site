// The content build, from a stand-in repository written for the test, and
// the content the last real build wrote, when there is one.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { DocsIndex } from '../../src/docs/types.ts';
import { buildDocs, OUT_DIR, ROOT, type BuiltDocs } from './build.ts';
import { CHANGELOG, DOCS, REPO } from './config.ts';

const FAKE_REF = '0.0.0.1';
const FAKE_DIR = resolve(ROOT, '.docs-source', 'build-test');

function write(path: string, body: string): void {
  const file = resolve(FAKE_DIR, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}

describe('buildDocs from a stand-in repository', () => {
  let built: BuiltDocs;

  beforeAll(() => {
    rmSync(FAKE_DIR, { recursive: true, force: true });
    for (const doc of DOCS) {
      write(doc.path, `# ${doc.title}\n\n## Usage\n\nSee [the gates](docs/api/gates.md).\n`);
    }
    write(
      'docs/api/gates.md',
      '# Gates\n\n## X gate\n\nBack to [the overview](../../README.md), [a heading](failures.md#nowhere).\n',
    );
    write(CHANGELOG.path, '# Changelog\n\n## [0.0.0.1] - 2026-01-02\n\nNew.\n\n## [0.0.0.0] - 2026-01-01\n\nOld.\n');
    built = buildDocs({ dir: FAKE_DIR, ref: FAKE_REF });
  });

  afterAll(() => rmSync(FAKE_DIR, { recursive: true, force: true }));

  test('lists every doc once, in config order, at the given tag', () => {
    const docs = built.index.groups.flatMap((g) => g.docs);
    expect(docs.map((d) => d.slug)).toEqual(DOCS.map((d) => d.slug));
    expect(built.index.ref).toBe(FAKE_REF);
    const gates = docs.find((d) => d.path === 'docs/api/gates.md')!;
    expect(gates.githubUrl).toBe(`https://github.com/${REPO}/blob/${FAKE_REF}/docs/api/gates.md`);
    expect(gates.toc).toEqual([{ id: `${gates.slug}--x-gate`, text: 'X gate', depth: 2 }]);
  });

  test('a link to a heading no doc has opens that doc at the top', () => {
    expect(built.files.get('doc/api-gates.html')).toContain('<a href="#api-failures">a heading</a>');
  });

  test('writes one file per doc and one per release', () => {
    for (const doc of DOCS) expect(built.files.has(`doc/${doc.slug}.html`)).toBe(true);
    expect(built.index.changelog.versions.map((v) => v.id)).toEqual(['0.0.0.1', '0.0.0.0']);
    expect(built.files.get('changelog/0.0.0.0.html')).toContain('Old.');
    expect(built.files.get('changelog/0.0.0.0.html')).not.toContain('New.');
  });

  test('indexes every doc and every release for search', () => {
    const ids = built.search.map((s) => s.id);
    expect(ids).toContain('changelog/0.0.0.1');
    expect(ids).toContain(DOCS[0]!.slug);
  });

  test('stops with the path and the tag when a listed doc is missing', () => {
    rmSync(resolve(FAKE_DIR, 'walkthrough.md'));
    expect(() => buildDocs({ dir: FAKE_DIR, ref: FAKE_REF })).toThrow(
      `walkthrough.md is listed in the docs but missing at ${FAKE_REF}`,
    );
  });
});

// The content the last build wrote from the real repository. CI builds first
// and sets DOCS_REQUIRE_CONTENT, so there these checks always run.
const indexFile = resolve(OUT_DIR, 'index.json');
const haveContent = existsSync(indexFile);
if (process.env.DOCS_REQUIRE_CONTENT && !haveContent) {
  throw new Error('DOCS_REQUIRE_CONTENT is set but no docs content was built: run npm run docs');
}

describe.runIf(haveContent)('the built docs content', () => {
  const index = haveContent ? (JSON.parse(readFileSync(indexFile, 'utf8')) as DocsIndex) : null;
  const read = (path: string) => readFileSync(resolve(OUT_DIR, path), 'utf8');

  test('holds every configured doc, each linked to GitHub at the tag the build took', () => {
    const docs = index!.groups.flatMap((g) => g.docs);
    expect(docs.map((d) => d.slug)).toEqual(DOCS.map((d) => d.slug));
    for (const doc of docs) {
      expect(doc.githubUrl).toBe(`https://github.com/${REPO}/blob/${index!.ref}/${doc.path}`);
      expect(read(`doc/${doc.slug}.html`).length).toBeGreaterThan(0);
    }
  });

  test('holds a file for every release in the changelog', () => {
    expect(index!.changelog.versions.length).toBeGreaterThan(0);
    for (const version of index!.changelog.versions) {
      expect(existsSync(resolve(OUT_DIR, `changelog/${version.id}.html`))).toBe(true);
    }
  });

  test('every link within the page opens a doc, a heading of one, or the changelog', () => {
    const docs = index!.groups.flatMap((g) => g.docs);
    const slugs = new Set(docs.map((d) => d.slug));
    const html = docs.map((d) => read(`doc/${d.slug}.html`)).join('\n');
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    const broken = [...html.matchAll(/ href="#([^"]*)"/g)]
      .map((m) => decodeURIComponent(m[1]!))
      .filter((target) => target !== 'changelog' && !slugs.has(target) && !ids.has(target));
    expect([...new Set(broken)]).toEqual([]);
  });
});
