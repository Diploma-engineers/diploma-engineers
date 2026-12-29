

/* Embedded from js/admin-script-042.js */

(function(){
 function setup(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu||menu.querySelector('.de-drawer-logout'))return;
  const logout=document.createElement('button');
  logout.type='button';logout.className='de-drawer-logout';
  logout.innerHTML='<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i><span>Logout</span>';
  logout.addEventListener('click',function(){
   if(typeof window.logoutFirebase==='function'){window.logoutFirebase();return;}
   const old=document.getElementById('logoutBtn');if(old){old.click();return;}
   if(typeof window.logout==='function'){window.logout();return;}
   alert('Logout action is not available in this session.');
  });
  menu.appendChild(logout);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
 setTimeout(setup,500);setTimeout(setup,1500);
})();


