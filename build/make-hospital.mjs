// Builds /hospital-management/ (landing page) and /hospital-management/demo/ (the dashboard). Safe to re-run; run bump.py afterwards.
// The dashboard carries no ads, analytics or third-party scripts. The landing page carries no ads either.
import fs from 'fs';
import { buildPage, esc, faqLd, faqHtml, ROOT } from './page-shell.mjs';

const slug = 'hospital-management';
const apiBase = (fs.readFileSync(ROOT + 'assets/js/account-config.js', 'utf8').match(/apiBase:\s*'([^']*)'/) || [])[1] || '';
const connect = apiBase ? "'self' " + new URL(apiBase).origin : "'self'";
const CSP = `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src ${connect}; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`;

const heart = `<svg class="h-heart" viewBox="0 0 100 90" aria-hidden="true"><path d="M50 82C22 62 8 47 8 29 8 17 17 8 29 8c9 0 17 5 21 13 4-8 12-13 21-13 12 0 21 9 21 21 0 18-14 33-42 53z" fill="none" stroke="#13CBE8" stroke-width="6" stroke-linejoin="round"/><path d="M12 46h22l7-14 10 28 8-18 5 4h24" fill="none" stroke="#5EEBFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const win = (x, y) => `<rect x="${x}" y="${y}" width="16" height="14" rx="2" fill="#3C8DFF"/><rect x="${x}" y="${y}" width="16" height="6" rx="2" fill="#7FC0FF"/>`;
const tree = (x, y, r) => `<rect x="${x - 2}" y="${y}" width="5" height="22" fill="#8A5A34"/><circle cx="${x}" cy="${y - 4}" r="${r}" fill="#2FBF5B"/><circle cx="${x - r * .35}" cy="${y - 10}" r="${r * .6}" fill="#5BDB7E"/>`;
const hospital = `<svg class="h-building" viewBox="0 0 330 170" aria-hidden="true"><rect x="20" y="158" width="292" height="8" rx="4" fill="#DDE7F7"/><rect x="62" y="56" width="62" height="104" fill="#E9F1FF"/><rect x="208" y="56" width="62" height="104" fill="#E9F1FF"/><rect x="112" y="22" width="108" height="138" rx="4" fill="#FFFFFF"/><rect x="106" y="14" width="120" height="12" rx="3" fill="#C9D8F2"/><rect x="150" y="32" width="32" height="32" rx="6" fill="#fff" stroke="#C9D8F2"/><path d="M162 37h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#EF3B4A"/>${[72, 96].map(x => [70, 94, 118].map(y => win(x, y)).join('')).join('')}${[220, 244].map(x => [70, 94, 118].map(y => win(x, y)).join('')).join('')}${[124, 148, 172, 196].map(x => [74, 98].map(y => win(x, y)).join('')).join('')}<rect x="144" y="124" width="44" height="36" rx="3" fill="#2F6FE0"/><path d="M166 124v36" stroke="#BBD6FF" stroke-width="3"/><rect x="134" y="116" width="64" height="9" rx="3" fill="#13CBE8"/>${tree(36, 128, 22)}${tree(296, 124, 26)}<circle cx="70" cy="154" r="12" fill="#2FBF5B"/><circle cx="262" cy="154" r="14" fill="#2FBF5B"/></svg>`;

const demo = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="robots" content="noindex,follow">
<title>Demo dashboard | GM Hospital Intelligence Portal</title>
<link rel="icon" href="../../assets/img/pwa/gm-logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="../../assets/css/hospital.css?v=00000000">
</head>
<body class="h-app">
<a class="h-skip" href="#h-view">Skip to content</a>
<div class="h-banner">Demonstration with made-up data. Do not enter real patient information. <a href="../">About the portal</a></div>
<div class="h-frame">
<header class="h-head"><p class="h-brand">GM Hospital Intelligence <b>Management Dashboard</b></p></header>
<div class="h-window">
<div class="h-art" id="h-art"></div>
<div class="h-winbar"><button type="button" id="h-menu" class="h-iconbtn h-burger" data-icon="menu" aria-label="Menu" aria-expanded="false"></button><span class="h-dots" aria-hidden="true"><i></i><i></i><i></i></span>
<div class="h-searchbox" data-icon="search"><input id="h-search" type="search" placeholder="Search patient, doctor, or appointment..." aria-label="Search patients, doctors and appointments" autocomplete="off"><div id="h-found" class="h-found" hidden></div></div>
<span class="h-grow"></span>
<select id="h-theme" class="h-theme" aria-label="Theme"><option value="classic">Operations Navy</option><option value="dark">Executive Dark</option><option value="white">Clinical White</option><option value="aurora">Premium Aurora</option></select>
<button type="button" id="h-refresh" class="h-iconbtn" data-icon="refresh" aria-label="Refresh dashboard"></button>
<div class="h-pop"><button type="button" id="h-bell" class="h-iconbtn" data-icon="bell" aria-label="Notifications"><span id="h-dot" class="h-dot"></span></button><div id="h-notes" class="h-menu" hidden><b>Sample notifications</b><ul></ul></div></div>
<div class="h-pop"><button type="button" id="h-user" class="h-avatar" data-icon="user" aria-label="User profile"></button><div id="h-me" class="h-menu" hidden><b>Demo user</b><p>Hospital administrator (demonstration)</p><a href="#settings">Settings</a><span id="settings" hidden></span><a href="../../account/">Sign in for Premium</a><a href="../">Leave the demo</a></div></div>
</div>
<div class="h-body">
<nav class="h-side" id="h-nav" aria-label="Portal sections"></nav>
<main class="h-main">
<div class="h-heading"><h1 id="h-title">Dashboard</h1><p id="h-sub"></p></div>
<div id="h-view"></div>
<noscript><p>This demonstration needs JavaScript.</p></noscript>
</main>
</div>
</div>
</div>
<dialog id="h-dialog"><form id="h-form"></form></dialog>
<dialog id="h-upgrade" aria-labelledby="h-up-title"><h2 id="h-up-title">Excel and PDF export are Premium features</h2><p id="h-why"></p>
<ul><li>Patient, appointment, doctor and department reports</li><li>Bed occupancy, billing and inventory reports</li><li>One consolidated management report with a summary</li><li>Reports follow your search, filters and dates, and use the standard sample data, not edits made in this demo</li></ul>
<p class="h-note">Pricing is agreed per hospital. No payment is taken on this page.</p>
<div class="h-row"><a class="h-btn primary" href="../#upgrade">See plans and request access</a><a class="h-btn" href="../../account/">Sign in</a><button type="button" class="h-btn" id="h-close">Keep using the demo</button></div></dialog>
<div id="h-toast" class="h-toast" role="status" aria-live="polite"></div>
<div id="h-print" class="h-print"></div>
<script src="../../assets/js/account-config.js?v=00000000"></script>
<script src="../../assets/js/scene.js?v=00000000"></script>
<script src="../../assets/js/hospital/data.js?v=00000000"></script>
<script src="../../assets/js/hospital/app.js?v=00000000"></script>
</body>
</html>
`;
fs.mkdirSync(ROOT + slug + '/demo', { recursive: true });
fs.writeFileSync(ROOT + slug + '/demo/index.html', demo, 'utf8');

