# Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara

പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രം

[Website](https://www.ammesharanam.online/) · [English](https://www.ammesharanam.online/en/) · [Temple admin](https://www.ammesharanam.online/admin/) · [Health checks](https://github.com/manukoz00-sys/melukara-temple/actions/workflows/temple-health.yml) · [Recovery guide](ops/RECOVERY.md)

Malayalam opens by default. Visitors can switch to English, check dates, read prayers, view the gallery, find directions and call or message the temple. Visitors copy the UPI ID and use their own payment app. The website does not collect payments or take online bookings.

## Make everyday changes

Sign in to **Temple admin** with the existing password. You can publish changes without using GitHub, Netlify or the database dashboard. Open the relevant public page after publishing and check both languages.

| What you want to change | Where to go |
| --- | --- |
| Monthly pooja, regular pooja or festival date | [Calendar](https://www.ammesharanam.online/admin/#calendar) → Edit or Add pooja |
| One-time announcement | [Special poojas](https://www.ammesharanam.online/admin/#special) → Add special pooja |
| Hymn | [ദേവീ സ്തോത്രങ്ങൾ](https://www.ammesharanam.online/admin/#stotras) → Add stotram |
| Offerings and annual festivals | Website content → Offerings or Annual festivals |
| History, prayer, office bearers or directions | Website content → search in Malayalam or English, or choose All sections |
| Site name, menu links, footer, button text and headings | Website content → Menu & footer, Temple name & banner or the appropriate label section |
| Hide a home section or control | Website content → Show / hide |
| Slideshow speed and number of dates shown | Website content → Slideshow & calendar options |
| Phone, WhatsApp, travel origins, coordinates and map link | Website content → Phone, WhatsApp & map settings |
| Donation address | Website content → Donation UPI ID. Verify the recipient with the temple before confirming. |
| Photos, GIFs, videos, captions and albums | Gallery → Add media or select an item |

### Pooja dates and വഴിപാട് നടത്തുന്നവർ

1. Choose **Calendar** for a regular event. Select the Malayalam month for a monthly pooja. To reschedule, edit the existing record so it keeps its identity.
2. Enter the date in Kerala and the Malayalam name. Time is in IST. English, notes and public sponsor names are optional.
3. Use **വഴിപാട് നടത്തുന്നവർ** to enter one or more approved names for that event. A blank monthly field uses **Website content → Monthly sponsors**. A name overrides the default for that date only. **Hide the sponsor for this date** suppresses it. A festival on the same day keeps its own sponsor.
4. Choose **Save draft** to keep the entry private, or **Preview** and then **Publish**. Check the [calendar](https://www.ammesharanam.online/calendar/) and home page. Allow up to two minutes for calendar changes.

Home shows two upcoming dates by default. The calendar starts with four. Special poojas remain visible on both pages even when scheduled further ahead. Past events leave the public list at the end of the day in Kerala.

Names attached to **Offerings** and **Annual festivals** appear on the [Poojas page](https://www.ammesharanam.online/poojas/). These are separate from names for a particular date. Edit each where it belongs.

### Hymns and website text

- Open **ദേവീ സ്തോത്രങ്ങൾ** and choose **Add stotram**. Enter a Malayalam title and verses. Line breaks are preserved. English is optional. Use the arrows to reorder hymns.
- The [public hymns page](https://www.ammesharanam.online/stotras/) shows a placeholder whenever the list is empty. Edit that message in **Website content → All sections → Devi Stotrangal · heading & placeholder**.
- Choose **Preview changes** to compare old and new text. Choose **Publish changes** to save one section. Unpublished text stays in the current tab. Save long drafts separately.
- To hide a menu link, delete its label and publish. Use **Add text** to bring back that slot. Hiding a link or section is a display choice. Direct URLs and public feeds can still be accessed.
- If another editor has already saved a change, copy your work privately and reload the latest version before trying again.

### Media and recovery

The gallery accepts JPG, PNG, WebP, GIF, MP4 and YouTube links. Add a caption in at least one language. Photos are resized in the browser. Each upload can be up to 8 MiB after resizing. The site reserves 300 MiB for uploads and thumbnails. Hidden and trashed files still use this allowance.

| Action | How to undo it |
| --- | --- |
| Delete a calendar entry or a special pooja | View → Trash → Restore. It returns as a draft. Check Past for earlier dates. |
| Delete a gallery listing | Visibility → Trash → Restore. It returns hidden. |
| Publish a text or hymn change | Restore previous version → Preview changes → Publish changes. One previous version is kept per section. |

**Delete permanently** removes a trashed record and cannot be undone in admin. For uploaded media it frees storage. It does not delete original files included with the site, independent slideshow images, external YouTube videos or saved copies.

## How the live website works

| Part | Technology | Purpose |
| --- | --- | --- |
| Domain | Namecheap | The temple owns ammesharanam.online. Its DNS points visitors to Netlify. Keep the registration renewed. |
| Website hosting | Netlify, project delicate-tarsier-fccf25 | Serves the public pages, admin screen, fonts and original media over HTTPS. Deployment is manual. |
| Page builder | React, TypeScript, Vite and Node.js 24 | Generates Malayalam and English HTML from the site folder. CSS controls appearance and JavaScript loads current content. |
| Database | Neon PostgreSQL, project melukara-temple-calendar | The main branch uses neondb. It stores dates, content, uploaded media and admin access. |
| Calendar service | Neon Function **poojas** | Reads upcoming published events from upcoming_poojas. Visitors can only read this feed. |
| Content and admin service | Neon Function **gallery** | Serves public text and gallery data. Signed-in editors can change dates, media and website content. |
| Source and monitoring | GitHub and GitHub Actions | The main branch stores the code. Temple health checks the public pages and feeds. |

When a page opens, Netlify sends the built HTML. The browser then asks Neon for the latest published changes. If the content service is unavailable, original wording may appear. The donation ID is only displayed after the service responds. The browser checks the calendar every minute and reloads text when a visitor returns to the tab.

The database tables are **upcoming_poojas** for events, **temple_content** for current and previous text, **gallery_items** for media and **gallery_admin** for access. The existing special_sponsor column holds event sponsors for all pooja types. No database password is stored in the website.

## Access and monitoring

- Sign-in lasts up to two hours. Reloading requires signing in again. A new sign-in replaces the old session. Keep the password and one-time setup code private.
- **Set up access** is for first setup or owner recovery. Only the project owner should use the setup code in Neon → Tables → main → neondb → public → gallery_admin.
- GitHub runs a page check hourly and checks the feeds every four hours. Pushes to main and manual runs check both. A failed check retries once. See [recovery steps](ops/RECOVERY.md) before changing anything.
- Check [Netlify credits](https://app.netlify.com/teams/manukoz00-sys/billing/general) and [Neon usage](https://console.neon.tech/app/projects/dark-glitter-23240554) before large releases. Idle database compute is normal. Normal admin edits use the existing services and need no website deployment.

<details>
<summary>Owner recovery if the admin password is lost</summary>

Only the Neon project owner should run this in the main branch SQL Editor. It invalidates the password and current session. Use the new single-use code under **Set up access** and create a unique password of at least 14 characters. Never put a code or password in GitHub, screenshots or messages.

```sql
UPDATE public.gallery_admin SET setup_code=gen_random_uuid(), password_hash=NULL,
  salt=NULL, session_hash=NULL, expires_at=NULL, attempts=0 WHERE singleton;
```
</details>

## For developers making code changes

The live site uses **site/**, **public/**, **media-src/**, **calendar-backend/** and **gallery-backend/**. The older app, server and Render configuration are separate prototypes. For the live site, use Node.js 24 and run these commands from the repository root.

```sh
npm ci --include=dev
npm test
npm run build:site
node --test ops/health.test.mjs
```

Tests use a temporary PostgreSQL-compatible database called PGlite. The build creates **dist-site/**, including the admin page and sitemap. It joins the video parts and verifies their checksum.

1. For backend changes, run `node gallery-backend/bundle.mjs` or `node calendar-backend/bundle.mjs`. Zip each generated **index.mjs** at the archive root from **dist-gallery/** or **dist-calendar/** respectively. Deploy to the matching Neon Function, **gallery** or **poojas**, using Node 24. Verify the active version. Neon supplies DATABASE_URL privately.
2. The existing database is already initialized. Do not run seed scripts over live content. Review schema changes separately and preserve existing data.
3. For a website release, zip the **contents** of dist-site, including index.html, _headers and _redirects at the archive root. In the existing Netlify project use **Drop new files**, verify the domain and publish. Keep the previous version in History for rollback.
4. Push the matching source to GitHub main. A push runs the health check. The manual Netlify site and Neon Functions each have their own deployment step.
5. Check home, calendar, hymns, gallery, contact links and admin sign-in. Review the [latest health run](https://github.com/manukoz00-sys/melukara-temple/actions/workflows/temple-health.yml).

Layouts, routes, program logic, bundled slideshow files and the original HTML fallback require a code release. Admin edits to page titles and descriptions apply after JavaScript loads. Some search engines and social previews read only the original HTML.
