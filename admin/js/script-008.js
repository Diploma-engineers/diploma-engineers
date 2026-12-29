

/* Embedded from js/admin-script-008.js */

(function(){
  const syncTop=()=>{
    const n=document.getElementById('navProfileName')?.textContent || document.getElementById('dashboardProfileName')?.textContent || 'Admin';
    const av=document.getElementById('navProfileAvatar')?.src || document.getElementById('dashboardProfilePhoto')?.src;
    const tn=document.getElementById('topProfileName'); if(tn) tn.textContent=n.trim()||'Admin';
    const ta=document.getElementById('topProfileAvatar'); if(ta&&av) ta.src=av;
    const hv=document.getElementById('homeRankValue')?.textContent || '#—'; const tr=document.getElementById('topRankValue'); if(tr) tr.textContent=hv;
  };
  setInterval(syncTop,1000); syncTop();
})();


