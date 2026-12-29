

/* Embedded from js/admin-script-021.js */

(function(){
  // Ensure mobile/browser back controls always navigate within the admin course pages first.
  let lastCoursePage = 'home';
  const valid = ['home','approval','coupon','create'];
  window.addEventListener('popstate', function(e){
    const p = e.state && e.state.deCoursePage;
    if (valid.includes(p)) lastCoursePage = p;
  });
  document.addEventListener('click', function(e){
    const b = e.target && e.target.closest && e.target.closest('.de-course-page-back');
    if (b) { lastCoursePage = 'home'; }
  }, true);
})();


