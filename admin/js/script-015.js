

/* Embedded from js/admin-script-015.js */

(()=>{
 const FOUNDER_UID='KirLkZUGXoZf0cXHkuCZ4Mfnxam2'; const $=id=>document.getElementById(id); const box=$('founderAdminCouponManager'); if(!box)return; let adminsLoadPromise=null; let adminsLoadedAt=0;
 const getFb=()=>window.__adminFirebaseMain; const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const isFounder=()=>window.auth?.currentUser?.uid===FOUNDER_UID;
 function status(t,err=false){const el=$('founderAdminCouponStatus');if(el){el.textContent=t;el.style.color=err?'#b91c1c':'#475569';}}
 function active(p){const state=String(p.accountStatus||p.status||'active').toLowerCase();return p.active!==false&&p.enabled!==false&&p.disabled!==true&&p.deactivated!==true&&!['disabled','deactivated','removed','inactive','suspended','deleted'].includes(state);}
 function nameOf(p,uid){return String(p.name||p.displayName||p.profileName||p.email||uid);}
 function createdAt(p){return Number(p.profileCreatedAt||p.createdAt||p.joinedAt||p.accountCreatedAt||0);}
 function codeOf(p,uid){return String(p.couponCode||('DE'+nameOf(p,uid).replace(/[^a-z0-9]/gi,'').toUpperCase().slice(0,7)+(uid||'').replace(/[^a-z0-9]/gi,'').slice(-4))).toUpperCase();}
 function current(){return (window.__founderCouponAdminRows||[]).find(x=>x.uid===$('founderCouponTargetUid')?.value);}
 async function loadAdmins(force=false){
   if(!isFounder()){box.style.display='none';return;}
   if(adminsLoadPromise)return adminsLoadPromise;
   if(!force&&adminsLoadedAt&&Date.now()-adminsLoadedAt<15000)return;
   box.style.display='block';
   const cards=$('founderAdminCouponCards');
   adminsLoadPromise=(async()=>{
    try{
     const fb=getFb();if(!fb?.get||!fb?.ref||!window.db)throw Error('Firebase is still initializing. Please refresh after login.');
     // Read only profile/coupon records from the connected diplomaengineers-869df database.
     // Never merge student-project records or ranking builders into Founder Coupon Control.
     const paths=['adminProfiles','teamProfiles','publicTeamProfiles','adminActivity','adminAccess','adminCoupons','publicAdminCoupons','certificateProfiles','users','admins'];
     const results=await Promise.all(paths.map(path=>fb.get(fb.ref(window.db,path)).then(s=>({path,data:s.val()||{}})).catch(error=>({path,error,data:{}}))));
     const profileReadFailure=results.find(x=>x.path==='adminProfiles'&&x.error);
     if(profileReadFailure){const e=profileReadFailure.error;throw new Error('Cannot read /adminProfiles ('+(e.code||'permission denied')+'): '+(e.message||'Check that this panel uses the diplomaengineers-869df Realtime Database and publish the Founder read rule.'));}
     // Founder dashboard also evaluates the inactivity window for every saved
     // Admin profile, so dormant accounts are marked inactive when Founder opens
     // Coupon Management even if the Admin has not logged in again.
     const activityRoots=["news","blogs","books","testSeries","importantQuestions","uploadedNotes","notes"];
     const activityResults=await Promise.all(activityRoots.map(path=>fb.get(fb.ref(window.db,path)).then(s=>({path,data:s.val()||{}})).catch(error=>({path,error,data:{}}))));
     const merged=new Map();
     const adminFlags=results.find(x=>x.path==='admins')?.data||{};
     const accessMap=results.find(x=>x.path==='adminAccess')?.data||{};
     const add=(uid,raw,path)=>{if(!uid||!raw||typeof raw!=='object')return;const p=Array.isArray(raw)?{}:raw;const id=String(p.uid||p.userId||p.adminUid||uid);const old=merged.get(id)||{uid:id,p:{},sources:[]};old.p={...p,...old.p,uid:id};old.sources.push(path);merged.set(id,old);};
     results.forEach(({path,data,error})=>{if(error){console.warn('Cannot read diplomaengineers-869df/'+path,error.message);return;}Object.entries(data||{}).forEach(([uid,raw])=>{if(path==='publicAdminCoupons'&&raw&&(raw.adminUid||raw.uid)){const id=String(raw.adminUid||raw.uid);add(id,{...raw,couponCode:raw.couponCode||raw.code,couponQrUrl:raw.couponQrUrl||raw.qrUrl},path);}else add(uid,raw,path);});});
     const priorFounder=merged.get(FOUNDER_UID)?.p||{};
     merged.set(FOUNDER_UID,{uid:FOUNDER_UID,p:{name:'Anubhav Gangwar',displayName:'Anubhav Gangwar',designation:'FOUNDER',email:'astar22072006@gmail.com',...priorFounder,uid:FOUNDER_UID},sources:[...(merged.get(FOUNDER_UID)?.sources||[]),'Founder']});
     const todayKey=window.activityTodayKey();
     for(const x of merged.values()){
       if(x.uid===FOUNDER_UID || !(x.sources||[]).includes('adminProfiles'))continue;
       const p=x.p||{};
       if(p.manualDeactivated===true || p.deactivationSource==='founder' || p.accountStatus==='deactivated' || p.adminDisabled===true)continue;
       let latestUpload=0;
       for(const item of activityResults){
         if(item.error)continue;
         Object.values(item.data||{}).forEach(v=>{
           if(!v || typeof v!=='object' || !window.activityOwner(v,x.uid,p.email||''))return;
           const ts=Number(v.timestamp||v.createdAt||v.updatedAt||v.uploadedAt||0);
           if(ts>latestUpload)latestUpload=ts;
         });
       }
       const baseline=latestUpload || createdAt(p) || Date.now();
       const lastKey=window.activityDateKey(baseline);
       const completedInactive=Math.max(0,window.activityDayDiff(lastKey,todayKey)-1);
       if(completedInactive>=14){
         const now=Date.now();
         const patch={active:false,accountStatus:'deactivated',adminDisabled:true,manualDeactivated:false,deactivationSource:'auto_inactivity',deactivatedAt:now,deactivationReason:'14 consecutive completed days without any content upload.',inactivityStartDate:window.activityKeyAddDays(lastKey,1),inactivityEndDate:window.activityKeyAddDays(todayKey,-1),updatedAt:now};
         try{await fb.update(fb.ref(window.db,'adminProfiles/'+x.uid),patch);x.p={...p,...patch};}
         catch(err){console.warn('Could not auto-deactivate inactive Admin '+x.uid,err?.message||err);}
       }
     }
     // Every saved Admin profile is eligible for Founder coupon assignment.
     // Do not require a duplicate /admins registry entry: manually-created
     // Firebase Auth accounts must appear as soon as their adminProfiles record exists.
     // Founder-deactivated and auto-deactivated profiles remain hidden.
     const rows=[...merged.values()].filter(x=>{
       if(String(x.uid).startsWith('custom_')||String(x.uid).startsWith('public_'))return false;
       const isFounder=x.uid===FOUNDER_UID;
       const hasAdminProfile=(x.sources||[]).includes('adminProfiles');
       const access=accessMap[x.uid]||{};
       const accessState=String(access.status||'active').toLowerCase();
       const profileActive=active(x.p) && x.p.manualDeactivated!==true && x.p.deactivationSource!=='founder';
       return isFounder || (hasAdminProfile && profileActive && accessState!=='deactivated' && accessState!=='disabled' && access.enabled!==false && access.disabled!==true && access.deactivated!==true);
     }).sort((a,b)=>a.uid===FOUNDER_UID?-1:b.uid===FOUNDER_UID?1:nameOf(a.p,a.uid).localeCompare(nameOf(b.p,b.uid))).map(x=>({...x,code:codeOf(x.p,x.uid)}));
     window.__founderCouponAdminRows=rows;
     const sel=$('founderAdminCouponSelect');if(sel)sel.innerHTML=rows.map(x=>`<option value="${esc(x.uid)}">${esc(nameOf(x.p,x.uid))}${x.uid===FOUNDER_UID?' — FOUNDER':''} — ${esc(x.uid)}</option>`).join('');
     if(cards)cards.innerHTML=rows.length?rows.map(x=>{const p=x.p||{},photo=p.photoURL||p.photoUrl||p.photo||p.profilePhoto||p.image||'',initial=nameOf(p,x.uid).trim().charAt(0).toUpperCase()||'?',code=p.couponCode||'',src=[...new Set(x.sources||[])].join(', ');return `<button type="button" data-founder-admin-card="${esc(x.uid)}" style="flex:0 0 clamp(220px,78vw,255px);min-width:0;max-width:100%;text-align:left;scroll-snap-align:start;border:1px solid ${x.uid===FOUNDER_UID?'#fbbf24':'#dbeafe'};border-radius:15px;padding:14px;background:#fff;cursor:pointer;box-shadow:0 4px 16px #0f172a0a;touch-action:manipulation"><span style="display:flex;align-items:center;gap:10px"><span style="width:42px;height:42px;flex:0 0 42px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#dbeafe;color:#1d4ed8;font-weight:800">${photo?`<img src="${esc(photo)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none'">`:esc(initial)}</span><span style="min-width:0;overflow-wrap:anywhere"><b style="display:block;color:#0f172a">${esc(nameOf(p,x.uid))}${x.uid===FOUNDER_UID?' 👑':''}</b><small style="display:block;color:#64748b;overflow-wrap:anywhere">UID: ${esc(x.uid)}</small><small style="display:block;color:#64748b;overflow-wrap:anywhere">${esc(p.email||p.designation||p.role||'Firebase profile')}</small></span></span><strong style="display:block;margin-top:12px;color:#1d4ed8;overflow-wrap:anywhere">${code?'✓ '+esc(code):'+ Assign Coupon Code'}</strong><small style="display:block;margin-top:5px;color:#64748b;overflow-wrap:anywhere">${esc(src||'Firebase profile')}${p.couponQrUrl||p.couponQrImage?' · QR uploaded':' · QR not uploaded'}</small></button>`;}).join(''):'<div style="padding:15px;color:#64748b">No active Admin profiles found in diplomaengineers-869df.</div>';
     adminsLoadedAt=Date.now();status(`${rows.length} active Admin/Founder profiles found. Founder can assign coupon codes to every active saved Admin profile.`);
     try{const cleaned=await syncAdminCouponToApprovedCourses();status(`Eligibility checked: active Founder/Admin coupons synced to ${cleaned} course(s). All other coupon codes were invalidated.`);}catch(syncErr){console.warn('Coupon eligibility cleanup could not complete:',syncErr);status('Active Admin list loaded, but coupon cleanup could not finish: '+(syncErr.message||syncErr),true);} 
    }catch(e){if(cards)cards.innerHTML='<div style="color:#b91c1c;padding:12px">Could not load profiles. Check diplomaengineers-869df Firebase read rules.</div>';status('Could not read diplomaengineers-869df records: '+(e.message||e),true);}
   })();
   try{await adminsLoadPromise;}finally{adminsLoadPromise=null;}
 }

 async function openForm(uid){if(!isFounder())return status('Only Founder can assign coupon codes.',true);const x=(window.__founderCouponAdminRows||[]).find(v=>v.uid===uid);if(!x)return; $('founderCouponTargetUid').value=uid;$('founderAdminCouponSelect').value=uid;$('founderCouponAdminName').value=nameOf(x.p,uid);$('founderCouponSlideHeading').textContent='Assign Coupon · '+nameOf(x.p,uid);$('founderCouponCodeInput').value=x.p.couponCode||'';$('founderCouponDiscountAmount').value=Number(x.p.discountAmount||30);$('founderCouponApplyCategory').value=x.p.applyCategory||'all';const sel=$('founderCouponSelectedCourse');sel.innerHTML='<option value="">Loading courses…</option>';try{const fb=getFb(),snap=await fb.get(fb.ref(window.db,'courseCatalog')),courses=snap.val()||{};sel.innerHTML='<option value="">Select a course</option>'+Object.entries(courses).filter(([id,c])=>c&&c.status!=='draft'&&c.deleted!==true).map(([id,c])=>`<option value="${esc(id)}">${esc(c.title||c.courseName||id)}</option>`).join('');sel.value=x.p.selectedCourseId||'';}catch(e){sel.innerHTML='<option value="">Could not load courses</option>';status('Could not load course list: '+(e.message||e),true);} $('founderCouponSelectedCourseWrap').style.display=$('founderCouponApplyCategory').value==='selected'?'block':'none';$('founderCouponSlide').style.display='block';$('founderCouponSlide').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});} 
 $('founderCouponApplyCategory')?.addEventListener('change',e=>{$('founderCouponSelectedCourseWrap').style.display=e.target.value==='selected'?'block':'none';});
 async function getValidFounderCouponMap(){
    const fb=getFb();if(!fb?.get||!fb?.ref||!window.db)throw Error('Firebase coupon validation SDK is unavailable.');
    const [couponSnap,accessSnap,adminsSnap,profilesSnap]=await Promise.all([
      fb.get(fb.ref(window.db,'publicAdminCoupons')),
      fb.get(fb.ref(window.db,'adminAccess')).catch(()=>null),
      fb.get(fb.ref(window.db,'admins')),
      fb.get(fb.ref(window.db,'adminProfiles')).catch(()=>null)
    ]);
    const access=accessSnap?.val()||{},adminFlags=adminsSnap?.val()||{},profiles=profilesSnap?.val()||{},valid=new Map();
    Object.entries(couponSnap.val()||{}).forEach(([key,c])=>{
      if(!c||c.active!==true||c.disabled===true)return;
      const code=String(c.code||c.couponCode||key).trim().toUpperCase();
      const owner=String(c.adminUid||c.uid||'');
      if(!code||!owner||owner.startsWith('custom_'))return;
      const isFounder=owner===FOUNDER_UID;
      const profile=profiles[owner]||{};
      const listed=!!profiles[owner] && active(profile) && profile.manualDeactivated!==true && profile.deactivationSource!=='founder';
      const accessRecord=access[owner]||{};
      const accessState=String(accessRecord.status||'active').toLowerCase();
      // A code is valid only while its owner is the Founder or an active Admin profile,
      // their access is not disabled, and the code matches their current Admin profile.
      if(!isFounder&&!listed)return;
      if(accessState==='deactivated'||accessState==='disabled'||accessRecord.enabled===false||accessRecord.disabled===true||accessRecord.deactivated===true)return;
      if(profile.active===false||profile.enabled===false||profile.disabled===true||profile.deactivated===true)return;
      const profileCode=String(profile.couponCode||'').trim().toUpperCase();
      if(!profileCode||profileCode!==code)return;
      valid.set(code,{...c,code,adminUid:owner});
    });
    return valid;
 }
 function makeCourseCoupon(code,c,course,courseId){
    const owner=String(c.adminUid||c.uid||''),amount=Math.max(1,Number(c.discountAmount)||30);
    const discountedPrice=Math.max(0,(Number(course?.price)||0)-amount);
    return {code,couponCode:code,adminUid:owner,uid:owner,adminName:c.adminName||c.name||'Admin',qrUrl:c.qrUrl||c.couponQrUrl||'',couponQrImage:c.qrUrl||c.couponQrUrl||'',price:discountedPrice,couponPrice:discountedPrice,newPrice:discountedPrice,discountPercent:0,discountType:'flat',discountAmount:amount,applyCategory:c.applyCategory||'all',selectedCourseId:c.selectedCourseId||'',adminRewardRupees:Number(c.adminRewardRupees||20),random:false,active:true,updatedAt:Date.now()};
 }
 async function syncAdminCouponToApprovedCourses(){
    const fb=getFb();if(!fb?.get||!fb?.ref||!fb?.update||!window.db)throw Error('Firebase coupon/course sync SDK is unavailable.');
    const [courseSnap,valid,publicSnap]=await Promise.all([fb.get(fb.ref(window.db,'courseCatalog')),getValidFounderCouponMap(),fb.get(fb.ref(window.db,'publicAdminCoupons'))]);
    const courses=courseSnap.val()||{},updates={},invalidUpdates={};let count=0;
    // Purge every public code that is not owned by the Founder or a currently active Admin profile.
    Object.entries(publicSnap.val()||{}).forEach(([key,c])=>{
      const code=String(c?.code||c?.couponCode||key).trim().toUpperCase();
      if(!code||valid.has(code))return;
      const marker=code.replace(/[^A-Z0-9_-]/g,'_');
      invalidUpdates[`invalidCoupons/${marker}`]={code,ownerUid:c?.adminUid||c?.uid||null,invalid:true,status:'invalid',reason:'coupon_owner_not_active_admin_or_not_currently_assigned',invalidatedAt:Date.now(),source:'admin_panel_sync'};
      updates[`publicAdminCoupons/${key}`]=null;
    });
    for(const [courseId,course] of Object.entries(courses)){
      if(!course)continue;count++;
      const list=[];
      for(const [code,c] of valid){if((c.applyCategory||'all')==='selected'&&String(c.selectedCourseId||'')!==String(courseId))continue;const item=makeCourseCoupon(code,c,course,courseId);list.push(item);updates[`courseCoupons/${courseId}/coupons/${code}`]=item;}
      // Remove every old/manual/unknown coupon so only Founder-approved active Admin codes remain.
      const old=Array.isArray(course.coupons)?course.coupons:[];
      old.forEach(x=>{const code=String(x?.code||x?.couponCode||'').trim().toUpperCase();if(code&&(!valid.has(code)||((valid.get(code)?.applyCategory||'all')==='selected'&&String(valid.get(code)?.selectedCourseId||'')!==String(courseId)))){const marker=code.replace(/[^A-Z0-9_-]/g,'_');invalidUpdates[`invalidCoupons/${marker}`]={code,ownerUid:x?.adminUid||x?.uid||null,invalid:true,status:'invalid',reason:'not_in_active_founder_admin_coupon_list',invalidatedAt:Date.now(),source:'admin_panel_sync'};updates[`courseCoupons/${courseId}/coupons/${code}`]=null;}});
      updates[`courseCatalog/${courseId}/coupons`]=list;
      updates[`courseCatalog/${courseId}/couponCodes`]=list.map(x=>x.code);
      const courseCouponSnap=await fb.get(fb.ref(window.db,`courseCoupons/${courseId}/coupons`)).catch(()=>null);
      Object.entries(courseCouponSnap?.val()||{}).forEach(([key,x])=>{const code=String(x?.code||x?.couponCode||key).trim().toUpperCase();if(!valid.has(code)||((valid.get(code)?.applyCategory||'all')==='selected'&&String(valid.get(code)?.selectedCourseId||'')!==String(courseId))){const marker=code.replace(/[^A-Z0-9_-]/g,'_');if(code)invalidUpdates[`invalidCoupons/${marker}`]={code,ownerUid:x?.adminUid||x?.uid||null,invalid:true,status:'invalid',reason:'not_in_active_founder_admin_coupon_list',invalidatedAt:Date.now(),source:'admin_panel_sync'};updates[`courseCoupons/${courseId}/coupons/${key}`]=null;}});
    }
    Object.assign(updates,invalidUpdates);
    if(Object.keys(updates).length)await fb.update(fb.ref(window.db),updates);
    return count;
 }
 async function syncAllCouponsToCourse(courseId){
    const fb=getFb();if(!fb?.get||!fb?.ref||!fb?.update||!window.db)return;
    const [courseSnap,valid]=await Promise.all([fb.get(fb.ref(window.db,'courseCatalog/'+courseId)),getValidFounderCouponMap()]);
    if(!courseSnap.exists())return;const course=courseSnap.val()||{},list=[],updates={};
    for(const [code,c] of valid){if((c.applyCategory||'all')==='selected'&&String(c.selectedCourseId||'')!==String(courseId))continue;const item=makeCourseCoupon(code,c,course,courseId);list.push(item);updates[`courseCoupons/${courseId}/coupons/${code}`]=item;}
    const old=await fb.get(fb.ref(window.db,`courseCoupons/${courseId}/coupons`)).catch(()=>null);
    Object.entries(old?.val()||{}).forEach(([key,x])=>{const code=String(x?.code||x?.couponCode||key).trim().toUpperCase();if(!valid.has(code)||((valid.get(code)?.applyCategory||'all')==='selected'&&String(valid.get(code)?.selectedCourseId||'')!==String(courseId)))updates[`courseCoupons/${courseId}/coupons/${key}`]=null;});
    updates[`courseCatalog/${courseId}/coupons`]=list;updates[`courseCatalog/${courseId}/couponCodes`]=list.map(x=>x.code);
    await fb.update(fb.ref(window.db),updates);
 }
  window.deSyncAdminCouponsToApprovedCourses=syncAllCouponsToCourse;
 async function saveCoupon(){if(!isFounder())return status('Only Founder can create or edit coupon codes.',true);const x=current();if(!x)return status('Select an active Admin card first.',true);if(String(x.uid).startsWith('custom_'))return status('Coupons can be assigned only to the Founder or an active Admin listed in /admins. Custom identities are not eligible.',true);const code=$('founderCouponCodeInput').value.trim().toUpperCase().replace(/\s+/g,'');if(!/^[A-Z0-9_-]{3,32}$/.test(code))return status('Enter a coupon code using 3–32 letters, numbers, _ or -.',true);const discountAmount=Math.floor(Number($('founderCouponDiscountAmount').value));if(!Number.isFinite(discountAmount)||discountAmount<1)return status('Enter a valid discount amount greater than ₹0.',true);const applyCategory=$('founderCouponApplyCategory').value||'all',selectedCourseId=$('founderCouponSelectedCourse').value||'';if(applyCategory==='selected'&&!selectedCourseId)return status('Please select the course for this coupon.',true);const btn=$('saveFounderAdminCoupon');btn.disabled=true;
   try{const fb=getFb();if(!fb?.get||!fb?.ref||!fb?.update||!window.db)throw Error('Firebase is not initialized yet. Wait a moment and retry.');const isCustom=String(x.uid).startsWith('custom_');const profilePath=isCustom?('adminCoupons/'+x.uid):('adminProfiles/'+x.uid);const snap=await fb.get(fb.ref(window.db,profilePath));const qr=String((snap.val()||{}).couponQrUrl||(snap.val()||{}).couponQrImage||x.p.couponQrUrl||x.p.couponQrImage||'');
     const existing={...(x.p||{}),...(snap.val()||{})};const patch={...existing,uid:x.uid,name:nameOf(x.p,x.uid),couponCode:code,couponCodeCreatedBy:FOUNDER_UID,couponCreatedAt:existing.couponCreatedAt||Date.now(),couponCodeUpdatedAt:Date.now(),couponQrUrl:qr,couponQrImage:qr,couponQrUpdatedAt:qr?Date.now():(existing.couponQrUpdatedAt||0),isCustomCouponIdentity:isCustom,discountPercent:0,discountType:"flat",discountAmount,applyCategory,selectedCourseId:applyCategory==='selected'?selectedCourseId:'',adminRewardRupees:20,active:true};await fb.set(fb.ref(window.db,profilePath),patch);if(fb.set){await fb.set(fb.ref(window.db,'publicAdminCoupons/'+code),{code,adminUid:x.uid,adminName:nameOf(x.p,x.uid),qrUrl:qr,active:true,discountPercent:0,discountType:'flat',discountAmount,applyCategory,selectedCourseId:applyCategory==='selected'?selectedCourseId:'',adminRewardRupees:20,updatedAt:Date.now(),isCustomCouponIdentity:isCustom});}const synced=await syncAdminCouponToApprovedCourses();status(`Saved ${code} for ${nameOf(x.p,x.uid)}. Automatically attached active admin coupons to ${synced} course(s).`);await loadAdmins();$('founderCouponTargetUid').value=x.uid;openForm(x.uid);
   }catch(e){status('Save failed: '+(e.message||e)+'. Check Founder write rules on adminProfiles and Cloudinary upload preset.',true);}finally{btn.disabled=false;}}
 function addToCourse(){if(!isFounder())return status('Only Founder can attach Admin coupons to a course.',true);const x=current();if(!x)return status('Select an Admin card first.',true);const code=String(x.p.couponCode||'').trim().toUpperCase();if(!code)return status('Save a coupon code for this Admin first.',true);const box=$('courseCouponsEditor');if(!box)return status('Course coupon slider is not available.',true);let card=[...box.querySelectorAll('[data-coupon-option]')].find(el=>String(el.getAttribute('data-coupon-option')||'').toUpperCase()===code);if(!card){const saved=Array.isArray(window.__deSavedCourseCoupons)?window.__deSavedCourseCoupons:[];if(!saved.some(c=>String(c.code||c.couponCode||'').toUpperCase()===code)){saved.push({code,name:nameOf(x.p,x.uid),adminName:nameOf(x.p,x.uid),uid:x.uid,adminUid:x.uid,qrUrl:x.p.couponQrUrl||x.p.couponQrImage||'',discountPercent:Number(x.p.discountPercent||20),reward:Number(x.p.adminRewardRupees||20),price:''});window.__deSavedCourseCoupons=saved;}window.__renderCourseCouponOptions?.();card=[...box.querySelectorAll('[data-coupon-option]')].find(el=>String(el.getAttribute('data-coupon-option')||'').toUpperCase()===code);}if(!card)return status('Coupon saved, but it could not be displayed. Refresh the coupon list and try again.',true);const check=card.querySelector('[data-coupon-select]');if(check&&!check.checked){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));}box.scrollTo({left:Math.max(0,card.offsetLeft-(box.clientWidth-card.offsetWidth)/2),behavior:'auto'});status('Selected '+code+' ('+nameOf(x.p,x.uid)+') in the horizontal course coupon slider. Set its course price, then save the course.');}
 $('createCustomCouponIdentity')?.addEventListener('click',()=>status('Only the Founder and active Admins listed in /admins can receive valid coupons.',true));
 $('saveCustomCouponIdentity')?.addEventListener('click',()=>{if(!isFounder())return status('Only Founder can create coupon identities.',true);const name=$('customCouponIdentityName')?.value.trim();if(!name)return status('Enter a name first.',true);const uid='custom_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);const p={name,uid,couponCode:'',active:true,isCustomCouponIdentity:true,createdAt:Date.now()};const rows=window.__founderCouponAdminRows||[];rows.push({uid,p,sources:['manual/custom identity'],days:null,code:''});window.__founderCouponAdminRows=rows;const cards=$('founderAdminCouponCards');if(cards){const card=document.createElement('button');card.type='button';card.setAttribute('data-founder-admin-card',uid);card.style.cssText='flex:0 0 255px;min-width:255px;text-align:left;scroll-snap-align:start;border:1px solid #dbeafe;border-radius:15px;padding:14px;background:#fff;cursor:pointer';card.innerHTML='<b>'+esc(name)+'</b><small style="display:block;color:#64748b;margin-top:5px">Custom coupon identity · not a login</small><strong style="display:block;color:#1d4ed8;margin-top:10px">＋ Assign Coupon Code</strong>';cards.appendChild(card);} $('founderCouponTargetUid').value=uid;$('founderCouponAdminSelect').value=uid;$('founderCouponAdminName').value=name;$('founderCouponSlideHeading').textContent='Assign Coupon · '+name;$('founderCouponCodeInput').value='';$('founderCouponSlide').style.display='block';$('customCouponIdentityForm').style.display='none';$('founderCouponSlide').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});status('Custom coupon identity created in this session. Save Coupon to Firebase to persist it.');});
 async function deleteFounderCoupon(){
   if(!isFounder())return status('Only Founder can delete coupon codes.',true);
   const x=current();if(!x)return status('Select an Admin card first.',true);
   const code=String($('founderCouponCodeInput')?.value||x.p.couponCode||x.p.code||'').trim().toUpperCase();
   if(!code)return status('No saved coupon code is assigned to this entry.',true);
   if(!confirm(`Delete coupon ${code} for ${nameOf(x.p,x.uid)}? It will be invalidated and removed from saved course coupon references.`))return;
   const btn=$('deleteFounderAdminCoupon');if(btn)btn.disabled=true;
   try{
     const fb=getFb();if(!fb?.ref||!fb?.get||!fb?.set||!window.db)throw Error('Firebase SDK/database is not initialized. Please reload the Admin Panel and retry.');
     const uid=String(x.uid||'');const isCustom=uid.startsWith('custom_');
     const marker=code.replace(/[^A-Z0-9_-]/g,'_');
     await fb.set(fb.ref(window.db,'invalidCoupons/'+marker),{code,ownerUid:uid||null,invalid:true,status:'invalid',reason:'founder_deleted_coupon',invalidatedAt:Date.now(),source:'admin_panel'});
     const jobs=[fb.set(fb.ref(window.db,'publicAdminCoupons/'+code),null),fb.set(fb.ref(window.db,'publicAdminCoupons/'+marker),null),fb.set(fb.ref(window.db,'adminCoupons/'+uid),null)];
     if(!isCustom)jobs.push(fb.update(fb.ref(window.db,'adminProfiles/'+uid),{couponCode:null,couponQrUrl:null,couponQrImage:null,couponDisabled:true,couponDisabledAt:Date.now()}));
     await Promise.all(jobs);
     for(const root of ['courseCatalog','courseCoupons']){
       try{const snap=await fb.get(fb.ref(window.db,root));if(!snap.exists())continue;const updates={};
         function walk(v,path){if(!v||typeof v!=='object')return;for(const [k,val] of Object.entries(v)){const valCode=String(val?.code||val?.couponCode||val?.coupon|| (typeof val==='string'?val:'')||'').trim().toUpperCase();const owner=String(val?.adminUid||val?.ownerUid||val?.uid||val?.createdBy||'');const couponish=/coupon/i.test(path+'/'+k)||!!(val&&typeof val==='object'&&(val.code||val.couponCode||val.coupon));if((couponish&&(valCode===code||owner===uid))||(typeof val==='string'&&val.trim().toUpperCase()===code)){updates[path+'/'+k]=null;}else if(val&&typeof val==='object')walk(val,path+'/'+k);}}
         walk(snap.val(),root);if(Object.keys(updates).length)await fb.update(fb.ref(window.db),updates);
       }catch(err){console.warn('Could not clean course coupon references under '+root,err);}
     }
     if(Array.isArray(window.__deSavedCourseCoupons))window.__deSavedCourseCoupons=window.__deSavedCourseCoupons.filter(c=>String(c.code||c.couponCode||'').trim().toUpperCase()!==code);
     window.__renderCourseCouponOptions?.();$('founderCouponCodeInput').value='';status(`Coupon ${code} deleted and marked invalid. Refreshing list…`);await loadAdmins(true);
   }catch(e){status('Coupon delete failed: '+(e.code?e.code+' — ':'')+(e.message||e)+'. If the error says PERMISSION_DENIED, check Founder write access for the exact path shown in the error.',true);}
   finally{if(btn)btn.disabled=false;}
 }
 $('deleteFounderAdminCoupon')?.addEventListener('click',deleteFounderCoupon);
 $('refreshFounderAdminCoupons')?.addEventListener('click',()=>loadAdmins(true));$('founderCouponSlideClose')?.addEventListener('click',()=>{$('founderCouponSlide').style.display='none';});$('saveFounderAdminCoupon')?.addEventListener('click',saveCoupon);$('addSavedFounderCouponToCourse')?.addEventListener('click',addToCourse);
 document.addEventListener('click',e=>{const card=e.target.closest('[data-founder-admin-card]');if(card)openForm(card.getAttribute('data-founder-admin-card'));if(e.target.closest('[data-course-tab="create"]'))setTimeout(loadAdmins,120);});
 if(isFounder())setTimeout(()=>loadAdmins(true),250);else box.style.display='none';window.addEventListener('load',()=>{if(isFounder())loadAdmins(false);});window.addEventListener('adminProfileUpdated',()=>{if(isFounder())loadAdmins(true);});
})();


