DIPLOMA ENGINEERS — COUPON SCHEMA DIAGNOSTIC (TEMPORARY)

Purpose
-------
This is NOT the final Cashfree coupon-payment fix. It safely reports the
field names and data types stored at Admin Firebase path /adminCoupons so
the payment endpoint can be updated without guessing your coupon structure.

Included
--------
api/coupon-schema-check.js

Before deployment
-----------------
1. Keep your existing lib/firebase.js in the project. This endpoint imports
   catalogApp() from ../lib/firebase and uses your existing Admin Firebase
   project configuration.
2. In Vercel Project Settings > Environment Variables, add:
   Name: COUPON_SCHEMA_DIAGNOSTIC_KEY
   Value: generate a long random secret (at least 32 characters).
3. Deploy this one temporary API route.

Run
---
Send a GET request to:
  https://YOUR-DOMAIN/api/coupon-schema-check

Include request header:
  x-diagnostic-key: YOUR_SECRET_VALUE

The JSON response contains field names and data types only. It does NOT
return coupon codes, coupon values, student records, or service-account data.

Afterward
---------
Share the JSON response here (you can redact any unexpected values, though
the endpoint is designed not to return them). Then the production
api/create-order.js can be updated to validate the exact coupon fields,
calculate the discount on the server, and save the exact Cashfree amount
for verify-payment.js.

IMPORTANT
---------
Do not replace create-order.js or verify-payment.js with guessed code.
Do not change Firebase security rules for this diagnostic.
Delete api/coupon-schema-check.js and remove the Vercel environment variable
after the schema has been captured.
