// The docs page's data, as tools/docs/build.ts writes it under docs-content/
// and the page reads it back.
import type { Options } from 'minisearch';

export type TocEntry = { id: string; text: string; depth: 2 | 3 };

export type DocMeta = {
  slug: string;
  title: string;
  // The file's path in the Lindblad repository.
  path: string;
  githubUrl: string;
  toc: TocEntry[];
};

export type DocsGroup = { id: string; title: string; docs: DocMeta[] };

// One release in the changelog. id is safe in a file name and an address;
// label is the heading as the changelog writes it.
export type ChangelogVersion = { id: string; label: string; date: string };

export type ChangelogMeta = {
  title: string;
  path: string;
  githubUrl: string;
  // Newest first, as the changelog lists them.
  versions: ChangelogVersion[];
};

export type DocsIndex = {
  // owner/name of the repository and the tag the docs were taken from.
  repo: string;
  ref: string;
  groups: DocsGroup[];
  changelog: ChangelogMeta;
};

export type SearchDoc = { id: string; title: string; group: string; text: string };
export type SearchHit = { id: string; title: string; group: string };

// The build makes the search index with these options and the page loads it
// with the same ones, as MiniSearch requires.
export const SEARCH_OPTIONS: Options<SearchDoc> = {
  fields: ['title', 'text'],
  storeFields: ['title', 'group'],
  searchOptions: { boost: { title: 3 }, prefix: true, fuzzy: 0.15 },
};
