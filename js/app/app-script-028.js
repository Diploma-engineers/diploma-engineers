/* Embedded: js/app/app-script-028.js */
(function(){
  if(window.__deExploreClickIsolationFix)return;
  window.__deExploreClickIsolationFix=true;
  document.addEventListener('click',function(e){
    const detail=e.target && e.target.closest ? e.target.closest('#deFirebaseCourseDetail') : null;
    if(!detail)return;
    // Header icons and Course Content controls are handled by their dedicated
    // earlier capture listeners. Any other click (including description)
    // must not leak to app-wide handlers that accidentally open Profile.
    const allowed=e.target.closest('#deFirebaseCourseDetail .de-course-profile, #deFirebaseCourseDetail .de-course-bell, #deFirebaseCourseDetail .de-course-coins, #deFirebaseCourseDetail .de-course-streak, #deFirebaseCourseDetail [data-fcd-tab="content"], #deFirebaseCourseDetail #deFcdOpenContent, #deFirebaseCourseDetail #deFcdBack, #deFirebaseCourseDetail #deFcdBuy, #deFirebaseCourseDetail #deFcdPrice, #deFirebaseCourseDetail #deFcdShareText, #deFirebaseCourseDetail a');
    if(allowed)return;
    e.stopPropagation();
  },true);
})();
