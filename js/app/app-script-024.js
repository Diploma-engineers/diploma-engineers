/* Embedded: js/app/app-script-024.js */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 let handling=false, courseHistoryGuard=false;
 const activePage=()=>document.querySelector('.page.active-page')?.id||'homePage';
 const shell=()=> $('deCourseShell');
 const shellOpen=()=>{const x=shell();return !!(x&&x.classList.contains('de-open')&&getComputedStyle(x).display!=='none');};
 const playerOpen=()=>{const x=$('deCRPlayer');return !!(shellOpen()&&x&&!x.classList.contains('decr-hidden')&&getComputedStyle(x).display!=='none');};
 const detailOpen=()=>{const x=$('deFirebaseCourseDetail');return !!(x&&x.classList.contains('show'));};
 function qrOpen(){const x=$('paymentOverlay');return !!(x&&(x.getAttribute('aria-hidden')==='false'||(getComputedStyle(x).display!=='none'&&getComputedStyle(x).visibility!=='hidden')));}
 function stepBack(){
  if(handling)return true; handling=true;
  try{
   if(qrOpen()){const b=$('paymentClose');if(b)b.click();else{$('paymentOverlay').style.display='none';$('paymentOverlay').setAttribute('aria-hidden','true');}return true;}
   const preview=$('deQrPreview')||$('deQRPreview');if(preview&&preview.classList.contains('is-open')){preview.classList.remove('is-open');preview.setAttribute('aria-hidden','true');return true;}
   if(detailOpen()){const b=$('deFcdBack');if(b)b.click();else $('deFirebaseCourseDetail').classList.remove('show');return true;}
   if(shellOpen()){
    // The reader's original module-scoped handler knows the exact subject, PDF and video state.
    if(typeof window.deCRGoBack==='function'){window.deCRGoBack();return true;}
    return true;
   }
   const page=activePage();
   if(page==='importantQuestionsPage'&&typeof window.iqNavigateBack==='function'){window.iqNavigateBack();return true;}
   if((page==='sortNotesPage'||page==='shortNotesPage')&&typeof window.deShortNotesGoBack==='function'){
    if(window.deShortNotesGoBack())return true;
   }
   if(page==='testRunnerPage'){window.navigateTo?.('testSeriesPage',false);return true;}
   if(page==='testSeriesPage'&&typeof window.deTsGoBack==='function'&&window.__deTsPathHasFolder?.()){window.deTsGoBack();return true;}
   if(page!=='homePage'){
    if(history.state&&history.state.pageId){history.back();return true;}
    window.navigateTo?.('homePage',false);return true;
   }
   return false;
  } finally {setTimeout(()=>{handling=false;},80);}
 }
 window.__deUnifiedBack=stepBack;
 window.goBack=stepBack;
 // Catch both top-bar buttons before older inline/delegated handlers.
 document.addEventListener('click',function(e){
  const b=e.target.closest('#deCRBack');
  if(!b)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(typeof window.deCRGoBack==='function')window.deCRGoBack();
 },true);
 // App's global back arrow.
 document.addEventListener('click',function(e){const b=e.target.closest('#headerBackBtn');if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const readerShell=document.getElementById('deCourseShell');if(readerShell&&readerShell.classList.contains('de-open')&&typeof window.deCRGoBack==='function')window.deCRGoBack();else stepBack();},true);
 // Add a browser/Android Back history layer when Course Details opens.
 const detailRoot=$('deFirebaseCourseDetail');
 if(detailRoot){
  let detailWas=false;
  new MutationObserver(()=>{
   const now=detailOpen();
   if(now&&!detailWas)history.pushState({__deCourseDetailBackLayer:true},'',location.href);
   detailWas=now;
  }).observe(detailRoot,{attributes:true,attributeFilter:['class','style','aria-hidden']});
 }
 // Give the course reader a browser-history layer when it opens. Re-arm it after each
 // browser/Android Back so one press moves one internal reader level, not to Home.
 const x=shell();
 if(x){
  let was=false;
  new MutationObserver(()=>{
   const now=shellOpen();
   if(now&&!was){history.pushState({__deCourseBackLayer:true},'',location.href);courseHistoryGuard=true;}
   was=now;
  }).observe(x,{attributes:true,attributeFilter:['class','style']});
 }
 window.addEventListener('popstate',function(e){
  if(qrOpen()||detailOpen()||shellOpen()){
   e.stopImmediatePropagation();e.preventDefault();
   if(shellOpen())history.pushState({__deCourseBackLayer:true},'',location.href);
   stepBack();return;
  }
  const page=activePage();
  if(page==='importantQuestionsPage'){
   const reader=$('iqAppReader'),crumb=$('iqAppCrumbs');
   if((reader&&!reader.hidden)||(crumb&&crumb.textContent.trim())){e.stopImmediatePropagation();e.preventDefault();history.pushState({__deIQBackLayer:true},'',location.href);stepBack();}
  }else if((page==='sortNotesPage'||page==='shortNotesPage')&&typeof window.deShortNotesGoBack==='function'){
   e.stopImmediatePropagation();e.preventDefault();history.pushState({__deSNBackLayer:true},'',location.href);stepBack();
  }else if(page==='testSeriesPage'&&window.__deTsPathHasFolder?.()){
   e.stopImmediatePropagation();e.preventDefault();history.pushState({__deTSBackLayer:true},'',location.href);stepBack();
  }else if(page==='testRunnerPage'){
   e.stopImmediatePropagation();e.preventDefault();stepBack();
  }
 },true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&stepBack()){e.preventDefault();e.stopPropagation();}},true);
})();
