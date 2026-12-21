import { ConfirmSubmit, SubmitButton } from '@/components/admin/Buttons';
import { Notice, Topbar } from '@/components/admin/ui';
import { deleteCategory, saveCategory } from '@/lib/actions/taxonomy';
import { getArticles, getCategories } from '@/lib/data';

interface Props {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}

export default async function AdminCategoriesPage({ searchParams }: Props) {
  const { saved, deleted, error } = await searchParams;
  const categories = await getCategories();
  const counts = await Promise.all(
    categories.map(async (c) => (await getArticles({ categoryId: c.id, limit: 1 })).total),
  );

  return (
    <>
      <Topbar title="Sections" />
      <div className="admin-content">
        {saved && <Notice type="success">Section saved.</Notice>}
        {deleted && <Notice type="success">Section deleted. Its stories are now uncategorised.</Notice>}
        {error === 'name' && <Notice type="error">A section name is required.</Notice>}

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Add a section</h2>
              <p>Sections appear in the main navigation and each gets its own indexable hub page.</p>
            </div>
          </div>
          <div className="panel-body">
            <form action={saveCategory}>
              <div className="form-grid">
                <div className="form-row">
                  <label className="label" htmlFor="new-name">Name</label>
                  <input id="new-name" name="name" className="input" placeholder="e.g. Artificial Intelligence" required maxLength={60} />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="new-slug">Slug (optional)</label>
                  <input id="new-slug" name="slug" className="input" placeholder="auto-generated-from-name" maxLength={60} />
                </div>
                <div className="form-row">
                  <label className="label" htmlFor="new-desc">Description</label>
                  <input id="new-desc" name="description" className="input" placeholder="Shown on the section page and used as its meta description." maxLength={300} />
                </div>
                <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', margin: 0 }}>
                  <div className="form-row">
                    <label className="label" htmlFor="new-color">Accent colour</label>
                    <input id="new-color" name="color" type="color" className="input" defaultValue="#1d4ed8" style={{ height: 42, padding: 3 }} />
                  </div>
                  <div className="form-row">
                    <label className="label" htmlFor="new-order">Sort order</label>
                    <input id="new-order" name="sort_order" type="number" className="input" defaultValue={categories.length + 1} />
                  </div>
                </div>
              </div>
              <SubmitButton className="btn btn--primary btn--sm">Add section</SubmitButton>
            </form>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>All sections ({categories.length})</h2>
          </div>
          <div className="panel-body panel-body--flush">
            {categories.length === 0 && (
              <div className="panel-body"><p className="muted" style={{ margin: 0 }}>No sections yet. Add your first above.</p></div>
            )}
            {categories.map((category, index) => (
              <form key={category.id} action={saveCategory} className="category-card">
                <input type="hidden" name="id" value={category.id} />
                <div>
                  <input
                    name="color"
                    type="color"
                    aria-label={`${category.name} colour`}
                    defaultValue={category.color || '#1d4ed8'}
                    className="category-swatch"
                    style={{ padding: 3 }}
                  />
                </div>
                <div>
                  <div className="form-grid">
                    <div className="form-row">
                      <label className="label">Name</label>
                      <input name="name" className="input" defaultValue={category.name} required maxLength={60} />
                    </div>
                    <div className="form-row">
                      <label className="label">Slug</label>
                      <input name="slug" className="input" defaultValue={category.slug} maxLength={60} />
                    </div>
                    <div className="form-row" style={{ marginBottom: 0 }}>
                      <label className="label">Description</label>
                      <input name="description" className="input" defaultValue={category.description} maxLength={300} />
                    </div>
                    <div className="form-row" style={{ marginBottom: 0 }}>
                      <label className="label">Sort order · URL</label>
                      <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
                        <input name="sort_order" type="number" className="input" defaultValue={category.sort_order} style={{ width: 84, flex: 'none' }} />
                        <a href={`/category/${category.slug}`} target="_blank" rel="noreferrer" className="small" style={{ color: 'var(--brand)', whiteSpace: 'nowrap' }}>
                          /category/{category.slug} ↗
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="stack" style={{ gap: 8, minWidth: 100 }}>
                  <span className="small muted" style={{ textAlign: 'right' }}>{counts[index]} {counts[index] === 1 ? 'story' : 'stories'}</span>
                  <SubmitButton className="btn btn--primary btn--sm">Save</SubmitButton>
                  <ConfirmSubmit
                    message={`Delete the “${category.name}” section? Stories in it will become uncategorised.`}
                    formAction={deleteCategory}
                  >
                    Delete
                  </ConfirmSubmit>
                </div>
              </form>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
