'use client';

import { useRef, useState } from 'react';

interface ImageFieldProps {
  name: string;
  initialValue?: string;
  alt?: string;
}

/** Cover image input: paste a URL or upload straight to Supabase Storage. */
export default function ImageField({ name, initialValue = '', alt = '' }: ImageFieldProps) {
  const [value, setValue] = useState(initialValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('alt', alt);
      const res = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await res.json();
      if (res.ok && data.ok) {
        setValue(data.url);
      } else {
        setError(data.error || 'Upload failed.');
      }
    } catch {
      setError('Upload failed. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="image-field">
      <div
        className="preview"
        style={value ? { backgroundImage: `url("${value.replace(/"/g, '%22')}")` } : undefined}
        aria-hidden="true"
      />
      <div className="controls">
        <input
          className="input"
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="https://…/cover.jpg or upload an image"
        />
        <div className="row">
          <button type="button" className="btn btn--outline btn--sm" onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? 'Uploading…' : 'Upload image'}
          </button>
          {value && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setValue('')}>
              Remove
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = '';
            }}
          />
        </div>
        <span className="hint" style={error ? { color: 'var(--accent)' } : undefined}>
          {error || 'JPG, PNG, WebP or GIF up to 6 MB — stored in your Supabase “media” bucket.'}
        </span>
      </div>
    </div>
  );
}
