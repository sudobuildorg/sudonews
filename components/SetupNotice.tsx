export default function SetupNotice({ missing }: { missing: string[] }) {
  return (
    <main className="setup">
      <div className="setup-card">
        <div className="brand" style={{ marginBottom: 18 }}>
          <img src="/sudonews-logo.png" alt="Sudonews" className="brand-logo" style={{ height: 34 }} width={1200} height={187} />
        </div>
        <h1>Connect Supabase to go live</h1>
        <p>
          The app is deployed and running, but the database is not connected yet. It needs
          <strong> {missing.join(' and ')}</strong> before it can render stories or the admin panel.
        </p>
        <ol>
          <li>Create a project at <code>supabase.com</code> and open the SQL editor.</li>
          <li>Run <code>supabase/migrations/0001_init.sql</code> to create the tables, RLS policies and the <code>media</code> storage bucket.</li>
          <li>Copy <code>.env.example</code> to <code>.env.local</code> (or add the variables in Vercel → Project → Settings → Environment Variables).</li>
          <li>Run <code>npm run seed</code> once to create the admin user, categories and starter stories.</li>
          <li>Redeploy. Sign in at <code>/admin</code>.</li>
        </ol>
        <pre>{`NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>
ADMIN_EMAILS=you@example.com
SEED_ADMIN_PASSWORD=<a strong password>`}</pre>
        <p className="small" style={{ marginTop: 14 }}>
          Full instructions are in <code>README.md</code>.
        </p>
      </div>
    </main>
  );
}
