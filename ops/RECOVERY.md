# Temple website recovery guide

[Website](https://www.ammesharanam.online/) · [Health checks](https://github.com/manukoz00-sys/melukara-temple/actions/workflows/temple-health.yml) · [Netlify](https://app.netlify.com/) · [Neon](https://console.neon.tech/) · [Temple admin](https://www.ammesharanam.online/admin/)

## First five minutes

1. Open the failed run under **Temple health → check**. Note the time, check name and HTTP status. Each failed probe is tried again after 15 seconds. A monitor failure by itself does not establish a public outage.
2. Try the [homepage](https://www.ammesharanam.online/), [calendar](https://www.ammesharanam.online/calendar/) and [gallery](https://www.ammesharanam.online/#gallery) in a private window. Use mobile data to rule out local Wi-Fi problems. Allow a few seconds for the database to wake up. Avoid repeatedly streaming videos.
3. Check [Netlify status](https://www.netlifystatus.com/) and [Neon status](https://neonstatus.com/) as appropriate. Check usage before changing anything. Preserve the last working version. Never post setup codes, database URLs, private screenshots or passwords in the public repository.

## Match the symptom

| Symptom | First action | Next step |
| --- | --- | --- |
| Homepage, admin and calendar pages all fail | In Netlify, check **Usage & billing → General** and the current published deploy. | If the project is paused for quota, wait for renewal or have the owner explicitly approve a plan change. Republishing cannot restore credits. If the last release caused the issue, use the rollback steps below. |
| Browser warns about the certificate or domain | Check the domain renewal at the registrar and Netlify **Domain management → HTTPS**. | Compare the root and www records with the exact entries Netlify recommends for this project. Preserve existing records. Do not bypass warnings, switch nameservers or enter passwords until HTTPS works. |
| Missing page or script after a release | Check the failed filename in the release and compare with the previous working deploy. | Roll back the faulty site version. Build with `npm run build:site` and test the corrected files before the next production release. |
| Both feeds fail but the homepage opens | In Neon, check project status, compute, data transfer and Functions usage. Idle compute is normal. | If there is an incident or quota pause, wait for recovery or the indicated reset. The static contact and directions pages can still be used. Check both feeds again. |
| Only calendar data fails | Check the `poojas` function's active deployment and recent errors. For an empty calendar, check published dates in `upcoming_poojas` against Kerala time. | Add only confirmed future dates or correct the visibility of the intended row. Verify in both languages. Keep special festivals separate from monthly sponsorships. |
| Text missing or incorrect | Check the public page in both languages. Open Temple admin → Website content and check the relevant section. | For a mistake, load **Restore previous version**, then preview and publish. If the original text appears instead, check the `gallery` function and `temple_content` table before editing. |
| Only gallery data fails | Check the `gallery` function, then check the published items in Gallery admin. | If one file fails, check its preview, replace it with a smaller supported file or use a YouTube link. A hidden item remains stored. Keep a private original before replacing anything. |
| Cannot sign in or upload | Use the www address in a regular browser tab. Check the session and file limits. | Sign in again after expiry. After too many attempts wait five minutes. See [account recovery](../README.md#gallery-administration) only if the owner lost the password. Never reset it to diagnose a public outage. |
| No recent monitor runs | Check [Actions](https://github.com/manukoz00-sys/melukara-temple/actions/workflows/temple-health.yml) for a disabled, delayed or skipped workflow. | Re-enable it if disabled, then choose **Run workflow** on main. If repository visibility or runner pricing changed, review costs before enabling. |

## Keep the free plans healthy

- **Netlify**. Review usage at 150 credits remaining, defer nonessential releases at 75, and conserve the last 30 for visitor traffic. Batch code changes. Each successful production deploy normally costs 15 credits. Use the gallery editor and Neon calendar table for routine updates. Prefer YouTube for long or frequently viewed videos. Native email and in-app usage notifications occur at 50%, 75% and 100% consumed.
- **Neon**. Review the project dashboard at 70% and take action by 90% of the monthly compute or outbound data allowance. Check storage at 70%, 85% and 95%. Keep an eye on Functions separately. Branch counters are early warnings and may differ from billed totals. Check the dashboard before making decisions. Avoid always-open calendar pages on unattended screens because an active page refreshes once a minute. Do not run frequent database keep-alive pings.
- **Gallery**. Review storage at 210, 255 and 285 MiB of the 300 MiB application allowance. Keep a private backup of originals and captions. Replace bulky uploads with optimized photos or YouTube links. Hiding an upload prevents listing it but does not reclaim its space. The original static media and YouTube links do not count toward this upload allowance.
- **Calendar**. Add confirmed dates when less than 45 days remain. Calendar updates need no Netlify release.
- **Deleted entries**. Check the relevant [admin Trash or previous content version](../README.md#delete-entries-and-recover-mistakes) before considering database recovery.
- **Data loss**. Stop editing and record the time of the last correct data immediately. Review Neon's available restore window promptly. Restore to a separate branch for inspection before any production change. Never reseed an edited gallery or overwrite the live database as a troubleshooting step. Keep independent private backups. Git does not contain later gallery uploads or live calendar edits.

## Roll back and verify

1. For a confirmed bad Netlify release, open the project’s **Deploys** or version history. Preview the last known working production version, then use the rollback or publish-existing-version control. Restoring an older version can remove newer features. A Netlify rollback does not change Neon data or functions.
2. For a function regression, review the failed function logs and restore only the affected function from its last verified source using the [developer instructions](../README.md). Do not change database permissions or expose credentials.
3. Verify that the homepage opens, a photo expands with its caption, the calendar lists the next confirmed date, and the admin page shows the sign-in form. Check both Malayalam and English on a phone as well. Start a manual **Temple health** run and confirm it passes. Record the incident and recovery time privately.

## What the monitor covers

GitHub Actions checks public HTTPS pages and JavaScript hourly around minute 23 UTC. Scheduled runs starting in UTC hours 00, 04, 08, 12, 16 and 20 also check both public JSON feeds. Pushes to main and manual runs perform all checks. Scheduling can be delayed. The workflow reads public data only, uses no account credentials for the website and performs no automatic repairs. It skips private repositories. It does not play videos, sign in, test uploads, verify payments, or guarantee that every browser renders correctly.

For GitHub emails, check **Settings → Notifications → Actions** on the account that schedules the workflow. Select failure-only notifications if preferred. Public repositories may have schedules disabled after 60 days without activity. Keep the independent alert for missing checks enabled.

To test on a development machine with Node 24, run `npm ci`, `npm run build:site`, then `node --test ops/health.test.mjs`. This test simulates a calendar failure without touching the live site. Run `node ops/health.mjs` for a live read-only check, or add `--pages-only` to avoid waking Neon.

[Netlify credit rules](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) · [Netlify usage alerts](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/monitor-usage-for-credit-based-plans/) · [Neon plan limits](https://neon.com/pricing) · [GitHub schedule recovery](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
