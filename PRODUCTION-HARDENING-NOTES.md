# SKM High School CMS – targeted production-hardening update

## Changes made in this source update
1. Corrected generic CMS insert/update timestamp handling to match `supabase-schema.sql`.
   - `announcements`, `events`, `admissions`, `programs`, `facilities`, and `milestones` receive `updated_at`.
   - `gallery`, `documents`, `staff`, `achievements`, and `faqs` do not receive a column absent from their schema.
   - This prevents a known class of PostgREST HTTP 400 errors caused by sending unknown columns.
2. Changed School Settings save to use the Supabase result directly, report errors instead of swallowing them, and avoid a silent legacy API fallback.
3. Added a saving state and visible error handling to the School Settings save button.
4. Connected the public homepage campus-image card to the CMS-managed Hero background image, so an uploaded image in Website Content Studio > Homepage Hero is reflected in the main card as well.
5. Fixed a JSX `class` attribute typo in the Hero component.

## Required deployment checks
- Confirm the Vercel project has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured. These are public browser settings; never add a Supabase service-role key to a Vite variable.
- Confirm the Supabase migrations in `supabase/migrations/` have been applied to the production project, especially:
  - `20261113_admin_cms.sql`
  - `20261114_live_cms.sql`
  - `20261208_school_image_storage.sql`
  - `20261209_event_and_pdf_uploads.sql`
  - `20261210_announcement_and_stream_pdf_attachments.sql`
- Confirm the logged-in admin has an active row in `public.admin_profiles` with `super_admin` or `content_admin` role.
- Confirm Storage bucket `school-images` exists and its policies allow authenticated school admins to upload.
- After deploy, test add/edit/delete for each CMS module, Hero image upload + Save to Supabase, Settings save, PDF upload, and public rendering. Refresh after each save to verify persistence.

## Important verification limitation
This ZIP is a source-code hardening update, not a claim that the live production environment has been fully certified. The uploaded archive did not include a usable complete Linux dependency installation, and this environment could not complete a clean dependency install/build. Live Supabase schema, RLS policies, Storage policies, Vercel environment variables, and actual form submissions cannot be verified from source alone. Do not describe the dashboard as production-certified until the checks above pass.

## Security
The supplied archive contained a `.env` file with populated administrator/JWT configuration. This output ZIP intentionally excludes `.env`, `.git`, `node_modules`, and `dist`. Treat the credentials in the uploaded archive as exposed: rotate the administrator password and JWT secret before public production use. Never commit or upload `.env`; use Vercel Environment Variables and keep `.env` ignored by Git.
