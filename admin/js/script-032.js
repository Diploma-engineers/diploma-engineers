
(function(){
  const modal=document.getElementById('profileModal');
  const save=document.getElementById('profileSave');
  const edit=document.getElementById('profileDisplayEdit');
  if(!modal||!save) return;
  function sync(){
    const editing=modal.classList.contains('profile-edit-mode');
    save.hidden=!editing;
    save.setAttribute('aria-hidden',String(!editing));
    if(edit){ edit.hidden=editing; edit.setAttribute('aria-hidden',String(editing)); }
    const actions=save.closest('.profile-actions');
    if(actions){ actions.style.setProperty('display',editing?'flex':'none','important'); }
  }
  sync();
  new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['class']});
  edit?.addEventListener('click',()=>{ requestAnimationFrame(sync); setTimeout(sync,0); });
  save.addEventListener('click',()=>{
    // Keep Save visible while validation or Firebase save is in progress.
    requestAnimationFrame(sync);
  });
  modal.addEventListener('input',()=>{ if(modal.classList.contains('profile-edit-mode')) sync(); },true);
})();
