
import {getDatabase,ref,get,push,set,update,onValue} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import {getApps} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";

// Expose the payment opener as soon as this module starts. Function declarations
// are hoisted, so the course-detail Buy button can call it even before the rest
// of the payment module finishes initializing.
window.openCoursePayment = openPayment;

const paidCourseIds=[]; // Hardcoded ₹99 courses removed. Firebase catalog courses remain enabled.
const courseNames={};
const overlay=document.getElementById('paymentOverlay'),courseEl=document.getElementById('paymentCourseName'),utrEl=document.getElementById('paymentUTR'),submitEl=document.getElementById('paymentSubmit'),statusEl=document.getElementById('paymentStatus');
let db=null,auth2=null,currentUid=null,currentProfile={},currentCourse=null,accessUnsub=null,homeAccessUnsub=null,appliedCoupon=null,currentPaymentAmount=99,currentOriginalPaymentAmount=99;
let activeCashfreeOrderId='';let cashfreeReturnCheckInFlight=false;
const COURSE_PAYMENT_UPI_ID='astar22072006-1@okaxis';
function courseUpiPaymentUri(amount,courseId){
 const value=Math.max(0,Number(amount)||0).toFixed(2);
 const title=String(courseNames[courseId]||getCourseDisplayName(courseId)||courseId||'Diploma Engineers Course').slice(0,70);
 const params=new URLSearchParams({pa:COURSE_PAYMENT_UPI_ID,pn:'Diploma Engineers',am:value,cu:'INR',tn:'Course payment - '+title});
 return 'upi://pay?'+params.toString();
}
function loadLocalQrLibrary(){
 if(window.QRCode)return Promise.resolve(window.QRCode);
 if(window.__deQrLibraryPromise)return window.__deQrLibraryPromise;
 window.__deQrLibraryPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';script.async=true;
  script.onload=()=>window.QRCode?resolve(window.QRCode):reject(new Error('QR library did not initialize'));
  script.onerror=()=>reject(new Error('QR library could not load'));document.head.appendChild(script);
 });return window.__deQrLibraryPromise;
}
async function refreshCoursePaymentQR(){
 const img=overlay?.querySelector('.payment-qr');if(!img||!currentCourse)return;
 const upiUri=courseUpiPaymentUri(currentPaymentAmount,currentCourse);
 const renderId=(window.__deQrRenderId||0)+1;window.__deQrRenderId=renderId;
 img.dataset.upiUri=upiUri;img.dataset.qrSource='auto-generated';img.alt='UPI QR for ₹'+Number(currentPaymentAmount).toFixed(2);
 img.style.setProperty('display',selectedCoursePayMethod==='qr'?'block':'none','important');img.style.setProperty('visibility','visible','important');img.style.setProperty('opacity','1','important');
 img.style.setProperty('width','min(280px,80vw)','important');img.style.setProperty('height','auto','important');img.style.setProperty('min-height','180px','important');img.style.setProperty('object-fit','contain','important');
 img.removeAttribute('src');
 const note=overlay.querySelector('.payment-note');if(note)note.textContent='Generating UPI QR for ₹'+Number(currentPaymentAmount).toFixed(2)+'…';
 const showHosted=()=>{
  if(renderId!==window.__deQrRenderId)return;
  const encoded=encodeURIComponent(upiUri);
  const urls=[
   'https://quickchart.io/qr?size=360&margin=2&text='+encoded,
   'https://api.qrserver.com/v1/create-qr-code/?size=360x360&format=png&margin=12&data='+encoded
  ];let n=0;
  const next=()=>{
   if(renderId!==window.__deQrRenderId)return;
   if(n>=urls.length){img.removeAttribute('src');if(note)note.textContent='QR image could not load. Open your UPI app and pay '+COURSE_PAYMENT_UPI_ID+' exactly ₹'+Number(currentPaymentAmount).toFixed(2)+', then submit the UTR.';return;}
   img.onerror=()=>{img.onerror=null;n++;next();};
   img.onload=()=>{if(renderId!==window.__deQrRenderId)return;img.dataset.qrSource='hosted-generated';img.style.setProperty('display',selectedCoursePayMethod==='qr'?'block':'none','important');if(note)note.textContent='Scan this QR with any UPI app and pay exactly ₹'+Number(currentPaymentAmount).toFixed(2)+'. UPI ID: '+COURSE_PAYMENT_UPI_ID+'. Enter your UTR after payment.';};
   img.src=urls[n++];
  };next();
 };
 try{
  const QR=await loadLocalQrLibrary();if(renderId!==window.__deQrRenderId)return;
  const holder=document.createElement('div');
  new QR(holder,{text:upiUri,width:360,height:360,colorDark:'#111827',colorLight:'#ffffff',correctLevel:QR.CorrectLevel.M});
  await new Promise(resolve=>setTimeout(resolve,100));if(renderId!==window.__deQrRenderId)return;
  const canvas=holder.querySelector('canvas');const generated=holder.querySelector('img');
  const dataUrl=(canvas&&canvas.toDataURL('image/png'))||(generated&&generated.src)||'';
  if(!dataUrl)throw new Error('QR image was not generated');
  img.onload=()=>{if(renderId!==window.__deQrRenderId)return;img.dataset.qrSource='local-generated';if(note)note.textContent='Scan this QR with any UPI app and pay exactly ₹'+Number(currentPaymentAmount).toFixed(2)+'. UPI ID: '+COURSE_PAYMENT_UPI_ID+'. Enter your UTR after payment.';};
  img.onerror=()=>{img.onerror=null;showHosted();};img.src=dataUrl;
 }catch(err){console.warn('[Diploma Engineers] Local QR generation failed; using hosted QR fallback:',err);showHosted();}
}

// Coupon entry is enabled only for courses loaded from the Firebase Admin catalog.
 // Founder-created Admin coupons are validated from the Admin Firebase public index.
 // Cashfree is the only paid-course checkout. No student-facing UTR or admin approval queue is used.
