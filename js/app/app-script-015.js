/* Embedded: js/app/app-script-015.js */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
const iqConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
const iqAppFirebase=getApps().find(a=>a.name==='importantQuestionsReaderApp')||initializeApp(iqConfig,'importantQuestionsReaderApp');const iqDb=getDatabase(iqAppFirebase);
let iqRecords=[],iqChosen=null,iqLevel=0,iqPath=[],iqLoaded=false;
const iqEl=id=>document.getElementById(id);const iqTxt=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function iqNorm(v){return String(v||'').trim()}
function iqParseRaw(raw){let units=[],cur=null;String(raw||'').split(/\r?\n/).forEach(line=>{let t=line.trim();if(!t)return;let m=t.match(/^#{0,3}\s*(UNIT\s*[-–:]?\s*(?:[IVX]+|[0-9]+)\s*[:.\-–]?\s*.*)$/i);if(m){cur={title:m[1].replace(/^#+\s*/,''),questions:[]};units.push(cur);return}let q=t.match(/^(?:Q\s*)?(\d{1,3})[.)、:-]\s*(.+)$/i);if(q){if(!cur){cur={title:'Questions',questions:[]};units.push(cur)}cur.questions.push({number:q[1],text:q[2]});}else if(cur&&cur.questions.length){cur.questions[cur.questions.length-1].text+='\n'+t}});return units}
function iqUnits(rec){if(Array.isArray(rec.units)&&rec.units.length)return rec.units.map((u,i)=>({title:u.title||u.name||u.unit||('Unit '+(i+1)),questions:Array.isArray(u.questions)?u.questions.map((q,j)=>typeof q==='string'?{number:j+1,text:q}:{number:q.number||j+1,text:q.text||q.question||q.hindi||q.content||''}):[]}));return iqParseRaw(rec.content||rec.rawContent||rec.questionsText||rec.questionText||rec.text||'')}
function iqField(rec,...keys){for(const k of keys){if(rec&&rec[k]!==undefined&&rec[k]!==null&&String(rec[k]).trim())return String(rec[k]).trim()}return ''}
function iqPopulateFilters(){[['iqAppBranch','branch','All Branches'],['iqAppSemester','semester','All Semesters'],['iqAppSubject','subject','All Subjects']].forEach(([id,key,placeholder])=>{let el=iqEl(id),old=el.value,vals=[...new Set(iqRecords.map(r=>key==='semester'?iqGroupKey(r,'semester'):iqField(r,key,key==='branch'?'branchName':key==='subject'?'subjectName':'year')).filter(Boolean))].sort();el.innerHTML='<option value="">'+placeholder+'</option>'+vals.map(v=>'<option value="'+iqTxt(v)+'">'+iqTxt(v)+'</option>').join('');if(vals.includes(old))el.value=old})}
function iqFiltered(){let b=iqEl('iqAppBranch').value,s=iqEl('iqAppSemester').value,sub=iqEl('iqAppSubject').value,term=iqEl('iqAppSearch').value.trim().toLowerCase();return iqRecords.filter(r=>{let rb=iqField(r,'branch','branchName'),rs=iqGroupKey(r,'semester'),rt=iqField(r,'subject','subjectName');return(!b||rb===b)&&(!s||rs===s)&&(!sub||rt===sub)&&(!term||[r.title,rb,rs,rt,r.content].join(' ').toLowerCase().includes(term))})}
function iqSemesterLabel(value){let s=String(value||'').trim().replace(/[_-]+/g,' ').replace(/\s+/g,' ');if(!s)return 'Semester not set';if(/^(?:common|all semesters?)$/i.test(s))return s.replace(/\b\w/g,c=>c.toUpperCase());let m=s.match(/^(?:semester\s*)?(\d+)(?:st|nd|rd|th)?(?:\s*semester)?$/i)||s.match(/^semester\s*(\d+)$/i);if(m){let n=Number(m[1]),suffix=n%100>=11&&n%100<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th';return n+suffix+' Semester'}let m2=s.match(/^(\d+)(st|nd|rd|th)\s*(?:sem|semester)$/i);if(m2)return Number(m2[1])+m2[2].toLowerCase()+' Semester';return s.replace(/\bsemester\b/i,'Semester').replace(/\b(st|nd|rd|th)\s+semester\b/i,'$1 Semester')}
function iqGroupKey(r,key){return key==='title'?(iqField(r,'title','name')||'Untitled Important Questions'):key==='branch'?(iqField(r,'branch','branchName','category','courseBranch')||'Common / All Branches'):key==='semester'?iqSemesterLabel(iqField(r,'semester','semesterName','term','year')):(iqField(r,'subject','subjectName','paperName')||'Subject not set')}
function iqHierarchyList(){let list=iqRecords.slice();const quick=String(window.__deBranchQuickFilter||'').trim();const keys=quick?['semester','subject']:['branch','semester','subject'];iqPath.forEach((v,i)=>{list=list.filter(r=>iqNormMatch(iqGroupKey(r,keys[i]),v))});return list}
function iqRenderCrumbs(){const labels=['Semesters','Subjects','Files'];iqEl('iqAppCrumbs').innerHTML='<button data-iq-root="1">'+labels[0]+'</button>'+iqPath.map((v,i)=>'<span>›</span><button data-iq-crumb="'+i+'">'+iqTxt(v)+'</button>').join('')+(iqPath.length?'<span>›</span><b>'+labels[Math.min(iqPath.length,4)]+'</b>':'');iqEl('iqAppCrumbs').querySelector('[data-iq-root]').onclick=()=>{iqPath=[];iqRenderFolders()};iqEl('iqAppCrumbs').querySelectorAll('[data-iq-crumb]').forEach(b=>b.onclick=()=>{iqPath=iqPath.slice(0,Number(b.dataset.iqCrumb)+1);iqRenderFolders()})}
function iqRenderFolders(){
 if(!iqLoaded){
  const st=iqEl('iqAppStatus');
  if(st)st.innerHTML='<div class="iq-app-empty" role="status">Important Questions are loading. If folders do not appear, use Retry below.<br><button type="button" id="iqRetryLoad" style="margin-top:10px;padding:9px 15px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700">Retry</button></div>';
  iqEl('iqAppFolders').hidden=true;
  iqEl('iqRetryLoad')?.addEventListener('click',()=>{iqLoaded=false;iqStartLoad(true)});
  return;
 }
 iqEl('iqAppStatus').innerHTML='';
 iqEl('iqAppFolders').hidden=false;
 iqEl('iqReader')?.setAttribute('hidden','');
 iqEl('iqAppReader').hidden=true;
 iqEl('iqAppFolders').style.display='grid';
 iqRenderCrumbs();
 let list=iqHierarchyList(),term=iqEl('iqAppSearch').value.trim().toLowerCase();
 const quickBranch=String(window.__deBranchQuickFilter||'').trim();
 const isCommonIqFirstYear=r=>{const b=iqField(r,'branch','branchName','category','courseBranch');const sn=(String(iqField(r,'semester','semesterName','term','year')).match(/\d+/)||[])[0];const bn=String(b).trim().toLowerCase().replace(/[^a-z0-9]/g,'');return (['common','commonbranch','allbranches','allbranch','all'].includes(bn)||bn.startsWith('allbranches'))&&(sn==='1'||sn==='2');};
 if(quickBranch){list=list.filter(r=>iqNormMatch(iqField(r,'branch','branchName','category','courseBranch'),quickBranch)||isCommonIqFirstYear(r));}
 if(term){const isBranchSearch=!!quickBranch&&iqNormMatch(term,quickBranch.toLowerCase().replace(/[^a-z0-9]/g,''));list=list.filter(r=>[r.title,iqField(r,'branch','branchName'),iqField(r,'semester','year'),iqField(r,'subject','subjectName'),r.content].join(' ').toLowerCase().includes(term)||(isBranchSearch&&isCommonIqFirstYear(r)));}
 // Home entry uses the full Branch -> Semester -> Subject -> File hierarchy.
 // Branch quick-links keep their existing branch-scoped Semester -> Subject -> File layout.
 if(!quickBranch){
  const level=iqPath.length;
  const keys=['branch','semester','subject'];
  if(level<3){
   const key=keys[level];
   const values=[...new Map(list.map(r=>iqGroupKey(r,key)).filter(Boolean).map(v=>[String(v).trim().toLowerCase(),String(v).trim()])).values()].sort((a,b)=>a.localeCompare(b));
   const icon=level===0?'fa-code-branch':level===1?'fa-layer-group':'fa-folder';
   const noun=level===0?'branches':level===1?'semesters':'subjects';
   iqEl('iqAppStatus').textContent=values.length?'':'No '+noun+' found.';
   iqEl('iqAppFolders').innerHTML=values.map(v=>{
    const subset=list.filter(r=>iqNormMatch(iqGroupKey(r,key),v));
    const count=level===2?subset.length:[...new Set(subset.map(r=>iqGroupKey(r,keys[level+1])).filter(Boolean))].length;
    return '<button class="iq-app-folder" data-iq-home-folder="'+iqTxt(v)+'"><span class="iq-app-folder-icon"><i class="fas '+icon+'"></i></span><span><strong>'+iqTxt(v)+'</strong><small>'+count+' '+(level===2?'files':level===1?'subjects':'semesters')+'</small></span></button>';
   }).join('');
   iqEl('iqAppFolders').querySelectorAll('[data-iq-home-folder]').forEach(b=>b.onclick=()=>{iqPath.push(b.dataset.iqHomeFolder);iqChosen=null;iqRenderFolders();history.pushState({__iqNav:true,path:iqPath.slice(),chosen:null},'',location.href)});
   return;
  }
  iqEl('iqAppStatus').textContent=list.length?'':'No files found';
  iqEl('iqAppFolders').innerHTML=list.map(r=>{const idx=iqRecords.indexOf(r),units=iqUnits(r),count=units.reduce((n,u)=>n+u.questions.length,0);return '<button class="iq-app-folder" data-iq-file="'+idx+'"><span class="iq-app-folder-icon"><i class="fas fa-file-alt"></i></span><span><strong>'+iqTxt(r.title||'Important Questions')+'</strong><small>'+iqTxt(iqGroupKey(r,'branch'))+' • '+iqTxt(iqGroupKey(r,'semester'))+'<br>'+iqTxt(iqGroupKey(r,'subject'))+' • '+units.length+' Units • '+count+' Questions</small></span></button>'}).join('');
  iqEl('iqAppFolders').querySelectorAll('[data-iq-file]').forEach(b=>b.onclick=()=>{iqOpen(Number(b.dataset.iqFile));history.pushState({__iqNav:true,path:iqPath.slice(),chosen:Number(b.dataset.iqFile)},'',location.href)});
  return;
 }
 const keys=['branch','semester','subject'];
 if(iqPath.length>=3){
  iqEl('iqAppStatus').textContent=list.length?'':'No files found';
  iqEl('iqAppFolders').innerHTML=list.map(r=>{
   let idx=iqRecords.indexOf(r),units=iqUnits(r),count=units.reduce((n,u)=>n+u.questions.length,0);
   return '<button class="iq-app-folder" data-iq-file="'+idx+'"><span class="iq-app-folder-icon"><i class="fas fa-file-alt"></i></span><span><strong>'+iqTxt(r.title||'Important Questions')+'</strong><small>'+iqTxt(iqGroupKey(r,'branch'))+' • '+iqTxt(iqGroupKey(r,'semester'))+'<br>'+iqTxt(iqGroupKey(r,'subject'))+' • '+units.length+' Units • '+count+' Questions</small></span></button>';
  }).join('');
  iqEl('iqAppFolders').querySelectorAll('[data-iq-file]').forEach(b=>b.onclick=()=>{iqOpen(Number(b.dataset.iqFile));history.pushState({__iqNav:true,path:iqPath.slice(),chosen:Number(b.dataset.iqFile)},'',location.href)});
  return;
 }
 // Direct semester-first layout: no Branch folder. Each semester heading
 // contains its subject folders; selecting a subject opens its files.
 if(iqPath.length===0){
  const sems=[...new Set(list.map(r=>iqGroupKey(r,'semester')).filter(Boolean))].sort((a,b)=>{const n=x=>{const m=String(x).match(/\d+/);return m?Number(m[0]):99};return n(a)-n(b)||a.localeCompare(b)});
  const blocks=sems.map(sem=>{const rows=list.filter(r=>iqNormMatch(iqGroupKey(r,'semester'),sem));const semNo=(String(sem).match(/\d+/)||[])[0];const hasCommon=!!quickBranch&&(semNo==='1'||semNo==='2')&&rows.some(isCommonIqFirstYear);const subjects=[...new Map(rows.map(r=>iqGroupKey(r,'subject')).filter(Boolean).map(v=>[String(v).trim().toLowerCase(),String(v).trim()])).values()].sort((a,b)=>a.localeCompare(b));return '<section class="de-semester-subject-section"><h3 class="de-semester-heading">'+iqTxt(iqSemesterLabel(sem)).replace(/^(.*?)(\s+)(Semester.*)$/i,'$1$2<span>$3</span>')+(hasCommon?' (Common)':'')+'</h3><div class="de-semester-subject-grid">'+subjects.map(sub=>'<button type="button" class="iq-app-folder de-semester-subject-card" data-iq-sem="'+iqTxt(sem)+'" data-iq-subject="'+iqTxt(sub)+'"><span class="iq-app-folder-icon"><i class="fas fa-folder"></i></span><span><strong>'+iqTxt(sub)+'</strong></span></button>').join('')+'</div></section>'}).join('');
  iqEl('iqAppStatus').textContent=blocks?'':'No published Important Questions found.';iqEl('iqAppFolders').innerHTML=blocks||'<div class="iq-app-empty">No semester folders found.</div>';
  iqEl('iqAppFolders').querySelectorAll('[data-iq-subject]').forEach(b=>b.onclick=()=>{iqPath=[b.dataset.iqSem,b.dataset.iqSubject];iqChosen=null;iqRenderFolders();history.pushState({__iqNav:true,path:iqPath.slice(),chosen:null},'',location.href)});return;
 }
 if(iqPath.length>=2){
  iqEl('iqAppStatus').textContent=list.length?'':'No files found';iqEl('iqAppFolders').innerHTML=list.map(r=>{let idx=iqRecords.indexOf(r),units=iqUnits(r),count=units.reduce((n,u)=>n+u.questions.length,0);return '<button class="iq-app-folder" data-iq-file="'+idx+'"><span class="iq-app-folder-icon"><i class="fas fa-file-alt"></i></span><span><strong>'+iqTxt(r.title||'Important Questions')+'</strong><small>'+iqTxt(iqGroupKey(r,'semester'))+' • '+iqTxt(iqGroupKey(r,'subject'))+' • '+units.length+' Units • '+count+' Questions</small></span></button>'}).join('');
  iqEl('iqAppFolders').querySelectorAll('[data-iq-file]').forEach(b=>b.onclick=()=>{iqOpen(Number(b.dataset.iqFile));history.pushState({__iqNav:true,path:iqPath.slice(),chosen:Number(b.dataset.iqFile)},'',location.href)});return;
 }
 const groups=[...new Map(list.map(r=>iqGroupKey(r,'subject')).filter(Boolean).map(v=>[String(v).trim().toLowerCase(),String(v).trim()])).values()].sort((a,b)=>a.localeCompare(b));
 iqEl('iqAppStatus').textContent=groups.length?'':'No published Important Questions found.';iqEl('iqAppFolders').innerHTML=groups.map(g=>'<button class="iq-app-folder" data-iq-group="'+iqTxt(g)+'"><span class="iq-app-folder-icon"><i class="fas fa-folder"></i></span><span><strong>'+iqTxt(g)+'</strong></span></button>').join('');
 iqEl('iqAppFolders').querySelectorAll('[data-iq-group]').forEach(b=>b.onclick=()=>{iqPath.push(b.dataset.iqGroup);iqChosen=null;iqRenderFolders();history.pushState({__iqNav:true,path:iqPath.slice(),chosen:null},'',location.href)});
}
function iqQuestionPairHtml(raw,number){
 const lines=String(raw||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const hi=[],en=[];
 lines.forEach(line=>{
   // Remove optional language labels from Admin-entered bilingual question text.
   let t=line.replace(/^(?:English|Eng|EN)\s*[:：-]\s*/i,'').trim();
   let h=t.match(/^(?:Hindi|हिंदी|हिन्दी|HI)\s*[:：-]\s*(.*)$/i);
   if(h){hi.push(h[1]||'');return;}
   if(/[\u0900-\u097F]/.test(t)) hi.push(t); else en.push(t);
 });
 // Always show English first, then Hindi. If only one language exists, show that language only.
 let html='';
 if(en.length) html+='<span class="iq-en">'+iqTxt((number||'')+'. '+en.join(' '))+'</span>';
 if(hi.length) html+='<span class="iq-hi">'+iqTxt((en.length?'':' '+(number||'')+'. ')+hi.join(' ')).replace(/^\s+/, '')+'</span>';
 if(!html) html='<span class="iq-en">'+iqTxt((number||'')+'. '+String(raw||''))+'</span>';
 return html;
}
function iqUnitTitle(title,index){const t=String(title||'');return /^\s*(?:UNIT\s*[-–:]?\s*(?:\d+|[IVX]+)|(?:\d+|[IVX]+)\s*[.):\-])/i.test(t)?t:'UNIT '+(index+1)+': '+(t||'Unit')}
function iqOpen(index){
 const r=iqRecords[index];if(!r)return;iqChosen=r;
 const branch=iqField(r,'branch','branchName')||'Diploma Engineering';
 const sem=iqField(r,'semester','year')||'';
 const subject=iqField(r,'subject','subjectName')||'Important Questions';
 const units=iqUnits(r);
 iqEl('iqAppFolders').style.display='none';iqEl('iqAppStatus').textContent='';iqEl('iqAppReader').hidden=false;if(iqEl('iqAppFloatingShare'))iqEl('iqAppFloatingShare').hidden=true;
 document.title=[subject,branch,'Imp. Questions by diploma_engineers7'].filter(Boolean).join('_');
 const header='<div class="iq-sheet-watermark">@diploma_engineers7</div><header class="iq-sheet-head"><div class="iq-sheet-brand"><img crossorigin="anonymous" src="https://diplomaengineers.vercel.app/certificate%20logo.png" alt="Diploma Engineers Certificate Logo"></div><div class="iq-sheet-branch">'+iqTxt(branch.toUpperCase())+(sem?' • '+iqTxt(sem.toUpperCase()):'')+'</div><div class="iq-sheet-subject">'+iqTxt(subject.toUpperCase())+'</div><div class="iq-sheet-meta">Branch: '+iqTxt(branch)+' | Semester: '+iqTxt(sem||'Not specified')+' | Subject: '+iqTxt(subject)+'</div><div style="font-size:12px;font-weight:800;color:#2563eb;margin-top:6px">@diploma_engineers7</div></header>';
 const body=units.length?units.map((u,i)=>'<section><h2 class="iq-sheet-unit">'+iqTxt(iqUnitTitle(u.title,i))+'</h2>'+(u.questions.length?u.questions.map((q,j)=>'<div class="iq-sheet-q">'+iqQuestionPairHtml(q.text,q.number||j+1)+'</div>').join(''):'<div class="iq-sheet-empty">Questions are not stored inside this unit in Firebase.</div>')+'</section>').join(''):'<div class="iq-sheet-empty">No units/questions found. Please check the Admin Panel saved record.</div>';
 iqEl('iqAppSheet').innerHTML=header+body+'<footer style="text-align:center;color:#94a3b8;font-size:11px;margin-top:22px">The Students’ Trusted Learning Platform • @diploma_engineers7</footer>';
}

function iqNavigateBack(){
 // Local folder stack only: File -> Subject -> Semester -> Branch -> Home.
 if(iqChosen){
   iqChosen=null;
   iqEl('iqAppReader').hidden=true;
   if(iqEl('iqAppFloatingShare'))iqEl('iqAppFloatingShare').hidden=true;
   iqEl('iqAppFolders').style.display='grid';
   iqRenderFolders();
   return;
 }
 if(iqPath.length){
   iqPath=iqPath.slice(0,-1);
   iqChosen=null;
   iqRenderFolders();
   return;
 }
 if(window.__deCourseLinkedContext&&typeof window.deCourseReturnToReader==='function'){window.deCourseReturnToReader();return;}
 if(typeof navigateTo==='function')navigateTo('homePage');
}
window.iqNavigateBack=iqNavigateBack;
// Home Important Questions starts at the All Branches + Common folder level.
window.openImportantQuestionsHome=function(){
  try{
    window.__deBranchQuickFilter='';
    iqCourseRequest=null;
    iqPath=[];
    iqChosen=null;
    const reader=iqEl('iqAppReader'), folders=iqEl('iqAppFolders');
    if(reader)reader.hidden=true;
    if(iqEl('iqAppFloatingShare'))iqEl('iqAppFloatingShare').hidden=true;
    if(folders){folders.hidden=false;folders.style.display='grid';}
    if(iqLoaded){iqRenderFolders();}
    else{
      const status=iqEl('iqAppStatus');
      if(status)status.innerHTML='<div class="iq-app-empty" role="status">Important Questions are loading…</div>';
      if(typeof iqStartLoad==='function')iqStartLoad();
    }
  }catch(err){console.error('Could not open Important Questions folders:',err);}
};
/* Reset the embedded Important Questions reader to the semester/subject root while retaining Branch scope. */
window.iqResetEmbeddedRoot=function(){
 try{iqCourseRequest=null;iqPath=[];iqChosen=null;const reader=iqEl('iqAppReader'),folders=iqEl('iqAppFolders');if(reader)reader.hidden=true;if(iqEl('iqAppFloatingShare'))iqEl('iqAppFloatingShare').hidden=true;if(folders){folders.hidden=false;folders.style.display='grid';}const search=iqEl('iqAppSearch');if(search&&search.value){search.value='';}if(iqLoaded)iqRenderFolders();else if(typeof iqStartLoad==='function')iqStartLoad();return true;}catch(err){console.error('Could not reset Important Questions section:',err);return false;}
};
let iqCourseRequest=null;
function iqNormMatch(a,b){const x=String(a||'').toLowerCase().replace(/[^a-z0-9]/g,''),y=String(b||'').toLowerCase().replace(/[^a-z0-9]/g,'');return !!x&&!!y&&(x===y||x.includes(y)||y.includes(x))}
function iqApplyCourseRequest(){if(!iqLoaded||!iqCourseRequest)return;const req=iqCourseRequest;iqCourseRequest=null;let candidates=iqRecords.filter(r=>{const b=String(iqField(r,'branch','branchName')||'').toLowerCase().replace(/[^a-z0-9]/g,'');return req.branch.toLowerCase()==='common'?(['common','allbranches','allbranch','all'].includes(b)||b.startsWith('allbranches')):iqNormMatch(iqField(r,'branch','branchName'),req.branch)});if(req.semester&&!/^(all|allsemesters?)$/i.test(String(req.semester).toLowerCase().replace(/[^a-z0-9]/g,'')))candidates=candidates.filter(r=>iqNormMatch(iqGroupKey(r,'semester'),req.semester)||iqNormMatch(iqField(r,'semester','year'),req.semester));const branchLabel=candidates[0]?iqGroupKey(candidates[0],'branch'):(req.branch||'Common / All Branches'),semesterLabel=candidates[0]?iqGroupKey(candidates[0],'semester'):iqSemesterLabel(req.semester);iqPath=[semesterLabel];if(req.subject&&!/^all\s*subjects?$/i.test(req.subject))iqPath.push(req.subject);iqChosen=null;iqRenderFolders();}
window.openCourseImportantQuestions=function(branch,semester,subject,subjects){if(Array.isArray(subjects))window.__deCourseLinkedContext={...(window.__deCourseLinkedContext||{}),branch:String(branch||''),semester:String(semester||''),subjects:subjects.slice()};iqCourseRequest={branch:String(branch||''),semester:String(semester||''),subject:String(subject||'All Subjects')};if(iqRecords.length)iqApplyCourseRequest();else iqEl('iqAppStatus').textContent='Loading matching Important Questions…';};
window.iqRestoreState=function(state){
 iqPath=Array.isArray(state.path)?state.path.slice():[];
 if(state.chosen!==null&&state.chosen!==undefined&&iqRecords[Number(state.chosen)]){
   iqOpen(Number(state.chosen));
 }else{
   iqChosen=null;iqEl('iqAppReader').hidden=true;if(iqEl('iqAppFloatingShare'))iqEl('iqAppFloatingShare').hidden=true;iqEl('iqAppFolders').style.display='grid';iqRenderFolders();
 }
};
function iqFancyBold(text){return String(text||'').replace(/[A-Za-z0-9]/g,ch=>{const c=ch.charCodeAt(0);if(c>=65&&c<=90)return String.fromCodePoint(0x1D5D4+(c-65));if(c>=97&&c<=122)return String.fromCodePoint(0x1D5EE+(c-97));if(c>=48&&c<=57)return String.fromCodePoint(0x1D7EC+(c-48));return ch;});}
function iqShareQuestionLines(raw,number){const lines=String(raw||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);const en=[],hi=[];lines.forEach(line=>{let t=line.replace(/^(?:English|Eng|EN)\s*[:：-]\s*/i,'').trim();const hm=t.match(/^(?:Hindi|हिंदी|हिन्दी|HI)\s*[:：-]\s*(.*)$/i);if(hm){hi.push(hm[1]||'');return;}if(/[\u0900-\u097F]/.test(t))hi.push(t);else en.push(t);});const out=[];if(en.length)out.push('Q'+number+'. '+en.join(' '));if(hi.length)out.push(hi.join(' '));if(!out.length)out.push('Q'+number+'. '+String(raw||''));return out.join('\n');}
function iqBuildShareText(){if(!iqChosen)return '';const r=iqChosen,branch=iqField(r,'branch','branchName','category','courseBranch')||'Diploma Engineering',semester=iqGroupKey(r,'semester'),subject=iqField(r,'subject','subjectName','paperName')||'Important Questions',units=iqUnits(r);const lines=[];lines.push('🚀⚙️ '+iqFancyBold('DIPLOMA ENGINEERS')+' ⚙️🚀','', '　　　📚 '+iqFancyBold(subject.toUpperCase())+' 📚','', '🎯 '+iqFancyBold('MOST IMPORTANT QUESTIONS')+' 🎯','', '　　　　📝 '+iqFancyBold('BTEUP DIPLOMA EXAM')+' 📝','', '━━━━━━━━━━━━━━━━━━━━','', '🌐 '+iqFancyBold('Bilingual Edition (English + Hindi)'),'','━━━━━━━━━━━━━━━━━━━━','', '📌 '+iqFancyBold('BRANCH')+': '+branch,'📌 '+iqFancyBold('SEMESTER')+': '+semester,'📌 '+iqFancyBold('SUBJECT')+': '+subject,'','━━━━━━━━━━━━━━━━━━━━','');units.forEach((u,i)=>{lines.push('📘 '+iqFancyBold(iqUnitTitle(u.title,i).toUpperCase()),'━━━━━━━━━━━━━━━━━━━━','');u.questions.forEach((q,j)=>{lines.push(iqShareQuestionLines(q.text,q.number||j+1),'');});lines.push('━━━━━━━━━━━━━━━━━━━━','');});lines.push('🎯 '+iqFancyBold('EXAM PREPARATION TIPS'),'','✅ Prepare all units.','✅ Learn definitions, causes, effects and preventive measures.','✅ Practise writing answers in points with suitable headings.','','━━━━━━━━━━━━━━━━━━━━','','📢 '+iqFancyBold('FREE STUDY MATERIAL'),'📚 Notes • Books • PYQs • Mock Tests • Exam Guidance','','🌐 '+iqFancyBold('WEBSITE')+':','https://diplomaengineers.vercel.app','','📲 '+iqFancyBold('JOIN OUR WHATSAPP CHANNEL')+':','https://whatsapp.com/channel/0029Vay8k8CAojYkBQWr1s1w','','━━━━━━━━━━━━━━━━━━━━','','　　　　🚀⚙️ '+iqFancyBold('DIPLOMA ENGINEERS')+' ⚙️🚀','','　　　'+iqFancyBold("Students' Trusted Learning Platform"),'','❤️ '+iqFancyBold('Learn Together • Grow Together • Succeed Together')+' ❤️');return lines.join('\n');}
async function iqShareAllQuestions(){const text=iqBuildShareText();if(!text)return;const subject=iqField(iqChosen,'subject','subjectName')||'Important Questions';const data={title:'Diploma Engineers | '+subject+' Important Questions',text:text};try{if(navigator.share){await navigator.share(data);return;}const wa='https://wa.me/?text='+encodeURIComponent(text);const w=window.open(wa,'_blank','noopener,noreferrer');if(!w){if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);alert('All Important Questions copied. Paste them into WhatsApp or any chat.');}else window.prompt('Copy all Important Questions:',text);}}catch(err){if(err&&err.name!=='AbortError'){const wa='https://wa.me/?text='+encodeURIComponent(text);window.open(wa,'_blank','noopener,noreferrer');}}}
iqEl('iqAppFloatingShare')?.addEventListener('click',iqShareAllQuestions);
iqEl('iqAppShare')?.addEventListener('click',iqShareAllQuestions);iqEl('iqAppPdf').addEventListener('click',async()=>{if(!iqChosen)return;const nm=[iqField(iqChosen,'subject','subjectName'),iqField(iqChosen,'branch','branchName'),'Imp_Questions_by_diploma_engineers7'].filter(Boolean).join('_').replace(/[^a-z0-9 _-]/gi,'').replace(/\s+/g,'_');const btn=iqEl('iqAppPdf'),old=btn.textContent;btn.disabled=true;btn.textContent='Preparing clear PDF…';try{await iqDownloadPdf(document.getElementById('iqAppSheet'),nm);btn.textContent='PDF downloaded ✓'}catch(e){console.error('PDF generation failed',e);alert((e&&e.message)||'Unable to open PDF print window. Please allow popups and try again.');btn.textContent=old}finally{setTimeout(()=>{btn.disabled=false;if(btn.textContent==='PDF downloaded ✓')btn.textContent=old},2200)}});['iqAppSearch','iqAppBranch','iqAppSemester','iqAppSubject'].forEach(id=>{const el=iqEl(id);if(el)el.addEventListener('input',iqRenderFolders)});
async function iqDownloadPdf(el,name){
 if(!el)throw new Error('Question sheet not found');
 // Create a real downloadable, selectable-quality A4 PDF (no print dialog).
 async function loadScript(src,test){if(test())return;await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src=src;sc.onload=resolve;sc.onerror=()=>reject(new Error('PDF library load nahi hui. Internet connection check karke retry karein.'));document.head.appendChild(sc)});if(!test())throw new Error('PDF library initialize nahi hui.');}
 await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',()=>typeof window.html2pdf==='function');
 const safe=(v)=>String(v||'').normalize('NFKD').replace(/[<>:"/\\|?*\x00-\x1F]/g,' ').replace(/\s+/g,'_').replace(/_+/g,'_').replace(/^_|_$/g,'').slice(0,90);
 const branch=iqField(iqChosen||{},'branch','branchName','category','courseBranch')||'Diploma_Engineering';
 const semester=iqField(iqChosen||{},'semester','semesterName','term','year')||'Semester';
 const subject=iqField(iqChosen||{},'subject','subjectName','paperName')||'Important_Questions';
 const filename=[safe(subject), 'Important_Questions', safe(semester), safe(branch), 'by_diploma_engineers7'].filter(Boolean).join('_')+'.pdf';
 const clone=el.cloneNode(true);
 clone.querySelectorAll('.iq-sheet-watermark,#iqAppPdf,#iqAppBackFolders,.iq-app-reader-toolbar').forEach(n=>n.remove());
 clone.querySelectorAll('img').forEach(img=>{img.style.maxWidth='100%';img.style.height='auto';});
 // In the PDF export only, each unit starts on a new page; the app reader remains continuous.
 clone.querySelectorAll('section').forEach((section,i)=>{section.classList.add(i===0?'iq-pdf-unit-first':'iq-pdf-unit-page');});
 // Keep every question as a separate block and force bilingual English/Hindi onto consecutive lines.
 clone.querySelectorAll('.iq-sheet-q').forEach(q=>{q.style.display='block';q.style.breakInside='avoid';q.style.pageBreakInside='avoid';});
 clone.querySelectorAll('.iq-sheet-q .iq-en,.iq-sheet-q .iq-hi').forEach(line=>{line.style.display='block';line.style.width='100%';});
 const holder=document.createElement('div');holder.style.cssText='position:fixed;left:-12000px;top:0;width:794px;background:#fff;z-index:-1;';
 const css=document.createElement('style');css.textContent=`
  *{box-sizing:border-box!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  #iqPdfExport{position:relative;width:794px;padding:38px 48px 45px;background:#fff;color:#172033;font-family:Arial,"Noto Sans Devanagari",Mangal,sans-serif;font-size:14px;line-height:1.55;overflow:visible}
  #iqPdfExport .iq-sheet-head{display:flex;flex-direction:column;align-items:center;text-align:center;width:100%;margin:0 auto 28px;padding:0 0 20px;border:0;border-bottom:2px solid #dbe3ef;overflow:visible;break-inside:avoid}
  #iqPdfExport .iq-sheet-brand{display:block;width:100%;text-align:center;margin:0 auto 14px;font-size:26px;font-weight:900}
  #iqPdfExport .iq-sheet-brand img{display:block;width:auto!important;height:auto!important;max-width:100%!important;max-height:125px!important;object-fit:contain;margin:0 auto 12px!important}
  #iqPdfExport .iq-sheet-branch{display:inline-block;margin:8px auto;padding:7px 14px;background:#e8f7f7;color:#12452b;font-size:19px;font-weight:900;text-align:center}
  #iqPdfExport .iq-sheet-subject{width:100%;text-align:center;font-size:25px;line-height:1.3;font-weight:900;color:#8a6500;margin:9px auto;overflow-wrap:anywhere}
  #iqPdfExport .iq-sheet-meta{font-size:13px;line-height:1.5;color:#475569;text-align:center;margin:8px auto;overflow-wrap:anywhere}
  #iqPdfExport .iq-sheet-unit{font-size:19px;line-height:1.35;font-weight:900;color:#991b1b;margin:0 0 16px;padding:9px 10px;border-bottom:1px solid #cbd5e1;break-after:avoid;page-break-after:avoid;overflow-wrap:anywhere}
  /* Keep each unit together from a fresh PDF page (the first unit follows the cover/header). */
  #iqPdfExport section{display:block;break-inside:auto;page-break-inside:auto;}
  #iqPdfExport section.iq-pdf-unit-page{break-before:page;page-break-before:always;}
  #iqPdfExport section.iq-pdf-unit-first{break-before:auto;page-break-before:auto;}
  /* Every question is its own block; English and Hindi are separate consecutive lines. */
  #iqPdfExport .iq-sheet-q{display:block;width:100%;font-size:15px;line-height:1.6;color:#111827;margin:0 0 13px;padding:0 4px 10px;border-bottom:1px solid #e5e7eb;overflow-wrap:anywhere;word-break:normal;break-inside:avoid;page-break-inside:avoid}
  #iqPdfExport .iq-sheet-q .iq-en{display:block;width:100%;font-size:14px;line-height:1.6;margin:0 0 3px;color:#1f2937;white-space:pre-wrap;overflow-wrap:anywhere}
  #iqPdfExport .iq-sheet-q .iq-hi{display:block;width:100%;font-size:15px;line-height:1.65;font-weight:700;color:#111827;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
  #iqPdfExport .iq-sheet-empty{padding:20px;text-align:center;color:#64748b;background:#f8fafc;border:1px solid #e2e8f0}
  #iqPdfExport footer{font-size:12px!important;text-align:center!important;color:#64748b!important;margin:28px auto 0!important}
 `;
 holder.appendChild(css);clone.id='iqPdfExport';holder.appendChild(clone);document.body.appendChild(holder);
 try{
   // Wait for brand/logo images before rasterizing the page.
   await Promise.all(Array.from(clone.querySelectorAll('img')).map(img=>{if(img.complete&&img.naturalWidth)return Promise.resolve();return new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;setTimeout(resolve,4000)});}));
   const opt={margin:[10,10,12,10],filename:filename,image:{type:'jpeg',quality:0.98},html2canvas:{scale:2,useCORS:true,allowTaint:false,backgroundColor:'#ffffff',logging:false,scrollX:0,scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'portrait',compress:true},pagebreak:{mode:['css','legacy'],avoid:['.iq-sheet-q','.iq-sheet-head','.iq-sheet-unit']}};
   const worker=window.html2pdf().set(opt).from(clone).toPdf();
   const pdf=await worker.get('pdf');
   // Apply a large, faint branded watermark to EVERY page. Its low-opacity
   // treatment preserves legibility of the questions underneath.
   const total=pdf.internal.getNumberOfPages();
   const markCanvas=document.createElement('canvas');markCanvas.width=900;markCanvas.height=900;
   const ctx=markCanvas.getContext('2d');ctx.clearRect(0,0,900,900);
   ctx.globalAlpha=0.075;
   const logo=new Image();logo.crossOrigin='anonymous';logo.src='https://diplomaengineers.vercel.app/pdf-logo.png';
   await new Promise(resolve=>{if(logo.complete)return resolve();logo.onload=resolve;logo.onerror=resolve;setTimeout(resolve,2500)});
   if(logo.naturalWidth){const ratio=Math.min(700/logo.naturalWidth,700/logo.naturalHeight);const w=logo.naturalWidth*ratio,h=logo.naturalHeight*ratio;ctx.drawImage(logo,(900-w)/2,(900-h)/2,w,h);}
   else {ctx.fillStyle='#7890ad';ctx.font='bold 72px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.translate(450,450);ctx.rotate(-Math.PI/5);ctx.fillText('DIPLOMA ENGINEERS',0,-20);ctx.font='bold 54px Arial';ctx.fillText('@diploma_engineers7',0,60);}
   const watermark=markCanvas.toDataURL('image/png');
   for(let page=1;page<=total;page++){pdf.setPage(page);const pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();pdf.addImage(watermark,'PNG',(pw-155)/2,(ph-155)/2,155,155,undefined,'FAST');/* Professional single-line border on every generated question page */pdf.setDrawColor(37,99,160);pdf.setLineWidth(0.35);pdf.rect(5,5,pw-10,ph-10,'S');}
   // Append the supplied full-page image as the FINAL page of every downloaded PDF.
   // Source image is 1054 x 1492 (A4-like portrait ratio); fit edge-to-edge to A4.
   const lastPageImageUrl='https://diplomaengineers.vercel.app/becf5501-c58f-4b36-8d20-4e996e420210.jpeg';
   const lastPageImage=new Image();lastPageImage.crossOrigin='anonymous';lastPageImage.src=lastPageImageUrl;
   await new Promise((resolve,reject)=>{if(lastPageImage.complete&&lastPageImage.naturalWidth)return resolve();lastPageImage.onload=resolve;lastPageImage.onerror=()=>reject(new Error('Last-page PDF image could not be loaded. Please check the internet connection and try again.'));setTimeout(()=>{if(!lastPageImage.naturalWidth)reject(new Error('Last-page PDF image loading timed out. Please try again.'));},10000)});
   const lastCanvas=document.createElement('canvas');lastCanvas.width=lastPageImage.naturalWidth||1054;lastCanvas.height=lastPageImage.naturalHeight||1492;
   const lastCtx=lastCanvas.getContext('2d');lastCtx.drawImage(lastPageImage,0,0,lastCanvas.width,lastCanvas.height);
   const lastPageImageData=lastCanvas.toDataURL('image/jpeg',0.98);
   pdf.addPage('a4','portrait');
   const lastPw=pdf.internal.pageSize.getWidth(),lastPh=pdf.internal.pageSize.getHeight();
   pdf.addImage(lastPageImageData,'JPEG',0,0,lastPw,lastPh,undefined,'FAST');
   // Intentionally do NOT draw a border on the final image page.
   pdf.save(filename);
   return filename;
 } finally {holder.remove();}
}
const IQ_CACHE_KEY='de_important_questions_cache_v2';
const IQ_CACHE_TTL=6*60*60*1000;
function iqAcceptData(data,fromCache=false){
  const source=(data&&typeof data==='object')?data:{};
  iqRecords=Object.entries(source).filter(([id,v])=>v&&typeof v==='object').map(([id,v])=>({...v,id:id||v.id||''})).filter(r=>{const status=String(r.status??r.publishStatus??'published').trim().toLowerCase();return !['draft','unpublished','hidden','disabled','deleted','false'].includes(status)});
  iqLoaded=true;
  iqPopulateFilters();
  if(iqCourseRequest)iqApplyCourseRequest();else iqRenderFolders();
  const st=iqEl('iqAppStatus');
  if(fromCache&&st&&!iqRecords.length)st.textContent='No saved questions are available on this device yet.';
}
function iqShowLoadError(err){
  console.error('Important Questions load failed:',err);
  iqLoaded=true;
  if(iqRecords.length){iqRenderFolders();const st=iqEl('iqAppStatus');if(st)st.innerHTML='<div class="iq-app-empty">Showing saved questions. Live update failed; check internet/Firebase permissions. <button type="button" id="iqRetryLoad" style="margin-left:8px;padding:7px 12px;border:0;border-radius:8px;background:#2563eb;color:#fff;font-weight:700">Retry</button></div>';iqEl('iqRetryLoad')?.addEventListener('click',()=>iqStartLoad(true));return;}
  iqEl('iqAppFolders').hidden=true;
  iqEl('iqAppStatus').innerHTML='<div class="iq-app-empty">Important Questions could not be loaded. Please check your internet connection and Firebase Database Rules, then retry.<br><button type="button" id="iqRetryLoad" style="margin-top:12px;padding:9px 15px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700">Retry</button></div>';
  iqEl('iqRetryLoad')?.addEventListener('click',()=>{iqLoaded=false;iqRenderFolders();iqStartLoad(true)});
}
function iqStartLoad(force=false){
  if(iqStartLoad.running&&!force)return;
  iqStartLoad.running=true;
  let finished=false;
  const finish=()=>{finished=true;iqStartLoad.running=false;};
  const timeout=setTimeout(()=>{if(!finished){finish();iqShowLoadError(new Error('Firebase request timed out after 12 seconds'));}},12000);
  try{
    onValue(ref(iqDb,'importantQuestions'),snap=>{
      if(finished)return;clearTimeout(timeout);finish();
      const data=snap.val()||{};
      try{localStorage.setItem(IQ_CACHE_KEY,JSON.stringify({savedAt:Date.now(),data}));}catch(e){console.warn('Question cache unavailable',e)}
      iqAcceptData(data,false);
    },err=>{if(finished)return;clearTimeout(timeout);finish();iqShowLoadError(err)},{onlyOnce:true});
  }catch(err){clearTimeout(timeout);finish();iqShowLoadError(err)}
}
try{
 const cached=JSON.parse(localStorage.getItem(IQ_CACHE_KEY)||'null');
 if(cached&&cached.data&&typeof cached.data==='object'){
   iqAcceptData(cached.data,true);
 }
}catch(e){console.warn('Could not read saved Important Questions',e)}
if(!iqLoaded){
 iqRenderFolders();
}
iqStartLoad();
window.shareDiplomaEngineersApp = async function(){
 const shareUrl='https://diplomaengineers.vercel.app/';
 const shareData={title:'Diploma Engineers',text:'Explore Diploma Engineers — branch-wise study resources, Important Questions, Test Series and courses for diploma students.',url:shareUrl};
 try{if(navigator.share){await navigator.share(shareData);return;}if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(shareUrl);alert('Diploma Engineers link copied. Share it with your friends!');return;}const temp=document.createElement('textarea');temp.value=shareUrl;temp.setAttribute('readonly','');temp.style.position='fixed';temp.style.opacity='0';document.body.appendChild(temp);temp.select();const ok=document.execCommand('copy');temp.remove();if(ok)alert('Diploma Engineers link copied. Share it with your friends!');else window.prompt('Copy the Diploma Engineers link:',shareUrl);}catch(err){if(err&&err.name!=='AbortError')window.prompt('Copy the Diploma Engineers link:',shareUrl);}
};
window.addEventListener('popstate',function(e){
 if(e.state&&e.state.__iqNav){
   window.iqRestoreState(e.state);
 } else if(iqChosen){
   iqChosen=null;iqEl('iqAppReader').hidden=true;iqEl('iqAppFolders').style.display='grid';iqRenderFolders();
 } else if(iqPath.length){
   iqPath=iqPath.slice(0,-1);iqRenderFolders();
 }
},true);
