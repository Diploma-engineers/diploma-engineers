

/* Embedded from js/admin-script-040.js */

(function(){
 const panel=document.getElementById('adminPanel'),btn=document.getElementById('deHomeHamburgerBtn'),menu=document.getElementById('deHomeHamburgerMenu');
 if(!panel||!btn||!menu)return;
 let overlay=document.getElementById('deHomeHamburgerOverlay');
 if(!overlay){overlay=document.createElement('div');overlay.id='deHomeHamburgerOverlay';document.body.appendChild(overlay);}
 if(!menu.querySelector('.de-drawer-logout')){
  const logout=document.createElement('button');logout.type='button';logout.className='de-drawer-logout';logout.innerHTML='<i class="fa-solid fa-right-from-bracket"></i><span>Logout</span>';menu.appendChild(logout);
  logout.addEventListener('click',()=>{close();const existing=document.getElementById('logoutBtn')||document.getElementById('homeLogoutBtn')||document.getElementById('topLogoutBtn');if(existing)existing.click();else if(typeof window.logoutAdmin==='function')window.logoutAdmin();else if(typeof window.logout==='function')window.logout();});
 }
 function isHome(){return panel.classList.contains('de-home-page')||document.getElementById('homeAdminSection')?.classList.contains('active');}
 function open(){if(!isHome())return;menu.classList.add('open');overlay.classList.add('open');btn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';}
 function close(){menu.classList.remove('open');overlay.classList.remove('open');btn.setAttribute('aria-expanded','false');document.body.style.overflow='';}
 btn.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();menu.classList.contains('open')?close():open();},true);
 overlay.addEventListener('click',close);
 menu.addEventListener('click',function(e){const item=e.target.closest('[data-de-menu-mode]');if(!item)return;close();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 const obs=new MutationObserver(()=>{if(!isHome())close();});obs.observe(panel,{subtree:true,attributes:true,attributeFilter:['class','style','hidden']});
})();


