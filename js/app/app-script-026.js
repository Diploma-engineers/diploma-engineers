/* Embedded: js/app/app-script-026.js */
(function(){
 'use strict';
 if(window.__deMobileBackFinalV9)return;
 window.__deMobileBackFinalV9=true;

 const stack=[];
 let lastPage=document.querySelector('.page.active-page')?.id||'homePage';
 let routing=false;
 const pageNow=()=>document.querySelector('.page.active-page')?.id||'homePage';
 const isVisible=el=>!!(el&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden'&&el.getAttribute('aria-hidden')!=='true');

 // Wrap the FINAL router (including the payment/admin wrappers installed earlier).
 function installRouterWrapper(){
  const current=window.navigateTo;
  if(typeof current!=='function'||current.__deBackV9)return;
  const wrapped=function(pageId,pushToHistory=true){
   const from=pageNow();
   if(!routing&&pageId&&pageId!==from){
    stack.push(from);
    if(stack.length>80)stack.shift();
   }
   // When leaving a course reader, hide its overlay so profile/notifications
   // and other destination pages are not covered by the course shell.
   if(pageId&&pageId!=='coursePage'&&pageId!=='homePage'){
    const shell=document.getElementById('deCourseShell');
    if(shell&&isVisible(shell)){
     shell.setAttribute('aria-hidden','true');
     shell.classList.add('decr-hidden');
     shell.style.display='none';
    }
   }
   const result=current.apply(this,arguments);
   setTimeout(()=>{lastPage=pageNow();},0);
   return result;
  };
  wrapped.__deBackV9=true;
  window.navigateTo=wrapped;
 }
 installRouterWrapper();
 const wrapTimer=setInterval(()=>{
  installRouterWrapper();
  if(window.navigateTo?.__deBackV9)clearInterval(wrapTimer);
 },100);

 function navigateToPage(id){
  const shell=document.getElementById('deCourseShell');
  if(shell){
   shell.setAttribute('aria-hidden','true');
   shell.classList.add('decr-hidden');
   shell.style.display='none';
  }
  const detail=document.getElementById('deFirebaseCourseDetail');
  if(detail){
   detail.classList.remove('show');
   detail.setAttribute('aria-hidden','true');
  }
  if(typeof window.navigateTo==='function')window.navigateTo(id,true);
 }

 // Reliable delegated routing for EVERY action in both course top bars.
 // Do not depend on inline onclick handlers: some Android/WebView builds
 // suppress or fail to resolve those handlers after the reader is opened.
 document.addEventListener('click',function(e){
  const rootSelector='#deFirebaseCourseDetail,#deCourseShell';
  const profile=e.target.closest(rootSelector+' .de-course-profile');
  const bell=e.target.closest(rootSelector+' .de-course-bell');
  const coins=e.target.closest(rootSelector+' .de-course-coins');
  const streak=e.target.closest(rootSelector+' .de-course-streak');
  const action=profile||bell||coins||streak;
  if(!action)return;

  e.preventDefault();
  e.stopPropagation();
  if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();

  // Hide course overlays before opening a normal app page, so they can
  // never sit above the destination page and block its controls.
  if(profile){if(typeof window.deOpenProfileFromIcon==='function')window.deOpenProfileFromIcon(e);return;}
  if(bell){
   if(typeof window.openNewsNotifications==='function'){
    try{window.openNewsNotifications();}catch(_){navigateToPage('updatePage');}
   }else navigateToPage('updatePage');
   return;
  }
  if(coins){navigateToPage('leaderboardPage');return;}
  if(streak){
   const modal=document.getElementById('streakModal');
   if(typeof window.openStreakModal==='function'){
    try{window.openStreakModal();}catch(_){if(modal){modal.classList.add('show');modal.setAttribute('aria-hidden','false');}}
   }else if(modal){modal.classList.add('show');modal.setAttribute('aria-hidden','false');}
  }
 },true);

 function backOneLevel(){
  // The News detail view is an overlay layered over the current app page.
  // Its cloned header back icon must close the reader by restoring the exact
  // previous history entry, not navigate the underlying page independently.
  const newsReader=document.getElementById('deNewsReaderOverlay');
  if(newsReader && getComputedStyle(newsReader).display !== 'none'){
   const currentNewsId=new URL(location.href).searchParams.get('newsId');
   if(currentNewsId && history.length>1){history.back();return true;}
   if(typeof window.closeNewsReader==='function')window.closeNewsReader();
   else {newsReader.style.display='none';document.body.style.overflow='';}
   return true;
  }
  if(typeof window.deCourseNotesBack==='function'&&document.getElementById('deCourseNotesOverlay')?.classList.contains('show')){window.deCourseNotesBack();return true;}
  // Close transient payment/reader overlays before leaving their parent page.
  const payment=document.getElementById('paymentOverlay');
  if(isVisible(payment)){document.getElementById('paymentClose')?.click();return true;}

  const detail=document.getElementById('deFirebaseCourseDetail');
  if(detail&&detail.classList.contains('show')){document.getElementById('deFcdBack')?.click();return true;}

  const shell=document.getElementById('deCourseShell');
  if(shell&&isVisible(shell)&&typeof window.deCRGoBack==='function'){
   window.deCRGoBack();return true;
  }

  const page=pageNow();
  if(page==='importantQuestionsPage'&&typeof window.iqNavigateBack==='function'){window.iqNavigateBack();return true;}
  if((page==='sortNotesPage'||page==='shortNotesPage')&&typeof window.deShortNotesGoBack==='function'&&window.deShortNotesGoBack())return true;
  if(page==='testSeriesPage'&&typeof window.deTsGoBack==='function'&&window.deTsGoBack())return true;
  if(page==='testRunnerPage'){window.navigateTo?.('testSeriesPage',false);return true;}

  let previous;
  while(stack.length){
   const candidate=stack.pop();
   if(candidate&&candidate!==page&&document.getElementById(candidate)){previous=candidate;break;}
  }
  if(!previous&&window.__deCourseLinkedContext?.courseId&&typeof window.deCourseReturnToReader==='function'){
   window.deCourseReturnToReader();return true;
  }
  if(!previous){
   const statePage=history.state?.pageId;
   if(statePage&&statePage!==page&&document.getElementById(statePage))previous=statePage;
   else if(page!=='homePage')previous='homePage';
   else return true;
  }
  routing=true;
  if(typeof window.navigateTo==='function')window.navigateTo(previous,false);
  else document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active-page',el.id===previous));
  routing=false;
  lastPage=previous;
  return true;
 }

 window.goBack=backOneLevel;
 window.__deUnifiedBack=backOneLevel;
 window.deHandleMobileBack=backOneLevel;

 // Android Cordova/Capacitor back event, if provided by the native wrapper.
 document.addEventListener('backbutton',function(e){e.preventDefault?.();e.stopPropagation?.();e.stopImmediatePropagation?.();backOneLevel();},true);
 document.addEventListener('keydown',function(e){
  if(e.key==='Escape'||e.keyCode===4||e.key==='BrowserBack'){
   if(e.cancelable)e.preventDefault();
   e.stopPropagation();backOneLevel();
  }
 },true);

 // A history sentinel makes physical Android/browser Back produce popstate
 // even when the app is running as a plain web page/PWA.
 function armHistory(){
  try{history.pushState({__deAppBackSentinel:true,pageId:pageNow()},'',location.href);}catch(_){}
 }
 // Keep a small in-app history cushion so Android/WebView cannot fall through
 // to the browser or device home screen on repeated Back presses.
 armHistory();
 armHistory();
 window.addEventListener('popstate',function(e){
  if(e.state?.deNewsReader)return;
  e.stopImmediatePropagation();
  // Re-arm synchronously before routing. This prevents the WebView from
  // reaching the external page even when the user presses Back repeatedly.
  armHistory();
  backOneLevel();
 },true);

 // Re-arm sentinel after every successful in-app page transition.
 const observer=new MutationObserver(()=>{
  const now=pageNow();
  if(now!==lastPage){lastPage=now;armHistory();}
 });
 const app=document.getElementById('app')||document.body;
 observer.observe(app,{subtree:true,attributes:true,attributeFilter:['class']});
})();
