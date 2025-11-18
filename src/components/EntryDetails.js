import React from 'react';

function EntryDetails({ entry, onClose }) {
  return (
    <div className="entry-detail-modal">
      <button onClick={onClose}>×</button>
      <h2>{entry.name}</h2>
      <p><strong>By:</strong> {entry.owner}</p>
      <p>{entry.description}</p>
      {entry.image_url && <img src={entry.image_url} alt="entry" />}
      <div>
        {entry.tags.map(tag => (
          <span className="tag" key={tag}>{tag}</span>
        ))}
      </div>
    </div>
  );
}

export default EntryDetails;
