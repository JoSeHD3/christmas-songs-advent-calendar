# Christmas Songs Advent Calendar

The app shows an advent calendar of Christmas songs at `/` and movies at
`/movies`. It uses MongoDB collections named `songs` and `movies`; each item
should have a numeric `id`, a `name`, and a YouTube watch URL in `youtube`.

## Local setup

Requirements: Node.js 20.19 or newer, npm, and Docker with Compose. The UI
targets modern browsers.

1. Start the local database:

   ```sh
   docker compose up -d
   ```

   MongoDB is exposed only on localhost at port 27017, without authentication.
   The named Docker volume persists data across container restarts. Do not expose
   this development database to an untrusted network.

2. Create `.env.local` in the project root:

   ```dotenv
   DB_URI=mongodb://localhost:27017/
   ```

   This URI uses MongoDB's default `test` database. To use another existing
   database, include its name in the URI. Keep credentials out of version control.

3. Set the desired mode in `.env`:

   ```dotenv
   DEV_MODE=development
   ```

4. Install dependencies and start the application:

   ```sh
   npm ci
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000). Calendar selections and
opened cards are stored in browser local storage.

## Optional test data

Place MongoDB Extended JSON exports in the ignored `test_data` directory as
`test.songs.json` and `test.movies.json`. Each file must contain an array of
records with a unique integer `id`, a `name`, and a `youtube` string. Exported
`_id` values in `{ "$oid": "..." }` format are preserved. Both files are
required when either is present; either array may be empty.

If neither export is present, the app uses `data/test-data.json`, which starts
empty. Its optional combined format is:

```json
{
  "songs": [{ "id": 1, "name": "Song name", "youtube": "https://www.youtube.com/watch?v=example" }],
  "movies": [{ "id": 1, "name": "Movie name", "youtube": "https://www.youtube.com/watch?v=example" }]
}
```

On `npm run dev` or `npm start`, test data is used only when `DEV_MODE` is
set to a value other than `production`. An unset or `production` value skips
the file entirely. Set `DEV_MODE=production` in the production environment;
environment variables and `.env.local` take precedence over `.env`. Existing
records with the same `id` are never overwritten,
so repeated starts do not replace them. An empty fallback file does nothing.
Changes to test data take effect the next time the app starts.

Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` to validate changes.
Use `docker compose stop` to stop MongoDB without deleting its data.