function isFirebaseUploadedCourse(courseId){
 const id=String(courseId||'');
 if(!id)return false;
 const catalog=(window.__deAdminCourseCatalog||{});
 if(catalog[id] && typeof catalog[id]==='object' && Object.keys(catalog[id]).length>0)return true;
 try{
  const card=Array.from(document.querySelectorAll('#adminUploadedCourseGrid .admin-uploaded-course, .admin-uploaded-course'))
   .find(el=>String(el.dataset.paidCourse||el.getAttribute('data-admin-course-buy')||'')===id || !!el.querySelector(`[data-admin-course-buy="${CSS.escape(id)}"]`));
  if(card)return true;
 }catch(e){}
 return false;
}
function setCouponVisibility(courseId){
 const box=document.getElementById('paymentCouponBox');
 const enabled=isFirebaseUploadedCourse(courseId);
 if(box){box.style.setProperty('display',enabled?'block':'none','important');box.setAttribute('aria-hidden',enabled?'false':'true');}
 const input=document.getElementById('paymentCouponCode');
 const apply=document.getElementById('applyCouponBtn');
 if(input){input.disabled=!enabled;if(!enabled)input.value='';}
 if(apply){apply.disabled=!enabled;}
 if(!enabled){appliedCoupon=null;couponStatus('');}
 return enabled;
}
const esc=v=>String(v??'').replace(/[&<>'"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m]));
const COURSE_VALIDITY_DAYS=210;
const COURSE_DAY_MS=24*60*60*1000;
function courseDateMs(value){
  if(value===null||value===undefined||value==='')return 0;
  if(typeof value==='object'){
    if(Number.isFinite(Number(value.toMillis)))return Number(value.toMillis());
    if(Number.isFinite(Number(value.seconds)))return Number(value.seconds)*1000;
    if(Number.isFinite(Number(value._seconds)))return Number(value._seconds)*1000;
  }
  const n=Number(value);
  if(Number.isFinite(n)&&n>0)return n<1e12?n*1000:n;
  const parsed=Date.parse(String(value));
  return Number.isFinite(parsed)?parsed:0;
}
function courseRecordDates(v){
  v=v&&typeof v==='object'?v:{};
  let approvedAt=courseDateMs(v.approvedAt??v.approvalAt??v.verifiedAt??v.approvedOn??v.grantedAt??v.updatedAt??v.modifiedAt??v.createdAt??v.approvedDate??v.verifiedOn);
  let expiresAt=courseDateMs(v.expiresAt??v.expiryAt??v.validUntil??v.validityEnd??v.expiryDate);
  if(!approvedAt&&expiresAt)approvedAt=expiresAt-COURSE_VALIDITY_DAYS*COURSE_DAY_MS;
  if(!expiresAt&&approvedAt)expiresAt=approvedAt+COURSE_VALIDITY_DAYS*COURSE_DAY_MS;
  return {approvedAt,expiresAt};
}
async function getCourseApprovalRecord(uid,courseId,dbInstance=null){
  if(!uid||!courseId)return null;
  // Cashfree server verification writes courseAccess directly. The Admin Panel UTR queue is not used for course access.
  const databases=[];
  try{if(typeof studentDb!=='undefined'&&studentDb)databases.push(studentDb);}catch(e){}
  if(dbInstance&& !databases.includes(dbInstance))databases.push(dbInstance);
  try{if(typeof db!=='undefined'&&db&&!databases.includes(db))databases.push(db);}catch(e){}
  const paths=[`courseAccess/${uid}/${courseId}`];
  for(const database of databases){
    for(const path of paths){
      try{
        const snap=await get(ref(database,path));
        if(!snap.exists())continue;
        const raw=snap.val();
        if(path.startsWith('courseAccess/')){
          if(raw&&typeof raw==='object')return raw;
          if(raw===true)return {approved:true,verified:true,status:'approved'};
        }
        if(raw&&typeof raw==='object'){
          if(isApproved(raw,courseId))return raw;
          const rows=Object.values(raw).filter(x=>x&&typeof x==='object'&&isApproved(x,courseId));
          if(rows.length){rows.sort((a,b)=>courseDateMs(b.approvedAt??b.approvalAt??b.verifiedAt??b.grantedAt??b.updatedAt??b.createdAt)-courseDateMs(a.approvedAt??a.approvalAt??a.verifiedAt??a.grantedAt??a.updatedAt??a.createdAt));return rows[0];}
        }
      }catch(e){console.warn('[Course validity record lookup]',path,e);}
    }
  }
  return null;
}
function courseExpiryInfo(v,courseId='',uid=currentUid){
  if(v===true||!v||typeof v!=='object')return {expired:false,expiresAt:0,approvedAt:0};
  const dates=courseRecordDates(v);
  const key='de_course_approval_'+String(uid||'guest')+'_'+String(courseId||v.courseId||v.purchaseId||'course');
  let start=dates.approvedAt;
  if(!start){try{start=courseDateMs(localStorage.getItem(key));}catch{}}
  const expiresAt=dates.expiresAt||(start?start+COURSE_VALIDITY_DAYS*COURSE_DAY_MS:0);
  return {expired:!!expiresAt&&Date.now()>=expiresAt,expiresAt,approvedAt:start};
}
const isApproved=(v,courseId='')=>{
if(v===true)return true;
if(!v)return false;
if(typeof v==='string')return ['verified','approved','active','granted','success','true'].includes(v.toLowerCase());
if(typeof v!=='object')return false;
const status=String(v.status??v.purchaseStatus??v.accessStatus??'').toLowerCase();
if(['rejected','denied','revoked','blocked','failed','cancelled','canceled'].includes(status))return false;
const yes=x=>x===true||['true','approved','verified','active','granted','success'].includes(String(x??'').toLowerCase());
const approved=yes(v.verified)||yes(v.approved)||yes(v.isApproved)||yes(v.access)||yes(v.hasAccess)||yes(v.accessGranted)||yes(v.paid)||['approved','verified','active','granted','success'].includes(status);
return approved&&!courseExpiryInfo(v,courseId).expired;
};

/* courseAccess is written only after server-side Cashfree PAID verification. */
const hasCourseAccess=(v,courseId='')=>{
// A created Cashfree order is not course access. Unlock only after the server
// writes an explicit approved/verified/paid access record.
return isApproved(v,courseId);
};
// Share approval helpers across the independent Firebase module scripts.
window.__deCourseGetApprovalRecord=getCourseApprovalRecord;
window.__deCourseRecordDates=courseRecordDates;
window.__deCourseDateMs=courseDateMs;
function showStatus(t,type='warn'){statusEl.textContent=t;statusEl.className='payment-status '+type;statusEl.style.display=t?'block':'none';}
function closePayment(){
 // Close the enlarged QR preview as well as the payment sheet. The preview is
 // a separate fixed overlay, so hiding only paymentOverlay could leave the QR
 // visible on top of the app after the payment card was closed.
 const qrPreview=document.getElementById('deQrInlinePreview');
 if(qrPreview){qrPreview.classList.remove('is-open');qrPreview.setAttribute('aria-hidden','true');const previewImg=qrPreview.querySelector('img');if(previewImg)previewImg.removeAttribute('src');}
 overlay.style.display='none';overlay.setAttribute('aria-hidden','true');
 if(accessUnsub){accessUnsub();accessUnsub=null;}currentCourse=null;
}
function openCourse(courseId){
  closePayment();
  // Admin-created catalog courses open the integrated reader/player inside this app.html.
  // No separate course-reader.html or lecture-player.html file is required.
  if(!paidCourseIds.includes(String(courseId))){
    if(typeof window.openIntegratedCourse==='function'){
      window.openIntegratedCourse(String(courseId));
    }else{
      window.__dePendingCourseId=String(courseId);
      window.dispatchEvent(new CustomEvent('de:open-integrated-course',{detail:{courseId:String(courseId)}}));
    }
    return;
  }
  if(typeof window.navigateTo==='function')window.navigateTo(courseId);
}
async function accessValue(courseId){if(!db||!currentUid)return null;const s=await get(ref(db,`courseAccess/${currentUid}/${courseId}`));return s.exists()?s.val():null;}
function watchAccess(courseId){
 if(accessUnsub){accessUnsub();accessUnsub=null;}
 if(!db||!currentUid)return;
 accessUnsub=onValue(ref(db,`courseAccess/${currentUid}/${courseId}`),snap=>{
  if(isApproved(snap.val(),courseId)){
   setPaidCardState(courseId,'approved');
   closePayment();
   showVerifyTick();
   setTimeout(()=>openCourse(courseId),450);
  }
 },err=>console.warn('Course access listener:',err));
}
async function loadAdminUploadedPaymentQR(courseId){
 const img=overlay?.querySelector('.payment-qr'); if(!img)return;
 const fallback='https://anubhavfinance.wordpress.com/wp-content/uploads/2026/08/img_20260825_1112204877039392245140523.png';
 const valid=v=>typeof v==='string'&&/^(https?:|data:image\/)/i.test(v.trim());
 const directQR=node=>{
  if(!node||typeof node!=='object')return '';
  // Prefer the payment QR fields saved by the Admin Course Upload form.
  const keys=['qrImage','paymentQr','paymentQR','paymentImage','qrUrl','qrURL','qrImageUrl','paymentQrUrl','paymentQRUrl','paymentImageUrl','qrCodeUrl','upiQr','upiQR','upiQrUrl'];
  for(const k of keys){const v=node[k];if(valid(v))return v.trim();}
  return '';
 };
 const setQR=url=>{img.onerror=()=>{img.onerror=null;img.src=fallback;img.dataset.qrSource='fallback';};img.src=url;img.dataset.qrSource=url===fallback?'fallback':'course-firebase';};
 try{
  let catalogCourse=(window.__deAdminCourseCatalog||{})[String(courseId)]||{};
  let courseQR=directQR(catalogCourse);
  // Catalog listener may not have finished when a student opens the payment modal.
  if(!courseQR){
   const base='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
   try{
    const res=await fetch(base+'/courseCatalog/'+encodeURIComponent(String(courseId))+'.json',{cache:'no-store'});
    if(res.ok){const fresh=await res.json();if(fresh&&typeof fresh==='object'){catalogCourse=fresh;courseQR=directQR(fresh);}}
   }catch(e){console.warn('Direct course QR lookup failed',e);}
  }
  if(courseQR){setQR(courseQR);return;}
  // Legacy fallback paths are checked only when this course has no uploaded QR.
  const base='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
  const paths=['courses/'+encodeURIComponent(String(courseId))+'.json','courses.json','paymentSettings.json','settings/payment.json','settings.json','appSettings.json','paymentQR.json','paymentQr.json','paymentConfig.json','config/payment.json','adminSettings/payment.json','upiSettings.json'];
  const findLegacyQR=(node,depth=0)=>{if(!node||depth>5)return '';if(typeof node==='string')return valid(node)?node.trim():'';if(Array.isArray(node)){for(const x of node){const f=findLegacyQR(x,depth+1);if(f)return f;}return '';}if(typeof node==='object'){for(const k of ['qrUrl','qrURL','qrImage','qrImageUrl','paymentQr','paymentQR','paymentQrUrl','paymentQRUrl','upiQr','upiQR','upiQrUrl','paymentImage','paymentImageUrl','qrCodeUrl']){const v=node[k];if(valid(v))return v.trim();}for(const [k,v] of Object.entries(node)){if(/qr|payment|upi/i.test(k)){const f=findLegacyQR(v,depth+1);if(f)return f;}}}return '';};
  for(const path of paths){try{const res=await fetch(base+'/'+path,{cache:'no-store'});if(!res.ok)continue;const data=await res.json();let found='';if(path==='courses.json')found=directQR(data?.[courseId]||data?.[String(courseId)]||{});else found=directQR(data)||findLegacyQR(data);if(found){setQR(found);img.dataset.qrSource='legacy-firebase';return;}}catch(e){}}
 }catch(e){console.warn('Could not load course payment QR from Firebase',e);}
 setQR(fallback);img.dataset.qrSource='fallback';
}
function couponStatus(message,type='info'){
 const el=document.getElementById('couponStatus');if(!el)return;
 el.textContent=message||'';el.className='coupon-status'+(message?' '+type:'');
}
function couponImageFrom(data){
 if(typeof data==='string' && /^(https?:|data:image\/)/i.test(data.trim()))return data.trim();
 if(!data||typeof data!=='object')return '';
 const keys=['qrImage','paymentQr','paymentQR','paymentImage','qrUrl','qrURL','qrImageUrl','paymentQrUrl','paymentQRUrl','paymentImageUrl','qrCodeUrl','upiQr','upiQR','upiQrUrl','imageUrl','image','qr','qrCode','paymentQrImage','qr_image','payment_qr','upi_qr'];
 for(const k of keys){const v=data[k];if(typeof v==='string'&&/^(https?:|data:image\/)/i.test(v.trim()))return v.trim();}
 // Also support differently-capitalized keys from older admin uploads.
 for(const [k,v] of Object.entries(data)){if(/^(qr.?image|payment.?qr|qr.?url|upi.?qr|payment.?image|image.?url)$/i.test(k)&&typeof v==='string'&&/^(https?:|data:image\/)/i.test(v.trim()))return v.trim();}
 return '';
}
function findCouponInMap(map,code){
 if(!map||typeof map!=='object')return null;
 const wanted=String(code||'').trim().toUpperCase();
 for(const [k,v] of Object.entries(map)){if(String(k).trim().toUpperCase()===wanted)return v;}
 // Some admin screens store coupon records as an array with a `code` field.
 if(Array.isArray(map)){for(const v of map){if(v&&String(v.code||v.couponCode||v.coupon||'').trim().toUpperCase()===wanted)return v;}}
 return null;
}
async function findCouponRecord(courseId,code){
 const catalog=(window.__deAdminCourseCatalog||{})[String(courseId)]||{};
 const codeMaps=[catalog.coupons,catalog.couponCodes,catalog.paymentCoupons,catalog.qrCoupons,catalog.coupon_codes,window.__dePaymentCoupons,window.__deCoupons];
 for(const map of codeMaps){const hit=findCouponInMap(map,code);if(hit!==null&&hit!==undefined)return hit;}
 const encoded=encodeURIComponent(String(code||'').trim());
 const paths=[
  `courseCatalog/${courseId}/coupons/${encoded}`,
  `courseCatalog/${courseId}/couponCodes/${encoded}`,
  `courseCatalog/${courseId}/paymentCoupons/${encoded}`,
  `courseCoupons/${courseId}/${encoded}`,
  `paymentCoupons/${encoded}`,
  `coupons/${encoded}`,
  `couponCodes/${encoded}`,
  `courseCatalog/${courseId}/coupons`,
  `courseCatalog/${courseId}/couponCodes`,
  `paymentCoupons`,`coupons`,`couponCodes`
 ];
 for(const path of paths){
  try{const snap=await get(ref(db,path));if(snap.exists()){
    const val=snap.val();
    if(/\/(coupons|couponCodes|paymentCoupons)$/.test(path)){const hit=findCouponInMap(val,code);if(hit!==null&&hit!==undefined)return hit;}
    else return val;
  }}catch(e){/* try alternate coupon storage paths */}
 }
 const base='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
 for(const path of paths){try{const r=await fetch(base+'/'+path.split('/').map(encodeURIComponent).join('/')+'.json',{cache:'no-store'});if(r.ok){const v=await r.json();if(v!==null&&v!==undefined){if(/\/(coupons|couponCodes|paymentCoupons)$/.test(path)){const hit=findCouponInMap(v,code);if(hit!==null&&hit!==undefined)return hit;}else return v;}}}catch(e){}}
 // Public, minimal coupon index: exposes only coupon code, QR, and owning admin UID.
 try{const r=await fetch(base+'/publicAdminCoupons/'+encodeURIComponent(String(code).trim().toUpperCase())+'.json',{cache:'no-store'});if(r.ok){const p=await r.json();if(p&&p.active!==false)return {...p,code,couponCode:code,couponOwnerUid:String(p.adminUid||p.couponOwnerUid||''),price:p.price??(window.__deAdminCourseCatalog||{})[String(courseId)]?.price??99,source:'publicAdminCoupons'};}}catch(e){console.warn('Public admin coupon lookup failed',e);}

 // Admin-generated coupons live in the separate Diploma Engineers Admin Firebase.
 // Read the public coupon first, then its private record/profile for QR fallback and active status.
 const adminBase='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
 const codeKey=String(code||'').trim().toUpperCase();
 const readAdmin=async path=>{
  try{const r=await fetch(adminBase+'/'+path.split('/').map(encodeURIComponent).join('/')+'.json',{cache:'no-store'});if(r.ok)return await r.json();}catch(e){}
  return null;
 };
 try{
  let adminCoupon=await readAdmin('publicAdminCoupons/'+codeKey);
  if(!adminCoupon || typeof adminCoupon!=='object') adminCoupon=await readAdmin('adminCoupons/'+codeKey);
  if(adminCoupon && typeof adminCoupon==='object'){
   const owner=String(adminCoupon.adminUid||adminCoupon.couponOwnerUid||adminCoupon.ownerUid||adminCoupon.uid||'');
   const [access,profile,privateCoupon]=owner?await Promise.all([
    readAdmin('adminAccess/'+owner),
    readAdmin('adminProfiles/'+owner),
    readAdmin('adminCoupons/'+codeKey)
   ]):[null,null,null];
   const merged={...(privateCoupon&&typeof privateCoupon==='object'?privateCoupon:{}),...adminCoupon};
   const disabled=v=>!v || v.active===false || v.enabled===false || v.isActive===false ||
     ['inactive','disabled','deactivated','blocked','suspended','removed'].includes(String(v.status||v.accountStatus||'').toLowerCase());
   if(disabled(merged) || (access && disabled(access)) || (profile && disabled(profile))){
    return null;
   }
   return {...merged,code,couponCode:code,couponOwnerUid:owner,adminUid:owner,source:'admin'};
  }
 }catch(e){console.warn('Admin coupon lookup failed:',e);}
 return null;
}
function updatePaymentPriceDisplay(amount){
 const value=Number(amount);
 if(!Number.isFinite(value)||value<1)return;
 const price=overlay.querySelector('.payment-price');
 if(price)price.textContent='₹'+value.toLocaleString('en-IN',{maximumFractionDigits:2})+' INR';
 const head=overlay.querySelector('.payment-head h3');
 if(head)head.textContent='Course Purchase • ₹'+value.toLocaleString('en-IN',{maximumFractionDigits:2});
}
function restoreCoursePaymentPrice(message='',type='info'){
 const raw=Number(currentOriginalPaymentAmount);
 currentPaymentAmount=Number.isFinite(raw)&&raw>=1?raw:99;
 appliedCoupon=null;
 updatePaymentPriceDisplay(currentPaymentAmount);
 if(message)couponStatus(message,type);
 return currentPaymentAmount;
}
async function callServerCouponCheck(courseId,code=''){
 const user=auth2?.currentUser;
 if(!user)throw new Error('Please sign in again before applying a coupon.');
 const token=await user.getIdToken(true);
 const response=await fetch('/api/validate-coupon',{
  method:'POST',
  headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
  body:JSON.stringify({courseId:String(courseId),couponCode:String(code||'').trim().toUpperCase()})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.error||result.message||'The server could not verify this coupon. Please try again.');
 const original=Number(result.originalAmount),final=Number(result.finalAmount),discount=Number(result.discountAmount||0);
 if(!Number.isFinite(original)||original<1||!Number.isFinite(final)||final<1||final>original||!Number.isFinite(discount)||discount<0){
  throw new Error('The server returned an invalid course price. Please contact support.');
 }
 return {...result,originalAmount:original,finalAmount:final,discountAmount:discount};
}
async function refreshPaymentBasePriceFromServer(courseId){
 try{
  const pricing=await callServerCouponCheck(courseId,'');
  if(String(currentCourse)!==String(courseId))return;
  currentOriginalPaymentAmount=pricing.originalAmount;
  if(!appliedCoupon){currentPaymentAmount=pricing.finalAmount;updatePaymentPriceDisplay(currentPaymentAmount);}
 }catch(error){console.warn('[Cashfree course price refresh]',error?.message||error);}
}
async function applyPaymentCoupon(){
 if(!currentCourse||!isFirebaseUploadedCourse(currentCourse)){restoreCoursePaymentPrice('', 'info');return;}
 const input=document.getElementById('paymentCouponCode');
 const btn=document.getElementById('applyCouponBtn');
 const code=String(input?.value||'').trim().toUpperCase();
 if(!code){restoreCoursePaymentPrice('Enter a coupon code first.','warn');return;}
 if(btn)btn.disabled=true;
 couponStatus('Verifying coupon securely…','info');
 try{
  const pricing=await callServerCouponCheck(currentCourse,code);
  if(!pricing.couponCode||String(pricing.couponCode).toUpperCase()!==code)throw new Error('The server did not confirm this coupon code.');
  if(pricing.finalAmount>=pricing.originalAmount)throw new Error('This coupon does not reduce the course price.');
  currentOriginalPaymentAmount=pricing.originalAmount;
  currentPaymentAmount=pricing.finalAmount;
  appliedCoupon={code,label:code,source:'server-verified',expectedAmount:pricing.finalAmount,discountAmount:pricing.discountAmount,owner:String(pricing.couponOwnerUid||'')};
  updatePaymentPriceDisplay(currentPaymentAmount);
  couponStatus(`Coupon ${code} verified ✓ You save ₹${pricing.discountAmount.toLocaleString('en-IN',{maximumFractionDigits:2})}. Final payable amount: ₹${pricing.finalAmount.toLocaleString('en-IN',{maximumFractionDigits:2})}.`,'ok');
 }catch(error){
  restoreCoursePaymentPrice(error?.message||'Coupon could not be verified.','err');
 }finally{if(btn)btn.disabled=false;}
}
async function openPayment(courseId){
 // Recover Firebase's persisted signed-in user if the auth-state callback has
 // not populated currentUid yet. Do not block opening the QR card for guests;
 // require sign-in only when they submit the UTR/purchase request.
 if(!currentUid && auth2?.currentUser){
   try{await loadProfile(auth2.currentUser);}catch(e){console.warn('[Diploma Engineers] Could not refresh signed-in profile:',e);}
 }
 const signedIn=!!currentUid;
 if(signedIn){
   const a=await accessValue(courseId).catch(()=>null);if(isApproved(a)){setPaidCardState(courseId,'approved');openCourse(courseId);return;}
 }
 currentCourse=courseId;setCouponVisibility(courseId);courseEl.textContent=courseNames[courseId]||getCourseDisplayName(courseId)||courseId;
 const courseRecord=(window.__deAdminCourseCatalog||{})[String(courseId)]||{};
 const courseCard=getCourseCard(courseId);
 const courseThumb=String(courseRecord.thumbnail||courseRecord.thumbnailUrl||courseRecord.bannerUrl||courseRecord.imageUrl||courseRecord.coverImage||courseRecord.coverUrl||courseCard?.querySelector('.de-firebase-course-banner-image')?.currentSrc||courseCard?.querySelector('img')?.currentSrc||'').trim();
 const preview=document.getElementById('paymentCoursePreview'),previewImg=document.getElementById('paymentCourseThumbnail');
 if(preview&&previewImg){if(courseThumb){previewImg.src=courseThumb;previewImg.alt=(courseNames[courseId]||getCourseDisplayName(courseId)||'Course')+' thumbnail';preview.style.display='flex';previewImg.onerror=()=>{preview.style.display='none';previewImg.removeAttribute('src');};}else{preview.style.display='none';previewImg.removeAttribute('src');}}
 const cardPriceRaw=Number(String(courseCard?.dataset?.price||courseCard?.getAttribute('data-price')||'').replace(/[^0-9.]/g,''));
 const priceRaw=Number(courseRecord.price??courseRecord.amount??(Number.isFinite(cardPriceRaw)&&cardPriceRaw>0?cardPriceRaw:99));
 const price=Number.isFinite(priceRaw)&&priceRaw>=1?priceRaw:99;
 currentOriginalPaymentAmount=price;
 const priceEl=overlay.querySelector('.payment-price');if(priceEl)priceEl.textContent='₹'+price.toLocaleString('en-IN',{maximumFractionDigits:2})+' INR';const head=overlay.querySelector('.payment-head h3');if(head)head.textContent='Secure Course Purchase';
 utrEl.value='';appliedCoupon=null;currentPaymentAmount=price;const couponInput=document.getElementById('paymentCouponCode');if(couponInput)couponInput.value='';couponStatus('');const couponBox=document.getElementById('paymentCouponBox');if(couponBox)couponBox.style.display='none';setCouponVisibility(courseId);const cashfreeNote=document.getElementById('cashfreePayNote');if(cashfreeNote)cashfreeNote.textContent='Secure payment powered by Cashfree. UPI, QR, cards and other enabled payment methods appear in checkout.';document.getElementById('paymentStudentName').value=currentProfile.name||'';document.getElementById('paymentStudentBranch').value=currentProfile.branch||'';document.getElementById('paymentStudentMobile').value=currentProfile.mobile||'';document.getElementById('paymentStudentEmail').value=currentProfile.email||'';showStatus('');submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 overlay.style.setProperty('display','flex','important');overlay.style.setProperty('visibility','visible','important');overlay.style.setProperty('opacity','1','important');overlay.style.setProperty('z-index','2147483646','important');overlay.setAttribute('aria-hidden','false');
 const modal=overlay.querySelector('.payment-modal');if(modal){modal.style.setProperty('display','flex','important');modal.style.setProperty('position','relative','important');modal.style.setProperty('z-index','1','important');}
 if(signedIn){watchAccess(courseId);refreshPaymentBasePriceFromServer(courseId);}else showStatus('Please sign in to continue to Cashfree checkout.','warn');
}

let legacyCashfreeCleanupForUid='';
async function cleanupLegacyCashfreeTracking(user){
 if(!user||legacyCashfreeCleanupForUid===user.uid)return;
 const key='de_cashfree_legacy_cleanup_v2_'+user.uid;
 try{if(sessionStorage.getItem(key)==='done'){legacyCashfreeCleanupForUid=user.uid;return;}}catch(e){}
 legacyCashfreeCleanupForUid=user.uid;
 try{
  const token=await user.getIdToken();
  const response=await fetch('/api/cleanup-cashfree-pending',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'Legacy Cashfree cleanup failed.');
  try{sessionStorage.setItem(key,'done');}catch(e){}
  if(Number(result.removed||0)>0)console.info('[Diploma Engineers] Removed old abandoned Cashfree tracking entries:',result.removed);
 }catch(error){legacyCashfreeCleanupForUid='';console.warn('[Diploma Engineers] Could not clean old abandoned Cashfree tracking entries:',error);}
}
async function loadProfile(user){currentUid=user.uid;currentProfile={name:user.displayName||'Engineer',email:user.email||'',profilePic:user.photoURL||'',mobile:'',branch:'Diploma Member',college:'',semester:''};try{const s=await get(ref(db,`users/${user.uid}`));if(s.exists())currentProfile={...currentProfile,...(s.val()||{})};}catch(e){console.warn('Profile read:',e);}window.__deStudentBranch=String(currentProfile.branch||currentProfile.branchName||currentProfile.department||'').trim();cleanupLegacyCashfreeTracking(user);applyPaidCards();loadApprovedHomeCourses();setTimeout(()=>{window.sortStudentCourseCards?.();window.refreshUploadedCourseCards?.();},200);}
function getCourseCard(courseId){
  return document.querySelector(`.course-card[data-paid-course="${CSS.escape(courseId)}"]`) ||
    Array.from(document.querySelectorAll('.course-card')).find(c=>c.querySelector(`button[onclick*="${courseId}"]`));
}
function setPaidCardState(courseId,state){
 const card=getCourseCard(courseId);if(!card)return;
 const approved=state==='approved';
 card.dataset.paidCourse=courseId;
 card.dataset.paidState=approved?'approved':'unpaid';
 card.classList.add('paid-course-card');
 const badge=card.querySelector('.free-badge:not(.de-firebase-course-price)');
 const isFirebaseCourse=card.classList.contains('admin-uploaded-course');
 if(isFirebaseCourse){
  const buy=card.querySelector('[data-admin-course-buy]');
  const explore=card.querySelector('[data-admin-course-explore]');
  if(badge){badge.textContent=approved?'✓ ACCESS GRANTED':`₹${getCoursePrice(courseId)} • UPI`;badge.classList.add('paid-badge');}
  if(explore){explore.innerHTML='<i class="fa-solid fa-compass"></i> Explore';explore.onclick=e=>{e.preventDefault();e.stopPropagation();openCourse(courseId);};}
  if(buy){
   buy.style.display=approved?'none':'inline-flex';
   if(approved){buy.removeAttribute('aria-label');}
   else{
    buy.innerHTML='<i class="fa-solid fa-qrcode"></i> Buy Course ₹'+getCoursePrice(courseId);
    buy.setAttribute('aria-label','Buy course');
    buy.onclick=e=>{e.preventDefault();e.stopPropagation();openPayment(courseId);};
   }
  }
  card.onclick=e=>{if(e.target.closest('button,a,input,select,textarea'))return;openCourse(courseId);};
  return;
 }
 const btn=card.querySelector('button');if(!btn)return;
 if(badge){badge.textContent=approved?'✓ ACCESS GRANTED':'₹'+getCoursePrice(courseId)+' • UPI';badge.classList.add('paid-badge');}
 if(approved){
  btn.innerHTML='<i class="fa-solid fa-unlock"></i> Access Your Course';
  btn.onclick=e=>{e.preventDefault();e.stopPropagation();openCourse(courseId);};
  card.onclick=e=>{if(e.target.closest('button,a,input,select,textarea'))return;openCourse(courseId);};
 }else{
  btn.innerHTML='<i class="fa-solid fa-lock"></i> Pay ₹'+getCoursePrice(courseId)+' & Access';
  btn.onclick=e=>{e.preventDefault();e.stopPropagation();openPayment(courseId);};
  card.onclick=e=>{if(e.target.closest('button,a,input,select,textarea'))return;openPayment(courseId);};
 }
}
async function syncPaidCardState(courseId){
 if(!currentUid)return;
 const access=await accessValue(courseId).catch(()=>null);
 setPaidCardState(courseId,isApproved(access)?'approved':'unpaid');
}
async function applyPaidCards(){
  paidCourseIds.forEach(id=>{
    document.querySelectorAll(`button[onclick*="${id}"]`).forEach(btn=>{
      const card=btn.closest('.course-card'); if(!card)return;
      card.dataset.paidCourse=id;
      card.classList.add('paid-course-card');
    });
  });
  if(currentUid){for(const id of paidCourseIds) await syncPaidCardState(id);}
}
function restoreHomeUnlockCard(){const card=document.getElementById('homeUnlockCard');if(!card)return;card.classList.remove('has-approved-courses');card.onclick=()=>window.navigateTo('coursePage');card.innerHTML='<div class="content" id="homeUnlockDefault"><h4>Unlock Courses 🚀</h4><p>Get exclusive video courses, handwritten notes, PYQ solutions & e-books.</p></div><div class="icon-box" id="homeUnlockIcon"><i class="fas fa-graduation-cap"></i></div>';}
let latestApprovedHomeCourses={};
// Share the latest approved-course map with the separate course-reader ES module.
window.__deLatestApprovedHomeCourses = latestApprovedHomeCourses;
function hiddenDeletedHomeCourseIds(){try{return new Set(JSON.parse(localStorage.getItem('de_hidden_deleted_courses_'+String(currentUid||'guest'))||'[]').map(String));}catch(e){return new Set();}}
function saveHiddenDeletedHomeCourse(id){const ids=hiddenDeletedHomeCourseIds();ids.add(String(id));try{localStorage.setItem('de_hidden_deleted_courses_'+String(currentUid||'guest'),JSON.stringify([...ids]));}catch(e){} }
function courseDateLabel(ts){if(!ts)return 'Not available';try{return new Date(Number(ts)).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});}catch(e){return 'Not available';}}
async function isCourseRemovedFromCatalog(courseId){
 try{
  // The catalog database lives in its own ES module scope. Read it through the
  // explicit window bridge installed by that module instead of referencing a
  // module-local `catalogDb` variable (which caused a ReferenceError here).
  if(typeof window.__deCheckCourseCatalogExists!=='function'){
    console.warn('[Diploma Engineers] Course catalog checker is not ready.');
    return null;
  }
  const exists=await window.__deCheckCourseCatalogExists(String(courseId));
  return exists===true?false:exists===false?true:null;
 }catch(err){console.warn('[Diploma Engineers] Could not verify course catalog status:',err);return null;}
}
function showDeletedPurchasedCourseWarning(courseId,accessData){
 const old=document.getElementById('deDeletedPurchasedCourseModal');if(old)old.remove();
 const expiry=courseExpiryInfo(accessData,courseId,currentUid).expiresAt;
 const title=courseDisplayName(courseId,accessData);
 const modal=document.createElement('div');modal.id='deDeletedPurchasedCourseModal';
 modal.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.58);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px;';
 modal.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="deDeletedCourseTitle" style="width:min(100%,430px);background:#fff;border-radius:22px;padding:24px 20px;box-shadow:0 24px 70px rgba(15,23,42,.28);text-align:center"><div style="width:56px;height:56px;margin:0 auto 13px;border-radius:17px;background:#fff7ed;color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:25px"><i class="fa-solid fa-triangle-exclamation"></i></div><h3 id="deDeletedCourseTitle" style="margin:0 0 8px;color:#111827;font-size:19px;font-weight:900">Course Not Available</h3><p style="margin:0 0 15px;color:#64748b;font-size:13px;line-height:1.55"><strong style="color:#334155">${esc(title)}</strong> has been removed from the course catalog by the Admin. You can no longer open its content.</p><div style="padding:12px 14px;border:1px solid #fed7aa;background:#fff7ed;border-radius:13px;text-align:left;margin-bottom:17px"><div style="font-size:11px;color:#9a3412;font-weight:800;text-transform:uppercase;letter-spacing:.4px;margin-bottom:4px">Your Course Expiry</div><div style="font-size:15px;color:#7c2d12;font-weight:900">${courseDateLabel(expiry)}</div></div><p style="margin:0 0 17px;color:#64748b;font-size:12px;line-height:1.45">Remove this unavailable course from your Home Screen's Unlock Courses list?</p><div style="display:flex;gap:10px"><button type="button" id="deDeletedCourseKeep" style="flex:1;min-height:45px;border:1px solid #dbe3ee;border-radius:12px;background:#fff;color:#334155;font-weight:800">Close</button><button type="button" id="deDeletedCourseRemove" style="flex:1;min-height:45px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-weight:900"><i class="fa-solid fa-trash-can"></i> Remove</button></div></div>`;
 document.body.appendChild(modal);
 const close=()=>{modal.remove();const reader=document.getElementById('deCourseShell');if(reader&&reader.classList.contains('de-open')&&typeof window.closeIntegratedCourseReader==='function')window.closeIntegratedCourseReader();};
 modal.querySelector('#deDeletedCourseKeep').addEventListener('click',close);
 modal.addEventListener('click',e=>{if(e.target===modal)close();});
 modal.querySelector('#deDeletedCourseRemove').addEventListener('click',()=>{saveHiddenDeletedHomeCourse(courseId);close();renderApprovedHomeCourses(latestApprovedHomeCourses);});
}
window.__deShowDeletedPurchasedCourseWarning = showDeletedPurchasedCourseWarning;
function isAdminPausedCourse(record){
 const status=String(record?.status??record?.courseStatus??record?.publicationStatus??'').trim().toLowerCase().replace(/[ _]+/g,'-');
 return ['paused','pause','on-hold','hold','temporarily-paused','temporarily-suspended','suspended','maintenance','admin-paused'].includes(status) || record?.paused===true || record?.isPaused===true || record?.temporarilyUnavailable===true;
}
function showAdminPausedCourseNotice(courseId,record){
 const old=document.getElementById('deAdminPausedCourseNotice');if(old)old.remove();
 const title=courseDisplayName(courseId,record||{});
 const overlay=document.createElement('div');overlay.id='deAdminPausedCourseNotice';
 overlay.style.cssText='position:fixed;inset:0;z-index:2147483001;background:rgba(15,23,42,.62);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;';
 overlay.innerHTML=`<div role="dialog" aria-modal="true" style="width:min(100%,430px);background:#fff;border-radius:22px;padding:27px 22px;box-shadow:0 24px 70px rgba(15,23,42,.3);text-align:center"><div style="width:62px;height:62px;margin:0 auto 15px;border-radius:20px;background:#fff7ed;color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:27px"><i class="fa-solid fa-pause"></i></div><div style="font-size:11px;letter-spacing:1.2px;font-weight:900;color:#ea580c;text-transform:uppercase;margin-bottom:7px">Temporarily Unavailable</div><h3 style="margin:0 0 9px;color:#111827;font-size:20px;font-weight:900">${esc(title)}</h3><p style="margin:0 0 19px;color:#475569;font-size:14px;line-height:1.65">The admin has temporarily paused this course. Please check back later. Your course access and purchase record remain safe.</p><button type="button" id="deAdminPausedClose" style="width:100%;min-height:46px;border:0;border-radius:13px;background:#2563eb;color:#fff;font-weight:900">Okay, Got It</button></div>`;
 document.body.appendChild(overlay);const close=()=>overlay.remove();overlay.querySelector('#deAdminPausedClose').addEventListener('click',close);overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
}

