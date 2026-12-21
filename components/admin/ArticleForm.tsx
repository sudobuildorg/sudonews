import Link from 'next/link';
import Editor from './Editor';
import ImageField from './ImageField';
import { SubmitButton } from './Buttons';
import { saveArticle } from '@/lib/actions/articles';
import { toDatetimeLocal } from '@/lib/utils';
import type { Article, Category } from '@/lib/types';

interface Props {
  article: Article | null;
  categories: Category[];
}

export default function ArticleForm({ article, categories }: Props) {
  const isNew = !article;

  return (
    <form action={saveArticle}>
      {article && <input type="hidden" name="id" value={article.id} />}

      <div className="admin-topbar">
        <h1>{isNew ? 'New story' : 'Edit story'}</h1>
        <div className="row">
          {article && (article.status === 'published' || article.status === 'scheduled') && (
            <Link href={`/news/${article.slug}`} target="_blank" className="btn btn--ghost btn--sm">
              View live ↗
            </Link>
          )}
          <Link href="/admin/articles" className="btn btn--ghost btn--sm">
            Back to stories
          </Link>
          <SubmitButton className="btn btn--primary btn--sm">Save story</SubmitButton>
        </div>
      </div>

      <div className="admin-content">
        <div className="article-form">
          <div>
            <div className="panel">
              <div className="panel-body">
                <div className="form-row">
                  <label className="label" htmlFor="title">Headline</label>
                  <input
                    id="title"
                    name="title"
                    className="input title-input"
                    defaultValue={article?.title || ''}
                    required
                    maxLength={220}
                    placeholder="Write a clear, specific headline…"
                  />
                </div>
                <div className="form-row" style={{ marginBottom: 0 }}>
                  <label className="label" htmlFor="dek">Standfirst / summary</label>
                  <textarea
                    id="dek"
                    name="dek"
                    className="textarea"
                    style={{ minHeight: 76 }}
                    defaultValue={article?.dek || ''}
                    maxLength={400}
                    placeholder="One or two sentences telling readers why this matters."
                  />
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <div>
                  <h2>Story</h2>
                  <p>Paragraphs 2 and 5 get in-article AdSense slots automatically on the live page.</p>
                </div>
              </div>
              <div className="panel-body">
                <Editor name="content" initialHtml={article?.content || ''} />
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <div>
                  <h2>Search engine preview</h2>
                  <p>Leave blank to use the headline and standfirst.</p>
                </div>
              </div>
              <div className="panel-body">
                <div className="form-row">
                  <label className="label" htmlFor="seo_title">SEO title</label>
                  <input id="seo_title" name="seo_title" className="input" defaultValue={article?.seo_title || ''} maxLength={200} placeholder="Defaults to the headline" />
                </div>
                <div className="form-row" style={{ marginBottom: 0 }}>
                  <label className="label" htmlFor="seo_description">Meta description</label>
                  <textarea id="seo_description" name="seo_description" className="textarea" style={{ minHeight: 70 }} defaultValue={article?.seo_description || ''} maxLength={320} placeholder="Defaults to the standfirst · aim for 150–160 characters" />
                </div>
              </div>
            </div>
          </div>

          <div className="article-side">
            <div className="panel">
              <div className="panel-head"><h2>Publishing</h2></div>
              <div className="panel-body">
                <div className="form-row">
                  <label className="label" htmlFor="status">Status</label>
                  <select id="status" name="status" className="select" defaultValue={article?.status || 'draft'}>
                    <option value="draft">Draft — hidden from readers</option>
                    <option value="published">Published — live now</option>
                    <option value="scheduled">Scheduled — auto-publish at date</option>
                    <option value="archived">Archived — removed from the site</option>
                  </select>
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="published_at">Publish date</label>
                  <input
                    id="published_at"
                    name="published_at"
                    type="datetime-local"
                    className="input"
                    defaultValue={toDatetimeLocal(article?.published_at)}
                  />
                  <p className="hint">Leave empty when publishing to use “now”. Scheduled stories appear automatically once this time passes.</p>
                </div>
                <label className="checkbox">
                  <input type="checkbox" name="is_featured" defaultChecked={article?.is_featured || false} />
                  <span><strong>Featured</strong><span>Prioritised in the homepage hero area.</span></span>
                </label>
                <label className="checkbox">
                  <input type="checkbox" name="is_breaking" defaultChecked={article?.is_breaking || false} />
                  <span><strong>Breaking news</strong><span>Shown in the red ticker across the top of every page.</span></span>
                </label>
                <div className="btn-row" style={{ marginTop: 14 }}>
                  <SubmitButton className="btn btn--primary btn--sm btn--block">Save story</SubmitButton>
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><h2>Section, cover &amp; tags</h2></div>
              <div className="panel-body">
                <div className="form-row">
                  <label className="label" htmlFor="category_id">Section</label>
                  <select id="category_id" name="category_id" className="select" defaultValue={article?.category_id || ''}>
                    <option value="">Uncategorised</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <label className="label">Cover image</label>
                  <ImageField name="cover_image" initialValue={article?.cover_image || ''} alt={article?.title || ''} />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="cover_credit">Image credit</label>
                  <input id="cover_credit" name="cover_credit" className="input" defaultValue={article?.cover_credit || ''} maxLength={200} placeholder="e.g. Photo: Reuters" />
                </div>
                <div className="form-row" style={{ marginBottom: 0 }}>
                  <label className="label" htmlFor="tags">Tags</label>
                  <input id="tags" name="tags" className="input" defaultValue={(article?.tags || []).join(', ')} placeholder="ai, chips, eu-policy" />
                  <p className="hint">Comma-separated. They power topic pages and related coverage.</p>
                </div>
              </div>
            </div>

            {article && (
              <div className="panel">
                <div className="panel-body small muted">
                  <div>Views: <strong style={{ color: 'var(--ink)' }}>{article.views.toLocaleString('en-US')}</strong></div>
                  <div style={{ marginTop: 4 }}>URL: <code style={{ wordBreak: 'break-all' }}>/news/{article.slug}</code></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
