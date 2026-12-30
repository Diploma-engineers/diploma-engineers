/* Embedded: js/app/app-script-042.js */
(function(){
 'use strict';
 if(window.__deShareableRoutesV1)return;
 window.__deShareableRoutesV1=true;
 const nativePush=history.pushState.bind(history), nativeReplace=history.replaceState.bind(history);
 let writing=false, restoring=false;
 const pageNow=()=>document.querySelector('.page.active-page')?.id||'homePage';
 const enc=o=>{try{return encodeURIComponent(JSON.stringify(o));}catch(_){return ''}};
 const dec=s=>{try{return JSON.parse(decodeURIComponent(s||''));}catch(_){return null}};
 function makeRoute(state){
  const s=state&&typeof state==='object'?state:{};
  if(s.__deCourseLayer==='player'){
   const sem=document.querySelector('#deCRSemesterTrack .decr-sem.active')?.textContent?.trim()||'';
   return {kind:'coursePlayer',pageId:'coursePage',courseId:String(s.courseId||''),folder:String(s.folder||''),lesson:Number(s.index||0),semester:sem};
  }
  if(s.__iqNav)return {kind:'importantQuestions',pageId:'importantQuestionsPage',path:Array.isArray(s.path)?s.path:[],chosen:s.chosen??null};
  if(s.deNewsReader)return {kind:'news',pageId:'updatePage',newsId:String(s.id||'')};
  const pageId=String(s.pageId||pageNow());
  const route={kind:'page',pageId};
  if(pageId==='testRunnerPage'&&window.__pendingTestId)route.testId=String(window.__pendingTestId);
  if(s.__deTestFolderLevel!==undefined){route.testFolderLevel=Number(s.__deTestFolderLevel||0);route.testPath=window.__deGetTestSeriesPath?.()||[];}
  if(s.__deTestCourseSubject)route.testSubject=String(s.__deTestCourseSubject);
  if(s.__deTestCourseUnit)route.testUnit=String(s.__deTestCourseUnit);
  return route;
 }
 function routeUrl(url,route){
  let u;try{u=new URL(url||location.href,location.href)}catch(_){u=new URL(location.href)}
  ['deRoute','dePage','deCourse','deFolder','deLesson','deSemester','deIQPath','deIQChosen','deNewsId','deTestId'].forEach(k=>u.searchParams.delete(k));
  if(route.kind==='coursePlayer'){
   u.searchParams.set('dePage','coursePlayer');u.searchParams.set('deCourse',route.courseId);u.searchParams.set('deFolder',route.folder);u.searchParams.set('deLesson',String(route.lesson));if(route.semester)u.searchParams.set('deSemester',route.semester);
  }else if(route.kind==='importantQuestions'){
   u.searchParams.set('dePage','importantQuestionsPage');u.searchParams.set('deIQPath',enc(route.path));if(route.chosen!==null&&route.chosen!==undefined)u.searchParams.set('deIQChosen',String(route.chosen));
  }else if(route.kind==='news'){
   u.searchParams.set('dePage','updatePage');u.searchParams.set('deNewsId',route.newsId);
  }else{
   u.searchParams.set('dePage',route.pageId||'homePage');if(route.testId)u.searchParams.set('deTestId',route.testId);
  }
  u.searchParams.set('deRoute',enc(route));
  return u.href;
 }
 function writeRoute(state,url,replace){
  if(writing||restoring)return;
  const route=makeRoute(state);
  const href=routeUrl(url||location.href,route);
  writing=true;
  try{(replace?nativeReplace:nativeReplace)(state||{},'',href);}catch(e){console.warn('[DE route] URL update failed',e)}
  writing=false;
 }
 history.pushState=function(state,title,url){
  nativePush(state||{},title||'',url||location.href);
  writeRoute(state,url||location.href,false);
 };
 history.replaceState=function(state,title,url){
  nativeReplace(state||{},title||'',url||location.href);
  writeRoute(state,url||location.href,true);
 };
 function waitFor(fn,tries=80,delay=250){return new Promise(resolve=>{let n=0;const t=setInterval(()=>{let v=false;try{v=!!fn()}catch(_){}if(v||++n>=tries){clearInterval(t);resolve(v)}},delay);});}
 async function restoreRoute(route){
  if(!route||restoring)return;
  restoring=true;
  try{
   if(route.kind==='coursePlayer'&&route.courseId){
    if(typeof window.loadIntegratedCourse==='function'){
     await window.loadIntegratedCourse(route.courseId);
     await waitFor(()=>document.querySelector('#deCourseShell #deCRFolderGrid [data-de-folder]'));
     if(route.semester){const sem=[...document.querySelectorAll('#deCRSemesterTrack [data-de-sem]')].find(b=>b.textContent.trim()===route.semester);if(sem)sem.click();}
     await waitFor(()=>document.querySelector('#deCourseShell #deCRFolderGrid [data-de-folder]'));
     const subject=[...document.querySelectorAll('#deCourseShell #deCRFolderGrid [data-de-folder]')].find(b=>b.dataset.deFolder===route.folder);
     if(subject)subject.click();
     await waitFor(()=>document.querySelectorAll('#deCourseShell #deCRFolderGrid [data-de-folder^="__resource__"]').length>0);
     const resources=[...document.querySelectorAll('#deCourseShell #deCRFolderGrid [data-de-folder^="__resource__"]')];
     if(resources[Number(route.lesson||0)])resources[Number(route.lesson||0)].click();
    }
    return;
   }
   if(route.kind==='news'&&route.newsId){
    if(typeof window.openNewsReader==='function')window.openNewsReader(route.newsId);
    return;
   }
   const page=route.pageId||'homePage';
   if(typeof window.navigateTo==='function')window.navigateTo(page,false);
   if(route.kind==='importantQuestions'){
    await waitFor(()=>typeof window.iqRestoreState==='function');
    await waitFor(()=>document.getElementById('iqAppFolders'));
    window.iqRestoreState({path:Array.isArray(route.path)?route.path:[],chosen:route.chosen??null});
   }
   if(page==='testSeriesPage'&&Array.isArray(route.testPath)&&route.testPath.length){await waitFor(()=>typeof window.__deRestoreTestSeriesPath==='function');await window.__deRestoreTestSeriesPath(route.testPath);}
   if(page==='testRunnerPage'&&route.testId){window.__pendingTestId=route.testId;window.initEmbeddedTestRunner?.(route.testId);}
  }catch(e){console.warn('[DE route] Could not restore shared destination',e)}
  finally{restoring=false;}
 }
 // Every normal app page receives its own shareable URL. Existing folder/player
 // history states are preserved and encoded into the URL as well.
 const initial=dec(new URL(location.href).searchParams.get('deRoute'));
 if(initial){setTimeout(()=>restoreRoute(initial),650);}
 // Keep the URL meaningful if a user opens the app at its plain root URL.
 else if(!new URL(location.href).searchParams.has('dePage')){
  setTimeout(()=>{try{writeRoute({pageId:pageNow()},location.href,true)}catch(_){}},900);
 }
 window.deGetShareableUrl=()=>location.href;
 window.deCopyCurrentPageLink=async()=>{
  const url=location.href;
  try{if(navigator.share){await navigator.share({title:document.title||'Diploma Engineers',url});return url;}if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url);alert('इस पेज का लिंक कॉपी हो गया है।');return url;}}
  catch(e){if(e?.name==='AbortError')return url;}
  window.prompt('इस पेज का लिंक कॉपी करें:',url);return url;
 };
})();
