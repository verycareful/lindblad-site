// The docs page's address. #<slug> opens a doc, and the slug joined to a
// heading id by SECTION_SEPARATOR opens that section of it: the whole value is
// the heading element's own id. #changelog opens the newest release in the
// changelog and #changelog/<version id> one release. Anything else opens the
// default doc.
import { CHANGELOG_SLUG, SECTION_SEPARATOR, VERSION_SEPARATOR } from './paths';

export type DocsLocation =
  | { kind: 'doc'; slug: string; section: string | null }
  | { kind: 'changelog'; version: string | null };

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseDocsHash(
  hash: string,
  slugs: ReadonlySet<string>,
  versions: ReadonlySet<string>,
  fallback: string,
): DocsLocation {
  const value = decode(hash.replace(/^#/, ''));
  if (value === CHANGELOG_SLUG) return { kind: 'changelog', version: null };
  const versionPrefix = `${CHANGELOG_SLUG}${VERSION_SEPARATOR}`;
  if (value.startsWith(versionPrefix)) {
    const version = value.slice(versionPrefix.length);
    return { kind: 'changelog', version: versions.has(version) ? version : null };
  }
  if (slugs.has(value)) return { kind: 'doc', slug: value, section: null };
  const cut = value.indexOf(SECTION_SEPARATOR);
  if (cut > 0) {
    const slug = value.slice(0, cut);
    if (slugs.has(slug) && value.length > cut + SECTION_SEPARATOR.length) {
      return { kind: 'doc', slug, section: value };
    }
  }
  return { kind: 'doc', slug: fallback, section: null };
}
