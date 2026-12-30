/* Embedded: js/app/app-script-032.js */
(function(){
 'use strict';
 if(window.__deExploreCommonHeaderIconsRepairV1)return;
 window.__deExploreCommonHeaderIconsRepairV1=true;
 function shown(el){return !!(el&&el.getClientRects&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none');}
 function detailOpen(){var d=document.getElementById('deFirebaseCourseDetail');return !!(d&&d.classList.contains('show'));}
 function shellOpen(){var s=document.getElementById('deCourseShell');return !!(s&&s.classList.contains('de-open')&&!s.classList.contains('decr-hidden')&&shown(s));}
 function runBack(){
   if(detailOpen()){
     var d=document.getElementById('deFirebaseCourseDetail');
     d.classList.remove('show');d.setAttribute('aria-hidden','true');
     document.body.style.overflow='';
     if(typeof window.navigateTo==='function')window.navigateTo('coursePage',false);
     else {document.querySelectorAll('.page').forEach(function(p){p.classList.toggle('active-page',p.id==='coursePage');});}
     return;
   }
   if(shellOpen()&&typeof window.deCRGoBack==='function'){window.deCRGoBack();return;}
   if(typeof window.goBack==='function'){window.goBack();return;}
   if(typeof window.navigateTo==='function')window.navigateTo('homePage',false);
 }
 // Window capture is intentionally used to supersede older document-capture
 // handlers that had been stopping these header clicks before their action ran.
 window.addEventListener('click',function(e){
   var t=e.target&&e.target.closest?e.target.closest('.navbar #headerBackBtn,.navbar #headerBellBtn,.navbar .coin-btn,.navbar .streak-btn,.navbar #navProfileIcon,#deFirebaseCourseDetail .de-course-profile,#deFirebaseCourseDetail .de-course-bell,#deFirebaseCourseDetail .de-course-coins,#deFirebaseCourseDetail .de-course-streak,#deCourseShell .de-course-profile,#deCourseShell .de-course-bell,#deCourseShell .de-course-coins,#deCourseShell .de-course-streak'):null;
   if(!t)return;
   e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
   if(t.matches('#headerBackBtn')){runBack();return;}
   if(t.matches('#headerBellBtn,.de-course-bell')){
     if(typeof window.openNewsNotifications==='function')window.openNewsNotifications();
     else if(typeof window.navigateTo==='function')window.navigateTo('updatePage',true);
     return;
   }
   if(t.matches('.coin-btn,.de-course-coins')){if(typeof window.navigateTo==='function')window.navigateTo('leaderboardPage',true);return;}
   if(t.matches('.streak-btn,.de-course-streak')){if(typeof window.openStreakModal==='function')window.openStreakModal();else{var m=document.getElementById('streakModal');if(m){m.classList.add('show');m.setAttribute('aria-hidden','false');}}return;}
   if(t.matches('#navProfileIcon,.de-course-profile')){
     if(typeof window.deOpenProfileFromIcon==='function')window.deOpenProfileFromIcon(e);
     else {window.__deProfileIconRoutePermit=true;try{if(typeof window.navigateTo==='function')window.navigateTo('profilePage',true);}finally{window.__deProfileIconRoutePermit=false;}}
   }
 },true);
})();
