

/* Embedded from js/admin-script-026.js */

(function(){
 function fix(){['courseCouponsEditor','courseSemesterChoices'].forEach(id=>{const el=document.getElementById(id);if(!el)return;el.style.setProperty('scroll-behavior','auto','important');el.style.setProperty('scroll-snap-type','none','important');});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix,{once:true});else fix();
 window.addEventListener('load',fix,{once:true});
})();


