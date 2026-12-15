# Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara

[Live site](https://www.ammesharanam.online/) · [Health checks](https://github.com/manukoz00-sys/melukara-temple/actions/workflows/temple-health.yml) · [Recovery guide](ops/RECOVERY.md)

## How the site runs

- **Namecheap** manages the domain and points it to Netlify.
- **Netlify** serves the Malayalam and English pages over HTTPS. Node.js 24, React, TypeScript and Vite build the static site from `site/`.
- **Neon PostgreSQL** stores live data in `neondb` on the `main` branch. Two Neon Functions serve the site. `poojas` returns calendar dates. `gallery` serves text and media and handles authenticated updates.
- **GitHub** stores the code. A push to `main` runs health checks. Netlify and Neon releases are manual.

### Feedback service

The `gallery` function accepts submissions at `POST /feedback`. Only an authenticated admin can read the inbox. The `temple_feedback` table uses row-level security. Anonymous records have no name or phone fields populated. The application stores no IP addresses or device identifiers with feedback.

For a new environment, apply `gallery-backend/feedback.sql` once and configure `FEEDBACK_WHATSAPP` privately on the function using international digits. Keep the value out of Git and the website build. Forwarding opens a WhatsApp draft and requires manual confirmation.

## Keep the site running

- Renew the domain on time. Keep private backups of the database and uploads. GitHub doesn’t back up live data.
- Check [Netlify credits](https://app.netlify.com/teams/manukoz00-sys/billing/general) before releases. Batch changes and defer optional deployments at 75 credits remaining.
- Review [Neon usage](https://console.neon.tech/app/projects/dark-glitter-23240554) at 70% of storage, compute or data transfer. Idle compute is normal.
- GitHub Actions checks pages hourly and includes live feeds every four hours. Pushes and manual runs check both. Investigate any gap longer than four hours.

## When something fails

Read the failed check and confirm the issue in a private browser window.

| Symptom | What to do |
| --- | --- |
| Site won’t open | Check [Netlify status](https://www.netlifystatus.com/), remaining credits and the published release. Roll back if the latest release caused the failure. |
| Domain or certificate warning | Check renewal, DNS for both the root domain and `www`, and Netlify HTTPS settings. Do not bypass the warning. |
| Pages load but data is missing | Check [Neon status](https://neonstatus.com/), quotas and the affected function’s logs. If only the calendar is empty, check for published future dates in Kerala time. |
| Health checks stopped | Look for delays or a disabled workflow. Re-enable it if needed and run it on `main`. |
| Data was lost | Stop writes. Restore to a separate Neon branch and verify the data before touching production. |

## Build and release

Run from the repository root with Node.js 24.

```sh
npm ci --include=dev
npm test
npm run build:site
node --test ops/health.test.mjs
```

- **Website** — Upload the contents of `dist-site/` to Netlify project `delicate-tarsier-fccf25`. Keep `index.html` at the archive root.
- **Functions** — Run `node calendar-backend/bundle.mjs` for `poojas` or `node gallery-backend/bundle.mjs` for `gallery`. Deploy the matching `dist-calendar/index.mjs` or `dist-gallery/index.mjs` as `index.mjs` at the ZIP root.

A Netlify rollback leaves Neon functions and data unchanged. After any release or repair, run **Temple health** manually and check the affected page in both languages.
