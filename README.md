# Qurtuba Library

A responsive library management app built with React, Vite, and a local SQLite database. It includes a searchable catalog, inventory, lending and returns, archive controls, reports, and English, Urdu, and Arabic interface languages.

## Run locally

Requires Node.js 22.5 or later.

```sh
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The development command starts both the frontend and the local database API.

The app supports Supabase or a local SQLite fallback. To use Supabase:

1. Create a Supabase project.
2. Run `supabase/migrations/20261209173000_create_library.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env`.
4. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
5. Set `SITE_USERNAME`, `SITE_PASSWORD`, and generate a random `SITE_SESSION_SECRET` of at least 32 characters.
6. Add all four environment variables to Vercel.

The management app and its books API require the shared site password. Sessions use an HTTP-only cookie and expire after 12 hours. The public catalog API (`/api/catalog`) returns non-archived book details for public search without exposing loans. Configure the password and session secret in local `.env` and Vercel environment variables; never expose them as `VITE_` variables. Keep the Supabase service-role key only on the server. If Supabase variables are not configured, the local SQLite database is used and is created at `data/library.sqlite`.

To run a production build locally:

```sh
npm run build
npm run preview
```

To use a different database file, set `LIBRARY_DB_PATH` before starting the API.