const url = 'https://gmtoolshub.com/' + slug + '/';
const title = 'Hospital Management Dashboard Demo for Hospitals and Clinics | GM';
const desc = 'Try a hospital management dashboard with made-up data: patients, appointments, beds, billing, pharmacy and lab reports. Excel and PDF reports are a Premium feature.';
const faqs = [
  ['What is GM Hospital Intelligence Portal?', 'A management dashboard for hospitals, clinics and medical centres. The public version is a working demonstration with made-up data, so a team can see how patients, appointments, beds, billing and stock would look before discussing their own setup.'],
  ['Can we use the demo for real patients?', 'No. The demo saves changes only in the browser of the person using it and is not built to hold medical records. Do not enter real patient information.'],
  ['Why can free users not download Excel or PDF files?', 'Excel and PDF reports are part of Premium. The files are built on the server only after it has confirmed an approved Premium account, so hiding or editing the button in a browser does not unlock them.'],
  ['Is it HIPAA or GDPR certified?', 'No certification or independent assessment has been done, and none is claimed. A system that holds patient data needs a privacy review for the countries it is used in.'],
  ['Which currencies and date formats are supported?', 'The demo can display PKR, SAR, AED, QAR, OMR, BHD, KWD, USD, GBP, EUR and others, with matching date formats and time zones. It changes the display; it does not convert amounts.'],
  ['What does a real deployment involve?', 'Your own server and database, sign-in for each member of staff with permissions, backups, an audit trail, data migration and training. It is scoped and priced for each organisation.']
];
const feat = (t, d) => `<article class="card"><h3>${t}</h3><p>${d}</p></article>`;
const plan = (name, price, items, cta, href, cls = '') => `<article class="card h-plan ${cls}"><h3>${name}</h3><p class="h-price">${price}</p><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul><a class="btn ${cls ? 'btn-primary' : 'btn-ghost'}" href="${href}">${cta}</a></article>`;
const main = `
<section class="page-hero h-hero"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">Hospital Management</li></ol></nav>
<span class="eyebrow">GM Hospital Intelligence Portal</span><h1>See your hospital's day on <span class="gradient-text">one dashboard</span></h1>
<p class="lead">Patients, appointments, doctors, beds, billing, pharmacy, lab reports, inventory and staff in one place. Try the demonstration with made-up data; no sign-up.</p>
<div class="btn-row"><a class="btn btn-primary btn-lg" href="demo/">Open the free demo</a><a class="btn btn-ghost btn-lg" href="#request">Request a demonstration</a></div></div></section>
<section class="section"><div class="container"><figure class="h-shotwrap"><a href="demo/"><img src="../assets/img/hospital/dashboard.webp" width="1200" height="1196" alt="The demonstration dashboard: patient, appointment, doctor and bed totals, four charts, today's appointments and quick actions" class="h-shot"></a><figcaption class="small muted">The demonstration dashboard with made-up data.</figcaption></figure></div></section>
<section class="section alt" id="features"><div class="container"><div class="section-head"><h2>What you can try today</h2><p>Every item below works in the demo.</p></div><div class="grid grid-3">
${feat('Patients and appointments', 'Register, edit and remove sample patients. Book appointments; the same doctor cannot be booked twice for one time.')}
${feat('Doctors and departments', 'Availability, consultation fees, lead doctor and patient counts for each department.')}
${feat('Wards and beds', 'Assign a bed, discharge a patient and watch occupancy update.')}
${feat('Billing', 'Create invoices, mark them paid or unpaid and print one.')}
${feat('Pharmacy and inventory', 'Stock in and out, with items at or below reorder level flagged.')}
${feat('Lab reports and staff', 'Follow samples from collection to ready, and keep a staff list by shift.')}
</div></div></section>
<section class="section" id="excel"><div class="container prose" style="max-width:860px"><h2>Excel and PDF reports for management meetings (Premium)</h2><p>Premium accounts can download PDF reports, or formatted workbooks with a branded header row, filters, sensible column widths, real dates and a summary sheet whose totals are Excel formulas:</p>
<ul><li>Patient records and appointment reports</li><li>Doctor and department reports</li><li>Bed occupancy and billing summaries</li><li>Inventory and pharmacy stock</li><li>One consolidated management workbook</li></ul>
<p>The public demonstration only ever exports made-up data.${apiBase ? '' : ' Premium accounts are not switched on yet, so downloads are not available at this time.'}</p></div></section>
<section class="section alt" id="upgrade"><div class="container"><div class="section-head"><h2>Plans</h2><p>Prices are agreed with each organisation. Nothing is charged on this website for these plans.</p></div><div class="grid grid-3">
${plan('Free demo', 'Free', ['Interactive dashboard', 'Sample hospital data', 'Basic charts', 'No Excel or PDF downloads'], 'Open the demo', 'demo/')}
${plan('Professional', 'On request', ['Excel reports', 'Detailed management reports', 'Department, appointment and bed analytics', 'Reports adjusted to your headings'], 'Request access', '#request', 'h-featured')}
${plan('Enterprise', 'On request', ['Several hospitals or branches', 'Role-based staff access', 'Your branding and currency', 'Dedicated deployment, scoped per project'], 'Discuss your setup', '#request')}
</div><p class="small muted">Enterprise items are delivered as a project after requirements are agreed; they are not part of the public demo.</p></div></section>
<section class="section" id="request"><div class="container prose" style="max-width:860px"><h2>Request a demonstration</h2><p>Tell us your organisation, city and country, the number of beds or consulting rooms, and what you most want to see on one screen. We will arrange a walk-through using sample data.</p><div class="btn-row"><a class="btn btn-primary" href="../contact/">Contact GM</a><a class="btn btn-ghost" href="../solutions/">Other business solutions</a></div>
<h2>Demo and customer portal are separate</h2><p>The demo at this address is open to everyone and holds only sample data. A customer portal for real records is not part of this website: it would be set up on its own server, with sign-in, permissions, backups and a privacy review before any patient information is entered.</p></div></section>
<section class="section alt"><div class="container prose" style="max-width:860px"><h2>Questions</h2>${faqHtml(faqs)}</div></section>
`;
const ld = [{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'GM Hospital Intelligence Portal (demonstration)', applicationCategory: 'BusinessApplication', operatingSystem: 'Any modern web browser', url, description: desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Free demonstration' } }, faqLd(faqs)];
buildPage({ slug, title, desc, ld, main, extraHead: '<link rel="stylesheet" href="../assets/css/hospital.css?v=00000000">\n', ads: false });
console.log('built', url);
