

/* Embedded from js/admin-script-002.js */

/* Bind bottom app navigation after the nav exists */
document.querySelectorAll('#mobileBottomNav [data-app-target]').forEach(btn=>btn.addEventListener('click',()=>appGo(btn.dataset.appTarget)));
document.getElementById('mobileProfile')?.addEventListener('click',()=>appGo('profile'));


