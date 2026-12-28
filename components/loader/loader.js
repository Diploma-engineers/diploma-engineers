export function finishSharedLoader(){
  const el=document.getElementById('deSharedLoader');
  if(!el)return;
  el.classList.add('is-hidden');
  window.setTimeout(()=>el.remove(),420);
}
