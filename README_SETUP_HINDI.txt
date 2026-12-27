DIPLOMA ENGINEERS - PAYMENT + PDF EARNING BACKEND
================================================

इस पैकेज में शामिल API:
  api/create-order.js       Cashfree order बनाता है
  api/verify-payment.js     Cashfree से payment status दोबारा जाँचता है और paid होने पर courseAccess unlock करता है
  api/cashfree-webhook.js   Cashfree signed webhook handler
  api/upload.js             Google Drive resumable upload session बनाता है
  api/upload-chunk.js       Authenticated PDF chunks को Google Drive तक proxy करता है
  lib/firebase.js           दोनों Firebase projects के Admin SDK connections और Student token verification
  lib/drive.js              Google Drive helper

IMPORTANT: यह Backend आपकी मौजूदा App HTML के request format के अनुसार बनाया गया है।
Live Cashfree/Google/Firebase credentials उपलब्ध न होने के कारण वास्तविक live transaction/upload test नहीं किया जा सकता।

DEPLOYMENT
----------
1) ZIP extract करें। इसके अंदर api/, lib/, package.json और यह README सीधे project root में होने चाहिए।
2) मौजूदा project की बाकी files को delete/replace न करें। केवल api और lib की इन files को merge करें। package.json की dependencies merge करें।
3) Vercel में निम्न Environment Variables जोड़ें:

CASHFREE_APP_ID                 Cashfree App ID
CASHFREE_SECRET_KEY             Cashfree Secret Key
CASHFREE_ENV                    sandbox या production (पहले sandbox)
CASHFREE_API_VERSION            2023-08-01
APP_BASE_URL                    https://diplomaengineers.vercel.app
CASHFREE_WEBHOOK_URL             https://diplomaengineers.vercel.app/api/cashfree-webhook (वैकल्पिक)

STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON
  Firebase project diploma-app-9a378 का पूरा Service Account JSON.
  इसे Firebase Console > Project settings > Service accounts से सुरक्षित रूप से बनाएँ।

ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON
  Firebase project diplomaengineers-869df का पूरा Service Account JSON.
  यह API courseCatalog पढ़ने के लिए उपयोग करती है।

GOOGLE_OAUTH_CLIENT_ID         Google Auth Platform > Clients > Diploma Engineers Web का Client ID
GOOGLE_OAUTH_CLIENT_SECRET     उसी OAuth Web Client का Client Secret
GOOGLE_OAUTH_REFRESH_TOKEN     OAuth Playground से बनाया गया Refresh Token; Playground में Use your own OAuth credentials चालू रखें
DRIVE_FOLDER_ID                Personal Gmail Google Drive के parent/root folder की ID
DRIVE_ORGANIZE_BY_BRANCH       true (branch/semester/subject/category folders)
COURSE_VALIDITY_DAYS             210 (optional)

4) Google Cloud Console में Google Drive API Enable करें। OAuth Client में Authorized redirect URI https://developers.google.com/oauthplayground होना चाहिए। OAuth Playground Settings में Use your own OAuth credentials चुनकर इसी Web Client का Client ID और Client Secret लगाएँ। Scope https://www.googleapis.com/auth/drive रखें और Offline access / Consent prompt के साथ Refresh Token बनाएँ। जिस Gmail से Authorize किया है, उसी Gmail के Drive में DRIVE_FOLDER_ID वाला folder होना चाहिए।
5) Cashfree Dashboard में webhook URL /api/cashfree-webhook register करें और payment success event enable करें।
6) पहले CASHFREE_ENV=sandbox रखें और sandbox credentials से परीक्षण करें। सभी tests पास होने के बाद ही production credentials और CASHFREE_ENV=production लगाएँ।
7) Vercel पर Redeploy करें। Runtime Logs में create-order, verify-payment, upload और upload-chunk देखें।

FIREBASE ACCESS NOTES
--------------------
- STUDENT service account diploma-app-9a378 project का होना जरूरी है; ADMIN service account diplomaengineers-869df project का होना जरूरी है।
- दोनों JSON को एक-दूसरे से बदलकर न रखें।
- Service Account JSON/Private Key को HTML, GitHub या public chat में कभी न डालें। केवल Vercel Environment Variables में रखें।

COUPON NOTE
-----------
मौजूदा App coupon discount को browser से amount के रूप में भेजती है। Backend client amount पर भरोसा नहीं करता।
जब तक actual coupon records/rules server-side verify नहीं किए जाते, discounted amount को reject किया जाएगा और user को coupon हटाकर Admin catalog price पर भुगतान करना होगा।
यह जानबूझकर रखा गया security check है ताकि कोई client amount को ₹1 करके paid access न ले सके। Coupon support जोड़ने के लिए Admin Panel के coupon database path/schema और validation rules को Backend में integrate करना होगा।

TEST CHECKLIST
--------------
A. Sandbox Cashfree:
  - Login student account
  - Published paid course का Admin catalog price सही हो
  - Student profile में valid email और 10 digit mobile हो
  - Pay Securely > Cashfree checkout खुले
  - Sandbox payment complete करें
  - Return पर verify-payment paid/unlocked response दे
  - student Firebase में courseAccess/{uid}/{courseId} status=approved बने
  - Course validity 210 days दिखे

B. PDF Earning:
  - Student app में login रहे
  - Earning page खोलें, Branch/Semester/Subject/Category चुनें
  - PDF select करके upload करें
  - Browser Network में POST /api/upload 200 और PUT /api/upload-chunk 200 responses देखें
  - Google Drive में nested folder के अंदर PDF आए
  - Firebase earningSubmissions/{uid} में Pending record बने

COMMON ERRORS
-------------
- STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON_MISSING: Student Firebase service account env missing.
- ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON_MISSING: Catalog Firebase service account env missing.
- DRIVE_OAUTH_CONFIG_MISSING: GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET या GOOGLE_OAUTH_REFRESH_TOKEN में से कोई Vercel Variable missing है।
- DRIVE_OAUTH_CLIENT_INVALID: Client ID / Client Secret गलत हैं या अलग OAuth Client के हैं।
- DRIVE_OAUTH_REFRESH_TOKEN_INVALID: Refresh Token expired/revoked है या अलग OAuth Client से बनाया गया था।
- DRIVE_FOLDER_ID missing: root folder ID env missing.
- CASHFREE_CREDENTIALS_MISSING: Cashfree App ID/Secret missing.
- Course price mismatch: Admin catalog price और client display price अलग है या coupon applied है.
- 401 upload: App HTML में token handoff fail; updated APP_FILE_COMPLETE_FINAL_PAYMENT_EARNING.html deploy करें और student को logout/login कराएँ.

SECURITY
--------
यह API Firebase ID tokens verify करती है। Cashfree Secret और Google private key server-side ही रहें। Vercel project access सीमित रखें। Production से पहले sandbox test करें।

OAUTH NOTE
-----------
- Drive upload अब Personal Gmail OAuth के जरिए होती है; Google Drive Service Account credentials का उपयोग नहीं होता।
- तीनों GOOGLE_OAUTH_* Variables एक ही OAuth Web Client के होने चाहिए। Refresh Token उसी Client ID/Secret से generate करें।
- External OAuth app Testing status में होने पर Google Drive scope का Refresh Token सामान्यतः 7 दिन में expire हो सकता है। स्थायी इस्तेमाल के लिए OAuth Consent Screen का Publishing status In production करें; Google verification / unverified-app limits लागू हो सकती हैं।
- Vercel Environment Variables बदलने के बाद Production deployment को Redeploy करें।
