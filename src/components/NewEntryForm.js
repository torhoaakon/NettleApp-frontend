import React, { useEffect, useState } from 'react';
import TagSelector from '../components/TagSelector';

import FormBox from './FormBox';

const API_BASE = process.env.REACT_APP_API_BASE_URL;

function NewEntryFrom({ onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState('');
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [originalFilename, setOriginalFilename] = useState(null);

  const [allTags, setAllTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);

  // Get available tags on mount
  useEffect(() => {
    fetch(`${API_BASE}/tags`)
      .then(res => {
        console.log(res);

        return res.json()
      })
      .then(data => {
        setAllTags(data.all_tags || data);
      });
  }, []);

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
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

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('owner', owner);
    selectedTags.forEach(tag => formData.append('tags', tag));
    if (image) {
      formData.append('image', image, originalFilename);
    }

    // Trigger upload in background
    fetch(`${API_BASE}/submit_entry`, {
      method: 'POST',
      body: formData,
    }).then(res => {
      if (res.ok) {
        onSuccess('Your entry was successfully submitted.');
      } else {
        console.log('Upload failed.');
      }
    }).catch(() => {
      console.log('Upload failed due to network error.');
    });

    onClose();
  };

  return (
    <FormBox onClose={onClose}>
          <h2>Add New Entry</h2>
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <label htmlFor="name">Title:</label>
            <input type="text" id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} required />

            <label htmlFor="description">Description:</label>
            <textarea id="description" name="description" rows="4" value={description} onChange={(e) => setDescription(e.target.value)} required />

            <label htmlFor="owner">Your Name:</label>
            <input type="text" id="owner" name="owner" value={owner} onChange={(e) => setOwner(e.target.value)} required />


            <label htmlFor="tags">Select Tags:</label>
            <TagSelector
              tags={allTags}
              selectedTags={selectedTags}
              onToggleTag={toggleTag}
            />

            <label htmlFor="image">Take or Upload a photo:</label>
            <input type="file" id="image" name="image" accept="image/*" capture="environment" onChange={handleImageChange} />

            {previewUrl && <img src={previewUrl} alt="Preview" style={{ maxWidth: '100%', marginTop: '10px' }} />}

            <button type="submit">Submit Entry</button>
          </form>
    </FormBox>
  );
}

export default NewEntryFrom;
