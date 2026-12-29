

/* Embedded from js/admin-script-031.js */

(function(){
  function bindProfileLogout(id){
    const b=document.getElementById(id);
    if(b && !b.dataset.bound){
      b.dataset.bound='1';
      b.addEventListener('click',function(){
        const old=document.getElementById('logoutBtn');
        if(old) old.click();
      });
    }
  }
  bindProfileLogout('profileLogoutBtn');
  bindProfileLogout('profileDisplayLogout');
})();