async function handleApprovedHomeCourseOpen(courseId,accessData){
 // Resolve the student's own access record even when this click did not originate
 // from the Home Unlock Courses list (for example, the Course Details > View button).
 let savedAccess=accessData||latestApprovedHomeCourses?.[String(courseId)]||null;
 if(!savedAccess){try{savedAccess=await accessValue(String(courseId));}catch(err){console.warn('[Diploma Engineers] Could not read course access before opening:',err);}}
 const removed=await isCourseRemovedFromCatalog(courseId);
 if(removed===true && savedAccess && hasCourseAccess(savedAccess,courseId)){
   showDeletedPurchasedCourseWarning(courseId,savedAccess);
   return;
 }
 if(removed===false && typeof window.__deGetCourseCatalogRecord==='function'){
   try{const catalogRecord=await window.__deGetCourseCatalogRecord(String(courseId));if(isAdminPausedCourse(catalogRecord)){showAdminPausedCourseNotice(courseId,catalogRecord);return;}}
   catch(err){console.warn('[Diploma Engineers] Could not check temporary course pause:',err);}
 }
 openCourse(courseId);
}
// Shared entry point for every Course Details / View / Explore route.
window.deHandleDeletedPurchasedCourseOpen=handleApprovedHomeCourseOpen;
function courseDisplayName(courseId,data){
const raw=(data&&typeof data==='object')?(data.courseName||data.name||data.title||''):'';
if(raw)return String(raw);
if(courseNames[courseId])return courseNames[courseId];
return String(courseId||'Course').replace(/[-_]+/g,' ').replace(/\b\w/g,m=>m.toUpperCase());
}

