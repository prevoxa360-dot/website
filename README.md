# Prevoxa360 Website

Responsive multi-page static website built with HTML, CSS and vanilla JavaScript.

## Pages
- `/` Home
- `/linkedin-management/` LinkedIn Management Program
- `/job-ready/` Job Ready Program
- `/about/` About Prevoxa360
- `/process/` Our Process
- `/results/` Results & Progress
- `/contact/` Contact / Talk to Expert
- `/privacy/` Privacy Policy
- `/terms/` Terms of Use

## Local preview
Run `python -m http.server 8000` from this folder and open http://localhost:8000.

## Deployment
Upload the contents of this folder to the root of your GitHub Pages repository or static hosting document root. Keep the `assets/` folder and all page folders in the same structure.

## Design system
The existing Prevoxa360 navy-and-gold theme, Plus Jakarta Sans / Inter typography, navigation, reveal animation, hover effects and WhatsApp floating action are retained from the supplied website project.

## Enquiry form
The existing Apps Script endpoint and form handler from the supplied project are retained in `assets/js/script.js`. The form uses the existing field contract. The browser's `no-cors` submission mode cannot confirm server-side acceptance; test a real enquiry in the connected Google Sheet before launch.


## Final deployment checklist
1. Upload the contents of this ZIP to the GitHub Pages repository root (not the ZIP file itself).
2. Keep the existing custom-domain DNS configuration and HTTPS setting unchanged.
3. Confirm `https://www.prevoxa360.com/` and `https://prevoxa360.com/` resolve to the intended canonical host.
4. In Google Search Console, submit `https://www.prevoxa360.com/sitemap.xml` and inspect the homepage plus both service pages.
5. Test each form with a real submission and confirm the row appears in the connected Google Sheet.

## Form delivery note
The existing Google Apps Script Web App URL and payload field names are retained. The browser sends JSON as `text/plain` so the request can be sent without a CORS preflight. Because the front end uses `no-cors`, the browser cannot read the Apps Script response; the success message therefore confirms only that the browser sent the request, not that a spreadsheet row was written. Verify the live Sheet after deployment. The Apps Script `doPost(e)` must parse `e.postData.contents` as JSON.
