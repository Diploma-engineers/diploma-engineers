
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getDatabase, ref, get, set, push, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';

const studentConfig={apiKey:'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ',authDomain:'diploma-app-9a378.firebaseapp.com',databaseURL:'https://diploma-app-9a378-default-rtdb.firebaseio.com',projectId:'diploma-app-9a378',storageBucket:'diploma-app-9a378.firebasestorage.app',messagingSenderId:'160233059797',appId:'1:160233059797:web:be38130ed64f8bd0afb95c'};
const catalogConfig={apiKey:'AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo',authDomain:'diplomaengineers-869df.firebaseapp.com',databaseURL:'https://diplomaengineers-869df-default-rtdb.firebaseio.com',projectId:'diplomaengineers-869df',storageBucket:'diplomaengineers-869df.appspot.com',messagingSenderId:'356779436080',appId:'1:356779436080:web:4b28da380e547420d0e5f5'};
let studentApp=getApps().find(a=>a.name==='[DEFAULT]')||null;
let studentAuth=studentApp?getAuth(studentApp):null,studentDb=studentApp?getDatabase(studentApp):null;
function ensureStudentFirebase(){studentApp=studentApp||getApps().find(a=>a.name==='[DEFAULT]')||null;if(!studentApp)studentApp=initializeApp(studentConfig,'deCourseStudentApp');studentAuth=studentAuth||getAuth(studentApp);studentDb=studentDb||getDatabase(studentApp);}
const catalogApp=getApps().find(a=>a.name==='studentCourseCatalog')||getApps().find(a=>a.name==='courseReaderCatalog')||initializeApp(catalogConfig,'studentCourseCatalog');
const catalogDb=getDatabase(catalogApp);
const $=id=>document.getElementById(id), shell=$('deCourseShell');
let signedInUser=null,currentCourseId='',currentCourse=null,currentSemester='',currentFolder='',currentSubject='',currentResourceType='',currentFolderItems=[],currentLessonIndex=0,lastView='browser',loadingToken=0;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Update the reader's top bar synchronously whenever its navigation level changes.
function setReaderTopBar(titleText, subtitleText=''){
 const title=$('deCRTopTitle'), sub=$('deCRTopSub');
 if(title) title.textContent=String(titleText||'Course Content');
 if(sub){sub.textContent=String(subtitleText||'');sub.classList.toggle('decr-hidden',!String(subtitleText||'').trim());}
}
function msg(text,type=''){const el=$('deCRMessage');el.textContent=text;el.className='decr-message'+(type?' '+type:'');el.classList.remove('decr-hidden');$('deCRBrowser').classList.add('decr-hidden');$('deCRPlayer').classList.add('decr-hidden');}
function hideMsg(){$('deCRMessage').classList.add('decr-hidden');}
function openShell(){if(!shell)return; shell.classList.add('de-open');shell.setAttribute('aria-hidden','false');shell.style.display='block';document.body.style.overflow='hidden';}
function closeShell(){if(!shell)return;shell.classList.remove('de-open');shell.setAttribute('aria-hidden','true');shell.style.display='';document.body.style.overflow='';$('deCRMedia')?.replaceChildren();currentCourse=null;currentCourseId='';currentFolderItems=[];lastView='browser';}
window.closeIntegratedCourseReader=closeShell;
async function goBack(){
 // When backing out of video/PDF playback, restore the correct folder/subject title as well as the browser view.
 if(!$('deCRPlayer').classList.contains('decr-hidden')){if(typeof deCRReturnToFolderBrowser==='function'){deCRReturnToFolderBrowser();}else{showBrowser(false);}return;}
 if(currentSubject==='__ALL_PDFS__'){currentSubject='';currentResourceType='';currentFolder='';renderFolders();$('deCRTopTitle').textContent=String(currentCourse?.title||currentCourse?.name||'Course Reader');$('deCRTopSub').textContent='Choose a subject';return;}
 if(currentSubject&&currentResourceType==='pdf'){currentResourceType='';currentFolder='';renderFolders();$('deCRTopTitle').textContent=currentSubject;$('deCRTopSub').textContent='Videos and PDF folder for this subject';return;}
 if(currentSubject){currentSubject='';currentFolder='';currentResourceType='';renderFolders();$('deCRTopTitle').textContent=String(currentCourse?.title||currentCourse?.name||'Course Reader');$('deCRTopSub').textContent='Choose a subject';return;}
 // If this reader was opened from Course Details, return to that exact details page.
 // Directly opened readers instead return to the page from which the reader was launched.
 const __returnDetail=!!window.__deCourseReaderReturnToDetail;
 const __detailId=String(window.__deCourseActiveDetailId||'');
 window.__deCourseReaderReturnToDetail=false;
 closeShell();
 if(__returnDetail && __detailId && typeof window.openFirebaseCourseDetails==='function'){
   window.openFirebaseCourseDetails(__detailId);
   return;
 }
 var __deReturnPage = window.__deCoursePreviousPageId;
 if(!__deReturnPage || !document.getElementById(__deReturnPage)) __deReturnPage='coursePage';
 if(typeof window.navigateTo==='function')window.navigateTo(__deReturnPage,false);
 else {document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active-page',p.id===__deReturnPage));}
}
// Expose the Course Reader's own hierarchical Back handler.
window.deCRGoBack = goBack;
function coursePublished(c){const st=String(c?.status??'').trim().toLowerCase();if(['rejected','draft','pending','unpublished','disabled','inactive'].includes(st))return false;return ['approved','published','live','active'].includes(st)||c?.approved===true||c?.published===true;}
function validAccess(v,courseId=currentCourseId){
if(v===true)return true;if(!v||typeof v!=='object')return false;
const st=String(v.status||v.accessStatus||v.purchaseStatus||'').toLowerCase();
if(['rejected','denied','revoked','blocked','failed','cancelled','canceled','pending'].includes(st))return false;
const yes=x=>x===true||['true','approved','verified','active','granted','success'].includes(String(x??'').toLowerCase());
const ok=yes(v.verified)||yes(v.approved)||yes(v.isApproved)||yes(v.access)||yes(v.hasAccess)||yes(v.accessGranted)||yes(v.paid)||['verified','approved','active','granted','success'].includes(st);
if(!ok)return false;
const explicit=Number(v.expiresAt??v.expiryAt??v.validUntil??v.validityEnd??0)||0;
let start=Number(v.approvedAt??v.approvalAt??v.verifiedAt??v.approvedOn??v.updatedAt??0)||0;
const key='de_course_approval_'+String(signedInUser?.uid||'guest')+'_'+String(courseId||v.courseId||v.purchaseId||'course');
if(!start){try{start=Number(localStorage.getItem(key))||0;if(!start){start=Date.now();localStorage.setItem(key,String(start));}}catch{start=Date.now();}}
return Date.now()<(explicit||start+210*24*60*60*1000);
}
function normalizeSemester(value){let s=String(value??'').trim();if(!s||/^all(\s+semesters?)?$/i.test(s))return 'All Semesters';s=s.replace(/\s+/g,' ');const numeric=s.match(/^(\d+)\s*(?:st|nd|rd|th)?(?:\s+semester)?$/i);if(numeric){const n=Number(numeric[1]),suffix=n===1?'st':n===2?'nd':n===3?'rd':'th';return `${n}${suffix} Semester`;}return s.replace(/\bsemester\b/i,'Semester').replace(/\b([1-9])(?:st|nd|rd|th)\b/i,(_m,n)=>`${n}${Number(n)===1?'st':Number(n)===2?'nd':Number(n)===3?'rd':'th'}`);}
function itemSemester(it){let s=normalizeSemester(it?.semester);if(s==='All Semesters')s=normalizeSemester(currentCourse?.semester);return s||'All Semesters';}
function getItems(){const raw=Array.isArray(currentCourse?.items)?currentCourse.items:(currentCourse?.items&&typeof currentCourse.items==='object'?Object.values(currentCourse.items):Array.isArray(currentCourse?.content)?currentCourse.content:(currentCourse?.content&&typeof currentCourse.content==='object'?Object.values(currentCourse.content):Array.isArray(currentCourse?.resources)?currentCourse.resources:[]));return raw.map((it,i)=>typeof it==='string'?{title:`Resource ${i+1}`,url:it}:it&&typeof it==='object'?it:{title:`Resource ${i+1}`,url:''}).sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0));}
function itemUrl(it){return String(it?.videoUrl||it?.fileUrl||it?.pdfUrl||it?.url||it?.link||it?.contentUrl||it?.downloadUrl||it?.fileLink||it?.youtubeUrl||'').trim();}
function isPdf(it,url=itemUrl(it)){const fields=[it?.type,it?.contentType,it?.mimeType,it?.fileType,it?.resourceType,it?.kind,it?.format,it?.extension,it?.title,it?.name,it?.fileName,it?.filename,it?.originalName].map(v=>String(v??'').toLowerCase()).join(' ');const links=[url,it?.pdfUrl,it?.fileUrl,it?.downloadUrl,it?.fileLink,it?.url,it?.link,it?.contentUrl].map(v=>String(v??'').toLowerCase()).join(' ');if(/application\/pdf|\bpdf\b|\.pdf(?:[?#\s]|$)/i.test(fields+' '+links))return true;return !!(it?.pdfUrl||it?.pdf||it?.isPdf===true||it?.mimeType==='application/pdf')&&!it?.videoUrl&&!it?.youtubeUrl;}
function youtubeEmbed(url){try{const u=new URL(url);let id='';if(u.hostname.includes('youtu.be'))id=u.pathname.split('/').filter(Boolean)[0]||'';else if(u.hostname.includes('youtube.com')||u.hostname.includes('youtube-nocookie.com'))id=u.searchParams.get('v')||((u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)||[])[1]||'');return id?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1`:'';}catch{return '';}}
function vimeoEmbed(url){try{const u=new URL(url);if(!u.hostname.includes('vimeo.com'))return '';const id=u.pathname.split('/').filter(Boolean).pop();return id&&/^\d+$/.test(id)?`https://player.vimeo.com/video/${id}`:'';}catch{return '';}}
function drivePreview(url){try{const u=new URL(url);if(!u.hostname.includes('drive.google.com'))return '';const m=u.pathname.match(/\/file\/d\/([^/]+)/);return m?`https://drive.google.com/file/d/${m[1]}/preview`:'';}catch{return '';}}
function semesters(){const items=getItems();const vals=items.map(itemSemester).filter(Boolean);if(!vals.length)return [normalizeSemester(currentCourse?.semester)];const unique=[...new Set(vals)];const rank=s=>{const m=s.match(/^(\d+)/);return m?Number(m[1]):s==='All Semesters'?0:99;};return unique.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));}
function showCourse(c){currentCourse=c;$('deCRCourseTitle').textContent=c.title||c.name||c.courseName||'Course';const items=getItems();const meta=[c.branch||c.category||'Diploma Engineering',normalizeSemester(c.semester),`${items.length} resource${items.length===1?'':'s'}`].filter(Boolean);$('deCRCourseMeta').innerHTML=meta.map(x=>`<span class="decr-pill">${esc(x)}</span>`).join('')+`<button type="button" class="decr-pill decr-details-button" id="deCRDetailsButton" style="cursor:pointer;border:1px solid #93c5fd;background:#eff6ff;color:#1d4ed8;font-weight:800">Course Details</button>`;document.getElementById('deCRDetailsButton')?.addEventListener('click',()=>{const id=String(currentCourseId||c.id||c.courseId||c.key||'');if(id&&typeof window.openFirebaseCourseDetails==='function')window.openFirebaseCourseDetails(id);else alert('Course details are not available right now.');});currentSemester=semesters()[0]||'All Semesters';currentFolder='';currentSubject='';currentResourceType='';$('deCRBrowser').classList.remove('decr-hidden');$('deCRPlayer').classList.add('decr-hidden');hideMsg();renderSemesters();renderFolders();showCourseValidity(c);}
async function showCourseValidity(c){
  const metaEl=$('deCRCourseMeta');
  const playerValidity=$('deCRPlayerValidity');
  const banner=$('deCRValidityBanner');
  if(metaEl)metaEl.querySelectorAll('.decr-validity-pill').forEach(el=>el.remove());
  const courseId=String(c?.id||c?.courseId||c?.key||currentCourseId||'');
  try{if(typeof ensureStudentFirebase==='function')ensureStudentFirebase();}catch(e){}
  const uid=window.__deStudentAuth?.currentUser?.uid||window.__deSignedInStudent?.uid||signedInUser?.uid||window.__deMainAuth?.currentUser?.uid||'';
  const DAY_MS=86400000;
  const dateLabel=ts=>ts?new Date(ts).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Not recorded';
  const paint=(approved,expiry,missing=false)=>{
    const expired=!!expiry&&Date.now()>=expiry;
    window.__deCourseValidityExpiry=expiry||0;
    const left=expiry?Math.max(0,Math.ceil((expiry-Date.now())/DAY_MS)):null;
    let label=expiry?`Expires on: ${dateLabel(expiry)}`:'This course is valid for 210 days after admin approval.';
    if(expiry)label+=` · ${expired?'EXPIRED':left+' day'+(left===1?'':'s')+' remaining'}`;
    if(metaEl){const badge=document.createElement('span');badge.className='decr-pill decr-validity-pill';badge.style.cssText=`background:${expired?'#fee2e2':'#dcfce7'};color:${expired?'#b91c1c':'#166534'};border-color:${expired?'#fecaca':'#bbf7d0'};font-weight:800;white-space:normal`;badge.textContent=label;metaEl.appendChild(badge);}
    if(playerValidity){playerValidity.textContent=label;playerValidity.classList.toggle('expired',expired);}
    if(banner){banner.classList.toggle('expired',expired);banner.innerHTML=`<strong>${expiry?'Course Expires On: '+dateLabel(expiry):'Course Expiry Date'}</strong><span>${approved?'Approval Date: '+dateLabel(approved):'Approval date will appear after admin approval.'}</span><span class="decr-validity-state">${missing?'Waiting for approval record':expired?'COURSE EXPIRED':expiry?`${left} day${left===1?'':'s'} remaining`:'This course will remain valid for 210 days after admin approval.'}</span>`;}
  };
  if(!courseId){paint(0,0,true);return;}
  try{
    const v=uid&&typeof window.__deCourseGetApprovalRecord==='function'?await window.__deCourseGetApprovalRecord(uid,courseId):null;
    if(currentCourse!==c)return;
    const {approvedAt:approved,expiresAt:expiry}=window.__deCourseRecordDates(v);
    paint(approved,expiry,!(approved&&expiry));
  }catch(e){
    console.warn('[Course validity display]',e);
    if(banner){banner.classList.remove('expired');banner.innerHTML='<strong>Course Expiry Date</strong><span>This course is valid for 210 days after admin approval.</span><span class="decr-validity-state">Your exact expiry date will appear after purchase and admin approval.</span>';}
    if(playerValidity)playerValidity.textContent='Course validity: 210 days after admin approval.';
  }
}

function renderSemesters(){const values=semesters();if(!values.includes(currentSemester))currentSemester=values[0]||'All Semesters';$('deCRSemesterTrack').innerHTML=values.map(v=>`<button type="button" class="decr-sem ${v===currentSemester?'active':''}" data-de-sem="${esc(v)}">${esc(v)}</button>`).join('');$('deCRSemesterTrack').querySelectorAll('[data-de-sem]').forEach(btn=>btn.addEventListener('click',()=>{currentSemester=btn.dataset.deSem;currentFolder='';currentSubject='';currentResourceType='';renderSemesters();renderFolders();}));}
function itemSubject(it){return String(it.subject||it.subjectName||it.subjectTitle||it.folderName||it.module||it.unit||it.section||it.topic||it.folder||'General').trim()||'General';}
function folderGroups(){const map=new Map();getItems().forEach((it,index)=>{if(itemSemester(it)!==currentSemester)return;const subject=itemSubject(it);if(!map.has(subject))map.set(subject,[]);map.get(subject).push({...it,__sourceIndex:index});});return [...map.entries()].map(([name,items])=>({name,items}));}
function itemIsPdf(it){return isPdf(it,itemUrl(it));}
function updateCourseHelpFab(){
 const fab=$('deCRCourseHelpFab'),browser=$('deCRBrowser');
 if(!fab)return;
 const onSubjectRoot=!!browser&&!browser.classList.contains('decr-hidden')&&!currentSubject;
 fab.style.display=onSubjectRoot?'inline-flex':'none';
}
function renderFolders(){
 const groups=folderGroups(); let cards=[];
 if(!currentSubject){
  const all=getItems();
  const pdfs=all.filter(itemIsPdf);
  cards.push(...groups.map(g=>({key:g.name,name:g.name,icon:'📁',count:g.items.length,sub:'Open subject folder'})).filter(g=>g.count>0));
  cards.push({key:'__all_pdfs__',name:'Uploaded PDF Files',icon:'📄',count:pdfs.length,sub:'All branch PDFs • Open original links'});
  cards.push({key:'__course_test_series__',name:'Test Series',icon:'📝',count:1,sub:'Branch-wise subject tests'});
  cards.push({key:'__course_important_questions__',name:'Important Questions',icon:'❓',count:1,sub:'Unit-wise important questions'});
  $('deCRFolderHeading')?.replaceChildren(document.createTextNode('Course Content • Subjects & Resources'));
 }else if(currentSubject==='__ALL_PDFS__'){
  cards=getItems().filter(itemIsPdf).map((it,i)=>({key:`__pdfresource__${it.__sourceIndex}`,name:String(it.title||it.fileName||it.filename||it.name||`PDF File ${i+1}`),icon:'📄',count:1,sub:'Open PDF link',kind:'pdfresource'}));
  $('deCRFolderHeading')?.replaceChildren(document.createTextNode('Uploaded PDF Files'));
 }else{
  const group=groups.find(g=>g.name===currentSubject); const resources=(group?.items||[]);
  cards=resources.map((it,i)=>({key:`__resource__${it.__sourceIndex}`,name:String(it.title||it.fileName||it.filename||it.name||`Resource ${i+1}`),icon:itemIsPdf(it)?'📄':'▶️',count:1,sub:itemIsPdf(it)?'Open PDF file':'Open lesson / resource',kind:'resource'}));
  $('deCRFolderHeading')?.replaceChildren(document.createTextNode(currentSubject+' • Files & Lessons'));
 }
 $('deCRFolderGrid').innerHTML=cards.map(g=>`<button type="button" class="decr-folder" data-de-folder="${esc(g.key)}"><span class="decr-folder-icon">${g.icon}</span><span class="decr-folder-info"><strong>${esc(g.name)}</strong><small>${g.kind==='resource'||g.kind==='pdfresource'?esc(g.sub):`${g.count} item${g.count===1?'':'s'} • ${esc(g.sub)}`}</small></span><span class="decr-chevron">›</span></button>`).join('');
 $('deCRNoFolders').classList.toggle('decr-hidden',cards.length>0);
 $('deCRFolderGrid').querySelectorAll('[data-de-folder]').forEach(btn=>btn.addEventListener('click',()=>openFolder(btn.dataset.deFolder)));
 refreshReaderFolderLocks();
 updateCourseHelpFab();
}
function openFolder(folder){
 if(folder==='__course_notes__'){
  const branch=String(currentCourse?.branch||currentCourse?.branchName||currentCourse?.category||currentCourse?.department||currentCourse?.courseBranch||'').trim();
  const semester=String(currentSemester||currentCourse?.semester||'').trim();
  const subjects=[...new Map(getItems().filter(it=>itemSemester(it)===normalizeSemester(semester)).map(itemSubject).filter(x=>x&&x!=='General').map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()];
  if(typeof window.deOpenCourseNotes==='function')window.deOpenCourseNotes({courseId:String(currentCourseId||''),branch,semester,subjects});
  else alert('Course Notes module is still loading. Please try again.');
  return;
 }
 if(folder==='__all_pdfs__'){
  currentSubject='__ALL_PDFS__';currentResourceType='pdf';currentFolder='PDF Files';renderFolders();
  $('deCRTopTitle').textContent='Uploaded PDF Files';$('deCRTopSub').textContent='Tap a title to open its original Google Drive link';return;
 }
 if(String(folder).startsWith('__pdfresource__')){
  const idx=Number(String(folder).replace('__pdfresource__',''));
  const item=getItems().find(x=>Number(x.__sourceIndex)===idx);
  if(item){const url=safeLink(itemUrl(item));if(url)window.open(url,'_blank','noopener,noreferrer');}
  return;
 }
 if(folder==='__course_test_series__'||folder==='__course_important_questions__'){
  const branch=String(currentCourse?.branch||currentCourse?.branchName||currentCourse?.category||currentCourse?.department||currentCourse?.courseBranch||'').trim();
  const semester=String(currentSemester||currentCourse?.semester||'').trim();
  if(!branch){alert('Course branch could not be detected. Please check the course details and uploaded content.');return;}
  const linkedSubjects=[...new Map(getItems().filter(it=>itemSemester(it)===normalizeSemester(semester)).map(itemSubject).filter(x=>x&&x!=='General').map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()];
   window.__deCourseLinkedContext={courseId:String(currentCourseId||''),semester,subject:'All Subjects',branch,subjects:linkedSubjects,source:'course-content'};
  closeShell();
  if(typeof window.navigateTo==='function')window.navigateTo(folder==='__course_test_series__'?'testSeriesPage':'importantQuestionsPage',true);
  setTimeout(()=>{if(folder==='__course_test_series__'&&typeof window.openCourseTestSeries==='function')window.openCourseTestSeries(branch,semester,'All Subjects',linkedSubjects);if(folder==='__course_important_questions__'&&typeof window.openCourseImportantQuestions==='function')window.openCourseImportantQuestions(branch,semester,'All Subjects',linkedSubjects);},120);
  return;
 }
 const groups=folderGroups();
 // Recovery guard: if the browser has stale subject state after returning from the player,
 // allow a clicked subject folder to be treated as a root subject again.
 if(currentSubject && !String(folder).startsWith('__resource__') && !String(folder).startsWith('__pdfresource__') && folder!=='__all_pdfs__' && folder!=='__course_test_series__' && folder!=='__course_important_questions__'){
  if(groups.some(g=>g.name===folder)){
   currentSubject=''; currentResourceType=''; currentFolder=''; currentFolderItems=[]; currentLessonIndex=0;
  }
 }
 if(!currentSubject){
  const group=groups.find(g=>g.name===folder);if(!group)return;
  currentSubject=group.name;currentResourceType='';currentFolder='';currentFolderItems=[];currentLessonIndex=0;
  renderFolders();$('deCRTopTitle').textContent=group.name;$('deCRTopSub').textContent='Choose a PDF or lesson';
  hideMsg();shell.scrollTo({top:0,behavior:'smooth'});return;
 }
 if(currentSubject==='__ALL_PDFS__')return;
 const group=groups.find(g=>g.name===currentSubject);if(!group)return;
 const match=String(folder).match(/^__resource__(\d+)$/);if(!match)return;
 const sourceIndex=Number(match[1]);const resources=group.items;
 const idx=resources.findIndex(x=>Number(x.__sourceIndex)===sourceIndex);if(idx<0)return;
 window.__deCoursePlayerOrigin='subject';try{history.pushState({__deCourseLayer:'player',courseId:String(currentCourseId||''),folder:currentSubject,index:idx},'',location.href)}catch(e){}currentResourceType=itemIsPdf(resources[idx])?'pdf':'video';currentFolder=currentSubject;currentFolderItems=resources;currentLessonIndex=idx;
 $('deCRActiveFolder').textContent=currentSubject;$('deCRActiveFolderMeta').textContent='';
 $('deCRListTitle').textContent=currentSubject+' • Files & Lessons';renderPlaylist();renderLesson(idx);
 $('deCRTopTitle').textContent=String(resources[idx].title||resources[idx].fileName||currentSubject);$('deCRTopSub').textContent='';
 $('deCRBrowser').classList.add('decr-hidden');$('deCRPlayer').classList.remove('decr-hidden');updateCourseHelpFab();lastView='player';hideMsg();shell.scrollTo({top:0,behavior:'smooth'});
}
function deCRReturnToFolderBrowser(){
  const player=$('deCRPlayer'), browser=$('deCRBrowser'), media=$('deCRMedia');
  if(!player||player.classList.contains('decr-hidden')) return false;
  // Stop playback before changing the reader view.
  if(media){media.querySelectorAll('iframe').forEach(f=>{try{f.src='about:blank'}catch(e){}});media.querySelectorAll('video,audio').forEach(v=>{try{v.pause();v.removeAttribute('src');v.querySelectorAll('source').forEach(x=>x.removeAttribute('src'));v.load()}catch(e){}});}
  player.classList.add('decr-hidden');
  if(browser) browser.classList.remove('decr-hidden');

  // Test-Series-style stack: when a subject card launches the player directly,
  // Back returns to the subject-folder grid so another subject can be opened immediately.
  // If a lesson was launched from inside a subject's resource list, return to that list.
  const origin=String(window.__deCoursePlayerOrigin||'home');
  if(origin==='home'){
    currentSubject='';
    currentResourceType='';
    currentFolder='';
  }else{
    currentResourceType='';
    currentFolder=currentSubject||'';
  }
  currentFolderItems=[];
  currentLessonIndex=0;
  lastView='browser';
  // Paint the title before rendering the folder grid so the header never stays on the video title.
  const __deContentTitle = String(currentSubject || currentCourse?.title || currentCourse?.name || 'Course Content');
  // Update BOTH the reader app bar and the title directly under it; otherwise the
  // previous video title can remain visible after returning to Course Content.
  setReaderTopBar(
    __deContentTitle,
    currentSubject ? 'Videos and PDF folder for this subject' : 'Choose a subject or folder'
  );
  const __dePlayerTitle = $('deCRPlayerTitle');
  if (__dePlayerTitle) __dePlayerTitle.textContent = __deContentTitle;
  const __dePlayerDesc = $('deCRPlayerDesc');
  if (__dePlayerDesc) __dePlayerDesc.textContent = currentSubject ? 'Course Content • ' + currentSubject : 'Choose a subject or folder';
  renderFolders();
  hideMsg();
  try{shell?.scrollTo({top:0,behavior:'smooth'})}catch(e){}
  return true;
}
window.addEventListener('de:course-player-back',()=>deCRReturnToFolderBrowser());
async function readerCourseUnlocked(){
 const c=currentCourse&&typeof currentCourse==='object'?currentCourse:{};
 const accessType=String(c.accessType??c.access_type??'').trim().toLowerCase();
 const isFree= c.freeAccess===true || c.isFree===true || accessType==='free' || accessType==='free access' || Number(c.price??c.amount??NaN)===0;
 if(isFree)return true;
 if(!signedInUser||!studentDb||!currentCourseId)return false;
 try{
  const snap=await get(ref(studentDb,`courseAccess/${signedInUser.uid}/${currentCourseId}`));
  if(snap.exists()&&validAccess(snap.val(),currentCourseId))return true;
  const ps=await get(ref(studentDb,`utrPurchases/${signedInUser.uid}/${currentCourseId}`));
  if(ps.exists()){let yes=false;ps.forEach(x=>{if(validAccess(x.val(),currentCourseId))yes=true;});if(yes)return true;}
 }catch(e){console.warn('Course access check:',e);}
 return false;
}
async function refreshReaderFolderLocks(){
 const unlocked=await readerCourseUnlocked();
 $('deCRFolderGrid')?.querySelectorAll('[data-de-folder]').forEach(btn=>btn.classList.toggle('is-locked',!unlocked));
}
function showBrowser(scrollTop=true){lastView='browser';currentFolder='';const __deBrowserTitle=currentSubject==='__ALL_PDFS__'?'PDF Files':(currentResourceType==='pdf'?(currentSubject+' • PDF Files'):(currentSubject||String(currentCourse?.title||currentCourse?.name||'Course Reader')));setReaderTopBar(__deBrowserTitle,currentSubject==='__ALL_PDFS__'?'Choose a subject to view its uploaded PDF files':(currentResourceType==='pdf'?'All PDFs uploaded in this subject':(currentSubject?'Videos and PDF folder for this subject':'Choose a subject')));const __dePT=$('deCRPlayerTitle');if(__dePT)__dePT.textContent=__deBrowserTitle;renderFolders();$('deCRBrowser').classList.remove('decr-hidden');$('deCRPlayer').classList.add('decr-hidden');hideMsg();updateCourseHelpFab();if(scrollTop)shell.scrollTo({top:0,behavior:'smooth'});}
function renderPlaylist(){const items=currentFolderItems;$('deCRListCount').textContent=`${items.length} video/PDF item${items.length===1?'':'s'} • Select to open`; $('deCRList').innerHTML=items.map((it,i)=>{const url=itemUrl(it),pdf=isPdf(it,url),title=it.title||it.fileName||`${pdf?'PDF':'Lecture'} ${i+1}`;return `<button type="button" class="decr-item ${pdf?'pdf':''} ${i===currentLessonIndex?'active':''}" data-de-lesson="${i}"><span class="decr-item-type">${pdf?'▤':'▶'}</span><span class="decr-item-text"><strong>${esc(title)}</strong><small>${pdf?'PDF / DOCUMENT':'VIDEO LECTURE'}${it.description?' • '+esc(it.description):''}</small></span><span class="decr-item-play">›</span></button>`;}).join('');$('deCRList').querySelectorAll('[data-de-lesson]').forEach(btn=>btn.addEventListener('click',()=>renderLesson(Number(btn.dataset.deLesson))));}
function safeLink(url){try{const u=new URL(url,location.href);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
async function renderLesson(index){
 if(!Number.isInteger(index)||index<0||index>=currentFolderItems.length)return;
 currentLessonIndex=index;
 // Bind navigation immediately, before the asynchronous purchase/access check completes.
 $('deCRPrevious').disabled=index===0;
 $('deCRNext').disabled=index===currentFolderItems.length-1;
 $('deCRPrevious').onclick=()=>{if(currentLessonIndex>0)renderLesson(currentLessonIndex-1);};
 $('deCRNext').onclick=()=>{if(currentLessonIndex<currentFolderItems.length-1)renderLesson(currentLessonIndex+1);};
 window.__deLessonRenderToken=(window.__deLessonRenderToken||0)+1;
 const renderToken=window.__deLessonRenderToken;const it=currentFolderItems[index],raw=itemUrl(it),url=safeLink(raw),pdf=isPdf(it,raw),title=String(it.title||it.fileName||(pdf?'Study PDF':`Video Lecture ${index+1}`));
// Keep the top app-bar title synchronized with the currently selected video/PDF.
$('deCRTopTitle').textContent=title; $('deCRTopSub').textContent='';
$('deCRPlayerKicker').textContent=(pdf?'PDF / STUDY RESOURCE':'VIDEO LECTURE')+' • '+currentSemester.toUpperCase();$('deCRPlayerTitle').textContent=title;$('deCRPlayerDesc').textContent=String(it.description||`${currentFolder} • ${currentCourse?.title||currentCourse?.name||'Diploma Engineers Course'}`);const media=$('deCRMedia');media.innerHTML='';media.classList.toggle('pdf',pdf);$('deCRActions').innerHTML='';const unlocked=await readerCourseUnlocked();if(renderToken!==window.__deLessonRenderToken)return;if(!unlocked){$('deCRPlayerDesc').style.display='none';$('deCRPlayerKicker').style.display='none';$('deCRCreditNotice')?.style.setProperty('display','none','important');document.querySelector('.decr-video-feedback')?.style.setProperty('display','none','important');$('deCRMedia').classList.add('decr-locked-media');$('deCRList').style.filter='none';$('deCRList').style.pointerEvents='none';$('deCRList').style.userSelect='none';media.innerHTML=`<div class="decr-lock-preview">
 <button type="button" class="decr-lock-symbol decr-lock-open-payment" id="deCRLockIcon" aria-label="Unlock course and open payment form"><i class="fa-solid fa-lock"></i></button>
 <h3>Course Locked</h3>
 <p class="decr-lock-message">You have not purchased this course. Please purchase it first to play the video.</p>
 <button type="button" id="deCRUnlockBtn"><i class="fa-solid fa-qrcode"></i> Buy Course</button>
 </div>`;
 const openPaymentCard=()=>{
  if(typeof window.openCoursePayment==='function')window.openCoursePayment(currentCourseId);
  else if(typeof window.openPayment==='function')window.openPayment(currentCourseId);
  else alert('Payment form is not available. Please return to Courses and try again.');
 };
 $('deCRLockIcon').onclick=openPaymentCard;
 $('deCRUnlockBtn').onclick=openPaymentCard;$('deCRCounter').textContent=`${index+1} / ${currentFolderItems.length}`;$('deCRPrevious').disabled=index===0;$('deCRNext').disabled=index===currentFolderItems.length-1;$('deCRPrevious').onclick=()=>renderLesson(currentLessonIndex-1);$('deCRNext').onclick=()=>renderLesson(currentLessonIndex+1);$('deCRList').querySelectorAll('[data-de-lesson]').forEach(btn=>btn.classList.toggle('active',Number(btn.dataset.deLesson)===index));return;}$('deCRPlayerDesc').style.display='';$('deCRPlayerKicker').style.display='';const creditNotice=$('deCRCreditNotice');if(creditNotice){creditNotice.open=false;creditNotice.style.display=pdf?'none':'block';} $('deCRMedia').classList.remove('decr-locked-media');document.querySelector('.decr-video-feedback')?.style.removeProperty('display');$('deCRList').style.filter='';$('deCRList').style.pointerEvents='';$('deCRList').style.userSelect='';if(!url){media.innerHTML='<div class="decr-placeholder"><div class="big">📭</div><p>This item has no valid video/PDF URL. Please ask the course administrator to add a resource URL.</p></div>';}else if(pdf){const frame=document.createElement('iframe');frame.src=drivePreview(url)||url;frame.title=title;frame.loading='eager';frame.setAttribute('allow','fullscreen');frame.style.cssText='width:100%;height:100%;min-height:66vh;border:0;background:#fff;';media.appendChild(frame);}else{const drive=drivePreview(url);const embed=youtubeEmbed(url)||vimeoEmbed(url);if(drive){media.innerHTML=`<div class="decr-placeholder"><div class="big">↗</div><p>Google Drive resource को browser में खोलें।</p><a class="decr-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open Google Drive ↗</a></div>`;}else if(embed){const frame=document.createElement('iframe');frame.src=embed;frame.title=title;frame.allow='accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share;fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';media.appendChild(frame);}else if(/\.(mp4|webm|ogg|m4v)(?:[?#]|$)/i.test(url)){const video=document.createElement('video');video.src=url;video.controls=true;video.playsInline=true;video.preload='metadata';media.appendChild(video);}else{media.innerHTML=`<div class="decr-placeholder"><div class="big">▶️</div><p>This video may be hosted on a site that does not allow in-page playback. Use Open Source to view it.</p><a class="decr-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open video / resource ↗</a></div>`;}}
$('deCRActions').innerHTML='';
$('deCRCounter').textContent=`${index+1} / ${currentFolderItems.length}`;$('deCRPrevious').disabled=index===0;$('deCRNext').disabled=index===currentFolderItems.length-1;$('deCRPrevious').onclick=()=>renderLesson(currentLessonIndex-1);$('deCRNext').onclick=()=>renderLesson(currentLessonIndex+1);$('deCRList').querySelectorAll('[data-de-lesson]').forEach(btn=>btn.classList.toggle('active',Number(btn.dataset.deLesson)===index));const active=$('deCRList').querySelector('.decr-item.active');active?.scrollIntoView({block:'nearest',behavior:'smooth'});updateLikeUI();$('deCRRatingSummary').textContent='Rate this video or resource';}
async function loadIntegratedCourse(courseId){const token=++loadingToken;currentCourseId=String(courseId||'');currentCourse=null;currentSubject='';currentFolder='';currentResourceType='';openShell();msg('Loading Course Content…');if(!currentCourseId){msg('Course ID is missing. Return to Courses and open the course again.','error');return;}try{ensureStudentFirebase();const readPromise=get(ref(catalogDb,`courseCatalog/${currentCourseId}`));const courseSnap=await Promise.race([readPromise,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Firebase response timeout. Please check internet and courseCatalog read rules.')),12000))]);if(token!==loadingToken)return;if(!courseSnap.exists()){msg('Course not found. Check Admin Panel → diplomaengineers-869df → courseCatalog and verify this course ID.','error');return;}const course=courseSnap.val()||{};const status=String(course.status??course.courseStatus??course.publicationStatus??'').trim().toLowerCase().replace(/[ _]+/g,'-');if(['paused','pause','on-hold','hold','temporarily-paused','temporarily-suspended','suspended','maintenance','admin-paused'].includes(status)||course.paused===true||course.isPaused===true||course.temporarilyUnavailable===true){msg('<div style="max-width:520px;margin:30px auto;padding:30px 22px;background:#fff;border:1px solid #fed7aa;border-radius:22px;box-shadow:0 14px 40px rgba(15,23,42,.08);text-align:center;color:#334155"><div style="width:62px;height:62px;margin:0 auto 15px;border-radius:20px;background:#fff7ed;color:#ea580c;display:grid;place-items:center;font-size:26px"><i class=\"fa-solid fa-pause\"></i></div><div style="font-size:11px;letter-spacing:1px;font-weight:900;color:#ea580c;text-transform:uppercase">Temporarily Unavailable</div><h2 style="margin:9px 0;color:#0f172a">Course Temporarily Paused</h2><p style="line-height:1.65;margin:0">The admin has temporarily paused this course. Please check back later. Your course access and purchase record remain safe.</p></div>','error');return;}if(!coursePublished(course)){msg('This course is not published yet. Admin must set its status to Approved/Published.','error');return;}showCourse(course);}catch(err){console.error('[Diploma Engineers] Integrated course reader failed:',err);if(token===loadingToken)msg(`Course Content load नहीं हुआ: ${err?.code||err?.message||'Firebase error'}. Internet और diplomaengineers-869df → courseCatalog read permission जाँचें।`, 'error');}}
let deSelectedStars=0;let deCurrentFeedbackKey='';let deCurrentFeedbackTitle='';
function feedbackKey(){const raw=`${currentCourseId}_${currentSemester}_${currentFolder}_${currentLessonIndex}_${itemUrl(currentFolderItems[currentLessonIndex]||{})}`;return raw.toLowerCase().replace(/[^a-z0-9_-]+/g,'_').slice(0,180)||'lesson';}
function updateLikeUI(){const key=feedbackKey(),storeKey='de_likes_'+key;let n=0,liked=false;try{const obj=JSON.parse(localStorage.getItem(storeKey)||'{"count":0,"liked":false}');n=Number(obj.count)||0;liked=!!obj.liked;}catch{}const b=$('deCRLikeBtn');if(b){b.classList.toggle('liked',liked);b.innerHTML=`${liked?'♥':'♡'} Like <span id="deCRLikeCount">${n}</span>`;}}
$('deCRLikeBtn')?.addEventListener('click',async()=>{const rawKey=feedbackKey(),key='de_likes_'+rawKey;let o={count:0,liked:false};try{o=JSON.parse(localStorage.getItem(key)||'{"count":0,"liked":false}')}catch{}const nextLiked=!o.liked;try{localStorage.setItem(key,JSON.stringify({count:Math.max(0,(Number(o.count)||0)+(nextLiked?1:-1)),liked:nextLiked}));}catch{}updateLikeUI();const likeBtn=$('deCRLikeBtn');if(likeBtn)likeBtn.disabled=true;try{if(signedInUser){ensureStudentFirebase();const safeKey=rawKey.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,180);const likeRef=ref(studentDb,`courseLikes/${currentCourseId}/${safeKey}/${signedInUser.uid}`);if(nextLiked){await set(likeRef,{uid:signedInUser.uid,lessonTitle:String(currentFolderItems[currentLessonIndex]?.title||currentFolderItems[currentLessonIndex]?.fileName||`Lesson ${currentLessonIndex+1}`),courseId:currentCourseId,updatedAt:Date.now()});}else{await set(likeRef,null);}const all=await get(ref(studentDb,`courseLikes/${currentCourseId}/${safeKey}`));const count=all.exists()?Object.keys(all.val()||{}).length:0;const saved={liked:nextLiked,count};try{localStorage.setItem(key,JSON.stringify(saved));}catch{}updateLikeUI();}}catch(err){console.warn('Cloud like sync unavailable; kept local like state.',err);}finally{if(likeBtn)likeBtn.disabled=false;}});
function openLessonRating(){const it=currentFolderItems[currentLessonIndex]||{};deCurrentFeedbackKey=feedbackKey();deCurrentFeedbackTitle=String(it.title||it.fileName||`Lesson ${currentLessonIndex+1}`);deSelectedStars=0;$('deCRRatingItemName').textContent=deCurrentFeedbackTitle;$('deCRRatingStatus').textContent='';$('deCRStars').querySelectorAll('button').forEach(b=>b.classList.remove('active'));$('deCRRatingOverlay').classList.add('show');$('deCRRatingOverlay').setAttribute('aria-hidden','false');}
$('deCRRateBtn')?.addEventListener('click',openLessonRating);$('deCRStars')?.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{deSelectedStars=Number(b.dataset.stars)||0;$('deCRStars').querySelectorAll('button').forEach(x=>x.classList.toggle('active',Number(x.dataset.stars)<=deSelectedStars));}));
function closeLessonRating(){$('deCRRatingOverlay').classList.remove('show');$('deCRRatingOverlay').setAttribute('aria-hidden','true');}
$('deCRRatingCancel')?.addEventListener('click',closeLessonRating);$('deCRRatingOverlay')?.addEventListener('click',e=>{if(e.target.id==='deCRRatingOverlay')closeLessonRating();});
$('deCRRatingSubmit')?.addEventListener('click',async()=>{const status=$('deCRRatingStatus'),btn=$('deCRRatingSubmit');if(!deSelectedStars){status.style.color='#b91c1c';status.textContent='Please select a star rating first.';return;}if(!signedInUser){status.style.color='#b91c1c';status.textContent='Please sign in to submit a rating.';return;}btn.disabled=true;status.style.color='#64748b';status.textContent='Submitting rating…';try{ensureStudentFirebase();let profile={};try{const ps=await get(ref(studentDb,`users/${signedInUser.uid}`));if(ps.exists())profile=ps.val()||{};}catch(profileErr){console.warn('Could not load student profile details:',profileErr);}const payload={uid:signedInUser.uid,name:String(profile.name||profile.fullName||signedInUser.displayName||'Student'),branch:String(profile.branch||profile.branchName||''),courseId:currentCourseId,courseName:String(currentCourse?.title||currentCourse?.name||currentCourse?.courseName||''),semester:currentSemester,folder:currentFolder,lessonTitle:deCurrentFeedbackTitle,resourceUrl:itemUrl(currentFolderItems[currentLessonIndex]||{}),rating:deSelectedStars,mobile:String(profile.mobile||profile.phone||profile.phoneNumber||signedInUser.phoneNumber||''),email:String(profile.email||signedInUser.email||''),college:String(profile.college||profile.diplomaCollege||''),contactEmail:'astar22072006@gmail.com',createdAt:Date.now(),status:'pending'};const node=push(ref(studentDb,`courseRatings/${currentCourseId}`));await set(node,payload);status.style.color='#15803d';status.textContent='✓ Rating submitted successfully! Student and lesson details are saved for admin review. Your video keeps playing.';$('deCRRatingSummary').textContent=`Your rating: ${deSelectedStars}/5 ★`;setTimeout(closeLessonRating,1800);}catch(err){console.error('Course rating submit failed:',err);status.style.color='#b91c1c';status.textContent=/PERMISSION_DENIED|permission_denied/i.test(String(err))?'Firebase Rules are blocking ratings. Install the supplied full Realtime Database Rules in diploma-app-9a378.':'Could not submit rating. Check your connection and sign-in.';}finally{btn.disabled=false;}});
window.openIntegratedCourse=loadIntegratedCourse;
window.deCourseReturnToReader=async function(){
 const ctx=window.__deCourseLinkedContext;if(!ctx||!ctx.courseId)return false;
 window.__deCourseLinkedContext=null;
 try{if(typeof window.navigateTo==='function')window.navigateTo('homePage',true);}catch(e){}
 await loadIntegratedCourse(ctx.courseId);
 // Restore the exact semester/subject folder the student left.
 const waitUntilReady=async()=>{for(let i=0;i<40;i++){if(String(currentCourseId)===String(ctx.courseId)&&currentCourse)break;await new Promise(r=>setTimeout(r,100));}}
 await waitUntilReady();
 if(currentCourse&&String(currentCourseId)===String(ctx.courseId)){
  const sems=semesters();currentSemester=sems.find(v=>v===ctx.semester)||sems.find(v=>v.toLowerCase()===String(ctx.semester||'').toLowerCase())||sems[0]||'All Semesters';
  currentSubject=folderGroups().some(g=>g.name===ctx.subject)?ctx.subject:'';currentFolder='';currentResourceType='';renderSemesters();renderFolders();
  $('deCRTopTitle').textContent=currentSubject||String(currentCourse.title||currentCourse.name||'Course Reader');$('deCRTopSub').textContent=currentSubject?'Videos and PDF folder for this subject':'Choose a subject';
 }
 return true;
};
window.addEventListener('de:open-integrated-course',e=>{const id=e?.detail?.courseId||window.__dePendingCourseId;if(id){window.__dePendingCourseId='';loadIntegratedCourse(id);}});
/* Semester buttons scroll horizontally by swipe/trackpad; arrow controls intentionally removed. */
window.__deStudentAuth=studentAuth;window.__deStudentDatabase=studentDb;
if(studentAuth)onAuthStateChanged(studentAuth,user=>{signedInUser=user;window.__deSignedInStudent=user||null;window.__deStudentAuth=studentAuth;window.__deStudentDatabase=studentDb;});
if(window.__dePendingCourseId){const id=window.__dePendingCourseId;window.__dePendingCourseId='';loadIntegratedCourse(id);}
