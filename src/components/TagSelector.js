import React from 'react';

function TagSelector({ tags, selectedTags, onToggleTag }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {tags.map(tag => (
        <span
          key={tag}
          className={`inline-flex cursor-pointer select-none items-center rounded-full border-2 px-3 py-1 text-sm font-semibold transition ${
            selectedTags.includes(tag)
              ? 'border-primary bg-primary text-white shadow-sm'
              : 'border-transparent bg-border/60 text-muted hover:border-primary/70 hover:bg-border/80'
          }`}
          onClick={() => onToggleTag(tag)}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export default TagSelector;
