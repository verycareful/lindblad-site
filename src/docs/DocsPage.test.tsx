/** @vitest-environment jsdom */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { DocsView } from './DocsPage';
import { changelogFile, docFile } from './paths';
import type { DocsIndex } from './types';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

const INDEX: DocsIndex = {
  repo: 'verycareful/lindblad',
  ref: '9.9.9.9',
  groups: [
    {
      id: 'start',
      title: 'Start here',
      docs: [
        { slug: 'overview', title: 'Overview', path: 'README.md', githubUrl: 'https://gh/README.md', toc: [] },
        {
          slug: 'api-gates',
          title: 'Gates',
          path: 'docs/api/gates.md',
          githubUrl: 'https://gh/gates.md',
          toc: [{ id: 'api-gates--x-gate', text: 'X gate', depth: 2 }],
        },
      ],
    },
  ],
  changelog: {
    title: 'Changelog',
    path: 'CHANGELOG.md',
    githubUrl: 'https://gh/CHANGELOG.md',
    versions: [
      { id: '9.9.9.9', label: '9.9.9.9', date: '2026-12-01' },
      { id: '9.9.9.8', label: '9.9.9.8', date: '2026-11-01' },
      { id: '9.9.9.7', label: '9.9.9.7', date: '' },
    ],
  },
};

const FILES: Record<string, string> = {
  [docFile('overview')]: '<h1>Lindblad overview</h1>',
  [docFile('api-gates')]: '<h1>Gates</h1><h2 id="api-gates--x-gate">X gate</h2>',
  [changelogFile('9.9.9.9')]: '<h1>9.9.9.9 notes</h1>',
  [changelogFile('9.9.9.8')]: '<h1>9.9.9.8 notes</h1>',
  [changelogFile('9.9.9.7')]: '<h1>9.9.9.7 notes</h1>',
};

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  Element.prototype.scrollIntoView = function () {};
  window.scrollTo = () => {};
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url in FILES
        ? { ok: true, status: 200, text: async () => FILES[url] }
        : { ok: false, status: 404, text: async () => '' },
    ),
  );
});

async function settle() {
  for (let i = 0; i < 3; i++) await act(async () => {});
}

async function go(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  await settle();
}

beforeEach(async () => {
  window.location.hash = '';
  container = document.createElement('div');
  document.body.append(container);
  await act(async () => {
    root = createRoot(container);
    root.render(<DocsView index={INDEX} />);
  });
  await settle();
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const reading = () => container.querySelector('.docs-reading')!;
const currentTree = () => container.querySelector('.docs-tree a[aria-current="page"]')?.textContent;

test('with no address it shows the overview, its source and tag', () => {
  expect(reading().querySelector('h1')?.textContent).toBe('Lindblad overview');
  expect(reading().querySelector('.docs-source')?.textContent).toContain('README.md · 9.9.9.9');
  expect(currentTree()).toBe('Overview');
});

test('a doc address shows that doc and its contents list', async () => {
  await go('#api-gates');
  expect(reading().querySelector('h1')?.textContent).toBe('Gates');
  expect(currentTree()).toBe('Gates');
  const toc = [...container.querySelectorAll('.docs-aside a')].map((a) => a.getAttribute('href'));
  expect(toc).toEqual(['#api-gates--x-gate']);
});

test('the changelog shows only the newest release, with every release listed to pick', async () => {
  await go('#changelog');
  const headings = [...reading().querySelectorAll('h1')].map((h) => h.textContent);
  expect(headings).toEqual(['9.9.9.9 notes']);
  expect(currentTree()).toBe('Changelog');
  const releases = [...container.querySelectorAll('.docs-releases a')];
  expect(releases.map((a) => a.getAttribute('href'))).toEqual([
    '#changelog/9.9.9.9',
    '#changelog/9.9.9.8',
    '#changelog/9.9.9.7',
  ]);
  expect(container.querySelector('.docs-releases a[aria-current="page"]')?.getAttribute('href')).toBe(
    '#changelog/9.9.9.9',
  );
});

test('picking another release replaces the one shown', async () => {
  await go('#changelog/9.9.9.8');
  const headings = [...reading().querySelectorAll('h1')].map((h) => h.textContent);
  expect(headings).toEqual(['9.9.9.8 notes']);
  const pager = [...reading().querySelectorAll('.docs-pager')][0]!;
  expect([...pager.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
    '#changelog/9.9.9.9',
    '#changelog/9.9.9.7',
  ]);
});

test('Contents opens and closes the tree on narrow screens', async () => {
  const button = container.querySelector<HTMLButtonElement>('.docs-contents-button')!;
  const layout = container.querySelector('.docs-layout')!;
  expect(button.getAttribute('aria-expanded')).toBe('false');
  await act(async () => button.click());
  expect(layout.hasAttribute('data-tree-open')).toBe(true);
  await act(async () => container.querySelector<HTMLAnchorElement>('.docs-tree a')!.click());
  expect(layout.hasAttribute('data-tree-open')).toBe(false);
});
