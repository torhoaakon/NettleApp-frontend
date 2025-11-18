import React, { useState, useEffect } from 'react';
import TagSelector from './TagSelector';
import './EditEntryForm.css';
import FormBox from './FormBox';

const API_BASE = process.env.REACT_APP_API_BASE_URL;

function EditEntryForm({ entry, onClose, onSuccess }) {
  console.log(entry);


  const [name, setName] = useState(entry.name);
  const [description, setDescription] = useState(entry.description);
  const [owner, setOwner] = useState(entry.owner);
  const [tags, setTags] = useState(entry.tags || []);
  const [allTags, setAllTags] = useState([]);
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(entry.image_url || null);
  const [originalFilename, setOriginalFilename] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/tags`)
      .then(res => res.json())
      .then(data => setAllTags(data.all_tags || data));
  }, []);

  const toggleTag = (tag) => {
    setTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const resizeImage = (file, maxSize) => {
    return new Promise((resolve) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const reader = new FileReader();

      reader.onload = (e) => (img.src = e.target.result);

      img.onload = () => {
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const width = img.width * scale;
        const height = img.height * scale;

        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg', 0.85);
      };

      reader.readAsDataURL(file);
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setOriginalFilename(file.name);
    const resized = await resizeImage(file, 1024);
    setImage(resized);
    setPreviewUrl(URL.createObjectURL(resized));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('owner', owner);
    tags.forEach(tag => formData.append('tags', tag));
    if (image) {
      formData.append('image', image, originalFilename);
    }

    try {
      const res = await fetch(`${API_BASE}/entry/${entry.id}`, {
        method: 'PUT',
        body: formData
      });

      if (res.ok) {
        onSuccess('Entry updated.');
      } else {
        const err = await res.text();
        alert(`Update failed: ${err}`);
      }
    } catch (err) {
      alert(`Update error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this entry?')) return;

    try {
      const res = await fetch(`${API_BASE}/entry/${entry.id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        onSuccess('Entry deleted.');
      } else {
        const err = await res.text();
        alert(`Delete failed: ${err}`);
      }
    } catch (err) {
      alert(`Delete error: ${err.message}`);
    }
  };

  return (
    <FormBox onClose={onClose}>


      <h2>Edit Entry</h2>
      <form onSubmit={handleSubmit}>
        <label>Title:</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} required />

        <label>Description:</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} rows="4" required />

        <label>Owner:</label>
        <input type="text" value={owner} onChange={e => setOwner(e.target.value)} required />

        <label>Tags:</label>
        <TagSelector tags={allTags} selectedTags={tags} onToggleTag={toggleTag} />

        <label>Change Image:</label>
        <input type="file" accept="image/*" onChange={handleImageChange} />
        {previewUrl && <img src={previewUrl} alt="preview" style={{ maxWidth: '100%', marginTop: '10px' }} />}

        <div className="button-row">
          <button type="submit" disabled={submitting}>Save Changes</button>
          <button type="button" className="delete-button" onClick={handleDelete}>Delete Entry</button>
        </div>
      </form>
    </FormBox>
  );
}

export default EditEntryForm;
