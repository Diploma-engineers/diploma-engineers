

/* Embedded from js/admin-script-036.js */

(function(){
  // Keep the branded splash visible until Firebase finishes restoring/checking auth.
  const loader=()=>document.getElementById('page-loader');
  window.showAdminPageLoader=()=>{const l=loader();if(l){l.classList.remove('hide');document.body.style.overflow='hidden';}};
  window.hideAdminPageLoader=()=>{const l=loader();if(l){l.classList.add('hide');document.body.style.overflow='';}};
  let progress=8;
  const progressTimer=setInterval(()=>{if(!loader()||loader().classList.contains('hide')){clearInterval(progressTimer);return;}progress=Math.min(92,progress+Math.max(.35,(94-progress)*.028));const bar=document.getElementById('loader-progress-bar'),pct=document.getElementById('progress-percent');if(bar)bar.style.width=progress+'%';if(pct)pct.textContent=Math.round(progress)+'%';},240);
  // Capture login click before Firebase starts; keep loader until login handler completes.
  document.addEventListener('click',e=>{if(e.target.closest('#loginBtn')){const em=document.getElementById('email')?.value?.trim(),pw=document.getElementById('password')?.value;if(!em||!pw)return;window.__deManualLoginBusy=true;window.showAdminPageLoader();const cap=document.querySelector('.auth-scan-caption');if(cap)cap.textContent='Signing in securely…';}},true);
  // Native smooth scrolling for in-page navigation; avoid changing app routing.
  document.addEventListener('click',function(e){const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');if(!id||id==='#')return;let target;try{target=document.querySelector(id)}catch(_){return}if(target){e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}});
})();


