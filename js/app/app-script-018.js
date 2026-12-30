/* Embedded: js/app/app-script-018.js */
(function(){
 const box=document.getElementById('deQrInlinePreview'); if(!box)return;
 const preview=box.querySelector('img'); const close=()=>{box.classList.remove('is-open');box.setAttribute('aria-hidden','true');preview.removeAttribute('src');};
 document.addEventListener('click',function(e){
   const img=e.target.closest('img'); if(!img)return;
   const src=img.currentSrc||img.src||'';
   const looksQr=img.classList.contains('payment-qr') || /qr/i.test((img.alt||'')+' '+(img.className||'')+' '+src) || /paymentOverlay/.test(img.closest('#paymentOverlay')?.id||'');
   if(!looksQr || !src)return;
   e.preventDefault(); e.stopPropagation(); preview.src=src; box.classList.add('is-open');box.setAttribute('aria-hidden','false');
 },true);
 box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.de-qr-preview-close'))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('is-open')){e.preventDefault();close();}});
 const payment=document.getElementById('paymentOverlay');
 if(payment){new MutationObserver(()=>{const hidden=payment.getAttribute('aria-hidden')==='true'||getComputedStyle(payment).display==='none';if(hidden&&box.classList.contains('is-open'))close();}).observe(payment,{attributes:true,attributeFilter:['aria-hidden','style','class']});}
})();
