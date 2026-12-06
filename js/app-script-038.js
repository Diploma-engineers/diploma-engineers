
import {getApps,initializeApp} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {getDatabase,ref,get} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
(async function(){
 const overlay=document.getElementById("dePromotionOverlay");
 const sheet=document.getElementById("dePromotionSheet");
 if(!overlay||!sheet)return;
 const $=id=>document.getElementById(id);
 let countdownTimer=null,activePromotion=null;
 const close=()=>{
  overlay.classList.remove("de-promo-visible");overlay.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
  if(countdownTimer){clearInterval(countdownTimer);countdownTimer=null;}
  setTimeout(()=>{if(!overlay.classList.contains("de-promo-visible"))overlay.style.display="none";},260);
 };
 $("dePromotionClose").addEventListener("click",close);
 overlay.addEventListener("click",e=>{if(e.target===overlay)close();});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("de-promo-visible"))close();});
 const safeText=v=>String(v??"").replace(/[<>]/g,"").trim();
 const showCountdown=until=>{
  const box=$("dePromotionCountdown");
  const update=()=>{
   const remain=Number(until)-Date.now();
   if(remain<=0){box.textContent="Offer ended";if(countdownTimer)clearInterval(countdownTimer);countdownTimer=null;return;}
   let s=Math.floor(remain/1000),d=Math.floor(s/86400);s%=86400;
   const h=Math.floor(s/3600);s%=3600;const m=Math.floor(s/60);s%=60;
   box.textContent="⏱ Offer ends in "+(d?d+"d ":"")+(h?String(h).padStart(2,"0")+":":"")+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
  };
  box.style.display="block";update();countdownTimer=setInterval(update,1000);
 };
 const performAction=async p=>{
  const courseId=String(p.courseId||"");
  const link=String(p.link||p.url||"").trim();
  const type=String(p.buttonType||"explore").toLowerCase();
  close();
  if(courseId){
   if(type==="buy"){
    for(let i=0;i<30&&typeof window.openCoursePayment!=="function";i++)await new Promise(r=>setTimeout(r,150));
    if(typeof window.openCoursePayment==="function"){window.openCoursePayment(courseId);return;}
   }else{
    for(let i=0;i<30&&typeof window.openCourseReader!=="function"&&typeof window.openIntegratedCourse!=="function";i++)await new Promise(r=>setTimeout(r,150));
    if(typeof window.openCourseReader==="function"){window.openCourseReader(courseId);return;}
    if(typeof window.openIntegratedCourse==="function"){window.openIntegratedCourse(courseId);return;}
    window.__dePendingCourseId=courseId;window.dispatchEvent(new CustomEvent("de:open-integrated-course",{detail:{courseId}}));return;
   }
  }
  if(link){try{const u=new URL(link);if(u.protocol==="https:")window.open(u.href,"_blank","noopener,noreferrer");}catch(e){console.warn("Invalid promotion URL",e);}}
 };
 const render=p=>{
  activePromotion=p;
  $("dePromotionTitle").textContent=safeText(p.title||p.eventName||"Special Offer");
  const image=$("dePromotionImage");
  image.src=String(p.imageUrl||p.bannerUrl||"");
  image.alt=safeText(p.title||"Promotion");
  image.onerror=()=>{close();console.warn("Promotion artwork could not load.");};
  const price=$("dePromotionPrice");
  const hasMoney=p.priceType==="money"&&Number(p.price)>0;
  if(hasMoney){price.textContent="₹"+Number(p.price).toLocaleString("en-IN");price.style.display="block";}
  else if(p.priceType==="free"){price.textContent="Free";price.style.display="block";}
  else{price.textContent="";price.style.display="none";}
  const expiry=Number(p.validUntil||0),count=$("dePromotionCountdown");
  count.style.display="none";
  if(countdownTimer){clearInterval(countdownTimer);countdownTimer=null;}
  if(expiry> Date.now())showCountdown(expiry);
  const action=$("dePromotionAction");
  action.textContent=safeText(p.buttonLabel||(p.buttonType==="buy"?"Buy Now":"Explore Now"))||"Explore Now";
  action.onclick=()=>performAction(p);
  overlay.style.display="flex";
  requestAnimationFrame(()=>{overlay.classList.add("de-promo-visible");overlay.setAttribute("aria-hidden","false");});
  document.body.style.overflow="hidden";
 };
 try{
  // Promotions are created by the Admin Promotion Manager in diplomaengineers-869df.
  // Read the same database/path here; the student purchase database is separate.
  const config={apiKey:"AIzaSyAbg1QZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
  const existing=getApps().find(a=>a.options?.projectId===config.projectId);
  const firebaseApp=existing||initializeApp(config,"deStudentPromotions");
  const db=getDatabase(firebaseApp);
  const snap=await get(ref(db,"promotions"));
  const now=Date.now();
  const promos=Object.entries(snap.val()||{}).map(([id,p])=>({...p,id:p?.id||id})).filter(p=>p&&typeof p==="object"&&p.active!==false&&p.status!=="inactive"&&(!Number(p.validUntil)||Number(p.validUntil)>now)&&p.imageUrl);
  promos.sort((a,b)=>Number(b.updatedAt||b.createdAt||0)-Number(a.updatedAt||a.createdAt||0));
  const p=promos[0];if(!p)return;
  const sessionKey="de_promo_seen_"+String(p.id);
  if(sessionStorage.getItem(sessionKey))return;
  // Show the active promotion after the app has settled, once per app session.
  setTimeout(()=>{if(!sessionStorage.getItem(sessionKey)){sessionStorage.setItem(sessionKey,"1");render(p);}},5000);
 }catch(error){console.warn("Promotion popup could not load:",error?.message||error);}
})();
