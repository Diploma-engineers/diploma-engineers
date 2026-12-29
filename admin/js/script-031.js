
/* Profile action wiring safety: keep every visible profile action functional. */
(()=>{
 const byId=id=>document.getElementById(id);
 byId('profileDisplayLogout')?.addEventListener('click',()=>{
   if(typeof logoutAdmin==='function') logoutAdmin();
   else if(typeof logout==='function') logout();
   else byId('topLogoutBtn')?.click();
 });
 byId('profileDisplayClose')?.addEventListener('click',()=>{
   if(typeof closeProfile==='function') closeProfile();
   else { byId('profileModal')?.classList.remove('active','show'); byId('homeAdminSection')?.classList.add('active'); }
 });
 byId('profileClose')?.addEventListener('click',()=>{
   if(typeof setProfileViewMode==='function') setProfileViewMode(true);
 });
 byId('profileCancel')?.addEventListener('click',()=>{
   if(typeof setProfileViewMode==='function') setProfileViewMode(true);
 });
 byId('seeYourProfile')?.setAttribute('aria-expanded','false');
 byId('seeYourProfile')?.addEventListener('click',()=>{
   const box=byId('savedProfilePreview');
   if(box) byId('seeYourProfile').setAttribute('aria-expanded',String(!box.hidden));
 });
})();
