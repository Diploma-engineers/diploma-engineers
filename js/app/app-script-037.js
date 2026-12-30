/* Embedded: js/app/app-script-037.js */
(function(){
 const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const norm=s=>String(s??'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
 function getImage(c){return c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||c.coverImage||c.coverUrl||'';}
 function courseBranch(c){return String(c.branch||c.branchName||c.department||c.category||c.courseBranch||'').trim();}
 function courseTitle(c){return String(c.title||c.name||c.courseName||'Course').trim();}
 function matchesBranch(c,studentBranch){
  const target=norm(studentBranch);if(!target)return false;
  const values=[c.branch,c.branchName,c.department,c.category,c.courseBranch].map(norm).filter(Boolean);
  return values.some(v=>v===target||v.includes(target)||target.includes(v));
 }
 function selectCourse(entries,predicate,excludeIds=[]){
  const matches=entries.filter(([id,c])=>!excludeIds.includes(id)&&c&&typeof c==='object'&&getImage(c)&&predicate(c));
  matches.sort((a,b)=>courseTitle(a[1]).localeCompare(courseTitle(b[1])));
  return matches[0]||null;
 }
 function cardHTML(item,rank,label){
  const [id,c]=item;const img=esc(getImage(c));const title=esc(courseTitle(c));
  return `<button type="button" class="de-student-choice-card" data-student-choice-course="${esc(id)}" aria-label="Rank ${rank}: ${title}"><span class="de-student-choice-rank rank-${rank}">${rank}</span><img src="${img}" alt="${title}" loading="lazy" draggable="false"></button>`;
 }
 window.renderStudentChoiceCourses=function(){
  const track=document.getElementById('deStudentChoiceTrack');if(!track)return;
  const catalog=window.__deAdminCourseCatalog||{};
  const entries=Object.entries(catalog).filter(([id,c])=>id&&c&&typeof c==='object');
  const selected=[];
  // Rank 1: show the First Semester course, regardless of branch.
  const semesterValue=c=>String(c.semester??c.semesterName??c.sem??c.courseSemester??c.term??'').trim();
  const hasSemester=(c,n)=>{
   const rawSemester=semesterValue(c);
   if(/^\d+$/.test(rawSemester)&&Number(rawSemester)===n)return true;
   const values=[rawSemester,c.title,c.name,c.courseName,c.description].map(norm).filter(Boolean);
   const patterns=n===1?/(^|\b)(1|1st|first)(\b|$).*semester|semester.*(^|\b)(1|1st|first)(\b|$)/:
    n===3?/(^|\b)(3|3rd|third)(\b|$).*semester|semester.*(^|\b)(3|3rd|third)(\b|$)/:'';
   return !!patterns&&values.some(v=>patterns.test(v));
  };
  const firstSemester=selectCourse(entries,c=>hasSemester(c,1));
  if(firstSemester)selected.push({item:firstSemester,rank:1});

  const studentBranch=String(window.__deStudentBranch||window.currentProfile?.branch||window.currentProfile?.branchName||'').trim();
  const used=selected.map(x=>x.item[0]);
  const ownBranch=entries.filter(([id,c])=>!used.includes(id)&&getImage(c)&&matchesBranch(c,studentBranch));
  ownBranch.sort((a,b)=>courseTitle(a[1]).localeCompare(courseTitle(b[1])));

  // Rank 2: the signed-in student's own branch course.
  if(ownBranch.length&&selected.length<2){selected.push({item:ownBranch[0],rank:2});used.push(ownBranch[0][0]);}

  // Rank 3: prefer the same branch's 3rd Semester / 3rd Year course.
  const thirdBranch=entries.filter(([id,c])=>!used.includes(id)&&getImage(c)&&matchesBranch(c,studentBranch)&&(
   hasSemester(c,3)||Number(c.year??c.courseYear??c.studyYear)===3||/(3rd|third)\s*year/.test(norm([c.title,c.name,c.courseName,c.description,c.year,c.courseYear,c.studyYear].join(' ')))
  ));
  thirdBranch.sort((a,b)=>courseTitle(a[1]).localeCompare(courseTitle(b[1])));
  if(thirdBranch.length&&selected.length<3){selected.push({item:thirdBranch[0],rank:3});used.push(thirdBranch[0][0]);}

  const fallbacks=[
   {label:'Civil Engineering',test:c=>/(civil)/.test(norm([courseBranch(c),courseTitle(c)].join(' ')))},
   {label:'Computer Science Engineering',test:c=>/(computer science|computer engineering|\bcse\b|\bcs\b)/.test(norm([courseBranch(c),courseTitle(c)].join(' ')))}
  ];
  for(const fallback of fallbacks){
   if(selected.length>=3)break;
   const item=selectCourse(entries,fallback.test,used);
   if(item){selected.push({item,rank:selected.length+1});used.push(item[0]);}
  }
  // If fallback branches are unavailable, use any other published course to avoid blank slots.
  while(selected.length<3){
   const item=selectCourse(entries,()=>true,used);if(!item)break;
   selected.push({item,rank:selected.length+1});used.push(item[0]);
  }
  if(!selected.length){track.innerHTML='<div class="de-student-choice-loading">Students’ Choice courses will appear here when published courses with thumbnails are available.</div>';return;}
  track.innerHTML=selected.map(x=>cardHTML(x.item,x.rank)).join('');
  const windowEl=document.getElementById('deStudentChoiceWindow');
  if(windowEl&&!windowEl.dataset.dragBound){
   windowEl.dataset.dragBound='1';let down=false,startX=0,startScroll=0,moved=false;
   windowEl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;down=true;moved=false;startX=e.clientX;startScroll=windowEl.scrollLeft;});
   windowEl.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-startX;if(Math.abs(dx)>5)moved=true;if(moved)windowEl.scrollLeft=startScroll-dx;});
   const stopDrag=()=>{down=false;};windowEl.addEventListener('pointerup',stopDrag);windowEl.addEventListener('pointercancel',stopDrag);windowEl.addEventListener('pointerleave',stopDrag);
   windowEl.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
  }
  track.querySelectorAll('[data-student-choice-course]').forEach(btn=>btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();const id=String(btn.getAttribute('data-student-choice-course')||'');
   if(id&&typeof window.openFirebaseCourseDetails==='function')window.openFirebaseCourseDetails(id);else if(id)window.__dePendingCourseId=id;
  }));
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>window.renderStudentChoiceCourses(),{once:true});
 else window.renderStudentChoiceCourses();
})();
