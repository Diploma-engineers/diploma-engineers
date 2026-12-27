
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, get, set } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const appTeamFirebaseConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
const appTeamFirebaseApp=getApps().find(a=>a.name==="appTeamSliderApp")||initializeApp(appTeamFirebaseConfig,"appTeamSliderApp");
const appTeamDb=getDatabase(appTeamFirebaseApp); const appTeamAuth=getAuth(appTeamFirebaseApp);
const fallbackTeamPhoto="https://anubhavfinance.wordpress.com/wp-content/uploads/2025/11/whatsapp-image-2025-11-26-at-01.09.43_629f0cdb.jpg";
const esc=v=>String(v??"").replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
let teamProfiles=[], teamTimer=null, teamPaused=false, teamDragging=false, teamStartX=0, teamStartScroll=0, activeRating=0, activeRatingUid="";

function val(d,keys,fb="—"){for(const k of keys){if(d?.[k]!=null&&String(d[k]).trim()!=="")return String(d[k]).trim()}return fb}
function safeUrl(v){v=String(v||"").trim();return /^(https?:|mailto:|tel:|whatsapp:)/i.test(v)?v:"#"}
function socialItems(d){return [["whatsapp","WhatsApp","fab fa-whatsapp"],["telegram","Telegram","fab fa-telegram-plane"],["youtube","YouTube","fab fa-youtube"],["instagram","Instagram","fab fa-instagram"],["facebook","Facebook","fab fa-facebook-f"],["linkedin","LinkedIn","fab fa-linkedin-in"],["email","Email","fas fa-envelope"],["mobile","Call","fas fa-phone"]].map(([key,label,icon])=>{let u=val(d,[key,key+"Url",key==="linkedin"?"linkedIn":""],"");if(key==="email"&&u&&!u.startsWith("mailto:"))u="mailto:"+u;if(key==="mobile"&&u&&!u.startsWith("tel:"))u="tel:"+u;return {key,label,icon,url:safeUrl(u)}}).filter(x=>x.url!=="#")}
function socialIcons(d){return socialItems(d).slice(0,4).map(s=>`<a class="app-team-social-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}"><i class="${s.icon}"></i></a>`).join("")}
function allSocialIcons(d){return socialItems(d).map(s=>`<a class="app-team-social-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}"><i class="${s.icon}"></i> ${esc(s.label)}</a>`).join("")}

async function loadRatingSummary(uid){
  const ids=["appTeamModalRatingSummary","appTeamDetailRatingSummary"].map(id=>document.getElementById(id)).filter(Boolean);
  if(!uid)return;
  try{
    const snap=await get(ref(appTeamDb,"profileRatings/"+uid));
    const data=snap.val()||{};
    const vals=Object.values(data).map(x=>Number(x?.rating)).filter(n=>n>=1&&n<=5);
    const avg=vals.length?(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1):"—";
    ids.forEach(e=>e.innerHTML=`<i class="fas fa-star"></i><span>${avg} · ${vals.length} rating${vals.length===1?"":"s"}</span>`);
    const value=document.getElementById("appTeamModalRatingValue");
    const count=document.getElementById("appTeamModalRatingCount");
    if(value)value.textContent=avg;
    if(count)count.textContent=`${vals.length} rating${vals.length===1?"":"s"}`;
  }catch(e){
    console.warn("rating summary",e);
  }
}

