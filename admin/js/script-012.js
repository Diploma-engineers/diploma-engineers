

/* Embedded from js/admin-script-012.js */

(function(){const loginTab=document.getElementById('loginTabBtn');const requestTab=document.getElementById('requestAdminBtn');const switcher=document.querySelector('.login-mode-switch');function setLoginMode(){switcher?.classList.remove('request-active');loginTab?.classList.add('active');requestTab?.classList.remove('active');loginTab?.setAttribute('aria-pressed','true');requestTab?.setAttribute('aria-pressed','false');}loginTab?.addEventListener('click',setLoginMode);requestTab?.addEventListener('click',()=>{switcher?.classList.add('request-active');requestTab.classList.add('active');loginTab?.classList.remove('active');requestTab.setAttribute('aria-pressed','true');loginTab?.setAttribute('aria-pressed','false');});})();


