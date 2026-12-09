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
5. Add the same environment variables to Vercel.

Keep the service-role key only on the server. Never expose it as a `VITE_` variable. If Supabase variables are not configured, the local SQLite database is used and is created at `data/library.sqlite`.

To run a production build locally:

```sh
npm run build
npm run preview
```

To use a different database file, set `LIBRARY_DB_PATH` before starting the API.
