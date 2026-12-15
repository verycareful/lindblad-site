// Where the build puts the docs content, relative to docs.html, and the
// addresses the docs page answers to.
export const CONTENT_URL = 'docs-content/';
export const INDEX_FILE = 'index.json';
export const SEARCH_FILE = 'search.json';

export const CHANGELOG_SLUG = 'changelog';
export const SECTION_SEPARATOR = '--';
export const VERSION_SEPARATOR = '/';

export function docFile(slug: string): string {
  return `${CONTENT_URL}doc/${slug}.html`;
}

export function changelogFile(versionId: string): string {
  return `${CONTENT_URL}changelog/${versionId}.html`;
}

export function docHash(slug: string, headingId?: string): string {
  return `#${slug}${headingId ? `${SECTION_SEPARATOR}${headingId}` : ''}`;
}

export function changelogHash(versionId: string): string {
  return `#${CHANGELOG_SLUG}${VERSION_SEPARATOR}${versionId}`;
}
