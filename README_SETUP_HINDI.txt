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
1) ZIP extract करें। ZIP के अंदर `de-final/` folder है। उसके अंदर की `api/`, `lib/`, `package.json` files को अपने Vercel project के root में merge करें।
2) मौजूदा project की बाकी files को delete न करें। केवल दी गई API files को उसी नाम की existing files से replace करें और बाकी upload/Drive files को सुरक्षित रखें। `package.json` की dependencies अपने मौजूदा package.json में merge करें।
3) Vercel में निम्न Environment Variables जोड़ें:

CASHFREE_APP_ID                 Cashfree App ID
CASHFREE_SECRET_KEY             Cashfree Secret Key
CASHFREE_ENV                    sandbox या production (पहले sandbox)
CASHFREE_API_VERSION            2023-08-01
APP_BASE_URL                    https://diplomaengineers.vercel.app
CASHFREE_WEBHOOK_URL             https://<your-vercel-domain>/api/cashfree-webhook (abandon/failure status updates के लिए set करें)

STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON
  Firebase project diploma-app-9a378 का पूरा Service Account JSON.
  इसे Firebase Console > Project settings > Service accounts से सुरक्षित रूप से बनाएँ।

ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON
  Firebase project diplomaengineers-869df का पूरा Service Account JSON.
  यह API courseCatalog पढ़ने के लिए उपयोग करती है।

GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON
  Google Drive API वाला Service Account JSON. Drive helper DRIVE_SERVICE_ACCOUNT_JSON या GOOGLE_SERVICE_ACCOUNT_JSON भी स्वीकार करता है।

DRIVE_FOLDER_ID                 Google Drive का parent/root folder ID
DRIVE_ORGANIZE_BY_BRANCH        true (branch/semester/subject/category folders)
COURSE_VALIDITY_DAYS             210 (optional)

4) Google Cloud Console में Google Drive API Enable करें। DRIVE_FOLDER_ID वाले Drive folder को Google Drive service account की client_email पर Editor permission दें।
5) CASHFREE_WEBHOOK_URL में अपना deployed backend domain डालें और Cashfree Dashboard में उसी `/api/cashfree-webhook` URL को register करें। Payment success तथा failed/user-dropped event notifications enable करें। इससे checkout छोड़ने/failed होने पर order status भी update होगा।
6) पहले CASHFREE_ENV=sandbox रखें और sandbox credentials से परीक्षण करें। सभी tests पास होने के बाद ही production credentials और CASHFREE_ENV=production लगाएँ।
7) Vercel पर Redeploy करें। Runtime Logs में create-order, verify-payment, upload और upload-chunk देखें।

FIREBASE ACCESS NOTES
--------------------
- STUDENT service account diploma-app-9a378 project का होना जरूरी है; ADMIN service account diplomaengineers-869df project का होना जरूरी है।
- दोनों JSON को एक-दूसरे से बदलकर न रखें।
- Service Account JSON/Private Key को HTML, GitHub या public chat में कभी न डालें। केवल Vercel Environment Variables में रखें।

COUPON CHECKOUT + ABANDONED CHECKOUT BEHAVIOUR
---------------------------------------------
इस अपडेट में Cashfree coupon checkout server-side enable है।
- api/create-order.js Admin Firebase के /courseCatalog/{courseId}/coupons, /courseCoupons/{courseId}/coupons/{CODE} और /publicAdminCoupons/{CODE} records को validate करता है।
- Founder/Admin coupon का owner, active state और selected-course restriction जाँची जाती है।
- Cashfree order में वही server-calculated discounted amount भेजा जाता है। Browser से भेजा amount trusted नहीं है; backend खुद amount पुनः calculate करता है और preview mismatch होने पर order रोक देता है।
- API response में amount/finalAmount लौटता है ताकि App checkout से पहले वही payable amount दिखा सके।
- FAILED, USER_DROPPED, CANCELLED, ACTIVE या unpaid स्थिति में status केवल cashfreeOrders में रखा जाता है। ऐसे प्रयास के लिए student-facing utrPurchases/userPurchaseIndex नहीं बनते। Course केवल Cashfree PAID की server verification या verified webhook के बाद unlock होता है।
- App में abandoned checkout लौटने पर session में रखे orderId से server verification दोबारा चलती है। Unpaid/failed result पर checkout बंद होता है, पुराने matching Cashfree pending UTR/index records साफ होते हैं, और Buy Course दोबारा उपलब्ध रहता है।

