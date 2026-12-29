

/* Embedded from js/admin-script-016.js */

(()=>{
 const F='KirLkZUGXoZf0cXHkuCZ4Mfnxam2', APP='https://diplomaengineers.vercel.app', DOWNLOAD='https://diplomaengineers.vercel.app/downloadapp.html';
 const $=id=>document.getElementById(id); let own={code:'',name:'',uid:'',qr:''};
 function ensureModal(){
  if($('deCouponShareModal'))return;
  const m=document.createElement('div');m.id='deCouponShareModal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','deCouponModalTitle');
  m.innerHTML=`<div class="de-coupon-modal-card"><div class="de-coupon-modal-top"><div><small style="display:block;color:#2563eb;font-weight:900;letter-spacing:.08em">DIPLOMA ENGINEERS · STUDENT DISCOUNT</small><h2 id="deCouponModalTitle" style="margin:5px 0 0;font-size:21px;color:#0f172a">अपना कूपन शेयर करें 🎓</h2></div><button type="button" class="de-coupon-modal-close" id="deCouponModalClose" aria-label="Close">×</button></div><div class="de-coupon-modal-code" id="deCouponModalCode"></div><div class="de-coupon-modal-message" id="deCouponModalMessage"></div><div class="de-coupon-share-actions"><button type="button" id="deCouponCopyCode"><i class="fa-regular fa-copy"></i> सिर्फ कूपन कोड कॉपी करें</button><button type="button" id="deCouponCopyMessage"><i class="fa-solid fa-copy"></i> पूरा मैसेज कॉपी करें</button><button type="button" id="deCouponShareNow"><i class="fa-solid fa-share-nodes"></i> शेयर करें</button><a id="deCouponWhatsApp" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a><a id="deCouponTelegram" target="_blank" rel="noopener"><i class="fa-brands fa-telegram"></i> Telegram</a></div><p style="margin:12px 0 0;color:#64748b;font-size:11px;line-height:1.5">कोड अकेले कॉपी करें या पूरा प्रचार संदेश कॉपी/शेयर करके स्टूडेंट्स तक पहुँचाएँ।</p></div>`;
  document.body.appendChild(m);$('deCouponModalClose').onclick=()=>m.classList.remove('show');m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('show')});document.addEventListener('keydown',e=>{if(e.key==='Escape')m.classList.remove('show')});$('deCouponShareNow').onclick=share;$('deCouponCopyMessage').onclick=copyMessage;$('deCouponCopyCode').onclick=copyOnlyCode;
 }
 function message(){return `🎓 Diploma Engineers पर पढ़ाई अब और किफायती! 📚\n\nअपने डिप्लोमा कोर्स की तैयारी करें Notes, वीडियो लेक्चर और स्टडी मटेरियल के साथ।\n\n🎁 मेरा कूपन कोड: ${own.code}\nइस कूपन कोड का इस्तेमाल करके Diploma Engineers पर Courses Batches खरीदें और पाएँ पूरे 20% की छूट!\n\n📲 अभी ऐप डाउनलोड करें, अपना कूपन कोड इस्तेमाल करें और अपने कोर्स को कम कीमत में खरीदें। कम खर्च में बेहतर तैयारी करें और अपनी पढ़ाई को नई उड़ान दें! 🚀\n\nऐप डाउनलोड करें: ${DOWNLOAD}\nवेबसाइट: ${APP}`;}
 function ensureYourUsersPage(){
  let page=$("deYourCodeUsersPage");if(page)return page;
  page=document.createElement("section");page.id="deYourCodeUsersPage";
  page.style.cssText="display:none;position:fixed;inset:0;z-index:100000;background:#f8fafc;overflow:auto;padding:clamp(12px,3vw,28px);-webkit-overflow-scrolling:touch;";
  page.innerHTML=`<div style="max-width:1050px;margin:0 auto;padding-bottom:28px">
   <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px"><button type="button" id="deYourCodeUsersBack" class="course-builder-btn secondary"><i class="fa-solid fa-arrow-left"></i> Back</button><div style="flex:1;min-width:170px"><h2 style="margin:0;color:#0f172a">Your Code Users</h2><p style="margin:4px 0 0;color:#64748b">केवल आपके कूपन कोड का इस्तेमाल करने वाले स्टूडेंट्स</p></div><button type="button" id="deYourCodeUsersRefresh" class="course-builder-btn primary"><i class="fa-solid fa-rotate"></i> Refresh</button></div>
   <div style="padding:15px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:16px;margin-bottom:12px"><small style="color:#64748b;font-weight:800">YOUR COUPON CODE</small><div id="deYourCodeUsersCode" style="font-size:25px;font-weight:900;color:#1d4ed8;margin-top:4px">—</div><div id="deYourCodeUsersCount" style="color:#475569;margin-top:4px">स्टूडेंट्स लोड हो रहे हैं…</div><div id="deYourCodeUsersReward" style="font-size:18px;font-weight:900;color:#15803d;margin-top:8px">कुल रिवॉर्ड: ₹0</div><small style="display:block;color:#64748b;margin-top:4px">प्रति योग्य कूपन उपयोग पर ₹20 के हिसाब से गणना।</small><button type="button" id="deYourCodeWithdraw" class="course-builder-btn primary" style="margin-top:12px"><i class="fa-solid fa-wallet"></i> Withdraw</button></div>
   <div id="deYourCodeUsersList" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px"><div style="padding:20px;background:#fff;border-radius:14px;color:#64748b">Loading student list…</div></div>
   <div id="deYourCodeWithdrawModal" style="display:none;position:fixed;inset:0;z-index:100001;background:#0f172a99;padding:16px;align-items:center;justify-content:center"><div style="width:min(480px,100%);background:#fff;border-radius:20px;padding:22px;box-shadow:0 20px 60px #0003"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3 style="margin:0;color:#0f172a">Coupon Reward Withdrawal</h3><button type="button" id="deYourCodeWithdrawClose" aria-label="Close" style="border:0;background:#f1f5f9;border-radius:10px;padding:8px 12px;font-size:18px">×</button></div><div style="margin:16px 0;padding:15px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:14px"><div style="font-size:14px;color:#166534">आपका अनुमानित कुल रिवॉर्ड</div><b id="deYourCodeWithdrawAmount" style="font-size:28px;color:#15803d">₹0</b></div><p style="line-height:1.7;color:#334155">आप इस रिवॉर्ड की राशि <b>एक वर्ष बाद</b> निकाल सकते हैं। Withdrawal से पहले लागू नियम और शर्तें पढ़ें।</p><button type="button" id="deYourCodeReadPolicy" class="course-builder-btn secondary" style="width:100%;margin-top:6px"><i class="fa-solid fa-file-lines"></i> Read Policy</button><p style="font-size:12px;color:#64748b;margin-bottom:0">Policy खोलने के लिए <b>campus-admin-withdrawal-money.html</b> पेज इस्तेमाल होगा।</p></div></div>
  </div>`;
  document.body.appendChild(page);
  $("deYourCodeUsersBack").addEventListener("click",()=>page.style.display="none");
  $("deYourCodeUsersRefresh").addEventListener("click",loadYourCodeUsers);
  const modal=$("deYourCodeWithdrawModal");
  $("deYourCodeWithdraw").addEventListener("click",()=>{$("deYourCodeWithdrawAmount").textContent=$("deYourCodeUsersReward").textContent.replace("कुल रिवॉर्ड: ","");modal.style.display="flex";});
  $("deYourCodeWithdrawClose").addEventListener("click",()=>modal.style.display="none");
  modal.addEventListener("click",e=>{if(e.target===modal)modal.style.display="none";});
  $("deYourCodeReadPolicy").addEventListener("click",()=>{window.location.href=new URL("campus-admin-withdrawal-money.html",window.location.href).href;});
  return page;
 }
 function escUser(v){return String(v??"-").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[c]));}
 function firstUserValue(obj,keys,fallback="-"){for(const k of keys){const v=obj?.[k];if(v!==undefined&&v!==null&&String(v).trim()!=="")return v;}return fallback;}
 function userDate(v){if(!v)return "-";let n=typeof v==="number"?v:Date.parse(v);if(!Number.isFinite(n))return String(v);if(n<1e12)n*=1000;return new Date(n).toLocaleString();}
 async function loadYourCodeUsers(){
  const page=ensureYourUsersPage(),list=$("deYourCodeUsersList"),count=$("deYourCodeUsersCount");
  page.style.display="block";
  const code=String(own.code||"").trim().toUpperCase();
  $("deYourCodeUsersCode").textContent=code||"Not assigned";
  if(!code){count.textContent="Founder ने अभी आपका Coupon Code assign नहीं किया है।";list.innerHTML="";return;}
  list.innerHTML='<div style="padding:20px;background:#fff;border-radius:14px;color:#64748b">Loading student list…</div>';

  try{
   const purchaseDb=window.studentDb;
   const purchaseAuth=window.studentAuth;
   const purchaseFirebase=window.__adminFirebaseMain||window.__couponFirebase;

   if(!purchaseDb) throw new Error("Student purchase database initialize नहीं हुआ।");
   if(!purchaseAuth?.currentUser) throw new Error("Student Purchase Firebase में login नहीं है। Logout करके दोबारा login करें।");
   if(!purchaseFirebase?.get||!purchaseFirebase?.ref) throw new Error("Firebase reader initialize नहीं हुआ। Page refresh करके दोबारा कोशिश करें।");

   const secondaryUser=purchaseAuth.currentUser;
   // Always use a freshly refreshed token for the separate Student Purchase project.
   await secondaryUser.getIdToken(true);
   const secondaryUid=String(secondaryUser.uid||"");
   const secondaryEmail=String(secondaryUser.email||"").trim().toLowerCase();

   // Check the current secondary-project UID's explicit admin grant before reading
   // the collection. The admin's main-project UID is NOT interchangeable with this UID.
   let adminGrant=null,accessGrant=null;
   try{
    const a=await purchaseFirebase.get(purchaseFirebase.ref(purchaseDb,"admins/"+secondaryUid));
    adminGrant=a.exists()?a.val():null;
   }catch(_){}
   try{
    const a=await purchaseFirebase.get(purchaseFirebase.ref(purchaseDb,"adminAccess/"+secondaryUid));
    accessGrant=a.exists()?a.val():null;
   }catch(_){}

   const activeByAdmins=adminGrant===true || adminGrant?.active===true;
   const activeByAccess=!!(accessGrant && accessGrant.enabled===true && accessGrant.status!=="deactivated" && accessGrant.disabled!==true);
   const isPurchaseFounder=secondaryUid==="KirLkZUGXoZf0cXHkuCZ4Mfnxam2" || secondaryEmail==="astar22072006@gmail.com";

   let snap;
   try{
    snap=await purchaseFirebase.get(purchaseFirebase.ref(purchaseDb,"utrPurchases"));
   }catch(readError){
    if(readError?.code==="PERMISSION_DENIED" || String(readError?.message||"").toLowerCase().includes("permission")){
     const grantState=(isPurchaseFounder||activeByAdmins||activeByAccess)
       ?"UID grant exists, but published /utrPurchases rules are not allowing the read."
       :"This Admin का Student Purchase Firebase UID अभी authorize नहीं है.";
     throw new Error(
      "PERMISSION_DENIED — "+grantState+
      "\nStudent Firebase UID: "+secondaryUid+
      "\nEmail: "+(secondaryEmail||"not available")+
      "\n\nFirebase Console → diploma-app-9a378 → Realtime Database → Data में /admins/"+secondaryUid+" को true करें; या /adminAccess/"+secondaryUid+" में {\"uid\":\""+secondaryUid+"\",\"email\":\""+secondaryEmail+"\",\"enabled\":true,\"status\":\"active\",\"role\":\"admin\"} Founder द्वारा add करें। फिर नीचे दिए Rules publish करें और Refresh करें।"
     );
    }
    throw readError;
   }

   const root=snap.exists()?snap.val()||{}:{};
   const rows=[];
   Object.entries(root).forEach(([key,val])=>{
    if(!val||typeof val!=="object")return;
    // Flat layout: /utrPurchases/{purchaseId}
    if(typeof val.uid==="string"&&(val.courseId||val.purchaseId||val.utr)){
     rows.push({...val,_key:key,_layout:"flat"});
     return;
    }
    // Legacy nested layout: /utrPurchases/{uid}/{courseId}/{purchaseId}
    Object.entries(val).forEach(([courseId,courseVal])=>{
     if(!courseVal||typeof courseVal!=="object")return;
     Object.entries(courseVal).forEach(([purchaseKey,d])=>{
      if(d&&typeof d==="object")rows.push({...d,uid:d.uid||key,courseId:d.courseId||courseId,_key:purchaseKey,_layout:"nested"});
     });
    });
   });

   const couponOf=r=>String(
    r.couponCode||r.usedCouponCode||r.appliedCouponCode||
    (typeof r.coupon==="object"?(r.coupon.code||r.coupon.couponCode):r.coupon)||
    r.coupon_code||r.discountCouponCode||""
   ).trim().toUpperCase();

   const uses=rows.filter(r=>couponOf(r)===code)
    .sort((a,b)=>(Number(b.submittedAt||b.createdAt||b.timestamp||b.approvedAt)||0)-(Number(a.submittedAt||a.createdAt||a.timestamp||a.approvedAt)||0));

   const reward=uses.length*20;
   count.textContent=`${uses.length} coupon use${uses.length===1?"":"s"} found for ${code}`;
   $("deYourCodeUsersReward").textContent=`कुल रिवॉर्ड: ₹${reward}`;
   $("deYourCodeWithdrawAmount").textContent=`₹${reward}`;

   list.innerHTML=uses.length?uses.map((r,i)=>{
    const name=firstUserValue(r,["name","fullName","studentName","displayName"],"Student"),
     branch=firstUserValue(r,["branch","courseBranch","studentBranch"]),
     mobile=firstUserValue(r,["mobile","mobileNumber","phone","phoneNumber"]),
     email=firstUserValue(r,["email","studentEmail"]),
     course=firstUserValue(r,["courseName","courseTitle","courseId","batchName"]),
     photo=firstUserValue(r,["profilePhoto","profilePhotoURL","photoURL","photoUrl","avatar","imageUrl","profileImage"],""),
     original=firstUserValue(r,["originalPrice","courseOriginalPrice","mrp","listPrice","priceBeforeDiscount"],"-"),
     paid=firstUserValue(r,["paidAmount","amountPaid","finalAmount","discountedPrice","amount","totalAmount"],"-"),
     discount=firstUserValue(r,["discountAmount","couponDiscount","discount"],"-"),
     status=firstUserValue(r,["paymentStatus","status"],"pending"),
     date=firstUserValue(r,["approvedAt","purchaseDate","submittedAt","createdAt","timestamp"],"");
    const originalText=original==="-"?"-":String(original).startsWith("₹")?original:"₹"+original,
     paidText=paid==="-"?"-":String(paid).startsWith("₹")?paid:"₹"+paid,
     photoHtml=photo&&/^https?:|^data:image\//i.test(String(photo))?`<img src="${escUser(photo)}" alt="${escUser(name)} profile photo" loading="lazy" style="width:52px;height:52px;object-fit:cover;border-radius:50%;border:2px solid #dbeafe" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:"";
    return `<article style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px;box-shadow:0 5px 18px #0f172a08;min-width:0"><button type="button" class="deCouponStudentToggle" aria-expanded="false" data-user-index="${i}" style="display:flex;align-items:center;gap:11px;width:100%;text-align:left;border:0;background:transparent;padding:0;cursor:pointer;color:inherit"><span style="position:relative;width:52px;height:52px;flex:none">${photoHtml}<span style="${photoHtml?"display:none;":"display:grid;"}width:52px;height:52px;border-radius:50%;place-items:center;background:#dbeafe;color:#1d4ed8;font-weight:900">${escUser(String(name).trim().charAt(0).toUpperCase()||"S")}</span></span><span style="flex:1;min-width:0"><b style="display:block;color:#0f172a;overflow-wrap:anywhere">${escUser(name)}</b><small style="display:block;color:#64748b">${escUser(branch)}</small><small style="display:block;color:#2563eb;margin-top:3px">Tap to view full details</small></span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button><div class="deCouponStudentDetails" hidden style="border-top:1px solid #e2e8f0;margin-top:13px;padding-top:12px"><div style="display:grid;gap:8px;font-size:13px;color:#334155"><div><b>Name:</b> ${escUser(name)}</div><div><b>Mobile:</b> ${escUser(mobile)}</div><div><b>Email:</b> ${escUser(email)}</div><div><b>Branch:</b> ${escUser(branch)}</div><div><b>Course / Batch:</b> ${escUser(course)}</div><div><b>Original Price:</b> ${escUser(originalText)}</div><div><b>Coupon Code:</b> ${escUser(code)}</div><div><b>Discount:</b> ${escUser(discount==="-"?"₹30 (coupon benefit)":discount)}</div><div><b>Paid After Coupon:</b> ${escUser(paidText)}</div><div><b>Payment Status:</b> ${escUser(status)}</div><div><b>Purchase Date:</b> ${escUser(userDate(date))}</div><div><b>Reward for this use:</b> ₹20</div></div></div></article>`;
   }).join(""):'<div style="grid-column:1/-1;padding:26px;text-align:center;background:#fff;border:1px dashed #cbd5e1;border-radius:16px;color:#64748b"><i class="fa-solid fa-users" style="font-size:26px;display:block;margin-bottom:10px"></i><b>अभी आपके कोड से कोई स्टूडेंट नहीं मिला।</b><div style="font-size:12px;margin-top:6px">यहाँ केवल वही purchase records दिखेंगे जिनमें आपका exact coupon code सेव है।</div></div>';

   list.querySelectorAll(".deCouponStudentToggle").forEach(btn=>btn.addEventListener("click",()=>{
    const details=btn.parentElement.querySelector(".deCouponStudentDetails");
    const open=btn.getAttribute("aria-expanded")==="true";
    btn.setAttribute("aria-expanded",String(!open));details.hidden=open;
    const icon=btn.querySelector("i");if(icon)icon.className=open?"fa-solid fa-chevron-down":"fa-solid fa-chevron-up";
   }));
  }catch(e){
   count.textContent="Student list load नहीं हो सकी";
   list.innerHTML=`<div style="grid-column:1/-1;padding:18px;background:#fef2f2;color:#b91c1c;border-radius:14px;white-space:pre-wrap">${escUser(e.message||e)}<p style="font-size:12px;color:#64748b">यह पेज diploma-app-9a378 के Student Purchase Firebase से डेटा पढ़ता है। Main Firebase UID और Student Purchase Firebase UID अलग हो सकते हैं।</p></div>`;
  }
 }
 function showCard(){ensureModal();$('deCouponModalCode').textContent=own.code;$('deCouponModalMessage').innerHTML='<b style="font-size:16px;color:#1d4ed8">🎓 Diploma Engineers पर पढ़ाई अब और किफायती!</b><br><br>अपने डिप्लोमा कोर्स की तैयारी करें <b>Notes, वीडियो लेक्चर और स्टडी मटेरियल</b> के साथ।<br><br>🎁 इस कूपन कोड से Diploma Engineers पर Courses Batches खरीदने पर पाएँ <b style="color:#15803d">20% की छूट</b>।<br><br>📲 <b>अभी ऐप डाउनलोड करें</b>, कूपन कोड इस्तेमाल करें और अपना कोर्स कम कीमत में खरीदें। कम खर्च में बेहतर तैयारी करें और अपनी पढ़ाई को नई उड़ान दें! 🚀<br><br><a href="'+DOWNLOAD+'" target="_blank" rel="noopener" style="color:#2563eb;font-weight:800">ऐप डाउनलोड करें</a><br><span style="font-size:12px;color:#64748b">20% छूट Courses Batches पर लागू होगी जहाँ यह कूपन स्वीकार किया जाता है।</span>';$('deCouponWhatsApp').href='https://wa.me/?text='+encodeURIComponent(message());$('deCouponTelegram').href='https://t.me/share/url?url='+encodeURIComponent(DOWNLOAD)+'&text='+encodeURIComponent(message());$('deCouponShareModal').classList.add('show');}
 async function copyText(text,button,success){try{await navigator.clipboard.writeText(text);if(button){const old=button.innerHTML;button.innerHTML='<i class="fa-solid fa-check"></i> '+success;setTimeout(()=>{if(button.isConnected)button.innerHTML=old},1800);}}catch(e){window.prompt('कॉपी करने के लिए टेक्स्ट चुनें:',text);}}
 async function copyMessage(){await copyText(message(),$('deCouponCopyMessage'),'पूरा मैसेज कॉपी हो गया');}
 async function copyOnlyCode(){await copyText(own.code,$('deCouponCopyCode'),'कूपन कोड कॉपी हो गया');}
 async function share(){const text=message();if(navigator.share){try{await navigator.share({title:'Diploma Engineers - 20% Student Discount',text,url:DOWNLOAD});return;}catch(e){if(e?.name==='AbortError')return;}}window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');}
 async function load(){const u=window.auth?.currentUser;if(!u)return;const w=$('deAdminOwnCouponWidget');if(!w)return;try{const fb=window.__adminFirebaseMain;if(!fb?.get||!fb?.ref||!window.db)return;let p={};for(const path of ['adminProfiles/'+u.uid,'teamProfiles/'+u.uid,'certificateProfiles/'+u.uid,'publicTeamProfiles/'+u.uid]){try{const snap=await fb.get(fb.ref(window.db,path));if(snap.exists()){p={...p,...(snap.val()||{})};if(p.couponCode||p.couponQrUrl||p.couponQrImage)break;}}catch(_){}}
   if(u.uid===F){w.style.display='none';return;}
   let code=String(p.couponCode||p.code||'').trim().toUpperCase();
   if(!code){try{const snap=await fb.get(fb.ref(window.db,'publicAdminCoupons'));if(snap.exists())Object.entries(snap.val()||{}).some(([k,v])=>{if(String(v?.adminUid||v?.uid||'')===u.uid){code=String(v?.code||v?.couponCode||k).trim().toUpperCase();p={...p,...v};return true;}return false;});}catch(_){}}
   own={code,name:String(p.name||p.displayName||p.profileName||u.displayName||'Diploma Engineers Admin'),uid:u.uid,qr:String(p.couponQrUrl||p.couponQrImage||p.qrUrl||'')};
   // Put the coupon card at the top of the signed-in admin homepage, directly below the welcome/ranking hero.
   const home=document.querySelector('#homePage, #adminHome, .home-shell');const hero=home?.querySelector('.home-hero');if(hero&&w.parentElement!==hero.parentElement)hero.insertAdjacentElement('afterend',w);else if(hero&&w.previousElementSibling!==hero)hero.insertAdjacentElement('afterend',w);
   w.style.display='block';$('deAdminOwnCouponCode').textContent=own.code||'अभी कूपन असाइन नहीं हुआ';$('deAdminOwnCouponNote').textContent=own.code?'यह आपका Founder द्वारा दिया गया कूपन है। इसे स्टूडेंट्स के साथ शेयर करें।':'Founder से अपना Coupon Code असाइन करवाएँ।';$('deAdminCouponBenefit').innerHTML='Diploma Engineers पर Courses Batches खरीदने पर स्टूडेंट्स को <b style="color:#15803d">20% छूट</b> मिलेगी। अभी ऐप डाउनलोड करें और कूपन कोड स्टूडेंट्स के साथ शेयर करें!';const wrap=$('deAdminOwnCouponQrWrap');if(wrap)wrap.style.display='none';const enabled=!!own.code;$('deAdminCouponCopy')?.toggleAttribute('disabled',!enabled);$('deAdminCouponShare')?.toggleAttribute('disabled',!enabled);ensureModal();
  }catch(e){console.warn('Admin coupon widget:',e.message||e);}}
 async function copy(){if(!own.code){alert('Founder has not assigned your coupon code yet.');return;}showCard();}
 $('deAdminCouponCopy')?.addEventListener('click',copy);$('deAdminCouponShare')?.addEventListener('click',()=>{showCard();});$('deAdminYourCodeUsers')?.addEventListener('click',loadYourCodeUsers);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('deYourCodeUsersPage'))$('deYourCodeUsersPage').style.display='none';});
 window.addEventListener('load',()=>setTimeout(load,900));document.addEventListener('click',e=>{if(e.target.closest('#loginBtn'))setTimeout(load,900);});window.addEventListener('adminProfileUpdated',load);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});
})();


