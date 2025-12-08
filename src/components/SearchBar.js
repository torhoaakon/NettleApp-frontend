import React from "react";

const SearchBar = ({ search, setSearch, onSearch }) => (
  <form
    onSubmit={onSearch}
    className="flex w-full max-w-sm items-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-border/70"
  >
    <input
      type="text"
      name="search"
      placeholder="Search entries..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="filter-input flex-1 border-none bg-transparent px-4 py-2 text-sm text-muted focus:outline-none"
    />
    <button
      type="submit"
      className="filter-button flex h-10 w-10 items-center justify-center bg-primary text-white transition hover:brightness-95 active:brightness-90"
      aria-label="Search"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
        <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    </button>
  </form>
);

export default SearchBar;
