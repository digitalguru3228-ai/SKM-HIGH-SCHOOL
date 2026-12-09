# Faculty section and photo display fix

## Changes
- Added a required School Section selector to Add/Edit Faculty Member: Secondary Section or Higher Secondary Section.
- Saves the selected value in the existing `staff.role` field; no database migration is required.
- Public faculty cards display a readable section label instead of the raw `secondary` slug.
- Public faculty cards render the saved `photo_url` image, with the existing initials avatar used when no photo URL is set.

## Deploy
Replace the project source with this ZIP, install dependencies using `npm ci`, run `npm run build`, then deploy to Vercel. Existing faculty records with `role = 'secondary'` display as Secondary Section. For existing records that should be Higher Secondary, edit the faculty member in Admin and select Higher Secondary Section, then save.
