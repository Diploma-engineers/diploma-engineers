DIPLOMA ENGINEERS - CASHFREE AUTO UNLOCK (NO ADMIN APPROVAL)
===========================================================

इस ZIP में शामिल है:
- app.html                         Updated complete student app HTML
- api/create-order.js              Cashfree order creation (server-calculated price/coupon)
- api/verify-payment.js             Cashfree server verification + automatic course unlock
- api/cashfree-webhook.js           Signed webhook + automatic course unlock
- api/cleanup-cashfree-pending.js   पुराने Cashfree UTR/payment tracking cards की सफाई
- api/upload.js, api/upload-chunk.js PDF upload endpoints
- api/validate-coupon.js            Server-side coupon validation
- lib/                              Firebase, coupon और Drive helpers
- package.json                      Backend dependencies

PAYMENT FLOW
------------
1. Student Buy Course दबाता है और Cashfree checkout खुलता है।
2. Backend Admin catalog से course price/coupon दोबारा validate करके Cashfree order बनाता है।
3. Student payment सफलतापूर्वक पूरा करता है तो verify-payment API Cashfree से order_status=PAID confirm करती है।
4. Confirm होते ही Student Firebase में courseAccess/{uid}/{courseId} लिखा जाता है और course अपने आप unlock होता है।
5. Signed Cashfree webhook भी SUCCESS payment पर यही access दे सकता है। दोनों paths idempotent course-access record लिखते हैं।
6. FAILED / USER_DROPPED / CANCELLED / ACTIVE / unpaid order पर courseAccess नहीं बनता। Student को दोबारा Buy Course करके payment का मौका मिलता है।
7. Checkout बंद/क्रॉस/बैक करने पर कोई student-facing Payment Verification / Tracking card या Admin approval request नहीं बनती। Cashfree का internal order ledger cashfreeOrders में रह सकता है; वह student purchase request नहीं है।
8. Login पर cleanup endpoint पुराने Cashfree UTR tracking records/index को हटाता है। Gift order tracking इस cleanup का हिस्सा नहीं है।

VERCEL DEPLOYMENT
-----------------
1. ZIP extract करें। `de-final/` के अंदर की `api/`, `lib/` और `package.json` files को Vercel project root में merge/replace करें।
2. `de-final/app.html` को अपने deployed student app की मौजूदा HTML file (जिस नाम से app serve होती है) से replace करें। अगर आपकी live file `index.html` है तो updated app.html का content index.html में रखें।
3. मौजूदा अन्य project files को delete न करें। package.json dependencies merge करें।
4. Vercel Environment Variables:
   CASHFREE_APP_ID
   CASHFREE_SECRET_KEY
   CASHFREE_ENV = sandbox या production
   CASHFREE_API_VERSION = 2023-08-01
   APP_BASE_URL = https://diplomaengineers.vercel.app
   CASHFREE_WEBHOOK_URL = https://<your-vercel-domain>/api/cashfree-webhook
   STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON = diploma-app-9a378 project का service account JSON
   ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON = diplomaengineers-869df project का service account JSON
   GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON (PDF upload के लिए)
   DRIVE_FOLDER_ID (PDF upload के लिए)
   DRIVE_ORGANIZE_BY_BRANCH = true (optional)
   COURSE_VALIDITY_DAYS = 210 (optional)
5. Cashfree Dashboard में exact deployed `/api/cashfree-webhook` URL register करें और payment success/failure events enable करें।
6. Deploy के बाद Vercel पर Redeploy करें। पहले Sandbox में test करें।

IMPORTANT FIREBASE PROJECTS
---------------------------
- STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON: diploma-app-9a378
- ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON: diplomaengineers-869df
- Service-account JSON / private key को HTML या GitHub में कभी न रखें। केवल Vercel Environment Variables में रखें।

TEST CHECKLIST
--------------
A. Successful payment:
- Student login → paid course → Buy Course → Cashfree Sandbox successful payment.
- Network/API `/api/verify-payment` response में paid=true और unlocked=true आए।
- Student Firebase में `courseAccess/{uid}/{courseId}` record बने।
- Course card पर UNLOCKED दिखे और course खुल जाए। Validity 210 days है।

B. Checkout छोड़ना / Cancel / Failed:
- Cashfree checkout पर payment किए बिना cross/back/close करें या failed payment करें।
- कोई Payment Verification / Tracking card या Admin approval request नहीं आनी चाहिए।
- Course locked रहे और Buy Course दोबारा उपलब्ध हो।
- अगली कोशिश में नया Cashfree order बने।

C. Webhook:
- Cashfree Dashboard में configured webhook URL और secret/environment सही हों।
- Signed SUCCESS webhook पर courseAccess unlock होना चाहिए।

LIMITATIONS / SAFETY
--------------------
- इस environment में live Cashfree credentials और Firebase projects उपलब्ध नहीं हैं, इसलिए वास्तविक transaction या production Firebase write test नहीं किया गया है।
- Client-side success message अकेले access नहीं देता। केवल backend Cashfree PAID/SUCCESS verification से unlock होता है।
- Cashfree Secret और Firebase service-account private keys को सुरक्षित रखें।