function renderApprovedHomeCourses(accessData){
const card=document.getElementById('homeUnlockCard');
if(!card)return;
const source=(accessData&&typeof accessData==='object')?accessData:{};
const hidden=hiddenDeletedHomeCourseIds();
const approved=Object.entries(source).filter(([id,d])=>{
 if(!id||hidden.has(String(id))||!hasCourseAccess(d,id))return false;
 // Expired approvals must disappear completely from the Home Unlock Courses card.
 const validity=courseExpiryInfo(d,id,currentUid);
 return !(validity.expiresAt && Date.now()>=validity.expiresAt);
}).map(([courseId,d])=>({courseId,data:d}));
if(!approved.length){restoreHomeUnlockCard();return;}
card.classList.add('has-approved-courses');
card.onclick=null;
card.innerHTML='<div class=\"content\" style=\"width:100%\"><div class=\"approved-home-title\"><i class=\"fas fa-circle-check\" style=\"color:#16a34a\"></i> Unlock Courses 🚀</div><div class=\"approved-home-subtitle\">Your purchased courses are ready. Open any course below.</div><div class=\"approved-home-list\" id=\"approvedHomeCourseList\"></div></div>';
const list=card.querySelector('#approvedHomeCourseList');
approved.forEach(({courseId,data})=>{
const item=document.createElement('div');
item.className='approved-home-course';
const title=courseDisplayName(courseId,data);
item.innerHTML=`<div class=\"approved-home-course-info\"><span class=\"approved-home-course-name\">${esc(title)}</span><span class=\"approved-home-course-status\"><i class=\"fa-solid fa-circle-check\"></i> PURCHASE VERIFIED • FULL ACCESS</span></div><button class=\"approved-home-course-open\" type=\"button\"><i class=\"fa-solid fa-play\"></i> OPEN COURSE</button>`;
item.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();handleApprovedHomeCourseOpen(courseId,data);});
list.appendChild(item);
});
}

