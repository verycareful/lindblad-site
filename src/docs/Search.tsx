// Search over every doc and changelog release. The index loads on the first
// search, not with the page. Enter opens the first result.
import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import { isSearchable, searchDocs } from './content';
import type { SearchHit } from './types';

export function Search() {
  const [query, setQuery] = useState('');
  // The hits for the query they belong to, so an answer still on its way
  // never reads as no results.
  const [result, setResult] = useState<{ query: string; hits: SearchHit[] }>({ query: '', hits: [] });
  const [failed, setFailed] = useState(false);
  const inputId = useId();
  const listId = useId();

  useEffect(() => {
    let current = true;
    searchDocs(query).then(
      (found) => {
        if (!current) return;
        setResult({ query, hits: found });
        setFailed(false);
      },
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [query]);

  function open(id: string) {
    setQuery('');
    window.location.hash = id;
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && hits[0]) {
      event.preventDefault();
      open(hits[0].id);
    } else if (event.key === 'Escape') {
      setQuery('');
    }
  }

  const searched = isSearchable(query);
  const answered = result.query === query;
  const hits = answered ? result.hits : [];
  return (
    <div className="docs-search" role="search">
      <label className="visually-hidden" htmlFor={inputId}>
        Search the docs
      </label>
      <input
        id={inputId}
        type="search"
        placeholder="Search the docs"
        autoComplete="off"
        spellCheck={false}
        value={query}
        aria-controls={listId}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} className="docs-search-results" aria-label="Search results" hidden={!searched || hits.length === 0}>
        {hits.map((hit) => (
          <li key={hit.id}>
            <a href={`#${hit.id}`} onClick={() => setQuery('')}>
              <span className="docs-search-title">{hit.title}</span>
              <span className="docs-search-group">{hit.group}</span>
            </a>
          </li>
        ))}
      </ul>
      {searched && failed ? <p className="docs-search-empty">Search could not load. Try again.</p> : null}
      {searched && answered && !failed && hits.length === 0 ? <p className="docs-search-empty">No doc mentions that.</p> : null}
    </div>
  );
}
