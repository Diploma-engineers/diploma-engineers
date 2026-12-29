

/* Embedded from js/admin-script-047.js */

(function(){
 const paths={
  home:'<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
  news:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  blog:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  books:'<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 5h12M9 7v8M9 11h6"/>',
  course:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.4 1.9c-1.2 1-1.9 1.4-1.9 3M12 17h.01"/>',
  'how-to-use':'<path d="M5 3h11l3 3v15H5z"/><path d="M15 3v5h4M8 12h8M8 16h8"/>',
  policy:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
  logout:'<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>'
 };
 const labels={home:'Home',news:'News',blog:'Blog',books:'Books',course:'Courses',profile:'My Profile',help:'Help','how-to-use':'How to Use',policy:'Policy',logout:'Logout'};
 function svg(key){return '<svg class="de-menu-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(paths[key]||paths.help)+'</svg>';}
 function setRow(el,key,label){
   if(!el)return;
   el.querySelectorAll(':scope > i,:scope > svg.de-menu-svg').forEach(n=>n.remove());
   let span=el.querySelector(':scope > span');
   if(!span){span=document.createElement('span');el.appendChild(span)}
   span.textContent=label||labels[key]||key;
   el.insertAdjacentHTML('afterbegin',svg(key));
   el.style.setProperty('display','flex','important');
   el.style.setProperty('flex-direction','row','important');
   el.style.setProperty('align-items','center','important');
   el.style.setProperty('justify-content','flex-start','important');
   el.style.setProperty('text-align','left','important');
 }
 function fix(){
   const menu=document.getElementById('deHomeHamburgerMenu');
   if(menu){
     Object.keys(labels).filter(k=>!['help','how-to-use','policy','logout'].includes(k)).forEach(key=>{
       setRow(menu.querySelector('button[data-de-menu-mode="'+key+'"]'),key,labels[key]);
     });
     ['help','how-to-use','policy'].forEach(key=>setRow(menu.querySelector('a[data-de-extra-link="'+key+'"]'),key,labels[key]));
     // Keep exactly one drawer Logout button, preserving the original wired button when available.
     let logouts=Array.from(menu.querySelectorAll('button')).filter(b=>/logout/i.test((b.innerText||b.textContent||'').trim())||b.classList.contains('de-drawer-logout'));
     let logout=menu.querySelector('button.de-drawer-logout')||logouts[0];
     if(!logout){logout=document.createElement('button');logout.type='button';logout.className='de-drawer-logout';menu.appendChild(logout);}
     logouts.forEach(b=>{if(b!==logout)b.remove()});
     logout.classList.add('de-drawer-logout');
     setRow(logout,'logout','Logout');
   }
   // Remove duplicate profile-page controls only; do not touch the drawer Logout.
   document.getElementById('profileDisplayLogout')?.remove();
   document.getElementById('profileLogoutBtn')?.remove();
   document.getElementById('profileDisplayClose')?.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
 [250,700,1400,2400].forEach(t=>setTimeout(fix,t));
})();