async function loadApprovedHomeCourses(){
if(!db||!currentUid)return;
if(homeAccessUnsub){homeAccessUnsub();homeAccessUnsub=null;}
const accessRef=ref(db,`courseAccess/${currentUid}`);
const refresh=async()=>{
try{
const accessSnap=await get(accessRef);
const merged={};
if(accessSnap.exists()){const a=accessSnap.val()||{};Object.entries(a).forEach(([id,d])=>{if(hasCourseAccess(d,id))merged[id]=d;});}
// Automatically prune expired courses and courses removed from Admin Panel catalog.
// A catalog read error is treated as unknown, not as deletion, to avoid hiding valid courses offline.
for(const [courseId,record] of Object.entries(merged)){
 const validity=courseExpiryInfo(record,courseId,currentUid);
 if(validity.expiresAt && Date.now()>=validity.expiresAt){ delete merged[courseId]; continue; }
 const catalogState=await isCourseRemovedFromCatalog(courseId);
 if(catalogState!==false){ delete merged[courseId]; if(catalogState===true)saveHiddenDeletedHomeCourse(courseId); }
}
console.log('[Diploma Engineers] Home unlocked courses (active only):',merged);
latestApprovedHomeCourses=merged;
window.__deLatestApprovedHomeCourses = merged;
renderApprovedHomeCourses(merged);
}catch(err){console.error('[Diploma Engineers] Home course access error:',err);restoreHomeUnlockCard();}
};
await refresh();
homeAccessUnsub=onValue(accessRef,()=>refresh(),err=>console.error('[Diploma Engineers] courseAccess listener:',err));
if(!window.__deUnlockCoursesVisibilityRefreshBound){
 window.__deUnlockCoursesVisibilityRefreshBound=true;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&currentUid)loadApprovedHomeCourses();});
 window.addEventListener('focus',()=>{if(currentUid)loadApprovedHomeCourses();});
}
}
window.loadApprovedHomeCoursesExternal=loadApprovedHomeCourses;

