/* Embedded: js/app/app-script-039.js */
(function(){
  // If Firebase cannot initialize (offline, blocked CDN, or config error),
  // do not leave the user trapped on an endless loader.
  window.setTimeout(function(){
    if(!document.body.classList.contains('de-auth-pending')) return;
    console.error('Startup auth check timed out. Showing sign-in screen as fallback.');
    document.body.classList.remove('de-auth-pending');
    var app=document.getElementById('app');
    var authPage=document.getElementById('authPage');
    if(app) app.style.display='none';
    if(authPage) authPage.style.display='flex';
    if(typeof window.__deFinishStartupLoader==='function') window.__deFinishStartupLoader();
    else {var loader=document.getElementById('page-loader');if(loader)loader.classList.add('hide');document.body.style.overflow='';}
  },20000);
})();
