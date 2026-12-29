

/* Embedded from js/admin-script-033.js */

(function(){
  const b=document.getElementById('homeLogoutBtn');
  if(b && !b.dataset.bound){
    b.dataset.bound='1';
    b.addEventListener('click',function(){
      const old=document.getElementById('logoutBtn');
      if(old) old.click();
    });
  }
})();