window.openCoursePayment = openPayment;
window.openCourseReader = openCourse;

function showVerifyTick(){
  const o=document.getElementById('verifyTickOverlay');
  if(!o)return;
  o.style.display='grid'; o.setAttribute('aria-hidden','false');
  setTimeout(()=>{o.style.display='none';o.setAttribute('aria-hidden','true');},1050);
}
// Called by the admin catalog listener whenever published course cards are rendered.
window.refreshUploadedCourseCards=async function(){
  const grid=document.getElementById('adminUploadedCourseGrid');if(!grid)return;
  if(!currentUid)return;
  const ids=Object.keys(window.__deAdminCourseCatalog||{});
  for(const id of ids){try{await syncPaidCardState(id);}catch(e){console.warn('Uploaded course state refresh failed:',id,e);}}
  const cards=[...grid.querySelectorAll('[data-paid-course]')];
  const DAY=86400000;
  const fmtDate=ms=>ms?new Date(ms).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'';
  // Replace Buy with the expiry date only for courses approved and still valid for this signed-in student.
  for(const card of cards){
    const id=card.getAttribute('data-paid-course');
    const buy=card.querySelector('[data-admin-course-buy]');
    if(!buy)continue;
    try{
      const snap=await get(ref(db,`courseAccess/${currentUid}/${id}`));
      const v=snap.exists()?snap.val():null;
      const ok=!!v && isApproved(v,id);
      let approved=Number(v?.approvedAt??v?.approvalAt??v?.verifiedAt??v?.approvedOn??v?.grantedAt??v?.updatedAt??0)||0;
      let expiry=Number(v?.expiresAt??v?.expiryAt??v?.validUntil??v?.validityEnd??0)||0;
      if(!expiry&&approved)expiry=approved+210*DAY;
      if(!approved&&expiry)approved=expiry-210*DAY;
      const explore=card.querySelector('[data-admin-course-explore]');
      const validityNote=card.querySelector('[data-course-validity-note]');
      if(ok && expiry>Date.now()){
        buy.dataset.validityButton='true';buy.dataset.unlocked='true';buy.disabled=true;
        buy.style.display='none';
        buy.removeAttribute('title');
        if(explore) explore.style.display='inline-flex';
        if(validityNote){validityNote.hidden=false;validityNote.innerHTML='<i class="fa-regular fa-calendar-check"></i> Course valid till <strong>'+fmtDate(expiry)+'</strong>';validityNote.title=`Approved ${fmtDate(approved)} · Expires ${fmtDate(expiry)}`;}
        card.dataset.unlocked='true';
      }else{
        delete buy.dataset.validityButton;delete buy.dataset.unlocked;buy.disabled=false;buy.style.display='inline-flex';buy.removeAttribute('title');buy.style.cssText='';
        buy.innerHTML='<i class="fa-solid fa-qrcode"></i> Buy Course ₹'+getCoursePrice(id);
        buy.setAttribute('aria-label','Buy course');
        buy.onclick=e=>{e.preventDefault();e.stopPropagation();openPayment(id);};
        card.dataset.paidCourse=id;card.dataset.paidState='unpaid';
        if(explore) explore.style.display='inline-flex';
        if(validityNote){validityNote.hidden=true;validityNote.textContent='';}
        delete card.dataset.unlocked;
      }
    }catch(e){console.warn('Could not refresh course validity for',id,e);}
  }
  const unlocked=card=>card.dataset.unlocked==='true'||card.querySelector('[data-admin-course-buy]')?.dataset?.unlocked==='true';
  cards.sort((a,b)=>Number(unlocked(b))-Number(unlocked(a)));
  cards.forEach(card=>{const isOpen=unlocked(card);card.classList.toggle('de-course-is-unlocked',isOpen);const banner=card.querySelector('.de-firebase-course-banner');if(banner){let badge=banner.querySelector('.de-course-unlocked-badge');if(isOpen&&!badge){badge=document.createElement('span');badge.className='de-course-unlocked-badge';badge.innerHTML='<i class="fa-solid fa-circle-check"></i> UNLOCKED';banner.appendChild(badge);}else if(!isOpen&&badge)badge.remove();}grid.appendChild(card);});
};