महत्वपूर्ण: Coupon metadata Admin project `diplomaengineers-869df` के Firebase Realtime Database में सही तरह मौजूद होना चाहिए। Founder/Admin coupon का `/publicAdminCoupons/{CODE}` record active होना चाहिए; Admin coupon के लिए `/adminProfiles/{uid}` में वही current `couponCode` तथा active profile होना चाहिए। Course-specific coupon `/courseCatalog/{courseId}/coupons` या `/courseCoupons/{courseId}/coupons` में उपलब्ध होना चाहिए।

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
- GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON missing: Drive service account env missing.
- DRIVE_FOLDER_ID missing: root folder ID env missing.
- CASHFREE_CREDENTIALS_MISSING: Cashfree App ID/Secret missing.
- Course price mismatch: Admin catalog price और client display price अलग है या coupon applied है.
- 401 upload: App HTML में token handoff fail; updated APP_FILE_COMPLETE_FINAL_PAYMENT_EARNING.html deploy करें और student को logout/login कराएँ.

SECURITY
--------
यह API Firebase ID tokens verify करती है। Cashfree Secret और Google private key server-side ही रहें। Vercel project access सीमित रखें। Production से पहले sandbox test करें।


COUPON CHECKOUT PATCH (SERVER-VERIFIED)
--------------------------------------
नए Coupon flow में Browser coupon discount खुद calculate नहीं करता।
1. POST /api/validate-coupon Admin Firebase के courseCatalog, courseCoupons और publicAdminCoupons records देखकर originalAmount, discountAmount और finalAmount देता है।
2. App वही server-calculated finalAmount दिखाता है।
3. POST /api/create-order coupon को फिर से server पर verify करता है और Cashfree order_amount में केवल server-calculated amount भेजता है। Browser से भेजे गए amount को price decision के लिए trust नहीं किया जाता।
4. Cashfree PAID verify-payment/webhook के बाद ही courseAccess unlock होता है। Failed/Cancelled/Abandoned checkout से course unlock नहीं होता।

DEPLOY IMPORTANT:
- ZIP के अंदर de-final folder की contents को Vercel project root में copy/overwrite करें।
- खास तौर पर api/create-order.js और lib/coupons.js overwrite हों तथा नया api/validate-coupon.js upload हो।
- Existing api/verify-payment.js, api/cashfree-webhook.js, lib/firebase.js, package.json और बाकी API files भी इसी ZIP में हैं।
- Vercel environment variables पहले से मौजूद रहने दें: STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON, ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON, CASHFREE_APP_ID, CASHFREE_SECRET_KEY, CASHFREE_ENV, APP_BASE_URL, CASHFREE_WEBHOOK_URL, CASHFREE_API_VERSION.
- Deploy के बाद /api/validate-coupon endpoint उपलब्ध होना चाहिए। App page reload/login के बाद coupon Apply test करें।
- पहले Cashfree Sandbox test करें; real transaction के बिना live success का दावा न करें।


IMPORTANT: CASHFREE ABANDONED CHECKOUT BEHAVIOUR
- create-order.js stores an initiated order only in cashfreeOrders/{orderId}.
- It does NOT create utrPurchases or userPurchaseIndex for an unpaid attempt.
- verify-payment.js and cashfree-webhook.js keep FAILED / USER_DROPPED / ACTIVE status in cashfreeOrders only and remove any matching legacy Cashfree pending row from utrPurchases.
- Only a confirmed PAID order creates courseAccess and a verified utrPurchases record.
- Therefore, leaving Cashfree without paying must leave the course locked and the Buy Course button available for retry.


FINAL CASHFREE FLOW - NO ADMIN PANEL COURSE APPROVAL
---------------------------------------------------
- Cashfree create-order writes only cashfreeOrders/{orderId}; it does not create utrPurchases or userPurchaseIndex.
- A payment unlocks only when verify-payment.js confirms Cashfree order_status=PAID or the signed Cashfree webhook confirms payment_status=SUCCESS.
- Successful payment writes courseAccess/{uid}/{courseId} directly with paid/verified/approved fields and expiry. No Admin Panel UTR approval is required.
- Failed, cancelled, USER_DROPPED, expired, or unpaid checkout never writes courseAccess, so the course stays locked and Buy is available again.
- api/cleanup-cashfree-pending.js is called by the app after student login to remove old pending Cashfree UTR tracking records created by previous app versions. It leaves non-Cashfree/manual requests untouched.
- The app reads courseAccess only. It no longer reads utrPurchases or userPurchaseIndex for course unlocking or card status.

Deploy the new api/cleanup-cashfree-pending.js file along with updated create-order.js, verify-payment.js and cashfree-webhook.js.
