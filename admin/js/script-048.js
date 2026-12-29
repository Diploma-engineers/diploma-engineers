

/* Embedded from js/admin-script-045.js */

(function(){
 const definitions={
  home:{label:'Home',icon:'fa-house'},
  news:{label:'News',icon:'fa-newspaper'},
  blog:{label:'Blog',icon:'fa-pen-to-square'},
  books:{label:'Books',icon:'fa-book'},
  course:{label:'Courses',icon:'fa-graduation-cap'},
  profile:{label:'My Profile',icon:'fa-user'}
 };
 function fixMenuIcons(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu)return;
  menu.querySelectorAll('button[data-de-menu-mode]').forEach(btn=>{
   const item=definitions[btn.getAttribute('data-de-menu-mode')];
   if(!item)return;
   // The menu uses delegated click handling, so normalize only its child markup.
   btn.innerHTML='<i class="fa-solid '+item.icon+'" aria-hidden="true"></i><span>'+item.label+'</span>';
   btn.style.setProperty('display','flex','important');
   btn.style.setProperty('flex-direction','row','important');
   btn.style.setProperty('align-items','center','important');
   btn.style.setProperty('justify-content','flex-start','important');
   btn.style.setProperty('text-align','left','important');
  });
  menu.querySelectorAll('a.de-drawer-extra-link').forEach(a=>{
   const label=(a.getAttribute('data-de-extra-link')||'').toLowerCase();
   const extra={help:{label:'Help',icon:'fa-circle-question'},'how-to-use':{label:'How to Use',icon:'fa-book-open'},policy:{label:'Policy',icon:'fa-shield-halved'}}[label];
   if(extra)a.innerHTML='<i class="fa-solid '+extra.icon+'" aria-hidden="true"></i><span>'+extra.label+'</span>';
  });
  const logout=menu.querySelector('.de-drawer-logout');
  if(logout){
   const label=logout.querySelector('span')?.textContent?.trim()||'Logout';
   if(!logout.querySelector(':scope > i'))logout.insertAdjacentHTML('afterbegin','<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>');
   if(!logout.querySelector(':scope > span'))logout.insertAdjacentHTML('beforeend','<span>'+label+'</span>');
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fixMenuIcons);else fixMenuIcons();
 setTimeout(fixMenuIcons,300);setTimeout(fixMenuIcons,900);setTimeout(fixMenuIcons,1800);
})();


