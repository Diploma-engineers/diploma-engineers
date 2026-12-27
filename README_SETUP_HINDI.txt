DIPLOMA ENGINEERS - PDF EARNING UPLOAD BACKEND

FILES
  api/upload.js
  api/upload-chunk.js
  lib/drive.js
  package.json

INSTALL / DEPLOY
1. Apne existing Vercel project ke root folder mein api/upload.js aur api/upload-chunk.js rakhein.
2. lib/drive.js ko project ke root ke lib/drive.js path par rakhein. (Agar lib folder nahi hai to banayein.)
3. package.json ki dependency google-auth-library install hogi. Existing package.json ho to dependency merge karein, poori file overwrite na karein.
4. Vercel project -> Settings -> Environment Variables mein ye variables add karein:

   GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON = Google Cloud service account key ka poora JSON (single-line JSON)
   DRIVE_FOLDER_ID = Google Drive ke parent folder ID
   DRIVE_ORGANIZE_BY_BRANCH = true

   DRIVE_ORGANIZE_BY_BRANCH=true par folders auto-create honge:
   Parent Folder / Branch / Semester / Subject / Category / PDF
   false par PDF seedha DRIVE_FOLDER_ID folder mein upload hogi.

5. Google Cloud Console mein Google Drive API enable karein.
6. Service Account email ko DRIVE_FOLDER_ID wale Google Drive folder ke saath Editor access dein.
   Agar parent folder Shared Drive mein hai, service account ko Shared Drive member bhi banayein.
7. Deploy / redeploy Vercel.

IMPORTANT
- Node.js 18.17+ required (native fetch).
- DRIVE_FOLDER_ID Google Drive folder URL ka ID hota hai. Example URL:
  https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp
  ID = 1AbCdEfGhIjKlMnOp
- Is API ko existing App HTML ke current request format ke saath banaya gaya hai:
  POST /api/upload JSON: fileName,size,branch,category,subject,semester,title
  PUT /api/upload-chunk raw PDF bytes + X-Upload-Url, X-Upload-Start, X-Upload-End, X-Upload-Total
- Frontend 3 MB chunks bhejta hai. API 8 MB tak ka chunk accept karti hai.
- Service-account JSON ko kabhi HTML/JavaScript, GitHub public repo, ya chat mein paste na karein. Sirf Vercel Environment Variables mein rakhein.
- Ye version aapki current frontend request mein Firebase ID token nahi bheje jaane ke karan student identity ko server-side verify nahi karta. Production public earning uploads ke liye next security update mein frontend se Firebase ID token bhejna, token verify karna, per-user limits aur upload rate limiting lagana zaroori hai.
- Google Drive upload success hone ke baad frontend existing postMessage event se Firebase submission record save karne ki koshish karta hai. Is API ka kaam Drive upload hai; parent page ka Firebase message listener alag se kaam karna chahiye.
