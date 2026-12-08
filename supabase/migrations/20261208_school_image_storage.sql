-- SKM High School image uploads.
-- Run after 20261113_admin_cms.sql so public.skm_is_admin() exists.
-- Existing image URLs and school content are preserved.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'school-images',
  'school-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = true,
    file_size_limit = 8388608,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

-- Anyone can view published image URLs because this is a public school website.
drop policy if exists "school_images_public_read" on storage.objects;
create policy "school_images_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'school-images');

-- Only active SKM content administrators can upload, replace, or remove files.
drop policy if exists "school_images_admin_insert" on storage.objects;
create policy "school_images_admin_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'school-images'
  and public.skm_is_admin(array['super_admin','content_admin'])
);

drop policy if exists "school_images_admin_update" on storage.objects;
create policy "school_images_admin_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'school-images'
  and public.skm_is_admin(array['super_admin','content_admin'])
)
with check (
  bucket_id = 'school-images'
  and public.skm_is_admin(array['super_admin','content_admin'])
);

drop policy if exists "school_images_admin_delete" on storage.objects;
create policy "school_images_admin_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'school-images'
  and public.skm_is_admin(array['super_admin','content_admin'])
);
