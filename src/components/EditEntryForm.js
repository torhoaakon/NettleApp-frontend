import React, { useState, useEffect } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import TagSelector from './TagSelector';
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
      .then((data) => setAllTags(data.tags || data))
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


      <h2 className="mb-4 text-center text-xl font-semibold text-muted">Edit Entry</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-muted">Title</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            className="w-full rounded-lg border border-border/80 bg-white px-3 py-2 text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-muted">Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows="4"
            required
            className="w-full rounded-lg border border-border/80 bg-white px-3 py-2 text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-muted">Audiences</label>
          <div className="flex flex-wrap gap-3">
            {AUDIENCE_OPTIONS.map((audience) => (
              <label key={audience} className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={audiences.includes(audience)}
                  onChange={() => toggleAudience(audience)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                {audience}
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-muted">Tags</label>
          <TagSelector tags={allTags} selectedTags={tags} onToggleTag={toggleTag} />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-muted">Change Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full text-sm text-muted"
          />
          {previewUrl && (
            <img
              src={previewUrl}
              alt="preview"
              className="mt-2 max-h-40 w-full rounded-lg object-cover shadow-sm"
            />
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 active:brightness-90 disabled:opacity-60 sm:w-auto"
          >
            Save Changes
          </button>
          <button
            type="button"
            className="inline-flex w-full items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 active:bg-red-800 sm:w-auto"
            onClick={handleDelete}
          >
            Delete Entry
          </button>
        </div>
      </form>
    </FormBox>
  );
}

export default EditEntryForm;