function getCourseDisplayName(courseId){
 const card=getCourseCard(courseId);
 const title=card?.querySelector('[data-course-title],.course-title,h1,h2,h3,h4,.course-name,.card-title');
 return String(title?.textContent||card?.innerText||'').trim().split('\\n')[0].slice(0,180)||'Course';
}
function getCoursePrice(courseId){
 const card=getCourseCard(courseId);
 const raw=card?.dataset?.price||card?.getAttribute('data-price')||'99';
 const n=Number(String(raw).replace(/[^0-9.]/g,''));
 return Number.isFinite(n)&&n>0?n:99;
}
async function submitPurchase(){
 if(!currentUid||!currentCourse){showStatus('Please sign in to purchase this course.','err');return;}
 const user=auth2?.currentUser;
 let createdOrderId='';
 if(!user){showStatus('Your login session expired. Please sign in again.','err');return;}
 submitEl.disabled=true;submitEl.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Creating secure payment…';showStatus('Connecting to Cashfree…','warn');
 try{
   // Resolve the saved profile number before creating the order.
   const normalizeMobile=v=>{let n=String(v||'').replace(/[^0-9]/g,'');if(n.length===12&&n.startsWith('91'))n=n.slice(2);return /^[6-9][0-9]{9}$/.test(n)?n:'';};
   const profileSnap=await get(ref(db,`users/${user.uid}`));
   const saved=profileSnap.exists()?(profileSnap.val()||{}):{};
   let mobile=[saved.mobile,saved.phone,saved.mobileNumber,saved.phoneNumber,currentProfile.mobile,currentProfile.phone,user.phoneNumber].map(normalizeMobile).find(Boolean)||'';
   if(!mobile){
     const entered=window.prompt('Payment के लिए अपना 10 अंकों का मोबाइल नंबर दर्ज करें:','');
     if(entered===null){showStatus('Payment cancelled.','warn');submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';return;}
     mobile=normalizeMobile(entered);
     if(!mobile)throw new Error('Please enter a valid 10-digit Indian mobile number.');
   }
   if(saved.mobile!==mobile)await update(ref(db,`users/${user.uid}`),{mobile});
   currentProfile.mobile=mobile;
   const idToken=await user.getIdToken(true);
   const orderRes=await fetch('/api/create-order',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+idToken},body:JSON.stringify({
     courseId:String(currentCourse),couponCode:appliedCoupon?.code||'',returnPath:location.pathname,courseName:String(courseNames[currentCourse]||getCourseDisplayName(currentCourse)||'Diploma Engineers Course'),
     customer:{name:String(currentProfile.name||user.displayName||'Student'),email:String(currentProfile.email||user.email||''),phone:String(currentProfile.mobile||'')}
   })});
   const order=await orderRes.json().catch(()=>({}));
   if(!orderRes.ok||!order.payment_session_id||!order.order_id)throw new Error(order.error||order.message||'Could not create Cashfree order.');
   createdOrderId=String(order.order_id);activeCashfreeOrderId=createdOrderId;
   try{sessionStorage.setItem('de_cashfree_pending_order_id',createdOrderId);}catch(e){}
   // Only display the amount returned by the trusted order API. Never derive
   // a discount or payable amount from browser-side coupon data.
   const serverAmount=Number(order.finalAmount??order.final_amount??order.payableAmount??order.payable_amount??order.amount??order.order_amount);
   if(!Number.isFinite(serverAmount)||serverAmount<1)throw new Error('The server did not return a valid payable amount. Please contact support.');
   if(appliedCoupon&&String(order.couponCode||'').trim().toUpperCase()!==appliedCoupon.code)throw new Error('The server could not match the applied coupon to this payment. Please apply the coupon again.');
   const serverOriginal=Number(order.originalAmount??currentOriginalPaymentAmount);
   if(Number.isFinite(serverOriginal)&&serverOriginal>=serverAmount)currentOriginalPaymentAmount=serverOriginal;
   currentPaymentAmount=serverAmount;
   updatePaymentPriceDisplay(serverAmount);
   if(appliedCoupon)couponStatus('Coupon verified ✓ Final payable amount charged by Cashfree: ₹'+serverAmount.toLocaleString('en-IN',{maximumFractionDigits:2})+'.','ok');
   if(!window.Cashfree){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://sdk.cashfree.com/js/v3/cashfree.js';sc.onload=resolve;sc.onerror=()=>reject(new Error('Cashfree checkout library failed to load'));document.head.appendChild(sc);});}
   const cashfree=window.Cashfree({mode:order.environment==='production'?'production':'sandbox'});
   showStatus('Opening secure Cashfree checkout…','ok');
   const isMobileCheckout=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||window.matchMedia?.('(max-width: 767px)').matches;
   // Mobile uses Cashfree's full-page hosted checkout so UPI Intent can hand off to installed UPI apps; desktop keeps the modal/QR flow.
   const checkoutResult=await cashfree.checkout({paymentSessionId:order.payment_session_id,redirectTarget:isMobileCheckout?'_self':'_modal'});
   if(checkoutResult?.redirect){showStatus('Cashfree checkout opened. Return to the app after completing or leaving payment.','warn');return;}
   if(checkoutResult?.error){
     const checkoutError=checkoutResult.error;
     const errorText=String(checkoutError.code||'')+' '+String(checkoutError.message||checkoutError.type||'');
     if(/cancel|closed|close|dismiss|abort|user.?drop/i.test(errorText)){
       if(createdOrderId)await verifyCashfreeReturn(createdOrderId).catch(err=>console.warn('[Cashfree cancel reconciliation]',err));
       showStatus('');
       closePayment();
       submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
       return;
     }
     throw new Error(checkoutError.message||'Payment failed. Please try again.');
   }
   // The checkout promise can resolve without paymentDetails when the student
   // dismisses the modal. Always reconcile this order with Cashfree; only PAID
   // can unlock access, while ACTIVE/FAILED/USER_DROPPED leaves Buy available.
   showStatus('Checking payment status…','warn');
   await verifyCashfreeReturn(order.order_id);
   submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 }catch(e){
   console.error('[Cashfree checkout]',e);
   if(createdOrderId){try{await verifyCashfreeReturn(createdOrderId);}catch(reconcileError){console.warn('[Cashfree failed checkout reconciliation]',reconcileError);}}
   const errorText=String(e?.code||'')+' '+String(e?.message||e||'');
   if(/cancel|closed|close|dismiss|abort|user.?drop/i.test(errorText)){
     showStatus('');closePayment();
   }else{
     showStatus('Payment failed: '+(e.message||'Please try again.'),'err');
   }
   submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 }
}
// Cashfree hosted checkout replaces the old manual UPI/UTR flow.
submitEl.addEventListener('click',submitPurchase);document.getElementById('applyCouponBtn')?.addEventListener('click',applyPaymentCoupon);document.getElementById('paymentCouponCode')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyPaymentCoupon();}});
document.getElementById('paymentClose').addEventListener('click',closePayment);
overlay.addEventListener('click',e=>{if(e.target===overlay)closePayment();});
document.getElementById('paymentCouponCode')?.addEventListener('input',()=>{
 const value=String(document.getElementById('paymentCouponCode')?.value||'').trim().toUpperCase();
 if(appliedCoupon&&value!==appliedCoupon.code)restoreCoursePaymentPrice('Apply the new coupon to update the payable amount.','info');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePayment();});
