

/* Embedded from js/admin-script-048.js */

(function(){
 const applyMenuBanner=()=>{
  const menu=document.getElementById('deHomeHamburgerMenu');
  const brand=menu&&menu.querySelector('.de-drawer-brand');
  if(!brand)return;
  let img=brand.querySelector('img');
  if(!img){img=document.createElement('img');brand.prepend(img)}
  img.src='https://diplomaengineers.vercel.app/certificate%20logo.png';
  img.alt='Diploma Engineers';
  img.removeAttribute('width');img.removeAttribute('height');
  [...brand.children].forEach(el=>{if(el!==img)el.remove()});
 };
 applyMenuBanner();
 const menu=document.getElementById('deHomeHamburgerMenu');
 if(menu)new MutationObserver(applyMenuBanner).observe(menu,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',applyMenuBanner);
})();


