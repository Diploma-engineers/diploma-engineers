/* Embedded: js/app/app-script-012.js */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, get, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
const courseAdminConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
const existing=getApps().find(a=>a.name==="studentCourseCatalog");
const catalogApp=existing||initializeApp(courseAdminConfig,"studentCourseCatalog");
const catalogDb=getDatabase(catalogApp);
// Public bridge for the main app script: confirms whether a course still exists
// in Admin Panel -> courseCatalog. This avoids cross-module lexical-scope errors.
window.__deCheckCourseCatalogExists=async function(courseId){
 const key=String(courseId||'').trim();
 if(!key)return false;
 const snap=await get(ref(catalogDb,`courseCatalog/${key}`));
 return snap.exists();
};
// Public bridge for checking Admin pause/temporary-hold status from other scripts.
window.__deGetCourseCatalogRecord=async function(courseId){
 const key=String(courseId||'').trim(); if(!key)return null;
 const snap=await get(ref(catalogDb,`courseCatalog/${key}`));
 return snap.exists()?(snap.val()||{}):null;
};
const escCourse=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalStatus=c=>String(c?.status??"").trim().toLowerCase();
const isPublishedCourse=c=>{
 const st=normalStatus(c);
 if(["rejected","draft","pending","unpublished","disabled","inactive"].includes(st))return false;
 return ["approved","published","live","active"].includes(st)||c?.approved===true||c?.published===true;
};
function isFreeAdminCourse(course){
 const c=course&&typeof course==='object'?course:{};
 const access=String(c.accessType??c.access_type??'').trim().toLowerCase();
 return c.freeAccess===true || c.isFree===true || access==='free' || access==='free access' || Number(c.price??c.amount??NaN)===0;
}
function renderAdminCourses(data){
 const grid=document.getElementById("adminUploadedCourseGrid");if(!grid)return;
 let entries=Object.entries(data||{}).filter(([id,c])=>id&&c&&typeof c==="object"&&isPublishedCourse(c)&&(c.title||c.name||c.courseName));
 const normBranch=v=>String(v??'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
 const studentBranch=normBranch(window.__deStudentBranch||'');
 const courseIsFree=c=>isFreeAdminCourse(c);
 const courseMatchesStudentBranch=c=>{
  if(!studentBranch)return false;
  const values=[c.branch,c.category,c.department,c.branchName].map(normBranch).filter(Boolean);
  return values.some(v=>v===studentBranch||v.includes(studentBranch)||studentBranch.includes(v));
 };
 entries.sort((a,b)=>{
  const ca=a[1],cb=b[1];
  const group=c=>courseIsFree(c)?0:(courseMatchesStudentBranch(c)?1:2);
  return group(ca)-group(cb)||String(ca.title||ca.name||ca.courseName||'').localeCompare(String(cb.title||cb.name||cb.courseName||''));
 });
 window.__deAdminCourseCatalog=Object.fromEntries(entries);
 if(typeof window.renderStudentChoiceCourses==='function') window.renderStudentChoiceCourses();
 if(!entries.length){
  grid.innerHTML='<div class="course-no-results show" style="display:block;grid-column:1/-1;padding:18px;border:1px dashed #cbd5e1;border-radius:12px;background:#fff;color:#64748b">No approved/published courses are available yet. In Admin Panel, set the course status to Approved/Published and save it.</div>';
  return;
 }
 grid.innerHTML=entries.map(([id,c])=>{
  const title=escCourse(c.title||c.name||c.courseName||"Course"),branch=escCourse(c.branch||c.category||"Diploma Engineering"),desc=escCourse(c.description||"Video lectures, PDF notes and study resources."),img=String(c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;");
  const free=isFreeAdminCourse(c);
  const rawPrice=Number(c.price??c.amount??99),price=rawPrice>0?rawPrice:99;
  const sid=escCourse(id),search=escCourse([c.title,c.name,c.courseName,c.branch,c.category,c.description].join(" ").toLowerCase());
  const actions=free
   ? `<div class="admin-course-actions de-free-course-actions"><button type="button" class="action-btn admin-course-free-explore" data-admin-course-free="${sid}"><i class="fa-solid fa-unlock"></i> Free Explore</button></div>`
   : `<div class="admin-course-actions"><button type="button" class="action-btn admin-course-explore" data-admin-course-explore="${sid}"><i class="fa-solid fa-compass"></i> Explore</button><button type="button" class="action-btn admin-course-buy" data-admin-course-buy="${sid}"><i class="fa-solid fa-qrcode"></i> Buy Course ₹${price}</button></div><div class="de-course-validity-note" data-course-validity-note="${sid}" hidden></div>`;
  return `<article class="course-card admin-uploaded-course de-firebase-course-card ${free?'de-free-course-card':''}" data-paid-course="${sid}" data-free-course="${free?'true':'false'}" data-price="${free?0:price}" data-course-title="${title}" data-course-search="${search}" data-course-category="${escCourse(c.category||c.branch||"").toLowerCase()}"><div class="de-firebase-course-banner ${img?'has-image':''}">${img?`<img class="de-firebase-course-banner-image" src="${img}" alt="${title} course banner" loading="lazy" onerror="this.style.display='none';this.parentElement.classList.remove('has-image')">`:''}<div class="de-firebase-course-banner-shade"></div><button type="button" class="de-firebase-course-price" data-course-share="${sid}" aria-label="Share course poster" title="Share course poster"><i class="fa-solid fa-share-nodes"></i></button><div class="de-firebase-course-banner-copy"><span class="de-firebase-course-kicker"><i class="fa-solid fa-graduation-cap"></i> DIPLOMA ENGINEERS COURSE</span><h2>${title}</h2><p>${branch}</p></div></div><div class="course-body de-firebase-course-body de-firebase-course-compact-body">${actions}</div></article>`;
 }).join("");
 // Use onclick (not addEventListener) so payment-state refresh can safely replace it.
 grid.querySelectorAll("[data-admin-course-buy]").forEach(btn=>btn.onclick=e=>{e.preventDefault();e.stopPropagation();if(btn.dataset.validityButton==="true")return;const id=btn.getAttribute("data-admin-course-buy");if(typeof window.openCoursePayment==="function")window.openCoursePayment(id);else alert("Please sign in, then try again.");});
  grid.querySelectorAll("[data-admin-course-explore]").forEach(btn=>btn.onclick=e=>{e.preventDefault();e.stopPropagation();const id=btn.getAttribute("data-admin-course-explore");if(typeof window.openFirebaseCourseDetails==="function")window.openFirebaseCourseDetails(id);else window.__dePendingCourseId=id;});
  grid.querySelectorAll("[data-admin-course-free]").forEach(btn=>btn.onclick=e=>{
   e.preventDefault();e.stopPropagation();
   const id=btn.getAttribute("data-admin-course-free");
   if(typeof window.openIntegratedCourse==="function")window.openIntegratedCourse(id);
   else if(typeof window.loadIntegratedCourse==="function")window.loadIntegratedCourse(id);
   else window.__dePendingCourseId=id;
  });
 if(typeof window.applyCourseFilters==="function")window.applyCourseFilters();
 window.sortStudentCourseCards?.();
 // Authentication/profile might finish loading before or after this catalog listener.
 setTimeout(()=>window.refreshUploadedCourseCards?.(),100);
}
window.sortStudentCourseCards=()=>{
 const grid=document.getElementById("adminUploadedCourseGrid");if(!grid)return;
 const norm=v=>String(v??'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
 const branch=norm(window.__deStudentBranch||'');
 const cards=[...grid.querySelectorAll('.admin-uploaded-course[data-paid-course]')];
 const group=card=>{
  if(card.dataset.freeCourse==='true')return 0;
  const values=[card.dataset.courseCategory,window.__deAdminCourseCatalog?.[card.dataset.paidCourse]?.branch,window.__deAdminCourseCatalog?.[card.dataset.paidCourse]?.category].map(norm).filter(Boolean);
  return branch&&values.some(v=>v===branch||v.includes(branch)||branch.includes(v))?1:2;
 };
 cards.sort((a,b)=>group(a)-group(b)||String(a.dataset.courseTitle||'').localeCompare(String(b.dataset.courseTitle||'')));
 cards.forEach(card=>grid.appendChild(card));
};
onValue(ref(catalogDb,"courseCatalog"),snap=>{
 renderAdminCourses(snap.val());
 // Re-check purchased courses whenever the Admin catalog changes.
 if(typeof window.loadApprovedHomeCoursesExternal==='function')window.loadApprovedHomeCoursesExternal();
},err=>{
 const grid=document.getElementById("adminUploadedCourseGrid");
 if(grid)grid.innerHTML='<div class="course-no-results show" style="display:block;grid-column:1/-1;padding:18px;border:1px solid #fecaca;border-radius:12px;background:#fff1f2;color:#b91c1c">Could not load courses. Please check your connection and Firebase read permissions, then try again.</div>';
 console.error("Admin course catalog load failed",err);
});
