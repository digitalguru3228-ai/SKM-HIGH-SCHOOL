# SKM High School Email Automation

## Implemented in this source
- Contact form: sends an email to the configured school inbox and an acknowledgement to the visitor when they provide an email address.
- Admission inquiry: after the existing Supabase insert succeeds, the server sends a notification to the school inbox and an acknowledgement to the applicant when an email address is present.
- Email delivery is server-side through Resend. No provider key is shipped to the browser.
- Email delivery failure does not undo a successfully saved admission record. The API logs the delivery failure; configure monitoring and retry handling before relying on email as the only notification channel.

## Required Vercel environment variables
Set these in Vercel → Project → Settings → Environment Variables, for Production and Preview as appropriate:

- `RESEND_API_KEY`: Resend API key.
- `RESEND_FROM_EMAIL`: verified sender, e.g. `SKM High School <notifications@your-verified-domain.in>`.
- `SCHOOL_NOTIFICATION_EMAIL`: school inbox that receives enquiries.

Redeploy after adding/changing environment variables. Verify the sender domain in Resend and configure its DNS records first. Do not put `RESEND_API_KEY` in any `VITE_` variable or frontend file.

## Test checklist
1. Submit the contact form with a valid email. Confirm school inbox receives the enquiry and the sender receives acknowledgement.
2. Submit admission enquiry with a valid email. Confirm the row is saved in Supabase, school inbox receives the details and applicant receives acknowledgement.
3. Repeat admission enquiry without an email. School notification should still be sent.
4. Temporarily unset the Resend key in Preview only. Contact form should show a clear send failure; admission record should still save and the UI should not claim that email was delivered.

## Not yet present in the supplied source
There is no newsletter subscription form, subscriber consent/opt-out database, or announcement mailing-list workflow in this project. Sending announcements to a mailing list requires building those features first (including unsubscribe handling and consent). This package does not silently invent or email an unverified list.

## Delivery limitations
The current implementation sends immediately and logs provider failures. It does not yet include a durable email outbox, automatic retries, bounce/complaint webhooks, or an admin email-delivery log. Add those before treating email as a mission-critical notification channel.
