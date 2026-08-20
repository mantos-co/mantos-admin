'use client';

import { useRef, useState } from 'react';
import { ApiError, uploadImage } from '@/lib/api';

export default function ImageUploadField({
  label,
  hint,
  value,
  onChange,
  aspectRatio = '16 / 9',
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (url: string) => void;
  aspectRatio?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="admin-field">
      <label>{label}</label>
      {value && (
        <div
          style={{
            maxWidth: 320,
            aspectRatio,
            borderRadius: 10,
            border: '1px solid var(--border)',
            overflow: 'hidden',
            marginBottom: 10,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
      )}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          disabled={uploading}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {value && (
          <button type="button" className="admin-btn admin-btn-danger" onClick={() => onChange('')}>
            Remove
          </button>
        )}
        {uploading && <span className="admin-hint">Uploading…</span>}
      </div>
      {hint && <span className="admin-hint">{hint}</span>}
      {error && <div className="admin-error">{error}</div>}
    </div>
  );
}
