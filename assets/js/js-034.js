
/* Embedded from js/admin-script-036.js */

(function(){
  // Remove splash immediately after first paint; Firebase/auth continues in background.
  const dismiss=()=>{const l=document.getElementById('page-loader');if(l){l.classList.add('hide');document.body.style.overflow='';}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(dismiss),{once:true});else requestAnimationFrame(dismiss);
  window.addEventListener('pageshow',dismiss);
  // Native smooth scrolling for in-page navigation; avoid changing app routing.
  document.addEventListener('click',function(e){const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');if(!id||id==='#')return;let target;try{target=document.querySelector(id)}catch(_){return}if(target){e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}});
})();

