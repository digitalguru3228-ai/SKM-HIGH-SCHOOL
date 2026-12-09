-- PDF attachments for Announcements and Academic Streams.
-- Run after 20261208_school_image_storage.sql and 20261209_event_and_pdf_uploads.sql.
-- Safe to run more than once; existing content and URLs are preserved.

ALTER TABLE public.announcements
  ADD COLUMN IF NOT EXISTS attachment_name text,
  ADD COLUMN IF NOT EXISTS attachment_url text,
  ADD COLUMN IF NOT EXISTS file_size text;

ALTER TABLE public.programs
  ADD COLUMN IF NOT EXISTS syllabus_url text;

-- Keep the existing public school-images bucket and its policies.
-- This bucket stores public school documents; uploads remain restricted by
-- the school_images_admin_insert/update policies created in 20261208.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'school-images',
  'school-images',
  true,
  26214400,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 26214400,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf'];
