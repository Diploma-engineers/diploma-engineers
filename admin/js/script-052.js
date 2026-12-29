

/* Embedded from js/admin-script-049.js */

(function(){
 'use strict';
 function hideCourseCouponControls(){
  const form=document.getElementById('courseCreateForm');if(!form)return;
  const add=form.querySelector('#courseAddCouponBtn');
  const block=add?.closest('.course-field.course-wide')||add?.parentElement?.parentElement;
  if(block){block.style.setProperty('display','none','important');block.setAttribute('aria-hidden','true');}
  const wrap=form.querySelector('.de-course-select-wrap[data-de-course-dropdown="courseCouponsEditor"]');
  if(wrap){wrap.style.setProperty('display','none','important');wrap.setAttribute('aria-hidden','true');}
  ['deExistingCouponPicker','courseCouponsEditor','deAutoCouponInfo','courseAddCouponBtn','addSavedFounderCouponToCourse'].forEach(id=>{
   const el=document.getElementById(id);if(el&&form.contains(el)){el.style.setProperty('display','none','important');el.setAttribute('aria-hidden','true');}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hideCourseCouponControls,{once:true});else hideCourseCouponControls();
 new MutationObserver(hideCourseCouponControls).observe(document.documentElement,{childList:true,subtree:true});
})();


