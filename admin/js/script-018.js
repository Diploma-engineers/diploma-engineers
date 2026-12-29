

/* Embedded from js/admin-script-018.js */

(function(){
 const $=id=>document.getElementById(id);
 const FOUNDER='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
 function fb(){return window.firebaseDatabaseApi||window.firebaseDBApi||window.dbApi||window.firebase?.databaseApi||window;}
 function dbref(api,path){if(!window.db)throw Error('Firebase database is not initialized.');return api.ref(window.db,path);}
 function isFounder(){return !!(window.auth?.currentUser&&window.auth.currentUser.uid===FOUNDER) || !!(window.courseAuth?.currentUser&&window.courseAuth.currentUser.uid===FOUNDER);}
 function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 async function load(){
  const sel=$('deExistingCouponSelect'),status=$('deExistingCouponStatus');if(!sel)return;
  sel.innerHTML='<option value="">Loading saved coupon codes…</option>';
  try{
   let api=null;
   // Reuse the Firebase compat/modular helpers exposed by the existing admin page.
   if(typeof window.getDatabaseApi==='function') api=window.getDatabaseApi();
   if(!api && window.__couponFirebase) api=window.__couponFirebase;
   if(!api && window.firebaseDatabaseApi) api=window.firebaseDatabaseApi;
   if(!api && window.firebaseDBApi) api=window.firebaseDBApi;
   if(!api && window.firebase && typeof window.firebase.ref==='function') api=window.firebase;
   if(!api && window.dbApi) api=window.dbApi;
   if(!api || typeof api.ref!=='function' || typeof api.get!=='function') {
    // Firebase v9 modular functions may be exported to the page globals under these names.
    api={ref:window.ref,get:window.get};
   }
   if(typeof api.ref!=='function'||typeof api.get!=='function'||!window.db)throw Error('Firebase Database SDK is not ready. Refresh the page after login.');
   const snap=await api.get(api.ref(window.db,'publicAdminCoupons'));
   const list=[];
   if(snap.exists()){
    const val=snap.val()||{};
    Object.entries(val).forEach(([key,p])=>{
     if(!p||p.active===false)return;
     const code=String(p.code||p.couponCode||key||'').trim().toUpperCase();
     if(!code)return;
     list.push({key,code,name:p.adminName||p.name||'Admin',uid:p.adminUid||p.uid||'',qrUrl:p.qrUrl||p.couponQrUrl||p.couponQrImage||'',discountPercent:Number(p.discountPercent||20),reward:Number(p.adminRewardRupees||20),price:p.coursePrice??p.newPrice??''});
    });
   }
   // Deduplicate by coupon code.
   const unique=[...new Map(list.map(x=>[x.code,x])).values()].sort((a,b)=>a.code.localeCompare(b.code));
   window.__deSavedCourseCoupons=unique;
   if(typeof window.__renderCourseCouponOptions==='function')window.__renderCourseCouponOptions();
   sel.innerHTML='<option value="">Choose a saved coupon code…</option>'+unique.map((x,i)=>`<option value="${i}">${esc(x.code)} — ${esc(x.name)} (₹30 flat discount)</option>`).join('');
   if(status)status.textContent=unique.length?`${unique.length} saved coupon code(s) available. Select one and add it to this course.`:'No saved coupons found. Create a coupon first in Admin Coupon Management.';
  }catch(e){sel.innerHTML='<option value="">Could not load saved coupons</option>';if(status)status.textContent='Could not load saved coupons: '+(e.message||e)+'. Check Firebase read permission for /publicAdminCoupons.';}
 }
 function attach(){
  if(!isFounder()){const st=$('deExistingCouponStatus');if(st)st.textContent='Only Founder can attach coupons to a course.';return;}
  const sel=$('deExistingCouponSelect'),items=window.__deSavedCourseCoupons||[],x=items[Number(sel?.value)];
  if(!x){const st=$('deExistingCouponStatus');if(st)st.textContent='Select a saved coupon code first.';return;}
  const rows=[...document.querySelectorAll('#courseCouponsEditor .course-coupon-row')];
  if(rows.some(r=>(r.querySelector('[data-coupon-code]')?.value||'').trim().toUpperCase()===x.code)){
   $('deExistingCouponStatus').textContent='This coupon is already added to this course.';return;
  }
  // The existing hidden Add Coupon button creates a row using the page's native form logic.
  const helper=$('courseAddCouponBtn');if(!helper){$('deExistingCouponStatus').textContent='Course coupon row helper was not found.';return;}
  helper.click();
  const all=[...document.querySelectorAll('#courseCouponsEditor .course-coupon-row')],row=all[all.length-1];
  if(!row){$('deExistingCouponStatus').textContent='Could not create course coupon row.';return;}
  const code=row.querySelector('[data-coupon-code]');if(code){code.value=x.code;code.dispatchEvent(new Event('input',{bubbles:true}));}
  const qr=row.querySelector('[data-coupon-existing]');if(qr)qr.value=x.qrUrl||'';
  const preview=row.querySelector('[data-coupon-preview]');if(preview&&x.qrUrl){preview.src=x.qrUrl;preview.hidden=false;}
  if(x.uid)row.dataset.adminUid=x.uid;row.dataset.adminName=x.name;
  const small=code?.closest('label')?.querySelector('small');if(small)small.textContent=`Founder-created coupon for ${x.name}. Customer discount: flat ₹30. Admin reward: ₹${x.reward} per eligible purchase. Set this course's final payable price below.`;
  const price=row.querySelector('[data-coupon-price]');if(price&&x.price!=='')price.value=x.price;
  $('deExistingCouponStatus').textContent=`Added ${x.code} (${x.name}) to Course Creation. Set the final payable price for this course, then save the course.`;
  sel.value='';
 }
 function init(){
  $('deAttachExistingCoupon')?.addEventListener('click',attach);
  $('deRefreshExistingCoupons')?.addEventListener('click',load);
  load();
  let tries=0;const t=setInterval(()=>{tries++;if(window.db){load();clearInterval(t);}if(tries>15)clearInterval(t);},800);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,200));else setTimeout(init,200);
})();


