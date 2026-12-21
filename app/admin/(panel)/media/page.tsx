import { ConfirmSubmit } from '@/components/admin/Buttons';
import CopyButton from '@/components/admin/CopyButton';
import UploadBox from '@/components/admin/UploadBox';
import { Notice, Topbar, formatBytes } from '@/components/admin/ui';
import { deleteMedia } from '@/lib/actions/moderation';
import { getMedia } from '@/lib/data';
import { formatDate } from '@/lib/utils';

interface Props {
  searchParams: Promise<{ deleted?: string }>;
}

export default async function AdminMediaPage({ searchParams }: Props) {
  const { deleted } = await searchParams;
  const items = await getMedia(120);
  const totalBytes = items.reduce((sum, item) => sum + (item.size || 0), 0);

  return (
    <>
      <Topbar title="Media library" />
      <div className="admin-content">
        {deleted && <Notice type="success">Image deleted from the library and storage.</Notice>}

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Upload images</h2>
              <p>Images are stored in your Supabase Storage <code>media</code> bucket and served from its public CDN URL.</p>
            </div>
          </div>
          <div className="panel-body">
            <UploadBox />
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Library ({items.length})</h2>
              <p>{formatBytes(totalBytes)} across the latest {items.length} uploads</p>
            </div>
          </div>
          <div className="panel-body">
            {items.length ? (
              <div className="media-grid">
                {items.map((item) => (
                  <div key={item.id} className="media-item">
                    <a href={item.url} target="_blank" rel="noreferrer" title="Open full size">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt={item.alt || item.filename} loading="lazy" />
                    </a>
                    <div className="media-meta">
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.filename}>
                        {item.filename}
                      </span>
                      <span style={{ flex: 'none' }}>{formatBytes(item.size)}</span>
                    </div>
                    <div className="media-meta" style={{ paddingTop: 0 }}>
                      <span>{formatDate(item.created_at)}</span>
                      <span style={{ fontFamily: 'ui-monospace, monospace' }}>{item.mime.replace('image/', '')}</span>
                    </div>
                    <div className="media-actions">
                      <CopyButton value={item.url} />
                      <form action={deleteMedia} style={{ marginLeft: 'auto' }}>
                        <input type="hidden" name="id" value={item.id} />
                        <ConfirmSubmit message={`Delete “${item.filename}”? Stories using this image will show a missing cover.`}>
                          Delete
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty" style={{ border: 0, padding: '30px 10px' }}>
                <h3>No uploads yet</h3>
                <p>Drop an image above, or paste any https:// image URL directly into a story’s cover field.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
