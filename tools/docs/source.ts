// Finds the newest Lindblad release tag and checks out the files the docs
// page needs at that tag.
//
// LINDBLAD_DOCS_SOURCE=<directory> reads the files from that directory
// instead, with LINDBLAD_DOCS_REF naming the tag they stand for (the tests
// use tools/docs/fixtures/ this way). Otherwise the build asks the public
// repository for its tags with git and makes a shallow, sparse clone of the
// newest one under .docs-source/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { CHANGELOG, DOCS, RELEASE_TAG, REPO_URL } from './config.ts';

export type Source = { dir: string; ref: string };

function versionParts(tag: string): number[] | null {
  const match = tag.match(RELEASE_TAG);
  return match ? match.slice(1).map(Number) : null;
}

// The newest release tag among the names, by version order, or null when none
// is a release tag.
export function newestReleaseTag(names: string[]): string | null {
  let best: { tag: string; parts: number[] } | null = null;
  for (const tag of names) {
    const parts = versionParts(tag);
    if (!parts) continue;
    if (!best || compareParts(parts, best.parts) > 0) best = { tag, parts };
  }
  return best?.tag ?? null;
}

function compareParts(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

// Tag names from `git ls-remote --tags` output, peeled entries left out.
export function tagsFromLsRemote(output: string): string[] {
  return output
    .split('\n')
    .map((line) => line.split('\t')[1] ?? '')
    .filter((ref) => ref.startsWith('refs/tags/') && !ref.endsWith('^{}'))
    .map((ref) => ref.slice('refs/tags/'.length));
}

// Every path the build reads from the repository.
export function neededPaths(): string[] {
  return [...new Set([...DOCS.map((d) => d.path), CHANGELOG.path])];
}

function git(args: string[], cwd?: string): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function cloneAt(tag: string, dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  git(['init', '--quiet'], dir);
  git(['remote', 'add', 'origin', REPO_URL], dir);
  git(['sparse-checkout', 'set', '--no-cone', ...neededPaths().map((p) => `/${p}`)], dir);
  git(['fetch', '--quiet', '--depth', '1', 'origin', `refs/tags/${tag}`], dir);
  git(['checkout', '--quiet', 'FETCH_HEAD'], dir);
}

export function resolveSource(root: string, env = process.env): Source {
  const local = env.LINDBLAD_DOCS_SOURCE;
  if (local) {
    const ref = env.LINDBLAD_DOCS_REF;
    if (!ref) throw new Error('LINDBLAD_DOCS_SOURCE is set but LINDBLAD_DOCS_REF is not');
    const dir = resolve(root, local);
    if (!existsSync(dir)) throw new Error(`LINDBLAD_DOCS_SOURCE ${dir} does not exist`);
    return { dir, ref };
  }
  const tag = newestReleaseTag(tagsFromLsRemote(git(['ls-remote', '--tags', REPO_URL])));
  if (!tag) throw new Error(`${REPO_URL} has no release tag`);
  const dir = resolve(root, '.docs-source', tag);
  cloneAt(tag, dir);
  return { dir, ref: tag };
}
