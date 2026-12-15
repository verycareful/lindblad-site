// The docs page: Lindblad's own docs at its newest release, one at a time,
// picked by the address (hash.ts). The changelog shows one release at a time
// with the list of releases beside it.
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Footer, Nav } from '../components/chrome';
import { loadFragment, loadIndex } from './content';
import { parseDocsHash, type DocsLocation } from './hash';
import { Search as SearchBox } from './Search';
import { CHANGELOG_SLUG, changelogFile, changelogHash, docFile, docHash } from './paths';
import type { ChangelogMeta, DocMeta, DocsIndex } from './types';

export const DEFAULT_DOC = 'overview';

type Loaded<T> = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; value: T };

function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const read = () => setHash(window.location.hash);
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  return hash;
}

function useFragment(url: string | null): Loaded<string> {
  const [loaded, setLoaded] = useState<{ url: string | null; value: Loaded<string> }>({
    url: null,
    value: { state: 'loading' },
  });
  useEffect(() => {
    if (!url) return undefined;
    let current = true;
    loadFragment(url).then(
      (html) => current && setLoaded({ url, value: { state: 'ready', value: html } }),
      () => current && setLoaded({ url, value: { state: 'failed' } }),
    );
    return () => {
      current = false;
    };
  }, [url]);
  return loaded.url === url ? loaded.value : { state: 'loading' };
}

