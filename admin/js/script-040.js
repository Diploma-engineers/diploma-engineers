

/* Embedded from js/admin-script-037.js */

(function(){
 function setup(){
  const coupon=document.getElementById('courseCouponsEditor');
  const semesters=document.getElementById('courseSemesterChoices');
  [coupon,semesters].forEach(el=>{if(!el||el.dataset.swipeHotfix==='1')return;el.dataset.swipeHotfix='1';});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 setTimeout(setup,500);setTimeout(setup,1400);
})();


