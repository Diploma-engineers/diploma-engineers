

/* Embedded from js/admin-script-023.js */

/* Upload hub: route into the existing section workflows without replacing Firebase handlers. */
(function(){
 const modal=document.getElementById('uploadHubModal');
 const open=document.getElementById('openUploadHub');
 const close=document.getElementById('closeUploadHub');
 function show(){if(!modal)return;modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
 function hide(){if(!modal)return;modal.classList.remove('show');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
 open?.addEventListener('click',show);
 close?.addEventListener('click',hide);
 modal?.addEventListener('click',e=>{if(e.target===modal)hide();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
 modal?.querySelectorAll('[data-upload-target]').forEach(btn=>btn.addEventListener('click',()=>{
   const target=btn.dataset.uploadTarget;
   hide();
   if(typeof window.appGo==='function') { window.appGo(target); }
   else { console.error('Admin section navigation is not ready:', target); }
 }));
 window.openUploadHub=show;
})();


