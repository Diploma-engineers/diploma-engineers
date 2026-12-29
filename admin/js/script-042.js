

/* Embedded from js/admin-script-039.js */

(function(){
 'use strict';
 const FOUNDER='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
 const $=id=>document.getElementById(id);
 function api(){return window.firebaseDatabaseApi||window.firebaseDBApi||window.dbApi||window.firebase||{get:window.get,ref:window.ref,remove:window.remove,update:window.update,set:window.set};}
 function founder(){return window.auth?.currentUser?.uid===FOUNDER||window.courseAuth?.currentUser?.uid===FOUNDER;}
 function db(){return window.db||window.database||null;}
 function activeProfile(p){if(!p||typeof p!=='object')return false;const s=String(p.status||p.accountStatus||p.adminStatus||'').toLowerCase();return p.active!==false&&p.enabled!==false&&p.disabled!==true&&p.adminDisabled!==true&&s!=='deactivated'&&s!=='disabled'&&s!=='removed'&&s!=='deleted'&&s!=='inactive';}
 async function get(path){const a=api(),d=db();if(!d||typeof a.ref!=='function'||typeof a.get!=='function')throw Error('Firebase database SDK unavailable');const s=await a.get(a.ref(d,path));return s.exists()?s.val():null;}
 async function del(path){const a=api(),d=db();if(typeof a.remove!=='function')throw Error('Firebase remove() unavailable');return a.remove(a.ref(d,path));}
 async function update(path,value){const a=api(),d=db();if(typeof a.update!=='function')throw Error('Firebase update() unavailable');return a.update(a.ref(d,path),value);}
 function couponOwner(c){return String(c?.adminUid||c?.uid||c?.ownerUid||c?.createdBy||'');}
 function couponCode(c,k=''){return String(c?.code||c?.couponCode||c?.coupon||k||'').trim().toUpperCase();}
 async function cleanupRemovedOwnerCoupons(){
   if(!founder()||!db())return;
   const a=api(); if(typeof a.get!=='function'||typeof a.ref!=='function'||typeof a.remove!=='function')return;
   try{
     const [pub,profiles,team,access,ownCoupons,catalog,courseCoupons,invalidMarkers]=await Promise.all([
       get('publicAdminCoupons'),get('adminProfiles'),get('teamProfiles'),get('adminAccess'),get('adminCoupons'),get('courseCatalog'),get('courseCoupons'),get('invalidCoupons')
     ]);
     const invalidUids=new Set();
     const badCodes=new Set();
     // Persistent deny-list is authoritative when Auth user was deleted but RTDB profile was stale.
     for(const [markerKey,marker] of Object.entries(invalidMarkers||{})){
       const code=String(marker?.code||markerKey||'').trim().toUpperCase();
       if(code)badCodes.add(code);
       if(marker?.ownerUid)invalidUids.add(String(marker.ownerUid));
     }
     // If a UID has no remaining active admin/profile/access record, invalidate its coupon.
     const allUids=new Set([...Object.keys(profiles||{}),...Object.keys(team||{}),...Object.keys(access||{}),...Object.keys(ownCoupons||{})]);
     for(const [code,c] of Object.entries(pub||{})){
       const uid=couponOwner(c); if(!uid||uid===FOUNDER)continue;
       const p=profiles?.[uid]||team?.[uid]||ownCoupons?.[uid]||null;
       const ac=access?.[uid]||Object.values(access||{}).find(v=>String(v?.uid||'')===uid)||null;
       // An explicit deactivation/removal anywhere disables immediately. Missing profile is considered removed
       // only when there is no corresponding admin/team/access record at all.
       const explicitInactive=[p,ac].filter(Boolean).some(v=>!activeProfile(v));
       const missingEverywhere=!allUids.has(uid);
       if(c?.active===false||c?.disabled===true||explicitInactive||missingEverywhere)invalidUids.add(uid);
     }
     // Any coupon owned by a missing/deactivated account is invalid. Active account coupons are allowed.
     // Random course-generated coupons have no owner and are intentionally not included here.
     for(const [key,c] of Object.entries(pub||{})){
       const uid=couponOwner(c),code=couponCode(c,key);
       if(uid&&uid!==FOUNDER){
         if(invalidUids.has(uid)){if(code)badCodes.add(code);}
       }
     }
     const jobs=[];
     // Persist an invalid marker BEFORE deleting public records, so the app can reject stale codes.
     for(const [key,c] of Object.entries(pub||{})){
       const owner=couponOwner(c),code=couponCode(c,key);
       if(code&&(invalidUids.has(owner)||c?.active===false||c?.disabled===true)){
         const markerKey=code.replace(/[.#$\[\]/]/g,'_');
         jobs.push((async()=>{const a=api(),d=db();if(typeof a.set!=='function')throw Error('Firebase set() unavailable');await a.set(a.ref(d,'invalidCoupons/'+markerKey),{code,ownerUid:owner||null,invalid:true,status:'invalid',reason:'owner_removed_or_inactive',invalidatedAt:Date.now(),source:'admin_cleanup'});})().catch(e=>console.warn('Could not persist invalid coupon marker:',code,e?.message||e)));
         jobs.push(del('publicAdminCoupons/'+key));
       }
     }
     for(const uid of invalidUids){jobs.push(del('adminCoupons/'+uid).catch(()=>{}));if(profiles?.[uid]&&(profiles[uid].couponCode||profiles[uid].code)){const code=String(profiles[uid].couponCode||profiles[uid].code).trim().toUpperCase();if(code)badCodes.add(code);}if(profiles?.[uid])jobs.push(update('adminProfiles/'+uid,{couponCode:null,couponQrUrl:null,couponQrImage:null,couponDisabled:true,couponDisabledAt:Date.now()}).catch(()=>{}));}
     await Promise.all(jobs);
     async function strip(node,path,root){
       if(!node||typeof node!=='object')return;
       const tasks=[];
       for(const [k,v] of Object.entries(node)){
         const code=couponCode(v,k),owner=couponOwner(v),isCouponObj=(/coupon/i.test(path)||/coupon/i.test(k)||v&&typeof v==='object'&&(v.code||v.couponCode));
         if(isCouponObj&&(badCodes.has(code)||invalidUids.has(owner))){tasks.push(del(path+'/'+k).catch(e=>console.warn('Coupon ref cleanup blocked:',path+'/'+k,e?.message||e)));continue;}
         if(v&&typeof v==='object')await strip(v,path+'/'+k,root);
       }
       await Promise.all(tasks);
     }
     if(catalog)await strip(catalog,'courseCatalog','courseCatalog');
     if(courseCoupons)await strip(courseCoupons,'courseCoupons','courseCoupons');
     // Filter in-memory picker too, so removed/inactive codes cannot be reattached without a refresh.
     if(Array.isArray(window.__deSavedCourseCoupons))window.__deSavedCourseCoupons=window.__deSavedCourseCoupons.filter(c=>!badCodes.has(couponCode(c))&&!invalidUids.has(couponOwner(c))&&c.active!==false);
     window.__renderCourseCouponOptions?.();
     const select=$('deExistingCouponSelect');if(select){[...select.options].forEach(o=>{const code=String(o.textContent||'').split(' — ')[0].trim().toUpperCase();if(badCodes.has(code))o.remove();});}
   }catch(e){console.warn('Coupon owner validation/cleanup could not complete. Check read/write rules for publicAdminCoupons, adminProfiles, adminAccess, adminCoupons, courseCatalog and courseCoupons.',e?.message||e);}
 }
 // Refresh coupon list only with records owned by an active admin profile.
 async function filterCouponPicker(){
   if(!db())return;
   try{
     const [pub,profiles,team,access,invalidMarkers]=await Promise.all([get('publicAdminCoupons'),get('adminProfiles'),get('teamProfiles'),get('adminAccess'),get('invalidCoupons')]);
     const invalidCodes=new Set(Object.entries(invalidMarkers||{}).map(([k,v])=>String(v?.code||k).trim().toUpperCase()));
     const valid=[];
     for(const [key,c] of Object.entries(pub||{})){
       if(!c||c.active===false||c.disabled===true)continue;
       const code=couponCode(c,key); if(invalidCodes.has(code))continue;
       const uid=couponOwner(c); if(!uid)continue;
       if(uid===FOUNDER){valid.push({...c,code:couponCode(c,key),adminUid:uid});continue;}
       const p=profiles?.[uid]||team?.[uid]||Object.values(profiles||{}).find(v=>String(v?.uid||v?.userId||'')===uid)||Object.values(team||{}).find(v=>String(v?.uid||v?.userId||'')===uid);
       const ac=access?.[uid]||Object.values(access||{}).find(v=>String(v?.uid||'')===uid);
       if(!p||!activeProfile(p)||ac&&!activeProfile(ac))continue;
       valid.push({...c,code:couponCode(c,key),adminUid:uid});
     }
     window.__deValidCouponCodes=new Set(valid.map(c=>couponCode(c)).filter(Boolean));
     // Preserve course-generated random coupons; only validate/remove admin-owned coupon records.
     if(Array.isArray(window.__deSavedCourseCoupons))window.__deSavedCourseCoupons=window.__deSavedCourseCoupons.filter(c=>{
       const code=couponCode(c),owner=couponOwner(c),isRandom=!!c.random||(!owner&&/^DE[A-Z0-9]{6}$/.test(code));
       return isRandom||window.__deValidCouponCodes.has(code);
     });
     window.__renderCourseCouponOptions?.();
   }catch(e){console.warn('Could not validate coupon owners:',e?.message||e);}
 }
 window.deValidateAndCleanupRemovedAdminCoupons=cleanupRemovedOwnerCoupons;
 window.deFilterCouponsByActiveOwner=filterCouponPicker;
 function start(){if(founder())cleanupRemovedOwnerCoupons();filterCouponPicker();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,900));else setTimeout(start,900);
 window.addEventListener('load',()=>setTimeout(start,1400));
 $('refreshFounderAdminCoupons')?.addEventListener('click',()=>setTimeout(start,500));
})();


