import React, { useEffect, useState } from 'react';

export default function FormBox({ onClose, children }) {
    const [isOpen, setIsOpen] = useState(true);
    const handleClose = () => {
        setIsOpen(false);
        onClose();
    };

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                handleClose();
            }
        };
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    if (!isOpen) return null;

    return (
        <div className="flex items-center justify-center">
            <div className="relative w-full max-w-xl rounded-xl bg-surface p-6 shadow-lg ring-1 ring-border/80">
                <button
                  className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-border/70 focus:outline-none focus:ring-2 focus:ring-primary"
                  onClick={onClose}
                  aria-label="Cancel"
                  type="button"
                >
                    <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ verticalAlign: "middle" }}
                        >
                          <line x1="19" y1="12" x2="5" y2="12" />
                          <polyline points="12 19 5 12 12 5" />
                        </svg>
                </button>

                {children}
            </div>
        </div>
    );
}

const resizeImage = (file, maxSize) =>
    new Promise((resolve) => {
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
            }, 'image/jpeg', 0.85);
        };

        reader.readAsDataURL(file);
    });

export function useImageField(initialPreview = null, maxSize = 1024) {
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(initialPreview);
    const [originalFilename, setOriginalFilename] = useState(null);

    const handleFileChange = async (e) => {
        const selected = e.target.files?.[0];
        if (!selected) return;
        setOriginalFilename(selected.name);
        const resized = await resizeImage(selected, maxSize);
        setFile(resized);
        setPreviewUrl(URL.createObjectURL(resized));
    };

    return { file, previewUrl, originalFilename, handleFileChange };
}

export function TextField({
    label,
    id,
    value,
    onChange,
    type = 'text',
    required = false,
    rows = 3,
    placeholder = '',
}) {
    const inputClasses =
        "w-full rounded-lg border border-border/80 bg-white px-3 py-2 text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40";

    return (
        <div className="space-y-2">
            {label && (
                <label htmlFor={id} className="block text-sm font-semibold text-muted">
                    {label}
                </label>
            )}
            {type === 'textarea' ? (
                <textarea
                    id={id}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    rows={rows}
                    required={required}
                    placeholder={placeholder}
                    className={inputClasses}
                />
            ) : (
                <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    required={required}
                    placeholder={placeholder}
                    className={inputClasses}
                />
            )}
        </div>
    );
}

export function FormHeading({ children }) {
    return (
        <h2 className="mb-4 text-center text-xl font-semibold text-muted">
            {children}
        </h2>
    );
}

export function AudienceSelector({ options, selected, onToggle }) {
    return (
        <div className="flex flex-wrap gap-3">
            {options.map((audience) => (
                <label key={audience} className="flex items-center gap-2 text-sm text-muted">
                    <input
                        type="checkbox"
                        checked={selected.includes(audience)}
                        onChange={() => onToggle(audience)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                    />
                    {audience}
                </label>
            ))}
        </div>
    );
}

export function ImageUpload({ id, label, onChange, previewUrl }) {
    return (
        <div className="space-y-2">
            {label && (
                <label htmlFor={id} className="block text-sm font-semibold text-muted">
                    {label}
                </label>
            )}
            <input
                type="file"
                id={id}
                name={id}
                accept="image/*"
                capture="environment"
                onChange={onChange}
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
    );
}
