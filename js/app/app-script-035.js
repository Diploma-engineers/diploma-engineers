/* Embedded: js/app/app-script-035.js */
(function(){
 const branchNames={civil:'Civil Engineering',computer:'Computer Science',electrical:'Electrical Engineering',electronics:'Electronics Engineering',mechanical:'Mechanical Engineering',it:'Information Technology',agricultural:'Agriculture Engineering'};
 const pageIds={courses:'coursePage',questions:'importantQuestionsPage',tests:'testSeriesPage'};
 let inlineHost=null, movedPage=null, originalParent=null, originalNext=null, originalClass='', currentAction=null;
 function ensure(){const branch=document.getElementById('deBranchMaterialPage');if(!branch)return;const wrap=branch.querySelector('.de-bm-wrap');if(!wrap)return;
  if(!inlineHost){inlineHost=document.createElement('section');inlineHost.id='deBranchInlineContent';inlineHost.style.cssText='display:none;width:100%;margin:8px 0 20px;';wrap.appendChild(inlineHost);}
  const tabs=branch.querySelector('.de-bm-tabs');if(!tabs||tabs.querySelector('.de-bm-quicklink'))return;
  const buttons=[['courses','Courses','fa-graduation-cap'],['questions','Important Questions','fa-circle-question'],['tests','Test Series','fa-clipboard-check']];
  buttons.forEach(([action,label,icon])=>{const b=document.createElement('button');b.type='button';b.className='de-bm-quicklink';b.dataset.branchAction=action;b.innerHTML='<i class="fas '+icon+'"></i> '+label;tabs.appendChild(b);});
  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-branch-action]');if(!b)return;e.preventDefault();e.stopPropagation();showInline(b.dataset.branchAction);},true);
 }
 function restoreMoved(){if(movedPage){movedPage.className=originalClass; if(originalParent){if(originalNext&&originalNext.parentNode===originalParent)originalParent.insertBefore(movedPage,originalNext);else originalParent.appendChild(movedPage);}} movedPage=null; originalParent=null; originalNext=null; if(inlineHost){inlineHost.innerHTML='';inlineHost.style.display='none';} currentAction=null;}
 function showInline(action){ensure();
  /* Re-clicking the active section button refreshes that section to its own root folder list.
     Keep the selected Branch section open; do not navigate back to the Branch/Semester home. */
  if(currentAction===action && movedPage){
   /* Re-clicking an active quick button is an in-section Back-to-root action.
      Keep the current Branch page visible and reset only the selected section's
      folder navigation to its semester/subject list (never the Branch home). */
   const branch=window.branchNameQuickLinks||branchNames[window.activeBranchForQuickLinks||'civil']||'';
   window.__deBranchQuickFilter=branch;
   if(action==='questions'){
    const search=document.getElementById('iqAppSearch');
    if(search)search.value='';
    if(typeof window.iqResetEmbeddedRoot==='function')window.iqResetEmbeddedRoot();
    else if(search)search.dispatchEvent(new Event('input',{bubbles:true}));
   }else if(action==='tests'){
    if(typeof window.deTsResetEmbeddedRoot==='function')window.deTsResetEmbeddedRoot();
    else if(typeof window.deTsResetPath==='function')window.deTsResetPath();
   }else if(action==='courses'){
    const search=document.getElementById('courseSearchInput');
    if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}
    const root=document.querySelector('#coursePage [data-course-root],#coursePage .course-list-root');
    if(root)root.scrollIntoView({behavior:'smooth',block:'start'});
   }
   const page=document.getElementById(pageIds[action]);
   if(page)page.scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  document.querySelectorAll('#deBranchMaterialPage .de-bm-quicklink').forEach(b=>b.classList.toggle('active',b.dataset.branchAction===action));document.querySelectorAll('#deBranchMaterialPage .de-bm-tab').forEach(b=>b.classList.remove('active'));const key=window.activeBranchForQuickLinks||'civil';const branch=window.branchNameQuickLinks||branchNames[key]||key.replace(/_/g,' ');window.__deBranchQuickFilter=branch;
  restoreMoved(); document.querySelectorAll('#deBranchMaterialPage .de-bm-panel').forEach(p=>p.classList.remove('active'));
  const target=document.getElementById(pageIds[action]);if(!target)return;
  currentAction=action;
  originalParent=target.parentNode;originalNext=target.nextSibling;originalClass=target.className;movedPage=target;
  target.classList.remove('page','active-page');inlineHost.appendChild(target);inlineHost.style.display='block';
  document.getElementById('deBmSemesterContent')?.closest('.de-bm-panel')?.classList.remove('active');
  const input=target.querySelector(action==='courses'?'#courseSearchInput':action==='questions'?'#iqAppSearch':'#deTsSearch');
  if(action==='tests'){
    // Keep the selected branch separate from the visible search field.
    window.__deBranchQuickFilter=branch;
    if(input){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}
    if(typeof window.initEmbeddedTestSeries==='function')window.initEmbeddedTestSeries();
  }else if(input){input.value=branch;input.dispatchEvent(new Event('input',{bubbles:true}));}
  target.scrollIntoView({behavior:'smooth',block:'start'});
 }
 document.addEventListener('click',e=>{const tab=e.target.closest('[data-de-bm-tab]');if(tab&&tab.closest('#deBranchMaterialPage')){document.querySelectorAll('#deBranchMaterialPage .de-bm-quicklink').forEach(b=>b.classList.remove('active'));restoreMoved();}},true);
 const navObserver=new MutationObserver(()=>{const active=document.querySelector('.page.active-page');if(!active||active.id!=='deBranchMaterialPage')restoreMoved();});
 function initObserver(){const app=document.getElementById('app');if(app)navObserver.observe(app,{attributes:true,subtree:true,attributeFilter:['class']});}
 document.addEventListener('DOMContentLoaded',()=>{ensure();initObserver();});setTimeout(ensure,500);setTimeout(ensure,1500);
 window.openBranchQuickPage=showInline;
 window.resetBranchQuickLinks=function(){restoreMoved();document.querySelectorAll('#deBranchMaterialPage .de-bm-quicklink').forEach(b=>b.classList.remove('active'));document.querySelectorAll('#deBranchMaterialPage .de-bm-tab').forEach(b=>b.classList.remove('active'));const sem=document.querySelector('#deBranchMaterialPage [data-de-bm-tab=\"semester\"]');if(sem)sem.classList.add('active');document.querySelectorAll('#deBranchMaterialPage .de-bm-panel').forEach(p=>p.classList.remove('active'));document.querySelector('#deBranchMaterialPage [data-de-bm-panel=\"semester\"]')?.classList.add('active');};
})();
