

/* Embedded from js/admin-script-019.js */

(function(){
 function setup(){
  const box=document.getElementById('courseCouponsEditor');if(!box||box.dataset.horizontalCouponsReady==='1')return;
  box.dataset.horizontalCouponsReady='1';
  const host=box.parentElement;
  if(host){
   const oldButton=document.getElementById('courseAddCouponBtn');
   const oldHeader=oldButton?.parentElement;if(oldHeader)oldHeader.remove();
   if(oldButton){oldButton.style.display='none';oldButton.setAttribute('aria-hidden','true');}
   const oldPicker=document.getElementById('deExistingCouponPicker');if(oldPicker)oldPicker.style.display='none';
   host.style.border='0';host.style.borderRadius='0';host.style.padding='0';host.style.background='transparent';host.style.boxShadow='none';host.style.margin='0';
   const heading=document.createElement('div');heading.id='deCourseCouponSelectionHeading';heading.style.cssText='margin:8px 0 2px';
   heading.innerHTML='<b style="display:block;color:#1d4ed8;font-size:14px"><i class="fa-solid fa-ticket"></i> Select Coupons for This Course</b><small style="display:block;color:#64748b;font-size:11px;margin-top:4px">Swipe horizontally and tick every saved coupon to attach it. Use the last card to generate a random course coupon.</small>';
   host.insertBefore(heading,box);
  }
  const style=document.createElement('style');style.textContent='#deExistingCouponPicker{display:none!important}#courseCouponsEditor .course-coupon-option input[type=number]:disabled{opacity:.55;background:#f8fafc}#courseCouponsEditor .course-coupon-option{transition:border-color .18s,background .18s}#courseCouponsEditor .course-coupon-option label{line-height:1.35}';document.head.appendChild(style);
  // The old select remains hidden so its Firebase loader can still populate the shared saved-coupon cache.
  const oldSelect=document.getElementById('deExistingCouponSelect');if(oldSelect){const p=oldSelect.closest('#deExistingCouponPicker');if(p)p.style.display='none';}
  setTimeout(()=>{if(typeof window.__renderCourseCouponOptions==='function')window.__renderCourseCouponOptions();},500);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(setup,100));else setTimeout(setup,100);
 window.addEventListener('load',()=>setTimeout(setup,250));
})();


