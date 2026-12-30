/* Embedded: js/app/app-script-036.js */
(function(){
  function openHomeTests(){
    window.__deBranchQuickFilter='';
    if(typeof window.deTsResetEmbeddedRoot==='function')window.deTsResetEmbeddedRoot();
    if(typeof window.navigateTo==='function')window.navigateTo('testSeriesPage');
    // The page router starts the Firebase request; this second pass refreshes
    // the view after the page is mounted, avoiding a blank first render.
    setTimeout(function(){
      var page=document.getElementById('testSeriesPage');
      if(page){page.classList.add('active-page');}
      if(typeof window.initEmbeddedTestSeries==='function')window.initEmbeddedTestSeries();
    },180);
  }
  window.openHomeTestSeries=openHomeTests;

  // Home dashboard Test Series tile: use one reliable entry point.
  document.addEventListener('click',function(e){
    var card=e.target.closest('.card-box');
    if(!card)return;
    var label=(card.querySelector('p')?.textContent||'').trim().toLowerCase();
    if(label==='test series'){
      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      openHomeTests();
    }
  },true);

  // Branch page: make sure the Test Series quick button exists and its click
  // opens the existing branch-filtered inline view (not the Home root view).
  function ensureBranchTestButton(){
    var branch=document.getElementById('deBranchMaterialPage');
    var tabs=branch?.querySelector('.de-bm-tabs');
    if(!tabs)return;
    if(!tabs.querySelector('[data-branch-action="tests"]')){
      var b=document.createElement('button');
      b.type='button';b.className='de-bm-quicklink';b.dataset.branchAction='tests';
      b.innerHTML='<i class="fas fa-clipboard-check"></i> Test Series';
      tabs.appendChild(b);
    }
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('#deBranchMaterialPage [data-branch-action="tests"]');
    if(!b)return;
    // Existing branch handler performs the inline move and sets the branch filter.
    setTimeout(function(){
      var page=document.getElementById('testSeriesPage');
      var host=document.getElementById('deBranchInlineContent');
      if(page&&host&&host.contains(page)){
        if(typeof window.initEmbeddedTestSeries==='function')window.initEmbeddedTestSeries();
      }
    },220);
  },false);

  document.addEventListener('DOMContentLoaded',ensureBranchTestButton);
  [300,900,1800].forEach(function(ms){setTimeout(ensureBranchTestButton,ms);});
})();
