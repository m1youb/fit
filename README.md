# Fit Log

A private calorie logging app for `fit.domain.tech`, built with Next.js, Vercel, and Supabase.

## Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ALLOWED_EMAIL`
4. In Supabase Auth, enable email/password sign-in.
5. Run the app:

```bash
npm.cmd install
npm.cmd run dev
```

The app is intentionally allowlisted for one owner email. Anyone else who reaches the domain is blocked from signing up or signing in.
