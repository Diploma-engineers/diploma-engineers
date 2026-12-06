
import {getApps,initializeApp} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import {getDatabase,ref,get,set,update,remove,onValue,push} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
const cfg={apiKey:"AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ",authDomain:"diploma-app-9a378.firebaseapp.com",databaseURL:"https://diploma-app-9a378-default-rtdb.firebaseio.com",projectId:"diploma-app-9a378",storageBucket:"diploma-app-9a378.firebasestorage.app",messagingSenderId:"160233059797",appId:"1:160233059797:web:be38130ed64f8bd0afb95c"};
const app=getApps().find(a=>a.options?.projectId===cfg.projectId)||initializeApp(cfg,"deEarningUi");
const auth=getAuth(app),db=getDatabase(app);
let uid="",profile={},submissions={},withdrawals={},activeFilter="all",allEarningUploads=[],earningUploadsRead=false,earningUploadsReadFailed=false,earningAvailabilityRaw={},earningAvailabilitySnapshotReady=false,adminSubmissionsSnapshotReady=false,ownSubmissionsSnapshotReady=false;
const $=id=>document.getElementById(id);
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function earningMaterialKey(x){
 const clean=v=>String(v??"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"");
 return [x.branch,x.semester,x.subject,x.category].map(clean).join("__");
}
function sendIdentity(){
  const f=$("deEarningPdfMakerFrame");if(!f?.contentWindow||!uid)return;
  f.contentWindow.postMessage({type:"DE_EARNING_STUDENT",uid,name:profile.name||auth.currentUser?.displayName||"Student"},"*");
  if(earningUploadsRead)f.contentWindow.postMessage({type:"DE_EARNING_UPLOADS",items:allEarningUploads},"*");
  else if(earningUploadsReadFailed)f.contentWindow.postMessage({type:"DE_EARNING_UPLOADS_ERROR"},"*");
}
window.addEventListener("message",async e=>{
 if(e.data?.type==="DE_EARNING_READY"){sendIdentity();return;}
 if(e.data?.type!=="DE_EARNING_PDF_UPLOADED"||!uid||e.data.uid!==uid)return;
 const d=e.data;if(!d.fileName||!Number(d.pages))return;
 const key=push(ref(db,`earningSubmissions/${uid}`)).key;
 const record={...d,uid,status:"pending",rejectionMessage:"",createdAt:Date.now(),id:key};
 try{
  await set(ref(db,`earningSubmissions/${uid}/${key}`),record);
  const materialKey=earningMaterialKey(d);
  await set(ref(db,`earningMaterialAvailability/${materialKey}/${uid}`),{branch:String(d.branch||""),semester:String(d.semester||""),subject:String(d.subject||""),category:String(d.category||""),uploadedAt:Number(d.uploadedAt||Date.now())});
  alert("PDF Successfully Upload हो गई है! कृपया 24 घंटे प्रतीक्षा करें। Admin द्वारा आपकी PDF Verify और Approve होने के बाद यह Subject/Category सभी विद्यार्थियों की उपलब्ध सूची से हट जाएगी और आपकी Earning Money आपके अकाउंट में जोड़ दी जाएगी।");
}
 catch(err){console.error(err);alert("PDF Drive पर upload हुई, लेकिन earning record Firebase में save नहीं हो सका। कृपया admin से संपर्क करें।");}
});
onAuthStateChanged(auth,async user=>{
 uid=user?.uid||"";if(!uid)return;
 const snap=await get(ref(db,`users/${uid}`));profile=snap.val()||{};
 $("deEarningProfileName").textContent=profile.name||user.displayName||"Student";
 $("deEarningProfileImage").src=profile.profilePic||user.photoURL||"";
 $("deEarningUpi").value=profile.upiId||"";
 sendIdentity();
 onValue(ref(db,`users/${uid}`),s=>{profile=s.val()||{};$("deEarningProfileName").textContent=profile.name||user.displayName||"Student";$("deEarningProfileImage").src=profile.profilePic||user.photoURL||"";$("deEarningUpi").value=profile.upiId||"";sendIdentity();});
 const isAdmin=uid==="0wUQgXKdvCTbCBOo369OL2r9dj23";
 window.__deEarningAdmin=isAdmin;
 // Shared index contains only material metadata, not student submission/private data.
 function publishEarningAvailability(){
  const flat=[];
  Object.entries(earningAvailabilityRaw||{}).forEach(([key,owners])=>Object.entries(owners||{}).forEach(([owner,x])=>{
   if(x&&typeof x==="object")flat.push({...x,uid:owner,key,status:"pending"});
  }));
  allEarningUploads=flat;earningUploadsRead=true;earningUploadsReadFailed=false;
  const frame=$("deEarningPdfMakerFrame");
  if(frame?.contentWindow)frame.contentWindow.postMessage({type:"DE_EARNING_UPLOADS",items:flat},"*");
 }
 async function reconcileOwnEarningAvailability(){
  if(isAdmin||!uid||!earningAvailabilitySnapshotReady||!ownSubmissionsSnapshotReady)return;
  const active=new Set();
  Object.values(submissions||{}).forEach(x=>{
   const st=String(x?.status||"pending").toLowerCase();
   if(!x||st==="rejected"||st==="deleted"||!x.branch||!x.semester||!x.subject||!x.category)return;
   active.add(earningMaterialKey(x));
  });
  const removals=[];
  Object.entries(earningAvailabilityRaw||{}).forEach(([key,owners])=>{
   if(owners&&Object.prototype.hasOwnProperty.call(owners,uid)&&!active.has(String(key))){
    removals.push(remove(ref(db,`earningMaterialAvailability/${key}/${uid}`)).catch(err=>console.warn("Own stale earning availability cleanup failed:",err)));
   }
  });
  if(removals.length)await Promise.all(removals);
  publishEarningAvailability();
 }
 async function reconcileEarningAvailability(){
  if(!isAdmin||!earningAvailabilitySnapshotReady||!adminSubmissionsSnapshotReady)return;
  const active=new Set();
  Object.values(submissions||{}).forEach(x=>{
   const st=String(x?.status||"pending").toLowerCase();
   if(!x||st==="rejected"||st==="deleted"||!x.uid||!x.branch||!x.semester||!x.subject||!x.category)return;
   active.add(String(x.uid)+"|"+earningMaterialKey(x));
  });
  const removals=[];
  Object.entries(earningAvailabilityRaw||{}).forEach(([key,owners])=>{
   Object.keys(owners||{}).forEach(owner=>{
    if(!active.has(String(owner)+"|"+String(key))){
     removals.push(remove(ref(db,`earningMaterialAvailability/${key}/${owner}`)).catch(err=>console.warn("Stale earning availability cleanup failed:",err)));
    }
   });
  });
  if(removals.length)await Promise.all(removals);
  publishEarningAvailability();
 }
 onValue(ref(db,"earningMaterialAvailability"),s=>{
  earningAvailabilityRaw=s.val()||{};earningAvailabilitySnapshotReady=true;
  if(isAdmin)reconcileEarningAvailability();
  else reconcileOwnEarningAvailability();
 },err=>{
  console.warn("Earning availability index is not readable:",err);
  earningUploadsReadFailed=true;
  const frame=$("deEarningPdfMakerFrame");
  if(frame?.contentWindow)frame.contentWindow.postMessage({type:"DE_EARNING_UPLOADS_ERROR"},"*");
 });
 onValue(ref(db,`earningWithdrawals/${uid}`),s=>{withdrawals=s.val()||{};renderLists();});
 onValue(ref(db,isAdmin?"earningSubmissions":`earningSubmissions/${uid}`),s=>{
   const raw=s.val()||{};
   if(isAdmin){
    submissions={};
    Object.entries(raw).forEach(([student,items])=>Object.entries(items||{}).forEach(([id,x])=>{
     submissions[id]={...x,id:x.id||id,uid:x.uid||student};
     const status=String(x?.status||"pending").toLowerCase();
     if(x&&status!=="rejected"&&status!=="deleted"&&x.branch&&x.semester&&x.subject&&x.category){
      const mk=earningMaterialKey(x);
      set(ref(db,`earningMaterialAvailability/${mk}/${student}`),{branch:String(x.branch),semester:String(x.semester),subject:String(x.subject),category:String(x.category),uploadedAt:Number(x.uploadedAt||x.createdAt||Date.now())}).catch(err=>console.warn("Availability index backfill failed",err));
     }
    }));
    adminSubmissionsSnapshotReady=true;
    reconcileEarningAvailability();
   }
   else{
    submissions=raw;
    ownSubmissionsSnapshotReady=true;
    reconcileOwnEarningAvailability();
   }
   renderLists();
 });
});
function itemHtml(x){
 const st=String(x.status||"pending").toLowerCase(),amount=Number(x.earnedAmount||Math.floor(Number(x.pages||0)/5));
 return `<article class="de-earning-item"><div class="de-earning-item-head"><span>${safe(x.subject||x.fileName||"PDF")}</span><span class="de-earning-status ${st}">${safe(st)}</span></div><p>${safe(x.branch||"")} · Sem ${safe(x.semester||"—")} · ${Number(x.pages||0)} uploaded pages</p><p>Potential earning: ₹${amount} ${st==="verified"?"· Approved":""}</p>${st==="rejected"?`<p style="color:#b91c1c;font-weight:700">Reason: ${safe(x.rejectionMessage||"Admin ने PDF reject की है।")}</p>`:""}${window.__deEarningAdmin?`<div style="display:flex;gap:8px;margin-top:10px"><button onclick="adminDEEarningStatus('${safe(x.uid)}','${safe(x.id)}','verified')" style="flex:1;background:#16a34a;color:white;border:0;border-radius:9px;padding:9px">Verify</button><button onclick="adminDEEarningReject('${safe(x.uid)}','${safe(x.id)}')" style="flex:1;background:#dc2626;color:white;border:0;border-radius:9px;padding:9px">Reject</button></div>`:""}</article>`;
}
function renderLists(){
 const vals=Object.values(submissions||{}).sort((a,b)=>Number(b.uploadedAt||b.createdAt||0)-Number(a.uploadedAt||a.createdAt||0));
 const normalized=x=>String(x.status||"pending").toLowerCase();
 const pending=vals.filter(x=>normalized(x)==="pending").length;
 const verifiedItems=vals.filter(x=>normalized(x)==="verified");
 const rejectedItems=vals.filter(x=>normalized(x)==="rejected");
 const verified=verifiedItems.reduce((a,x)=>a+Number(x.earnedAmount||Math.max(1,Math.ceil(Number(x.pages||0)/5))),0);
 const withdrawalRows=Object.values(withdrawals||{});
 const paid=withdrawalRows.filter(x=>String(x.status||'pending').toLowerCase()==='paid').reduce((a,x)=>a+Number(x.amount||0),0);
 const pendingRequest=withdrawalRows.find(x=>String(x.status||'').toLowerCase()==='pending');
 const available=Math.max(0,verified-paid);
 $("deEarningTotal").textContent="₹"+available;
 const upiField=$("deEarningWithdrawUpi");if(upiField&&!upiField.value)upiField.value=profile.upiId||"";
 const wBtn=$("deEarningWithdrawBtn"),wHint=$("deEarningWithdrawHint"),wStatus=$("deEarningWithdrawStatus");
 if(wBtn){wBtn.disabled=available<1000||!!pendingRequest;wBtn.innerHTML=pendingRequest?'<i class="fas fa-clock"></i> Withdrawal Pending':'<i class="fas fa-wallet"></i> Withdraw (Minimum ₹1,000)';}
 if(wHint)wHint.textContent=pendingRequest?`₹${Number(pendingRequest.amount||0)} withdrawal request Admin review में है।`:paid?`Paid withdrawals: ₹${paid}`:'Verified PDF earnings';
 if(wStatus)wStatus.textContent=pendingRequest?`आपकी ₹${Number(pendingRequest.amount||0)} की request भेज दी गई है। Admin payment के बाद balance update होगा।`:available>=1000?'आपका balance withdrawal के लिए eligible है।':'₹1,000 approved balance होने पर Withdraw सक्रिय होगा।';
 $("deProfilePendingCount").textContent=String(pending);
 $("deProfileVerifiedCount").textContent=String(verifiedItems.length);
 $("deProfileRejectedCount").textContent=String(rejectedItems.length);
 const list=$("deProfileSubmissionList");
 if(!vals.length){list.innerHTML='<div class="de-earning-empty">अभी कोई PDF submit नहीं की गई है।</div>';return;}
 list.innerHTML=vals.map(x=>{
  const st=normalized(x),label=st==="verified"?"Verified":st==="rejected"?"Rejected":"Pending";
  const title=safe(x.subject||x.fileName||"PDF Submission");
  const meta=[x.branch||"",x.semester?`Sem ${safe(x.semester)}`:"",`${Number(x.pages||0)} pages`].filter(Boolean).join(" · ");
  const reason=st==="rejected"?`<div class="de-profile-reason"><b>Admin का कारण:</b> ${safe(x.rejectionMessage||"कारण उपलब्ध नहीं है।")}</div>`:"";
  return `<article class="de-profile-submission"><div class="de-profile-submission-top"><div class="de-profile-submission-title">${title}</div><span class="de-profile-status ${st}">${label}</span></div><div class="de-profile-submission-meta">${meta||"PDF submission"}</div>${reason}</article>`;
 }).join("");
}
window.openDEStudentEarnings=()=>{$("deEarningSummaryOverlay").classList.add("show");$("deEarningSummaryOverlay").setAttribute("aria-hidden","false");};
window.openDEStudentEarningProfile=()=>{$("deEarningProfileOverlay").classList.add("show");$("deEarningProfileOverlay").setAttribute("aria-hidden","false");};
window.closeDEEarningOverlays=()=>document.querySelectorAll(".de-earning-overlay").forEach(x=>{x.classList.remove("show");x.setAttribute("aria-hidden","true");});
window.openDEEarningGuide=()=>{$("deEarningGuideOverlay").classList.add("show");$("deEarningGuideOverlay").setAttribute("aria-hidden","false");};
window.copyDEEarningGuide=async()=>{const t=$("deEarningGuideMessage").innerText;try{await navigator.clipboard.writeText(t);alert("Earning Guide copy हो गई।");}catch(e){alert("Copy नहीं हो सकी। कृपया message को select करके copy करें।");}};
window.shareDEEarningGuide=async()=>{const t=$("deEarningGuideMessage").innerText;if(navigator.share){try{await navigator.share({title:"Diploma Engineers PDF Earning Guide",text:t});}catch(e){}}else{await window.copyDEEarningGuide();}};
window.requestDEEarningWithdrawal=async()=>{const amount=Math.max(0,Number($("deEarningTotal").textContent.replace(/[^0-9.]/g,''))||0),upi=$("deEarningWithdrawUpi").value.trim();if(amount<1000){alert("Withdrawal के लिए कम-से-कम ₹1,000 approved balance जरूरी है।");return;}if(!/^[\w.-]+@[\w.-]+$/.test(upi)){alert("कृपया सही UPI ID भरें।");return;}const existing=Object.values(withdrawals||{}).some(x=>String(x.status||'').toLowerCase()==='pending');if(existing){alert("आपकी एक withdrawal request पहले से Pending है।");return;}const btn=$("deEarningWithdrawBtn");btn.disabled=true;try{await update(ref(db,`users/${uid}`),{upiId:upi});const key=push(ref(db,`earningWithdrawals/${uid}`)).key;await set(ref(db,`earningWithdrawals/${uid}/${key}`),{uid,studentName:profile.name||auth.currentUser?.displayName||"Student",email:auth.currentUser?.email||"",upiId:upi,amount,status:"pending",requestedAt:Date.now()});alert("Withdrawal request Admin Panel में भेज दी गई है। Payment सामान्यतः 24 घंटे के भीतर UPI पर किया जाएगा।");}catch(e){alert("Withdrawal request नहीं भेजी जा सकी: "+(e.message||e));}finally{renderLists();}};
window.saveDEEarningUPI=async()=>{const v=$("deEarningUpi").value.trim();if(v&&!/^[\w.-]+@[\w.-]+$/.test(v)){alert("Valid UPI ID भरें।");return;}try{await update(ref(db,`users/${uid}`),{upiId:v});alert("UPI ID save हो गई।");}catch(e){alert("UPI ID save नहीं हुई: "+e.message);}};

window.__deEarningAdmin=false;
window.adminDEEarningStatus=async(student,id,status)=>{if(!window.__deEarningAdmin)return;await update(ref(db,`earningSubmissions/${student}/${id}`),{status,verifiedAt:Date.now(),rejectionMessage:""});};
window.adminDEEarningReject=async(student,id)=>{
 if(!window.__deEarningAdmin)return;
 const reason=prompt("Rejection reason लिखें:");if(!reason?.trim())return;
 const item=submissions[id]||{};
 await update(ref(db,`earningSubmissions/${student}/${id}`),{status:"rejected",rejectionMessage:reason.trim(),rejectedAt:Date.now()});
 if(item.branch&&item.semester&&item.subject&&item.category)await remove(ref(db,`earningMaterialAvailability/${earningMaterialKey(item)}/${student}`));
};
