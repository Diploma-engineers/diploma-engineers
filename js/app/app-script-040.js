/* Embedded: js/app/app-script-040.js */
(function(){
 'use strict';
 if(window.__deHeaderBackMenuStateFinalFixV2)return;
 window.__deHeaderBackMenuStateFinalFixV2=true;
 function visible(el){
   if(!el)return false;
   var cs=window.getComputedStyle(el);
   return cs.display!=='none'&&cs.visibility!=='hidden'&&el.getClientRects().length>0;
 }
 function courseOverlayOpen(){
   var detail=document.getElementById('deFirebaseCourseDetail');
   if(detail&&detail.classList.contains('show')&&visible(detail))return true;
   var shell=document.getElementById('deCourseShell');
   if(shell&&shell.classList.contains('de-open')&&!shell.classList.contains('decr-hidden')&&visible(shell))return true;
   // Some course launch paths render a dedicated reader/detail layer instead
   // of changing the underlying .page.active-page.
   var integrated=document.querySelector('#deIntegratedCourseReader.show, #deIntegratedCourseDetail.show, .de-integrated-course-reader.de-open');
   return !!(integrated&&visible(integrated));
 }
 function sync(){
   var page=document.querySelector('.page.active-page');
   var isCourse=courseOverlayOpen();
   var home=(!page||page.id==='homePage')&&!isCourse;
   var back=document.getElementById('headerBackBtn');
   var menu=document.getElementById('menuToggleBtn');
   if(back){
     back.style.setProperty('display',home?'none':'flex','important');
     back.style.setProperty('align-items','center','important');
     back.style.setProperty('justify-content','center','important');
     back.setAttribute('aria-label','Go back');back.title='Back';
     var icon=back.querySelector('i');
     if(!icon){back.innerHTML='<i class="fas fa-arrow-left" aria-hidden="true"></i>';}
     else if(!icon.classList.contains('fa-arrow-left')){icon.className='fas fa-arrow-left';}
   }
   if(menu)menu.style.setProperty('display',home?'flex':'none','important');
 }
 var queued=false;
 function scheduleSync(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;sync();});}
 sync();
 // Observe both the main app and overlays because the promotion's Explore
 // action opens a course layer without always changing the active page.
 if(window.MutationObserver){
   new MutationObserver(scheduleSync).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','aria-hidden']});
 }
 document.addEventListener('click',function(e){
   if(e.target.closest('#dePromotionAction,[data-admin-course-explore],.admin-course-explore'))setTimeout(scheduleSync,80);
   else setTimeout(scheduleSync,0);
 },true);
 window.addEventListener('pageshow',scheduleSync);
 window.addEventListener('popstate',scheduleSync);
 setInterval(scheduleSync,700);
})();
