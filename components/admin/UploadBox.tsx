'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { IconUpload } from '@/components/icons';

export default function UploadBox() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [drag, setDrag] = useState(false);

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!list.length) {
      setMessage({ type: 'error', text: 'Please choose image files.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    let ok = 0;
    let lastError = '';
    for (const file of list) {
      const body = new FormData();
      body.append('file', file);
      try {
        const res = await fetch('/api/admin/upload', { method: 'POST', body });
        const data = await res.json();
        if (res.ok && data.ok) ok += 1;
        else lastError = data.error || 'Upload failed.';
      } catch {
        lastError = 'Network error while uploading.';
      }
    }
    setBusy(false);
    if (ok > 0) {
      setMessage({ type: 'ok', text: `${ok} image${ok === 1 ? '' : 's'} uploaded to the media library.` });
      router.refresh();
    }
    if (lastError) setMessage({ type: 'error', text: lastError });
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files); }}
        style={{
          border: `1.5px dashed ${drag ? 'var(--brand)' : 'var(--line-strong)'}`,
          borderRadius: 12, padding: '22px 18px', textAlign: 'center',
          background: drag ? 'var(--brand-soft)' : 'var(--bg-2)', transition: 'all .15s ease',
        }}
      >
        <IconUpload width={22} height={22} />
        <p style={{ margin: '8px 0 4px', fontSize: 14, fontWeight: 600 }}>
          {busy ? 'Uploading…' : 'Drag images here, or'}
        </p>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => inputRef.current?.click()} disabled={busy}>
          Choose files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) uploadFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <p className="hint" style={{ marginTop: 8 }}>JPG, PNG, WebP, GIF or AVIF · up to 6 MB each</p>
      </div>
      {message && (
        <div className={`alert alert--${message.type === 'ok' ? 'success' : 'error'}`} style={{ marginTop: 14, marginBottom: 0 }} role="status">
          {message.text}
        </div>
      )}
    </div>
  );
}
