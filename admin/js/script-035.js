

/* Embedded from js/admin-script-032.js */

/* Remove duplicate Books Create buttons left by older initialization code. */
(function(){
  function cleanBookCreateButtons(){
    const sec=document.getElementById('booksAdminSection');
    if(!sec) return;
    const buttons=sec.querySelectorAll('.admin-create-btn');
    buttons.forEach((btn,i)=>{ if(i>0) btn.remove(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cleanBookCreateButtons);
  else cleanBookCreateButtons();
  setTimeout(cleanBookCreateButtons,300);
  setTimeout(cleanBookCreateButtons,1200);
})();