function Tree({
  index,
  current,
  onNavigate,
}: {
  index: DocsIndex;
  current: string;
  onNavigate: () => void;
}) {
  return (
    <nav id="docs-tree" className="docs-tree" aria-label="Docs">
      {index.groups.map((group) => (
        <section key={group.id} className="docs-tree-group">
          <h2 className="label">{group.title}</h2>
          <ul>
            {group.docs.map((doc) => (
              <li key={doc.slug}>
                <a href={docHash(doc.slug)} aria-current={doc.slug === current ? 'page' : undefined} onClick={onNavigate}>
                  {doc.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="docs-tree-group">
        <h2 className="label">Project</h2>
        <ul>
          <li>
            <a
              href={`#${CHANGELOG_SLUG}`}
              aria-current={current === CHANGELOG_SLUG ? 'page' : undefined}
              onClick={onNavigate}
            >
              {index.changelog.title}
            </a>
          </li>
        </ul>
      </section>
    </nav>
  );
}

function SourceLine({ path, tag, githubUrl }: { path: string; tag: string; githubUrl: string }) {
  return (
    <p className="docs-source mono">
      {path} · {tag} ·{' '}
      <a href={githubUrl} target="_blank" rel="noopener">
        view on GitHub ↗
      </a>
    </p>
  );
}

function Body({ loaded }: { loaded: Loaded<string> }) {
  if (loaded.state === 'loading') return <p className="docs-status text-faint">Loading…</p>;
  if (loaded.state === 'failed') {
    return <p className="docs-status">This page could not load. Check your connection and reload.</p>;
  }
  return <div className="docs-body" dangerouslySetInnerHTML={{ __html: loaded.value }} />;
}

function OnThisPage({ doc }: { doc: DocMeta }) {
  if (doc.toc.length === 0) return <aside className="docs-aside" aria-hidden="true" />;
  return (
    <aside className="docs-aside">
      <nav aria-label="On this page">
        <h2 className="label">On this page</h2>
        <ul>
          {doc.toc.map((entry) => (
            <li key={entry.id} className={`docs-toc-depth-${entry.depth}`}>
              <a href={`#${entry.id}`}>{entry.text}</a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

function Releases({ changelog, current }: { changelog: ChangelogMeta; current: string }) {
  return (
    <aside className="docs-aside docs-releases">
      <nav aria-label="Releases">
        <h2 className="label">Releases</h2>
        <ul>
          {changelog.versions.map((version) => (
            <li key={version.id}>
              <a href={changelogHash(version.id)} aria-current={version.id === current ? 'page' : undefined}>
                <span className="mono">{version.label}</span>
                {version.date ? <span className="docs-release-date">{version.date}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

function NewerOlder({ changelog, current }: { changelog: ChangelogMeta; current: string }) {
  const at = changelog.versions.findIndex((v) => v.id === current);
  const newer = changelog.versions[at - 1];
  const older = changelog.versions[at + 1];
  return (
    <nav className="docs-pager mono" aria-label="Newer and older releases">
      {newer ? <a href={changelogHash(newer.id)}>← Newer: {newer.label}</a> : <span />}
      {older ? <a href={changelogHash(older.id)}>Older: {older.label} →</a> : <span />}
    </nav>
  );
}

// The doc or release the address picks, with the file its HTML is in.
function pick(index: DocsIndex, location: DocsLocation) {
  if (location.kind === 'changelog') {
    const version = location.version ?? index.changelog.versions[0]!.id;
    return { kind: 'changelog' as const, version, url: changelogFile(version), section: null };
  }
  const doc = index.groups.flatMap((g) => g.docs).find((d) => d.slug === location.slug)!;
  return { kind: 'doc' as const, doc, url: docFile(doc.slug), section: location.section };
}

export function DocsView({ index }: { index: DocsIndex }) {
  const hash = useHash();
  const [treeOpen, setTreeOpen] = useState(false);
  const slugs = useMemo(() => new Set(index.groups.flatMap((g) => g.docs.map((d) => d.slug))), [index]);
  const versions = useMemo(() => new Set(index.changelog.versions.map((v) => v.id)), [index]);
  const location = parseDocsHash(hash, slugs, versions, DEFAULT_DOC);
  const shown = pick(index, location);
  const loaded = useFragment(shown.url);

  // Once the HTML is on the page, bring the heading or the top into view.
  useLayoutEffect(() => {
    if (loaded.state !== 'ready') return;
    const target = shown.section ? document.getElementById(shown.section) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [loaded.state, shown.url, shown.section]);

  const current = shown.kind === 'doc' ? shown.doc.slug : CHANGELOG_SLUG;
  return (
    <div className="docs-layout" data-tree-open={treeOpen ? '' : undefined}>
      <div className="docs-side">
        <SearchBox />
        <button
          type="button"
          className="btn docs-contents-button"
          aria-expanded={treeOpen}
          aria-controls="docs-tree"
          onClick={() => setTreeOpen((open) => !open)}
        >
          CONTENTS
        </button>
        <Tree index={index} current={current} onNavigate={() => setTreeOpen(false)} />
      </div>
      {shown.kind === 'doc' ? (
        <>
          <article className="docs-reading" data-doc={shown.doc.slug}>
            <SourceLine path={shown.doc.path} tag={index.ref} githubUrl={shown.doc.githubUrl} />
            <Body loaded={loaded} />
          </article>
          <OnThisPage doc={shown.doc} />
        </>
      ) : (
        <>
          <article className="docs-reading" data-doc={`${CHANGELOG_SLUG}/${shown.version}`}>
            <SourceLine path={index.changelog.path} tag={index.ref} githubUrl={index.changelog.githubUrl} />
            <NewerOlder changelog={index.changelog} current={shown.version} />
            <Body loaded={loaded} />
            <NewerOlder changelog={index.changelog} current={shown.version} />
          </article>
          <Releases changelog={index.changelog} current={shown.version} />
        </>
      )}
    </div>
  );
}

export function DocsPage() {
  const [index, setIndex] = useState<Loaded<DocsIndex>>({ state: 'loading' });
  useEffect(() => {
    loadIndex().then(
      (value) => setIndex({ state: 'ready', value }),
      () => setIndex({ state: 'failed' }),
    );
  }, []);
  return (
    <>
      <Nav active="docs" />
      <main className="container docs-page">
        {index.state === 'ready' ? (
          <DocsView index={index.value} />
        ) : index.state === 'failed' ? (
          <p className="docs-status">The docs could not load. Check your connection and reload.</p>
        ) : (
          <p className="docs-status text-faint">Loading the docs…</p>
        )}
      </main>
      <Footer />
    </>
  );
}
