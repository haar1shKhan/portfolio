These files are the website's **starting content**. `npm run cms:seed` copies them into the database,
after which content is edited at `/admin` (see ADMIN.md). The site only reads these files directly
when no `DATABASE_URL` is set.
