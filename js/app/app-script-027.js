/* Embedded: js/app/app-script-027.js */
import {getApp,getApps,initializeApp} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {getDatabase,ref,get} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
const cfg={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
const app=getApps().find(a=>a.name==="courseNotesApp")||initializeApp(cfg,"courseNotesApp"),db=getDatabase(app);
const $=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let rows=[],path=[],ctx={},loaded=false;
const field=(r,...keys)=>{for(const k of keys){const v=String(r?.[k]??"").trim();if(v)return v;}return "";};
const norm=v=>String(v||"").toLowerCase().replace(/engineering|branch|semester|[^a-z0-9]/g,"");
function branchOf(r){return field(r,"branch","branchName","department","courseBranch")||"Common / All Branches";}
function semesterOf(r){return field(r,"semester","semesterName","sem")||"Semester not set";}
function subjectOf(r){return field(r,"subject","subjectName","subjectTitle","folderName","title")||"Other Notes";}
function fileUrl(r){return field(r,"pdfUrl","pdfURL","pdfLink","pdf","fileUrl","fileURL","fileLink","url","link","driveUrl","googleDriveUrl");}
function driveId(raw){return (String(raw).match(/drive\.google\.com\/(?:file\/d|document\/d)\/([^/?#]+)/i)||String(raw).match(/[?&]id=([^&#]+)/i)||[])[1]||"";}
function show(){$("deCourseNotesOverlay").classList.add("show");$("deCourseNotesOverlay").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
function hide(){$("deCourseNotesOverlay").classList.remove("show");$("deCourseNotesOverlay").setAttribute("aria-hidden","true");document.body.style.overflow="hidden";}
function back(){
 if($("dcnReader").classList.contains("show")){$("dcnReader").classList.remove("show");$("dcnFrame").removeAttribute("src");$("dcnGrid").style.display="grid";render();return true;}
 if(path.length){path.pop();render();return true;}hide();return true;
}
function same(a,b){const x=norm(a),y=norm(b);return !x||!y||x===y||x.includes(y)||y.includes(x);}
function pathMatch(r){
 const targetBranch=String(ctx.branch||"").trim(),targetSem=String(ctx.semester||"").trim();
 const branch=branchOf(r),semester=semesterOf(r);
 const branchOk=!targetBranch||/common|all/i.test(branch)||same(branch,targetBranch);
 const semOk=!targetSem||/^all/i.test(targetSem)||/^all/i.test(semester)||same(semester,targetSem);
 const wanted=Array.isArray(ctx.subjects)?ctx.subjects.filter(Boolean):[];
 const subjectOk=!wanted.length||wanted.some(x=>same(subjectOf(r),x));
 return branchOk&&semOk&&subjectOk;
}
function availableRows(){return rows.filter(pathMatch);}
function render(){
 $("dcnReader").classList.remove("show");$("dcnFrame").removeAttribute("src");$("dcnGrid").style.display="grid";
 $("dcnTitle").textContent=path[path.length-1]||"Course Notes";
 const base=availableRows();let values=[];
 if(path.length===0)values=[...new Set(base.map(branchOf))].sort((a,b)=>a.localeCompare(b));
 else if(path.length===1)values=[...new Set(base.filter(r=>same(branchOf(r),path[0])).map(semesterOf))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 else if(path.length===2)values=[...new Set(base.filter(r=>same(branchOf(r),path[0])&&same(semesterOf(r),path[1])).map(subjectOf))].sort((a,b)=>a.localeCompare(b));
 else values=base.filter(r=>same(branchOf(r),path[0])&&same(semesterOf(r),path[1])&&same(subjectOf(r),path[2]));
 const isFile=path.length>=3;
 $("dcnStatus").textContent="";
 $("dcnGrid").innerHTML=values.length?values.map((v,i)=>{const name=isFile?field(v,"title","fileName","originalFileName","name")||"Study Notes":v;const sub=isFile?field(v,"originalFileName","fileName","mimeType","type")||"Open file":(path.length===0?"Branch folders":path.length===1?"Semester folders":"Subject folders");const icon=isFile?(/pdf|application\/pdf/i.test(field(v,"mimeType","type","fileType","title","fileName")+" "+fileUrl(v))?"fa-file-pdf":"fa-file-lines"):"fa-folder";return `<button type="button" class="dcn-item" data-dcn-index="${i}"><span class="dcn-icon"><i class="fas ${icon}"></i></span><span><strong>${esc(name)}</strong><small>${esc(sub)}</small></span></button>`}).join(""):'<div class="dcn-status" style="grid-column:1/-1">इस स्तर पर कोई Notes उपलब्ध नहीं हैं।</div>';
 $("dcnGrid").querySelectorAll("[data-dcn-index]").forEach(b=>b.onclick=()=>{const v=values[Number(b.dataset.dcnIndex)];if(!isFile){path.push(v);render();}else openFile(v);});
}
function openFile(r){
 const raw=fileUrl(r);if(!raw){$("dcnStatus").textContent="File URL not found in this upload.";return;}
 if(driveId(raw)){window.open(raw,"_blank","noopener,noreferrer");$("dcnStatus").textContent="Google Drive link browser में खुल गया। Back दबाकर subject folder पर लौटें।";return;}
 const isPdf=!!(r.pdfUrl||r.pdfURL||r.pdf||String(r.mimeType||"").toLowerCase()==="application/pdf"||/\.pdf(?:[?#]|$)/i.test(raw));
 if(isPdf){$("dcnGrid").style.display="none";$("dcnReader").classList.add("show");$("dcnFrame").src=raw;$("dcnTitle").textContent=field(r,"title","fileName","originalFileName")||"PDF Notes";return;}
 window.open(raw,"_blank","noopener,noreferrer");$("dcnStatus").textContent="Link browser में खुल गया। Back दबाकर subject folder पर लौटें।";
}
async function load(){
 $("dcnStatus").innerHTML='<i class="fas fa-spinner fa-spin"></i> Loading notes…';
 try{if(!loaded){const snap=await get(ref(db,"uploadedNotes"));const raw=snap.val()||{};rows=Object.entries(raw).map(([id,v])=>({...v,id})).filter(r=>r&&typeof r==="object"&&!['deleted','draft','unpublished','hidden','disabled','false'].includes(String(r.status??r.publishStatus??'published').toLowerCase())&&!!fileUrl(r));loaded=true;}render();}
 catch(e){$("dcnStatus").textContent="Notes load नहीं हुए। Firebase /uploadedNotes read permission check करें. "+(e.message||"");}
}
window.deOpenCourseNotes=async function(context){ctx=context||{};path=[];show();await load();};
$("dcnBack").addEventListener("click",back);
window.deCourseNotesBack=back;
