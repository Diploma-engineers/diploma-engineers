DIPLOMA ENGINEERS — MODULAR PROJECT
===================================

FILES
-----
app.html                 Student application
admin.html               Admin panel
css/app/app-styles.css   Student app CSS
css/admin/admin-styles.css
                         Admin panel CSS
js/app/                  Student app JavaScript (script order preserved)
js/admin/                Admin JavaScript (script order preserved)
vercel.json              Vercel routes and headers
PROJECT-MANIFEST.json    Project inventory
UPLOAD-README.txt        This guide

VERCEL DEPLOYMENT (RECOMMENDED)
-------------------------------
1. Extract this ZIP.
2. Import the extracted project folder into a GitHub repository, or deploy it
   with Vercel CLI.
3. In Vercel, set Root Directory to diploma_engineers (if the repository
   contains the outer folder); Framework Preset: Other.
4. Leave Build Command and Output Directory empty.
5. Deploy. Open /app.html (or /app) and /admin.html (or /admin).

GITHUB PAGES
------------
Upload the CONTENTS of diploma_engineers to the repository root.
Enable Settings → Pages → Deploy from a branch → main → /(root).
Open /app.html and /admin.html. GitHub Pages ignores vercel.json rewrites.

IMPORTANT
---------
• Upload the entire folder structure. Do not rename or move CSS/JS files.
• Keep app.html, admin.html, css/, js/, vercel.json and manifest together.
• Existing Firebase/Cloudinary configuration, URLs, external scripts and inline
  event handlers were retained. Verify Firebase authorized domains, database
  and storage rules, Cloudinary settings and payment gateway configuration.
• Deployment cannot guarantee external services or permissions are configured.
• No intentional feature redesign was made. Test login, admin permissions,
  uploads, payments, course reader, notes and test series after deployment.
