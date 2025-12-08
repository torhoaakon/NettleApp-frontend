import React, { useEffect, useState } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import TagSelector from '../components/TagSelector';
import FormBox from './FormBox';
import { AUDIENCE_OPTIONS, DEFAULT_AUDIENCE, apiFetch, fetchJson } from '../api/client';

function NewEntryFrom({ onClose, onSuccess }) {
  const { getAccessTokenSilently } = useAuth0();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [originalFilename, setOriginalFilename] = useState(null);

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

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setOriginalFilename(file.name);

    const resized = await resizeImage(file, 1024);
    setImage(resized);

    const preview = URL.createObjectURL(resized);
    setPreviewUrl(preview);
  };

  const resizeImage = (file, maxSize) => {
    return new Promise((resolve) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const reader = new FileReader();

      reader.onload = (e) => {
        img.src = e.target.result;
      };

      img.onload = () => {
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const width = img.width * scale;
        const height = img.height * scale;

        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg', 0.85); // use JPEG and reasonable quality
      };

      reader.readAsDataURL(file);
    });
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
      <h2 className="mb-4 text-center text-xl font-semibold text-muted">Add New Entry</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-semibold text-muted">Title</label>
          <input
            type="text"
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-lg border border-border/80 bg-white px-3 py-2 text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="block text-sm font-semibold text-muted">Description</label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="w-full rounded-lg border border-border/80 bg-white px-3 py-2 text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="audiences" className="block text-sm font-semibold text-muted">Audiences</label>
          <div className="flex flex-wrap gap-3">
            {AUDIENCE_OPTIONS.map((audience) => (
              <label key={audience} className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={audienceIds.includes(audience)}
                  onChange={() => toggleAudience(audience)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                />
                {audience}
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="tags" className="block text-sm font-semibold text-muted">Select Tags</label>
          <TagSelector
            tags={allTags}
            selectedTags={selectedTags}
            onToggleTag={toggleTag}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="image" className="block text-sm font-semibold text-muted">Take or Upload a photo</label>
          <input
            type="file"
            id="image"
            name="image"
            accept="image/*"
            capture="environment"
            onChange={handleImageChange}
            className="w-full text-sm text-muted"
          />
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Preview"
              className="mt-2 max-h-40 w-full rounded-lg object-cover shadow-sm"
            />
          )}
        </div>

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
