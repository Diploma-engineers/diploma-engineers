/* Embedded: js/app/app-script-023.js */
import {getApp, getApps, initializeApp} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {getDatabase, ref, get} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
const snConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
const snApp=getApps().find(a=>a.name==="newsApp")||initializeApp(snConfig,"newsApp");const snDb=getDatabase(snApp);
const sn$=id=>document.getElementById(id);let snRows=[],snPath=[],snActive=null,snObjectUrl=null;
const snEsc=v=>String(v??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function snField(r,k){const aliases={branch:["branchName","department","courseBranch"],semester:["semesterName","sem"],subject:["subjectName","subjectTitle","folderName"],title:["fileName","originalFileName"]};let v=r?.[k];if(v==null||String(v).trim()===""){for(const a of (aliases[k]||[])){if(r?.[a]!=null&&String(r[a]).trim()!==""){v=r[a];break;}}}return String(v??"").trim()||({branch:"Common / All Branches",semester:"Semester not set",subject:"Subject not set",title:"Untitled Notes"}[k]||"")}
function snSemesterLabel(value){
 const raw=String(value??"").trim();
 const n=raw.toLowerCase().replace(/\s+/g," ");
 const map={"1":"1st Semester","1st":"1st Semester","first":"1st Semester","first semester":"1st Semester","1st semester":"1st Semester","2":"2nd Semester","2nd":"2nd Semester","second":"2nd Semester","second semester":"2nd Semester","2nd semester":"2nd Semester","3":"3rd Semester","3rd":"3rd Semester","third":"3rd Semester","third semester":"3rd Semester","3rd semester":"3rd Semester","4":"4th Semester","4th":"4th Semester","fourth":"4th Semester","fourth semester":"4th Semester","4th semester":"4th Semester","5":"5th Semester","5th":"5th Semester","fifth":"5th Semester","fifth semester":"5th Semester","5th semester":"5th Semester","6":"6th Semester","6th":"6th Semester","sixth":"6th Semester","sixth semester":"6th Semester","6th semester":"6th Semester"};
 if(map[n])return map[n];
 const m=n.match(/^(\d+)(?:st|nd|rd|th)?(?:\s*semester)?$/);if(m&&Number(m[1])>=1&&Number(m[1])<=6){const x=Number(m[1]);return x+(x===1?"st":x===2?"nd":x===3?"rd":"th")+" Semester";}
 return raw;
}
function snLevel(r){return [snField(r,"branch"),snSemesterLabel(snField(r,"semester")),snField(r,"subject")];}
function snFiltered(){const q=(sn$("snSearch")?.value||"").trim().toLowerCase();return snRows.filter(r=>!q||[r.branch,r.semester,r.subject,r.title,r.originalFileName].join(" ").toLowerCase().includes(q))}
function snCrumbs(){const el=sn$("snCrumbs");if(!el)return;const names=["All Branches",...snPath];el.innerHTML=names.map((n,i)=>`${i?'<span>›</span>':''}<button type="button" data-sn-crumb="${i}">${snEsc(n)}</button>`).join("");el.querySelectorAll("[data-sn-crumb]").forEach(b=>b.onclick=()=>{snPath=snPath.slice(0,Number(b.dataset.snCrumb));snActive=null;snRender()})}
function snRender(){
 const status=sn$("snStatus"),grid=sn$("snFolders"),reader=sn$("snReader");if(!status||!grid)return;
 snCrumbs();reader.hidden=true;grid.hidden=false;
 const rows=snFiltered();
 if(snPath.length<3){
  const k=["branch","semester","subject"][snPath.length];
  const groups=[...new Set(rows.filter(r=>snPath.every((v,i)=>snLevel(r)[i]===v)).map(r=>snLevel(r)[snPath.length]))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  status.textContent="";
  grid.innerHTML=groups.length?groups.map(g=>{
   const subset=rows.filter(r=>snLevel(r)[snPath.length]===g&&snPath.every((v,j)=>snLevel(r)[j]===v));
   const sems=[...new Set(subset.map(r=>snField(r,"semester")).filter(x=>x&&x!=="Semester not set"))];
   return `<button class="sn-item" type="button" data-sn-group="${snEsc(g)}"><span class="sn-icon"><i class="fas ${snPath.length===2?'fa-book-open':'fa-folder'}"></i></span><span><strong>${snEsc(g)}</strong><small>${subset.length} ${snPath.length===2?'notes file(s)':(snPath.length===0?'semester folder(s)':'subject folder(s)')}</small></span></button>`;
  }).join(""):'<div class="sn-empty">Admin Panel से Notes upload होने के बाद यहाँ दिखाई देंगे।</div>';
  grid.querySelectorAll("[data-sn-group]").forEach(btn=>btn.onclick=()=>{snPath.push(btn.dataset.snGroup);snRender()});
 }else{
  const files=rows.filter(r=>snPath.every((v,i)=>snLevel(r)[i]===v));
  status.textContent="";
  grid.innerHTML=files.length?files.map(r=>`<button class="sn-item" type="button" data-sn-file="${snEsc(r.id)}"><span class="sn-icon"><i class="fas ${snFileUrl(r,['pdfUrl','pdfURL','pdf','fileUrl','url','link'])?'fa-file-pdf':'fa-file-lines'}"></i></span><span><strong>${snEsc(r.title||r.fileName||"Notes")}</strong><small>${snEsc(r.originalFileName||"Study Notes")} • Open</small></span></button>`).join(""):'<div class="sn-empty">No notes uploaded for this subject yet.</div>';
  grid.querySelectorAll("[data-sn-file]").forEach(btn=>btn.onclick=()=>snOpen(btn.dataset.snFile));
 }
 const top=document.getElementById('snFolderTopbar');
 if(top){top.hidden=!snPath.length;const title=document.getElementById('snFolderTitle');if(title)title.textContent=snPath[snPath.length-1]||'Notes';}
}
function snSafeDocument(raw){const d=new DOMParser().parseFromString(String(raw||""),"text/html");d.querySelectorAll("script,iframe,object,embed,form,base").forEach(n=>n.remove());d.querySelectorAll("*").forEach(el=>[...el.attributes].forEach(a=>{if(a.name.toLowerCase().startsWith("on")||a.name.toLowerCase()==="srcdoc"||((a.name.toLowerCase()==="href"||a.name.toLowerCase()==="src")&&/^\\s*javascript:/i.test(a.value)))el.removeAttribute(a.name)}));const fix=d.createElement("style");fix.id="de-sn-image-fit-fix";fix.textContent="html,body{max-width:100%;overflow-wrap:anywhere}body img{max-width:100%!important;height:auto!important;object-fit:contain!important;object-position:center!important}body img[alt*=logo i],body .logo img,body .brand img,body header img{width:auto!important;max-width:min(100%,680px)!important;max-height:150px!important;object-fit:contain!important;display:block!important;margin:8px auto!important}table{max-width:100%!important}*{box-sizing:border-box}";d.head.appendChild(fix);return "<!doctype html>"+d.documentElement.outerHTML}
function snFileUrl(r,keys){for(const k of keys){const v=String(r?.[k]||'').trim();if(v)return v;}return ''}
async function snOpen(id){
 const status=sn$("snStatus");
 try{
  status.innerHTML='<i class="fas fa-spinner fa-spin"></i> Opening file…';
  const r=snRows.find(x=>x.id===id);if(!r)throw new Error('File not found');
  snActive={...r};
  const raw=snFileUrl(r,['pdfUrl','pdfURL','pdfLink','pdf','fileUrl','fileURL','fileLink','url','link','driveUrl','googleDriveUrl']);
  const html=r.htmlContent||r.html||r.content||'';
  const frame=sn$('snFrame');if(snObjectUrl){URL.revokeObjectURL(snObjectUrl);snObjectUrl=null;}
  const driveId=(raw.match(/drive\.google\.com\/(?:file\/d|document\/d)\/([^/?#]+)/i)||raw.match(/[?&]id=([^&#]+)/i)||[])[1];
  const isDrive=!!driveId;
  const isPdf=!!(r.pdfUrl||r.pdfURL||r.pdf||r.mimeType==='application/pdf'||/\.pdf(?:[?#]|$)/i.test(raw));
  if(raw){
   if(isDrive){window.open(raw,'_blank','noopener,noreferrer');status.textContent='Google Drive link browser में खुल गया। Back दबाकर Subject Folder पर लौटें।';return;}
   if(isPdf){
    frame.src=raw;
    sn$('snDownload').innerHTML='<i class="fas fa-file-pdf"></i> Open PDF';sn$('snDownload').dataset.mode='direct';sn$('snDownload').hidden=false;snActive.downloadUrl=raw;
   }else{
    window.open(raw,'_blank','noopener,noreferrer');
    status.textContent='Link opened in a new tab. Back दबाकर Subject Folder पर लौटें।';
    return;
   }
  }else{
   if(!html)throw new Error('Uploaded file URL/content missing. Admin Panel में PDF या link upload करें.');
   const blob=new Blob([snSafeDocument(html)],{type:'text/html'});snObjectUrl=URL.createObjectURL(blob);frame.src=snObjectUrl;
   sn$('snDownload').innerHTML='<i class="fas fa-file-pdf"></i> Download PDF';sn$('snDownload').dataset.mode='html';sn$('snDownload').hidden=false;
  }
  sn$('snFolders').hidden=true;sn$('snReader').hidden=false;sn$('snTools').hidden=true;status.textContent='';
  const top=document.getElementById('snFolderTopbar');if(top)top.hidden=false;
  const title=document.getElementById('snFolderTitle');if(title)title.textContent=r.title||r.fileName||'PDF Notes';
  sn$('snReader').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){status.textContent='File open नहीं हो पाई: '+e.message;}
}
async function snLoad(){
 const status=sn$("snStatus");if(!status)return;
 status.innerHTML='<i class="fas fa-spinner fa-spin"></i> Firebase से Normal Notes लोड हो रहे हैं…';
 try{
  const snap=await get(ref(snDb,"uploadedNotes"));
  const raw=snap.val()||{};
  snRows=Object.entries(raw).filter(([id,v])=>{
   if(!v||typeof v!=="object")return false;
   const state=String(v.status??v.publishStatus??"published").trim().toLowerCase();
   return !["deleted","draft","unpublished","hidden","disabled","false"].includes(state)
    &&!!(v.htmlContent||v.html||v.content||v.pdfUrl||v.pdfURL||v.pdfLink||v.pdf||v.videoUrl||v.videoURL||v.video||v.fileUrl||v.fileLink||v.url||v.link||v.googleDriveUrl);
  }).map(([id,data])=>({...data,id,html:data.htmlContent||data.html||data.content||"",originalFileName:data.fileName||data.originalFileName||"Normal Study Notes"}))
   .sort((a,b)=>(Number(b.updatedAt)||Number(b.createdAt)||0)-(Number(a.updatedAt)||Number(a.createdAt)||0));
  snPath=[];snActive=null;snRender();
 }catch(e){
  console.error("Sort Notes Firebase read error",e);
  status.innerHTML='Notes load नहीं हुए। Firebase Database Rules में <b>/uploadedNotes</b> का read permission check करें।<br><button type="button" id="snRetryLoad" style="margin-top:10px;padding:9px 14px;border:0;border-radius:9px;background:#2563eb;color:#fff;font-weight:700">Retry</button><br><small>'+snEsc(e.message||"")+'</small>';
  sn$("snRetryLoad")?.addEventListener("click",snLoad);
 }
}
async function snEnsurePdf(){if(typeof window.html2pdf==="function")return;await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";s.onload=resolve;s.onerror=()=>reject(new Error("PDF library load नहीं हुई; internet check करें."));document.head.appendChild(s)});}
async function snDownload(){
 if(!snActive)return;
 const btn=sn$("snDownload"),old=btn.innerHTML;
 if(btn.dataset.mode==='video'||btn.dataset.mode==='direct'){
   const url=snActive.downloadUrl||'';if(!url)return;
   const a=document.createElement('a');a.href=url;a.download=(snActive.originalFileName||snActive.title|| (btn.dataset.mode==='video'?'study-video.mp4':'study-notes.pdf'));a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();return;
 }
 btn.disabled=true;btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> Notes PDF तैयार हो रही है…';
 let exportFrame=null;
 try{
  const preview=sn$("snFrame"),srcDoc=preview?.contentDocument;
  if(!srcDoc?.body)throw new Error('Notes preview अभी तैयार नहीं है। Notes को दोबारा खोलकर कुछ सेकंड बाद प्रयास करें।');
  const bodyText=(srcDoc.body.innerText||srcDoc.body.textContent||'').replace(/\s+/g,' ').trim();
  const visualCount=srcDoc.body.querySelectorAll('img,svg,canvas,table,figure').length;
  if(bodyText.length<3&&!visualCount)throw new Error('Uploaded HTML के अंदर कोई पढ़ने योग्य content नहीं मिला।');

  // Export the complete HTML document, not an isolated body clone. This keeps
  // the uploaded stylesheet, fonts, table rules, diagrams and semantic layout.
  const docClone=srcDoc.documentElement.cloneNode(true);
  docClone.querySelectorAll('script,noscript,button,.no-print,.pdf-ignore,[data-html2canvas-ignore="true"]').forEach(n=>n.remove());
  let head=docClone.querySelector('head');
  if(!head){head=docClone.insertBefore(srcDoc.createElement('head'),docClone.firstChild);}
  const meta=srcDoc.createElement('meta');meta.setAttribute('charset','UTF-8');head.prepend(meta);
  const viewport=srcDoc.createElement('meta');viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';head.appendChild(viewport);
  const pdfStyle=srcDoc.createElement('style');
  pdfStyle.textContent=`
   @page{size:A4 portrait;margin:0}
   html{width:718px!important;min-width:718px!important;max-width:718px!important;height:auto!important;margin:0 auto!important;padding:0!important;overflow:visible!important;background:#fff!important}
   body#deNotesPdfRoot{display:block!important;position:relative!important;float:none!important;transform:none!important;width:718px!important;min-width:718px!important;max-width:718px!important;height:auto!important;min-height:0!important;margin:0 auto!important;padding:18px 20px 22px 20px!important;overflow:visible!important;background:#fff!important;color:#172033!important;font-family:Arial,Helvetica,sans-serif!important;font-size:12px!important;line-height:1.45!important;box-sizing:border-box!important}
   #deNotesPdfRoot *{box-sizing:border-box!important}
   #deNotesPdfRoot hr{display:none!important;border:0!important;height:0!important;margin:0!important;padding:0!important}
   #deNotesPdfRoot p,#deNotesPdfRoot li,#deNotesPdfRoot td,#deNotesPdfRoot th,#deNotesPdfRoot blockquote{font-size:inherit;line-height:1.45;overflow-wrap:anywhere;word-wrap:break-word;orphans:3;widows:3}
   /* Prevent PDF page boundaries from cutting through a text paragraph or bullet line. */
   #deNotesPdfRoot p,#deNotesPdfRoot li,#deNotesPdfRoot blockquote{break-inside:avoid!important;page-break-inside:avoid!important;overflow:visible!important;height:auto!important;max-height:none!important}
   #deNotesPdfRoot ul,#deNotesPdfRoot ol{overflow:visible!important;height:auto!important;max-height:none!important}
   #deNotesPdfRoot p * ,#deNotesPdfRoot li *{max-height:none!important}
   #deNotesPdfRoot h1{font-size:22px;line-height:1.2;max-width:100%;overflow-wrap:anywhere}
   #deNotesPdfRoot h2{font-size:19px;line-height:1.25;max-width:100%;overflow-wrap:anywhere}
   #deNotesPdfRoot h3{font-size:16px;line-height:1.25;max-width:100%;overflow-wrap:anywhere}
   #deNotesPdfRoot h4,#deNotesPdfRoot h5,#deNotesPdfRoot h6{max-width:100%;overflow-wrap:anywhere}
   #deNotesPdfRoot img,#deNotesPdfRoot svg,#deNotesPdfRoot canvas,#deNotesPdfRoot video,#deNotesPdfRoot iframe{max-width:100%!important;object-fit:contain}
   #deNotesPdfRoot img,#deNotesPdfRoot video{height:auto}
   #deNotesPdfRoot table{width:auto;max-width:100%!important;border-collapse:collapse;table-layout:auto;overflow-wrap:anywhere}#deNotesPdfRoot td,#deNotesPdfRoot th{overflow-wrap:anywhere;word-break:normal}#deNotesPdfRoot>*{max-width:100%!important}#deNotesPdfRoot .row{max-width:100%!important;margin-left:0!important;margin-right:0!important}
   #deNotesPdfRoot pre,#deNotesPdfRoot code{max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
   #deNotesPdfRoot .container,#deNotesPdfRoot .wrapper,#deNotesPdfRoot .content,#deNotesPdfRoot .main,#deNotesPdfRoot .page{max-width:100%}
   .de-pdf-unit-start{display:block!important;position:relative!important;left:-20px!important;top:14px!important;width:calc(100% + 40px)!important;max-width:none!important;background:#123d70!important;color:#fff!important;padding:9px 12px!important;margin:0 0 26px!important;border-radius:2px!important;font-size:17px!important;font-weight:800!important;line-height:1.3!important;break-before:page!important;page-break-before:always!important;break-after:avoid!important;page-break-after:avoid!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}.de-pdf-unit-start:first-child{break-before:page!important;page-break-before:always!important}
   /* Hide only a trailing blue divider immediately before a forced Unit page break. */
   #deNotesPdfRoot .de-pdf-before-unit{border-bottom:0!important;box-shadow:none!important;outline:0!important}
   #deNotesPdfRoot .de-pdf-before-unit:after,#deNotesPdfRoot .de-pdf-before-unit:before{border:0!important;box-shadow:none!important}
   #deNotesPdfRoot .de-pdf-before-unit hr{display:none!important}
   .de-pdf-keep-together{break-inside:avoid!important;page-break-inside:avoid!important}
   #deNotesPdfRoot h1,#deNotesPdfRoot h2,#deNotesPdfRoot h3,#deNotesPdfRoot h4,#deNotesPdfRoot h5,#deNotesPdfRoot h6{break-after:avoid-page!important;page-break-after:avoid!important;orphans:3;widows:3}
   /* Keep-together is applied by JS only to figures/images/tables that fit on one A4 content page.
      Do not force every table row or every visual to a new page: that creates large blank gaps. */
   #deNotesPdfRoot table,#deNotesPdfRoot figure,#deNotesPdfRoot .diagram,#deNotesPdfRoot .diagram-container,#deNotesPdfRoot .image-container{break-inside:auto!important;page-break-inside:auto!important}
   #deNotesPdfRoot tr{break-inside:auto!important;page-break-inside:auto!important}
   @media print{html,body{overflow:visible!important}}
  `;
  head.appendChild(pdfStyle);

  exportFrame=document.createElement('iframe');
  exportFrame.setAttribute('aria-hidden','true');
  exportFrame.style.cssText='position:fixed;left:0;top:0;width:718px;height:1015px;border:0;z-index:-1;background:#fff;pointer-events:none;opacity:0;';
  document.body.appendChild(exportFrame);
  const exportDoc=exportFrame.contentDocument;
  exportDoc.open();exportDoc.write('<!doctype html>'+docClone.outerHTML);exportDoc.close();
  await new Promise(resolve=>{
   const check=()=>{if(exportDoc.readyState==='complete')resolve();else setTimeout(check,80)};
   check();setTimeout(resolve,12000);
  });
  // IMPORTANT: html2pdf/html2canvas must run in the SAME browsing context as
  // the cloned notes DOM. Running the parent window's renderer on an iframe
  // element can produce a watermark-only/blank PDF on some Chromium builds.
  await new Promise((resolve,reject)=>{
   if(typeof exportFrame.contentWindow.html2pdf==='function')return resolve();
   const lib=exportDoc.createElement('script');
   lib.src='https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
   lib.onload=()=>typeof exportFrame.contentWindow.html2pdf==='function'?resolve():reject(new Error('PDF renderer iframe में initialize नहीं हुआ।'));
   lib.onerror=()=>reject(new Error('PDF library load नहीं हुई; internet connection जाँचें।'));
   exportDoc.head.appendChild(lib);
   setTimeout(()=>reject(new Error('PDF renderer load timeout.')),20000);
  });
  // Keep the original BODY in place. Re-parenting all children into a new MAIN
  // breaks uploaded styles that depend on body > element selectors and can make
  // the PDF appear blank. Capture the real rendered document body instead.
  const root=exportDoc.documentElement,exportBody=exportDoc.body;
  root.style.setProperty('width','718px','important');
  root.style.setProperty('min-width','718px','important');
  root.style.setProperty('max-width','718px','important');
  root.style.setProperty('height','auto','important');
  root.style.setProperty('overflow','visible','important');
  root.style.setProperty('margin','0','important');
  root.style.setProperty('padding','0','important');
  exportBody.id='deNotesPdfRoot';
  exportBody.style.setProperty('display','block','important');
  exportBody.style.setProperty('position','relative','important');
  exportBody.style.setProperty('width','718px','important');
  exportBody.style.setProperty('min-width','718px','important');
  exportBody.style.setProperty('max-width','718px','important');
  exportBody.style.setProperty('height','auto','important');
  exportBody.style.setProperty('min-height','0','important');
  exportBody.style.setProperty('overflow','visible','important');
  exportBody.style.setProperty('margin','0 auto','important');
  exportBody.style.setProperty('transform','none','important');
  exportBody.style.setProperty('padding','18px 20px 22px 20px','important');
  const pdfRoot=exportBody;
  // Add a dedicated, centered A4 cover page before the uploaded notes content.
  // Metadata comes from the selected Firebase Notes record, not guessed values.
  const cover=exportDoc.createElement('section');
  cover.className='de-notes-pdf-cover';
  cover.style.cssText='width:100%;height:900px;min-height:900px;max-height:900px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;overflow:hidden;page-break-after:always;break-after:page;padding:40px 34px;background:#fff;color:#172033;margin:0;';
  const coverBrand=exportDoc.createElement('div');
  coverBrand.textContent='DIPLOMA ENGINEERS';
  coverBrand.style.cssText='font-family:Arial,sans-serif;font-size:30px;line-height:1.2;font-weight:900;letter-spacing:2px;color:#123d70;margin:0 0 54px;text-align:center;';
  const coverLabel=exportDoc.createElement('div');
  coverLabel.textContent='STUDY NOTES';
  coverLabel.style.cssText='font-family:Arial,sans-serif;font-size:13px;font-weight:800;letter-spacing:4px;color:#64748b;margin:0 0 18px;text-align:center;';
  const coverSubject=exportDoc.createElement('div');
  coverSubject.textContent=String(snActive.subjectName||snActive.subject||snActive.title||'Subject Notes');
  coverSubject.style.cssText='font-family:Arial,sans-serif;font-size:32px;line-height:1.3;font-weight:900;color:#123d70;max-width:100%;overflow-wrap:anywhere;text-align:center;margin:0 auto 34px;';
  const coverMeta=exportDoc.createElement('div');
  coverMeta.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;width:100%;max-width:470px;margin:0 auto 48px;';
  const branchValue=String(snActive.branch||snActive.branchName||snActive.category||'Diploma Engineering');
  const semesterValue=String(snActive.semester||snActive.semesterName||snActive.term||snActive.year||'Semester');
  [["BRANCH",branchValue],["SEMESTER",semesterValue]].forEach(([label,value])=>{
   const row=exportDoc.createElement('div');
   row.style.cssText='width:100%;padding:15px 18px;border:1.5px solid #d8e3f1;border-radius:10px;background:#f7faff;text-align:center;box-sizing:border-box;';
   const small=exportDoc.createElement('div');small.textContent=label;small.style.cssText='font-family:Arial,sans-serif;font-size:11px;letter-spacing:2px;font-weight:800;color:#64748b;margin-bottom:6px;';
   const valueEl=exportDoc.createElement('div');valueEl.textContent=value;valueEl.style.cssText='font-family:Arial,sans-serif;font-size:19px;line-height:1.35;font-weight:800;color:#172033;overflow-wrap:anywhere;';
   row.append(small,valueEl);coverMeta.appendChild(row);
  });
  const coverBy=exportDoc.createElement('div');
  coverBy.textContent='BY @DIPLOMA_ENGINEERS';
  coverBy.style.cssText='font-family:Arial,sans-serif;font-size:15px;font-weight:900;letter-spacing:1.8px;color:#123d70;text-align:center;border-top:2px solid #123d70;padding-top:18px;min-width:270px;';
  cover.append(coverBrand,coverLabel,coverSubject,coverMeta,coverBy);
  pdfRoot.insertBefore(cover,pdfRoot.firstChild);
  // Only constrain elements that can exceed the page; preserve normal layout,
  // margins, flex/grid structure, floats and positioning of the original notes.
  pdfRoot.querySelectorAll('*').forEach(el=>{
   el.style.setProperty('box-sizing','border-box','important');
   const tag=el.tagName;
   if(['IMG','SVG','CANVAS','VIDEO','IFRAME'].includes(tag)){
    el.style.setProperty('max-width','100%','important');
    if(tag==='IMG'||tag==='VIDEO')el.style.setProperty('height','auto','important');
   }
   if(tag==='TABLE'){el.style.setProperty('max-width','100%','important');el.style.setProperty('border-collapse','collapse','important');}
   if(['P','LI','TD','TH','BLOCKQUOTE','PRE','CODE'].includes(tag)){el.style.setProperty('overflow-wrap','anywhere','important');el.style.setProperty('max-width','100%','important');}
   const cs=exportDoc.defaultView.getComputedStyle(el);
   const rect=el.getBoundingClientRect();
   // Resize only fixed/inline widths that are wider than the A4 content area.
   if(rect.width>708 && ['DIV','SECTION','ARTICLE','MAIN','TABLE','PRE','FIGURE'].includes(tag)){
    el.style.setProperty('max-width','100%','important');
    if(tag==='TABLE')el.style.setProperty('width','100%','important');
   }
   // Correct elements pushed beyond the left page edge by explicit offsets,
   // without flattening every element's position or transform.
   if(rect.left < -2 && (cs.position==='absolute'||cs.position==='fixed')){
    el.style.setProperty('left','0','important');
    el.style.setProperty('right','auto','important');
   }
  });
  await Promise.all([...exportBody.querySelectorAll('img')].map(img=>{
   if(img.complete&&img.naturalWidth)return Promise.resolve();
   return new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;setTimeout(resolve,12000)});
  }));
  try{await exportDoc.fonts.ready;}catch(e){}
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const renderedText=(pdfRoot.innerText||pdfRoot.textContent||'').replace(/\s+/g,' ').trim();
  const renderedVisuals=pdfRoot.querySelectorAll('img,svg,canvas,table,figure,video').length;
  if(renderedText.length<3&&!renderedVisuals)throw new Error('PDF export copy में notes content नहीं आया। मूल HTML को सुरक्षित रखते हुए दोबारा Notes खोलें।');
  if(!pdfRoot.firstElementChild&&!renderedText)throw new Error('PDF export content खाली है; PDF डाउनलोड रोक दिया गया है ताकि खाली PDF न बने।');

  // Recognize Unit / इकाई headings, even when the uploaded HTML uses a
  // paragraph or styled div instead of a heading element.
  const unitPattern=/^\s*(?:unit|इकाई)\s*(?:[-:–.]?\s*)(?:[ivxlcdm]+|\d+)\b/i;
  [...pdfRoot.querySelectorAll('h1,h2,h3,h4,h5,h6,p,div,section,strong,b')].forEach(el=>{
   const t=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();
   if(!t||t.length>=90||!unitPattern.test(t))return;
   // Avoid applying the page break twice to a wrapper and its nested heading.
   const nested=[...el.querySelectorAll('h1,h2,h3,h4,h5,h6,p,div,section,strong,b')].some(child=>{
    const ct=(child.innerText||child.textContent||'').replace(/\s+/g,' ').trim();
    return ct.length>0&&ct.length<90&&unitPattern.test(ct);
   });
   if(!nested){
    el.classList.add('de-pdf-unit-start');
    // The first Unit follows the cover page break; do not force another page break,
    // which would create an empty watermark-only page between cover and notes.
    if(!pdfRoot.querySelector('.de-pdf-first-unit')){
     el.classList.add('de-pdf-first-unit');
     el.style.setProperty('break-before','auto','important');
     el.style.setProperty('page-break-before','auto','important');
    }
    // The last content block before a new Unit must not leave a blue divider
    // at the bottom edge of the previous PDF page.
    let prev=el.previousElementSibling;
    while(prev && !((prev.innerText||prev.textContent||'').trim())) prev=prev.previousElementSibling;
    if(prev)prev.classList.add('de-pdf-before-unit');
   }
  });
  // Keep diagrams/figures/tables together only when each fits on one A4
  // content page. Oversized ones are allowed to continue across pages.
  const keepCandidates=[...pdfRoot.querySelectorAll('figure,.diagram,.diagram-container,.image-container,.note-image,.figure,.chart,table,img,svg,canvas')];
  keepCandidates.forEach(el=>{
   const h=el.getBoundingClientRect().height;
   if(h>0&&h<980)el.classList.add('de-pdf-keep-together');
   else el.classList.remove('de-pdf-keep-together');
  });
  const safe=v=>String(v||'').normalize('NFKD').replace(/[^a-z0-9-]+/gi,'_').replace(/^_+|_+$/g,'');
  const subjectForFile=snActive.subjectName||snActive.subject||snActive.title||'Subject';
  const filename=(safe(subjectForFile)||'Subject')+'_Notes_by_Diploma_Engineers.pdf';
  btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> PDF बनाई जा रही है…';
  const fullHeight=Math.max(1015,Math.ceil(pdfRoot.scrollHeight||pdfRoot.getBoundingClientRect().height||1015));
  const opt={
   margin:7,filename, // A4-safe numeric margin; avoids legacy Invalid margin array errors.
   image:{type:'jpeg',quality:0.98},
   html2canvas:{scale:2,useCORS:true,allowTaint:false,backgroundColor:'#ffffff',windowWidth:718,windowHeight:fullHeight,logging:false,scrollX:0,scrollY:0,imageTimeout:30000,foreignObjectRendering:false,removeContainer:true},
   jsPDF:{unit:'mm',format:'a4',orientation:'portrait',compress:true},
   pagebreak:{mode:['css','legacy'],before:['.de-pdf-unit-start:not(.de-pdf-first-unit)'],avoid:['.de-pdf-keep-together','p','li','blockquote']}
  };
  const pdf=await exportFrame.contentWindow.html2pdf().set(opt).from(pdfRoot).toPdf().get('pdf');
  const total=pdf.internal.getNumberOfPages();
  if(!total)throw new Error('PDF renderer ने कोई page नहीं बनाया।');
  // Refuse a blank/watermark-only output.
  if(fullHeight>1300&&total===1)throw new Error('PDF में पूरा HTML content capture नहीं हुआ। कृपया दोबारा प्रयास करें।');

  // Exact Diploma Engineers PDF logo, centered on every page.
  const logoUrl='https://diplomaengineers.vercel.app/pdf-logo.png';
  const logoImg=new Image();logoImg.crossOrigin='anonymous';logoImg.decoding='async';logoImg.src=logoUrl;
  let watermarkData=null;
  try{
   await new Promise((resolve,reject)=>{
    if(logoImg.complete&&logoImg.naturalWidth)return resolve();
    logoImg.onload=resolve;logoImg.onerror=()=>reject(new Error('logo unavailable'));
    setTimeout(()=>reject(new Error('logo timeout')),8000);
   });
   const markCanvas=document.createElement('canvas');markCanvas.width=1200;markCanvas.height=1200;
   const markCtx=markCanvas.getContext('2d');
   const maxW=1050,maxH=1050,scale=Math.min(maxW/logoImg.naturalWidth,maxH/logoImg.naturalHeight);
   const mw=logoImg.naturalWidth*scale,mh=logoImg.naturalHeight*scale;
   markCtx.clearRect(0,0,1200,1200);markCtx.globalAlpha=0.10;
   markCtx.drawImage(logoImg,(1200-mw)/2,(1200-mh)/2,mw,mh);
   watermarkData=markCanvas.toDataURL('image/png');
  }catch(logoError){console.warn('PDF watermark skipped; continuing download.',logoError)}
  for(let i=1;i<=total;i++){
   pdf.setPage(i);const pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();
   if(watermarkData){const wmW=112,wmH=112;pdf.saveGraphicsState?.();pdf.addImage(watermarkData,'PNG',(pw-wmW)/2,(ph-wmH)/2,wmW,wmH,undefined,'FAST');pdf.restoreGraphicsState?.();}
   // Draw a clean, complete page border on every notes/content page.
   // The separate full-page promotional image added below intentionally has
   // no border or watermark over it, so its artwork remains edge-to-edge.
   pdf.setDrawColor(35,72,119);
   pdf.setLineWidth(0.45);
   const inset=7.5;
   pdf.rect(inset,inset,pw-inset*2,ph-inset*2);
  }
  // Add the supplied 1024x1536 artwork as a true edge-to-edge A4 page BEFORE
  // the existing designed Notes cover. It is added directly to jsPDF rather
  // than the HTML capture so the page border/margins cannot overlap it.
  const notesIntroImageUrl='https://diplomaengineers.vercel.app/becf5501-c58f-4b36-8d20-4e996e420210.jpeg';
  const notesIntroImage=new Image();
  notesIntroImage.crossOrigin='anonymous';
  notesIntroImage.decoding='async';
  notesIntroImage.src=notesIntroImageUrl;
  await new Promise((resolve,reject)=>{
   if(notesIntroImage.complete&&notesIntroImage.naturalWidth)return resolve();
   notesIntroImage.onload=resolve;
   notesIntroImage.onerror=()=>reject(new Error('Notes first-page image load नहीं हुई। Internet connection जाँचें।'));
   setTimeout(()=>{if(!notesIntroImage.naturalWidth)reject(new Error('Notes first-page image loading timed out.'))},15000);
  });
  const introCanvas=document.createElement('canvas');
  introCanvas.width=notesIntroImage.naturalWidth||1024;
  introCanvas.height=notesIntroImage.naturalHeight||1536;
  const introCtx=introCanvas.getContext('2d');
  introCtx.drawImage(notesIntroImage,0,0,introCanvas.width,introCanvas.height);
  const introImageData=introCanvas.toDataURL('image/jpeg',0.99);
  pdf.addPage('a4','portrait');
  const introPageNumber=pdf.internal.getNumberOfPages();
  pdf.setPage(introPageNumber);
  const introW=pdf.internal.pageSize.getWidth();
  const introH=pdf.internal.pageSize.getHeight();
  // Full A4 bleed: no border, no watermark and no white margins on this page.
  pdf.addImage(introImageData,'JPEG',0,0,introW,introH,'notes-intro-full-page','FAST');
  if(typeof pdf.movePage==='function'){
   pdf.movePage(introPageNumber,1);
  }else{
   throw new Error('PDF library में page reorder सुविधा उपलब्ध नहीं है; first-page image सुरक्षित रूप से add नहीं की जा सकी।');
  }
  // Append the two supplied promotional artworks as the final two A4 pages.
  // They are added after the watermark/border pass, so both remain edge-to-edge
  // with their original aspect ratio and no border, watermark, or margins.
  const notesEndingImageUrls=[
   'https://diplomaengineers.vercel.app/9f5bc381-8084-4e96-a289-65d5ea461da6.jpeg',
   'https://diplomaengineers.vercel.app/9e3fa48c-291b-4e21-85d9-7d8e8649a5f4.jpeg '
  ];
  for(let endingIndex=0;endingIndex<notesEndingImageUrls.length;endingIndex++){
   const endingImg=new Image();
   endingImg.crossOrigin='anonymous';
   endingImg.decoding='async';
   endingImg.src=notesEndingImageUrls[endingIndex];
   await new Promise((resolve,reject)=>{
    if(endingImg.complete&&endingImg.naturalWidth)return resolve();
    endingImg.onload=resolve;
    endingImg.onerror=()=>reject(new Error('Short Notes की आखिरी image '+(endingIndex+1)+' load नहीं हुई। Internet connection या image URL जाँचें।'));
    setTimeout(()=>{if(!endingImg.naturalWidth)reject(new Error('Short Notes की आखिरी image '+(endingIndex+1)+' loading timed out.'))},15000);
   });
   const endingCanvas=document.createElement('canvas');
   endingCanvas.width=endingImg.naturalWidth||1080;
   endingCanvas.height=endingImg.naturalHeight||1526;
   const endingCtx=endingCanvas.getContext('2d');
   endingCtx.drawImage(endingImg,0,0,endingCanvas.width,endingCanvas.height);
   const endingImageData=endingCanvas.toDataURL('image/jpeg',0.99);
   pdf.addPage('a4','portrait');
   const endingW=pdf.internal.pageSize.getWidth();
   const endingH=pdf.internal.pageSize.getHeight();
   pdf.addImage(endingImageData,'JPEG',0,0,endingW,endingH,'notes-ending-'+(endingIndex+1),'FAST');
  }
  // Trigger download from the top-level page to avoid iframe download restrictions.
  const pdfBlob=pdf.output('blob');
  const downloadUrl=URL.createObjectURL(pdfBlob);
  const downloadLink=document.createElement('a');downloadLink.href=downloadUrl;downloadLink.download=filename;downloadLink.style.display='none';
  document.body.appendChild(downloadLink);downloadLink.click();downloadLink.remove();
  setTimeout(()=>URL.revokeObjectURL(downloadUrl),60000);
  btn.innerHTML='<i class="fas fa-check"></i> PDF Downloaded';
 }catch(e){console.error('Study Notes PDF error:',e);alert('PDF generate नहीं हुई: '+(e.message||'Please try again.'));}
 finally{try{exportFrame?.remove();}catch(e){}btn.disabled=false;setTimeout(()=>{btn.innerHTML=old;},1800);}
}
sn$("snDownload")?.addEventListener("click",snDownload);sn$("snSearch")?.addEventListener("input",()=>{snPath=[];snRender()});window.openSortNotesHome=()=>{snPath=[];snActive=null;snLoad()};
// Returns true when Back was handled inside Short Notes; false at its root.
window.deShortNotesGoBack=function(){
 const reader=sn$("snReader"),grid=sn$("snFolders"),tools=sn$("snTools"),status=sn$("snStatus");
 if(reader && !reader.hidden){
  reader.hidden=true;if(grid)grid.hidden=false;if(tools)tools.hidden=false;const top=document.getElementById("snFolderTopbar");if(top)top.hidden=!snPath.length;
  if(status)status.textContent="";
  snActive=null;
  const frame=sn$("snFrame");if(frame){frame.removeAttribute("src");frame.srcdoc="";}
  if(snObjectUrl){URL.revokeObjectURL(snObjectUrl);snObjectUrl=null;}
  window.scrollTo({top:0,left:0,behavior:"instant"});return true;
 }
 if(snPath.length){snPath.pop();snActive=null;snRender();window.scrollTo({top:0,left:0,behavior:"instant"});return true;}
 return false;
};