function setDetail(d){
  const photo=val(d,["photo","img"],fallbackTeamPhoto), name=val(d,["name","fullName"],"Team Member"), role=val(d,["designation","role"],"Team Member");
  const im=document.getElementById("appTeamDetailPhoto");if(im){im.src=photo;im.alt=name;im.onerror=()=>im.src=fallbackTeamPhoto}
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v||"—"};
  set("appTeamDetailName",name);set("appTeamDetailRole",role);set("appTeamDetailBranch",val(d,["branch"]));set("appTeamDetailBioShort",val(d,["about","bio"],""));set("appTeamDetailAbout",val(d,["about","bio"],"Profile information is not available."));
  set("appTeamDetailBranch2",val(d,["branch"]));set("appTeamDetailExp",val(d,["experience","exp"]));set("appTeamDetailCurrent",val(d,["current","currentRole","currentPosition","currentStatus","designation","role"]));set("appTeamDetailBtechCollege",val(d,["btechCollege","btechCollegeName","higherStudyCollege","btech_college"]));set("appTeamDetailDiplomaCollege",val(d,["diplomaCollege","diplomaCollegeName","collegeName","college","college_name","diploma","education","qualification","collegeDegree","degree"]));
  const links=document.getElementById("appTeamDetailLinks");if(links){const arr=socialItems(d);links.innerHTML=arr.length?arr.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><i class="${s.icon}"></i> ${esc(s.label)}</a>`).join(""):"<span style='color:#94a3b8;font-size:10px'>No contact links added.</span>"}
}

function renderBooksFor(uid){
 const box=document.getElementById("appTeamBooksSlider");if(!box||!uid)return;box.innerHTML='<div class="app-team-books-loading"><i class="fas fa-spinner fa-spin"></i> Loading books...</div>';
 get(ref(appTeamDb,"books")).then(snap=>{const obj=snap.val()||{};const books=Object.entries(obj).map(([id,v])=>({...v,id})).filter(b=>{const owner=val(b,["ownerUid","uploaderUid","authorUid","createdBy"],"");return owner===uid}).sort((a,b)=>(Number(b.timestamp||b.createdAt||0)-Number(a.timestamp||a.createdAt||0)));
   if(!books.length){box.innerHTML='<div class="app-team-books-loading">No books uploaded by this member yet.</div>';return}
   box.innerHTML=books.map(b=>{const title=val(b,["title","name"],"Untitled Book"),image=val(b,["image","thumb","cover","ownerPhoto"],fallbackTeamPhoto),link=val(b,["pdf","link","url"],"#"),cat=val(b,["category","cat","branch","semester"],"Book PDF");return `<a class="app-team-book-card" href="${esc(link)}" target="_blank" rel="noopener noreferrer"><img class="app-team-book-cover" src="${esc(image)}" alt="${esc(title)}" loading="lazy" onerror="this.src='${fallbackTeamPhoto}'"><div class="app-team-book-info"><p class="app-team-book-title">${esc(title)}</p><div class="app-team-book-cat">${esc(cat)}</div><span class="app-team-book-open"><i class="fas fa-book-open"></i> Open Book</span></div></a>`}).join("");
   autoBookSlider(box);
 }).catch(e=>{console.warn("Books load",e);box.innerHTML='<div class="app-team-books-loading">Books are temporarily unavailable.</div>'});
}
function autoBookSlider(box){let paused=false,dir=1;box.onmouseenter=()=>paused=true;box.onmouseleave=()=>paused=false;box.ontouchstart=()=>paused=true;box.ontouchend=()=>setTimeout(()=>paused=false,700);clearInterval(box.__timer);box.__timer=setInterval(()=>{if(paused||box.scrollWidth<=box.clientWidth)return;box.scrollLeft+=dir;if(box.scrollLeft>=box.scrollWidth-box.clientWidth-1)dir=-1;if(box.scrollLeft<=0)dir=1},22)}

function openAppTeamProfile(index){window.appTeamActiveIndex=index;const d=teamProfiles[index];if(!d)return;window.currentFirebaseProfileUid=d.uid||"";const photo=val(d,["photo","img"],fallbackTeamPhoto),name=val(d,["name","fullName"],"Team Member"),role=val(d,["designation","role"],"Team Member"),exp=val(d,["experience","exp"],"—");document.getElementById("appTeamModalPhoto").src=photo;document.getElementById("appTeamModalPhoto").alt=name;document.getElementById("appTeamModalName").textContent=name;document.getElementById("appTeamModalRole").textContent=role;document.getElementById("appTeamModalBio").textContent=val(d,["about","bio"],"Profile information is not available.");document.getElementById("appTeamModalExperience").textContent=exp||"—";document.getElementById("appTeamModalRoleType").textContent=role||"—";document.getElementById("appTeamModalActions").innerHTML=socialIcons(d);document.getElementById("appTeamModal").classList.add("show");document.getElementById("appTeamModal").setAttribute("aria-hidden","false");document.body.style.overflow="hidden"}
function closeAppTeamProfile(){const m=document.getElementById("appTeamModal");if(!m)return;m.classList.remove("show");m.setAttribute("aria-hidden","true");if(!document.getElementById("appTeamDetail")?.classList.contains("show"))document.body.style.overflow=""}
window.openAppTeamProfile=openAppTeamProfile;window.closeAppTeamProfile=closeAppTeamProfile;

function openAppTeamDetail(index){const d=teamProfiles[index];if(!d)return;window.appTeamActiveIndex=index;window.currentFirebaseProfileUid=d.uid||"";setDetail(d);loadRatingSummary(d.uid||"");renderBooksFor(d.uid||"");document.getElementById("appTeamModal")?.classList.remove("show");const detail=document.getElementById("appTeamDetail");detail.classList.add("show");detail.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";detail.querySelector(".app-team-detail-scroll")?.scrollTo(0,0)}
window.openAppTeamDetail=openAppTeamDetail;

function getRatingVoterKey(){const storageKey="de_team_rating_voter";try{let key=localStorage.getItem(storageKey);if(!key){if(window.crypto&&typeof window.crypto.randomUUID==="function"){key=window.crypto.randomUUID()}else{key="v_"+Date.now()+"_"+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)}localStorage.setItem(storageKey,key)}return key}catch(e){return "v_"+Date.now()+"_"+Math.random().toString(36).slice(2)}}
function openRating(){const uid=window.currentFirebaseProfileUid||teamProfiles[window.appTeamActiveIndex]?.uid;if(!uid){alert("Profile rating is unavailable.");return}activeRatingUid=String(uid);activeRating=0;document.querySelectorAll(".app-rating-star").forEach(b=>b.classList.remove("active"));document.getElementById("appRatingSubmit").disabled=true;document.getElementById("appRatingMemberName").textContent=val(teamProfiles[window.appTeamActiveIndex],["name","fullName"],"Team Member");document.getElementById("appTeamRatingSheet").classList.add("show");document.getElementById("appTeamRatingSheet").setAttribute("aria-hidden","false")}
async function submitRating(){if(!activeRatingUid||!activeRating)return;const submit=document.getElementById("appRatingSubmit");if(submit)submit.disabled=true;try{const voterId=getRatingVoterKey();await set(ref(appTeamDb,"profileRatings/"+activeRatingUid+"/"+voterId),{rating:activeRating,voterId,updatedAt:Date.now()});document.getElementById("appTeamRatingSheet").classList.remove("show");document.getElementById("appTeamRatingSheet").setAttribute("aria-hidden","true");await loadRatingSummary(activeRatingUid);alert("Rating submitted successfully!")}catch(e){console.error(e);if(submit)submit.disabled=false;alert(/PERMISSION_DENIED|permission_denied/i.test(String(e))?"Rating permission denied — Firebase Rules में /profileRatings का write rule check करें.":"Unable to submit rating. Please try again.")}}

async function loadImage(url){return new Promise(resolve=>{const img=new Image();img.crossOrigin="anonymous";img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=url+(url.includes("?")?"&":"?")+"share="+Date.now()})}
async function shareTeamPNG(){
 const d=teamProfiles[window.appTeamActiveIndex];
 if(!d)return;
 const name=val(d,["name","fullName"],"Team Member"),role=val(d,["designation","role"],"Team Member"),exp=val(d,["experience","exp"],"—"),about=val(d,["about","bio"],"Profile information is not available."),photo=val(d,["photo","img"],fallbackTeamPhoto);
 const canvas=document.createElement("canvas");canvas.width=900;canvas.height=1040;
 const c=canvas.getContext("2d");c.clearRect(0,0,canvas.width,canvas.height);
 c.fillStyle="#ffffff";c.fillRect(0,0,900,1040);
 const g=c.createLinearGradient(0,0,900,230);g.addColorStop(0,"#2458df");g.addColorStop(1,"#62a7f4");c.fillStyle=g;c.fillRect(0,0,900,230);
 // White circular photo frame + actual faculty photo
 c.fillStyle="#fff";c.beginPath();c.arc(450,305,115,0,Math.PI*2);c.fill();
 const im=await loadImage(photo);
 if(im){c.save();c.beginPath();c.arc(450,305,101,0,Math.PI*2);c.clip();c.drawImage(im,349,204,202,202);c.restore()}else{c.fillStyle="#eaf1ff";c.beginPath();c.arc(450,305,101,0,Math.PI*2);c.fill();c.fillStyle="#2563eb";c.font="900 80px Arial";c.textAlign="center";c.fillText(name.charAt(0).toUpperCase(),450,332)}
 c.textAlign="center";c.fillStyle="#111827";c.font="900 43px Arial";c.fillText(String(name).slice(0,28),450,475);
 c.fillStyle="#2563eb";c.font="800 24px Arial";c.fillText(String(role).slice(0,34),450,515);
 c.fillStyle="#94a3b8";c.font="900 18px Arial";c.letterSpacing="2px";c.fillText("ABOUT PROFILE",450,585);
 c.letterSpacing="0px";c.fillStyle="#64748b";c.font="400 21px Arial";
 const words=String(about).split(/\s+/);let line="",yy=625;for(const w of words){const test=line?line+" "+w:w;if(c.measureText(test).width>720){c.fillText(line,450,yy);yy+=31;line=w;if(yy>710)break}else line=test}if(line&&yy<=710)c.fillText(line,450,yy);
 // two compact fact boxes, matching the popup
 const boxes=[["EXPERIENCE",exp],["ROLE TYPE",role]];boxes.forEach((f,i)=>{const x=i===0?55:465;c.fillStyle="#f8fafc";c.strokeStyle="#e2e8f0";c.lineWidth=2;c.beginPath();c.roundRect(x,755,380,105,20,20);c.fill();c.stroke();c.textAlign="center";c.fillStyle="#94a3b8";c.font="900 16px Arial";c.fillText(f[0],x+190,792);c.fillStyle="#172033";c.font="900 22px Arial";c.fillText(String(f[1]||"—").slice(0,22),x+190,832)});
 c.fillStyle="#2563eb";c.font="800 18px Arial";c.fillText("Diploma Engineers • Team Profile",450,930);
 c.fillStyle="#94a3b8";c.font="700 15px Arial";c.fillText("Profile shared from Diploma Engineers",450,965);
 const blob=await new Promise(r=>canvas.toBlob(r,"image/png",1));if(!blob)return;
 const file=new File([blob],name.replace(/[^a-z0-9]+/gi,"-").toLowerCase()+"-profile.png",{type:"image/png"});
 if(navigator.share&&navigator.canShare?.({files:[file]})){try{await navigator.share({title:name+" | Diploma Engineers",text:role,files:[file]});return}catch(e){if(e?.name==="AbortError")return}}
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1200);
}

window.shareAppTeamProfile=shareTeamPNG;

function render(profiles){teamProfiles=profiles;const slider=document.getElementById("appTeamSlider"),loading=document.getElementById("appTeamLoading"),dots=document.getElementById("appTeamDots");if(!slider)return;if(loading)loading.remove();slider.querySelectorAll(".app-team-card").forEach(e=>e.remove());if(dots)dots.innerHTML="";if(!profiles.length){slider.innerHTML='<div class="team-slider-loading"><i class="fas fa-users"></i><br>No team members found.</div>';return}const makeCard=(d,i,clone=false)=>{const name=val(d,["name","fullName"],"Team Member"),role=val(d,["designation","role"],"Team Member"),exp=val(d,["experience","exp"],"");const card=document.createElement("div");card.className="app-team-card";card.dataset.index=i;card.setAttribute("role","button");card.setAttribute("tabindex","0");card.setAttribute("aria-label",`View ${name} profile`);card.innerHTML=`<div class="app-team-photo"><img src="${esc(d.photo||d.img||fallbackTeamPhoto)}" alt="${esc(name)}" loading="lazy" onerror="this.src='${fallbackTeamPhoto}'"></div><div class="app-team-info"><h4 class="app-team-name">${esc(name)}</h4><span class="app-team-role">${esc(role)}</span>${exp?`<span class="app-team-exp">${esc(exp)}</span>`:""}</div>`;card.addEventListener("click",()=>{if(!teamDragging)openAppTeamProfile(i)});card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openAppTeamProfile(i)}});if(clone)card.setAttribute("aria-hidden","true");return card};profiles.forEach((d,i)=>slider.appendChild(makeCard(d,i)));profiles.forEach((d,i)=>slider.appendChild(makeCard(d,i,true)));const count=Math.min(profiles.length,6);for(let i=0;i<count;i++){const dot=document.createElement("span");dot.className="team-slider-dot"+(i===0?" active":"");dots?.appendChild(dot)}requestAnimationFrame(()=>{const half=slider.scrollWidth/2;slider.scrollLeft=0;let last=performance.now();cancelAnimationFrame(teamTimer);const tick=now=>{const dt=Math.min(32,now-last);last=now;if(!teamPaused&&!teamDragging&&slider.scrollWidth>slider.clientWidth){slider.scrollLeft+=.045*dt;if(slider.scrollLeft>=half-1)slider.scrollLeft-=half;const active=Math.min(count-1,Math.floor((slider.scrollLeft+slider.clientWidth/3)/Math.max(1,220))%Math.max(1,count));dots?.querySelectorAll(".team-slider-dot").forEach((x,j)=>x.classList.toggle("active",j===active))}teamTimer=requestAnimationFrame(tick)};teamTimer=requestAnimationFrame(tick)})}

document.addEventListener("DOMContentLoaded",()=>{const slider=document.getElementById("appTeamSlider");if(!slider)return;onValue(ref(appTeamDb,"teamProfiles"),snap=>{const obj=snap.val()||{};
    const priorityUIDs = ['KirLkZUGXoZf0cXHkuCZ4Mfnxam2', 'nBO86abWd4hJQBU468ZfEknYxyK2', 'kdQp5GXf5LYMzrHTNra4bMpjFpH3'];
    const entries = Object.entries(obj)
      .filter(([uid,d]) => d && typeof d === 'object')
      .map(([uid,d]) => ({...d, uid}))
      .sort((a,b) => {
        const ai = priorityUIDs.indexOf(String(a.uid));
        const bi = priorityUIDs.indexOf(String(b.uid));
        const ar = ai === -1 ? priorityUIDs.length : ai;
        const br = bi === -1 ? priorityUIDs.length : bi;
        if (ar !== br) return ar - br;
        if (ar === priorityUIDs.length) return (Number(b.updatedAt)||0) - (Number(a.updatedAt)||0);
        return 0;
      });
    render(entries)},err=>{console.error("App Team Profiles error",err);const loading=document.getElementById("appTeamLoading");if(loading)loading.innerHTML='<i class="fas fa-triangle-exclamation"></i> Unable to load team members.'});slider.addEventListener("mouseenter",()=>teamPaused=true);slider.addEventListener("mouseleave",()=>teamPaused=false);slider.addEventListener("touchstart",()=>teamPaused=true,{passive:true});slider.addEventListener("touchend",()=>setTimeout(()=>teamPaused=false,600),{passive:true});slider.addEventListener("pointerdown",e=>{teamDragging=false;teamStartX=e.clientX;teamStartScroll=slider.scrollLeft;slider.setPointerCapture?.(e.pointerId)});slider.addEventListener("pointermove",e=>{if(Math.abs(e.clientX-teamStartX)>6)teamDragging=true;if(teamDragging)slider.scrollLeft=teamStartScroll-(e.clientX-teamStartX)});slider.addEventListener("pointerup",()=>setTimeout(()=>teamDragging=false,80));
 document.getElementById("appTeamModalClose")?.addEventListener("click",closeAppTeamProfile);document.getElementById("appTeamShareBtn")?.addEventListener("click",shareTeamPNG);document.getElementById("appTeamViewFile")?.addEventListener("click",()=>openAppTeamDetail(window.appTeamActiveIndex));document.getElementById("appTeamDetailBack")?.addEventListener("click",()=>{document.getElementById("appTeamDetail")?.classList.remove("show");document.getElementById("appTeamDetail")?.setAttribute("aria-hidden","true");document.body.style.overflow=""});document.getElementById("appTeamDetailRating")?.addEventListener("click",openRating);document.getElementById("appTeamDetailShare")?.addEventListener("click",shareTeamPNG);document.getElementById("appRatingCancel")?.addEventListener("click",()=>{document.getElementById("appTeamRatingSheet")?.classList.remove("show")});document.getElementById("appRatingSubmit")?.addEventListener("click",submitRating);document.querySelectorAll(".app-rating-star").forEach(btn=>btn.addEventListener("click",()=>{activeRating=Number(btn.dataset.rating);document.querySelectorAll(".app-rating-star").forEach(x=>x.classList.toggle("active",Number(x.dataset.rating)<=activeRating));document.getElementById("appRatingSubmit").disabled=false}));document.getElementById("appTeamRatingSheet")?.addEventListener("click",e=>{if(e.target.id==="appTeamRatingSheet")e.currentTarget.classList.remove("show")});document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeAppTeamProfile();document.getElementById("appTeamDetail")?.classList.remove("show");document.getElementById("appTeamRatingSheet")?.classList.remove("show");document.body.style.overflow=""}})});

/* ===== APP DRAWER + THEME ===== */
window.openAppDrawer=function(){document.getElementById('appSideDrawer')?.classList.add('open');document.getElementById('appDrawerBackdrop')?.classList.add('open');document.getElementById('appSideDrawer')?.setAttribute('aria-hidden','false');document.body.classList.add('drawer-open')};
window.closeAppDrawer=function(){document.getElementById('appSideDrawer')?.classList.remove('open');document.getElementById('appDrawerBackdrop')?.classList.remove('open');document.getElementById('appSideDrawer')?.setAttribute('aria-hidden','true');document.body.classList.remove('drawer-open')};
window.drawerNavigate=function(page){closeAppDrawer();if(typeof navigateTo==='function')navigateTo(page)};
window.openAdminFromDrawer=function(){closeAppDrawer();window.location.href='admin.html'};
window.toggleAppTheme=function(){document.body.classList.toggle('dark-mode');localStorage.setItem('de_theme',document.body.classList.contains('dark-mode')?'dark':'light')};
(function(){if(localStorage.getItem('de_theme')==='dark')document.body.classList.add('dark-mode');})();
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAppDrawer()});



/* =========================================================
   HOME BLOG SLIDER - LIVE ADMIN /blogs
========================================================= */
(function initHomeBlogSlider(){
  const track=document.getElementById('homeBlogTrack');
  const allList=document.getElementById('blogAllList');
  const allModal=document.getElementById('blogAllModal');
  const readerModal=document.getElementById('blogReaderModal');
  if(!track || !allList || !window.getComputedStyle) return;

  let allBlogs=[];
  let blogAutoTimer=null;
  let blogDragging=false;
  let dragStartX=0;
  let dragScrollLeft=0;

  function esc(value){
    const d=document.createElement('div');d.textContent=String(value??'');return d.innerHTML;
  }
  function blogImage(item){return item?.image||item?.thumb||item?.thumbnail||item?.thumbnailUrl||item?.imageUrl||item?.coverImage||item?.cover||'';}
  function blogTitle(item){return item?.title||item?.name||'Untitled Blog';}
  function blogWhen(item){
    const raw=item?.date||item?.publishedAt||item?.uploadedAt||item?.timestamp||item?.createdAt||item?.updatedAt||'';
    if(!raw) return '';
    if(typeof raw==='number' || /^\d+$/.test(String(raw))){
      const d=new Date(Number(raw)); if(!isNaN(d)) return d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
    }
    return String(raw);
  }
  function blogOwner(item){return item?.authorName||item?.ownerName||item?.uploaderName||item?.createdByName||item?.displayName||item?.name||item?.authorEmail||'Admin';}
  function blogHtml(item){return item?.html||item?.htmlCode||item?.blogHtml||item?.blogContent||item?.contentHtml||item?.content||item?.body||item?.text||item?.desc||item?.description||'No readable content is available for this blog.';}

  function normalizeSnapshot(snapshot){
    const list=[];
    if(snapshot?.exists()) snapshot.forEach(child=>{
      const v=child.val();
      if(v && typeof v==='object') list.push({id:child.key,...v});
    });
    list.sort((a,b)=>Number(b.timestamp||b.createdAt||b.updatedAt||0)-Number(a.timestamp||a.createdAt||a.updatedAt||0));
    return list;
  }

  function cardHtml(item){
    const image=blogImage(item);
    return `<article class="home-blog-card" data-blog-id="${esc(item.id)}" tabindex="0" role="button" aria-label="Open ${esc(blogTitle(item))}">
      ${image?`<img src="${esc(image)}" loading="lazy" alt="${esc(blogTitle(item))}" onerror="this.style.display='none'">`:'<div style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(135deg,#eff6ff,#dbeafe);color:#2563eb;font-size:35px"><i class="fas fa-pen-nib"></i></div>'}
      <div class="home-blog-card-body">
        <span class="home-blog-badge"><i class="fas fa-pen-nib"></i> BLOG</span>
        <h3>${esc(blogTitle(item))}</h3>
        <div class="home-blog-meta">${esc(blogOwner(item))}${blogWhen(item)?' • '+esc(blogWhen(item)):''}</div>
      </div>
    </article>`;
  }

  function renderRecent(){
    const recent=allBlogs.slice(0,5);
    if(!recent.length){
      track.innerHTML='<div class="home-blog-placeholder home-blog-empty"><i class="fas fa-pen-nib" style="margin-right:6px"></i>No blogs published yet.</div>';
      return;
    }
    track.innerHTML=recent.map(cardHtml).join('');
    bindCards(track);
    startAuto();
  }

  function renderAll(){
    const count=document.getElementById('blogAllCount');
    if(count) count.textContent=allBlogs.length+' blog'+(allBlogs.length===1?'':'s')+' • Recently uploaded first';
    if(!allBlogs.length){allList.innerHTML='<div class="home-blog-placeholder home-blog-empty">No blogs published yet.</div>';return;}
    allList.innerHTML=allBlogs.map(item=>{
      const image=blogImage(item);
      return `<article class="blog-all-item" data-blog-id="${esc(item.id)}" tabindex="0" role="button">
        <div class="blog-all-thumb">${image?`<img src="${esc(image)}" loading="lazy" alt="${esc(blogTitle(item))}" onerror="this.style.display='none'">`:'<i class="fas fa-pen-nib" style="color:#94a3b8"></i>'}</div>
        <div style="min-width:0;flex:1"><h3>${esc(blogTitle(item))}</h3><p>${esc(item.category||item.cat||'Education')} • ${esc(blogOwner(item))}${blogWhen(item)?' • '+esc(blogWhen(item)):''}</p></div>
      </article>`;
    }).join('');
    bindCards(allList);
  }

  function bindCards(root){
    root.querySelectorAll('[data-blog-id]').forEach(card=>{
      const open=()=>{
        const id=String(card.dataset.blogId||'').trim();
        if(!id)return;
        openBlogReader(id);
      };
      card.addEventListener('click',open);
      card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
    });
  }

  function openBlogReader(id){
    const item=allBlogs.find(x=>x.id===id); if(!item)return;
    const title=document.getElementById('blogReaderTitle');
    const img=document.getElementById('blogReaderImage');
    const meta=document.getElementById('blogReaderMeta');
    const content=document.getElementById('blogReaderContent');
    if(title)title.textContent=blogTitle(item);
    const image=blogImage(item);
    if(img){
      if(image){img.src=image;img.alt=blogTitle(item);img.hidden=false;}else{img.hidden=true;img.removeAttribute('src');}
    }
    if(meta)meta.innerHTML=`<b>${esc(item.category||item.cat||'Education')}</b> • Uploaded by <b>${esc(blogOwner(item))}</b>${blogWhen(item)?' • '+esc(blogWhen(item)):''}`;
    if(content){
      const raw=String(blogHtml(item)||'').trim();
      if(/<\/?[a-z][\s\S]*>/i.test(raw)) content.innerHTML=raw;
      else content.textContent=raw;
    }
    window.__deBlogShare={title:blogTitle(item),image:image,url:(()=>{const u=new URL(location.href);u.searchParams.delete('newsId');u.searchParams.set('blogId',id);return u.href;})()};
    readerModal.classList.add('show');readerModal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  }
  window.closeBlogReader=function(){readerModal.classList.remove('show');readerModal.setAttribute('aria-hidden','true');if(!allModal.classList.contains('show'))document.body.style.overflow='';};
  window.closeAllBlogs=function(){allModal.classList.remove('show');allModal.setAttribute('aria-hidden','true');document.body.style.overflow='';};

  function startAuto(){
    clearInterval(blogAutoTimer);
    if(allBlogs.length<2)return;
    blogAutoTimer=setInterval(()=>{
      if(blogDragging || allModal.classList.contains('show') || readerModal.classList.contains('show'))return;
      const max=track.scrollWidth-track.clientWidth;
      if(max<=2)return;
      const next=track.scrollLeft+227;
      track.scrollTo({left:next>=max-4?0:next,behavior:'smooth'});
    },3200);
  }
  function stopAuto(){clearInterval(blogAutoTimer);blogAutoTimer=null;}

  document.getElementById('homeBlogPrev')?.addEventListener('click',()=>track.scrollBy({left:-227,behavior:'smooth'}));
  document.getElementById('homeBlogNext')?.addEventListener('click',()=>track.scrollBy({left:227,behavior:'smooth'}));
  document.getElementById('homeBlogSeeAll')?.addEventListener('click',()=>{renderAll();allModal.classList.add('show');allModal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';stopAuto();});
  document.getElementById('blogAllClose')?.addEventListener('click',window.closeAllBlogs);
  document.getElementById('blogReaderClose')?.addEventListener('click',window.closeBlogReader);
  track.addEventListener('mouseenter',stopAuto);track.addEventListener('mouseleave',startAuto);
  track.addEventListener('pointerdown',e=>{blogDragging=true;dragStartX=e.clientX;dragScrollLeft=track.scrollLeft;stopAuto();track.setPointerCapture?.(e.pointerId);});
  track.addEventListener('pointermove',e=>{if(blogDragging)track.scrollLeft=dragScrollLeft-(e.clientX-dragStartX);});
  track.addEventListener('pointerup',()=>{blogDragging=false;startAuto();});
  track.addEventListener('pointercancel',()=>{blogDragging=false;startAuto();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){window.closeBlogReader();window.closeAllBlogs();}});

  async function loadBlogs(){
    const setError=(message)=>{
      console.error("Home blogs error:",message);
      track.innerHTML='<div class="home-blog-placeholder home-blog-empty"><i class="fas fa-triangle-exclamation" style="margin-right:6px"></i>'+esc(message)+'</div>';
    };
    try{
      const base="https://diplomaengineers-869df-default-rtdb.firebaseio.com";
      const response=await fetch(base+"/blogs.json",{method:"GET",cache:"no-store",headers:{"Accept":"application/json"}});
      if(!response.ok) throw new Error("Firebase returned HTTP "+response.status);
      const raw=await response.json();
      allBlogs=[];
      if(raw && typeof raw==="object") Object.entries(raw).forEach(([id,value])=>{if(value&&typeof value==="object")allBlogs.push({id,...value})});
      allBlogs.sort((a,b)=>Number(b.timestamp||b.updatedAt||b.createdAt||0)-Number(a.timestamp||a.updatedAt||a.createdAt||0));
      renderRecent();
      if(allModal.classList.contains('show'))renderAll();
      const requestedBlog=new URLSearchParams(location.search).get('blogId');
      if(requestedBlog)openBlogReader(requestedBlog);
    }catch(error){setError("Unable to load blogs. Firebase /blogs must have public read access.")}
  }

  loadBlogs();
})();

