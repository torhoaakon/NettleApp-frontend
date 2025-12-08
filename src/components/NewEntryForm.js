import React, { useEffect, useState } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import TagSelector from '../components/TagSelector';
import FormBox, { AudienceSelector, FormHeading, ImageUpload, TextField, useImageField } from './FormBox';
import { AUDIENCE_OPTIONS, DEFAULT_AUDIENCE, apiFetch, fetchJson } from '../api/client';

function NewEntryFrom({ onClose, onSuccess }) {
  const { getAccessTokenSilently } = useAuth0();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { file: image, previewUrl, originalFilename, handleFileChange } = useImageField(null, 1024);

  const [allTags, setAllTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [audienceIds, setAudienceIds] = useState([DEFAULT_AUDIENCE]);

  // Get available tags on mount
  useEffect(() => {
    let isMounted = true;
    fetchJson(getAccessTokenSilently, '/tags')
      .then((data) => {
        if (!isMounted) return;
        setAllTags(data.tags || data);
      })
      .catch((error) => {
        console.error('Failed to load tags', error);
      });
    return () => {
      isMounted = false;
    };
  }, [getAccessTokenSilently]);

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const toggleAudience = (audience) => {
    setAudienceIds((prev) =>
      prev.includes(audience)
        ? prev.filter((id) => id !== audience)
        : [...prev, audience]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name,
      description,
      audience_ids: audienceIds.length ? audienceIds : [DEFAULT_AUDIENCE],
      tags: selectedTags,
    };

    const formData = new FormData();
    formData.append('json', JSON.stringify(payload));
    if (image) {
      formData.append('icon', image, originalFilename || image.name);
    }

    try {
      await apiFetch(getAccessTokenSilently, '/entries/new', {
        method: 'PUT',
        body: formData,
      });
      onSuccess('Your entry was successfully submitted.');
      onClose();
    } catch (error) {
      console.error('Upload failed', error);
      alert('Upload failed. Please try again.');
    }
  };

  return (
    <FormBox onClose={onClose}>
      <FormHeading>Add New Entry</FormHeading>
      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-4">
        <TextField
          label="Title"
          id="name"
          value={name}
          onChange={setName}
          required
        />

        <TextField
          label="Description"
          id="description"
          type="textarea"
          rows={4}
          value={description}
          onChange={setDescription}
          required
        />

        <div className="space-y-2">
          <label htmlFor="audiences" className="block text-sm font-semibold text-muted">Audiences</label>
          <AudienceSelector
            options={AUDIENCE_OPTIONS}
            selected={audienceIds}
            onToggle={toggleAudience}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="tags" className="block text-sm font-semibold text-muted">Select Tags</label>
          <TagSelector
            tags={allTags}
            selectedTags={selectedTags}
            onToggleTag={toggleTag}
          />
        </div>

        <ImageUpload
          id="image"
          label="Take or Upload a photo"
          onChange={handleFileChange}
          previewUrl={previewUrl}
        />

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 active:brightness-90"
          >
            Submit Entry
          </button>
        </div>
      </form>
    </FormBox>
  );
}

export default NewEntryFrom;
