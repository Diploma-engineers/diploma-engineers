
(function(){
 const root=document.getElementById('deGlobalHelpRoot'); if(!root||root.dataset.ready)return;root.dataset.ready='1';
 const toggle=document.getElementById('deGlobalHelpToggle'),panel=document.getElementById('deGlobalHelpPanel'),close=document.getElementById('deGlobalHelpClose');
 const loader=document.getElementById('page-loader');
 function syncVisibility(){
   const loggedIn=document.body.classList.contains('admin-logged-in');
   const loaderFinished=!loader||loader.classList.contains('hide');
   const home=document.getElementById('homeAdminSection');
   const homeActive=!!home&&home.classList.contains('active');
   const panelHome=!!document.getElementById('adminPanel')?.classList.contains('de-home-page');
   const show=loggedIn&&loaderFinished&&(homeActive||panelHome);
   root.style.setProperty('display',show?'block':'none','important');
   document.body.classList.toggle('de-app-ready',show);
   if(!show){panel.classList.remove('de-open');panel.setAttribute('aria-hidden','true');toggle.setAttribute('aria-expanded','false');}
 }
 syncVisibility();
 new MutationObserver(syncVisibility).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
 if(loader)new MutationObserver(syncVisibility).observe(loader,{attributes:true,attributeFilter:['class','style']});
 function setOpen(open){panel.classList.toggle('de-open',open);panel.setAttribute('aria-hidden',String(!open));toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close Help':'Open Help');}
 toggle.addEventListener('click',()=>setOpen(!panel.classList.contains('de-open')));close.addEventListener('click',()=>setOpen(false));
 document.addEventListener('click',e=>{if(!root.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});
})();
