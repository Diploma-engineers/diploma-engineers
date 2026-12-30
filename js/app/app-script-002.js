/* Embedded: js/app/app-script-002.js */
(function(){
  const blockedKeys = new Set(['c','u','s','p','a']);
  const isEditable = el => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  document.addEventListener('contextmenu', e => e.preventDefault(), {capture:true});
  document.addEventListener('selectstart', e => e.preventDefault(), {capture:true});
  document.addEventListener('dragstart', e => e.preventDefault(), {capture:true});
  document.addEventListener('copy', e => e.preventDefault(), {capture:true});
  document.addEventListener('cut', e => e.preventDefault(), {capture:true});
  document.addEventListener('keydown', e => {
    const key = String(e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && blockedKeys.has(key)) { e.preventDefault(); e.stopPropagation(); return false; }
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['i','j','c'].includes(key))) { e.preventDefault(); e.stopPropagation(); return false; }
  }, {capture:true});
  document.addEventListener('dragover', e => e.preventDefault(), {capture:true});
  window.addEventListener('offline', () => {
    const ov=document.getElementById('appProtectionOverlay');
    const title=document.getElementById('appProtectionTitle');
    const msg=document.getElementById('appProtectionMessage');
    if(ov){ title.textContent='No Internet Connection'; msg.textContent='Please check your internet connection and try again.'; ov.classList.add('show'); ov.setAttribute('aria-hidden','false'); }
  });
  window.addEventListener('online', () => {
    const ov=document.getElementById('appProtectionOverlay');
    if(ov){ ov.classList.remove('show'); ov.setAttribute('aria-hidden','true'); }
  });
})();
