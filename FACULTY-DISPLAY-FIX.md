Faculty display correction

The public TeachersSection displayed teacher.role under the name. The Add Faculty form sets role to the internal value "secondary", so the public card showed that slug. The card already displays teacher.designation as its badge (for example, Biology Teacher). This patch removes the redundant internal role line. Department remains available for filtering.

No database migration is required. Deploy this project to Vercel to apply the UI correction.
