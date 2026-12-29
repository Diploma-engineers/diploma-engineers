

/* Embedded from js/admin-script-027.js */

(function(){
 'use strict';
 function stabilize(){
  const page=document.getElementById('deCourseCreatePage');
  const form=document.getElementById('courseCreateForm');
  if(!page||!form)return;
  page.style.setProperty('width','100%','important');
  page.style.setProperty('max-width','100%','important');
  page.style.setProperty('min-width','0','important');
  form.style.setProperty('width','100%','important');
  form.style.setProperty('max-width','100%','important');
  form.style.setProperty('min-width','0','important');
  form.style.setProperty('box-sizing','border-box','important');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',stabilize,{once:true});else stabilize();
 window.addEventListener('resize',stabilize,{passive:true});
 // Avoid the browser re-positioning the entire document while dynamic course cards are updated.
 if('scrollRestoration' in history)history.scrollRestoration='manual';
})();


