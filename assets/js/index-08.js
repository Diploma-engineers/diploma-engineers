
import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import {getDatabase,ref,onValue} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';

const BRANCH_FIREBASE_CONFIG={
  apiKey:'AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo',
  authDomain:'diplomaengineers-869df.firebaseapp.com',
  databaseURL:'https://diplomaengineers-869df-default-rtdb.firebaseio.com',
  projectId:'diplomaengineers-869df',
  storageBucket:'diplomaengineers-869df.appspot.com',
  messagingSenderId:'356779436080',
  appId:'1:356779436080:web:4b28da380e547420d0e5'
};
const branchApp=getApps().find(a=>a.options?.projectId===BRANCH_FIREBASE_CONFIG.projectId)||initializeApp(BRANCH_FIREBASE_CONFIG,'deWebsiteBranches');
const branchDb=getDatabase(branchApp);
const branchTrack=document.getElementById('deAppBranchesTrack');
const APP_DOWNLOAD='https://diplomaengineers.vercel.app/downloadapp.html';
let branchMaterials={},branchSyllabus={},branchWhatsApp={};
let branchSourceReady={materials:false,syllabus:false,whatsapp:false};
let branchSourceErrors={materials:false,syllabus:false,whatsapp:false};

function bText(v){return String(v??'').trim();}
function bEscape(v){return bText(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function bNorm(v){return bText(v).toLowerCase().replace(/&amp;/g,'&').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function bValue(o,keys){for(const k of keys){if(o?.[k]!=null&&bText(o[k]))return bText(o[k]);}return '';}
function bUrl(o){return bValue(o,['pdfUrl','pdfLink','pdfURL','pdf','link','url','fileUrl','fileURL','downloadUrl','downloadURL','file','driveLink','storageUrl','storageURL','syllabusLink','whatsappLink','groupLink']);}
function bIsUsable(o){
  if(!o||typeof o!=='object'||!bUrl(o))return false;
  const status=bText(o.status||o.publishStatus||'').toLowerCase().replace(/[ _]+/g,'-');
  return !['deleted','draft','rejected','pending','unpublished','disabled','inactive','hidden','archived'].includes(status);
}
const branchAliases={
  'civil':'Civil Engineering','civil engg':'Civil Engineering',
  'computer':'Computer Science','cs':'Computer Science','cse':'Computer Science','computer sciences':'Computer Science','computer science engineering':'Computer Science','computer sciences engineering':'Computer Science','computer engineering':'Computer Science',
  'electrical':'Electrical Engineering','ee':'Electrical Engineering','electrical engg':'Electrical Engineering',
  'electronics':'Electronics Engineering','ec':'Electronics Engineering','electronics engg':'Electronics Engineering',
  'mechanical':'Mechanical Engineering','me':'Mechanical Engineering','mechanical engg':'Mechanical Engineering',
  'it':'Information Technology','information tech':'Information Technology',
  'agriculture':'Agriculture Engineering','agricultural':'Agriculture Engineering','agricultural engineering':'Agriculture Engineering',
  'chemical':'Chemical Engineering','chem':'Chemical Engineering',
  'auto':'Automobile Engineering','automobile':'Automobile Engineering'
};
function bBranchName(o){
  const candidates=[o?.branchName,o?.branch,o?.department,o?.category];
  for(const value of candidates){
    const raw=bText(value);if(!raw)continue;
    const n=bNorm(raw);
    if(['common','all','all branches','all branch','common syllabus','all branches common syllabus'].includes(n)||n.startsWith('all branches'))continue;
    if(n==='other')continue;
    return branchAliases[n]||raw.replace(/\s+/g,' ');
  }
  return '';
}
function bIcon(name){
  const n=bNorm(name);
  if(n.includes('civil')||n.includes('construction'))return '🏗️';
  if(n.includes('computer')||n==='cs'||n.includes('information technology')||n==='it'||n.includes('network'))return '💻';
  if(n.includes('electrical'))return '⚡';
  if(n.includes('electronic')||n.includes('instrumentation'))return '📡';
  if(n.includes('mechanical')||n.includes('automobile'))return '⚙️';
  if(n.includes('agriculture')||n.includes('dairy')||n.includes('food'))return '🌾';
  if(n.includes('chemical')||n.includes('ceramic')||n.includes('plastic')||n.includes('paint'))return '🧪';
  if(n.includes('architect'))return '🏛️';
  if(n.includes('textile')||n.includes('leather')||n.includes('carpet'))return '🧵';
  if(n.includes('mining'))return '⛏️';
  if(n.includes('printing')||n.includes('paper'))return '🖨️';
  if(n.includes('renewable'))return '🌱';
  return '🎓';
}
function bEntries(raw){
  if(!raw||typeof raw!=='object')return [];
  return Object.entries(raw).map(([id,value])=>({id,...(value&&typeof value==='object'?value:{})}));
}
function collectBranches(){
  const grouped=new Map();
  const sources=[['materials',branchMaterials],['syllabus',branchSyllabus],['whatsapp',branchWhatsApp]];
  for(const [source,raw] of sources){
    for(const record of bEntries(raw)){
      if(!bIsUsable(record))continue;
      const name=bBranchName(record);if(!name)continue;
      const key=bNorm(name);if(!key)continue;
      if(!grouped.has(key))grouped.set(key,{key,name,materials:0,syllabus:0,whatsapp:0,total:0});
      const item=grouped.get(key);
      item[source]++;
      item.total++;
    }
  }
  return [...grouped.values()].sort((a,b)=>a.name.localeCompare(b.name,'en'));
}
function renderBranches(){
  if(!branchTrack)return;
  const items=collectBranches();
  if(!items.length){
    const allFailed=Object.values(branchSourceErrors).every(Boolean);
    branchTrack.innerHTML=`<div class="de-app-branch-state${allFailed?' error':''}"><i class="fa-solid ${allFailed?'fa-triangle-exclamation':'fa-folder-open'}"></i>${allFailed?'Branches could not be loaded. Please refresh the page.':'Branches uploaded by Admin will appear here automatically.'}</div>`;
    return;
  }
  branchTrack.innerHTML=items.map(item=>{
    const title=bEscape(item.name);
    const count=item.total;
    const detail=`${count} uploaded resource${count===1?'':'s'} available in the app`;
    return `<article class="de-app-branch-card" data-branch-card="${bEscape(item.key)}">
      <div class="de-app-branch-icon" aria-hidden="true">${bIcon(item.name)}</div>
      <div class="de-app-branch-kicker">AVAILABLE BRANCH</div>
      <h3 class="de-app-branch-title">${title}</h3>
      <p class="de-app-branch-meta">${bEscape(detail)}</p>
      <button class="de-app-branch-action" type="button" data-branch-preview="${title}">Explore Branch <i class="fa-solid fa-arrow-right"></i></button>
    </article>`;
  }).join('');
}
function watchBranches(path,key){
  onValue(ref(branchDb,path),snap=>{
    const value=snap.val()||{};
    if(key==='materials')branchMaterials=value;
    if(key==='syllabus')branchSyllabus=value;
    if(key==='whatsapp')branchWhatsApp=value;
    branchSourceReady[key]=true;branchSourceErrors[key]=false;renderBranches();
  },error=>{
    console.error('[Diploma Engineers website] '+path+' read failed:',error);
    branchSourceReady[key]=true;branchSourceErrors[key]=true;renderBranches();
  });
}
watchBranches('branchMaterials','materials');
watchBranches('branchSyllabus','syllabus');
watchBranches('branchWhatsApp','whatsapp');

document.getElementById('deAppBranchesPrev')?.addEventListener('click',()=>branchTrack?.scrollBy({left:-Math.max(280,branchTrack.clientWidth*.8),behavior:'smooth'}));
document.getElementById('deAppBranchesNext')?.addEventListener('click',()=>branchTrack?.scrollBy({left:Math.max(280,branchTrack.clientWidth*.8),behavior:'smooth'}));
branchTrack?.addEventListener('click',event=>{
  const button=event.target.closest('[data-branch-preview]');if(!button)return;
  const name=bText(button.getAttribute('data-branch-preview'));if(!name)return;
  const modal=document.getElementById('deCoursePreviewModal');
  const title=document.getElementById('deCoursePreviewTitle');
  const subtitle=modal?.querySelector('.de-course-modal-sub');
  const appButton=modal?.querySelector('a.de-course-primary-btn');
  if(title)title.textContent=name;
  if(subtitle)subtitle.textContent='You can check and view this branch in the Diploma Engineers app.';
  if(appButton)appButton.href=APP_DOWNLOAD;
  if(modal){modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
});
window.deWebsiteBranchesRefresh=()=>Promise.all(['branchMaterials','branchSyllabus','branchWhatsApp'].map(path=>new Promise(resolve=>{
  import('https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js').then(({get})=>get(ref(branchDb,path))).then(resolve).catch(resolve);
})));
