import type { ReactNode } from 'react';

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge--status badge--${status}`}>{status}</span>;
}

export function Topbar({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="admin-topbar">
      <h1>{title}</h1>
      <div className="row">{children}</div>
    </div>
  );
}

export function Notice({ type, children }: { type: 'success' | 'error' | 'info'; children: ReactNode }) {
  return (
    <div className={`alert alert--${type}`} role="status">
      {children}
    </div>
  );
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
