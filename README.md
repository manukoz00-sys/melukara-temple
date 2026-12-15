# Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara

പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രം

The public site is a static Netlify deployment at [www.ammesharanam.online](https://www.ammesharanam.online/) with [Malayalam](https://www.ammesharanam.online/ml/) and English pages. Use Node 24.

```sh
npm ci --include=dev
npm test
npm run build:site
```

Publish the contents of **dist-site** to the existing Netlify project `delicate-tarsier-fccf25`. The root of the upload must contain index.html, the ml directory, sitemap.xml, robots.txt and the assets. The current manual deployment needs a new upload after code changes. netlify.toml also provides the build settings for a future Git connection.

- Edit `site/content.ts` for offerings, sponsor names, gallery, phone and verified UPI ID. Place approved photos or GIFs in public and add bilingual captions. The current artwork is illustrative.
- Edit `site/history.ts` for the story, milestones and prayer.
- In `site/calendar.ts`, add dated notices to special. Check each date before publishing. Same-day events are grouped. Local dates follow India time. The list of Malayalam month boundaries runs through December 2027. Extend it before the last scheduled pooja using a verified Kerala calendar. The annual festival remains listed by star until the temple confirms the date.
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
