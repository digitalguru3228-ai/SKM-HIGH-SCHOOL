# Faculty Add-to-Directory Fix

## What was wrong

The previous `createStaff` implementation ignored the Supabase client's returned `error` object. Supabase normally returns `{ data, error }` rather than throwing for PostgREST failures. The UI therefore continued as if the faculty member had been created, then wrote a local fallback record. This could make the Add to Directory button appear to work while the database insert failed.

The previous read path also swallowed Supabase errors and silently returned cached/fallback faculty data.

## What changed

- Faculty reads now surface the actual Supabase error instead of silently showing stale fallback data.
- Faculty create/update/delete now check and throw on Supabase errors.
- Create now uses `.insert(...).select('*').single()` and returns the row actually saved by Supabase.
- Local storage is refreshed only after a successful database operation.
- The faculty list no longer renders an `<img>` with an empty `src` when no profile image exists.
- When Supabase is configured, the staff CRUD path no longer silently falls through to the legacy API/local-storage write path.

## Deploy

Replace the source with this project and deploy. No schema migration was added because the browser's HTTP 400 response alone does not identify the exact database schema mismatch. The updated admin form will now display the actual Supabase error (including its PostgREST code) instead of pretending the insert succeeded.

## If the error still appears

In the browser Network tab, open the failing request:
`POST /rest/v1/staff?select=*`

Copy the **Response** body (especially `message`, `details`, `hint`, and `code`). That response identifies whether the remote `staff` table has a schema mismatch, invalid column/type, or another constraint issue. Do not share API keys or authorization headers.
