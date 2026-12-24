CAMPUS ADMIN REGISTRATION API — TARGET PROJECT LOCKED

Deploy these files at the ROOT of the Vercel project connected to diplomaengineers.vercel.app:
  api/campus-admin-register.js
  package.json

Vercel Environment Variables (Production + Preview if needed):
1) SOURCE_FIREBASE_SERVICE_ACCOUNT_JSON = service-account JSON from diploma-app-9a378
2) ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON = service-account JSON from diplomaengineers-869df

The API checks project_id in both JSON credentials and refuses to create an account if the IDs do not match.

Verified Campus Admin claim is read from diploma-app-9a378 /giftClaims/{studentUid}/1.
New Firebase Authentication account is created in diplomaengineers-869df.
Profile records are written to diplomaengineers-869df Realtime Database:
  /adminProfiles/{newAdminUid}
  /teamProfiles/{newAdminUid}
  /adminAccess/{newAdminUid}

Keep the API endpoint URL in Student App pointed to:
https://diplomaengineers.vercel.app/api/campus-admin-register

Do not expose service-account JSON in HTML, GitHub, or chat. Add firebase-admin to existing root package.json instead of overwriting unrelated dependencies if your project already has a package.json.
