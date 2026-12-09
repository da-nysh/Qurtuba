# Qurtuba Library

A responsive library management app built with React, Vite, and a local SQLite database. It includes a searchable catalog, inventory, lending and returns, archive controls, reports, and English, Urdu, and Arabic interface languages.

## Run locally

Requires Node.js 22.5 or later.

```sh
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The development command starts both the frontend and the local database API. The SQLite database is created at `data/library.sqlite` and starts empty. Books, covers, archive status, and loans persist there across restarts. The app removes the previous browser-local book data after it successfully connects to SQLite.

To run a production build locally:

```sh
npm run build
npm run preview
```

To use a different database file, set `LIBRARY_DB_PATH` before starting the API.
