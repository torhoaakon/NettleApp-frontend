import React, { useCallback, useEffect, useState } from 'react';
import TagSelector from './TagSelector';
import './MainPageList.css'
import SearchBar from './SearchBar';


const API_BASE = process.env.REACT_APP_API_BASE_URL;

function MainPageList({ setViewState, setTopBarWidget }) {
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

  const fetchEntries = useCallback(() => {
    const params = new URLSearchParams({
      search,
      tags: selectedTags.join(',')
    });

    fetch(`${API_BASE}/entries?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        setEntries(data.entries);
        setAllTags(data.all_tags);
      });
  }, [search, selectedTags]);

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
        <a onClick={() => setViewState({ type: 'new' })} className="new-entry-button">+ New Entry</a>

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
                    setViewState({ type: 'editEntry', entry: entry });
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
