/* Embedded: js/app/app-script-004.js */
(function(){
  let activeCourseFilter = 'all';
  window.__deBranchQuickFilter = '';

  function courseMatchesFilter(card, filter){
    if(filter === 'all') return true;
    const text = (card.dataset.courseSearch || '').toLowerCase();
    if(filter === 'year2') return text.includes('year 2') || text.includes('2nd');
    if(filter === 'year3') return text.includes('year 3') || text.includes('3rd');
    return text.includes(filter);
  }

  function applyCourseFilters(){
    const input = document.getElementById('courseSearchInput');
    const query = (input ? input.value : '').trim().toLowerCase();
    const cards = document.querySelectorAll('#coursePage .course-card');
    let visible = 0;

    cards.forEach(card=>{
      const text = (card.dataset.courseSearch || card.textContent || '').toLowerCase();
      const quickBranch = String(window.__deBranchQuickFilter || '').toLowerCase();
      const branchQuickMatch = !quickBranch || text.includes(quickBranch) || /common branch|common course|all branches/.test(text);
      const okSearch = !query || text.includes(query) || (quickBranch && branchQuickMatch);
      const okFilter = courseMatchesFilter(card, activeCourseFilter);
      const show = okSearch && okFilter && branchQuickMatch;
      card.classList.toggle('course-hidden', !show);
      if(show) visible++;
    });

    const empty = document.getElementById('courseNoResults');
    if(empty) empty.classList.toggle('show', visible === 0);
  }

  window.toggleCourseFilters = function(){
    const panel = document.getElementById('courseFilterPanel');
    const btn = document.getElementById('courseFilterBtn');
    if(!panel || !btn) return;
    panel.classList.toggle('show');
    btn.classList.toggle('active', panel.classList.contains('show'));
  };

  document.addEventListener('DOMContentLoaded', function(){
    const input = document.getElementById('courseSearchInput');
    if(input) input.addEventListener('input', applyCourseFilters);

    document.querySelectorAll('.course-filter-chip').forEach(chip=>{
      chip.addEventListener('click', function(){
        document.querySelectorAll('.course-filter-chip').forEach(x=>x.classList.remove('active'));
        this.classList.add('active');
        activeCourseFilter = this.dataset.filter || 'all';
        applyCourseFilters();
      });
    });

    applyCourseFilters();
  });

  // Re-apply after the app navigates back to Course Page.
  const oldNavigateTo = window.navigateTo;
  if(typeof oldNavigateTo === 'function'){
    window.navigateTo = function(target){
      const result = oldNavigateTo.apply(this, arguments);
      if(target === 'coursePage') setTimeout(applyCourseFilters, 30);
      return result;
    };
  }
})();
