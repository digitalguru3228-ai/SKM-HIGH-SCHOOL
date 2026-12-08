-- Extend the existing public school-images bucket to support school event covers
-- and downloadable PDF circulars. Existing objects and URLs are preserved.
-- Run after 20261208_school_image_storage.sql.

update storage.buckets
set public = true,
    file_size_limit = 26214400,
    allowed_mime_types = array[
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/avif',
      'application/pdf'
    ]
where id = 'school-images';

-- The existing school_images_public_read and school_images_admin_insert policies
-- already cover this bucket. No broader write permissions are introduced here.
