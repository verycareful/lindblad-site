// Loads the docs content the build wrote under docs-content/. Each file is
// asked for once per visit.
import MiniSearch from 'minisearch';
import { CONTENT_URL, INDEX_FILE, SEARCH_FILE } from './paths';
import { SEARCH_OPTIONS, type DocsIndex, type SearchDoc, type SearchHit } from './types';

const cache = new Map<string, Promise<string>>();

function fetchText(url: string): Promise<string> {
  let pending = cache.get(url);
  if (!pending) {
    pending = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`${url} answered ${response.status}`);
      return response.text();
    });
    pending.catch(() => cache.delete(url));
    cache.set(url, pending);
  }
  return pending;
}

export function loadIndex(): Promise<DocsIndex> {
  return fetchText(`${CONTENT_URL}${INDEX_FILE}`).then((text) => JSON.parse(text) as DocsIndex);
}

export function loadFragment(url: string): Promise<string> {
  return fetchText(url);
}

const MIN_QUERY = 2;
const MAX_RESULTS = 8;

let searchIndex: Promise<MiniSearch<SearchDoc>> | null = null;

function loadSearch(): Promise<MiniSearch<SearchDoc>> {
  searchIndex ??= fetchText(`${CONTENT_URL}${SEARCH_FILE}`).then((text) =>
    MiniSearch.loadJSON<SearchDoc>(text, SEARCH_OPTIONS),
  );
  searchIndex.catch(() => (searchIndex = null));
  return searchIndex;
}

// The best few docs and releases for a query. A query shorter than two
// characters finds nothing.
export async function searchDocs(query: string): Promise<SearchHit[]> {
  if (query.trim().length < MIN_QUERY) return [];
  const index = await loadSearch();
  return (index.search(query) as unknown as SearchHit[]).slice(0, MAX_RESULTS);
}

export function isSearchable(query: string): boolean {
  return query.trim().length >= MIN_QUERY;
}
