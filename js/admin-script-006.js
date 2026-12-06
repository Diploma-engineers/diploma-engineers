
(function(){
  const designation=document.getElementById('profileDesignation');
  if(designation){designation.readOnly=true;}
  window.addEventListener('adminProfileUpdated',()=>{ if(typeof loadAllAdminProfiles==='function' && isMasterAdmin()) loadAllAdminProfiles(); });
})();
