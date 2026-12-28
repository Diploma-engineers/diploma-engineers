DIPLOMA ENGINEERS WEBSITE PACKAGE
================================

PACKAGE CONTENTS
----------------
index.html                         Updated homepage (Courses, Blogs, Branches, News preserved)
assets/css/index.css               Homepage CSS separated from HTML
assets/js/index-01.js ...           Homepage JavaScript blocks separated and loaded in original order
assets/js/firebase-client.js        Shared Firebase Student Auth/Database instance
assets/js/site-shell.js             Loads reusable Loader, Login Gate and Header
components/header/header.html       Header markup only
components/header/header.css        Header CSS only
components/header/header.js         Header interactions/profile/logout only
components/loader/loader.html       Reusable loading screen markup only
components/loader/loader.css        Loader styles only
components/loader/loader.js         Loader hide helper only
components/auth/auth-gate.html      Mandatory login/register card markup only
components/auth/auth-gate.css       Login gate styles only
components/auth/auth-gate.js        Firebase login/register/Google/reset-password logic

dEPLOY
------
1. Extract the ZIP preserving the folder structure.
2. Open the extracted de-website-package folder and upload/merge its CONTENTS (assets/, components/, docs/, README and index.html) into the same website root where index.html lives. Do not keep an extra de-website-package folder level in the live website.
3. Replace your current index.html with this package's index.html.
4. Do not upload only index.html. It depends on assets/ and components/.
5. The website must be served over HTTPS (Vercel/GitHub Pages/your HTTPS domain); Firebase Auth popup/redirect and module imports require a proper web origin.
6. Firebase Authentication -> Sign-in method: enable Email/Password and Google if you want the Google button.
7. Firebase Authentication -> Settings -> Authorized domains: add your exact website domain.

ADD THE SHARED HEADER + LOADER + LOGIN GATE TO EVERY OTHER PAGE
---------------------------------------------------------------
Keep each page's own HTML in its page file, and add these CSS links in <head> (adjust paths if page is nested):
<link rel="stylesheet" href="assets/css/site-shell.css">
The shell automatically loads the separate Header, Loader and Login Gate CSS files.

Add these containers immediately after <body>:
<div id="de-site-loader-mount"></div>
<div id="de-site-auth-mount"></div>
<div id="header"></div>

Add this module script just before </body>:
<script type="module" src="assets/js/site-shell.js"></script>

A ready-made example is docs/protected-page-template.html.
For a page stored in a subfolder, adjust relative asset paths (or use your site's correct root prefix).
The shell loads the common header into #header and the Loader/Login Gate into their mounts.

ACCOUNT BEHAVIOUR
-----------------
- Uses Firebase Authentication in project diploma-app-9a378, the same student project used by the website course checkout module.
- Existing Student accounts can log in with their existing email/password or Google identity.
- New accounts are created in Firebase Authentication and a basic /users/{uid} profile is created/updated.
- The login gate has no close/cancel button and prevents Escape from dismissing it.
- After successful authentication, the page is revealed and the profile icon appears in the header.
- Header profile menu links to app.html and offers Logout.

IMPORTANT SECURITY NOTE
-----------------------
Splitting HTML, CSS and JavaScript into separate files improves maintenance and reuse. It does NOT hide source code or prevent a visitor from downloading/viewing public frontend files. The login gate is a user-interface access gate only. Protect private data and actions with Firebase Realtime Database Security Rules, Firebase Storage Rules, and server-side API authentication/authorization. Never rely on a hidden page or a client-side login check as the only security boundary.

PAYMENT NOTE
------------
The existing homepage Cashfree course module is preserved and uses the existing same-origin /api/create-order, /api/validate-coupon and /api/verify-payment endpoints. Ensure those endpoints are deployed on the same website origin and have their required Cashfree/Firebase environment variables configured.
