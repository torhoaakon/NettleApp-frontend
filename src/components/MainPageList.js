import React, { useCallback, useEffect, useState } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import TagSelector from './TagSelector';
import SearchBar from './SearchBar';
import { fetchJson, normalizeEntry } from '../api/client';

function MainPageList({ navigateTo, setTopBarWidget, isAdmin }) {
  const { getAccessTokenSilently } = useAuth0();
  const [search, setSearch] = useState('');
  const [entries, setEntries] = useState([]);
  const [allTags, setAllTags] = useState([]);

  const [selectedTags, setSelectedTags] = useState([]);
  // const [page, setPage] = useState(1);
  // const [totalPages, setTotalPages] = useState(1);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const fetchEntries = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) {
        params.set('search', search.trim());
      }
      params.set('sort', 'updated');
      params.set('direction', 'desc');
      if (selectedTags.length) {
        params.set('tags', selectedTags.join(','));
      }
      const query = params.toString();
      const data = await fetchJson(
        getAccessTokenSilently,
        `/entries${query ? `?${query}` : ''}`,
      );
      const rawEntries = Array.isArray(data?.entries) ? data.entries : data;
      setEntries((rawEntries || []).map(normalizeEntry));
      setAllTags(data?.all_tags || data?.tags || []);
    } catch (error) {
      console.error('Failed to load entries', error);
    }
  }, [search, selectedTags, getAccessTokenSilently]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const handleSearchSubmit = useCallback((e) => {
    e.preventDefault();
    fetchEntries();
  }, [fetchEntries]);

  useEffect(() => {
    setTopBarWidget(
      <SearchBar
        search={search}
        setSearch={setSearch}
        onSearch={handleSearchSubmit}
      />
    );
  }, [search, setSearch, handleSearchSubmit, setTopBarWidget]);

  return (
    <div className="min-h-screen bg-bg px-4 pb-10 pt-6">
      <form
        onSubmit={handleSearchSubmit}
        className="mx-auto flex max-w-5xl flex-col gap-4 rounded-lg bg-surface/80 p-4 shadow-sm ring-1 ring-border/60 backdrop-blur"
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo({ type: 'new' })}
            className="new-entry-button inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 active:brightness-90"
          >
            <span className="text-lg leading-none">＋</span>
            <span>New Entry</span>
          </button>
          {isAdmin && (
            <button
              type="button"
              className="new-entry-button inline-flex items-center gap-2 rounded-md border border-transparent bg-secondary px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 active:brightness-90"
              onClick={() => navigateTo({ type: 'adminRoles' })}
            >
              Manage Roles
            </button>
          )}
        </div>

        <TagSelector
          tags={allTags}
          selectedTags={selectedTags}
          onToggleTag={toggleTag}
        />
      </form>

      <div className="mx-auto mt-6 flex max-w-5xl flex-col gap-4">
        {entries.map((entry) => (
          <article
            key={entry.id}
            className="rounded-xl border border-border/80 bg-surface p-4 shadow-sm"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <div className="flex-1 space-y-2">
                <div className="text-lg font-semibold text-muted">
                  <a
                    href="#"
                    className="text-primary hover:underline"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ type: 'editEntry', entry: entry });
                    }}
                  >
                    {entry.name}
                  </a>
                </div>
                <div className="text-sm text-muted/80">
                  Posted by <span className="font-semibold">{entry.owner}</span>{' '}
                  on <span className="font-medium">{entry.time_added}</span>
                </div>
                <div className="text-base text-muted/90">{entry.description}</div>
              </div>
              {entry.image_url && (
                <div className="shrink-0">
                  <img
                    src={entry.image_url}
                    alt={entry.name}
                    className="h-24 w-24 rounded-lg object-cover shadow-sm"
                  />
                </div>
              )}
            </div>
            {entry.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted/80">
                <span className="font-semibold text-muted">Tags:</span>
                {entry.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-border/60 px-3 py-1 text-xs font-semibold text-muted/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export default MainPageList;
