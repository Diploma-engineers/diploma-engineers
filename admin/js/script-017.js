

/* Embedded from js/admin-script-017.js */

(function(){
 const FOUNDER='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
 function founder(){try{return window.auth?.currentUser?.uid===FOUNDER || window.auth?.currentUser?.email?.toLowerCase()==='astar22072006@gmail.com';}catch(_){return false;}}
 function setup(){
  const manager=document.getElementById('founderAdminCouponManager');
  const courseBuilder=document.getElementById('courseBuilder');
  if(!manager||!courseBuilder||document.getElementById('deStandaloneCouponManagement'))return;
  const section=document.createElement('section'); section.id='deStandaloneCouponManagement';
  section.style.cssText='margin:0 0 20px;padding:clamp(16px,3vw,26px);border:1px solid #bfdbfe;border-radius:20px;background:#fff;box-shadow:0 10px 30px rgba(37,99,235,.07)';
  section.innerHTML='<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><span style="display:inline-flex;padding:7px 11px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-weight:800;font-size:11px">FOUNDER ONLY</span><h2 style="margin:12px 0 5px;color:#0f172a">Admin Coupon Management</h2><p style="margin:0;color:#64748b;line-height:1.6">Create or update coupon codes here. Active Admins are shown as sliding cards. Only Founder can save codes. Only the Founder and currently active Admins listed in /admins can receive coupons. Any other, deleted, inactive or unassigned coupon is invalid. Valid codes are attached to all courses with a flat ₹30 discount.</p></div><button type="button" id="deOpenCouponManager" class="course-builder-btn secondary"><i class="fa-solid fa-ticket"></i> Manage Coupons</button></div><div id="deCouponManagerMount" style="margin-top:14px"></div>';
  courseBuilder.parentNode.insertBefore(section,courseBuilder);
  document.getElementById('deCouponManagerMount').appendChild(manager);
  manager.style.display='block';
  // Coupon creation is separate from course creation; keep its existing row-add button hidden as an internal helper.
  const addBtn=document.getElementById('courseAddCouponBtn'); if(addBtn){addBtn.style.display='none';addBtn.setAttribute('aria-hidden','true');}
  const oldUsage=document.getElementById('adminPersonalCouponDashboard'); if(oldUsage)oldUsage.remove();
  const header=manager.querySelector('div[style*="font-weight:800"]'); if(header)header.innerHTML='<i class="fa-solid fa-users-gear"></i> Active Admins — Founder Coupon Control';
  const intro=manager.querySelector('p'); if(intro)intro.textContent='Tap an eligible active Admin card to open the sliding form. Create or update the Admin coupon code here. This is separate from Course Creation.';
  const attachBtn=document.getElementById('addSavedFounderCouponToCourse'); if(attachBtn)attachBtn.textContent='Add Saved Coupon to Course';
  document.getElementById('deOpenCouponManager').addEventListener('click',()=>{manager.style.display=manager.style.display==='none'?'block':'block';manager.scrollIntoView({behavior:'smooth',block:'start'});});
  // In Course Creation show only saved-code attachment area; no code-creation inputs there.
  const couponBox=document.getElementById('courseCouponsEditor'); if(couponBox){const parent=couponBox.parentElement; if(parent){const note=document.createElement('p');note.textContent='All active Founder-created Admin coupons are automatically attached to every course. Each coupon gives ₹30 off.';note.style.cssText='font-size:12px;color:#64748b;margin:10px 0';parent.insertBefore(note,couponBox);}}
  // Hide personal self-service QR editor from non-Founder admin pages if present; only Founder creates codes/QRs.
  const ownWidget=document.getElementById('adminPersonalCouponDashboard');if(ownWidget)ownWidget.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(setup,80));else setTimeout(setup,80);
 window.addEventListener('load',()=>setTimeout(setup,300));
})();


