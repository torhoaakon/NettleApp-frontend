import React, { useCallback, useEffect, useState } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import TagSelector from './TagSelector';
import './MainPageList.css';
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
    <div className="index-page">

      <form onSubmit={handleSearchSubmit} className="filter-form">
        <button
          type="button"
          onClick={() => navigateTo({ type: 'new' })}
          className="new-entry-button inline-flex items-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:bg-emerald-800"
        >
          <span className="text-lg leading-none">＋</span>
          <span>New Entry</span>
        </button>
        {isAdmin && (
          <button
            type="button"
            className="new-entry-button"
            onClick={() => navigateTo({ type: 'adminRoles' })}
            style={{ marginLeft: '8px' }}
          >
            Manage Roles
          </button>
        )}

        <TagSelector
          tags={allTags}
          selectedTags={selectedTags}
          onToggleTag={toggleTag}
        />
      </form>

      <div className="forum-container">
        {entries.map(entry => (
          <div key={entry.id} className="entry">
            <div className="entry-body">
              <div className="entry-text">
                <div className="entry-title">
                  <a href="#" onClick={(e) => {
                    e.preventDefault();
                    navigateTo({ type: 'editEntry', entry: entry });
                  }}>{entry.name}</a>
                </div>
                <div className="entry-meta">
                  Posted by <strong>{entry.owner}</strong> on {entry.time_added}
                </div>
                <div className="entry-content">
                  {entry.description}
                </div>
              </div>
              {entry.image_url && (
                <div className="entry-image">
                  <img src={entry.image_url} />
                </div>
              )}
            </div>
            <div className="entry-tags">
              Tags:
              {entry.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MainPageList;
