# Announcement and Academic Stream PDF Attachments

This update adds PDF uploads to:

- Admin → Announcements & Circulars: optional attachment saved as `attachment_name`, `attachment_url`, and `file_size`.
- Admin → Academic Streams: optional syllabus saved as `syllabus_url` for each stream.
- Public Announcements: the card download action and circular modal open the attached PDF URL.
- Public Academic Streams: the syllabus button opens the PDF for the selected stream and is disabled when no syllabus has been uploaded.

## Supabase setup

Run these migrations in order if they have not already been applied:

1. `20261208_school_image_storage.sql`
2. `20261209_event_and_pdf_uploads.sql`
3. `20261210_announcement_and_stream_pdf_attachments.sql`

The `school-images` bucket must remain public for visitor downloads. Upload/update/delete access remains governed by the existing admin-only Storage policies; do not add public upload permissions.

## Test

1. Sign in to Admin.
2. Create an announcement, upload a PDF, publish it, then open the public Announcements section and click its download action.
3. Edit the Science stream, upload its syllabus PDF, save, then open the public Academic Streams section, select Science, and click Download Syllabus.
4. Repeat for General. Confirm each stream opens its own PDF.
5. Refresh the website and repeat the download tests to confirm URLs persisted.
