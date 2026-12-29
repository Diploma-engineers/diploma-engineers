
(function(){
 'use strict';
 function init(){
  const form=document.getElementById('courseCreateForm');if(!form||form.dataset.deDescriptionReady==='1')return;
  const $=id=>document.getElementById(id),title=$('courseTitle'),desc=$('courseDescription'),preview=$('deCourseDescriptionPreview'),make=$('deAutoCourseDescription'),reset=$('deResetCourseDescription');
  if(!title||!desc||!preview||!make)return;form.dataset.deDescriptionReady='1';let manual=false,generated='';
  const clean=v=>String(v||'').replace(/\s+/g,' ').trim();
  function selectedSubjects(){
   const box=$('courseSubjects');let values=[];
   if(box&&box.value)values=box.value.split(/[\n,;]+/).map(clean).filter(Boolean);
   if(!values.length&&box?.dataset?.subjectsBySemester){try{const m=JSON.parse(box.dataset.subjectsBySemester);values=Object.values(m).flat().map(clean).filter(Boolean)}catch{}}
   if(!values.length){document.querySelectorAll('#courseSubjectChoices input:checked').forEach(x=>{const t=x.closest('label')?.innerText||x.value;values.push(clean(t));});}
   return [...new Set(values)].slice(0,18);
  }
  function selectedSemesters(){const a=[...document.querySelectorAll('#courseSemesterChoices input:checked')].map(x=>clean(x.value||x.closest('label')?.innerText)).filter(Boolean);return a.length?a.join(', '):clean($('courseSemester')?.value)||'All Semesters';}
  function generate(){
   const name=clean(title.value)||'Diploma Engineering Course',branch=clean($('courseCategory')?.value)||'All Branches',sem=selectedSemesters(),subjects=selectedSubjects();
   const items=[...document.querySelectorAll('#courseItemsEditor .course-item-card')];
   const videoCount=items.filter(x=>x.querySelector('[data-field="type"]')?.value==='video').length;
   const pdfCount=items.filter(x=>x.querySelector('[data-field="type"]')?.value==='pdf').length;
   const audience=branch==='Common'?'Diploma Engineering students from all branches':branch+' diploma students';
   const subjectLine=subjects.length?subjects.map(x=>'• '+x).join('\n'):'• Core subjects selected for this course';
   const resourceLines=[];if(videoCount)resourceLines.push('• '+videoCount+' video lesson(s)');if(pdfCount)resourceLines.push('• '+pdfCount+' PDF / study resource(s)');
   const benefits=['• Understand important concepts in a clear, structured way','• Strengthen subject knowledge with focused learning','• Revise important topics and prepare more confidently for examinations','• Learn at your own pace and revisit the available resources'];
   const text=`${name}\n\nBuild your knowledge. Strengthen your concepts. Move one step closer to your engineering goals.\n\n📘 WHAT YOU WILL GET\n${subjectLine}${resourceLines.length?'\n'+resourceLines.join('\n'):'\n• Organised learning resources and course content as they are added'}\n• Course access for: ${sem}\n\n🎯 WHO IS THIS COURSE FOR?\n• ${audience}\n• Students who want to improve their fundamentals and subject understanding\n• Learners preparing for semester examinations, practical learning and academic growth\n\n🚀 WHAT YOU WILL ACHIEVE\n${benefits.join('\n')}\n\n💡 LEARNING MOTIVATION\nEvery expert engineer was once a beginner. Stay consistent, practise every day and keep learning — your hard work today builds your success tomorrow.\n\nStart learning with Diploma Engineers and take your next step towards success!`;
   return text;
  }
  function sync(){const val=desc.value||'';preview.textContent=val.trim()||'Your course description preview will appear here.';}
  function create(force){if(manual&&!force)return;generated=generate();desc.value=generated;sync();}
  make.addEventListener('click',()=>{manual=false;create(true);});
  reset?.addEventListener('click',()=>{manual=false;create(true);});
  desc.addEventListener('input',()=>{manual=desc.value!==generated;sync();});
  [title,$('courseCategory'),$('courseSemester'),$('courseSubjects'),$('courseItemsEditor')].forEach(el=>{if(!el)return;el.addEventListener('input',()=>create(false));el.addEventListener('change',()=>create(false));});
  $('courseSubjectChoices')?.addEventListener('change',()=>create(false));$('courseSemesterChoices')?.addEventListener('change',()=>create(false));
  const originalReset=window.resetForm;if(typeof originalReset==='function'&&!originalReset.__deDescWrapped){window.resetForm=function(...args){const r=originalReset.apply(this,args);manual=false;setTimeout(()=>{create(true);},80);return r;};window.resetForm.__deDescWrapped=true;}
  create(true);sync();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 const observer=new MutationObserver(()=>{const f=document.getElementById('courseCreateForm');if(f&&f.dataset.deDescriptionReady!=='1')init();});observer.observe(document.documentElement,{childList:true,subtree:true});
})();
