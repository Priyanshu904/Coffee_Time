# EditWave

EditWave is a song-first discovery home for music edits and the people who make them.

## Local development

```powershell
npm install
npm run dev
```

The local build uses `data/edits.json` and `data/uploads/` so discovery, review submissions, and master-file playback work without external credentials.

## Production handoff

The production contract is in `supabase/schema.sql`. It provides authenticated profiles, review-gated edits, saved collections, row-level security, and a private `edit-masters` storage bucket. Copy `.env.example` to `.env.local`, create a Supabase project, apply the SQL, and add the project keys before wiring the hosted adapters.

External media is intentionally played through permitted source embeds; EditWave does not re-host third-party platform videos.
