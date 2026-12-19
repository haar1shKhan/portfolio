# Admin dashboard (CMS + SEO)

The website's content lives in a TiDB (MySQL) database and is edited at **`/admin`**.
Pages are stacks of sections drawn with the site's existing components, so editing content never changes the design.

## Set up (once)

1. **Database.** In [TiDB Cloud](https://tidbcloud.com) create a free **Starter** instance. Open **Connect**, choose *Node.js*, and copy the connection string (fill in the password).
   Optional: create a database called `portfolio` in the SQL editor (`CREATE DATABASE portfolio;`) and put that name at the end of the URL; otherwise use `test`.
2. **Login.** Run `npm run admin:password -- "a long password"`. It prints `ADMIN_PASSWORD_HASH` and `AUTH_SECRET`.
3. **Local env.** Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `ADMIN_PASSWORD_HASH` and `AUTH_SECRET`. This file is git-ignored.
4. **Content.** Run `npm run cms:seed` (or open `/admin` and press *Copy the website's content into the database*). This copies everything in `src/data` into TiDB. The site looks exactly the same afterwards.
5. **Vercel.**
   - Settings → Environment Variables: add `DATABASE_URL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`.
   - Storage → Create → **Blob** → connect it to this project. That adds `BLOB_READ_WRITE_TOKEN`, which image uploads need.
   - Redeploy.

## Day to day

- **Pages**: Home, Services and Case studies let you edit, reorder and hide sections. About, Projects and any page you create are fully customisable: add, duplicate, delete too. New pages start as drafts at `/<url>`; publish them from the editor.
- **Projects / Services / Case studies / Testimonials**: drag rows to set their order on the site; click the status badge to publish or unpublish. Each service page is built from sections.
- **Contact CTA** ("Got a project in mind?") is shared: edit it once, every page updates.
- **Feedback links** (Testimonials screen): create a private link for a client. It opens a short form with a countdown; when they send it, it arrives as a **draft** testimonial for you to publish. Links stay open for 30 minutes by default (change the default there), work once, and can be given more time, closed early or deleted. Add the client's email to send it to them.
- **Email**: your SMTP server, used to email feedback links and to notify you when feedback arrives. For Gmail, use an app password. The password is stored encrypted with `AUTH_SECRET` (if you change `AUTH_SECRET`, enter it again). **Send test email** checks the settings.
- **Header & footer**: menu links, "Hire Me" label, WhatsApp number and message, social links, footer text.
- **SEO**: default title, title pattern, description and share image, plus a checklist of every page. Each page/project/service has its own SEO card with a Google preview. `/sitemap.xml` and `/robots.txt` are generated automatically.
- **Headings**: wrap the highlighted word in `*stars*`, e.g. `Let's make it *unforgettable.*`
- **Preview** opens the page with drafts visible (the black bar at the bottom exits preview).
- **Save** (or Ctrl/Cmd+S) updates the live site within a few seconds. Public pages stay pre-built and cached; only a save refreshes them, so visitors never wait on the database.

## Good to know

- `src/data/*.js` is now only the starting content. After seeding, edit in `/admin`. Without `DATABASE_URL` the site falls back to `src/data`, and the admin opens read-only.
- `npm run cms:seed -- --force` **deletes everything in the database** and refills it from `src/data`. Only use it to start over. After changing the database outside the admin (like this), press **Refresh live site** on the dashboard; otherwise the site picks it up within an hour.
  It keeps feedback links and email settings.
- In local development without a Blob token, uploads are saved to `public/uploads/` (commit them if you want them on the live site). On Vercel, uploads need Blob.
- Changing a service's URL removes it from the projects tagged with it; re-tag them in the project editor.
- The preloader, sticker logo, fonts, colours and animations are not editable by design.

## Where things are

| What | File |
| --- | --- |
| Section types and their form fields | `src/lib/cms/sections.js` |
| Collection and settings forms | `src/lib/cms/schemas.js` |
| How each section is drawn on the site | `src/component/cms/Sections.jsx` |
| Database access (one `cms_docs` table of JSON documents) | `src/lib/cms/db.js` |
| Reading content for the site (cached, tag `cms`) | `src/lib/cms/content.js` |
| Save / create / delete (server actions) | `src/app/admin/actions.js` |
| Login (scrypt hash + signed cookie) | `src/lib/cms/auth.js` |
| Feedback links and the public form | `src/lib/cms/feedback.js`, `src/app/feedback/`, `src/app/admin/feedback-actions.js` |
| Email (SMTP, templates) | `src/lib/cms/mail.js` |
| Admin screens and styles | `src/app/admin/`, `src/component/admin/`, `src/styles/admin.css` |
