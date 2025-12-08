import React, { useState, useEffect } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import TagSelector from './TagSelector';
import FormBox, { AudienceSelector, FormHeading, ImageUpload, TextField, useImageField } from './FormBox';
import { AUDIENCE_OPTIONS, DEFAULT_AUDIENCE, apiFetch, fetchJson } from '../api/client';

function EditEntryForm({ entry, onClose, onSuccess }) {
  const { getAccessTokenSilently } = useAuth0();

  const [name, setName] = useState(entry.name);
  const [description, setDescription] = useState(entry.description);
  const [tags, setTags] = useState(entry.tags || []);
  const [audiences, setAudiences] = useState(entry.audience_ids?.length ? entry.audience_ids : [DEFAULT_AUDIENCE]);
  const [allTags, setAllTags] = useState([]);
  const { file: image, previewUrl, originalFilename, handleFileChange } = useImageField(entry.image_url || null, 1024);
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


      <FormHeading>Edit Entry</FormHeading>
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          label="Title"
          id="edit-name"
          value={name}
          onChange={setName}
          required
        />

        <TextField
          label="Description"
          id="edit-description"
          type="textarea"
          rows={4}
          value={description}
          onChange={setDescription}
          required
        />

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-muted">Audiences</label>
          <AudienceSelector
            options={AUDIENCE_OPTIONS}
            selected={audiences}
            onToggle={toggleAudience}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-muted">Tags</label>
          <TagSelector tags={allTags} selectedTags={tags} onToggleTag={toggleTag} />
        </div>

        <ImageUpload
          id="edit-image"
          label="Change Image"
          onChange={handleFileChange}
          previewUrl={previewUrl}
        />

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
