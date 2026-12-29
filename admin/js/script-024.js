

/* Embedded from js/admin-script-024.js */

(function(){
 const panel=document.getElementById('adminPanel');
 const topbar=document.getElementById('adminTopBar');
 const back=document.getElementById('deNonHomeBackBtn');
 if(!panel||!topbar||!back)return;
 const sections=[
  ['home','homeAdminSection'],['promotion','promotionAdminSection'],['news','newsAdminSection'],['blog','blogAdminSection'],
  ['books','booksAdminSection'],['test','testAdminSection'],['important','importantQuestionsSection'],['notes','htmlNotesAdminSection'],['branchmaterials','branchMaterialSection'],
  ['course','courseAdminSection'],['ranking','rankAdminSection'],['profile','profileSection'],
  ['certificates','adminCertificatesSection']
 ];
 function currentMode(){
  for(const [mode,id] of sections){
   const el=document.getElementById(id);
   if(el && (el.classList.contains('active') || (mode==='profile' && el.classList.contains('show'))))return mode;
  }
  if(document.querySelector('.profile-page-section.active'))return 'profile';
  return 'home';
 }
 function syncVisibility(){
  const isHome=currentMode()==='home';
  if(panel.classList.contains('de-home-page')!==isHome) panel.classList.toggle('de-home-page',isHome);
  if(panel.classList.contains('de-inner-page')===isHome) panel.classList.toggle('de-inner-page',!isHome);
  const wantedDisplay=isHome?'none':'inline-flex';
  if(back.style.display!==wantedDisplay) back.style.display=wantedDisplay;
  const wantedAria=isHome?'true':'false';
  if(back.getAttribute('aria-hidden')!==wantedAria) back.setAttribute('aria-hidden',wantedAria);
 }
 back.addEventListener('click',function(){
  if(typeof window.appGo==='function')window.appGo('home');
  else document.getElementById('homeAdminSection')?.classList.add('active');
  setTimeout(syncVisibility,0);
 });
 document.querySelectorAll('[data-app-target],[data-home-nav]').forEach(el=>{
  el.addEventListener('click',()=>setTimeout(syncVisibility,30));
 });
 const observer=new MutationObserver(()=>syncVisibility());
 observer.observe(panel,{subtree:true,attributes:true,attributeFilter:['class','hidden']});
 document.addEventListener('DOMContentLoaded',syncVisibility);
 window.addEventListener('load',syncVisibility);
 window.addEventListener('popstate',()=>setTimeout(syncVisibility,50));
 syncVisibility();
})();


