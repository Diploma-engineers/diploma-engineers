
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getDatabase, ref, get, onValue, update } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';

const STUDENT_CONFIG = {
  apiKey:'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ',
  authDomain:'diploma-app-9a378.firebaseapp.com',
  databaseURL:'https://diploma-app-9a378-default-rtdb.firebaseio.com',
  projectId:'diploma-app-9a378',
  storageBucket:'diploma-app-9a378.firebasestorage.app',
  messagingSenderId:'160233059797',
  appId:'1:160233059797:web:be38130ed64f8bd0afb95c'
};
const CATALOG_CONFIG = {
  apiKey:'AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo',
  authDomain:'diplomaengineers-869df.firebaseapp.com',
  databaseURL:'https://diplomaengineers-869df-default-rtdb.firebaseio.com',
  projectId:'diplomaengineers-869df',
  storageBucket:'diplomaengineers-869df.appspot.com',
  messagingSenderId:'356779436080',
  appId:'1:356779436080:web:4b28da380e547420d0e5f5'
};
const API_BASE = window.location.origin;
const APP_DOWNLOAD_URL = 'https://diplomaengineers.vercel.app/downloadapp.html';

const $ = id => document.getElementById(id);
const track = $('deLiveCoursesTrack');
const studentApp = getApps().find(a => a.options?.projectId === STUDENT_CONFIG.projectId) || initializeApp(STUDENT_CONFIG, 'deLandingStudent');
const studentAuth = getAuth(studentApp);
const studentDb = getDatabase(studentApp);
const catalogApp = getApps().find(a => a.options?.projectId === CATALOG_CONFIG.projectId) || initializeApp(CATALOG_CONFIG, 'deLandingCourseCatalog');
const catalogDb = getDatabase(catalogApp);
const googleProvider = new GoogleAuthProvider();
let currentStudent = studentAuth.currentUser || null;
let courseCatalog = {};
let activeCheckoutCourse = null;
let appliedCoupon = null;
let originalAmount = 0;
let finalAmount = 0;
let paymentInProgress = false;
let pendingCourseAfterLogin = '';
let pendingOrderVerificationStarted = false;
let authReadyResolve;
const authReady = new Promise(resolve => { authReadyResolve = resolve; });

