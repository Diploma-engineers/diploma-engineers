/* Embedded: js/app/app-script-013.js */
(function(){
  'use strict';
  const tabs = ['homePage','notesPage','booksPage','coursePage','feedbackPage'];
  let startX=0, startY=0, startTime=0, startPage='', tracking=false, suppressClickUntil=0;
  const ignoreSelector = 'input,textarea,select,button,a,[contenteditable="true"],.bottom-nav,.navbar,.feedback-viewport,.feedback-track,.latest-books-rail,.books-grid,.de-tr-leaderboard-track,.course-grid,.horizontal-scroll,.carousel,.swiper,.no-swipe';
  function activePage(){const p=document.querySelector('.page.active-page');return p&&tabs.includes(p.id)?p.id:'';}
  function canSwipeFrom(target){
    if(!target || !target.closest) return false;
    if(target.closest(ignoreSelector)) return false;
    const page=target.closest('.page');
    return !!(page && page.classList.contains('active-page') && tabs.includes(page.id));
  }
  document.addEventListener('touchstart',function(e){
    if(!e.touches || e.touches.length!==1){tracking=false;return;}
    const t=e.target;
    if(!canSwipeFrom(t)){tracking=false;return;}
    const touch=e.touches[0]; startX=touch.clientX; startY=touch.clientY; startTime=Date.now(); startPage=activePage(); tracking=!!startPage;
  },{passive:true,capture:true});
  document.addEventListener('touchmove',function(e){
    if(!tracking || !e.touches || e.touches.length!==1) return;
    const touch=e.touches[0];
    if(Math.abs(touch.clientY-startY)>Math.abs(touch.clientX-startX)*1.15) tracking=false;
  },{passive:true,capture:true});
  document.addEventListener('touchend',function(e){
    if(!tracking){return;} tracking=false;
    const touch=e.changedTouches&&e.changedTouches[0]; if(!touch) return;
    const dx=touch.clientX-startX, dy=touch.clientY-startY, dt=Date.now()-startTime;
    if(Math.abs(dx)<75 || Math.abs(dy)>85 || dt>900 || Math.abs(dx)<Math.abs(dy)*1.25) return;
    const current=activePage(); if(!current || current!==startPage) return;
    const index=tabs.indexOf(current); const nextIndex=dx<0?index+1:index-1;
    if(nextIndex<0 || nextIndex>=tabs.length) return;
    if(typeof window.navigateTo!=='function') return;
    suppressClickUntil=Date.now()+500;
    window.navigateTo(tabs[nextIndex]);
  },{passive:true,capture:true});
  // Prevent a swipe ending on a clickable card from accidentally activating that card.
  document.addEventListener('click',function(e){
    if(Date.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();suppressClickUntil=0;}
  },true);
  // Add accessible descriptions to the bottom navigation controls.
  const labels={homePage:'Home',notesPage:'Branch',booksPage:'Books',coursePage:'Courses',feedbackPage:'Feedback'};
  Object.keys(labels).forEach(id=>{const b=document.getElementById('tab-'+id);if(b)b.setAttribute('aria-label',labels[id]+' tab. Swipe left or right to change tabs.');});
})();
