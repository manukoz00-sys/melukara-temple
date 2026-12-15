# Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara

പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രം

The Netlify site uses manual releases. [Malayalam](https://www.ammesharanam.online/) opens by default, [English](https://www.ammesharanam.online/en/) is available on each page, and old /ml/ links redirect to the default language.

See the [website recovery guide](ops/RECOVERY.md) for alerts, usage limits, rollback and verification.

## Delete entries and recover mistakes

In [Temple admin](https://www.ammesharanam.online/admin/), choose **Delete** beside the item and confirm its name and date. Deleted calendar entries and gallery listings leave the public site when the page refreshes. Each tab has its own recovery controls.

| Tab | Find a deleted item | Recovery |
| --- | --- | --- |
| Calendar or Special poojas | **View → Trash** | **Restore** returns it as a draft. Past dates appear under **Past**. |
| Gallery | **Visibility → Trash** | **Restore** returns it to **Hidden**. Publish it again when ready. |
| Website content | **Delete → Preview changes → Publish changes** | Discard before publishing or use **Restore previous version** and publish again. One previous version is retained per section. |

Trash keeps entries until you restore them or confirm **Delete permanently**. For uploaded media, permanent deletion frees gallery storage. Original files bundled with the site, independent slideshow images, external YouTube videos and previously downloaded copies are unaffected. Deleting a content row changes the published text. Source defaults remain in the static fallback. For a named field such as a sponsor, **Add text** reopens the same slot.

## Add or change a special pooja

Open [Special poojas](https://www.ammesharanam.online/admin/#special) and use the existing Temple admin login. Choose **Add special pooja** or **Edit** beside an upcoming announcement. Enter a date and Malayalam name. The time is in IST. An English name, public sponsor and notes in both languages are optional. Save a private draft or choose **Preview → Publish special pooja**. For a published announcement, use **Edit → Preview → Publish changes** to update it, or **Edit → Unpublish** to move it back to drafts.

Both pages show the special label through the end of the event date in Kerala. Allow up to two minutes for open pages to refresh. The homepage shows the next two dates plus any later special poojas. The calendar includes special dates even when other dates are collapsed. Expired rows stay in Neon. No deployment is needed for announcements.

For upgrades from the older database, apply `calendar-backend/special.sql` before updating the poojas and gallery functions. New databases include these columns in the calendar schema.

## Update the regular calendar without deploying

1. Open [Calendar admin](https://www.ammesharanam.online/admin/#calendar) and sign in. Search by name or year. Each year has its own heading.
2. To move a pooja, choose **Edit** beside the existing date. Adjust the date or time in IST, select **Preview**, compare the old and new dates, then choose **Publish changes**. Each row is independent, even when two events share a day. To hide an event, choose **Edit → Unpublish**.
3. For a new date choose **Add pooja**. Select the Malayalam month for Masapooja to fill both names and link the monthly sponsor. For festivals and other regular events, keep **Regular pooja or festival** and enter a Malayalam name. English, time and public notes are optional. Choose **Save draft** or **Preview → Publish pooja**.
4. Check [the calendar](https://www.ammesharanam.online/calendar/) after publishing. Expand it to see later dates. The homepage shows the next two dates and later special poojas. Allow up to two minutes for open pages to refresh.

The calendar uses Kerala time and hides past dates. The regular editor checks for repeated Masapooja entries for the same Malayalam month within six months and duplicate regular events at the same date and time. A new year's occurrence is a separate event. Use **Website content → Monthly sponsors** to change sponsor names. Keep the standard Malayalam monthly name for automatic attribution. Enter the festival date for Chothi in Edavam only after temple confirmation.

## Edit website content without deploying

Open [Temple admin](https://www.ammesharanam.online/admin/) and sign in with the existing gallery password. **Website content** opens first. Choose **വഴിപാടുകൾ · Offerings**, **History** or a section under **All sections**. Correct Malayalam and English separately. Fields with one language, including sponsor names, appear on both sites. Use a blank line between history paragraphs.

Choose **Preview changes** to compare each changed field with its published value. **Back to edit** lets you revise it. **Publish changes** updates one section. Open **View page** and check both languages. For a mistake, choose **Restore previous version**, preview and publish again. Only one previous version per section is retained. Draft changes stay in this tab until you publish, discard, sign out or the session ends. If someone else published first, copy your edits privately and reload before reapplying them.

Use **Monthly sponsors** for names on both the offerings page and calendar. Use **Calendar** for regular dates. Use **Special poojas** for one-time announcements. Phone numbers, payment details, navigation and metadata stay in the code. Select **Gallery** to manage pictures and videos.

## Gallery administration

Open [Temple admin](https://www.ammesharanam.online/admin/) in a top-level browser tab. On the first visit choose **Set up access**. In the [temple Neon project](https://console.neon.tech/app/projects/dark-glitter-23240554), open **Tables → main → neondb → public → gallery_admin**. Copy the single-use **setup_code** into the site and choose a unique password of at least 14 characters. Never post the code or password in chat or Git. The setup code clears after use. One editor session lasts up to two hours, ends on sign-out and is replaced by a new sign-in. Reloading the page requires signing in again.

Choose **Gallery**. Use **Add media** or select an existing card. Choose a file or paste a YouTube video URL. Add at least one caption and an optional album. Select **Show in the public gallery** to publish, or leave it unchecked for a draft. To remove an item from the listing, uncheck the box and save. To replace a picture, open its card and change **Media source**. Changes show up on the next page load without a deployment. The homepage slideshow is independent.

The gallery allows 300 MiB of new uploads including thumbnails, with an 8 MiB per-file limit after photo resizing. Hidden files and files in Trash count. Replacing a file frees the old file's allowance. Original site assets are still available by their original URLs. Hiding a listing cannot revoke downloaded copies, YouTube links or previously public static URLs.

Only the Neon project owner should recover access. In the Neon SQL Editor on main, the following command invalidates the existing session and password and generates a fresh setup code. Use only if the password is lost.

```sql
UPDATE public.gallery_admin SET setup_code=gen_random_uuid(), password_hash=NULL,
  salt=NULL, session_hash=NULL, expires_at=NULL, attempts=0 WHERE singleton;
```

Website content and the gallery share the Neon function named `gallery`. Run `node gallery-backend/bundle.mjs` and deploy `dist-gallery/index.mjs` as the root of a Node 24 function ZIP. For an empty database only, `node gallery-backend/seed.mjs` prints the schema and initial public records. Never seed over edited gallery items. Keep the function URL in `site/media.js` and `site/headers` in sync. The browser receives no database credentials.

For a previous installation with the calendar and gallery, apply `gallery-backend/trash.sql` before upgrading both functions. Older installations also need `gallery-backend/content.sql` for the content editor. The public site loads published edits from `/content/<page>` on page load and when returning to a tab. The original HTML remains the fallback if JavaScript or Neon is unavailable. Rebuild the function and site together when changing section definitions or fallback copy. Published rows in `temple_content` take priority over source defaults.

## Developer notes

Use Node 24.

```sh
npm ci --include=dev
npm test
npm run build:site
```

Publish the contents of **dist-site** to the existing Netlify project `delicate-tarsier-fccf25`. The root of the upload must contain index.html, the ml directory, sitemap.xml, robots.txt and the assets. The current manual deployment needs a new upload after code changes. netlify.toml also provides the build settings for a future Git connection.

- Edit `site/content.ts` for default office bearers, offerings, sponsor names, initial gallery seed, phone and verified UPI ID. Use Gallery admin for ongoing media changes. The homepage opens with Bhadrakali, then shows the shrine and the sanyasi. The gallery accepts photos and videos with a same-name WebP poster and duration. The long tour video is stored in media-src as numbered parts, joined and SHA-256 checked by the site build.
- Default history, milestones and prayer come from `site/history.ts`. Other editable text defaults come from `site/wording.ts`.
- The public calendar reads `site/events.js` and the read-only Neon function `poojas`. The original `site/calendar.ts` was used for the initial import only. Editing it will not change the live calendar.
- The table is already installed. The initial schema is in `calendar-backend/schema.sql`. To rebuild the function after code changes, run `node calendar-backend/bundle.mjs` and deploy the bundled `dist-calendar/index.mjs` to the same function with the Node 24 runtime. The database URL is injected by Neon and must never be sent to the browser. If the function URL changes, update both `site/events.js` and `site/headers`.
- The public site accepts no submissions or payments. It links to phone and WhatsApp for advance arrangements and displays the UPI ID for copying. No credentials are needed. Never commit passwords.
- The pages and metadata are rendered at build time. Submit https://www.ammesharanam.online/sitemap.xml in Google Search Console after verifying ownership.

## Archived application and preview

The following sections describe older, separate builds. Keep them separate from the public Netlify deployment. The earlier application includes sample forms and office features. It must not replace the public build.

## Leapcell test preview

Use the [Leapcell dashboard](https://leapcell.io/dashboard) to create a serverless Node.js service for the `main` branch. Choose the free Hobby plan for testing only. [Section 15 of the Leapcell terms](https://docs.leapcell.io/term/) excludes production use.

| Setting | Preview value |
| --- | --- |
| Runtime | Node.js 24.x (or 22.12+ on Node 22) |
| Build | `npm ci --include=dev && npm run build:preview` |
| Start | `node server/preview.mjs` |
| Serving port | `8080` |
| Health check | `/healthz` |
| Secrets and database | None |

Use the assigned Leapcell preview address. Leave the public temple domain separate. The preview serves only the sample site, images and fonts. It has no office, API, database or payment link. The form examples display fictional contact details. The server blocks form submission and requests to the API. Check that `/healthz` reports `"preview":true` and that `/api/temple` returns 404.

## Separate full application on Render

[Deploy to Render](https://render.com/deploy?repo=https://github.com/manukoz00-sys/melukara-temple)

1. Create a free PostgreSQL project at [Neon](https://neon.com/pricing) or use an existing PostgreSQL database dedicated to the temple. Select a region near Singapore if possible. In the database dashboard, copy the Node.js connection string with TLS enabled. Keep it private.
2. Allow the Render GitHub app to read this repository. Use the link above or choose **New → Blueprint** in the [Render dashboard](https://dashboard.render.com/). Select this repository and the branch containing render.yaml. The Blueprint requests one free web service in Singapore. Enter the database connection string in the private DATABASE_URL field when prompted. Verify that no paid plan is selected. The Blueprint does not create a database.
3. Open the assigned onrender.com address in a private browser window. Anyone can access the visitor pages without signing in. Check /healthz for server availability, then submit a test enquiry and verify its arrival in the office inbox to test database connectivity.
4. In the web service's Environment settings, securely retrieve the generated ADMIN_PASSWORD. Use **Temple office** in the footer to sign in. Keep this secret out of Git, chat, and front-end configuration. Use **Sign out** on shared devices. Sessions expire after one hour or on restart.
5. In Settings, enter the representative's phone or email and one offering per line using English | Malayalam. Leave the payment URL empty for pledges. Only enter a verified HTTPS donation page. The site does not verify external payments or issue receipts.
6. In Gallery, add a JPEG, PNG, WebP or GIF with a caption, up to 8 MB. The two newest uploads also appear in the slideshow. In Inbox, review each request and contact devotees separately. Status updates are internal.

**Before accepting real personal data**, confirm temple authorization, replace the sample content and set up backups and a retention policy. Free services have usage limits. The [Render web service](https://render.com/docs/free) can sleep when idle. A first request may take about a minute. Monitor database space and transfer usage, especially when uploading photos and animations. The free Render Postgres plan expires after 30 days, which is why this configuration asks for a separate database.

## Optional custom domain

Reserve **ammesharanam.online** for the live site. Use these steps only if Render is selected as the live host.

1. Open the web service's Settings → Custom Domains and add the registered domain.
2. Follow the [Render DNS instructions](https://render.com/docs/custom-domains) for the registrar. Use the values shown for this service. Preserve unrelated DNS records.
3. Verify the domain on Render. Check HTTPS for the root domain and www before advertising the address. Registration and renewals are separate from hosting.

## Existing PostgreSQL database or long-term deployment

Create a Node web service from this repository and configure these values in the hosting dashboard. Use a dedicated PostgreSQL database and restrict access to the service. Use a provider-supplied TLS connection string for remote databases.

| Field | Value |
| --- | --- |
| Node version | 24.x |
| Build command | npm ci --include=dev && npm run build |
| Start command | npm start |
| Health check | /healthz |
| DATABASE_URL | Private PostgreSQL connection string |
| ADMIN_PASSWORD | Unique random secret of at least 16 characters |
| NODE_ENV | production |

The service reads PORT from the host and initializes tables on startup. Database permissions must allow table creation and normal reads and writes. Use one web instance because sessions and rate limits live in memory. Configure the reverse proxy to send the client IP in the last trusted forwarding hop. Redeploy after changing the password.

## Local verification

Use Node 24 and run the following from the repository root.

```sh
npm ci --include=dev
npm test
npm run build
```

The integration tests use a temporary in-memory PostgreSQL-compatible database through PGlite. They cover visitor submissions, office sign-in and access control, settings, status changes, GIF uploads and logout. To run locally, set DATABASE_URL and ADMIN_PASSWORD privately in your shell and run npm start. The default port is 3000.
