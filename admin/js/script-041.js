

/* Embedded from js/admin-script-038.js */

(function(){
 const byId=id=>document.getElementById(id);
 function ensureSlider(id,title){
   const el=byId(id); if(!el)return;
   el.style.setProperty('display','flex','important');el.style.setProperty('flex-direction','row','important');el.style.setProperty('flex-wrap','nowrap','important');el.style.setProperty('overflow-x','scroll','important');el.style.setProperty('overflow-y','hidden','important');el.style.setProperty('max-width','100%','important');el.style.setProperty('width','100%','important');el.style.setProperty('min-width','0','important');el.style.setProperty('touch-action','pan-x','important');el.style.setProperty('-webkit-overflow-scrolling','touch','important');
   if(!el.dataset.realSliderReady){el.dataset.realSliderReady='1';
     let startX=0,startLeft=0,active=false;
   }
   let bar=el.previousElementSibling;
   if(!bar||!bar.classList.contains('de-course-slider-controls')){
     bar=document.createElement('div');bar.className='de-course-slider-controls';
     const label=document.createElement('span');label.className='de-slider-label';label.textContent=title+' — swipe or use arrows';bar.appendChild(label);
     const prev=document.createElement('button');prev.type='button';prev.textContent='‹ Previous';prev.setAttribute('aria-label','Previous '+title);
     const next=document.createElement('button');next.type='button';next.textContent='Next ›';next.setAttribute('aria-label','Next '+title);
     prev.addEventListener('click',()=>el.scrollBy({left:-Math.max(160,el.clientWidth*.8),behavior:'auto'}));
     next.addEventListener('click',()=>el.scrollBy({left:Math.max(160,el.clientWidth*.8),behavior:'auto'}));
     bar.append(prev,next);el.parentNode.insertBefore(bar,el);
   }
   // Re-apply fixed width after dynamic coupon/semester rendering.
   Array.from(el.children).forEach(child=>{
     if(id==='courseCouponsEditor'&&(child.classList.contains('course-coupon-option')||child.classList.contains('course-coupon-add-card'))){child.style.setProperty('flex','0 0 175px','important');child.style.setProperty('min-width','175px','important');child.style.setProperty('max-width','175px','important');}
     if(id==='courseSemesterChoices'&&child.tagName==='LABEL'){child.style.setProperty('flex','0 0 135px','important');child.style.setProperty('min-width','135px','important');child.style.setProperty('max-width','135px','important');}
   });
 }
 function refresh(){
   ensureSlider('courseCouponsEditor','Coupon codes');ensureSlider('courseSemesterChoices','Semesters');
   const cb=byId('courseCouponsEditor');if(cb&&typeof window.__renderCourseCouponOptions==='function'&&!cb.dataset.sliderRenderHook){cb.dataset.sliderRenderHook='1';const old=window.__renderCourseCouponOptions;window.__renderCourseCouponOptions=function(){const result=old.apply(this,arguments);setTimeout(()=>ensureSlider('courseCouponsEditor','Coupon codes'),0);return result;};}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh);else refresh();
 const observer=new MutationObserver(()=>refresh());observer.observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('resize',refresh);
})();


