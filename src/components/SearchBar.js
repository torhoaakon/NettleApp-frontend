import React from "react";
import "./SearchBar.css";

const SearchBar = ({ search, setSearch, onSearch }) => (
  <form onSubmit={onSearch} className="search-bar-widget">
    <input
      type="text"
      name="search"
      placeholder="Search entries..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="filter-input"
    />
    <button type="submit" className="filter-button" aria-label="Search">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="11" cy="11" r="7" stroke="#fff" strokeWidth="2"/>
        <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    </button>
  </form>
);

export default SearchBar;
