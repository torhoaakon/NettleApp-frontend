import React from 'react';
import './TagSelector.css';

function TagSelector({ tags, selectedTags, onToggleTag }) {
  return (
    <div className="tag-filter-container">
      {tags.map(tag => (
        <span
          key={tag}
          className={`tag-filter ${selectedTags.includes(tag) ? 'selected' : ''}`}
          onClick={() => onToggleTag(tag)}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export default TagSelector;