document.querySelector('#notesPage .grid-2')?.addEventListener('click',e=>{
 const card=e.target.closest('.card-box');if(!card)return;
 const call=card.getAttribute('onclick')||'';let key=(call.match(/navigateTo\(['\"]([^'\"]+)['\"]\)/)||[])[1];
 if(!key){const label=card.querySelector('p')?.textContent||'';key=Object.keys(branchMap).find(k=>norm(branchMap[k].name)===norm(label));}
 if(key&&branchMap[key]&&!hasBranchData(key)){e.preventDefault();e.stopImmediatePropagation();window.showComingSoonBranch?.(branchMap[key].name);}
},true);
const originalNavigate=window.navigateTo;window.navigateTo=async function(pageId){if(paidCourseIds.includes(pageId)){if(!currentUid){alert('Please login first.');return;}const access=await accessValue(pageId).catch(()=>null);if(isApproved(access))return originalNavigate.apply(this,arguments);return openPayment(pageId);}return originalNavigate.apply(this,arguments);};
const existingApps=getApps(),existingApp=existingApps[0];if(existingApp){db=getDatabase(existingApp);auth2=getAuth(existingApp);onAuthStateChanged(auth2,user=>{if(user)loadProfile(user);else{currentUid=null;if(homeAccessUnsub){homeAccessUnsub();homeAccessUnsub=null;}restoreHomeUnlockCard();}});}
async function verifyCashfreeReturn(checkoutOrderId){
 if(cashfreeReturnCheckInFlight)return;
 const params=new URLSearchParams(location.search);
 let savedOrderId='';try{savedOrderId=sessionStorage.getItem('de_cashfree_pending_order_id')||'';}catch(e){}
 const orderId=(typeof checkoutOrderId==='string'&&checkoutOrderId)||params.get('order_id')||savedOrderId;
 if(!orderId)return;
 cashfreeReturnCheckInFlight=true;
 const cleanUrl=()=>{params.delete('order_id');const q=params.toString();history.replaceState({},'',location.pathname+(q?'?'+q:'')+location.hash);};
 const clearSavedOrder=()=>{activeCashfreeOrderId='';try{sessionStorage.removeItem('de_cashfree_pending_order_id');}catch(e){}};
 const waitForAuth=async()=>{for(let i=0;i<40&&!auth2?.currentUser;i++)await new Promise(r=>setTimeout(r,250));return auth2?.currentUser||null;};
 try{
  const user=await waitForAuth();if(!user){showStatus('Please sign in again to confirm your payment.','warn');return;}
  const token=await user.getIdToken(true);
  const res=await fetch('/api/verify-payment',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({orderId})});
  const result=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(result.error||'Payment verification is pending.');
  const status=String(result.status||'').toUpperCase();
  if(result.paid&&result.unlocked){
    const cid=String(result.courseId||'');
    if(cid){setPaidCardState(cid,'approved');await loadApprovedHomeCourses();window.refreshUploadedCourseCards?.();showVerifyTick();alert('Payment successful! Your course is now unlocked.');}
    clearSavedOrder();
  }else if(['FAILED','CANCELLED','CANCELED','USER_DROPPED','EXPIRED','CANCELLED_BY_USER','TERMINATED'].includes(status)){
    closePayment();clearSavedOrder();
    alert('Payment was not completed. No course access was granted. You can try the payment again.');
  }else if(status==='PENDING'||status==='ACTIVE'||status==='NOT_ATTEMPTED'||status===''){
    // An order that Cashfree has not marked PAID is not a student purchase.
    // The backend removes any legacy pending UTR/tracking row and leaves Buy enabled.
    closePayment();clearSavedOrder();
  }else{
    closePayment();clearSavedOrder();
  }
  cleanUrl();
 }catch(e){console.error('[Cashfree return verification]',e);alert('Payment status could not be confirmed yet: '+e.message+'. Please try again from Courses.');}
 finally{cashfreeReturnCheckInFlight=false;}
}
if(location.search.includes('order_id=') || (()=>{try{return !!sessionStorage.getItem('de_cashfree_pending_order_id');}catch(e){return false;}})()){setTimeout(()=>verifyCashfreeReturn(),800);}
// Cashfree's mobile hosted checkout can replace this page. When the student
// returns with the browser Back button, reset the checkout UI and do not show
// any pending-payment/tracking state. Successful returns are verified above.
window.addEventListener('pageshow',()=>{
 submitEl.disabled=false;
 submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 const hasReturnOrder=new URLSearchParams(location.search).has('order_id');
 let saved='';try{saved=sessionStorage.getItem('de_cashfree_pending_order_id')||'';}catch(e){}
 if(hasReturnOrder||saved){setTimeout(()=>verifyCashfreeReturn(),250);return;}
 showStatus('');
 if(overlay.getAttribute('aria-hidden')==='false')closePayment();
});



// Course cards are loaded dynamically. Re-apply the same purchase state whenever
// the Course Section is rendered/refreshed, without changing the existing fetch flow.
let courseCardsTimer=null;
const courseCardsObserver=new MutationObserver(mutations=>{
  if(!currentUid)return;
  const addedCourseCard=mutations.some(m=>Array.from(m.addedNodes).some(n=>n.nodeType===1 && (n.matches?.('.course-card') || n.querySelector?.('.course-card'))));
  if(!addedCourseCard)return;
  clearTimeout(courseCardsTimer);
  courseCardsTimer=setTimeout(()=>applyPaidCards(),120);
});
const coursePageRoot=document.getElementById('coursePage');
if(coursePageRoot)courseCardsObserver.observe(coursePageRoot,{childList:true,subtree:true});

