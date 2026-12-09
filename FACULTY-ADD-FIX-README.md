# Faculty Add-to-Directory Fix (2026-12-09)

## Root cause found in the uploaded source

The shared `bindCmsCrud('staff', ...)` call replaces the earlier custom staff CRUD methods. The actual form therefore uses the generic `cmsInsert()` / `cmsUpdate()` functions.

Those generic functions were unconditionally adding an `updated_at` column to every table operation. However, `public.staff` in `supabase-schema.sql` does not define `updated_at`. PostgREST rejects the staff insert/update when it receives that unknown column (typically HTTP 400).

## Changes

- `cmsInsert()` now omits `updated_at` for `staff` while retaining it for the other CMS tables.
- `cmsUpdate()` now omits `updated_at` for `staff` while retaining it for the other CMS tables.
- The form and database field names were not changed.

## Deployment

Replace the project source with this ZIP and deploy it to Vercel. No SQL migration is required for this specific code fix because it aligns the payload with the existing `staff` table schema.

## Important verification note

The source patch was inspected, but a production Supabase insert cannot be tested from this environment. The local production build could not be completed because npm dependency installation did not finish in the available execution window. After deploying, test with a temporary faculty record and verify it appears after a page refresh. If it still fails, capture the exact POST `/rest/v1/staff` Response JSON (`code`, `message`, `details`, `hint`); do not share request headers or tokens.
