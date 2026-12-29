

/* Embedded from js/admin-script-030.js */

import { getApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase, ref, get, set } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
(async function(){
 'use strict';
 // Reuse the default Firebase app directly; no window bridge or timing race.
 const PATH='branchSubjectMaster/newCatalog'; let master={}; const $=id=>document.getElementById(id);
 let app, auth, db;
 try { app=getApp(); auth=getAuth(app); db=getDatabase(app); }
 catch(initError) { console.error('Branch Subject Master Firebase init failed:',initError); const st=$('deBranchMasterStatus'); if(st)st.textContent='Firebase initialization failed: '+(initError?.message||initError)+'. Check the main Firebase configuration and reload.'; return; }
 const standard=['Civil Engineering', 'Computer Science', 'Electrical Engineering', 'Electronics Engineering', 'Mechanical Engineering', 'Information Technology', 'Agriculture Engineering'];
 const requestedSyllabusBranches=['Civil Engineering', 'Computer Science', 'Electrical Engineering', 'Electronics Engineering', 'Mechanical Engineering', 'Information Technology', 'Agriculture Engineering', 'Architectural Assistantship', 'Glass & Ceramics Engineering', 'Chemical Technology (Fertilizer)', 'Chemical Technology (Rubber & Plastic)', 'Civil Engineering (Environmental & Pollution Control)', 'Dairy Engineering', 'Electrical Engineering (Industrial Control)', 'Electronics Engineering (Modern Consumer Electronics Appliances)', 'Electronics Engineering (Advanced Microprocessor & Interface)', 'Electronics Engineering (Micro Electronics)', 'Electrical & Electronics Engineering', 'Leather Technology Footwear (Computer Aided Shoe Design)', 'Instrumentation & Control Engineering', 'Leather Technology (Tanning)', 'Mechanical Engineering (Automobile)', 'Mechanical Engineering (Computer Aided Design)', 'Mechanical Engineering (Production)', 'Mechanical Engineering (Refrigeration & Air Conditioning)', 'Mechanical Engineering (Repair & Maintenance)', 'Textile Chemistry', 'Textile Technology', 'Chemical Engineering', 'Chemical Engineering (Petro Chemical)', 'Paint Technology', 'Plastic Mould Technology', 'Electronics & Communication Engineering', 'Carpet Technology', 'Food Technology', 'Paper & Pulp Technology', 'Textile Engineering', 'Mining Engineering', 'Civil and Environment. Engineering', 'Communication and Computer Networking', 'Renewable Energy', 'Printing Technology'];
 const semNames=['1st Semester','2nd Semester','3rd Semester','4th Semester','5th Semester','6th Semester'];
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function normBranch(v){const raw=String(v||'').trim();const k=raw.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const aliases={'agricultural':'Agricultural Engineering','agriculture':'Agricultural Engineering','agri':'Agricultural Engineering','civil':'Civil Engineering','electrical':'Electrical Engineering','electronics':'Electronics Engineering','mechanical':'Mechanical Engineering','computer science':'Computer Science Engineering','computer':'Computer Science Engineering','cs':'Computer Science Engineering','cse':'Computer Science Engineering','information technology':'Information Technology','it':'Information Technology'};return aliases[k]||raw;}
 function orderedEntries(){return Object.entries(master).filter(([k])=>k!=='common' && master[k] && typeof master[k]==='object').sort((a,b)=>(Number(b[1]?.order)||0)-(Number(a[1]?.order)||0));}
 function render(){
  const box=$('deBranchEditorList');if(!box)return;const entries=orderedEntries();
  if(!entries.length){box.innerHTML='<div style="padding:22px;text-align:center;border:1px dashed #cbd5e1;border-radius:14px;color:#64748b">No branch folders yet. Add a branch above to get started.</div>';return;}
  const commonCard=`<article data-common-editor style="border:1px solid #93c5fd;border-radius:15px;background:#eff6ff;overflow:hidden"><div style="padding:14px"><b style="color:#1d4ed8">Common — 1st & 2nd Semester (All Branches)</b><p style="margin:5px 0 10px;color:#475569;font-size:12px">यहाँ जो subjects save होंगे, वे सभी branches के 1st और 2nd Semester में अपने-आप उपलब्ध होंगे।</p><div class="de-sem-grid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${semNames.slice(0,2).map((n,i)=>`<label style="font-size:12px;font-weight:800;color:#334155">${n}<textarea data-common-sem="${i+1}" style="display:block;width:100%;box-sizing:border-box;min-height:82px;margin-top:5px;padding:9px;border:1px solid #cbd5e1;border-radius:9px;font:12px Arial;background:#fff" placeholder="One subject per line">${esc((master.common?.semesters?.[i+1]||[]).join('\n'))}</textarea></label>`).join('')}</div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button type="button" data-save-common style="border:0;background:#2563eb;color:#fff;border-radius:9px;padding:9px 15px;font-weight:850">Save Common Subjects</button></div></div></article>`;
  box.innerHTML=commonCard+entries.map(([key,b])=>`<article data-branch-key="${esc(key)}" style="border:1px solid #dbeafe;border-radius:15px;background:#fff;overflow:hidden">
   <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px">
    <button type="button" data-open-branch="${esc(key)}" aria-expanded="false" style="display:flex;align-items:center;gap:11px;flex:1;min-width:0;border:0;background:transparent;text-align:left;cursor:pointer;color:#172554">
     <span style="width:42px;height:42px;flex:none;border-radius:12px;background:#eff6ff;color:#2563eb;display:grid;place-items:center"><i class="fa-solid fa-folder"></i></span>
     <span style="min-width:0"><b style="display:block;font-size:14px">${esc(b.name||key)}</b><small style="display:block;color:#64748b;font-size:11px;margin-top:3px">Branch folder · ${[1,2,3,4,5,6].reduce((n,sem)=>n+subjectList(b.name,sem).length,0)} subjects · 6 Semesters</small></span>
     <i class="fa-solid fa-chevron-down" data-branch-chevron style="margin-left:auto;color:#64748b"></i>
    </button>
    <button type="button" data-remove-branch="${esc(key)}" title="Delete branch folder" style="border:0;background:#fee2e2;color:#b91c1c;border-radius:9px;padding:8px 10px;font-weight:800">Delete</button>
   </div>
   <div data-branch-editor hidden style="border-top:1px solid #e5edf8;padding:14px;background:#f8fbff">
    <p style="margin:0 0 12px;color:#64748b;font-size:12px">इस branch के अंदर सभी 6 semesters दिखेंगे। 1st और 2nd Semester के subjects Common Master से अपने-आप आएँगे; 3rd–6th Semester के subjects इसी branch में अलग-अलग save होंगे।</p>
    <div class="de-sem-grid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
     ${semNames.slice(0,2).map((n,i)=>`<label style="font-size:12px;font-weight:800;color:#334155">${n}<textarea readonly aria-readonly="true" style="display:block;width:100%;box-sizing:border-box;min-height:82px;margin-top:5px;padding:9px;border:1px solid #bfdbfe;border-radius:9px;font:12px Arial;background:#eef6ff;color:#334155" placeholder="Common subjects will appear here">${esc(subjectList(b.name,i+1).join('\n'))}</textarea><small style="color:#64748b;font-weight:500">Shared across all branches · edit in Common section above</small></label>`).join('')}
     ${semNames.slice(2).map((n,i)=>`<label style="font-size:12px;font-weight:800;color:#334155">${n}<textarea data-sem="${i+3}" style="display:block;width:100%;box-sizing:border-box;min-height:82px;margin-top:5px;padding:9px;border:1px solid #cbd5e1;border-radius:9px;font:12px Arial;background:#fff" placeholder="One subject per line">${esc((b.semesters&&b.semesters[i+3]||[]).join('\n'))}</textarea></label>`).join('')}
    </div>
    <div style="display:flex;justify-content:flex-end;gap:9px;margin-top:13px"><button type="button" data-cancel-branch-edit style="border:1px solid #cbd5e1;background:#fff;color:#475569;border-radius:9px;padding:9px 13px;font-weight:800">Close</button><button type="button" data-save-branch="${esc(key)}" style="border:0;background:#16a34a;color:#fff;border-radius:9px;padding:9px 15px;font-weight:850">Save Subjects</button></div>
   </div>
  </article>`).join('');
 }
 const FOUNDER_UID='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
 function isFounder(){return !!auth.currentUser && auth.currentUser.uid===FOUNDER_UID;}
 function founderOnlyWarning(){alert('Founder Access Required\n\nOnly Founder can upload or manage Branches and Subjects. Please contact the Founder.');}
 function requireFounder(){if(isFounder())return true;founderOnlyWarning();return false;}
 function addBranch(name){if(!requireFounder())return '';name=normBranch(name);if(!name||name.toLowerCase()==='common')return '';const key=name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');if(!master[key])master[key]={name,order:Date.now(),semesters:{}};return key;}
 async function load(){
  const status=$('deBranchMasterStatus');
  try{if(!get||!ref||!set||!db)throw new Error('Firebase connection is not initialized. Reload the Admin Panel.');
   if(status)status.textContent='Loading branch folders…';const snap=await get(ref(db,PATH));master=snap.exists()?(snap.val()||{}):{};
   let seeded=false;requestedSyllabusBranches.forEach(name=>{const exists=Object.values(master).some(x=>x&&String(x.name||'').trim().toLowerCase()===name.toLowerCase());if(!exists){const key=name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');master[key]={name,order:Date.now()+Math.random(),semesters:{}};seeded=true;}});if(seeded)await set(ref(db,PATH),master);
   render();populateAll();if(status)status.textContent='All branches loaded. Every branch folder displays Semesters 1–6: Semesters 1–2 are shared Common subjects, while Semesters 3–6 are branch-specific.';
  }catch(e){render();populateAll();if(status)status.textContent='Load failed: '+(e?.message||e)+' — check branchSubjectMaster rules in diplomaengineers-869df.';console.error('Branch master load failed:',e);}
 }
 function branches(){return ['Common',...orderedEntries().map(([,x])=>x.name).filter(Boolean)];}
 function subjectList(branch,sem){const semester=Number(String(sem||'').match(/[1-6]/)?.[0]||sem);if(!semester)return [];const common=(master.common?.semesters?.[semester]||[]).map(x=>String(x).trim()).filter(Boolean);if(String(branch||'').toLowerCase()==='common')return semester<=2?[...new Set(common)]:[];if(semester<=2)return [...new Set(common)];const b=Object.values(master).find(x=>x&&x.name===branch);return [...new Set((b?.semesters?.[semester]||[]).map(x=>String(x).trim()).filter(Boolean))];}
 function fillSelect(el,opts,placeholder,keep=true){if(!el)return;const old=el.value;el.innerHTML=`<option value="">${esc(placeholder)}</option>`+opts.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');if(keep&&opts.includes(old))el.value=old;}
 function populateAll(){
  const branchFields=['iqBranch','tsBranch','courseCategory','hnuBranch','bmBranch'];
  branchFields.forEach(id=>{const el=$(id);if(!el)return;const current=el.value;const common=false;el.innerHTML=(common?'<option value="Common">Common — All Branches</option>':'')+branches().map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');if(branches().includes(current)||current==='Common'||current==='Other')el.value=current;});
  updateSubjectControl('iqBranch','iqSemester','iqSubject');updateSubjectControl('tsBranch','tsSemester','tsSubject');updateSubjectControl('hnuBranch','hnuSemester','hnuSubject');
  renderCourseSubjectChoices();
  document.querySelectorAll('select[data-de-branch-master="1"]').forEach(el=>{const old=el.value;el.innerHTML='<option value="">Select Branch</option>'+branches().map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');if(branches().includes(old))el.value=old;});
 }
 async function addMasterSubject(branch,sem,name){if(!requireFounder())return false;branch=String(branch||'').trim();const sm=String(sem||'').match(/[1-6]/)?.[0];name=String(name||'').trim();if(!branch||!sm||!name)return false;const key=branch.toLowerCase()==='common'?'common':Object.keys(master).find(k=>k!=='common'&&master[k]?.name===branch);if(!key&&branch.toLowerCase()!=='common')addBranch(branch);const targetKey=branch.toLowerCase()==='common'?'common':(Object.keys(master).find(k=>k!=='common'&&master[k]?.name===branch));if(branch.toLowerCase()==='common'&&Number(sm)>2)return false;if(branch.toLowerCase()!=='common'&&Number(sm)<3)return false;const target=master[targetKey]||(master[targetKey]={name:branch,semesters:{}});target.semesters=target.semesters||{};target.semesters[sm]=target.semesters[sm]||[];if(!target.semesters[sm].some(x=>String(x).toLowerCase()===name.toLowerCase()))target.semesters[sm].push(name);await set(ref(db,PATH),master);render();populateAll();return true;}
 window.__deAddMasterSubject=addMasterSubject;window.__deGetMasterSubjects=subjectList;
 function updateSubjectControl(branchId,semId,subjectId){const branch=$(branchId),sem=$(semId),subject=$(subjectId);if(!branch||!sem||!subject)return;const update=()=>{const list=subjectList(branch.value,sem.value);const old=subject.value;subject.innerHTML='<option value="">'+(branch.value&&sem.value?'Select Subject':'Select Branch & Semester first')+'</option>'+list.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')+'<option value="__ADD_NEW__">+ Add New Subject</option>';if(list.includes(old))subject.value=old;};subject.addEventListener('change',async()=>{if(subject.value!=='__ADD_NEW__')return;const name=prompt('Enter new subject name:');if(name&&await addMasterSubject(branch.value,sem.value,name)){update();subject.value=name.trim();}else update();});branch.addEventListener('change',update);sem.addEventListener('change',update);update();}

 function renderCourseSubjectChoices(selectedBySemester={}){const box=$('courseSubjectChoices');if(!box)return;const branch=$('courseCategory')?.value||'';const selected=[...document.querySelectorAll('input[name="courseSemesterChoice"]:checked')].map(x=>x.value);const previous=new Set([...box.querySelectorAll('input[data-course-subject]:checked')].map(x=>x.dataset.subject+'|'+x.dataset.semester));Object.entries(selectedBySemester||{}).forEach(([sem,arr])=>(arr||[]).forEach(sub=>previous.add(sub+'|'+sem)));if(!branch||!selected.length){box.innerHTML='<span style="color:#64748b;font-size:12px">Select a branch and at least one semester first.</span>';$('courseSubjects').value='';return;}let html='';selected.forEach(label=>{const sem=String(label).match(/[1-6]/)?.[0];const list=subjectList(branch,sem);html+=`<div style="grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;font-weight:900;color:#1d4ed8;margin-top:7px"><span>${esc(label)}</span><button type="button" data-course-add-subject="${esc(sem)}" style="border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:8px;padding:5px 9px;font-size:11px;font-weight:800">+ Add New</button></div>`;if(!list.length){html+=`<small style="color:#b45309">No subjects found yet.</small>`;}else html+=list.map(sub=>{const checked=previous.has(sub+'|'+label)||previous.has(sub+'|'+sem);return `<label style="display:flex;align-items:center;gap:8px;padding:9px;border:1px solid #e2e8f0;border-radius:9px;background:#fff;font-size:12px"><input type="checkbox" data-course-subject data-subject="${esc(sub)}" data-semester="${esc(label)}" ${checked?'checked':''} style="width:auto;margin:0">${esc(sub)}</label>`;}).join('');});box.innerHTML=html;syncCourseSubjectText();box.querySelectorAll('input[data-course-subject]').forEach(ch=>ch.addEventListener('change',syncCourseSubjectText));}
 function syncCourseSubjectText(){const box=$('courseSubjectChoices'),ta=$('courseSubjects');if(!box||!ta)return;const map={};box.querySelectorAll('input[data-course-subject]:checked').forEach(ch=>{(map[ch.dataset.semester]??=[]).push(ch.dataset.subject);});ta.value=[...new Set(Object.values(map).flat())].join('\n');ta.dataset.subjectsBySemester=JSON.stringify(map);}
 window.__deRenderCourseSubjectChoices=renderCourseSubjectChoices;window.__deSyncCourseSubjectText=syncCourseSubjectText;

 $('deAddBranch')?.addEventListener('click',async()=>{
  if(!requireFounder())return;
  const input=$('deNewBranchName'),status=$('deBranchMasterStatus'),btn=$('deAddBranch'),key=addBranch(input?.value||'');
  if(!key){if(status)status.textContent='Enter a valid branch name first.';return;}
  try{btn.disabled=true;if(status)status.textContent='Saving new branch folder…';await set(ref(db,PATH),master);
   const verify=await get(ref(db,PATH));if(!verify.exists())throw new Error('Firebase save could not be verified.');
   master=verify.val()||{};input.value='';render();populateAll();
   if(status)status.textContent='Branch folder saved. Open the folder to add semester-wise subjects, then press Save Subjects.';
  }catch(e){if(status)status.textContent='Branch save failed: '+(e?.message||e);console.error(e);}finally{btn.disabled=false;}
 });
 $('deBranchEditorList')?.addEventListener('click',async e=>{
  const open=e.target.closest('[data-open-branch]');
  if(open){const card=open.closest('[data-branch-key]'),panel=card?.querySelector('[data-branch-editor]'),isOpen=panel&&!panel.hidden;if(panel){panel.hidden=isOpen;open.setAttribute('aria-expanded',String(!isOpen));const icon=open.querySelector('[data-branch-chevron]');if(icon)icon.className=isOpen?'fa-solid fa-chevron-down':'fa-solid fa-chevron-up';}return;}
  const close=e.target.closest('[data-cancel-branch-edit]');
  if(close){const card=close.closest('[data-branch-key]'),panel=card?.querySelector('[data-branch-editor]'),opener=card?.querySelector('[data-open-branch]');if(panel)panel.hidden=true;opener?.setAttribute('aria-expanded','false');const icon=opener?.querySelector('[data-branch-chevron]');if(icon)icon.className='fa-solid fa-chevron-down';return;}
  const save=e.target.closest('[data-save-branch]');
  if(save){if(!requireFounder())return;const card=save.closest('[data-branch-key]'),key=save.dataset.saveBranch,status=$('deBranchMasterStatus');
   try{save.disabled=true;if(status)status.textContent='Saving semester subjects to this branch folder…';const semesters={};
    card.querySelectorAll('textarea[data-sem]').forEach(t=>{semesters[t.dataset.sem]=[...new Set(t.value.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean))];});
    master[key].semesters=semesters;await set(ref(db,PATH),master);const verify=await get(ref(db,PATH));if(!verify.exists())throw new Error('Firebase save could not be verified.');
    master=verify.val()||{};render();populateAll();document.querySelector(`[data-branch-key="${key}"] [data-open-branch]`)?.click();
    if(status)status.textContent='Subjects saved. This branch now displays all 6 semesters; Semesters 1–2 are shared Common subjects and Semesters 3–6 are saved separately for this branch. Upload forms use this same master list. Existing uploaded records were not changed.';
   }catch(err){if(status)status.textContent='Subject save failed: '+(err?.message||err);console.error(err);}finally{save.disabled=false;}return;
  }
  const del=e.target.closest('[data-remove-branch]');
  if(del){if(!requireFounder())return;const status=$('deBranchMasterStatus'),key=del.dataset.removeBranch;if(confirm('Delete this branch folder and its new subject master list? Existing uploaded content will not be deleted.')){try{delete master[key];await set(ref(db,PATH),master);render();populateAll();if(status)status.textContent='Branch folder deleted. Existing uploaded content was not changed.';}catch(err){if(status)status.textContent='Delete failed: '+(err?.message||err);}}}
 });
 $('deBranchEditorList')?.addEventListener('click',async e=>{const save=e.target.closest('[data-save-common]');if(!save)return;if(!requireFounder())return;try{save.disabled=true;const semesters={};document.querySelectorAll('[data-common-sem]').forEach(t=>{semesters[t.dataset.commonSem]=[...new Set(t.value.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean))];});master.common=master.common||{};master.common.name='Common';master.common.semesters={1:semesters[1]||[],2:semesters[2]||[]};await set(ref(db,PATH),master);const verify=await get(ref(db,PATH));master=verify.val()||{};render();populateAll();if($('deBranchMasterStatus'))$('deBranchMasterStatus').textContent='Common Semester 1 & 2 subjects saved and shared with all branches.';}catch(err){if($('deBranchMasterStatus'))$('deBranchMasterStatus').textContent='Common subjects save failed: '+(err?.message||err);}finally{save.disabled=false;}});
 $('courseSubjectChoices')?.addEventListener('click',async e=>{const btn=e.target.closest('[data-course-add-subject]');if(!btn)return;if(!requireFounder())return;const name=prompt('Enter new subject name for '+btn.dataset.courseAddSubject+' Semester:');if(name&&await addMasterSubject($('courseCategory')?.value,btn.dataset.courseAddSubject,name))renderCourseSubjectChoices();});
 $('deBranchMasterClose')?.addEventListener('click',()=>$('deBranchMasterModal').style.display='none');
 $('courseCategory')?.addEventListener('change',()=>renderCourseSubjectChoices());$('courseSemesterChoices')?.addEventListener('change',()=>renderCourseSubjectChoices());
 document.querySelector('[data-upload-target="branchmaster"]')?.addEventListener('click',e=>{if(!requireFounder()){e.preventDefault();e.stopImmediatePropagation();return;}$('uploadHubModal').style.display='none';$('deBranchMasterModal').style.display='block';load();});
 // Re-sync master choices after existing admin sections open/render their forms.
 document.addEventListener('click',e=>{if(e.target.closest('[data-upload-target="important"],[data-upload-target="test"],[data-upload-target="notes"],[data-upload-target="course"]'))setTimeout(populateAll,350);});
 onAuthStateChanged(auth,u=>{if(u)load();});
})();


