# GM Intelligence Hub

14 demonstration dashboards plus the Hospital portal (15 products), a hub page, 8 industry pages and a private enquiry page.
All data is made up.

## Pieces
- `assets/js/intelligence/catalog.js` dashboard definitions, sample data and the filter/search/sort rules (shared with the server)
- `assets/js/intelligence/app.js` dashboard engine, `forms.js` request form, `assets/css/intelligence.css`
- `assets/js/admin-leads.js` and `/admin-leads/` enquiry follow-up
- `backend/src/intelligence.js` Premium export, `leads.js` enquiries, `pdf.js`, `xlsx.js`
- `backend/migrations/0006_intelligence.sql`, `0007_inquiries.sql`
- `build/make-intelligence.mjs` writes the pages; `build/add-hub-nav.mjs` adds the menu entry
- Plan names and prices: the `PLANS` list at the top of `build/make-intelligence.mjs` (no payment is connected)

## Rebuild
Set `ROOT` in `build/page-shell.mjs` to this folder if needed, then:
`node build/make-hospital.mjs`, `node build/make-intelligence.mjs`, `node build/add-hospital-nav.mjs`,
`node build/add-hub-nav.mjs`, `python build/bump.py <site folder>`, `node build/make-sitemap.mjs`.
Test: `node backend/test/intelligence.mjs`, `hospital.mjs`, `leads.mjs`.

## Switching on downloads and stored enquiries
1. Deploy the backend (see HOSPITAL-SETUP.md) and apply migrations 0005, 0006 and 0007.
2. Add a paragraph to the Privacy Policy: what an enquiry stores (name, organisation, industry, country, business
   email or phone, message), why, how long, and how to ask for deletion.
3. Set `apiBase` in `assets/js/account-config.js`, rebuild the hospital page (its security policy names the server)
   and bump versions.
4. Approve Premium members at `/admin-members/`; read enquiries at `/admin-leads/` after signing in as administrator.

Until then the public pages offer no file, and the request form only prepares a message on the visitor's device.

## Limits
- Premium gates downloads. Everything on screen is free sample data; custom work is agreed per project.
- Exports contain the standard sample data, not changes made in a browser demo.
- PDF text is Latin only. No payments, live data connections or certifications.
- Dashboard demo pages are `noindex`; the hub and industry pages are in the sitemap.
