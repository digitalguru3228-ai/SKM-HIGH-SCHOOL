# Event cover image and PDF document uploads

This update adds two upload flows to the admin dashboard:

- **School Events:** upload an event cover image from the event form. The uploaded public URL is saved in the existing `cover_image` field. Manual image URLs remain supported.
- **Documents / Circulars:** upload a PDF from the document form. The form automatically fills the original file name, formatted file size, and public download URL. You can also paste a public URL manually.

## Supabase setup

Run these migrations in order if they have not already been applied:

1. `supabase/migrations/20261208_school_image_storage.sql`
2. `supabase/migrations/20261209_event_and_pdf_uploads.sql`

The second migration extends the existing `school-images` bucket to allow PDF files and increases its maximum object size to 25 MB. It reuses the existing public-read and admin-only upload policies; it does not grant public upload access.

The frontend uses the existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never put a Supabase service-role key in frontend environment variables.
