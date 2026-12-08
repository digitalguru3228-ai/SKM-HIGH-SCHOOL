# SKM High School — Image Uploads

## What changed

The admin panel now supports uploading images directly to Supabase Storage for:

- Faculty & Staff profile photos
- Campus Facilities photographs
- Photo Gallery images
- Individual School Legacy / History milestones
- School logo
- Homepage hero background

The existing URL field remains available as a fallback. Uploads are limited to 8 MB per image and accept JPG, PNG, WebP, GIF and AVIF. Uploaded images are stored in the public `school-images` bucket under separate folders.

## Supabase setup

1. Open the Supabase project connected to this website.
2. Open **SQL Editor**.
3. Run `supabase/migrations/20261208_school_image_storage.sql`.
4. Confirm the `school-images` bucket exists under **Storage**.
5. Confirm the administrator has an active row in `public.admin_profiles` with role `super_admin` or `content_admin`.

The migration creates/updates the bucket and grants public read access to images. Upload, update and delete permissions are restricted to active administrators through `public.skm_is_admin(...)`. It does not delete or rewrite existing school content.

## Use in the admin panel

1. Sign in to `/admin` with an authorized administrator account.
2. Open the relevant section and add or edit a record.
3. Select **Upload image**, choose a file, and wait for the preview and URL to appear.
4. Save the record or the Website Content Studio section.

For the Legacy timeline, each milestone has its own photograph field. Existing milestone title, year/period, description and other details remain unchanged unless the administrator edits them.

## Deploy

Commit/push the updated source and deploy through the existing Vercel project. Keep the existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables configured in Vercel. Never add a Supabase service-role key to frontend environment variables.
