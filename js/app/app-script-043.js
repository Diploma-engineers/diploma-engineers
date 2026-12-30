/* Embedded: js/app/app-script-043.js */
(function(){
 const moved=new Map();
 const labels={1:'1st Semester',2:'2nd Semester'};
 function pageFor(sem){return document.getElementById('sem'+sem)}
 function restoreMoved(sem){const rec=moved.get(sem);if(!rec)return;const {node,parent,next,cls,oldQuickFilter}=rec;node.className=cls;if(parent){if(next&&next.parentNode===parent)parent.insertBefore(node,next);else parent.appendChild(node);}if(rec.kind==='questions')window.__deBranchQuickFilter=oldQuickFilter||'';moved.delete(sem);}
 function restoreAll(){[1,2].forEach(restoreMoved);}
 function showLocal(page,tab){restoreMoved(Number(page.dataset.commonSemester));page.querySelectorAll('[data-sem-hub-panel]').forEach(p=>p.classList.toggle('active',p.dataset.semHubPanel===tab));page.querySelectorAll('[data-sem-hub-tab]').forEach(b=>b.classList.toggle('active',b.dataset.semHubTab===tab));}
 function openEmbedded(page,sem,kind){
  restoreMoved(sem);
  const targetId=kind==='tests'?'testSeriesPage':'importantQuestionsPage';
  const target=document.getElementById(targetId),host=page.querySelector('#deCommonSem'+sem+(kind==='tests'?'Tests':'Questions'));
  if(!target||!host)return;
  page.querySelectorAll('[data-sem-hub-panel]').forEach(p=>p.classList.toggle('active',p.dataset.semHubPanel===kind));
  page.querySelectorAll('[data-sem-hub-tab]').forEach(b=>b.classList.toggle('active',b.dataset.semHubTab===kind));
  moved.set(sem,{node:target,parent:target.parentNode,next:target.nextSibling,cls:target.className,kind,oldQuickFilter:window.__deBranchQuickFilter||''});
  target.classList.remove('page','active-page');host.appendChild(target);host.style.display='block';
  if(kind==='questions')window.__deBranchQuickFilter='Common';
  const subjects=window.__deCommonSemesterSubjects?.(sem)||[];
  if(kind==='tests'){
   window.initEmbeddedTestSeries?.();
   setTimeout(()=>window.openCourseTestSeries?.('Common',labels[sem],'All Subjects',subjects),100);
  }else{
   window.openCourseImportantQuestions?.('Common',labels[sem],'All Subjects',subjects);
  }
  page.scrollIntoView({behavior:'instant',block:'start'});
 }
 document.addEventListener('click',function(e){
  const tab=e.target.closest('[data-sem-hub-tab]');if(tab){const page=tab.closest('.de-common-sem-page');if(!page)return;const sem=Number(page.dataset.commonSemester),kind=tab.dataset.semHubTab;if(kind==='tests'||kind==='questions')openEmbedded(page,sem,kind);else showLocal(page,kind);return;}
  const mat=e.target.closest('[data-common-subject]');if(mat){window.__deOpenCommonSubjectMaterial?.(mat.dataset.commonSubject,mat.dataset.commonType,Number(mat.dataset.commonSem));return;}
  const link=e.target.closest('[data-sem-open-url]');if(link){const url=link.dataset.semOpenUrl;if(url)window.open(url,'_blank','noopener,noreferrer');}
 });
 function setup(){[1,2].forEach(sem=>{const page=pageFor(sem);if(!page)return;window.__deRefreshCommonSemester?.(sem);});}
 const observer=new MutationObserver(()=>{const active=document.querySelector('.page.active-page');if(!active||!active.matches('.de-common-sem-page'))restoreAll();else{const sem=Number(active.dataset.commonSemester);window.__deRefreshCommonSemester?.(sem);}});
 function start(){setup();const app=document.getElementById('app');if(app)observer.observe(app,{attributes:true,subtree:true,attributeFilter:['class']});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 setTimeout(setup,800);setTimeout(setup,1800);
})();
