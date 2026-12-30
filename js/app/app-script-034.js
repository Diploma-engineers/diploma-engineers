/* Embedded: js/app/app-script-034.js */
import {getApps,initializeApp} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import {getDatabase,ref,onValue} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';
const cfg={apiKey:'AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo',authDomain:'diplomaengineers-869df.firebaseapp.com',databaseURL:'https://diplomaengineers-869df-default-rtdb.firebaseio.com',projectId:'diplomaengineers-869df',storageBucket:'diplomaengineers-869df.appspot.com',messagingSenderId:'356779436080',appId:'1:356779436080:web:4b28da380e547420d0e5'};
const app=getApps().find(a=>a.name==='newsApp')||initializeApp(cfg,'newsApp');
const db=getDatabase(app);
const branchMap={
 common:{name:'Common',keys:['common','all branches','all branch','all']},
 civil:{name:'Civil Engineering',keys:['civil', 'civil engineering']},
 computer:{name:'Computer Science',keys:['computer science', 'computer science engineering', 'computer']},
 electrical:{name:'Electrical Engineering',keys:['electrical', 'electrical engineering']},
 electronics:{name:'Electronics Engineering',keys:['electronics', 'electronics engineering']},
 mechanical:{name:'Mechanical Engineering',keys:['mechanical', 'mechanical engineering']},
 it:{name:'Information Technology',keys:['information technology', 'it']},
 agricultural:{name:'Agriculture Engineering',keys:['agriculture', 'agricultural engineering', 'agriculture engineering']},
 branch_architectural_assistantship:{name:'Architectural Assistantship',keys:['Architectural Assistantship']},
 branch_glass_ceramics_engineering:{name:'Glass & Ceramics Engineering',keys:['Glass & Ceramics Engineering']},
 branch_chemical_technology_fertilizer:{name:'Chemical Technology (Fertilizer)',keys:['Chemical Technology (Fertilizer)']},
 branch_chemical_technology_rubber_plastic:{name:'Chemical Technology (Rubber & Plastic)',keys:['Chemical Technology (Rubber & Plastic)']},
 branch_civil_engineering_environmental_pollution_control:{name:'Civil Engineering (Environmental & Pollution Control)',keys:['Civil Engineering (Environmental & Pollution Control)']},
 branch_dairy_engineering:{name:'Dairy Engineering',keys:['Dairy Engineering']},
 branch_electrical_engineering_industrial_control:{name:'Electrical Engineering (Industrial Control)',keys:['Electrical Engineering (Industrial Control)']},
 branch_electronics_engineering_modern_consumer_electronics_appliances:{name:'Electronics Engineering (Modern Consumer Electronics Appliances)',keys:['Electronics Engineering (Modern Consumer Electronics Appliances)']},
 branch_electronics_engineering_advanced_microprocessor_interface:{name:'Electronics Engineering (Advanced Microprocessor & Interface)',keys:['Electronics Engineering (Advanced Microprocessor & Interface)']},
 branch_electronics_engineering_micro_electronics:{name:'Electronics Engineering (Micro Electronics)',keys:['Electronics Engineering (Micro Electronics)']},
 branch_electrical_electronics_engineering:{name:'Electrical & Electronics Engineering',keys:['Electrical & Electronics Engineering']},
 branch_leather_technology_footwear_computer_aided_shoe_design:{name:'Leather Technology Footwear (Computer Aided Shoe Design)',keys:['Leather Technology Footwear (Computer Aided Shoe Design)']},
 branch_instrumentation_control_engineering:{name:'Instrumentation & Control Engineering',keys:['Instrumentation & Control Engineering']},
 branch_leather_technology_tanning:{name:'Leather Technology (Tanning)',keys:['Leather Technology (Tanning)']},
 branch_mechanical_engineering_automobile:{name:'Mechanical Engineering (Automobile)',keys:['Mechanical Engineering (Automobile)']},
 branch_mechanical_engineering_computer_aided_design:{name:'Mechanical Engineering (Computer Aided Design)',keys:['Mechanical Engineering (Computer Aided Design)']},
 branch_mechanical_engineering_production:{name:'Mechanical Engineering (Production)',keys:['Mechanical Engineering (Production)']},
 branch_mechanical_engineering_refrigeration_air_conditioning:{name:'Mechanical Engineering (Refrigeration & Air Conditioning)',keys:['Mechanical Engineering (Refrigeration & Air Conditioning)']},
 branch_mechanical_engineering_repair_maintenance:{name:'Mechanical Engineering (Repair & Maintenance)',keys:['Mechanical Engineering (Repair & Maintenance)']},
 branch_textile_chemistry:{name:'Textile Chemistry',keys:['Textile Chemistry']},
 branch_textile_technology:{name:'Textile Technology',keys:['Textile Technology']},
 branch_chemical_engineering:{name:'Chemical Engineering',keys:['Chemical Engineering']},
 branch_chemical_engineering_petro_chemical:{name:'Chemical Engineering (Petro Chemical)',keys:['Chemical Engineering (Petro Chemical)']},
 branch_paint_technology:{name:'Paint Technology',keys:['Paint Technology']},
 branch_plastic_mould_technology:{name:'Plastic Mould Technology',keys:['Plastic Mould Technology']},
 branch_electronics_communication_engineering:{name:'Electronics & Communication Engineering',keys:['Electronics & Communication Engineering']},
 branch_carpet_technology:{name:'Carpet Technology',keys:['Carpet Technology']},
 branch_food_technology:{name:'Food Technology',keys:['Food Technology']},
 branch_paper_pulp_technology:{name:'Paper & Pulp Technology',keys:['Paper & Pulp Technology']},
 branch_textile_engineering:{name:'Textile Engineering',keys:['Textile Engineering']},
 branch_mining_engineering:{name:'Mining Engineering',keys:['Mining Engineering']},
 branch_civil_and_environment_engineering:{name:'Civil and Environment. Engineering',keys:['Civil and Environment. Engineering']},
 branch_communication_and_computer_networking:{name:'Communication and Computer Networking',keys:['Communication and Computer Networking']},
 branch_renewable_energy:{name:'Renewable Energy',keys:['Renewable Energy']},
 branch_printing_technology:{name:'Printing Technology',keys:['Printing Technology']}
};
let activeBranch='civil',allMaterials=[],allSyllabus=[],allWhatsApp=[],activeSemester=3,unsubs=[],commonSubjectCatalog={};
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v??'').toLowerCase().replace(/&amp;/g,'&').replace(/[^a-z0-9]+/g,' ').trim();
function field(o,keys){for(const k of keys){if(o?.[k]!=null&&String(o[k]).trim())return o[k]}return ''}
function docUrl(o){return field(o,['pdf','pdfUrl','pdfURL','pdfLink','link','url','fileUrl','fileURL','downloadUrl','downloadURL','file','driveLink','storageUrl','storageURL','syllabusLink','whatsappLink','groupLink'])}
function docTitle(o){return field(o,['subject','subjectName','name','title','materialName','fileName'])||'Study Material'}
function semNo(v){const n=norm(v);for(let i=1;i<=6;i++)if(new RegExp('\\b('+i+'|'+(['','first','second','third','fourth','fifth','sixth'][i])+ '|'+i+'st|'+i+'nd|'+i+'rd|'+i+'th)\\b').test(n))return i;const m=n.match(/semester\s*([1-6])/);return m?Number(m[1]):0}
function typeKey(v){const n=norm(v);if(n.includes('question bank')||n.includes('solved question')||n.includes('important question')||n.includes('imp que'))return 'Question Bank';if(n.includes('practical'))return 'Practical File';if(n.includes('book'))return 'Book';if(n.includes('pyq')||n.includes('previous year'))return 'PYQ';if(n.includes('note'))return 'Notes';return String(v||'Notes')}
function typeLabel(t){return ({'Important Questions':'Imp. Que.','Question Bank':'Question Bank','Practical File':'Prac. File','Book':'Book','Notes':'Notes','PYQ':'PYQ'})[t]||t}
function branchMatches(record,branch){
 const b=norm(field(record,['branch','branchName','department','category']));
 // Common first-year records are available to every branch.
 if(['common','all branches','all branch','all'].includes(b)||b.includes('all branches'))return true;
 if(!b||!branchMap[branch])return false;
 const target=branchMap[branch].keys.map(norm);
 // Accept common spelling variants used by Earning uploads and Admin branch selectors.
 const aliases={
  'computer science':'computer science',
  'computer sciences':'computer science',
  'computer science engineering':'computer science',
  'computer sciences engineering':'computer science',
  'computer engineering':'computer science',
  'cse':'computer science',
  'cs':'computer science',
  'civil':'civil engineering',
  'mechanical':'mechanical engineering',
  'electrical':'electrical engineering',
  'electronics':'electronics engineering',
  'it':'information technology',
  'agricultural':'agriculture engineering',
  'agriculture':'agriculture engineering'
 };
 const canonical=v=>aliases[v]||v;
 return target.includes(b)||target.some(t=>canonical(t)===canonical(b));
}
function hasBranchData(key){
 // A branch becomes available as soon as at least one published material, syllabus,
 // or WhatsApp record exists for it. Accept all field spellings used by Admin uploads.
 const usable=o=>o&&o.status!=='deleted'&&o.status!=='draft'&&!!docUrl(o);
 return allMaterials.some(o=>usable(o)&&branchMatches(o,key)) ||
        allSyllabus.some(o=>usable(o)&&branchMatches(o,key)) ||
        allWhatsApp.some(o=>usable(o)&&branchMatches(o,key));
}
function updateBranchCards(){
 document.querySelectorAll('#notesPage .grid-2 .card-box, #notesPage .card-box').forEach(card=>{
  const call=card.getAttribute('onclick')||'';let key=(call.match(/navigateTo\(['"]([^'"]+)['"]\)/)||[])[1];
  if(!key){const label=card.querySelector('p')?.textContent||'';key=Object.keys(branchMap).find(k=>norm(branchMap[k].name)===norm(label));}
  if(!key||!branchMap[key])return;
  const ready=hasBranchData(key);card.classList.toggle('de-branch-ready',ready);card.classList.toggle('de-branch-soon',!ready);
  card.setAttribute('aria-label',branchMap[key].name+(ready?' — Open materials':' — Coming Soon'));
  if(!ready){let badge=card.querySelector('.de-branch-soon-label');if(!badge){badge=document.createElement('small');badge.className='de-branch-soon-label';badge.textContent='COMING SOON';card.appendChild(badge);}}
  else card.querySelector('.de-branch-soon-label')?.remove();
 });
}
function renderSubjects(){
 const branch=branchMap[activeBranch];
 const semesters=[1,2,3,4,5,6];
 const host=$('deBmSemesterContent');if(!host)return;
 host.innerHTML=semesters.map(sem=>{
  const rows=allMaterials.filter(o=>o&&o.status!=='deleted'&&branchMatches(o,activeBranch)&&semNo(field(o,['semester','semesterName','sem','yearSemester']))===sem&&docUrl(o));
  const subjects=new Map();rows.forEach(o=>{const subject=docTitle(o),key=norm(subject);if(!key)return;if(!subjects.has(key))subjects.set(key,{name:subject,docs:[]});subjects.get(key).docs.push({type:typeKey(field(o,['materialType','materialCategory','material','type','resourceType'])||'Notes'),url:docUrl(o),record:o});});
  const cards=[...subjects.values()].sort((a,b)=>a.name.localeCompare(b.name));
  const content=cards.length?'<div class="de-bm-subject-grid">'+cards.map(sub=>{const types=['Book','Notes','PYQ','Question Bank','Practical File'];const btns=types.filter(t=>sub.docs.some(d=>d.type===t&&d.url)).map(t=>`<button class="de-bm-material-btn" type="button" data-semester="${sem}" data-subject="${esc(sub.name)}" data-type="${esc(t)}"><i class="fas ${t==='Book'?'fa-book':t==='Notes'?'fa-note-sticky':t==='PYQ'?'fa-file-lines':t==='Question Bank'?'fa-circle-question':'fa-flask'}"></i>${t==='Question Bank'?'Question Bank':typeLabel(t)}</button>`).join('');return `<article class="de-bm-subject"><div class="de-bm-subject-icon"><i class="fas fa-book-open"></i></div><h3>${esc(sub.name)}</h3><div class="de-bm-materials">${btns}</div></article>`;}).join('')+'</div>':`<div class="de-bm-empty"><i class="fas fa-folder-open"></i>No study material uploaded for Semester ${sem} yet.</div>`;
  const suffix=sem===1?"st":sem===2?"nd":sem===3?"rd":"th";return `<div class="de-bm-title">${sem}${suffix} <span>Semester</span></div>${content}`;
 }).join('');
 const status=$('deBmStatus');if(status)status.textContent='';
}
function openSubjectType(subject,type,semester){const matches=allMaterials.filter(o=>o&&o.status!=='deleted'&&branchMatches(o,activeBranch)&&semNo(field(o,['semester','semesterName','sem','yearSemester']))===Number(semester)&&norm(docTitle(o))===norm(subject)&&typeKey(field(o,['materialType','materialCategory','material','type','resourceType'])||'Notes')===type&&docUrl(o));if(matches.length===1){window.open(docUrl(matches[0]),'_blank','noopener,noreferrer');return}if(matches.length>1){const choices=matches.map((o,i)=>`${i+1}. ${field(o,['title','name','fileName'])||docTitle(o)}`).join('\n');const pick=prompt(`Choose a file:\n${choices}\nEnter number`);const item=matches[Number(pick)-1];if(item)window.open(docUrl(item),'_blank','noopener,noreferrer');}}
window.__deOpenCommonSubjectMaterial=function(subject,type,semester){activeBranch='common';openSubjectType(subject,type,semester);};
function renderSyllabus(){
 const box=$('deBmSyllabus');if(!box)return;
 const rows=allSyllabus.filter(o=>o&&o.status!=='deleted'&&branchMatches(o,activeBranch)&&docUrl(o)).sort((a,b)=>Number(a.year||0)-Number(b.year||0));
 box.innerHTML=rows.length?rows.map(o=>{
  const label=o.yearLabel||((o.year?String(o.year)+'':'')+' Year').trim();
  const branchName=norm(field(o,['branch','branchName']))==='common'?'Common First Year Diploma':branchMap[activeBranch].name+' Diploma';
  return `<button class="de-bm-doc syllabus" type="button" data-open-url="${esc(docUrl(o))}">
   <span class="de-bm-doc-icon"><i class="fas fa-file-pdf"></i></span>
   <span class="de-bm-doc-title">${esc(label)} Syllabus</span>
   <span class="de-bm-doc-subtitle">${esc(branchName)}</span>
   <span class="de-bm-doc-action"><i class="fas fa-eye"></i> Open PDF</span>
  </button>`;
 }).join(''):'<div class="de-bm-empty"><i class="fas fa-file-circle-xmark"></i>No syllabus uploaded for this branch yet.</div>';
}
function renderWhatsApp(){
 const box=$('deBmWhatsApp');if(!box)return;
 const rows=allWhatsApp.filter(o=>o&&o.status!=='deleted'&&branchMatches(o,activeBranch)&&docUrl(o));
 box.innerHTML=rows.length?rows.map(o=>{
  const branchName=field(o,['branch','branchName'])||branchMap[activeBranch].name;
  return `<button class="de-bm-doc whatsapp" type="button" data-open-url="${esc(docUrl(o))}">
   <span class="de-bm-doc-icon"><i class="fab fa-whatsapp"></i></span>
   <span class="de-bm-doc-title">WhatsApp Community</span>
   <span class="de-bm-doc-subtitle">Join the ${esc(branchName)} student community for notes, PYQs, updates and study material.</span>
   <span class="de-bm-doc-action"><i class="fab fa-whatsapp"></i> Join Group</span>
  </button>`;
 }).join(''):'<div class="de-bm-empty"><i class="fab fa-whatsapp"></i>WhatsApp group link is coming soon.</div>';
}
function activateTab(tab){document.querySelectorAll('.de-bm-tab').forEach(b=>b.classList.toggle('active',b.dataset.deBmTab===tab));document.querySelectorAll('.de-bm-panel').forEach(p=>p.classList.toggle('active',p.dataset.deBmPanel===tab));if(tab==='syllabus')renderSyllabus();if(tab==='whatsapp')renderWhatsApp();}
document.addEventListener('click',e=>{const tab=e.target.closest('[data-de-bm-tab]');if(tab){activateTab(tab.dataset.deBmTab);return}const material=e.target.closest('.de-bm-material-btn');if(material){openSubjectType(material.dataset.subject,material.dataset.type,material.dataset.semester);return}const link=e.target.closest('[data-open-url]');if(link){window.open(link.dataset.openUrl,'_blank','noopener,noreferrer');}});
function isCommonRecord(o){const b=norm(field(o,['branch','branchName','department','category']));return ['common','all branches','all branch','all','all branches common syllabus','all branches (common syllabus)'].includes(b)||b.includes('all branches');}
function commonSubjectsFor(sem){
 const raw=commonSubjectCatalog?.common?.semesters?.[sem]??commonSubjectCatalog?.common?.semesters?.[String(sem)]??[];
 let list=Array.isArray(raw)?raw:Object.values(raw||{});
 list=list.map(x=>String(x?.name||x?.subject||x||'').trim()).filter(Boolean);
 const uploaded=allMaterials.filter(o=>o&&o.status!=='deleted'&&isCommonRecord(o)&&semNo(field(o,['semester','semesterName','sem','yearSemester']))===Number(sem)&&docUrl(o)).map(docTitle);
 const seen=new Set(list.map(norm));uploaded.forEach(x=>{if(!seen.has(norm(x))){seen.add(norm(x));list.push(x);}});
 return list;
}
function renderCommonSemester(sem){
 activeBranch='common';activeSemester=Number(sem)||1;
 const host=$('deCommonSem'+sem+'Subjects');if(!host)return;
 const subjects=commonSubjectsFor(sem);
 if(!subjects.length){host.innerHTML='<div class="de-sem-hub-empty"><i class="fas fa-folder-open"></i><b>Common subjects are being updated.</b><span>First-year common subject list will appear here when available.</span></div>';return;}
 host.innerHTML=subjects.map((subject,index)=>{
  const docs=allMaterials.filter(o=>o&&o.status!=='deleted'&&isCommonRecord(o)&&semNo(field(o,['semester','semesterName','sem','yearSemester']))===Number(sem)&&norm(docTitle(o))===norm(subject)&&docUrl(o));
  const types=['Book','Notes','PYQ','Question Bank','Practical File'];
  const buttons=types.filter(t=>docs.some(d=>typeKey(field(d,['materialType','materialCategory','material','type','resourceType'])||'Notes')===t)).map(t=>`<button class="de-sem-hub-material-btn" type="button" data-common-subject="${esc(subject)}" data-common-sem="${sem}" data-common-type="${esc(t)}"><i class="fas ${t==='Book'?'fa-book':t==='Notes'?'fa-note-sticky':t==='PYQ'?'fa-file-lines':t==='Question Bank'?'fa-circle-question':'fa-flask'}"></i>${t==='Question Bank'?'Important Questions':typeLabel(t)}</button>`).join('');
  return `<article class="de-sem-hub-subject"><div class="de-sem-hub-subject-icon"><i class="fas fa-book-open"></i></div><div class="de-sem-hub-subject-name">${esc(subject)}</div><div class="de-sem-hub-materials">${buttons||'<span class="de-sem-hub-no-file">Study material will be available soon.</span>'}</div></article>`;
 }).join('');
}
function renderCommonSyllabus(sem){
 const box=$('deCommonSem'+sem+'Syllabus');if(!box)return;
 const rows=allSyllabus.filter(o=>o&&o.status!=='deleted'&&isCommonRecord(o)&&docUrl(o)).filter(o=>{const y=norm(field(o,['year','yearLabel','academicYear','courseYear']));const sn=semNo(field(o,['semester','semesterName','sem','title','name']));if(y)return y==='1'||y.includes('first year')||y.includes('1st year');return !sn||sn===1||sn===2;});
 box.innerHTML=rows.length?rows.map(o=>`<button class="de-sem-hub-doc" type="button" data-sem-open-url="${esc(docUrl(o))}"><span class="de-sem-hub-doc-icon"><i class="fas fa-file-pdf"></i></span><b>${esc(field(o,['yearLabel','title','name'])||'First Year Syllabus')}</b><small>Common First Year Diploma Syllabus</small><span class="de-sem-hub-open"><i class="fas fa-eye"></i> View Syllabus</span></button>`).join(''):'<div class="de-sem-hub-empty"><i class="fas fa-file-circle-xmark"></i><b>First-year syllabus will appear here.</b><span>Admin-uploaded Common First Year syllabus will be shown in both semesters.</span></div>';
}
function renderCommonWhatsApp(sem){
 const box=$('deCommonSem'+sem+'WhatsApp');if(!box)return;
 const rows=allWhatsApp.filter(o=>o&&o.status!=='deleted'&&isCommonRecord(o)&&docUrl(o)).filter(o=>{const sn=semNo(field(o,['semester','semesterName','sem','title','name','groupName']));return !sn||sn===Number(sem);});
 box.innerHTML=rows.length?rows.map(o=>`<button class="de-sem-hub-doc whatsapp" type="button" data-sem-open-url="${esc(docUrl(o))}"><span class="de-sem-hub-doc-icon"><i class="fab fa-whatsapp"></i></span><b>${esc(field(o,['title','name','groupName'])||((Number(sem)===1?'1st':'2nd')+' Semester WhatsApp Group'))}</b><small>Join the Common First Year student group.</small><span class="de-sem-hub-open"><i class="fab fa-whatsapp"></i> Join Group</span></button>`).join(''):'<div class="de-sem-hub-empty"><i class="fab fa-whatsapp"></i><b>WhatsApp group link is coming soon.</b><span>The group uploaded by Admin for this semester will appear here.</span></div>';
}
function refreshCommonSemester(sem){renderCommonSemester(sem);renderCommonSyllabus(sem);renderCommonWhatsApp(sem);}
window.__deCommonSemesterSubjects=commonSubjectsFor;
window.__deRefreshCommonSemester=refreshCommonSemester;
function setupBranch(id){if(!branchMap[id])return;window.resetBranchQuickLinks?.();activeBranch=id;window.activeBranchForQuickLinks=id;window.branchNameQuickLinks=branchMap[id].name;activateTab('semester');renderSubjects();renderSyllabus();renderWhatsApp();const title=$('deBmSemesterTitle');if(title)title.textContent='';}
document.querySelector('#notesPage .grid-2')?.addEventListener('click',e=>{
 const card=e.target.closest('.card-box');if(!card)return;
 const call=card.getAttribute('onclick')||'';let key=(call.match(/navigateTo\(['\"]([^'\"]+)['\"]\)/)||[])[1];
 if(!key){const label=card.querySelector('p')?.textContent||'';key=Object.keys(branchMap).find(k=>norm(branchMap[k].name)===norm(label));}
 if(key&&branchMap[key]&&!hasBranchData(key)){e.preventDefault();e.stopImmediatePropagation();window.showComingSoonBranch?.(branchMap[key].name);}
},true);
const originalNavigate=window.navigateTo;if(typeof originalNavigate==='function'&&!originalNavigate.__deBmWrapped){const wrapped=function(id,...args){if(branchMap[id]){if(!hasBranchData(id)){window.showComingSoonBranch?.(branchMap[id].name);return false;}const result=originalNavigate.call(this,'deBranchMaterialPage',...args);setTimeout(()=>{setupBranch(id);updateBranchCards();window.scrollTo({top:0,left:0,behavior:'instant'});document.documentElement.scrollTop=0;document.body.scrollTop=0;},80);return result}return originalNavigate.call(this,id,...args)};wrapped.__deBmWrapped=true;window.navigateTo=wrapped;}
window.addEventListener('popstate',()=>{const p=document.querySelector('.page.active-page');if(p&&branchMap[p.id])setupBranch(p.id)});
function watch(path,cb){const u=onValue(ref(db,path),snap=>{const out=[];if(snap.exists())snap.forEach(ch=>{const v=ch.val();if(v&&typeof v==='object')out.push({id:ch.key,...v})});cb(out)},err=>console.error('Branch data load error '+path,err));unsubs.push(u)}
watch('branchMaterials',v=>{allMaterials=v;renderSubjects();renderSyllabus();renderWhatsApp();[1,2].forEach(refreshCommonSemester);updateBranchCards();});
watch('branchSyllabus',v=>{allSyllabus=v;renderSyllabus();[1,2].forEach(refreshCommonSemester);updateBranchCards();});
watch('branchWhatsApp',v=>{allWhatsApp=v;renderWhatsApp();[1,2].forEach(refreshCommonSemester);updateBranchCards();});
onValue(ref(db,'branchSubjectMaster/newCatalog'),snap=>{commonSubjectCatalog=snap.val()||{};[1,2].forEach(refreshCommonSemester);},err=>console.warn('Common semester subject catalog could not be loaded',err));
// Keep branch availability badges synchronized even when the branch grid is rendered later.
const branchGrid=document.querySelector('#notesPage .grid-2');
if(branchGrid&&window.MutationObserver){new MutationObserver(()=>updateBranchCards()).observe(branchGrid,{childList:true,subtree:true});}
setTimeout(updateBranchCards,250);setTimeout(updateBranchCards,1200);
