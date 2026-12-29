

/* Embedded from js/admin-script-041.js */

(function(){
 const menu=document.getElementById('deHomeHamburgerMenu');
 const btn=document.getElementById('deHomeHamburgerBtn');
 const panel=document.getElementById('adminPanel');
 if(!menu||!btn||!panel)return;
 let overlay=document.getElementById('deHomeHamburgerOverlay');
 if(!overlay){overlay=document.createElement('div');overlay.id='deHomeHamburgerOverlay';document.body.appendChild(overlay)}
 // Rebuild only the drawer presentation; keep existing appGo mode actions intact.
 if(!menu.querySelector('.de-drawer-head')){
  const oldButtons=[...menu.querySelectorAll('button[data-de-menu-mode]')];
  const head=document.createElement('div');head.className='de-drawer-head';
  const logo=document.getElementById('appNavLogo')?.src || document.querySelector('.navbar h2 img')?.src || '';
  head.innerHTML='<div class="de-drawer-brand">'+(logo?'<img alt="Diploma Engineers" src="'+logo.replace(/"/g,'&quot;')+'">':'')+'<div><strong>Diploma Engineers</strong><small>THE STUDENTS’ TRUSTED LEARNING PLATFORM</small></div></div><button type="button" class="de-drawer-close" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button>';
  menu.prepend(head);
  const quick=document.createElement('span');quick.className='de-drawer-section';quick.textContent='Quick Access';head.after(quick);
  const settings=document.createElement('span');settings.className='de-drawer-section';settings.textContent='Admin Sections';
  const firstOther=oldButtons.find(b=>['news','blog','books','course'].includes(b.dataset.deMenuMode));
  if(firstOther)firstOther.before(settings);else menu.appendChild(settings);
  // Keep menu modes and their existing handlers; just relabel key items like the reference.
  oldButtons.forEach(b=>{const mode=b.dataset.deMenuMode;const span=b.querySelector('span');if(span&&mode==='profile')span.textContent='My Profile';if(span&&mode==='course')span.textContent='Courses';});
  head.querySelector('.de-drawer-close').addEventListener('click',close);
 }
 function isHome(){return panel.classList.contains('de-home-page')||document.getElementById('homeAdminSection')?.classList.contains('active')}
 function open(){if(!isHome())return;menu.classList.add('open');overlay.classList.add('open');btn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden'}
 function close(){menu.classList.remove('open');overlay.classList.remove('open');btn.setAttribute('aria-expanded','false');document.body.style.overflow=''}
 // Replace older competing click listeners by stopping them before they toggle the old popup.
 btn.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();menu.classList.contains('open')?close():open()},true);
 overlay.addEventListener('click',close);
 menu.addEventListener('click',function(e){const item=e.target.closest('[data-de-menu-mode]');if(item)close()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 const sync=()=>{if(!isHome())close()};new MutationObserver(sync).observe(panel,{subtree:true,attributes:true,attributeFilter:['class','style','hidden']});window.addEventListener('load',sync);sync();
})();


