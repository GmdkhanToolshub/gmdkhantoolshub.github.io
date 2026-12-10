# Intelligence Hub v2: audit and plan (2026-12-10)

## What exists
Static HTML/CSS/vanilla JS on GitHub Pages; shared header and footer taken from `gold-rate/index.html` by `build/page-shell.mjs`;
optional Cloudflare Worker + D1 backend (never deployed, so accounts and downloads are off). AdSense loader on 119 pages,
`ads.txt`, `CNAME`: not to be touched. New pages carry no ads.

## Gaps against the brief, and the plan
1. 15th product (Clinic), categories, themes, industry analysis, comparisons, tooltips, notifications.
2. Hospital: admissions, discharges, revenue, doctor and department performance, themes.
3. Exports follow filters; hospital PDF.
4. Enquiries stored and reviewed (backend, admin page), message fallback until deployed.
5. Eight landing pages with previews; menu entry; plan structure with prices "On request", payments off.

## Decisions
- No new framework or paid service. No payment integration.
- Dashboard demo pages stay `noindex` while AdSense is reviewing; hub and industry pages are indexable.
- Backup before this round: `products/backups/hospital-hub-before-v2-2026-12-10.tgz`.
