import React, { useState, useEffect } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import TagSelector from './TagSelector';
import './EditEntryForm.css';
import FormBox from './FormBox';
import { AUDIENCE_OPTIONS, DEFAULT_AUDIENCE, apiFetch, fetchJson } from '../api/client';

function EditEntryForm({ entry, onClose, onSuccess }) {
  const { getAccessTokenSilently } = useAuth0();

  const [name, setName] = useState(entry.name);
  const [description, setDescription] = useState(entry.description);
  const [tags, setTags] = useState(entry.tags || []);
  const [audiences, setAudiences] = useState(entry.audience_ids?.length ? entry.audience_ids : [DEFAULT_AUDIENCE]);
  const [allTags, setAllTags] = useState([]);
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(entry.image_url || null);
  const [originalFilename, setOriginalFilename] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchJson(getAccessTokenSilently, '/tags')
      .then((data) => setAllTags(data.all_tags || data))
      .catch((error) => console.error('Failed to load tags', error));
  }, [getAccessTokenSilently]);

  const toggleTag = (tag) => {
    setTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const toggleAudience = (audience) => {
    setAudiences((prev) =>
      prev.includes(audience)
        ? prev.filter((value) => value !== audience)
        : [...prev, audience]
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

    const payload = {
      name,
      description,
      audience_ids: audiences.length ? audiences : [DEFAULT_AUDIENCE],
      tags,
    };

    const formData = new FormData();
    formData.append('json', JSON.stringify(payload));
    if (image) {
      formData.append('icon', image, originalFilename || image.name);
    }

    try {
      await apiFetch(getAccessTokenSilently, `/entries/update/${entry.id}`, {
        method: 'PUT',
        body: formData,
      });
      onSuccess('Entry updated.');
    } catch (err) {
      alert(`Update error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this entry?')) return;

    try {
      await apiFetch(getAccessTokenSilently, `/entries/${entry.id}`, {
        method: 'DELETE',
      });
      onSuccess('Entry deleted.');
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

        <label>Audiences:</label>
        <div className="audience-selector">
          {AUDIENCE_OPTIONS.map((audience) => (
            <label key={audience} className="audience-option">
              <input
                type="checkbox"
                checked={audiences.includes(audience)}
                onChange={() => toggleAudience(audience)}
              />
              {audience}
            </label>
          ))}
        </div>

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
