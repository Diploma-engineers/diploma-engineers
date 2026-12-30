/* Embedded: js/app/app-script-017.js */
(function(){
  function boot(){
    const root=document.getElementById('deFirebaseCourseDetail');
    if(root && root.parentElement!==document.body) document.body.appendChild(root);
    // Capture Explore clicks before any parent/card handlers can swallow them.
    document.addEventListener('click',function(e){
      const btn=e.target && e.target.closest ? e.target.closest('[data-admin-course-explore]') : null;
      if(!btn)return;
      e.preventDefault(); e.stopPropagation();
      const id=String(btn.getAttribute('data-admin-course-explore')||'');
      if(!id)return;
      const catalog=window.__deAdminCourseCatalog||{};
      if(catalog[id] && typeof window.openFirebaseCourseDetails==='function'){
        window.openFirebaseCourseDetails(id);
      }else{
        // Firebase catalog can arrive after the user taps Explore. Retry briefly.
        let tries=0; const timer=setInterval(function(){
          tries++;
          if((window.__deAdminCourseCatalog||{})[id] && typeof window.openFirebaseCourseDetails==='function'){
            clearInterval(timer); window.openFirebaseCourseDetails(id);
          }else if(tries>=30){
            clearInterval(timer);
            if(typeof window.openFirebaseCourseDetails==='function') window.openFirebaseCourseDetails(id);
            else alert('Course details are still loading. Please wait a moment and tap Explore again.');
          }
        },200);
      }
    },true);
    // Ensure the detail overlay has a visible layout even if older CSS overrides exist.
    const style=document.createElement('style');
    style.textContent='#deFirebaseCourseDetail.show{display:block!important;visibility:visible!important;opacity:1!important}#deFirebaseCourseDetail{z-index:2147483000!important}';
    document.head.appendChild(style);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
})();
