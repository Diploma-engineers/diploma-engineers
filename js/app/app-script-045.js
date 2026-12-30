/* Embedded: js/app/app-script-045.js */
(function(){
  'use strict';
  const normalize = value => String(value || '').replace(/\s+/g,' ').trim().toLowerCase();
  const buttonPattern = /^(track payment|payment tracking|view payment tracking|track my payment)$/i;
  const cardMarkers = [
    'payment verification tracking',
    'payment details / tracking id',
    'payment request submitted',
    'admin verification'
  ];
  function removePaymentTracking(root){
    if(!root || root.nodeType !== 1) return;
    const all = [root, ...root.querySelectorAll('*')];
    for(const el of all){
      if(!el.isConnected) continue;
      const text = normalize(el.innerText || el.textContent);
      const aria = normalize(el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title')));
      const isTrackButton = (el.matches('button,a,[role="button"]') && (buttonPattern.test(text) || buttonPattern.test(aria)));
      if(isTrackButton){
        const holder = el.closest('a,button,[role="button"]');
        if(holder) holder.remove();
        continue;
      }
      const hasTrackingHeader = cardMarkers.some(marker => text.includes(marker));
      const hasTrackingId = text.includes('tracking id') && text.includes('payment verification');
      if(hasTrackingHeader || hasTrackingId){
        let box = el;
        for(let i=0;i<7 && box.parentElement;i++){
          const p = box.parentElement;
          const cls = normalize(p.className);
          const role = normalize(p.getAttribute && p.getAttribute('role'));
          if(role === 'dialog' || /modal|payment.*(card|track|verify)|(?:card|panel|popup).*payment/.test(cls)) { box=p; break; }
          if(p === document.body || p === document.documentElement) break;
          if(normalize(p.innerText || p.textContent).length > 4500) break;
          box=p;
        }
        if(box && box !== document.body && box !== document.documentElement) box.remove();
      }
    }
  }
  function run(){
    removePaymentTracking(document.body);
    // Remove old payment-tracking routes/anchors without touching Buy or Cashfree checkout.
    document.querySelectorAll('a,button,[role="button"]').forEach(el=>{
      const label=normalize((el.innerText||el.textContent)+' '+(el.getAttribute('aria-label')||'')+' '+(el.getAttribute('title')||''));
      if(buttonPattern.test(label)) el.remove();
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run,{once:true}); else run();
  const observer=new MutationObserver(records=>{
    for(const record of records){
      for(const node of record.addedNodes){
        if(node.nodeType===1) removePaymentTracking(node);
      }
    }
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
  // Some legacy app modules render their payment status after Firebase auth resolves.
  let passes=0; const timer=setInterval(()=>{run();if(++passes>=20)clearInterval(timer);},500);
})();
