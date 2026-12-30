/* Embedded: js/app/app-script-031.js */
(function(){
 'use strict';
 if(window.__deProfileNavigationSourceIsolationFinal) return;
 window.__deProfileNavigationSourceIsolationFinal=true;
 // Keep the router implementation intact, but make Profile navigation callable
 // only through the explicitly bound real Profile icon.
 var router=window.navigateTo;
 if(typeof router!=='function') return;
 window.__deOriginalNavigateForProfileIsolation=router;
 window.navigateTo=function(pageId,pushToHistory){
   if(pageId==='profilePage'){
     if(window.__deProfileIconRoutePermit!==true){
       console.warn('[Diploma Engineers] Profile navigation blocked: use the Profile icon.');
       return;
     }
   }
   return router.apply(this,arguments);
 };
 window.deOpenProfileFromIcon=function(event){
   var target=event && event.target && event.target.closest ? event.target.closest('#navProfileIcon, .de-course-profile') : null;
   if(!target) return;
   if(event){event.preventDefault();event.stopPropagation();if(event.stopImmediatePropagation)event.stopImmediatePropagation();}
   window.__deProfileIconRoutePermit=true;
   try{return router.call(window,'profilePage',true);}
   finally{window.__deProfileIconRoutePermit=false;}
 };
 // Ensure the primary app icon has a bounded hit area and no inherited overlay behavior.
 var icon=document.getElementById('navProfileIcon');
 if(icon){
   // Keep the hit target strictly inside the visible avatar, never a stretched overlay.
   icon.style.position='relative';icon.style.inset='auto';icon.style.left='auto';icon.style.right='auto';icon.style.top='auto';icon.style.bottom='auto';
   icon.style.width='34px';icon.style.height='34px';icon.style.minWidth='34px';icon.style.minHeight='34px';icon.style.maxWidth='34px';icon.style.maxHeight='34px';
   icon.style.flex='0 0 34px';icon.style.alignSelf='center';icon.style.zIndex='1';icon.style.pointerEvents='auto';icon.style.cursor='pointer';
   icon.setAttribute('role','button');icon.setAttribute('tabindex','0');icon.setAttribute('aria-label','Open Profile');icon.onclick=window.deOpenProfileFromIcon;
   icon.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();window.deOpenProfileFromIcon(e);}};
 }
 document.querySelectorAll('.de-course-profile').forEach(function(btn){btn.onclick=window.deOpenProfileFromIcon;});
})();
