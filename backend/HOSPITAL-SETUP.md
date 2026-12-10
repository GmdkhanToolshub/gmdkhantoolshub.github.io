# GM Hospital Intelligence: setup and deployment

## What is where
| Part | Files |
|---|---|
| Landing page (menu: Hospital Management) | `hospital-management/index.html` |
| Demo dashboard | `hospital-management/demo/index.html`, `assets/js/hospital/`, `assets/css/hospital.css` |
| Page builder and menu item | `build/make-hospital.mjs`, `build/add-hospital-nav.mjs` |
| Premium Excel export (server) | `backend/src/hospital.js`, `backend/src/xlsx.js`, `backend/migrations/0005_hospital.sql` |
| Tests | `backend/test/hospital.mjs` |

## Try it locally
Serve the folder with any static server and open `/hospital-management/`.

## Excel downloads are off until the account server is deployed
1. Follow `backend/README.md` to deploy the Worker and D1 database (needs your Cloudflare account; you type the keys).
2. Apply every migration, including `0005_hospital.sql`.
3. Set `apiBase` in `assets/js/account-config.js`, then run `node build/make-hospital.mjs` and `python build/bump.py <site folder>`.
4. A customer registers at `/account/`; you approve them at `/admin-members/`. Only approved, unexpired accounts get files.

The demo's "Excel" buttons never build a file in the browser.

## Publish the website part
```powershell
cd D:\GM_Claude\products\hospital
git add -A
git commit -m "Add GM Hospital Intelligence Portal"
git pull --rebase
git push origin HEAD:main
```
Undo with `git revert` of that commit.

## Not included
No patient database, staff sign-in per hospital, audit trail for clinical records, data residency or compliance assessment. Do not put real patient data into the demo.
