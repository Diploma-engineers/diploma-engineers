/* Embedded: js/app/app-script-021.js */
(function(){
 const $=id=>document.getElementById(id);
 let previousPageId='', wasOpen=false;
 function shellOpen(){const s=$('deCourseShell');return !!(s&&s.classList.contains('de-open')&&getComputedStyle(s).display!=='none');}
 function activePageId(){const p=document.querySelector('.page.active-page');return p?p.id:'';}
 const shell=$('deCourseShell');
 if(shell){
   const observer=new MutationObserver(function(){
     const open=shellOpen();
     if(open&&!wasOpen){previousPageId=activePageId()||window.__deCoursePreviousPageId||'';window.__deCoursePreviousPageId=previousPageId;}
     wasOpen=open;
   });
   observer.observe(shell,{attributes:true,attributeFilter:['class','style']});
 }
 const originalBack=window.deCRGoBack;
 window.deCRGoBack=function(){
   if(!shellOpen()){if(typeof originalBack==='function')return originalBack.apply(this,arguments);return;}
   const p=$('deCRPlayer');
   if(p&&!p.classList.contains('decr-hidden')&&typeof window.deCRReturnToFolderBrowser==='function')return window.deCRReturnToFolderBrowser();
   // The original handler owns the real module-scoped subject/folder state.
   // Always delegate to it so Back walks subject/PDF/root in the correct order.
   if(typeof originalBack==='function')return originalBack.apply(this,arguments);
   if(typeof window.closeShell==='function')window.closeShell();
   const target=previousPageId&&$(previousPageId)?previousPageId:(window.__deCoursePreviousPageId&&$(window.__deCoursePreviousPageId)?window.__deCoursePreviousPageId:'coursePage');
   if(typeof window.navigateTo==='function')window.navigateTo(target,false);
   else document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active-page',p.id===target));
 };
})();
