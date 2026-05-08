export function ConfigMissing() {
  return (
    <main className="shell">
      <section className="panel setup-card">
        <h1>Fit Log needs Supabase settings.</h1>
        <p>
          Add the required environment variables, then run the SQL schema before signing in.
        </p>
        <div className="message">
          Set <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
          <code>ALLOWED_EMAIL</code> in <code>.env.local</code>.
        </div>
      </section>
    </main>
  );
}