function escapeHtml(value){
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function cleanImage(value){
  const raw=String(value||'').trim();
  if(!raw)return '';
  try{const u=new URL(raw,location.href);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(_){return '';}
}
function courseTitle(c){return String(c?.title||c?.name||c?.courseName||'Diploma Engineers Course').trim();}
function courseBranch(c){return String(c?.branch||c?.category||c?.department||'Diploma Engineering').trim();}
function coursePrice(c){
  const n=Number(c?.price ?? c?.amount ?? 99);
  return Number.isFinite(n)&&n>=0?n:99;
}
function isFreeCourse(c){
  const access=String(c?.accessType??c?.access_type??'').trim().toLowerCase();
  return c?.freeAccess===true||c?.isFree===true||access==='free'||access==='free access'||coursePrice(c)===0;
}
function isPublishedCourse(c){
  const status=String(c?.status??c?.publishStatus??c?.courseStatus??c?.publicationStatus??'').trim().toLowerCase().replace(/[ _]+/g,'-');
  if(c?.deleted===true||c?.isDeleted===true||['rejected','draft','pending','unpublished','disabled','inactive','deleted','hidden'].includes(status))return false;
  return ['approved','published','live','active'].includes(status)||c?.approved===true||c?.published===true||c?.isPublished===true;
}
function formatINR(n){return '₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});}
function showModal(id){const el=$(id);if(!el)return;el.classList.add('show');el.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function hideModal(id){const el=$(id);if(!el)return;el.classList.remove('show');el.setAttribute('aria-hidden','true');if(!document.querySelector('.de-course-modal.show'))document.body.style.overflow='';}
function setStatus(id,message,type='info'){
  const el=$(id);if(!el)return;el.textContent=String(message||'');el.className='de-course-modal-status'+(message?' show':'')+(type==='error'?' error':type==='success'?' success':'');
}
function showToast(message,type='info'){
  let box=$('deCourseGlobalNotice');
  if(!box){box=document.createElement('div');box.id='deCourseGlobalNotice';box.style.cssText='position:fixed;z-index:2147483600;left:50%;bottom:22px;transform:translateX(-50%);width:min(92vw,520px);padding:13px 16px;border-radius:13px;background:#0f2f63;color:white;font:700 12px/1.5 Poppins,Arial,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.2);text-align:center';document.body.appendChild(box);}
  box.style.background=type==='error'?'#991b1b':type==='success'?'#047857':'#0f2f63';box.textContent=message;box.style.display='block';clearTimeout(box._hideTimer);box._hideTimer=setTimeout(()=>{box.style.display='none';},6500);
}
function renderCourses(data){
  courseCatalog=data&&typeof data==='object'?data:{};
  const entries=Object.entries(courseCatalog).filter(([id,c])=>id&&c&&typeof c==='object'&&isPublishedCourse(c)&&(c.title||c.name||c.courseName));
  entries.sort((a,b)=>Number(isFreeCourse(b[1]))-Number(isFreeCourse(a[1]))||courseTitle(a[1]).localeCompare(courseTitle(b[1])));
  if(!track)return;
  if(!entries.length){track.innerHTML='<div class="de-live-course-state"><i class="fa-solid fa-book-open"></i><span>New courses will appear here as soon as they are launched by the Admin.</span></div>';return;}
  track.innerHTML=entries.map(([id,c])=>{
    const title=escapeHtml(courseTitle(c));
    const branch=escapeHtml(courseBranch(c));
    const desc=escapeHtml(c.description||c.desc||c.details||'Explore this course in the Diploma Engineers app.');
    const image=cleanImage(c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||c.coverImage||c.coverUrl||'');
    const free=isFreeCourse(c);
    const price=coursePrice(c);
    const semester=String(c.semester||c.semesterName||c.year||'').trim();
    const semChip=semester?`<span class="de-live-course-chip"><i class="fa-regular fa-calendar"></i>${escapeHtml(semester)}</span>`:'';
    const priceText=free?'FREE':formatINR(price);
    const buyLabel=free?'Open in App':'Buy Now';
    return `<article class="de-live-course-card" data-de-live-course="${escapeHtml(id)}">
      <div class="de-live-course-image">${image?`<img src="${escapeHtml(image)}" alt="${title}" loading="lazy" onerror="this.remove()">`:'<i class="fa-solid fa-graduation-cap de-live-course-image-fallback"></i>'}<span class="de-live-course-live">${free?'FREE COURSE':'LIVE COURSE'}</span></div>
      <div class="de-live-course-body">
        <div class="de-live-course-meta"><span class="de-live-course-chip"><i class="fa-solid fa-code-branch"></i>${branch}</span>${semChip}</div>
        <h3 class="de-live-course-title">${title}</h3>
        <p class="de-live-course-desc">${desc}</p>
        <div class="de-live-course-bottom">
          <div class="de-live-course-price">${priceText}<small>${free?'App access':'Secure Cashfree checkout'}</small></div>
          <div class="de-live-course-actions">
            <button type="button" class="de-live-course-preview" data-de-course-action="preview" data-course-id="${escapeHtml(id)}">Preview</button>
            <button type="button" class="de-live-course-buy" data-de-course-action="buy" data-course-id="${escapeHtml(id)}">${buyLabel}</button>
          </div>
        </div>
      </div>
    </article>`;
  }).join('');
}

// The catalogue is read-only and contains only courses marked Published/Approved by Admin.
onValue(ref(catalogDb,'courseCatalog'), snap => renderCourses(snap.val()), error => {
  console.error('[Diploma Engineers website] Course catalogue read failed:',error);
  if(track)track.innerHTML='<div class="de-live-course-state error"><i class="fa-solid fa-triangle-exclamation"></i><span>Courses could not be loaded. Please refresh or check the published course catalogue permissions.</span></div>';
});

$('deLiveCoursesPrev')?.addEventListener('click',()=>track?.scrollBy({left:-360,behavior:'smooth'}));
$('deLiveCoursesNext')?.addEventListener('click',()=>track?.scrollBy({left:360,behavior:'smooth'}));

function showPreview(courseId){
  const course=courseCatalog[String(courseId)];if(!course)return;
  $('deCoursePreviewTitle').textContent=courseTitle(course);
  const previewSub=$('deCoursePreviewModal')?.querySelector('.de-course-modal-sub');if(previewSub)previewSub.textContent='You can check and view this course in the Diploma Engineers app.';
  const appBtn=$('deCoursePreviewModal')?.querySelector('a[href]');if(appBtn)appBtn.href=APP_DOWNLOAD_URL;
  showModal('deCoursePreviewModal');
}
function isUnlockedRecord(v){
  if(v===true)return true;if(!v||typeof v!=='object')return false;
  const st=String(v.status||v.accessStatus||v.purchaseStatus||'').toLowerCase();
  const yes=x=>x===true||['true','approved','verified','active','granted','success'].includes(String(x??'').toLowerCase());
  const ok=yes(v.verified)||yes(v.approved)||yes(v.paid)||yes(v.accessGranted)||['approved','verified','active','granted','success'].includes(st);
  if(!ok||['rejected','failed','cancelled','canceled','revoked','expired','pending'].includes(st))return false;
  const expiry=Number(v.expiresAt??v.expiryAt??v.validUntil??v.validityEnd??0);
  return !expiry||Date.now()<expiry;
}
async function requireStudentLogin(courseId){
  if(currentStudent)return true;
  pendingCourseAfterLogin=String(courseId||'');
  setStatus('deCourseLoginStatus','Sign in with your Diploma Engineers student account to buy this course.');
  showModal('deCourseLoginModal');
  return false;
}
onAuthStateListener();
function onAuthStateListener(){
  onAuthStateChanged(studentAuth,user=>{
    currentStudent=user||null;
    if(authReadyResolve){authReadyResolve(user||null);authReadyResolve=null;}
    if(user && pendingCourseAfterLogin){
      const id=pendingCourseAfterLogin;pendingCourseAfterLogin='';hideModal('deCourseLoginModal');openCheckout(id).catch(e=>showToast(e.message||'Could not open checkout.','error'));
    }
    if(user){
      let pendingOrder='';try{pendingOrder=sessionStorage.getItem('de_landing_cashfree_order_id')||'';}catch(_){}
      if(pendingOrder && !pendingOrderVerificationStarted){
        pendingOrderVerificationStarted=true;
        setTimeout(()=>verifyWebsitePayment(pendingOrder,true).catch(e=>{pendingOrderVerificationStarted=false;showToast(e.message||'Payment verification could not complete.','error');}),250);
      }
    }
  },error=>{
    console.warn('[Website student auth]',error);
    if(authReadyResolve){authReadyResolve(null);authReadyResolve=null;}
  });
}
$('deCourseLoginForm')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const email=String($('deCourseLoginEmail')?.value||'').trim();
  const password=String($('deCourseLoginPassword')?.value||'');
  const btn=$('deCourseLoginSubmit');if(btn){btn.disabled=true;btn.textContent='Signing in…';}
  setStatus('deCourseLoginStatus','Checking your student account…');
  try{
    const cred=await signInWithEmailAndPassword(studentAuth,email,password);
    currentStudent=cred.user;
    setStatus('deCourseLoginStatus','Login successful. Opening course checkout…','success');
    const id=pendingCourseAfterLogin;pendingCourseAfterLogin='';
    setTimeout(async()=>{hideModal('deCourseLoginModal');if(id)await openCheckout(id);},250);
  }catch(error){
    const code=String(error?.code||'');
    setStatus('deCourseLoginStatus',code==='auth/user-not-found'||code==='auth/invalid-credential'?'Login details were not accepted. Check your email/password or register in the Diploma Engineers app.':(error?.message||'Could not sign in. Please try again.'),'error');
  }finally{if(btn){btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-lock"></i> Sign In & Continue';}}
});
$('deCourseGoogleLogin')?.addEventListener('click',async()=>{
  const btn=$('deCourseGoogleLogin');if(btn){btn.disabled=true;btn.textContent='Connecting to Google…';}
  try{
    const result=await signInWithPopup(studentAuth,googleProvider);currentStudent=result.user;
    const id=pendingCourseAfterLogin;pendingCourseAfterLogin='';hideModal('deCourseLoginModal');if(id)await openCheckout(id);
  }catch(error){setStatus('deCourseLoginStatus',error?.message||'Google sign-in failed. Please try again.','error');}
  finally{if(btn){btn.disabled=false;btn.innerHTML='<i class="fa-brands fa-google"></i> Continue with Google';}}
});

async function loadStudentProfile(user){
  const snap=await get(ref(studentDb,`users/${user.uid}`));
  const profile=snap.exists()?(snap.val()||{}):{};
  return {
    name:String(profile.name||profile.fullName||user.displayName||'Student'),
    email:String(profile.email||user.email||''),
    phone:String(profile.mobile||profile.phone||profile.mobileNumber||profile.phoneNumber||'')
  };
}
async function openCheckout(courseId){
  const id=String(courseId||'');const course=courseCatalog[id];
  if(!course){showToast('This course is no longer available. Please refresh the page.','error');return;}
  if(isFreeCourse(course)){
    showPreview(id);
    return;
  }
  if(!await requireStudentLogin(id))return;
  const accessSnap=await get(ref(studentDb,`courseAccess/${currentStudent.uid}/${id}`)).catch(()=>null);
  if(accessSnap?.exists()&&isUnlockedRecord(accessSnap.val())){
    showToast('This course is already unlocked for your account. Open the Diploma Engineers app to view it.','success');
    setTimeout(()=>{window.location.href='https://diplomaengineers.vercel.app/app.html';},700);
    return;
  }
  activeCheckoutCourse={id,course};
  originalAmount=coursePrice(course);finalAmount=originalAmount;appliedCoupon=null;
  $('deCourseCheckoutTitle').textContent='Secure Course Purchase';
  $('deCourseCheckoutCourse').textContent=courseTitle(course)+' • '+courseBranch(course);
  $('deCourseCoupon').value='';
  $('deCourseStudentName').value='';$('deCourseStudentEmail').value=currentStudent.email||'';$('deCourseStudentPhone').value='';
  $('deCourseOriginalPrice').textContent=formatINR(originalAmount);$('deCourseDiscount').textContent='−₹0';$('deCourseDiscountLine').style.display='none';$('deCourseFinalPrice').textContent=formatINR(finalAmount);
  setStatus('deCourseCheckoutStatus','');setStatus('deCourseLoginStatus','');
  try{
    const profile=await loadStudentProfile(currentStudent);
    $('deCourseStudentName').value=profile.name;$('deCourseStudentEmail').value=profile.email;$('deCourseStudentPhone').value=profile.phone.replace(/\D/g,'').slice(-10);
  }catch(error){console.warn('[Website checkout profile]',error);}
  showModal('deCourseCheckoutModal');
}
async function apiPost(path,payload){
  const user=studentAuth.currentUser;if(!user)throw new Error('Please sign in again before payment.');
  const token=await user.getIdToken(true);
  const response=await fetch(API_BASE+path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(payload)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||result.success===false)throw new Error(result.error||result.message||`Request failed (${response.status}).`);
  return result;
}
function resetCouponPrice(){
  appliedCoupon=null;finalAmount=originalAmount;
  $('deCourseDiscountLine').style.display='none';$('deCourseDiscount').textContent='−₹0';$('deCourseFinalPrice').textContent=formatINR(originalAmount);
}
$('deCourseCouponApply')?.addEventListener('click',async()=>{
  if(!activeCheckoutCourse)return;
  const code=String($('deCourseCoupon').value||'').trim().toUpperCase();
  if(!code){resetCouponPrice();setStatus('deCourseCheckoutStatus','Enter a coupon code first.','error');return;}
  const btn=$('deCourseCouponApply');btn.disabled=true;btn.textContent='Checking…';setStatus('deCourseCheckoutStatus','Verifying coupon securely…');
  try{
    const result=await apiPost('/api/validate-coupon',{courseId:activeCheckoutCourse.id,couponCode:code});
    const serverOriginal=Number(result.originalAmount),discount=Number(result.discountAmount),payable=Number(result.finalAmount??result.payableAmount);
    if(!Number.isFinite(serverOriginal)||!Number.isFinite(payable)||payable<1)throw new Error('The server returned an invalid coupon price.');
    originalAmount=serverOriginal;finalAmount=payable;appliedCoupon={code:String(result.couponCode||code).toUpperCase()};
    $('deCourseOriginalPrice').textContent=formatINR(originalAmount);$('deCourseDiscount').textContent='−'+formatINR(discount);$('deCourseDiscountLine').style.display=discount>0?'flex':'none';$('deCourseFinalPrice').textContent=formatINR(finalAmount);
    setStatus('deCourseCheckoutStatus','Coupon applied and verified. Cashfree will charge '+formatINR(finalAmount)+'.','success');
  }catch(error){resetCouponPrice();setStatus('deCourseCheckoutStatus',error.message||'Coupon could not be verified.','error');}
  finally{btn.disabled=false;btn.textContent='Apply';}
});
$('deCourseCoupon')?.addEventListener('input',()=>{
  const code=String($('deCourseCoupon').value||'').trim().toUpperCase();
  if(appliedCoupon&&code!==appliedCoupon.code){resetCouponPrice();setStatus('deCourseCheckoutStatus','Apply the new coupon to update the payable amount.');}
});

async function loadCashfreeSdk(){
  if(window.Cashfree)return;
  await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://sdk.cashfree.com/js/v3/cashfree.js';script.onload=resolve;script.onerror=()=>reject(new Error('Cashfree checkout library failed to load.'));document.head.appendChild(script);});
  if(!window.Cashfree)throw new Error('Cashfree checkout did not initialize.');
}
async function verifyWebsitePayment(orderId,fromReturn=false){
  if(!orderId)return null;
  const user=studentAuth.currentUser;if(!user){
    try{sessionStorage.setItem('de_landing_cashfree_order_id',orderId);}catch(_){}
    pendingCourseAfterLogin='';showModal('deCourseLoginModal');setStatus('deCourseLoginStatus','Sign in to verify your Cashfree payment and activate your course.');return null;
  }
  setStatus('deCourseCheckoutStatus','Confirming payment with Cashfree…');
  const result=await apiPost('/api/verify-payment',{orderId});
  if(result.paid===true&&result.unlocked===true){
    try{sessionStorage.removeItem('de_landing_cashfree_order_id');}catch(_){}
    const url=new URL(location.href);url.searchParams.delete('order_id');history.replaceState({},'',url.pathname+(url.search?url.search:'')+url.hash);
    hideModal('deCourseCheckoutModal');
    showToast('Payment successful! Your course is now unlocked. Open the Diploma Engineers app to start learning.','success');
    return result;
  }
  const status=String(result.status||'PENDING').toUpperCase();
  try{sessionStorage.removeItem('de_landing_cashfree_order_id');}catch(_){}
  const url=new URL(location.href);url.searchParams.delete('order_id');history.replaceState({},'',url.pathname+(url.search?url.search:'')+url.hash);
  const message=['FAILED','CANCELLED','CANCELED','USER_DROPPED','EXPIRED','TERMINATED','CANCELLED_BY_USER'].includes(status)
    ?'Payment was not successful. Your course is still locked. You can try again using Buy Now.'
    :'Payment is not confirmed as successful yet. Your course remains locked; please retry only after checking your bank/UPI status.';
  if(fromReturn)showToast(message,'error');else setStatus('deCourseCheckoutStatus',message,'error');
  return result;
}

$('deCourseCashfreePay')?.addEventListener('click',async()=>{
  if(paymentInProgress||!activeCheckoutCourse)return;
  const user=studentAuth.currentUser;if(!user){hideModal('deCourseCheckoutModal');requireStudentLogin(activeCheckoutCourse.id);return;}
  const name=String($('deCourseStudentName').value||'').trim();
  const email=String($('deCourseStudentEmail').value||user.email||'').trim();
  let phone=String($('deCourseStudentPhone').value||'').replace(/\D/g,'').slice(-10);
  if(!name){setStatus('deCourseCheckoutStatus','Please enter the student name.','error');$('deCourseStudentName').focus();return;}
  if(!/^[6-9][0-9]{9}$/.test(phone)){setStatus('deCourseCheckoutStatus','Please enter a valid 10-digit Indian mobile number.','error');$('deCourseStudentPhone').focus();return;}
  if(!email||!/^\S+@\S+\.\S+$/.test(email)){setStatus('deCourseCheckoutStatus','A valid registered email is required.','error');return;}
  paymentInProgress=true;const btn=$('deCourseCashfreePay');btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Creating secure payment…';
  let createdOrderId='';
  try{
    const profileSnap=await get(ref(studentDb,`users/${user.uid}`)).catch(()=>null);
    const saved=profileSnap?.exists()?(profileSnap.val()||{}):{};
    if(String(saved.mobile||'').replace(/\D/g,'').slice(-10)!==phone)await update(ref(studentDb,`users/${user.uid}`),{name,mobile:phone,email});
    const order=await apiPost('/api/create-order',{
      courseId:activeCheckoutCourse.id,
      couponCode:appliedCoupon?.code||'',
      returnPath:location.pathname,
      courseName:courseTitle(activeCheckoutCourse.course),
      customer:{name,email,phone}
    });
    if(!order.payment_session_id||!order.order_id)throw new Error(order.error||'Cashfree could not create the payment session.');
    createdOrderId=String(order.order_id);
    try{sessionStorage.setItem('de_landing_cashfree_order_id',createdOrderId);}catch(_){}
    const serverFinal=Number(order.finalAmount??order.amount??order.order_amount);
    if(!Number.isFinite(serverFinal)||serverFinal<1)throw new Error('Server did not return a valid Cashfree payment amount.');
    if(appliedCoupon&&String(order.couponCode||'').toUpperCase()!==appliedCoupon.code)throw new Error('Server coupon verification did not match. Apply the coupon again.');
    finalAmount=serverFinal;$('deCourseFinalPrice').textContent=formatINR(serverFinal);
    await loadCashfreeSdk();
    const cashfree=window.Cashfree({mode:order.environment==='production'?'production':'sandbox'});
    btn.innerHTML='<i class="fa-solid fa-shield-halved"></i> Opening Cashfree…';
    const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||window.matchMedia?.('(max-width:767px)').matches;
    const checkoutResult=await cashfree.checkout({paymentSessionId:order.payment_session_id,redirectTarget:mobile?'_self':'_modal'});
    if(checkoutResult?.redirect){
      setStatus('deCourseCheckoutStatus','Cashfree checkout opened. Return here after completing payment.','info');
      return;
    }
    if(checkoutResult?.error){
      const msg=String(checkoutResult.error.code||'')+' '+String(checkoutResult.error.message||checkoutResult.error.type||'');
      await verifyWebsitePayment(createdOrderId,false).catch(e=>console.warn('[Website payment reconcile]',e));
      if(/cancel|closed|close|dismiss|abort|user.?drop/i.test(msg))setStatus('deCourseCheckoutStatus','Checkout was closed without confirmed payment. Your course is still locked; you can try again.','error');
      else setStatus('deCourseCheckoutStatus',checkoutResult.error.message||'Payment was not completed. Your course remains locked. You can retry.','error');
      return;
    }
    await verifyWebsitePayment(createdOrderId,false);
  }catch(error){
    console.error('[Diploma Engineers website Cashfree]',error);
    if(createdOrderId){try{await verifyWebsitePayment(createdOrderId,false);}catch(verifyError){console.warn('[Website verify after checkout error]',verifyError);}}
    setStatus('deCourseCheckoutStatus',error.message||'Payment could not be started. Please try again.','error');
  }finally{
    paymentInProgress=false;btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
  }
});

track?.addEventListener('click',async e=>{
  const btn=e.target.closest('[data-de-course-action]');if(!btn)return;
  e.preventDefault();e.stopPropagation();
  const id=String(btn.getAttribute('data-course-id')||'');if(!id)return;
  if(btn.dataset.deCourseAction==='preview'){showPreview(id);return;}
  if(btn.dataset.deCourseAction==='buy'){
    const c=courseCatalog[id];if(!c)return;
    if(isFreeCourse(c)){showPreview(id);return;}
    try{await openCheckout(id);}catch(error){console.error('[Website open checkout]',error);showToast(error.message||'Could not open checkout.','error');}
  }
});

// Close modals with close buttons or by tapping the shaded backdrop.
document.querySelectorAll('[data-de-modal-close]').forEach(btn=>btn.addEventListener('click',()=>hideModal('deCourse'+btn.getAttribute('data-de-modal-close')[0].toUpperCase()+btn.getAttribute('data-de-modal-close').slice(1)+'Modal')));
['deCoursePreviewModal','deCourseLoginModal','deCourseCheckoutModal'].forEach(id=>$(id)?.addEventListener('click',e=>{if(e.target.id===id){if(id==='deCourseCheckoutModal'&&paymentInProgress)return;hideModal(id);}}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){['deCoursePreviewModal','deCourseLoginModal','deCourseCheckoutModal'].forEach(id=>hideModal(id));}});

// Cashfree redirects back to the website root with ?order_id={order_id}; verify on the server before any success message.
async function handleCashfreeReturn(){
  const params=new URLSearchParams(location.search);
  let orderId=params.get('order_id');
  if(!orderId){try{orderId=sessionStorage.getItem('de_landing_cashfree_order_id')||'';}catch(_){} }
  if(!orderId)return;
  await authReady;
  for(let i=0;i<30&&!studentAuth.currentUser;i++)await new Promise(r=>setTimeout(r,250));
  if(pendingOrderVerificationStarted)return;
  pendingOrderVerificationStarted=true;
  try{await verifyWebsitePayment(orderId,true);}catch(error){pendingOrderVerificationStarted=false;console.error('[Website Cashfree return verification]',error);showToast(error.message||'Could not verify payment yet. Course remains locked until Cashfree confirms success.','error');}
}
handleCashfreeReturn();

// Global helpers for future website components.
window.deWebsiteCoursesRefresh=()=>get(ref(catalogDb,'courseCatalog')).then(s=>renderCourses(s.val()));
window.deWebsiteCoursePreview=showPreview;
window.deWebsiteCourseBuy=openCheckout;
