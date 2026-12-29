

/* Embedded from js/admin-script-022.js */

(function(){
 const ids=[['courseCouponsEditor','Coupon codes'],['courseSemesterChoices','Semesters']];
 function setup(id,title){
  const el=document.getElementById(id);if(!el||!el.parentElement)return;
  // Remove every duplicate bar for this slider, keeping at most one and moving it immediately before the list.
  const all=[...el.parentElement.querySelectorAll(':scope > .de-course-slider-controls')];
  let bar=all.shift()||null;all.forEach(x=>x.remove());
  if(!bar){bar=document.createElement('div');bar.className='de-course-slider-controls';}
  bar.dataset.sliderFor=id;
  if(!bar.querySelector('.de-slider-label')){bar.innerHTML='';const label=document.createElement('span');label.className='de-slider-label';bar.appendChild(label);}
  const label=bar.querySelector('.de-slider-label');label.textContent=title+' · swipe or use arrows';
  let prev=bar.querySelector('[data-slider-prev]'),next=bar.querySelector('[data-slider-next]');
  if(!prev){prev=document.createElement('button');prev.type='button';prev.dataset.sliderPrev='1';prev.textContent='‹ Prev';prev.setAttribute('aria-label','Previous '+title);bar.appendChild(prev);}
  if(!next){next=document.createElement('button');next.type='button';next.dataset.sliderNext='1';next.textContent='Next ›';next.setAttribute('aria-label','Next '+title);bar.appendChild(next);}
  prev.onclick=()=>el.scrollBy({left:-Math.max(145,el.clientWidth*.75),behavior:'smooth'});
  next.onclick=()=>el.scrollBy({left:Math.max(145,el.clientWidth*.75),behavior:'smooth'});
  if(el.previousElementSibling!==bar)el.parentElement.insertBefore(bar,el);
  el.style.setProperty('scrollbar-width','thin','important');
  if(!el.dataset.finalDragSlider){el.dataset.finalDragSlider='1';let down=false,start=0,left=0,moved=false;el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;down=true;start=e.clientX;left=el.scrollLeft;moved=false;},{passive:true});el.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-start;if(Math.abs(dx)>5)moved=true;if(moved)el.scrollLeft=left-dx;},{passive:true});['pointerup','pointercancel','pointerleave'].forEach(t=>el.addEventListener(t,()=>down=false,{passive:true}));}
  [...el.children].forEach(c=>{if(id==='courseCouponsEditor'&&(c.classList.contains('course-coupon-option')||c.classList.contains('course-coupon-add-card'))){c.style.setProperty('flex','0 0 145px','important');c.style.setProperty('width','145px','important');c.style.setProperty('min-width','145px','important');c.style.setProperty('max-width','145px','important');c.style.setProperty('writing-mode','horizontal-tb','important');}else if(id==='courseSemesterChoices'&&c.tagName==='LABEL'){c.style.setProperty('flex','0 0 125px','important');c.style.setProperty('width','125px','important');c.style.setProperty('min-width','125px','important');c.style.setProperty('max-width','125px','important');}});
 }
 let busy=false;function apply(){if(busy)return;busy=true;try{ids.forEach(([id,title])=>setup(id,title));}finally{busy=false;}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
 let queued=false;const ob=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply();});});ob.observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('resize',apply,{passive:true});
})();


