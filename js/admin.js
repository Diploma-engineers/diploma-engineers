

/* Embedded from js/admin-script-001.js */


/* =====================================================
   FIREBASE IMPORT
===================================================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, deleteUser, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase, ref, push, set, onValue, remove, get, update, runTransaction, query, orderByChild, equalTo } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

/* =====================================================
   FIREBASE CONFIG
===================================================== */
const firebaseConfig = {
    apiKey: "AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",
    authDomain: "diplomaengineers-869df.firebaseapp.com",
    databaseURL: "https://diplomaengineers-869df-default-rtdb.firebaseio.com",
    projectId: "diplomaengineers-869df",
    storageBucket: "diplomaengineers-869df.appspot.com",
    messagingSenderId: "356779436080",
    appId: "1:356779436080:web:4b28da380e547420d0e5f5"
};
/* =====================================================
   INITIALIZATION
===================================================== */
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const storage = getStorage(app);
// Expose the main Firebase objects for the standalone Activity/Certificate UI script.
window.auth = auth;
window.db = db;
window.__couponFirebase = { get, ref };
window.__adminFirebaseMain = { get, ref, update, set, onValue };

/* =====================================================
   COURSE FIREBASE (SECOND ADMIN SYSTEM)
===================================================== */
// Course management now uses the SAME Firebase project as the main panel.
// This is required so Realtime Database Rules published in diplomaengineers-869df
// apply to courseCatalog writes as well as the rest of this admin panel.
const courseFirebaseConfig = {
    apiKey: "AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",
    authDomain: "diplomaengineers-869df.firebaseapp.com",
    databaseURL: "https://diplomaengineers-869df-default-rtdb.firebaseio.com",
    projectId: "diplomaengineers-869df",
    storageBucket: "diplomaengineers-869df.appspot.com",
    messagingSenderId: "356779436080",
    appId: "1:356779436080:web:4b28da380e547420d0e5f5"
};

// Course catalog is in the same Firebase project as the main Admin panel.
// Reuse the already authenticated main app/session. A separate Firebase app
// creates a separate Auth session and was causing PERMISSION_DENIED on approve/save.
const courseAuth = auth;
const courseDb = db;
window.courseDb = courseDb;

// Student course purchase requests and courseAccess are stored in diploma-app-9a378.
// This must remain a separate Firebase app/session from the admin/catalog project diplomaengineers-869df.
const studentFirebaseConfig = {
    apiKey: "AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ",
    authDomain: "diploma-app-9a378.firebaseapp.com",
    databaseURL: "https://diploma-app-9a378-default-rtdb.firebaseio.com",
    projectId: "diploma-app-9a378",
    storageBucket: "diploma-app-9a378.firebasestorage.app",
    messagingSenderId: "160233059797",
    appId: "1:160233059797:web:be38130ed64f8bd0afb95c"
};
const studentApp = initializeApp(studentFirebaseConfig, "studentPurchaseProject");
const studentAuth = getAuth(studentApp);
const studentDb = getDatabase(studentApp);
window.studentDb = studentDb;
window.studentAuth = studentAuth;

const CLOUD_NAME = "ub0qgzwa";
const UPLOAD_PRESET = "news_upload";

/* =====================================================
   ELEMENTS
===================================================== */
const pageLoader = document.getElementById("page-loader");
const __deLoaderStartedAt = Date.now();
async function __deFinishStartupLoader(){
    const minVisibleMs = 950;
    const remaining = minVisibleMs - (Date.now() - __deLoaderStartedAt);
    if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
    const bar = document.getElementById("loader-progress-bar");
    const pct = document.getElementById("progress-percent");
    if (bar) bar.style.width = "100%";
    if (pct) pct.textContent = "100%";
    if (pageLoader) pageLoader.classList.add("hide");
    document.body.style.overflow = "";
}
const loginPage = document.getElementById("loginPage");
const adminPanel = document.getElementById("adminPanel");
const COURSE_ONLY_ADMIN_UID = "KirLkZUGXoZf0cXHkuCZ4Mfnxam2";


function isCourseAllowed(){
    // Course creation and purchase approval are Founder-UID-only.
    // Email alone never grants Founder privileges.
    return [auth.currentUser, courseAuth.currentUser].some(user => !!user && user.uid === COURSE_ONLY_ADMIN_UID);
}

// Founder-only upload areas: Test Series, Course, Important Questions and Notes.
// Access is checked by the authenticated Founder UID, never by a display name/email.
function isFounderOnlyUploadMode(mode){
    return ["test", "course", "important", "notes", "promotion"].includes(String(mode || "").toLowerCase());
}
function hasFounderUploadAccess(){
    return !!auth.currentUser && auth.currentUser.uid === MASTER_ADMIN_UID;
}
function showFounderPermissionWarning(){
    let modal = document.getElementById("deFounderPermissionWarning");
    if(!modal){
        modal = document.createElement("div");
        modal.id = "deFounderPermissionWarning";
        modal.innerHTML = `
          <div class="de-founder-warning-backdrop" role="presentation">
            <div class="de-founder-warning-card" role="alertdialog" aria-modal="true" aria-labelledby="deFounderWarningTitle" aria-describedby="deFounderWarningText">
              <div class="de-founder-warning-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
              <h2 id="deFounderWarningTitle">Founder Access Required</h2>
              <p id="deFounderWarningText"><b>You are not a Founder.</b><br>Founder has not granted you permission to upload or manage this section. Please contact the Founder to request access.</p>
              <button type="button" id="deFounderWarningClose">Understood</button>
            </div>
          </div>`;
        document.body.appendChild(modal);
        modal.querySelector("#deFounderWarningClose").addEventListener("click",()=>modal.classList.remove("show"));
        modal.querySelector(".de-founder-warning-backdrop").addEventListener("click",e=>{if(e.target===e.currentTarget)modal.classList.remove("show");});
    }
    modal.classList.add("show");
}

function denyCourseAccess(){
    applyCourseVisibility();
    try { showAdminMode("news"); } catch (_) {}
    return false;
}

function applyCourseVisibility(){
    const founderAllowed = isCourseAllowed();
    const loggedIn = !!auth.currentUser;
    const track = document.getElementById("adminSwitcher");
    const btn = document.getElementById("courseSwitch");
    const section = document.getElementById("courseAdminSection");
    // Keep all non-course admin areas unchanged. Course builder and approval requests are Founder-only.
    if(btn) {
        btn.style.display = founderAllowed ? "block" : "none";
        btn.disabled = !founderAllowed;
        btn.setAttribute("aria-hidden", founderAllowed ? "false" : "true");
    }
    if(track) track.classList.toggle("course-enabled", founderAllowed);
    if(!founderAllowed && section){ section.classList.remove("active"); section.style.display = "none"; }
    else if(founderAllowed && section){ section.style.removeProperty("display"); }
    return founderAllowed;
}

const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const errorBox = document.getElementById("error");

const publishBtn = document.getElementById("publishBtn");
const clearBtn = document.getElementById("clearBtn");
const imageFile = document.getElementById("imageFile");
const imageUrlInput = document.getElementById("imageUrlInput");
const pdfFile = document.getElementById("pdfFile");
const imagePreviewBox = document.getElementById("imagePreviewBox");
const imagePreview = document.getElementById("imagePreview");
const uploadStatus = document.getElementById("uploadStatus");
const statusText = document.getElementById("statusText");
const progressBar = document.getElementById("progressBar");
const newsList = document.getElementById("newsList");
const dataList = document.getElementById("dataList");
const newsCount = document.getElementById("newsCount");

/* =====================================================
   ADMIN PROFILE
   ===================================================== */
const DEFAULT_PROFILE_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='50' fill='%23e2e8f0'/%3E%3Ccircle cx='50' cy='36' r='18' fill='%2364758b'/%3E%3Cpath d='M20 84c4-19 16-29 30-29s26 10 30 29' fill='%2364758b'/%3E%3C/svg%3E";
const DEFAULT_PROFILE_ATTRIBUTION = "https://www.flaticon.com/free-icon/office-man_15735364";
const profileModal = document.getElementById("profileModal");
const profileTrigger = document.getElementById("profileTrigger");
const profileClose = document.getElementById("profileClose");
const profileCancel = document.getElementById("profileCancel");
const profileSave = document.getElementById("profileSave");
const profileStatus = document.getElementById("profileStatus");
const profilePhoto = document.getElementById("profilePhoto");
const profileAvatarPreview = document.getElementById("profileAvatarPreview");
const navProfileAvatar = document.getElementById("navProfileAvatar");
const navProfileName = document.getElementById("navProfileName");
const profilePreviewName = document.getElementById("profilePreviewName");
const profilePreviewDesignation = document.getElementById("profilePreviewDesignation");
let adminProfile = {};
let profileEditUid = null;
const MASTER_ADMIN_UID = "KirLkZUGXoZf0cXHkuCZ4Mfnxam2";
const NEWS_EXPERT_UID = "nBO86abWd4hJQBU468ZfEknYxyK2";
function getAutoAdminDesignation(uid){ return uid === MASTER_ADMIN_UID ? "FOUNDER" : (uid === NEWS_EXPERT_UID ? "Co-founder / News Expert" : "CONTENT ADMIN"); }
function isMasterAdmin(){ return auth.currentUser?.uid === MASTER_ADMIN_UID; }

const profileFields = [
  "profileName","profileDesignation","profileExperience","profileBranch","profileCollegeName","profileBtechCollege",
  "profileMobile","profileAddress","profileAbout","profileFacebook","profileYoutube","profileTelegram","profileEmailLink","profileLinkedin","profileInstagram"
];

function getProfileForm(){
  const user = auth.currentUser;
  const o = {};
  o.email = user?.email || "";
  o.name = document.getElementById("profileName")?.value.trim() || "";
  o.designation = getAutoAdminDesignation(user?.uid);
  o.experience = document.getElementById("profileExperience")?.value.trim() || "";
  o.branch = document.getElementById("profileBranch")?.value.trim() || "";
  o.collegeName = document.getElementById("profileCollegeName")?.value.trim() || "";
  o.btechCollege = document.getElementById("profileBtechCollege")?.value.trim() || "";
  o.mobile = document.getElementById("profileMobile")?.value.trim() || "";
  o.address = document.getElementById("profileAddress")?.value.trim() || "";
  o.about = document.getElementById("profileAbout")?.value.trim() || "";
  o.facebook = document.getElementById("profileFacebook")?.value.trim() || "";
  o.youtube = document.getElementById("profileYoutube")?.value.trim() || "";
  o.telegram = document.getElementById("profileTelegram")?.value.trim() || "";
  o.emailLink = document.getElementById("profileEmailLink")?.value.trim() || "";
  o.linkedin = document.getElementById("profileLinkedin")?.value.trim() || "";
  o.instagram = document.getElementById("profileInstagram")?.value.trim() || "";
  o.photo = adminProfile.photo || DEFAULT_PROFILE_IMAGE;
  o.uid = user?.uid || "";
  o.updatedAt = Date.now();
  return o;
}

function validateProfileForm(){
  const required = [
    ["profileName","Full Name"],
    ["profileExperience","Experience"],
    ["profileBranch","Engineering Branch"],
    ["profileCollegeName","Diploma College"],
    ["profileMobile","Mobile"],
    ["profileAddress","Address"],
    ["profileAbout","About"]
  ];
  for(const [id,label] of required){
    const el=document.getElementById(id);
    if(!el || !el.value.trim()){
      el?.focus();
      setProfileStatus(`${label} is required.`,false);
      return false;
    }
  }
  return true;
}

function setProfileStatus(text, ok=true){
  profileStatus.textContent = text;
  profileStatus.className = "profile-status " + (ok ? "ok" : "err");
}

function updateProfilePreview(){
  const name = document.getElementById("profileName").value.trim() || "Admin";
  const designation = document.getElementById("profileDesignation").value.trim() || "ADMIN";
  profilePreviewName.textContent = name;
  profilePreviewDesignation.textContent = designation;
  navProfileName.textContent = name;
  const photo = adminProfile.photo || DEFAULT_PROFILE_IMAGE;
  profileAvatarPreview.src = photo;
  navProfileAvatar.src = photo;
}

function fillProfile(data){
  const masterUid = MASTER_ADMIN_UID;
  const currentUid = auth.currentUser?.uid || "";
  const recordUid = profileEditUid || currentUid;
  data = Object.assign({}, data || {});
  if(recordUid === masterUid){ data.designation = "FOUNDER"; if(!data.name) data.name = "Anubhav Gangwar"; }
  else { data.designation = "CONTENT ADMIN"; if(!data.name) data.name = "Admin"; }
  // Backward compatibility: old B.Tech value was stored under `education`.
  if(!data.btechCollege) data.btechCollege = data.education || "";
  adminProfile = data;
  window.adminProfile = adminProfile;
  const map = {
    profileName: data.name || "",
    profileDesignation: data.designation || "ADMIN",
    profileExperience: data.experience || data.exp || "",
    profileBranch: data.branch || "",
    profileCollegeName: data.collegeName || data.college || "",
    profileBtechCollege: data.btechCollege || "",
    profileMobile: data.mobile || "",
    profileAddress: data.address || "",
    profileAbout: data.about || "",
    profileFacebook: data.facebook || "",
    profileYoutube: data.youtube || "",
    profileTelegram: data.telegram || "",
    profileEmailLink: data.emailLink || "",
    profileLinkedin: data.linkedin || data.linkedIn || "",
     profileInstagram: data.instagram || ""
  };
  Object.entries(map).forEach(([id,val])=>{ const el=document.getElementById(id); if(el) el.value=val; });
  updateProfilePreview();
  if(typeof updateProfileDisplay === "function") updateProfileDisplay();
  const dashName = document.getElementById("dashboardProfileName");
  const dashRole = document.getElementById("dashboardProfileRole");
  const dashPhoto = document.getElementById("dashboardProfilePhoto");
  const dashWelcome = document.getElementById("dashboardWelcome");
  const dashUid = document.getElementById("dashboardProfileUid");
  if(dashName) dashName.textContent = data.name || (auth.currentUser?.uid === masterUid ? "Anubhav Gangwar" : "Admin");
  if(dashRole) dashRole.textContent = data.designation || (auth.currentUser?.uid === masterUid ? "FOUNDER" : "ADMIN");
  if(dashPhoto) dashPhoto.src = data.photo || DEFAULT_PROFILE_IMAGE;
  if(dashWelcome) dashWelcome.textContent = "Welcome " + (data.name || "Admin");
  if(dashUid) dashUid.textContent = auth.currentUser?.uid ? "UID: " + auth.currentUser.uid : "";
}

async function loadAdminProfile(targetUid=null){
  const user=auth.currentUser;
  if(!user) return;
  const uid=targetUid || user.uid;
  try{
    profileEditUid=uid;
    const snap=await get(ref(db,"adminProfiles/"+uid));
    const fallback = uid===MASTER_ADMIN_UID
      ? {name:"Anubhav Gangwar",designation:"FOUNDER",email:user.email,photo:DEFAULT_PROFILE_IMAGE}
      : {name:"Admin",designation:"CONTENT ADMIN",email:uid===user.uid?user.email:"",photo:DEFAULT_PROFILE_IMAGE};
    fillProfile(snap.exists()?snap.val():fallback);
    const editLabel=document.getElementById("profileEditTargetLabel");
    if(editLabel) editLabel.textContent=uid===MASTER_ADMIN_UID?"Founder Profile":"Content Admin Profile";
    const des=document.getElementById("profileDesignation");
    if(des){
      des.value=uid===MASTER_ADMIN_UID?"FOUNDER":"CONTENT ADMIN";
      des.readOnly=true;
    }
  }catch(err){
    console.error("Profile load error:",err);
    fillProfile({name:uid===MASTER_ADMIN_UID?"Anubhav Gangwar":"Admin",designation:uid===MASTER_ADMIN_UID?"FOUNDER":"CONTENT ADMIN",email:uid===user.uid?user.email:"",photo:DEFAULT_PROFILE_IMAGE});
    profileEditUid=uid;
  }
}

async function loadAllAdminProfiles(){
  const box=document.getElementById("allAdminProfilesList");
  const section=document.getElementById("allAdminProfilesSection");
  if(!box||!section) return;
  if(!isMasterAdmin()){ section.hidden=true; return; }
  section.hidden=false;
  box.innerHTML='<div class="admin-profiles-loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading admin profiles...</div>';
  try{
    const snap=await get(ref(db,"adminProfiles"));
    const data=snap.val()||{};
    const entries=Object.entries(data);
    if(!entries.length){ box.innerHTML='<div class="admin-profiles-empty">No admin profiles found yet.</div>'; return; }
    // Keep email-only access registry updated for the App.
    await syncAllAdminEmailAccess();
    entries.sort((a,b)=> (a[0]===MASTER_ADMIN_UID?-1:b[0]===MASTER_ADMIN_UID?1:(a[1]?.name||"").localeCompare(b[1]?.name||"")));
    box.innerHTML=entries.map(([uid,p])=>{
      const master=uid===MASTER_ADMIN_UID;
      const name=p?.name|| (master?"Anubhav Gangwar":"Admin");
      const role=master?"FOUNDER":"CONTENT ADMIN";
      const photo=p?.photo||DEFAULT_PROFILE_IMAGE;
      const branch=p?.branch||"—";
      return `<article class="admin-profile-row">
        <img src="${escapeHTML(photo)}" onerror="this.src='${DEFAULT_PROFILE_IMAGE}'" alt="">
        <div class="admin-profile-row-main"><strong>${escapeHTML(name)}</strong><span>${escapeHTML(role)}</span><small>${escapeHTML(branch)} • ${escapeHTML(uid)}</small></div>
        <div class="admin-profile-row-actions">
          <button type="button" class="admin-profile-edit" data-admin-edit="${escapeHTML(uid)}"><i class="fa-solid fa-pen"></i> Edit</button>
          ${master?'<span class="admin-master-badge">MASTER</span>':`<button type="button" class="admin-profile-delete" data-admin-delete="${escapeHTML(uid)}"><i class="fa-solid fa-trash"></i> Delete</button>`}
        </div>
      </article>`;
    }).join('');
    box.querySelectorAll('[data-admin-edit]').forEach(btn=>btn.addEventListener('click',async()=>{
      const uid=btn.dataset.adminEdit;
      await loadAdminProfile(uid);
      setProfileEditMode(true);
      window.scrollTo({top:0,behavior:'smooth'});
    }));
    box.querySelectorAll('[data-admin-delete]').forEach(btn=>btn.addEventListener('click',async()=>{
      const uid=btn.dataset.adminDelete;
      if(!isMasterAdmin() || uid===MASTER_ADMIN_UID) return;
      if(!confirm('Delete this admin profile from Admin Profiles and Team Profile?')) return;
      try{
        const deletedProfileSnap = await get(ref(db,"adminProfiles/"+uid));
        const deletedProfile = deletedProfileSnap.exists() ? (deletedProfileSnap.val() || {}) : {};
        await remove(ref(db,"adminProfiles/"+uid));
        await remove(ref(db,"teamProfiles/"+uid));
        if(deletedProfile.email){
          try{ await remove(ref(db, `adminAccess/${adminEmailKey(deletedProfile.email)}`)); }catch(_){ }
        }
        await loadAllAdminProfiles();
        setProfileStatus("Admin profile deleted successfully.",true);
      }catch(err){
        console.error(err);
        setProfileStatus("Unable to delete profile: "+err.message,false);
      }
    }));
  }catch(err){
    console.error("Admin profiles load error:",err);
    box.innerHTML='<div class="admin-profiles-empty">Unable to load admin profiles. Check Firebase Rules.</div>';
  }
}

function profileLockInfo(targetUid=null){
  return {locked:false,remaining:0,last:0};
}
function profileLockMessage(remaining){
  return "Profile editing is available anytime.";
}
function applyProfileLockUI(){
  const ids=["profileName","profileExperience","profileBranch","profileCollegeName","profileBtechCollege","profileMobile","profileAddress","profileAbout","profileFacebook","profileYoutube","profileTelegram","profileEmailLink","profileLinkedin","profileInstagram"];
  ids.forEach(id=>{const el=document.getElementById(id); if(el) el.disabled=false;});
  const photo=document.getElementById("profilePhoto"), remove=document.getElementById("profileRemovePhoto");
  if(photo) photo.disabled=false; if(remove) remove.disabled=false;
  const save=document.getElementById("profileSave"); if(save) save.disabled=false;
  const edit=document.getElementById("profileDisplayEdit"); if(edit) edit.disabled=false;
  return {locked:false,remaining:0,last:0};
}
function startProfileEdit(){
  setProfileEditMode(true);
  applyProfileLockUI();
  return true;
}

function setProfileEditMode(edit=true){
  if(!profileModal)return;
  profileModal.classList.toggle("profile-view-mode",!edit);
  profileModal.classList.toggle("profile-edit-mode",edit);
  profileModal.setAttribute("aria-hidden","false");
  const saveButton=document.getElementById("profileSave");
  if(saveButton) saveButton.hidden=!edit;
  if(edit){
    const h=document.getElementById("profileTitle");
    if(h) h.innerHTML='<i class="fa-solid fa-user-gear"></i> Admin Profile';
  }
}

function openProfile(){
  if(!auth.currentUser) return;
  showAdminMode("profile");
  syncAppNav("profile");
  profileStatus.className="profile-status";
  setProfileViewMode(true);
  const saveButton=document.getElementById("profileSave"); if(saveButton) saveButton.hidden=true;
  profileEditUid = auth.currentUser.uid;
  loadAdminProfile();
  window.scrollTo({top:0,behavior:"auto"});
}
function closeProfile(){
  showAdminMode("home");
  syncAppNav("home");
  profileModal.setAttribute("aria-hidden","true");
  window.scrollTo({top:0,behavior:"auto"});
}

function setProfileViewMode(view=true){
  if(!profileModal) return;
  profileModal.classList.toggle("profile-view-mode",view);
  profileModal.classList.toggle("profile-edit-mode",!view);
  profileModal.setAttribute("aria-hidden","false");
  if(view){ updateProfileDisplay(); window.scrollTo({top:0,behavior:"auto"}); }
}

function setProfileSocialLink(id, value, fallbackType="url"){
  const el=document.getElementById(id);
  if(!el) return;
  const clean=String(value||"").trim();
  if(!clean){ el.hidden=true; el.removeAttribute("href"); return; }
  let href=clean;
  if(id === "profileDisplayEmailLink" && !/^mailto:/i.test(href) && !/^https?:\/\//i.test(href)) href="mailto:"+href;
  else if(!/^https?:\/\//i.test(href) && fallbackType === "url") href="https://"+href;
  el.href=href;
  el.hidden=false;
}

function updateProfileDisplay(){
  const u=auth.currentUser, p=adminProfile||{};
  const name=p.name || u?.displayName || "Admin";
  const role=(u?.uid === MASTER_ADMIN_UID) ? "FOUNDER" : "CONTENT ADMIN";
  const photo=p.photo || DEFAULT_PROFILE_IMAGE;
  const vals={
    profileDisplayName:name,
    profileDisplayRole:role,
    profileDisplayFullName:name,
    profileDisplayDesignation:role,
    profileDisplayExperience:p.experience || "-",
    profileDisplayBranch:p.branch || "-",
    profileDisplayCollege:p.collegeName || p.college || "-",
    profileDisplayBtechCollege:p.btechCollege || p.education || "-",
    profileDisplayMobile:p.mobile || "-",
    profileDisplayAddress:p.address || "-",
    profileDisplayAbout:p.about || "-"
  };
  Object.entries(vals).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=v;});
  const a=document.getElementById("profileDisplayAvatar");
  if(a){a.src=photo;a.onerror=()=>{a.src=DEFAULT_PROFILE_IMAGE;};}
  setProfileSocialLink("profileDisplayFacebook",p.facebook);
  setProfileSocialLink("profileDisplayYoutube",p.youtube);
  setProfileSocialLink("profileDisplayTelegram",p.telegram);
  setProfileSocialLink("profileDisplayEmailLink",p.emailLink,"email");
  setProfileSocialLink("profileDisplayLinkedin",p.linkedin || p.linkedIn);
  setProfileSocialLink("profileDisplayInstagram",p.instagram);
}

document.getElementById("profileDisplayEdit")?.addEventListener("click",()=>{
  if(!startProfileEdit()) return;
  window.scrollTo({top:0,behavior:"auto"});
});
document.getElementById("profileDisplayClose")?.addEventListener("click",closeProfile);
/* ===== PROFILE CARD PNG + SHARE ===== */
async function loadProfileCardImage(url){
  return new Promise((resolve)=>{
    const img=new Image();
    img.crossOrigin="anonymous";
    img.onload=()=>resolve(img);
    img.onerror=()=>resolve(null);
    img.src=url || DEFAULT_PROFILE_IMAGE;
  });
}

function wrapCanvasText(ctx,text,maxWidth){
  const words=String(text||"").trim().split(/\s+/).filter(Boolean);
  const lines=[]; let line="";
  for(const word of words){
    const test=line ? line+" "+word : word;
    if(ctx.measureText(test).width<=maxWidth || !line){ line=test; }
    else { lines.push(line); line=word; }
  }
  if(line) lines.push(line);
  return lines;
}

async function createProfileCardPNG(){
  const u=auth.currentUser,p=adminProfile||{};
  const identity=await getShareIdentity(u?.uid||"",p);
  const name=(p.name||u?.displayName||"Admin").trim();
  const role=getAutoAdminDesignation(u?.uid||"");
  const W=1240,H=1754,canvas=document.createElement("canvas");
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="#dbe5f0";ctx.lineWidth=5;ctx.strokeRect(24,24,W-48,H-48);
  const grad=ctx.createLinearGradient(0,0,W,0);grad.addColorStop(0,"#123b80");grad.addColorStop(1,"#2563eb");
  ctx.fillStyle=grad;ctx.fillRect(28,28,W-56,245);
  ctx.textAlign="left";ctx.fillStyle="#fff";ctx.font="900 46px Arial";ctx.fillText("Diploma Engineers",78,105);
  ctx.font="600 23px Arial";ctx.fillText("The Students' Trusted Learning Platform",78,148);
  ctx.font="800 30px Arial";ctx.fillText("PROFILE CARD",78,220);
  ctx.textAlign="right";ctx.font="700 20px Arial";ctx.fillText(`ADMIN NO. ${identity.adminNo||"-"}`,W-80,220);

  const photo=await loadProfileCardImage(p.photo||DEFAULT_PROFILE_IMAGE);
  const cx=620,cy=335,r=105;ctx.beginPath();ctx.arc(cx,cy,r+9,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
  if(photo){const sc=Math.max(2*r/photo.width,2*r/photo.height),pw=photo.width*sc,ph=photo.height*sc;ctx.drawImage(photo,cx-pw/2,cy-ph/2,pw,ph);}else{ctx.fillStyle="#e2e8f0";ctx.fillRect(cx-r,cy-r,2*r,2*r);}ctx.restore();
  ctx.textAlign="center";ctx.fillStyle="#0f172a";ctx.font="900 39px Arial";ctx.fillText(name,620,485);
  ctx.fillStyle="#2563eb";ctx.font="800 23px Arial";ctx.fillText(role,620,522);

  const clean=v=>String(v||"").trim();
  const normalize=(v)=>{v=clean(v);if(!v)return "";if(/^mailto:|^https?:\/\//i.test(v))return v;if(v.includes("@")&&!v.includes(" "))return v;return "https://"+v.replace(/^@/,"");};
  const socials=[
    ["Facebook",p.facebook], ["YouTube",p.youtube], ["Telegram",p.telegram],
    ["Instagram",p.instagram], ["LinkedIn",p.linkedin||p.linkedIn]
  ].filter(x=>clean(x[1]));
  const details=[
    ["Experience",p.experience], ["Branch",p.branch],
    ["Diploma College",p.collegeName||p.college], ["B.Tech College",p.btechCollege||p.education],
    ["Address",p.address], ["Mobile",p.mobile], ["Email",p.email||u?.email]
  ];
  let y=565;const left=78,right=W-78,maxWidth=right-left;
  function sectionTitle(t){ctx.textAlign="left";ctx.fillStyle="#123b80";ctx.font="900 24px Arial";ctx.fillText(t,left,y);y+=20;}
  function wrapped(text,font,max){ctx.font=font;return wrapCanvasText(ctx,String(text||"-"),max);}
  sectionTitle("PROFILE DETAILS");
  for(const [label,val0] of details){const val=clean(val0)||"Not provided";const lines=wrapped(val,"600 20px Arial",maxWidth-245);const rowH=Math.max(45,lines.length*25+17);
    ctx.fillStyle="#f8fafc";ctx.fillRect(left,y,maxWidth,rowH-5);ctx.fillStyle="#64748b";ctx.font="700 18px Arial";ctx.textAlign="left";ctx.fillText(label,left+18,y+27);
    ctx.fillStyle="#0f172a";ctx.font="600 20px Arial";lines.forEach((ln,i)=>ctx.fillText(ln,left+245,y+27+i*25));y+=rowH;
  }
  y+=12;sectionTitle("ABOUT");
  const about=clean(p.about)||"Not provided";const aboutLines=wrapped(about,"500 19px Arial",maxWidth-42);
  ctx.fillStyle="#eff6ff";ctx.fillRect(left,y,maxWidth,Math.max(64,aboutLines.length*25+30));ctx.fillStyle="#334155";ctx.font="500 19px Arial";aboutLines.forEach((ln,i)=>ctx.fillText(ln,left+20,y+31+i*25));y+=Math.max(64,aboutLines.length*25+42);
  sectionTitle("SOCIAL MEDIA & LINKS");
  for(const [label,value] of socials){const url=normalize(value);const handle=(()=>{try{const u=new URL(url);let part=u.pathname.split("/").filter(Boolean).pop()||"";if(part&&!part.startsWith("@"))part="@"+part;return part;}catch{return ""}})();
    const lines=wrapped(url,"500 16px Arial",maxWidth-210);ctx.fillStyle="#0f172a";ctx.font="800 18px Arial";ctx.fillText(label,left+8,y+22);ctx.fillStyle="#2563eb";ctx.font="500 16px Arial";lines.forEach((ln,i)=>ctx.fillText(ln,left+210,y+22+i*20));
    if(handle){ctx.fillStyle="#64748b";ctx.font="600 15px Arial";ctx.fillText(handle,left+210,y+22+lines.length*20);}y+=Math.max(40,lines.length*20+25);
  }
  // QR codes are generated locally by QRCode.js and embedded into the exported PNG.
  async function makeQR(value){
    if(!value)return null;
    if(!window.QRCode){await new Promise((resolve,reject)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";sc.onload=resolve;sc.onerror=reject;document.head.appendChild(sc);});}
    const box=document.createElement("div");box.style.cssText="position:fixed;left:-10000px;top:0;width:180px;height:180px";document.body.appendChild(box);
    try{new QRCode(box,{text:value,width:180,height:180,correctLevel:QRCode.CorrectLevel.M});await new Promise(r=>setTimeout(r,80));const el=box.querySelector("canvas")||box.querySelector("img");if(!el)return null;const c=document.createElement("canvas");c.width=180;c.height=180;const x=c.getContext("2d");if(el.tagName==="CANVAS")x.drawImage(el,0,0,180,180);else{await new Promise((res,rej)=>{el.onload=res;el.onerror=rej;if(el.complete)res();});x.drawImage(el,0,0,180,180);}return c;}catch(e){console.warn("QR generation failed",e);return null;}finally{box.remove();}
  }
  const wa="https://whatsapp.com/channel/0029Vay8k8CAojYkBQWr1s1w";
  const linkedin=socials.find(x=>x[0]==="LinkedIn");
  const qrY=Math.min(y+18,H-285);ctx.fillStyle="#f8fafc";ctx.fillRect(left,qrY,maxWidth,235);
  ctx.textAlign="center";ctx.fillStyle="#123b80";ctx.font="900 21px Arial";ctx.fillText("SCAN TO CONNECT",620,qrY+32);
  const waQR=await makeQR(wa),liQR=await makeQR(linkedin?normalize(linkedin[1]):"");
  const qrTop=qrY+48,qrSize=145;
  if(waQR){ctx.drawImage(waQR,330-qrSize/2,qrTop,qrSize,qrSize);}else{ctx.fillStyle="#e2e8f0";ctx.fillRect(330-qrSize/2,qrTop,qrSize,qrSize);}
  if(liQR){ctx.drawImage(liQR,910-qrSize/2,qrTop,qrSize,qrSize);}else{ctx.fillStyle="#e2e8f0";ctx.fillRect(910-qrSize/2,qrTop,qrSize,qrSize);}
  ctx.fillStyle="#0f172a";ctx.font="800 17px Arial";ctx.textAlign="center";ctx.fillText("WhatsApp Channel",330,qrTop+qrSize+25);ctx.fillText("LinkedIn Profile",910,qrTop+qrSize+25);
  ctx.fillStyle="#64748b";ctx.font="500 12px Arial";ctx.fillText(wa,330,qrTop+qrSize+45);
  if(linkedin)ctx.fillText(normalize(linkedin[1]),910,qrTop+qrSize+45);
  ctx.textAlign="center";ctx.fillStyle="#64748b";ctx.font="600 15px Arial";ctx.fillText("Shared from Diploma Engineers",620,H-55);
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG generation failed")),"image/png",1));
}

document.getElementById("profileDisplayShare")?.addEventListener("click",async()=>{
  const btn=document.getElementById("profileDisplayShare");
  if(!auth.currentUser){setProfileStatus("Please login first.",false);return;}
  const original=btn?.innerHTML;
  try{
    if(btn){btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Creating PNG...';}
    const blob=await createProfileCardPNG();
    const safeName=((adminProfile?.name||auth.currentUser?.displayName||"profile").replace(/[^a-z0-9_-]+/gi,"-").replace(/^-+|-+$/g,"")||"profile");
    const file=new File([blob],`${safeName}-profile-card.png`,{type:"image/png"});

    // Download PNG first, then open native share when supported.
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a"); a.href=url; a.download=file.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);

    if(navigator.share && (!navigator.canShare || navigator.canShare({files:[file]}))){
      await navigator.share({title:`${adminProfile?.name||"Profile"} | Diploma Engineers`,text:"Diploma Engineers Profile Card",files:[file]});
      setProfileStatus("Profile card PNG downloaded and shared successfully.",true);
    }else{
      setProfileStatus("Profile card PNG downloaded. You can share the PNG from your Downloads folder.",true);
    }
  }catch(e){
    console.error("Profile card share error",e);
    setProfileStatus("Profile card could not be shared. Please try again.",false);
  }finally{
    if(btn){btn.disabled=false;btn.innerHTML=original||'<i class="fa-solid fa-id-card"></i> Share Profile Card';}
  }
});
profileTrigger.addEventListener("click",openProfile);


document.getElementById("profileName").addEventListener("input",updateProfilePreview);
document.getElementById("profileDesignation")?.addEventListener("change",updateProfilePreview);

profilePhoto.addEventListener("change",async()=>{
  const file=profilePhoto.files?.[0];
  if(!file) return;
  if(!file.type.startsWith("image/")){ alert("Please select an image file."); profilePhoto.value=""; return; }
  try{
    setProfileStatus("Uploading profile picture...",true);
    const compressed=await compressImage(file);
    const result=await uploadToCloudinary(compressed);
    adminProfile.photo=result.secure_url;
    updateProfilePreview();
    setProfileStatus("Profile picture ready. Click Save Profile.",true);
  }catch(err){ setProfileStatus("Photo upload failed: "+err.message,false); }
});

document.getElementById("profileRemovePhoto").addEventListener("click",()=>{
  adminProfile.photo=DEFAULT_PROFILE_IMAGE;
  profilePhoto.value="";
  updateProfilePreview();
  setProfileStatus("Default picture selected. Click Save Profile.",true);
});

function syncProfilePage(){
  if(!auth.currentUser) return;
  const user=auth.currentUser, p=adminProfile||{};
  const isMaster=user.uid===MASTER_ADMIN_UID;
  const name=p.name||user.displayName||(isMaster?"Anubhav Gangwar":"Admin");
  const designation=getAutoAdminDesignation(user.uid);
  const photo=p.photo||DEFAULT_PROFILE_IMAGE;
  const box=document.getElementById("savedProfilePreview");
  if(!box)return;
  const link=(label,icon,value)=>{
    const clean=String(value||"").trim();
    if(!clean)return "";
    let href=clean;
    if(label==="Email" && !/^mailto:/i.test(href) && !/^https?:\/\//i.test(href)) href="mailto:"+href;
    else if(label!=="Email" && !/^https?:\/\//i.test(href)) href="https://"+href;
    return `<a href="${escapeHTML(href)}" target="_blank" rel="noopener"><i class="${icon}"></i> ${escapeHTML(label)}</a>`;
  };
  const social=[
    link("Facebook","fa-brands fa-facebook",p.facebook),
    link("YouTube","fa-brands fa-youtube",p.youtube),
    link("Telegram","fa-brands fa-telegram",p.telegram),
    link("Email","fa-solid fa-envelope",p.emailLink),
    link("LinkedIn","fa-brands fa-linkedin",p.linkedin || p.linkedIn),
     link("Instagram","fa-brands fa-instagram",p.instagram)
  ].filter(Boolean).join("");
  box.innerHTML=`<div class="public-profile-grid">
    <img src="${escapeHTML(photo)}" onerror="this.src='${DEFAULT_PROFILE_IMAGE}'" alt="Profile">
    <div><h3>${escapeHTML(name)}</h3><span class="role">${escapeHTML(designation)}</span><p style="margin:9px 0 0;color:#64748b;font-size:11px;line-height:1.6;">${escapeHTML(p.about||"Your saved admin profile is ready to view.")}</p></div>
  </div>
  <div class="public-profile-details">
    <div><small>Experience</small><b>${escapeHTML(p.experience||"—")}</b></div>
    <div><small>Branch</small><b>${escapeHTML(p.branch||"—")}</b></div>
    <div><small>Diploma College</small><b>${escapeHTML(p.collegeName||p.college||"—")}</b></div>
    <div><small>B.tech College</small><b>${escapeHTML(p.btechCollege||p.education||"—")}</b></div>
    <div><small>Mobile</small><b>${escapeHTML(p.mobile||"—")}</b></div>
    <div><small>Address</small><b>${escapeHTML(p.address||"—")}</b></div>
  </div>
  ${social?`<div class="saved-profile-social"><strong>Social Media &amp; Contact</strong><div>${social}</div></div>`:""}`;
}

document.getElementById("seeYourProfile")?.addEventListener("click",()=>{
  const box=document.getElementById("savedProfilePreview");
  if(!box)return;
  syncProfilePage();
  box.hidden=!box.hidden;
  if(!box.hidden) box.scrollIntoView({behavior:"smooth",block:"center"});
});

profileSave.addEventListener("click",async()=>{
  const user=auth.currentUser;
  if(!user){ setProfileStatus("Please login again.",false); return; }
  if(!validateProfileForm()) return;
  profileSave.disabled=true;
  profileSave.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
  try{
    // Non-Founder admins can only edit their own profile. Keep the target UID
    // bound to the authenticated account so stale UI selection cannot trigger
    // a forbidden write to another admin's profile.
    const targetUid = isMasterAdmin() && profileEditUid ? profileEditUid : user.uid;
    if(!isMasterAdmin() && targetUid !== user.uid){
      throw new Error("You can only save your own admin profile.");
    }
    const targetIsMaster = targetUid === MASTER_ADMIN_UID;
    const existingTargetSnap = await get(ref(db,"adminProfiles/"+targetUid));
    const existingTargetProfile = existingTargetSnap.exists() ? (existingTargetSnap.val() || {}) : {};
    const data=getProfileForm();
    // When Founder edits another admin, do NOT overwrite that admin's login email
    // with the Founder's email. The stored email is the App/Admin access identity.
    if(targetUid !== user.uid && existingTargetProfile.email){
      data.email = String(existingTargetProfile.email).trim().toLowerCase();
    }
    data.uid=targetUid;
    data.profileCreatedAt = Number(existingTargetProfile.profileCreatedAt || existingTargetProfile.createdAt || (targetUid===user.uid && user.metadata?.creationTime ? Date.parse(user.metadata.creationTime) : 0)) || Date.now();
    data.createdAt = Number(existingTargetProfile.createdAt || data.profileCreatedAt) || data.profileCreatedAt;
    if(targetUid===user.uid) data.profileUpdatedAt=Date.now();
    data.designation=getAutoAdminDesignation(targetUid);
    if(targetIsMaster && !data.name) data.name="Anubhav Gangwar";
    await set(ref(db,"adminProfiles/"+targetUid),data);
    // adminAccess is Founder-managed by the current Realtime Database rules.
    // Do not attempt email-key writes from a regular Admin while saving profile.
    // Founder may publish the access record when editing their own account.
    if(isMasterAdmin() && targetUid===user.uid && data.email){
      const accessEmail = String(data.email).trim().toLowerCase();
      try{
        const accessRecord={email:accessEmail,uid:targetUid,status:"active",enabled:true,disabled:false,deactivated:false,updatedAt:Date.now()};
        await set(ref(db, `adminAccess/${targetUid}`), accessRecord);
        await set(ref(db, `adminAccess/${adminEmailKey(accessEmail)}`), accessRecord);
      }catch(accessErr){ console.warn("Founder email access publish skipped:", accessErr); }
    }
    if(isMasterAdmin() && targetUid===user.uid) await publishAdminAccessRecord(user);

    // Admin profile remains private to the Admin Panel. It is NOT auto-published to Team.
    try { await remove(ref(db, "teamProfiles/" + targetUid)); } catch(teamErr) {
      console.warn("Existing automatic Team profile cleanup skipped:", teamErr?.message || teamErr);
    }
    if(targetUid===user.uid){ adminProfile=data; window.adminProfile=adminProfile; }
    updateProfilePreview();
    applyProfileLockUI();
    syncProfilePage();
    updateProfileDisplay();
    setProfileStatus(targetUid===user.uid ? "Profile saved successfully. Your profile is now updated." : "Admin profile updated successfully.",true);
    setProfileViewMode(true);
    const saved=document.getElementById("savedProfilePreview"); if(saved){saved.hidden=false;}
  }catch(err){
    console.error("Profile save error:",err);
    const rawMessage = String(err?.message || err || "Unknown error");
    const permissionHint = /PERMISSION_DENIED|permission denied/i.test(rawMessage)
      ? " Firebase Rules must authorize this UID. Confirm either adminAccess/{uid} has status=active and enabled is not false, or admins/{uid} exists and is not disabled/deactivated. The authenticated UID must match the profile UID."
      : "";
    setProfileStatus("Unable to save profile: "+rawMessage+permissionHint,false);
  }finally{
    profileSave.disabled=false;
    profileSave.innerHTML='<i class="fa-solid fa-floppy-disk"></i> Save Profile';
  }
});

/* FAST AUTO-LOGIN: keep the startup loader visible while Firebase restores and
   verifies a saved session. Never reveal the login screen just because profile
   or admin verification is still running. Fallback applies only if Firebase
   never starts the auth-state callback at all. */
let __adminAuthCallbackStarted = false;
setTimeout(() => {
    if (!__adminAuthCallbackStarted && pageLoader && !pageLoader.classList.contains("hide")) {
        console.warn("Firebase auth state did not initialize; showing login as a recovery path.");
        loginPage.style.display = "flex";
        adminPanel.style.display = "none";
        pageLoader.classList.add("hide");
        document.body.style.overflow = "";
    }
}, 45000);

/* =====================================================
   SINGLE LOGIN FOR NEWS + COURSE ADMIN
===================================================== */
function withTimeout(promise, ms, message){
    return Promise.race([
        promise,
        new Promise((_, reject)=>setTimeout(()=>reject(new Error(message)), ms))
    ]);
}

function adminEmailKey(email){
    return encodeURIComponent(String(email || "").trim().toLowerCase());
}

async function isRegisteredAdmin(user){
    // IMPORTANT: every account that successfully authenticates in the MAIN
    // Firebase project is an Admin account for this panel.  There is no
    // separate approved/active gate here.  Authorization for database writes
    // must still be enforced by Firebase Realtime Database Rules.
    return !!(user?.uid && user?.email);
}

async function ensureAdminProfileAndTeam(user){
    if(!user?.uid || !user?.email) return;
    const uid = user.uid;
    const email = user.email.trim().toLowerCase();
    try{
        const snap = await get(ref(db, `adminProfiles/${uid}`));
        const existing = snap.exists() ? (snap.val() || {}) : {};
        const isMaster = uid === MASTER_ADMIN_UID;
        const profile = {
            ...existing,
            uid,
            email: existing.email ? String(existing.email).trim().toLowerCase() : email,
            name: existing.name || user.displayName || (isMaster ? "Anubhav Gangwar" : "Admin"),
            designation: getAutoAdminDesignation(user?.uid),
            role: isMaster ? "master_admin" : "admin",
            photo: existing.photo || DEFAULT_PROFILE_IMAGE,
            profileCreatedAt: Number(existing.profileCreatedAt || existing.createdAt || (user.metadata?.creationTime ? Date.parse(user.metadata.creationTime) : 0)) || Date.now(),
            createdAt: Number(existing.createdAt || existing.profileCreatedAt || (user.metadata?.creationTime ? Date.parse(user.metadata.creationTime) : 0)) || Date.now(),
            profileUpdatedAt: existing.profileUpdatedAt || Date.now(),
            updatedAt: Date.now()
        };
        await set(ref(db, `adminProfiles/${uid}`), profile);

        // Admin profiles are private by default; do not create a Team entry on login.
        try { await remove(ref(db, `teamProfiles/${uid}`)); } catch(teamErr) {
            console.warn("Existing automatic Team profile cleanup skipped:", teamErr?.message || teamErr);
        }
        return profile;
    }catch(err){
        console.warn("Automatic Admin/Team profile sync skipped:", err?.message || err);
        // Do not prevent login because of profile-sync rules.
        return null;
    }
}

async function publishAdminAccessRecord(user){
    if(!user?.email || !user?.uid || !isMasterAdmin()) return;
    const email = user.email.trim().toLowerCase();
    const now = Date.now();
    try{
        // UID-keyed record is the authorization source used by Realtime Database Rules.
        await set(ref(db, `adminAccess/${user.uid}`), {
            email, uid:user.uid, status:"active", enabled:true,
            disabled:false, deactivated:false, updatedAt:now
        });
        // Keep the encoded email registry for older app integrations.
        await set(ref(db, `adminAccess/${adminEmailKey(email)}`), {
            email, uid:user.uid, status:"active", enabled:true,
            disabled:false, deactivated:false, updatedAt:now
        });
    }catch(err){
        console.warn("Founder adminAccess publish skipped:", err?.message || err);
    }
}

// Founder helper: sync UID authorization for existing profiles and keep the
// legacy email-key registry. Never reactivate a profile already marked disabled.
async function syncAllAdminEmailAccess(){
    if(!isMasterAdmin()) return;
    try{
        const [profilesSnap, accessSnap] = await Promise.all([
            get(ref(db, "adminProfiles")),
            get(ref(db, "adminAccess")).catch(()=>({val:()=>({})}))
        ]);
        if(!profilesSnap.exists()) return;
        const profiles = profilesSnap.val() || {};
        const accessMap = accessSnap.val() || {};
        const jobs = [];
        for(const [uid, profile] of Object.entries(profiles)){
            const email = String(profile?.email || "").trim().toLowerCase();
            if(!email || !profile || typeof profile !== "object") continue;
            const existingUidAccess = accessMap[uid] || {};
            const profileDisabled = profile.adminDisabled===true || profile.active===false ||
                String(profile.accountStatus||"").toLowerCase()==="deactivated" ||
                existingUidAccess.disabled===true || existingUidAccess.deactivated===true ||
                String(existingUidAccess.status||"").toLowerCase()==="deactivated" ||
                String(existingUidAccess.status||"").toLowerCase()==="inactive";
            if(profileDisabled) continue;
            const now=Date.now();
            jobs.push(set(ref(db, `adminAccess/${uid}`), {
                email, uid, status:"active", enabled:true, disabled:false,
                deactivated:false, updatedAt:now
            }));
            jobs.push(set(ref(db, `adminAccess/${adminEmailKey(email)}`), {
                email, uid, status:"active", enabled:true, disabled:false,
                deactivated:false, updatedAt:now
            }));
        }
        await Promise.all(jobs);
        console.log("Admin UID/email access registry synchronized:", jobs.length/2);
    }catch(err){
        console.warn("Admin access registry sync skipped:", err?.message || err);
    }
}

// When Admin is opened from the main app, carry the same email into the Admin login.
const adminLaunchParams = new URLSearchParams(window.location.search);
const launchEmail = adminLaunchParams.get("adminEmail");
if(launchEmail){
    const emailInput = document.getElementById("email");
    if(emailInput){ emailInput.value = launchEmail; }
}

/* =====================================================
   14-DAY ADMIN ACTIVITY / AUTO DEACTIVATION
   - Any News, Blog, Book, Test Series, Important Questions or Notes upload counts as activity.
   - A calendar day becomes green when at least one owned upload
     exists on that date.
   - Today is displayed, but is not used as a completed inactive day
     until the day has finished.
   - 14 consecutive completed inactive days permanently deactivate
     Admin Panel access while preserving all uploaded content.
===================================================== */
let adminActivityCache = null;
let adminActivityCheckInFlight = false;
let adminActivityWatcher = null;

function activityDateKey(ts){
    if(!ts) return "";
    try{
        return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(Number(ts)));
    }catch(_){
        const d=new Date(Number(ts));
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    }
}
function activityTodayKey(){ return activityDateKey(Date.now()); }
function activityDateFromKey(key){
    const m=String(key||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!m)return null;
    return new Date(Date.UTC(Number(m[1]),Number(m[2])-1,Number(m[3])));
}
function activityKeyAddDays(key,delta){
    const d=activityDateFromKey(key); if(!d)return "";
    d.setUTCDate(d.getUTCDate()+Number(delta||0));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
}
function activityDayDiff(a,b){
    const da=activityDateFromKey(a), db=activityDateFromKey(b);
    if(!da||!db)return 0;
    return Math.round((db-da)/86400000);
}
function activityPrettyDate(key,withYear=false){
    const d=activityDateFromKey(key); if(!d)return "—";
    return new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",...(withYear?{year:"numeric"}:{})}).format(d);
}
function activityDayName(key){
    const d=activityDateFromKey(key); if(!d)return "";
    return new Intl.DateTimeFormat("en-IN",{weekday:"short"}).format(d);
}
function activityOwner(v,uid,email){
    const owner=String(v?.authorUid||v?.ownerUid||v?.uploaderUid||v?.createdBy||v?.createdByUid||v?.uid||v?.userId||v?.userUid||v?.adminUid||v?.uploadedByUid||v?.uploadedBy||"").trim();
    if(owner) return owner===uid;
    const em=String(v?.email||v?.authorEmail||v?.ownerEmail||v?.uploaderEmail||v?.createdByEmail||v?.adminEmail||v?.userEmail||"").trim().toLowerCase();
    return !!email && !!em && em===String(email).trim().toLowerCase();
}

async function fetchAdminActivity(user){
    if(!user?.uid)return {createdKey:activityTodayKey(),activity:new Set()};
    const profileSnap=await get(ref(db,`adminProfiles/${user.uid}`));
    const profile=profileSnap.exists()?(profileSnap.val()||{}):{};
    const createdTs=Number(profile.profileCreatedAt||profile.createdAt||profile.joinedAt||0) || (user.metadata?.creationTime ? Date.parse(user.metadata.creationTime) : Date.now());
    const createdKey=activityDateKey(createdTs);

    // Any real study-content contribution resets the inactivity streak.
    // These content roots are public-readable in the current Admin database rules;
    // ownership is checked locally before a date is counted for this Admin.
    const activityRoots=["news","blogs","books","testSeries","importantQuestions","uploadedNotes","notes"];
    const activitySnaps=await Promise.all(activityRoots.map(path=>get(ref(db,path))));
    const activity=new Set();
    const collect=(snap)=>{
        if(!snap?.exists())return;
        snap.forEach(ch=>{
            const v=ch.val()||{};
            if(activityOwner(v,user.uid,user.email)){
                const ts=Number(v.timestamp||v.createdAt||v.updatedAt||0);
                const key=activityDateKey(ts);
                if(key && key>=createdKey) activity.add(key);
            }
        });
    };
    activitySnaps.forEach(collect);
    return {createdKey,activity,profile};
}

function findFourteenDayGap(createdKey,activity,todayKey){
    // Today is still an open working day. Only completed dates through yesterday
    // can trigger the automatic 14-day deactivation.
    const yesterday=activityKeyAddDays(todayKey,-1);
    let cursor=createdKey, run=0, runStart="";
    while(cursor && cursor<=yesterday){
        if(activity.has(cursor)){ run=0; runStart=""; }
        else {
            if(run===0) runStart=cursor;
            run++;
            if(run>=14) return {found:true,start:runStart,end:cursor,length:run};
        }
        cursor=activityKeyAddDays(cursor,1);
    }
    return {found:false,start:"",end:"",length:run};
}

function trailingInactiveDays(createdKey,activity,todayKey){
    let cursor=activityKeyAddDays(todayKey,-1), count=0;
    while(cursor && cursor>=createdKey && !activity.has(cursor)){
        count++; cursor=activityKeyAddDays(cursor,-1);
    }
    return count;
}

function renderAdminActivityDashboard(data,user){
    const daysBox=document.getElementById("adminActivityDays");
    const badge=document.getElementById("adminActivityBadge");
    const subtitle=document.getElementById("adminActivitySubtitle");
    const range=document.getElementById("adminActivityRange");
    const countdown=document.getElementById("adminActivityCountdown");
    const progress=document.getElementById("adminActivityProgress");
    if(!daysBox||!user)return;
    const today=activityTodayKey();
    const created=data.createdKey;
    // Show the latest 14 calendar dates, while retaining the exact creation date
    // in the subtitle. During the first 14 days it naturally starts at Day 1.
    let start=activityKeyAddDays(today,-13);
    if(created>start) start=created;
    const keys=[];
    let cursor=start;
    while(cursor<=today && keys.length<14){ keys.push(cursor); cursor=activityKeyAddDays(cursor,1); }
    const completed=keys.filter(k=>k<today).length;
    const green=keys.filter(k=>data.activity.has(k)).length;
    const inactive=trailingInactiveDays(created,data.activity,today);
    const remaining=Math.max(0,14-inactive);

    if(subtitle) subtitle.textContent=`Account created ${activityPrettyDate(created,true)} • Green = upload • Red = no upload`;
    if(range) range.textContent=`${activityPrettyDate(start,true)} → ${activityPrettyDate(today,true)}`;
    if(progress) progress.style.width=(keys.length?Math.round((green/keys.length)*100):0)+"%";
    if(badge){
        badge.className="admin-activity-badge";
        if(inactive>=11){badge.classList.add("danger");badge.textContent=`${inactive} inactive days`;}
        else if(inactive>=7){badge.classList.add("warning");badge.textContent=`${inactive} inactive days`;}
        else badge.textContent=inactive===0?"Active today / recent":`${inactive} inactive day${inactive===1?"":"s"}`;
    }
    if(countdown){
        if(inactive>=14) countdown.textContent="Account access has been deactivated.";
        else if(inactive===0) countdown.textContent="No inactivity streak • keep uploading regularly";
        else countdown.textContent=`${remaining} completed inactive day${remaining===1?"":"s"} remaining before automatic deactivation`;
    }
    daysBox.innerHTML=keys.map(key=>{
        const uploaded=data.activity.has(key);
        const todayClass=key===today?" today":"";
        const cls=uploaded?"active":"inactive";
        const status=uploaded?"✓ Upload":"No upload";
        return `<div class="admin-activity-day ${cls}${todayClass}" title="${escapeHTML(key===today?"Today":key)}">
          <span class="day-name">${escapeHTML(activityDayName(key))}</span>
          <span class="day-date">${escapeHTML(String(activityDateFromKey(key)?.getUTCDate() || "—"))}</span>
          <span class="day-status">${status}</span>
        </div>`;
    }).join("");
}

async function checkAndApplyAdminActivityPolicy(user,{render=true}={}){
    if(!user?.uid)return {allowed:false,blocked:true};
    // Founder never expires due to inactivity.
    if(user.uid===MASTER_ADMIN_UID){
        if(render) renderAdminActivityDashboard({createdKey:activityDateKey(user.metadata?.creationTime?Date.parse(user.metadata.creationTime):Date.now()),activity:new Set()},user);
        return {allowed:true,blocked:false,founder:true};
    }
    if(adminActivityCheckInFlight)return {allowed:true,blocked:false,pending:true};
    adminActivityCheckInFlight=true;
    try{
        const data=await fetchAdminActivity(user);
        adminActivityCache=data;
        const profile=data.profile||{};
        // Founder/manual deactivation is authoritative and must never be undone
        // by the inactivity heartbeat or a regular Admin's own profile save.
        if(profile.manualDeactivated===true || profile.deactivationSource==='founder' ||
           profile.accountStatus==='deactivated' || profile.adminDisabled===true ||
           (profile.active===false && !!profile.deactivatedAt)){
            return {allowed:false,blocked:true,reason:profile.deactivationReason||"Founder has deactivated this Admin account."};
        }
        if(render) renderAdminActivityDashboard(data,user);
        const today=activityTodayKey();
        const gap=findFourteenDayGap(data.createdKey,data.activity,today);
        if(gap.found){
            const now=Date.now();
            const patch={
                active:false,
                accountStatus:"deactivated",
                adminDisabled:true,
                manualDeactivated:false,
                deactivationSource:"auto_inactivity",
                deactivatedAt:now,
                deactivationReason:"14 consecutive completed days without any content upload.",
                inactivityStartDate:gap.start,
                inactivityEndDate:gap.end,
                updatedAt:now
            };
            // Do not delete the Firebase Authentication account or any uploaded content.
            // The profile tombstone blocks this UID until Founder explicitly reactivates it.
            try{ await update(ref(db,`adminProfiles/${user.uid}`),patch); }
            catch(e){ console.warn("Automatic Admin deactivation profile update failed:",e?.message||e); }
            return {allowed:false,blocked:true,reason:patch.deactivationReason,gap,autoDeactivated:true};
        }
        // Update only a heartbeat field. Never overwrite accountStatus/active here.
        try{ await update(ref(db,`adminProfiles/${user.uid}`),{lastActivityPolicyCheckAt:Date.now()}); }catch(e){}
        return {allowed:true,blocked:false,data};
    }catch(err){
        console.warn("14-day activity check skipped:",err?.message||err);
        return {allowed:true,blocked:false,error:err};
    }finally{
        adminActivityCheckInFlight=false;
    }
}

async function blockDeactivatedAdminSession(user,result){
    try{await signOut(courseAuth);}catch(_){}
    try{await signOut(auth);}catch(_){}
    loginPage.style.display="flex";
    adminPanel.style.display="none";
    document.body.classList.remove("admin-logged-in");
    const reason=String(result?.reason||"");
    errorBox.innerHTML=reason.includes("14 consecutive")
      ? `<strong>Admin account automatically deactivated.</strong><br>14 consecutive completed days passed without any content upload. Your Firebase login account and previously uploaded content are preserved. Contact Founder for reactivation.`
      : `<strong>Founder ने इस Admin account को deactivate कर दिया है।</strong><br>Admin Panel access बंद है। Reactivation के लिए Founder से संपर्क करें।`;
    return result;
}

function startAdminActivityWatcher(user){
    if(adminActivityWatcher)clearInterval(adminActivityWatcher);
    if(!user || user.uid===MASTER_ADMIN_UID)return;
    // Re-check periodically so an open dashboard is also deactivated automatically.
    adminActivityWatcher=setInterval(async()=>{
        if(!auth.currentUser || auth.currentUser.uid!==user.uid){clearInterval(adminActivityWatcher);adminActivityWatcher=null;return;}
        const result=await checkAndApplyAdminActivityPolicy(user,{render:true});
        if(result.blocked) await blockDeactivatedAdminSession(user,result);
    },10*60*1000);
}

loginBtn.addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        errorBox.innerText = "Enter Email and Password";
        return;
    }

    errorBox.innerText = "";
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Connecting...';

    try {
        // Persist the primary Admin authentication session across page reloads.
        await withTimeout(setPersistence(auth, browserLocalPersistence), 10000, "Could not initialize Firebase login persistence");
        // MAIN Firebase is the only required authentication.
        const mainLoginCredential = await withTimeout(
            signInWithEmailAndPassword(auth, email, password),
            12000,
            "Main Firebase login timed out. Check your internet connection and Firebase Authentication."
        );
        // Keep the signed-in User returned by Firebase as the authoritative session
        // during the login flow. auth.currentUser can briefly be unsettled while
        // secondary-project authentication is running.
        const mainLoginUser = mainLoginCredential?.user;
        if (!mainLoginUser) {
            throw new Error("Main Firebase login did not return an authenticated user.");
        }
        try { await mainLoginUser.getIdToken(); } catch (tokenError) {
            throw new Error("Main Firebase session could not be verified. Please sign in again.");
        }

        // FAST LOGIN UX: as soon as the main Firebase session is authenticated,
        // reveal the Admin Panel immediately. Secondary-project sign-in and profile
        // bookkeeping continue below; they must not make the user wait at Login.
        if (auth.currentUser && auth.currentUser.email) {
            loginPage.style.display = "none";
            adminPanel.style.display = "block";
            document.body.classList.add("admin-logged-in");
            if (!window.__deManualLoginBusy && pageLoader) pageLoader.classList.add("hide");
            if (!window.__deManualLoginBusy) document.body.style.overflow = "";
            applyCourseVisibility();
            syncMasterCertificateButton();
            try { loadAdminProfile(); } catch (_) {}
            try { loadHomeUploads(); } catch (_) {}
        }

        // Authenticate against the student purchase project too, because /utrPurchases
        // and /courseAccess live in diploma-app-9a378, not the admin/catalog project.
        try {
            await withTimeout(
                signInWithEmailAndPassword(studentAuth, email, password),
                10000,
                "Student Purchase Firebase login timed out"
            );
        } catch (studentAuthError) {
            // A main-project admin may not yet have an Auth account in the student
            // project. Create the matching secondary account only when Firebase says
            // that the email/user does not exist, then establish a UID-keyed access row.
            const code = String(studentAuthError?.code || '');
            try {
                if (code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials') {
                    await withTimeout(createUserWithEmailAndPassword(studentAuth, email, password), 10000, "Could not provision purchase-project login");
                } else {
                    throw studentAuthError;
                }
                window.__purchaseFirebaseLoginError = '';
            } catch (provisionError) {
                console.error("Purchase Firebase login/provision failed:", provisionError?.code || provisionError?.message);
                try { await signOut(studentAuth); } catch (_) {}
                window.__purchaseFirebaseLoginError = provisionError?.code || provisionError?.message || "secondary-auth-failed";
            }
        }
        // Purchase-project authorization must be configured in diploma-app-9a378 rules/adminAccess.
        // Do not assume the admin/catalog project's UID is the same in this separate project.
        // Only provision the known Founder in the purchase project automatically.
        // Never grant /utrPurchases access to every account that can sign into the Admin panel.
        // Refresh the secondary-project ID token before any purchase/coupon read.
        // This avoids a stale or not-yet-restored token being used by Realtime Database.
        if (studentAuth.currentUser) {
            try { await studentAuth.currentUser.getIdToken(true); } catch (tokenErr) {
                console.warn('Student Purchase Firebase token refresh failed:', tokenErr?.code || tokenErr?.message);
            }
        }
        // Keep the Founder grant synchronized in the SECONDARY project. This is
        // deliberately limited to the known Founder email; normal Admins must be
        // explicitly authorized by Founder in diploma-app-9a378.
        if (studentAuth.currentUser?.uid && String(studentAuth.currentUser.email||'').trim().toLowerCase() === 'astar22072006@gmail.com') {
            try {
                const accessRef = ref(studentDb, 'adminAccess/' + studentAuth.currentUser.uid);
                await set(accessRef, { uid: studentAuth.currentUser.uid, email: studentAuth.currentUser.email.toLowerCase(), enabled: true, status: 'active', role: 'founder', updatedAt: Date.now() });
                await studentAuth.currentUser.getIdToken(true);
            } catch (accessErr) {
                console.warn('Founder purchase-project access sync skipped:', accessErr?.code || accessErr?.message);
            }
        }

        // Course management shares the main Auth session; no second sign-in is needed.
        // courseAuth is intentionally the same Firebase Auth instance as auth.
        // Compare against the User returned by signInWithEmailAndPassword rather
        // than relying only on the transient currentUser getter during startup.
        const activeMainUser = auth.currentUser || mainLoginUser;
        if (courseAuth !== auth || !activeMainUser || activeMainUser.uid !== mainLoginUser.uid) {
            throw new Error("Course authentication session could not be verified. Please sign in again.");
        }
        // Refresh the token to ensure this authenticated session is ready for
        // Course catalog operations and Realtime Database authorization.
        await mainLoginUser.getIdToken();

        // The credential.user is the authoritative authenticated session.
        // Do not reject a valid sign-in merely because currentUser has not
        // finished updating in this event turn.
        const signedInMainUser = auth.currentUser || mainLoginUser;
        if (!signedInMainUser || signedInMainUser.uid !== mainLoginUser.uid) {
            throw new Error("Main Firebase session could not be confirmed. Please retry login.");
        }

        // Any account authenticated in the MAIN Firebase project can use the
        // panel; database writes remain controlled by Realtime Database Rules.
        const registered = await isRegisteredAdmin(signedInMainUser);
        if(!registered){
            throw new Error("Unable to verify the Firebase account.");
        }
        /* Login must not delete or deactivate a Firebase Auth account as a side effect. */
        await ensureAdminProfileAndTeam(signedInMainUser);
        await publishAdminAccessRecord(signedInMainUser);

        loginPage.style.display = "none";
        adminPanel.style.display = "block";
        document.body.classList.add("admin-logged-in");
        syncMasterCertificateButton();
        applyCourseVisibility();
        loadAdminProfile();
        loadHomeUploads();
        /* 14-day activity enforcement disabled here to prevent accidental login lockouts. */
        getAdminIdentityInfo(signedInMainUser.uid,{}).then(info=>{window.__currentAdminIdentity=info;}).catch(()=>{});
        if (isCourseAllowed() && typeof connectCourseAdmin === "function") connectCourseAdmin();

    } catch (error) {
        console.error("Admin login error:", error);
        try { await signOut(courseAuth); } catch (_) {}
        try { await signOut(auth); } catch (_) {}

        const code = error?.code || "";
        if (code === "auth/too-many-requests") {
            errorBox.innerText = "Too many attempts. Please wait and try again.";
        } else if (code === "auth/invalid-credential" || code === "auth/invalid-login-credentials") {
            errorBox.innerText = "Wrong Email or Password.";
        } else if (code === "auth/user-not-found") {
            errorBox.innerText = "Admin account not found in this Firebase project.";
        } else {
            errorBox.innerText = error?.message || "Login failed.";
        }
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Login';
        window.__deManualLoginBusy = false;
        if (window.hideAdminPageLoader) window.hideAdminPageLoader();
    }
});

/* =====================================================
   AUTH STATE MANAGEMENT
===================================================== */
onAuthStateChanged(auth, async (user) => {
    __adminAuthCallbackStarted = true;

    // FAST STARTUP: Firebase has restored the session. Select the correct screen
    // immediately; profile/access bookkeeping runs in the background so a slow
    // Realtime Database request cannot keep the admin waiting at the loader.
    try {
        syncMasterCertificateButton();

        if (user) {
            // Free-plan Founder deactivation gate: a deactivated UID/email access
            // record must never be recreated by the normal login/profile sync.
            try {
                // Read only the UID-keyed access record here. Every signed-in user
                // is allowed to read their own UID path (including when it is absent).
                // Email-keyed registry entries are optional and may not exist yet;
                // reading a missing email-key path can trigger PERMISSION_DENIED and
                // incorrectly sign out otherwise valid admins.
                const uidAccessSnap = await get(ref(db, `adminAccess/${user.uid}`));
                const uidAccess = uidAccessSnap.exists() ? (uidAccessSnap.val() || {}) : {};
                const blocked = String(uidAccess.status || '').toLowerCase() === 'deactivated'
                    || uidAccess.disabled === true
                    || uidAccess.enabled === false
                    || uidAccess.deactivated === true;
                if (blocked) {
                    try { await signOut(auth); } catch (_) {}
                    loginPage.style.display = 'flex';
                    adminPanel.style.display = 'none';
                    document.body.classList.remove('admin-logged-in');
                    errorBox.innerText = 'Founder ने इस Admin account को deactivate कर दिया है। Admin Panel का access बंद है।';
                    if (pageLoader) pageLoader.classList.add('hide');
                    return;
                }
            } catch (accessCheckError) {
                // A failed read of the optional UID access/tombstone node is NOT
                // an authentication failure. Some deployed RTDB rules allow an
                // authenticated admin to read only selected paths, so this check
                // can return PERMISSION_DENIED even while Firebase Auth is valid.
                // Keep the authenticated session and let RTDB Rules enforce each
                // protected read/write operation. If the UID record is readable
                // and explicitly deactivated/disabled, the block above still logs
                // the account out immediately.
                console.warn('Admin deactivation status could not be read; preserving Firebase Auth session:', accessCheckError?.code || accessCheckError?.message || accessCheckError);
            }
            const registered = await isRegisteredAdmin(user);
            if (!registered) {
                try { await signOut(auth); } catch (_) {}
                loginPage.style.display = "flex";
                adminPanel.style.display = "none";
                document.body.classList.remove("admin-logged-in");
                errorBox.innerText = "Unable to verify the Firebase account.";
                return;
            }

            // Restore the saved session in the UI first; don't wait for optional
            // profile creation/access logging reads and writes.
            loginPage.style.display = "none";
            adminPanel.style.display = "block";
            document.body.classList.add("admin-logged-in");
            try { localStorage.setItem("de_admin_session_hint", "1"); } catch (_) {}
            applyCourseVisibility();
            // Loader remains visible until the saved account bootstrap completes.

            // Finish the saved-session bootstrap before dismissing the loader. Existing session remains usable
            // even if profile/access logging is slow or temporarily unavailable.
            await Promise.allSettled([
                ensureAdminProfileAndTeam(user),
                publishAdminAccessRecord(user)
            ]);
            if (auth.currentUser?.uid === user.uid) {
                // Keep the branded app loader visible until the saved Firebase
                // session and the account's activity/access bootstrap are ready.
                const activityResult = await checkAndApplyAdminActivityPolicy(user,{render:true});
                if (activityResult.blocked) {
                    await blockDeactivatedAdminSession(user,activityResult);
                    return;
                }
                startAdminActivityWatcher(user);
                try { await Promise.resolve(loadAdminProfile()); } catch (e) { console.warn("Profile load delayed:", e); }
                try { await Promise.resolve(loadHomeUploads()); } catch (e) { console.warn("Home uploads delayed:", e); }
                getAdminIdentityInfo(user.uid, {}).then(info => {
                    if (auth.currentUser?.uid === user.uid) window.__currentAdminIdentity = info;
                }).catch(() => {});
            }

            if (isCourseAllowed() && courseAuth.currentUser && typeof connectCourseAdmin === "function") {
                try { connectCourseAdmin(); } catch (e) { console.warn("Course admin connection delayed:", e); }
            }
        } else {
            try { localStorage.removeItem("de_admin_session_hint"); } catch (_) {}
            loginPage.style.display = "flex";
            adminPanel.style.display = "none";
            document.body.classList.remove("admin-logged-in");
        }
    } catch (authScanError) {
        console.error("Admin saved-session scan failed:", authScanError);
        // Do not ask for credentials again when Firebase Auth still has a valid
        // signed-in user. Show the panel and let individual data modules report
        // their own permission/network errors.
        if (auth.currentUser?.uid) {
            loginPage.style.display = "none";
            adminPanel.style.display = "block";
            document.body.classList.add("admin-logged-in");
            try { applyCourseVisibility(); } catch (_) {}
            if (errorBox) errorBox.innerText = "";
        } else {
            loginPage.style.display = "flex";
            adminPanel.style.display = "none";
            document.body.classList.remove("admin-logged-in");
            if (errorBox) errorBox.innerText = "Checking saved login failed. Please log in again.";
        }
    } finally {
        if (!window.__deManualLoginBusy) await __deFinishStartupLoader();
    }
});

/* =====================================================
   ADMIN PROFILE -> APP
===================================================== */
function goBackToApp(){
    const params = new URLSearchParams(window.location.search);
    const returnTo = params.get("returnTo");
    if(returnTo){
        try{
            const target = new URL(returnTo, window.location.origin);
            if(target.origin === window.location.origin){
                window.location.assign(target.href);
                return;
            }
        }catch(_){}
    }
    if(document.referrer && document.referrer.startsWith(window.location.origin)){
        window.location.assign(document.referrer);
        return;
    }
    window.location.assign(new URL("index.html", document.baseURI).href);
}
document.getElementById("profileAppBtn")?.addEventListener("click", goBackToApp);
document.getElementById("topLogoutBtn")?.addEventListener("click", ()=>{ if(typeof logoutAdmin==='function') logoutAdmin(); else if(typeof logout==='function') logout(); });
document.getElementById("topProfileBtn")?.addEventListener("click", ()=>appGo("profile"));
document.getElementById("topRankBtn")?.addEventListener("click", ()=>appGo("ranking"));
document.getElementById("returnToAppBtn")?.addEventListener("click", goBackToApp);


/* =====================================================
   LOGOUT LOGIC
===================================================== */
document.getElementById("returnToAppBtn")?.addEventListener("click", goBackToApp);
document.getElementById("topAppSwitchBtn")?.addEventListener("click", goBackToApp);

logoutBtn.addEventListener("click", async () => {
    if(adminActivityWatcher){ clearInterval(adminActivityWatcher); adminActivityWatcher=null; }
    try {
        await signOut(courseAuth);
        await signOut(auth);
        document.body.classList.remove("admin-logged-in");
    } catch (error) {
        console.error(error);
    }
});

/* =====================================================
   IMAGE PREVIEW
===================================================== */
imageFile.addEventListener("change", () => {
    const file = imageFile.files[0];
    if (!file) {
        imagePreviewBox.style.display = "none";
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        imageFile.value = "";
        return;
    }

    const url = URL.createObjectURL(file);
    imagePreview.src = url;
    imagePreviewBox.style.display = "block";
});

/* =====================================================
   IMAGE COMPRESSION
===================================================== */
async function compressImage(file) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = () => {
            let width = img.width;
            let height = img.height;
            const MAX_WIDTH = 1400;

            if (width > MAX_WIDTH) {
                height = height * MAX_WIDTH / width;
                width = MAX_WIDTH;
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob((blob) => {
                URL.revokeObjectURL(url);
                if (!blob) {
                    reject(new Error("Image compression failed"));
                    return;
                }
                const compressed = new File([blob], file.name.replace(/\.[^/.]+$/, ".jpg"), { type: "image/jpeg" });
                resolve(compressed);
            }, "image/jpeg", 0.82);
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Unable to read image"));
        };

        img.src = url;
    });
}

/* =====================================================
   CLOUDINARY UPLOAD
===================================================== */
function uploadToCloudinary(file, onProgress) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`;

        xhr.open("POST", url, true);

        xhr.upload.onprogress = function(event) {
            if (event.lengthComputable) {
                const percent = Math.round((event.loaded / event.total) * 100);
                if (onProgress) onProgress(percent);
            }
        };

        xhr.onload = function() {
            try {
                const data = JSON.parse(xhr.responseText);
                if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
                    resolve(data);
                } else {
                    reject(new Error(data.error?.message || "Cloudinary upload failed"));
                }
            } catch (error) {
                reject(new Error("Invalid Cloudinary response"));
            }
        };

        xhr.onerror = function() {
            reject(new Error("Network error during upload"));
        };

        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);

        xhr.send(formData);
    });
}

let newsEditId = null;

/* =====================================================
   PUBLISH NEWS
===================================================== */
publishBtn.addEventListener("click", async () => {
    const title = document.getElementById("newsTitle").value.trim();
    const text = document.getElementById("newsText").value.trim();
    const category = document.getElementById("newsCategory").value;
    const externalLink = document.getElementById("externalLink").value.trim();

    if (!title || !text) {
        alert("Please enter News Title and Description.");
        return;
    }

    publishBtn.disabled = true;
    clearBtn.disabled = true;
    uploadStatus.style.display = "block";
    progressBar.style.width = "0%";
    statusText.innerText = "Preparing upload...";

    try {
        let finalImageUrl = imageUrlInput.value.trim();
        let finalPdfUrl = "";

        let imagePromise = null;
        let pdfPromise = null;

        if (imageFile.files.length) {
            statusText.innerText = "Compressing image...";
            const compressedImage = await compressImage(imageFile.files[0]);
            imagePromise = uploadToCloudinary(compressedImage, (percent) => {
                progressBar.style.width = percent + "%";
                statusText.innerText = `Uploading image ${percent}%`;
            });
        }

        if (pdfFile.files.length) {
            pdfPromise = uploadToCloudinary(pdfFile.files[0], (percent) => {
                statusText.innerText = `Uploading PDF ${percent}%`;
            });
        }

        if (imagePromise || pdfPromise) {
            statusText.innerText = "Uploading files...";
            const results = await Promise.all([imagePromise, pdfPromise]);
            if (results[0]) finalImageUrl = results[0].secure_url;
            if (results[1]) finalPdfUrl = results[1].secure_url;
        }

        statusText.innerText = newsEditId ? "Updating news..." : "Saving news to Firebase...";
        const currentUser = auth.currentUser;
        const existing = newsEditId ? window.__adminNewsCache?.find(x=>x.id===newsEditId) : null;
        const payload = {
            title: title, text: text, desc: text,
            html: document.getElementById("newsEditor")?.innerHTML || "",
            thumb: finalImageUrl || existing?.thumb || existing?.image || "",
            image: finalImageUrl || existing?.image || existing?.thumb || "",
            pdf: finalPdfUrl || existing?.pdf || "", link: externalLink,
            cat: category, category: category,
            authorUid: existing?.authorUid || currentUser?.uid || "",
            ownerUid: existing?.ownerUid || existing?.authorUid || currentUser?.uid || "",
            authorName: existing?.authorName || adminProfile?.name || currentUser?.displayName || "Admin",
            ownerName: existing?.ownerName || adminProfile?.name || currentUser?.displayName || "Admin",
            authorPhoto: existing?.authorPhoto || adminProfile?.photo || DEFAULT_PROFILE_IMAGE,
            ownerPhoto: existing?.ownerPhoto || adminProfile?.photo || DEFAULT_PROFILE_IMAGE,
            designation: getAutoAdminDesignation(currentUser?.uid),
            date: existing?.date || new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
            // Keep the original publication time while editing. Every new News item
            // receives a fixed 72-hour expiry timestamp.
            timestamp: Number(existing?.timestamp || existing?.createdAt || Date.now()),
            createdAt: Number(existing?.createdAt || existing?.timestamp || Date.now()),
            expiresAt: Number(existing?.expiresAt || (Number(existing?.timestamp || existing?.createdAt || Date.now()) + 72 * 60 * 60 * 1000)),
            updatedAt: Date.now(), updatedBy: currentUser?.uid || ""
        };
        if(newsEditId){
            await update(ref(db, "news/" + newsEditId), payload);
            statusText.innerText = "News updated successfully.";
            alert("News Updated Successfully!");
        } else {
            await set(push(ref(db, "news")), payload);
            statusText.innerText = "Published successfully.";
            alert("News Published Successfully!");
        }
        progressBar.style.width = "100%";
        clearForm();

    } catch (error) {
        console.error("Publish Error:", error);
        alert("Upload failed: " + error.message);
    } finally {
        publishBtn.disabled = false;
        clearBtn.disabled = false;
        setTimeout(() => { uploadStatus.style.display = "none"; }, 1200);
    }
});

function clearForm() {
    newsEditId = null;
    if(typeof window.setNewsEditMode === "function") window.setNewsEditMode(false);
    document.getElementById("newsTitle").value = "";
    document.getElementById("newsText").value = "";
    document.getElementById("externalLink").value = "";
    document.getElementById("newsCategory").value = "News";
    imageFile.value = "";
    pdfFile.value = "";
    imageUrlInput.value = "";
    imagePreview.src = "";
    imagePreviewBox.style.display = "none";
    const editor = document.getElementById("newsEditor");
    if(editor) editor.innerHTML = "";
    const wc = document.getElementById("writerCount");
    if(wc) wc.textContent = "0 words";
}

clearBtn.addEventListener("click", clearForm);

/* =====================================================
   BLOG STUDIO — FIREBASE /blogs
===================================================== */
const blogCountEl = document.getElementById("blogCount");
const blogListEl = document.getElementById("blogList");
const publishBlogBtn = document.getElementById("publishBlogBtn");
const clearBlogBtn = document.getElementById("clearBlogBtn");
const blogEditor = document.getElementById("blogEditor");
const blogWriterCount = document.getElementById("blogWriterCount");
const blogStatus = document.getElementById("blogStatus");
let blogListenerStarted = false;
let blogEditId = null;

function blogAuthorInfo(){
    const user = auth.currentUser;
    const isMaster = user?.uid === COURSE_ONLY_ADMIN_UID;
    const profile = adminProfile || {};
    return {
        uid: user?.uid || "",
        name: profile.name || user?.displayName || (isMaster ? "Anubhav Gangwar" : "Admin"),
        designation: getAutoAdminDesignation(user?.uid),
        photo: profile.photo || DEFAULT_PROFILE_IMAGE,
        email: user?.email || ""
    };
}

function syncBlogWriter(){
    if(!blogEditor) return;
    const words=(blogEditor.innerText.trim().match(/\S+/g)||[]).length;
    if(blogWriterCount) blogWriterCount.textContent=words+" word"+(words===1?"":"s");
}

function initBlogWriter(){
    if(!blogEditor || blogEditor.dataset.ready) return;
    blogEditor.dataset.ready="1";
    document.querySelectorAll("#blogWriterToolbar [data-blog-cmd]").forEach(btn=>btn.addEventListener("click",()=>{
        blogEditor.focus(); document.execCommand(btn.dataset.blogCmd,false,null); syncBlogWriter();
    }));
    document.querySelectorAll("#blogWriterToolbar [data-blog-block]").forEach(btn=>btn.addEventListener("click",()=>{
        blogEditor.focus(); document.execCommand("formatBlock",false,btn.dataset.blogBlock); syncBlogWriter();
    }));
    document.getElementById("blogWriterLink")?.addEventListener("click",()=>{
        blogEditor.focus(); const url=prompt("Enter link URL"); if(url) document.execCommand("createLink",false,url); syncBlogWriter();
    });
    document.getElementById("blogWriterClear")?.addEventListener("click",()=>{
        blogEditor.focus(); document.execCommand("removeFormat",false,null); syncBlogWriter();
    });
    blogEditor.addEventListener("input",syncBlogWriter);
}
window.initBlogWriter = initBlogWriter; // allow external admin startup scripts to call the module initializer


function clearBlogForm(){
    blogEditId=null;
    if(typeof window.setBlogEditMode === "function") window.setBlogEditMode(false);
    ["blogTitle","blogImageUrl","blogExternalLink","blogHtmlCode"].forEach(id=>{const e=document.getElementById(id);if(e)e.value=""});
    const cat=document.getElementById("blogCategory"); if(cat)cat.value="Education";
    const file=document.getElementById("blogImageFile"); if(file)file.value="";
    if(blogEditor) blogEditor.innerHTML="";
    const preview=document.getElementById("blogCoverPreview"); if(preview)preview.style.display="none";
    syncBlogWriter();
    if(blogStatus)blogStatus.textContent="";
}

clearBlogBtn?.addEventListener("click",clearBlogForm);
document.getElementById("blogImageFile")?.addEventListener("change",()=>{
    const file=document.getElementById("blogImageFile").files?.[0];
    const box=document.getElementById("blogCoverPreview"),img=document.getElementById("blogCoverPreviewImg");
    if(file && box && img){img.src=URL.createObjectURL(file);box.style.display="block";}
});
document.getElementById("blogImageUrl")?.addEventListener("input",e=>{
    const url=e.target.value.trim(),box=document.getElementById("blogCoverPreview"),img=document.getElementById("blogCoverPreviewImg");
    if(url && box && img){img.src=url;box.style.display="block";} else if(box) box.style.display="none";
});

publishBlogBtn?.addEventListener("click",async()=>{
    const title=document.getElementById("blogTitle")?.value.trim();
    const visualHtml=blogEditor?.innerHTML.trim()||"";
    const rawHtml=document.getElementById("blogHtmlCode")?.value.trim()||"";
    const html=rawHtml||visualHtml;
    const temp=document.createElement("div"); temp.innerHTML=html;
    const text=temp.innerText.trim()||blogEditor?.innerText.trim()||"";
    const category=document.getElementById("blogCategory")?.value||"Education";
    const externalLink=document.getElementById("blogExternalLink")?.value.trim()||"";
    if(!title || !text){alert("Please enter Blog Title and Content.");return;}
    const user=auth.currentUser;
    if(!user){alert("Please login first.");return;}
    publishBlogBtn.disabled=true;
    if(blogStatus)blogStatus.textContent="Preparing blog...";
    try{
        let imageUrl=document.getElementById("blogImageUrl")?.value.trim()||"";
        const file=document.getElementById("blogImageFile")?.files?.[0];
        if(file){
            if(blogStatus)blogStatus.textContent="Uploading thumbnail...";
            const compressed=await compressImage(file);
            const res=await uploadToCloudinary(compressed);
            imageUrl=res.secure_url;
        }
        const author=blogAuthorInfo();
        const existing = blogEditId ? window.__adminBlogCache?.find(x=>x.id===blogEditId) : null;
        const payload={
            title, html, text, desc:text, image:imageUrl || existing?.image || existing?.thumb || "", thumb:imageUrl || existing?.thumb || existing?.image || "",
            category, cat:category, link:externalLink,
            authorUid:existing?.authorUid || author.uid, ownerUid:existing?.ownerUid || existing?.authorUid || author.uid,
            uid:existing?.uid || author.uid, userId:existing?.userId || author.uid, userUid:existing?.userUid || author.uid,
            uploaderUid:existing?.uploaderUid || author.uid, createdBy:existing?.createdBy || author.uid, createdByUid:existing?.createdByUid || author.uid,
            adminUid:existing?.adminUid || author.uid, uploadedByUid:existing?.uploadedByUid || author.uid,
            authorName:existing?.authorName || author.name, ownerName:existing?.ownerName || author.name,
            authorPhoto:existing?.authorPhoto || author.photo, ownerPhoto:existing?.ownerPhoto || author.photo,
            designation:existing?.designation || author.designation, ownerDesignation:existing?.ownerDesignation || author.designation,
            email:existing?.email || author.email, authorEmail:existing?.authorEmail || author.email, ownerEmail:existing?.ownerEmail || author.email,
             uploaderEmail:existing?.uploaderEmail || author.email, createdByEmail:existing?.createdByEmail || author.email, adminEmail:existing?.adminEmail || author.email,
             userEmail:existing?.userEmail || author.email, date:existing?.date || new Date().toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}),
            timestamp:Date.now(), updatedBy:author.uid
        };
        if(blogEditId){ await update(ref(db,"blogs/"+blogEditId),payload); if(blogStatus)blogStatus.textContent="Blog updated successfully."; alert("Blog Updated Successfully!"); }
        else { await set(push(ref(db,"blogs")),payload);  if(blogStatus)blogStatus.textContent="Blog published successfully."; alert("Blog Published Successfully!"); }
        clearBlogForm();
    }catch(err){
        console.error("Blog publish error",err);
        if(blogStatus)blogStatus.textContent="Publish failed: "+err.message;
        alert("Blog publish failed: "+err.message);
    }finally{
        publishBlogBtn.disabled=false;
    }
});

function blogBelongsToCurrentAdminForEdit(item,user){
    if(!item || !user) return false;
    const uid=String(user.uid||"").trim();
    const email=String(user.email||"").trim().toLowerCase();
    const ids=[item.authorUid,item.ownerUid,item.uploaderUid,item.createdBy,item.createdByUid,item.uid,item.userId,item.userUid,item.adminUid,item.uploadedBy,item.uploadedByUid].map(v=>String(v||"").trim()).filter(Boolean);
    const emails=[item.email,item.authorEmail,item.ownerEmail,item.uploaderEmail,item.createdByEmail,item.adminEmail,item.userEmail].map(v=>String(v||"").trim().toLowerCase()).filter(Boolean);
    return (!!uid && ids.includes(uid)) || (!!email && emails.includes(email));
}

function editBlog(id){
    const item=(window.__adminBlogCache||[]).find(x=>x.id===id); if(!item)return;
    if(!isMasterAdmin() && !blogBelongsToCurrentAdminForEdit(item,auth.currentUser)){alert("You can edit only your own blog.");return;}
    blogEditId=id;
    document.getElementById("blogTitle").value=item.title||"";
    document.getElementById("blogCategory").value=item.category||item.cat||"Education";
    document.getElementById("blogExternalLink").value=item.link||"";
    document.getElementById("blogImageUrl").value=item.image||item.thumb||"";
    document.getElementById("blogHtmlCode").value=item.html||"";
    if(blogEditor)blogEditor.innerHTML=item.html||item.text||"";
    document.getElementById("blogImageFile").value="";
    if(typeof window.setBlogEditMode === "function") window.setBlogEditMode(true);
    const form=document.querySelector("#blogAdminSection .admin-upload-form"); if(form){form.classList.remove("is-collapsed");form.scrollIntoView({behavior:"smooth",block:"start"});}
}

function deleteBlog(id){
    if(!confirm("Delete this blog?"))return;
    remove(ref(db,"blogs/"+id)).then(()=>alert("Blog Deleted Successfully")).catch(err=>alert("Delete failed: "+err.message));
}

function loadBlogs(){
    if(blogListenerStarted) return;
    blogListenerStarted=true;
    const blogsRef=ref(db,"blogs");

    onValue(blogsRef,snapshot=>{
        if(!blogListEl)return;
        blogListEl.innerHTML="";
        const allItems=[];
        if(snapshot.exists()) snapshot.forEach(child=>{
            const value=child.val();
            if(value && typeof value==="object") allItems.push({id:child.key,...value});
        });
        window.__allBlogsCache=allItems;
        window.__adminBlogCache=allItems;
        allItems.sort((a,b)=>Number(b.timestamp||b.createdAt||b.updatedAt||0)-Number(a.timestamp||a.createdAt||a.updatedAt||0));
        if(blogCountEl) blogCountEl.textContent=String(allItems.length);
        if(!allItems.length){ blogListEl.innerHTML='<div class="public-empty">No blogs published yet.</div>'; return; }

        const currentUid=auth.currentUser?.uid||"";
        allItems.forEach(item=>{
            const card=document.createElement("article"); card.className="blog-admin-card";
            const thumb=document.createElement("div"); thumb.className="blog-admin-thumb";
            const image=item.thumb||item.image||item.thumbnail||"";
            thumb.innerHTML=image?`<img src="${escapeHTML(image)}" loading="lazy" alt="${escapeHTML(item.title||"Blog")}" onerror="this.style.display='none'">`:'<i class="fa-solid fa-pen-nib" style="color:#94a3b8"></i>';
            const content=document.createElement("div"); content.className="blog-admin-content";
            const title=document.createElement("h3"); title.textContent=item.title||"Untitled Blog";
            const owner=item.authorName||item.ownerName||item.uploaderName||item.createdByName||item.displayName||item.name||item.authorEmail||item.ownerEmail||item.email||"Admin";
            const when=item.date||fmt(item.timestamp||item.createdAt||item.updatedAt);
            const meta=document.createElement("div"); meta.className="blog-admin-meta";
            meta.innerHTML=`${escapeHTML(item.category||item.cat||"Education")} • <b>Uploaded by: ${escapeHTML(owner)}</b> • ${escapeHTML(when)}`;
            const excerpt=document.createElement("p"); excerpt.className="blog-admin-excerpt"; excerpt.textContent=item.text||item.desc||"";
            const actions=document.createElement("div"); actions.className="blog-actions";
            const read=document.createElement("button"); read.type='button'; read.className="blog-open"; read.dataset.adminRead='1'; read.dataset.adminReadType='Blog'; read.dataset.adminReadId=String(item.id); read.innerHTML='<i class="fa-solid fa-book-open"></i> Read Blog'; actions.appendChild(read);
            const ownUid=item.authorUid||item.ownerUid||item.uploaderUid||item.createdBy||item.uid||item.userId||item.userUid||item.adminUid||item.uploadedByUid||"";
            const canManage=isMasterAdmin() || (currentUid && ownUid===currentUid);
            if(canManage){
                const edit=document.createElement("button"); edit.className="blog-delete"; edit.style.background="#dbeafe"; edit.style.color="#1d4ed8"; edit.innerHTML='<i class="fa-solid fa-pen"></i> Edit'; edit.onclick=()=>editBlog(item.id); actions.appendChild(edit);
                const del=document.createElement("button"); del.className="blog-delete"; del.innerHTML='<i class="fa-solid fa-trash"></i> Delete'; del.onclick=()=>deleteBlog(item.id); actions.appendChild(del);
            }
            content.append(title,meta,excerpt,actions); card.append(thumb,content); blogListEl.appendChild(card);
        });
    },err=>{
        console.error("Blogs load error",err);
        if(blogListEl) blogListEl.innerHTML='<div class="public-empty" style="color:#dc2626">Unable to load all blogs. Check Firebase Rules for /blogs read permission.</div>';
    });
}


/* =====================================================
   NEWS AUTO EXPIRY — 72 HOURS
   Removes expired News records from Firebase when the admin app is active
   and immediately on the next app load. A server-side scheduled function is
   required for deletion at an exact time while every browser is closed.
===================================================== */
const NEWS_AUTO_REMOVE_AFTER_MS = 72 * 60 * 60 * 1000;
let newsExpiryCleanupRunning = false;
async function cleanupExpiredNews(snapshot){
    if(newsExpiryCleanupRunning || !snapshot?.exists()) return;
    newsExpiryCleanupRunning = true;
    try{
        const now = Date.now();
        const jobs = [];
        snapshot.forEach(child => {
            const item = child.val() || {};
            // Legacy items without expiresAt use their original publish timestamp.
            const publishedAt = Number(item.timestamp || item.createdAt || item.updatedAt || 0);
            const expiresAt = Number(item.expiresAt || (publishedAt ? publishedAt + NEWS_AUTO_REMOVE_AFTER_MS : 0));
            if(expiresAt && expiresAt <= now){
                jobs.push(remove(ref(db, "news/" + child.key)).catch(err => {
                    console.warn("Expired News cleanup failed:", child.key, err?.message || err);
                }));
            }
        });
        if(jobs.length) await Promise.all(jobs);
    }catch(err){
        console.warn("News 72-hour expiry check skipped:", err?.message || err);
    }finally{
        newsExpiryCleanupRunning = false;
    }
}
let newsExpiryInterval = null;
function startNewsExpiryMonitor(){
    if(newsExpiryInterval) return;
    const run = async () => {
        try{ const snap = await get(ref(db, "news")); await cleanupExpiredNews(snap); }
        catch(err){ console.warn("News expiry monitor:", err?.message || err); }
    };
    run();
    newsExpiryInterval = setInterval(run, 60 * 1000);
}

/* =====================================================
   LOAD NEWS
===================================================== */
let newsListenerStarted = false;
function loadNews() {
    startNewsExpiryMonitor();
    if(newsListenerStarted) return;
    newsListenerStarted = true;
    const newsRef = ref(db, "news");

    onValue(newsRef, (snapshot) => {
        // Clean expired records as soon as the News feed is read.
        cleanupExpiredNews(snapshot);
        newsList.innerHTML = "";
        if (!snapshot.exists()) {
            newsList.innerHTML = "<p>No News Published Yet.</p>";
            newsCount.innerText = "0";
            return;
        }

        const allItems = [];
        snapshot.forEach(child => {
            const value = child.val();
            if (value && typeof value === "object") allItems.push({id: child.key, ...value});
        });
        window.__adminNewsCache = allItems;
        allItems.sort((a,b) => Number(b.timestamp||b.createdAt||b.updatedAt||0) - Number(a.timestamp||a.createdAt||a.updatedAt||0));
        newsCount.innerText = String(allItems.length);

        const currentUid = auth.currentUser?.uid || "";
        allItems.forEach(item => {
            const card = document.createElement("article");
            card.className = "news-card";
            card.dataset.ownerUid = item.authorUid || item.ownerUid || item.uploaderUid || item.createdBy || item.uid || item.userId || "";

            const thumb = document.createElement("div");
            thumb.className = "news-thumb";
            const image = item.thumb || item.image || item.thumbnail || "";
            thumb.innerHTML = image
                ? `<img src="${escapeHTML(image)}" loading="lazy" alt="${escapeHTML(item.title||"News")}" onerror="this.style.display='none'">`
                : '<i class="fa-solid fa-newspaper no-image"></i>';

            const content = document.createElement("div");
            content.className = "news-content";
            const heading = document.createElement("h3");
            heading.innerText = item.title || "Untitled News";

            const owner = item.authorName || item.ownerName || item.uploaderName || item.createdByName || item.displayName || item.name || item.authorEmail || item.ownerEmail || item.email || "Admin";
            const when = item.date || fmt(item.timestamp||item.createdAt||item.updatedAt);
            const meta = document.createElement("div");
            meta.className = "meta";
            meta.innerHTML = `<span>${escapeHTML(item.cat||item.category||"News")}</span> • <b>Uploaded by: ${escapeHTML(owner)}</b> • ${escapeHTML(when)}`;

            const description = document.createElement("p");
            description.innerText = item.text || item.desc || "";
            const links = document.createElement("div");
            links.className = "links";

            const readBtn = document.createElement("a");
            readBtn.className = "secondary";
            readBtn.href = '#';
            readBtn.removeAttribute('target');
            readBtn.dataset.adminRead = '1';
            readBtn.dataset.adminReadType = 'News';
            readBtn.dataset.adminReadId = String(item.id);
            readBtn.innerHTML = '<i class="fa-solid fa-book-open"></i> Read';
            links.appendChild(readBtn);

            if (item.pdf) {
                const a = document.createElement("a");
                a.href=item.pdf; a.target="_blank"; a.rel="noopener"; a.className="pdf-link";
                a.innerHTML='<i class="fa-solid fa-file-pdf"></i> File';
                links.appendChild(a);
            }

            const canManage = isMasterAdmin() || currentUid === (item.authorUid||item.ownerUid||item.uploaderUid||item.createdBy||item.uid||item.userId||"");
            if(canManage){
                const editBtn=document.createElement("button"); editBtn.className="secondary edit-news-btn"; editBtn.innerHTML='<i class="fa-solid fa-pen"></i> Edit'; editBtn.onclick=()=>editNews(item.id); links.appendChild(editBtn);
                const deleteBtn=document.createElement("button"); deleteBtn.className="delete-btn"; deleteBtn.innerHTML='<i class="fa-solid fa-trash"></i> Delete'; deleteBtn.onclick=()=>deleteNews(item.id); links.appendChild(deleteBtn);
            }
            /* Keep title first, then the action buttons directly beneath it. */
            content.append(heading,links,meta,description);
            card.append(thumb,content);
            newsList.appendChild(card);
        });
    }, error => {
        console.error("News Load Error:", error);
        newsList.innerHTML = `<p style="color:#dc2626">Unable to load all news. Check Firebase Rules for /news read permission.</p>`;
    });
}

function editNews(id){
    const item=(window.__adminNewsCache||[]).find(x=>x.id===id);
    if(!item) return;
    const owner=item.authorUid||item.ownerUid||item.uploaderUid||item.createdBy||"";
    if(!isMasterAdmin() && owner !== auth.currentUser?.uid){ alert("You can edit only your own news."); return; }
    newsEditId=id;
    document.getElementById("newsTitle").value=item.title||"";
    document.getElementById("newsText").value=item.text||item.desc||"";
    document.getElementById("newsCategory").value=item.cat||item.category||"News";
    document.getElementById("externalLink").value=item.link||"";
    document.getElementById("imageUrlInput").value=item.thumb||item.image||"";
    document.getElementById("pdfFile").value=""; document.getElementById("imageFile").value="";
    const ed=document.getElementById("newsEditor"); if(ed) ed.innerHTML=item.html||item.text||"";
    if(typeof window.setNewsEditMode === "function") window.setNewsEditMode(true);
    const form=document.querySelector("#newsAdminSection .admin-upload-form"); if(form){form.classList.remove("is-collapsed"); form.scrollIntoView({behavior:"smooth",block:"start"});}
    // Open the full editor directly after the existing record has populated the form.
    setTimeout(()=>{ if(typeof window.__openEditEditor==='function') window.__openEditEditor('news'); },80);
}

async function deleteNews(id) {
    if (!confirm("Delete this news?")) return;

    try {
        await remove(ref(db, "news/" + id));
        alert("News Deleted Successfully");
    } catch (error) {
        console.error(error);
        alert("Delete failed: " + error.message);
    }
}

/* =====================================================
   BOOKS TAB LOGIC (INTEGRATED)
===================================================== */
let bookItems = [], bookEditId = null;

function bookMsg(text, error=false){
    const s = document.getElementById("bookStatus");
    s.textContent = text;
    s.style.display = "block";
    s.style.background = error ? "#fee2e2" : "#eff6ff";
    s.style.color = error ? "#b91c1c" : "#1d4ed8";
}

document.getElementById("refreshBooks")?.addEventListener("click", () => loadBooksTab());

function getCurrentAdminUid(){
    return auth.currentUser?.uid || "";
}

function isMasterBookAdmin(){
    return getCurrentAdminUid() === COURSE_ONLY_ADMIN_UID;
}

function isBookOwner(book){
    const uid = getCurrentAdminUid();
    if(!uid) return false;
    // Master admin can manage ALL books. Other admins can manage only their own.
    if(isMasterBookAdmin()) return true;
    // Support both current and older book records.
    return book.ownerUid === uid || book.authorUid === uid;
}

let booksListenerUnsubscribe = null;

function loadBooksTab() {
    const booksRef = ref(db, "books");
    const user = auth.currentUser;

    if (!user) {
        bookItems = [];
        renderBookRows();
        return;
    }

    // Remove any previous listener so the list is never replaced by another
    // filtered listener. This listener always reads the complete /books node.
    if (typeof booksListenerUnsubscribe === "function") {
        booksListenerUnsubscribe();
        booksListenerUnsubscribe = null;
    }

    bookMsg("Loading ALL books from Firebase...");

    booksListenerUnsubscribe = onValue(booksRef, snapshot => {
        const allBooks = [];

        if (snapshot.exists()) {
            snapshot.forEach(child => {
                const value = child.val();
                if (value && typeof value === "object") {
                    allBooks.push({ id: child.key, ...value });
                }
            });
        }

        // Show every direct record under /books. No owner filtering.
        allBooks.sort((a, b) => {
            const tb = Number(b.timestamp || b.createdAt || 0);
            const ta = Number(a.timestamp || a.createdAt || 0);
            return tb - ta;
        });

        bookItems = allBooks;
        window.__allBooksCache = allBooks;
        renderBookRows();
        bookMsg(`ALL BOOKS: ${bookItems.length} record(s) found in Firebase /books.`);
    }, error => {
        console.error("Books read error:", error);
        bookItems = [];
        renderBookRows();
        bookMsg("Firebase read failed: " + error.message, true);
    });
}

function renderBookRows(){
    const rowsEl = document.getElementById("bookRows");
    if (!rowsEl) return;

    const visibleBooks = Array.isArray(bookItems) ? bookItems : [];
    if (!visibleBooks.length) {
        rowsEl.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px">No books uploaded yet.</td></tr>`;
        return;
    }

    rowsEl.innerHTML = visibleBooks.map((b, index) => {
        const title = b.title || b.name || `Book ${index + 1}`;
        const image = b.image || b.ownerPhoto || DEFAULT_PROFILE_IMAGE;
        const pdf = b.pdf || b.link || "#";
        const owner = b.ownerName || b.authorName || b.uploaderName || b.createdByName || b.displayName || b.name || b.ownerEmail || b.authorEmail || b.email || "Legacy / Unknown";
        const category = b.category || b.branch || "Book PDF";
        const when = b.date || fmt(b.timestamp||b.createdAt||b.updatedAt);
        const canManage = isBookOwner(b);

        return `<tr>
            <td><img src="${escapeHTML(image)}" alt="Book" loading="lazy" onerror="this.src='${DEFAULT_PROFILE_IMAGE}'"></td>
            <td><b>${escapeHTML(title)}</b></td>
            <td>${escapeHTML(category)}</td>
            <td>${escapeHTML(owner)}</td>
            <td>${escapeHTML(when)}</td>
            <td>${pdf && pdf !== "#" ? `<button type="button" class="blog-open" data-admin-read="1" data-admin-read-type="Book" data-admin-read-id="${escapeHTML(b.id)}"><i class="fa-solid fa-book-open"></i> Read</button>` : `<span style="color:#94a3b8">No PDF link</span>`}</td>
            <td class="book-actions-cell">
                <div class="book-actions-wrap">
                <button class="secondary" data-book-edit="${escapeHTML(b.id)}" ${canManage ? "" : "disabled title=\"No permission\""} style="padding:5px 10px;border-radius:6px;border:0;background:#e2e8f0;cursor:${canManage ? "pointer" : "not-allowed"};opacity:${canManage ? "1" : ".55"};">Edit</button>
                <button class="danger" data-book-del="${escapeHTML(b.id)}" ${canManage ? "" : "disabled title=\"No permission\""} style="padding:5px 10px;border-radius:6px;border:0;background:#fee2e2;color:#b91c1c;cursor:${canManage ? "pointer" : "not-allowed"};opacity:${canManage ? "1" : ".55"};">Delete</button>
                </div>
            </td>
        </tr>`;
    }).join("");

    document.querySelectorAll("[data-book-edit]").forEach(btn => {
        btn.onclick = () => editBookEntry(btn.dataset.bookEdit);
    });
    document.querySelectorAll("[data-book-del]").forEach(btn => {
        btn.onclick = () => deleteBookEntry(btn.dataset.bookDel);
    });
}

document.getElementById("bookImageFile").onchange = () => {
    const files = document.getElementById("bookImageFile").files;
    if(files.length > 0){
        document.getElementById("bookPreviewImg").src = URL.createObjectURL(files[0]);
        document.getElementById("bookPreview").style.display = "flex";
        document.getElementById("bookPreviewText").textContent = files.length > 1 ? `${files.length} images selected` : files[0].name;
    }
};

document.getElementById("bookAdminImageUrl")?.addEventListener("input", e=>{
    const url=e.target.value.trim();
    if(url){ document.getElementById("bookPreviewImg").src=url; document.getElementById("bookPreview").style.display="flex"; document.getElementById("bookPreviewText").textContent="Thumbnail image link"; }
});

document.getElementById("bookAdminForm").onsubmit = async e => {
    e.preventDefault();
    const title = document.getElementById("bookAdminTitle").value.trim();
    const category = document.getElementById("bookAdminCategory").value.trim() || "Book PDF";
    const pdfLink = document.getElementById("bookAdminPdf").value.trim();
    const pdfFiles = document.getElementById("bookAdminPdfFile")?.files || [];
    const imageUrlInput = document.getElementById("bookAdminImageUrl")?.value.trim() || "";
    const files = document.getElementById("bookImageFile").files;

    const user = auth.currentUser;
    if(!user) return bookMsg("Please login again.", true);

    if(bookEditId){
        const existing = bookItems.find(x => x.id === bookEditId);
        if(!existing || !isBookOwner(existing)){
            return bookMsg("You can update only books you are allowed to manage.", true);
        }
    }

    if(!title) return bookMsg("Book title is required.", true);
    if(!pdfLink && pdfFiles.length === 0) return bookMsg("Please provide a PDF link or upload a PDF.", true);
    if(bookEditId === null && files.length === 0 && !imageUrlInput) return bookMsg("Please upload a thumbnail or provide a thumbnail image link.", true);

    document.getElementById("bookSaveBtn").disabled = true;
    try {
        if(bookEditId){
            let image = bookItems.find(x => x.id === bookEditId)?.image || imageUrlInput;
            if(files.length > 0){
                bookMsg("Preparing thumbnail...");
                let compressed = await compressImage(files[0]);
                let res = await uploadToCloudinary(compressed);
                image = res.secure_url;
            } else if(imageUrlInput){ image = imageUrlInput; }
            let pdf = pdfLink || bookItems.find(x => x.id === bookEditId)?.pdf || "";
            if(pdfFiles.length > 0){
                bookMsg("Uploading PDF...");
                const res = await uploadToCloudinary(pdfFiles[0], p=>bookMsg(`Uploading PDF ${p}%...`));
                pdf = res.secure_url;
            }
            const ownerUid = user.uid;
            const ownerProfile = adminProfile || {};
            const data = {
                title, category, pdf, link:pdf, image,
                ownerUid,
                authorUid: ownerUid,
                ownerName: ownerProfile.name || user?.displayName || "Admin",
                ownerPhoto: ownerProfile.photo || DEFAULT_PROFILE_IMAGE,
                ownerDesignation: ownerProfile.designation || "ADMIN",
                timestamp: Date.now()
            };
            await update(ref(db, "books/" + bookEditId), data);
            bookMsg("Book updated successfully.");
        } else {
            let finalPdf = pdfLink;
            if(pdfFiles.length > 0){
                bookMsg("Uploading PDF...");
                const res = await uploadToCloudinary(pdfFiles[0], p=>bookMsg(`Uploading PDF ${p}%...`));
                finalPdf = res.secure_url;
            }
            const total = files.length || 1;
            for(let i = 0; i < total; i++){
                let imageUrl = imageUrlInput;
                if(files[i]){
                    bookMsg(`Uploading thumbnail ${i+1} of ${files.length}...`);
                    let compressedFile = await compressImage(files[i]);
                    let res = await uploadToCloudinary(compressedFile);
                    imageUrl = res.secure_url;
                }
                let bookTitle = files.length > 1 ? `${title} (${i+1})` : title;
                const user = auth.currentUser;
                const ownerProfile = adminProfile || {};
                const data = {
                    title: bookTitle, category, pdf:finalPdf, link:finalPdf, image: imageUrl,
                    ownerUid: user.uid,
                    authorUid: user.uid,
                    ownerName: ownerProfile.name || user?.displayName || "Admin",
                    ownerPhoto: ownerProfile.photo || DEFAULT_PROFILE_IMAGE,
                    ownerDesignation: ownerProfile.designation || "ADMIN",
                    timestamp: Date.now() + i
                };
                await set(push(ref(db, "books")), data);
            }
            bookMsg("Book(s) added successfully.");
        }

   resetBookForm();
        loadBooksTab();
    } catch(err) {
        bookMsg(err.message, true);
    } finally {
        document.getElementById("bookSaveBtn").disabled = false;
    }
};

function editBookEntry(id){
    const b = bookItems.find(x => x.id === id);
    if(!b || !isBookOwner(b)){
        bookMsg("You can edit only your own uploaded books.", true);
        return;
    }
    bookEditId = id;
    document.getElementById("bookAdminTitle").value = b.title || "";
    document.getElementById("bookAdminCategory").value = b.category || "Book PDF";
    document.getElementById("bookAdminPdf").value = b.pdf || b.link || "";
    document.getElementById("bookAdminPdfFile").value = "";
    document.getElementById("bookAdminImageUrl").value = b.image || "";
    document.getElementById("bookImageFile").required = false;
    document.getElementById("formTitle").textContent = "Edit Book";
    document.getElementById("bookSaveBtn").textContent = "Update Book";
    document.getElementById("bookCancel").style.display = "inline-block";
    document.getElementById("bookPreview").style.display = "flex";
    document.getElementById("bookPreviewImg").src = b.image || "";
    document.getElementById("bookPreviewText").textContent = "Current thumbnail";
}

async function deleteBookEntry(id){
    const b = bookItems.find(x => x.id === id);
    if(!b || !isBookOwner(b)){
        bookMsg("You can delete only your own uploaded books.", true);
        return;
    }
    if(!confirm("Delete this book?")) return;
    try {
        await remove(ref(db, "books/" + id));
        bookMsg("Book deleted.");
        loadBooksTab();
    } catch(e) {
        bookMsg(e.message, true);
    }
}

function resetBookForm(){
    bookEditId = null;
    document.getElementById("bookAdminForm").reset();
    document.getElementById("bookAdminCategory").value = "Book PDF";
    document.getElementById("bookAdminPdfFile").value = "";
    document.getElementById("bookAdminImageUrl").value = "";
    document.getElementById("formTitle").textContent = "Add Book";
    document.getElementById("bookSaveBtn").textContent = "Add Book(s)";
    document.getElementById("bookCancel").style.display = "none";
    document.getElementById("bookPreview").style.display = "none";
    document.getElementById("bookImageFile").required = false;
}

document.getElementById("bookCancel").onclick = resetBookForm;


/* =====================================================
   LOAD DATABASE RECORDS
===================================================== */
function loadDatabase() {
    const rootRef = ref(db);

    onValue(rootRef, (snapshot) => {
        dataList.innerHTML = "";
        const data = snapshot.val();

        if (!data) {
            dataList.innerText = "No Data Found";
            return;
        }

        Object.keys(data).forEach((section) => {
            const sectionData = data[section];
            if (!sectionData || typeof sectionData !== "object") return;

            Object.keys(sectionData).slice(-30).forEach((id) => {
                const item = sectionData[id];
                const div = document.createElement("div");

                const title = item.title || item.name || "Record";
                const text = item.text || item.desc || item.link || "";

                div.innerHTML = `
                    <b>Section: ${escapeHTML(section)}</b><br><br>
                    <strong>${escapeHTML(title)}</strong><br>
                    <small>${escapeHTML(text)}</small><br><br>
                    <button style="background:#dc2626;color:#fff;border:0;padding:7px 12px;border-radius:7px;cursor:pointer;" data-section="${escapeHTML(section)}" data-id="${escapeHTML(id)}">
                        Delete
                    </button>
                `;

                const btn = div.querySelector("button");
                btn.addEventListener("click", () => {
                    deleteDatabaseItem(section, id);
                });

                dataList.appendChild(div);
            });
        });
    });
}

async function deleteDatabaseItem(section, id) {
    if (!confirm("Delete this database record?")) return;

    try {
        await remove(ref(db, section + "/" + id));
        alert("Deleted Successfully");
    } catch (error) {
        alert(error.message);
    }
}

function escapeHTML(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* =====================================================
   COURSE ADMIN LOGIC
===================================================== */
const COURSE_FILES = {
  "civil-year-2-course":"civil-year-2-course.html",
  "mechanical-year-2-course":"mechanical-year-2-course.html",
  "cs-year-2-course":"cs-year-2-course.html",
  "it-year-2-course":"it-year-2-course.html",
  "electrical-year-2-course":"electrical-year-2-course.html",
  "electronics-year-2-course":"electronics-year-2-course.html",
  "agriculture-year-2-course":"agriculture-year-2-course.html",
  "chemical-year-2-course":"chemical-year-2-course.html"
};

let rows = [];
let stopListening = null;
let starting = false;
let verifiedPurchaseRows = [];
let purchaseCatalog = {};
let purchaseProfiles = {};
let purchaseBlocks = {};

function fmt(v){
  if(!v)return "-";
  const n=Number(v);
  if(!Number.isFinite(n))return "-";
  return new Date(n).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"});
}
function setNotice(text,type="warn"){
  const el=document.getElementById("notice");if(!el)return;
  el.className="notice"+(type==="ok"?" ok":type==="err"?" err":"");
  el.innerHTML=text;
}

function cashfreePaid(record){
  if(!record||typeof record!=="object")return false;
  const status=String(record.paymentStatus||record.cashfreeStatus||record.status||record.orderStatus||"").toLowerCase();
  const provider=String(record.paymentProvider||record.provider||record.gateway||"").toLowerCase();
  const explicitlyCashfree=provider.includes("cashfree")||!!(record.cfPaymentId||record.cashfreePaymentId||record.cfOrderId||record.cashfreeOrderId||record.cf_order_id||record.orderId||record.order_id||record.paymentSessionId);
  const paidFlag=record.paid===true||record.paymentVerified===true||record.verified===true||record.approved===true||record.cashfreeVerified===true;
  const paidStatus=["paid","success","successful","completed","verified","approved"].includes(status);
  // courseAccess is the App's post-Cashfree-verification access store. Ignore old manual UTR-only entries.
  if(record.utr&&!explicitlyCashfree&&!record.cashfreeVerified)return false;
  return (explicitlyCashfree&&(paidFlag||paidStatus)) || (record.cashfreeVerified===true&&paidFlag) || (!record.utr&&paidFlag&&paidStatus);
}
function purchaseBlocked(record,block){
  const status=String(record?.status||record?.accessStatus||"").toLowerCase();
  return record?.blocked===true||record?.permanentlyBlocked===true||status==="blocked"||status==="revoked"||!!block;
}
function courseTitleFor(id,record){
  const c=purchaseCatalog[id]||{};
  return record?.courseName||record?.courseTitle||record?.title||c.title||c.name||c.courseName||String(id||"Course").replace(/[-_]/g," ");
}
async function loadPurchaseLookups(){
  const [catalogSnap,usersSnap,blocksSnap]=await Promise.all([
    get(ref(studentDb,"courseCatalog")).catch(()=>null),
    get(ref(studentDb,"users")).catch(()=>null),
    get(ref(studentDb,"courseAccessBlocks")).catch(()=>null)
  ]);
  purchaseCatalog=catalogSnap?.exists()?(catalogSnap.val()||{}):{};
  purchaseProfiles=usersSnap?.exists()?(usersSnap.val()||{}):{};
  purchaseBlocks=blocksSnap?.exists()?(blocksSnap.val()||{}):{};
}
function flattenVerifiedAccess(snapshot){
  const out=[];
  if(!snapshot?.exists())return out;
  const rootValue=snapshot.val()||{};
  Object.entries(rootValue).forEach(([uid,courses])=>{
    if(!courses||typeof courses!=="object")return;
    Object.entries(courses).forEach(([courseId,record])=>{
      if(!record||typeof record!=="object")return;
      const block=purchaseBlocks?.[uid]?.[courseId]||null;
      if(!cashfreePaid(record))return;
      const profile=purchaseProfiles[uid]||{};
      out.push({
        uid,courseId,record,block,
        name:record.studentName||record.name||profile.name||profile.fullName||profile.displayName||"Student",
        email:record.email||profile.email||"-",
        mobile:record.mobile||record.mobileNumber||profile.mobile||profile.mobileNumber||profile.phone||"-",
        branch:record.branch||profile.branch||profile.engineeringBranch||"-",
        college:record.college||profile.college||profile.collegeName||"-"
      });
    });
  });
  return out.sort((a,b)=>Number(b.record.paidAt||b.paymentVerifiedAt||b.verifiedAt||b.approvedAt||b.grantedAt||b.createdAt||0)-Number(a.record.paidAt||a.paymentVerifiedAt||a.verifiedAt||a.approvedAt||a.grantedAt||a.createdAt||0));
}
function renderCourseAdmin(){
  if(!isCourseAllowed()){denyCourseAccess();return;}
  const successful=verifiedPurchaseRows;
  const active=successful.filter(x=>!purchaseBlocked(x.record,x.block)&&!x.record.paused&&String(x.record.accessStatus||"").toLowerCase()!=="paused"&&String(x.record.status||"").toLowerCase()!=="paused");
  document.getElementById("totalCount").textContent=String(successful.length);
  document.getElementById("verifiedCount").textContent=String(active.length);
  const host=document.getElementById("list");
  if(!successful.length){
    host.innerHTML='<div class="empty"><i class="fa-solid fa-circle-check" style="font-size:28px"></i><p>No successful Cashfree course purchases found.</p></div>';return;
  }
  host.innerHTML=successful.map(x=>{
    const r=x.record, title=courseTitleFor(x.courseId,r), blocked=purchaseBlocked(r,x.block);
    const paused=!blocked&&(r.paused===true||String(r.accessStatus||r.status||"").toLowerCase()==="paused");
    const amount=Number(r.amount??r.paidAmount??r.finalAmount??r.payableAmount??r.orderAmount??0);
    const paymentId=r.cfPaymentId||r.cashfreePaymentId||r.paymentId||r.cfOrderId||r.cashfreeOrderId||r.orderId||r.order_id||"-";
    const orderId=r.cfOrderId||r.cashfreeOrderId||r.orderId||r.order_id||"-";
    const payDate=r.paidAt||r.paymentVerifiedAt||r.verifiedAt||r.approvedAt||r.grantedAt||r.createdAt;
    const expiry=r.expiresAt||r.expiryAt||r.validUntil||0;
    const coupon=r.couponCode||r.coupon||r.usedCouponCode||"-";
    const state=blocked?"PERMANENTLY BLOCKED":paused?"PAUSED":"VERIFIED / ACTIVE";
    const accessActions=blocked
      ? '<span style="color:#b91c1c;font-weight:800">Student permanently blocked</span>'
      : `<button class="btn" style="background:${paused?"#dcfce7":"#fef3c7"};color:${paused?"#166534":"#92400e"}" data-purchase-action="${paused?"resume":"pause"}" data-uid="${escapeHTML(x.uid)}" data-course="${escapeHTML(x.courseId)}"><i class="fa-solid ${paused?"fa-play":"fa-pause"}"></i> ${paused?"Resume Access":"Stop / Pause"}</button>
         <button class="btn reject" data-purchase-action="block" data-uid="${escapeHTML(x.uid)}" data-course="${escapeHTML(x.courseId)}"><i class="fa-solid fa-ban"></i> Delete & Permanently Block</button>`;
    return `<article class="request">
      <div class="head"><div class="user"><div class="avatar">${escapeHTML((String(x.name).trim()[0]||"S").toUpperCase())}</div><div>
        <div class="course">${escapeHTML(title)}</div><div class="muted">${escapeHTML(x.name)} • ${escapeHTML(x.branch)} • ${escapeHTML(x.email)}</div>
      </div></div><div class="amount">₹${escapeHTML(amount||"-")}</div></div>
      <div class="grid">
        <div class="item"><b>STUDENT NAME</b><span>${escapeHTML(x.name)}</span></div>
        <div class="item"><b>EMAIL</b><span>${escapeHTML(x.email)}</span></div>
        <div class="item"><b>MOBILE</b><span>${escapeHTML(x.mobile)}</span></div>
        <div class="item"><b>BRANCH</b><span>${escapeHTML(x.branch)}</span></div>
        <div class="item"><b>COLLEGE</b><span>${escapeHTML(x.college)}</span></div>
        <div class="item"><b>COURSE</b><span>${escapeHTML(title)}</span></div>
        <div class="item"><b>PAID AMOUNT</b><span>₹${escapeHTML(amount||"-")} INR</span></div>
        <div class="item"><b>CASHFREE PAYMENT ID</b><span class="utr">${escapeHTML(paymentId)}</span></div>
        <div class="item"><b>CASHFREE ORDER ID</b><span class="utr">${escapeHTML(orderId)}</span></div>
        <div class="item"><b>PAYMENT VERIFIED</b><span>${escapeHTML(fmt(payDate))}</span></div>
        <div class="item"><b>COURSE VALID UNTIL</b><span>${escapeHTML(expiry?fmt(expiry):"Not recorded")}</span></div>
        <div class="item"><b>COUPON USED</b><span>${escapeHTML(coupon)}</span></div>
        <div class="item"><b>ACCESS STATUS</b><span>${escapeHTML(state)}</span></div>
      </div>
      <div class="actions">${accessActions}</div>
    </article>`;
  }).join("");
}
async function connectCourseAdmin(){
  if(!isCourseAllowed()){denyCourseAccess();return;}
  if(starting)return;
  starting=true;
  if(stopListening){stopListening();stopListening=null;}
  setNotice('<i class="fa-solid fa-spinner fa-spin"></i> Connecting to verified Cashfree purchase records…');
  try{
    if(!courseAuth.currentUser&&!auth.currentUser)throw new Error("Founder is not signed in.");
    await loadPurchaseLookups();
    stopListening=onValue(ref(studentDb,"courseAccess"),async snap=>{
      try{
        await loadPurchaseLookups();
        verifiedPurchaseRows=flattenVerifiedAccess(snap);
        rows=verifiedPurchaseRows;
        renderCourseAdmin();
        const total=verifiedPurchaseRows.length;
        setNotice(`Student purchase database connected • ${total} successful Cashfree purchase record(s) found. Pending and rejected requests are not displayed.`,"ok");
      }catch(err){console.error(err);setNotice("Could not load purchase/profile details: "+escapeHTML(err.message),"err");}
    },err=>{console.error(err);setNotice("Firebase database error: "+escapeHTML(err.message),"err");});
  }catch(e){
    console.error("Course purchase connection error:",e);
    setNotice("Course Firebase error: "+escapeHTML(e.message),"err");
  }finally{starting=false;}
}
async function manageCashfreePurchase(action,uid,courseId,button){
  if(!isCourseAllowed()){alert("Only the Founder can manage purchased course access.");denyCourseAccess();return;}
  if(!uid||!courseId)return;
  const accessRef=ref(studentDb,`courseAccess/${uid}/${courseId}`);
  const blockRef=ref(studentDb,`courseAccessBlocks/${uid}/${courseId}`);
  const snap=await get(accessRef);
  if(!snap.exists()){alert("Course access record not found.");return;}
  const record=snap.val()||{};
  const title=courseTitleFor(courseId,record);
  if(action==="pause"&&!confirm(`Stop / pause "${title}" for ${record.studentName||record.name||"this student"}? The successful payment record will remain saved.`))return;
  if(action==="resume"&&!confirm(`Resume access to "${title}"?`))return;
  if(action==="block"&&!confirm(`PERMANENT BLOCK: Delete access to "${title}" for this student? A permanent block marker will be saved so access cannot be restored by this Admin Panel.`))return;
  const old=button.innerHTML;button.disabled=true;button.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Saving…';
  try{
    const now=Date.now(),adminEmail=auth.currentUser?.email||courseAuth.currentUser?.email||"Founder";
    if(action==="pause"){
      await update(accessRef,{verified:false,approved:false,paid:false,cashfreeVerified:true,paymentStatus:"PAID",paused:true,status:"paused",accessStatus:"paused",pausedAt:now,pausedBy:adminEmail});
    }else if(action==="resume"){
      const blockedSnap=await get(blockRef);
      if(blockedSnap.exists())throw new Error("This student/course is permanently blocked and cannot be resumed.");
      const expiry=Number(record.expiresAt||record.expiryAt||record.validUntil||0);
      if(expiry&&expiry<=now)throw new Error("This course access has expired. It cannot be resumed.");
      await update(accessRef,{verified:true,approved:true,paid:true,paused:false,status:"verified",paymentStatus:"PAID",accessStatus:"active",resumedAt:now,resumedBy:adminEmail});
    }else if(action==="block"){
      const blockRecord={blocked:true,permanent:true,uid,courseId,courseName:title,studentName:record.studentName||record.name||"",email:record.email||"",blockedAt:now,blockedBy:adminEmail,reason:"Founder permanent course access block"};
      // Keep the paid record for audit, but revoke all access and write a separate permanent deny marker.
      await Promise.all([
        set(blockRef,blockRecord),
        update(accessRef,{verified:false,approved:false,paid:false,paused:false,blocked:true,permanentlyBlocked:true,status:"blocked",accessStatus:"blocked",blockedAt:now,blockedBy:adminEmail})
      ]);
    }else throw new Error("Unknown purchase action.");
    const [freshAccess,freshBlock]=await Promise.all([get(accessRef),get(blockRef)]);
    if(action==="block"&&(!freshBlock.exists()||freshAccess.val()?.status!=="blocked"))throw new Error("Permanent block could not be confirmed in Firebase.");
    if(action==="pause"&&freshAccess.val()?.accessStatus!=="paused")throw new Error("Pause could not be confirmed in Firebase.");
    if(action==="resume"&&freshAccess.val()?.accessStatus!=="active")throw new Error("Resume could not be confirmed in Firebase.");
    alert(action==="pause"?"Student course access paused.":action==="resume"?"Student course access resumed.":"Student course access permanently blocked. Payment audit details remain saved.");
    await loadPurchaseLookups();
    const fresh=await get(ref(studentDb,"courseAccess"));
    verifiedPurchaseRows=flattenVerifiedAccess(fresh);rows=verifiedPurchaseRows;renderCourseAdmin();
  }catch(err){
    console.error("Cashfree purchase access update failed",err);
    const raw=String(err?.message||err||"Unknown Firebase error");
    const denied=/permission_denied|permission denied|PERMISSION_DENIED/i.test(String(err?.code||"")+" "+raw);
    alert("Could not update course access: "+raw+(denied?"\n\nFirebase project diploma-app-9a378 must allow the Founder to read/write /courseAccess and /courseAccessBlocks.":""));
    button.disabled=false;button.innerHTML=old;
  }
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-purchase-action]");
  if(b){manageCashfreePurchase(b.dataset.purchaseAction,b.dataset.uid,b.dataset.course,b);return;}
});
document.getElementById("refreshBtn")?.addEventListener("click",()=>{if(isCourseAllowed())connectCourseAdmin();});
   /* =====================================================
   SLIDING SWITCHER (NEWS / BOOKS / COURSE)
===================================================== */
const adminSwitcher = document.getElementById("adminSwitcher");
const newsSwitch = document.getElementById("newsSwitch");
const blogSwitch = document.getElementById("blogSwitch");
const booksSwitch = document.getElementById("booksSwitch");
const testSwitch = document.getElementById("testSwitch");
const courseSwitch = document.getElementById("courseSwitch");
const newsAdminSection = document.getElementById("newsAdminSection");
const blogAdminSection = document.getElementById("blogAdminSection");
const booksAdminSection = document.getElementById("booksAdminSection");
const testAdminSection = document.getElementById("testAdminSection");
const courseAdminSection = document.getElementById("courseAdminSection");

const rankSwitch = document.getElementById("rankSwitch");
const rankAdminSection = document.getElementById("rankAdminSection");
const homeAdminSection = document.getElementById("homeAdminSection");
const adminCertificatesSection = document.getElementById("adminCertificatesSection");

const RANKING_EXCLUDED_UIDS = new Set([
  "KirLkZUGXoZf0cXHkuCZ4Mfnxam2",
  "nBO86abWd4hJQBU468ZfEknYxyK2"
]);

function applyRankingVisibility(){
  const uid=auth.currentUser?.uid||"";
  const hidden=RANKING_EXCLUDED_UIDS.has(uid);
  document.querySelectorAll('[data-home-nav="ranking"], #rankSwitch').forEach(el=>el.style.display=hidden?'none':'');
  if(hidden){ document.getElementById('homeRankCard')?.setAttribute('hidden','hidden'); }
}


/* =====================================================
   ADMIN RANKING — CONTRIBUTION + FEEDBACK ANALYSIS
   Factors:
   • News uploads
   • Blog uploads
   • Book uploads
   • Notes uploads (if /notes exists; otherwise notes can be
     represented as Book records with a Notes/Note category)
   • Activity days (days on which the admin contributed)
   • Profile feedback rating
   Final score = 70% contribution + 30% feedback.
===================================================== */
async function safeRankingSnap(path){
  try { return await get(ref(db,path)); } catch(e) { return null; }
}

function rankingOwnerMatches(v, uid, email){
  const ids=[
    v?.authorUid,v?.ownerUid,v?.uploaderUid,v?.createdBy,v?.createdByUid,
    v?.uid,v?.userId,v?.userUid,v?.adminUid,v?.uploadedByUid,v?.uploadedBy
  ].map(x=>String(x||"").trim()).filter(Boolean);
  if(ids.length) return ids.includes(uid);
  const emails=[
    v?.email,v?.authorEmail,v?.ownerEmail,v?.uploaderEmail,
    v?.createdByEmail,v?.adminEmail,v?.userEmail
  ].map(x=>String(x||"").trim().toLowerCase()).filter(Boolean);
  return !!email && emails.includes(String(email).trim().toLowerCase());
}

function rankingTimestamp(v){
  return Number(v?.timestamp||v?.createdAt||v?.updatedAt||v?.dateTimestamp||0);
}

function rankingIsNote(v){
  const s=String(v?.type||v?.contentType||v?.category||v?.cat||v?.title||v?.name||"").toLowerCase();
  return /\bnotes?\b|\bstudy material\b|\bnote\b/.test(s);
}

async function buildAdminRankingRows(){
  const [profilesSnap, teamSnap, ratingsSnap, newsSnap, blogsSnap, booksSnap, notesSnap, activitiesSnap, adminsSnap, accessSnap] =
    await Promise.all([
      safeRankingSnap("adminProfiles"),
      safeRankingSnap("teamProfiles"),
      safeRankingSnap("profileRatings"),
      safeRankingSnap("news"),
      safeRankingSnap("blogs"),
      safeRankingSnap("books"),
      safeRankingSnap("notes"),
      safeRankingSnap("activities"),
      safeRankingSnap("admins"),
      safeRankingSnap("adminAccess")
    ]);

  const profiles=profilesSnap?.val()||{};
  const teams=teamSnap?.val()||{};
  const activeAdminFlags=adminsSnap?.val()||{};
  const accessRecords=accessSnap?.val()||{};
  const ratingsRoot=ratingsSnap?.val()||{};

  const ids=new Set([
    ...Object.keys(profiles||{}),
    ...Object.keys(teams||{})
  ]);
  // Ranking contains only current active admins (and Founder); removed or
  // deactivated UIDs are excluded even if an old team record is still cached.
  [...ids].forEach(id=>{
    const flag=activeAdminFlags[id];
    const listed=flag===true||(flag&&typeof flag==="object"&&flag.active!==false&&flag.enabled!==false&&flag.disabled!==true&&String(flag.status||"active").toLowerCase()!=="deactivated");
    const accessState=String((accessRecords[id]||{}).status||"active").toLowerCase();
    const profile=profiles[id]||{};
    const isActive=id===MASTER_ADMIN_UID||(listed&&accessState!=="deactivated"&&profile.accountStatus!=="deactivated"&&profile.adminDisabled!==true);
    if(!isActive)ids.delete(id);
  });

  const allRecords=[];
  const emailToUid={};
  ids.forEach(id=>{
    const p=profiles[id]||{};
    const t=teams[id]||{};
    const email=String(p.email||t.email||"").trim().toLowerCase();
    if(email) emailToUid[email]=id;
  });

  const counts={};
  ids.forEach(id=>{
    counts[id]={
      news:0, blogs:0, books:0, notes:0, activityDays:new Set(), activityItems:0
    };
  });

  const collectContent=(snap, type)=>{
    if(!snap?.exists()) return;
    snap.forEach(ch=>{
      const v=ch.val()||{};
      let owner=String(
        v.authorUid||v.ownerUid||v.uploaderUid||v.createdBy||v.createdByUid||
        v.uid||v.userId||v.userUid||v.adminUid||v.uploadedByUid||v.uploadedBy||""
      ).trim();
      if(!owner){
        const em=String(
          v.email||v.authorEmail||v.ownerEmail||v.uploaderEmail||
          v.createdByEmail||v.adminEmail||v.userEmail||""
        ).trim().toLowerCase();
        owner=emailToUid[em]||"";
      }
      if(!owner || !counts[owner]) return;

      if(type==="news") counts[owner].news++;
      if(type==="blogs") counts[owner].blogs++;
      if(type==="books"){
        counts[owner].books++;
        if(rankingIsNote(v)) counts[owner].notes++;
      }
      if(type==="notes") counts[owner].notes++;
      if(type==="activities"){
        counts[owner].activityItems++;
      }

      const ts=rankingTimestamp(v);
      if(ts) counts[owner].activityDays.add(activityDateKey(ts));
    });
  };

  collectContent(newsSnap,"news");
  collectContent(blogsSnap,"blogs");
  collectContent(booksSnap,"books");
  collectContent(notesSnap,"notes");

  // Explicit activity records, if the project has an /activities node.
  if(activitiesSnap?.exists()){
    activitiesSnap.forEach(ch=>{
      const v=ch.val()||{};
      let owner=String(
        v.authorUid||v.ownerUid||v.uploaderUid||v.createdBy||v.createdByUid||
        v.uid||v.userId||v.userUid||v.adminUid||v.uploadedByUid||v.uploadedBy||""
      ).trim();
      if(!owner){
        const em=String(
          v.email||v.authorEmail||v.ownerEmail||v.uploaderEmail||
          v.createdByEmail||v.adminEmail||v.userEmail||""
        ).trim().toLowerCase();
        owner=emailToUid[em]||"";
      }
      if(!owner || !counts[owner]) return;
      counts[owner].activityItems++;
      const ts=rankingTimestamp(v);
      if(ts) counts[owner].activityDays.add(activityDateKey(ts));
    });
  }

  const rows=[...ids]
    .filter(id=>!RANKING_EXCLUDED_UIDS.has(id))
    .map(id=>{
      const p=profiles[id]||{};
      const t=teams[id]||{};
      const c=counts[id]||{news:0,blogs:0,books:0,notes:0,activityDays:new Set(),activityItems:0};
      const rs=ratingsRoot[id]||{};
      const vals=Object.values(rs)
        .map(x=>Number(x?.rating))
        .filter(n=>n>=1&&n<=5);
      const ratingCount=vals.length;
      const avgRating=ratingCount ? vals.reduce((a,b)=>a+b,0)/ratingCount : 0;

      // Contribution points give every requested content/activity category a role.
      const contributionPoints =
        (c.notes*5) +
        (c.books*5) +
        (c.blogs*4) +
        (c.news*4) +
        (c.activityDays.size*2) +
        (c.activityItems*1);

      return {
        uid:id,
        name:p.name||t.name||p.fullName||t.fullName||"Team Member",
        designation:p.designation||t.designation||p.role||t.role||"ADMIN",
        photo:p.photo||t.photo||DEFAULT_PROFILE_IMAGE,
        news:c.news,
        blogs:c.blogs,
        books:c.books,
        notes:c.notes,
        activityDays:c.activityDays.size,
        activityItems:c.activityItems,
        contributionPoints,
        avgRating,
        ratingCount
      };
    });

  const maxContribution=Math.max(0,...rows.map(r=>r.contributionPoints));
  rows.forEach(r=>{
    r.contributionScore=maxContribution>0 ? (r.contributionPoints/maxContribution)*70 : 0;
    r.feedbackScore=r.avgRating>0 ? (r.avgRating/5)*30 : 0;
    r.rankScore=Math.min(100,r.contributionScore+r.feedbackScore);
  });

  rows.sort((a,b)=>
    b.rankScore-a.rankScore ||
    b.avgRating-a.avgRating ||
    b.contributionPoints-a.contributionPoints ||
    b.ratingCount-a.ratingCount ||
    a.name.localeCompare(b.name)
  );

  rows.forEach((r,i)=>r.rank=i+1);
  return rows;
}

function renderAdminRanking(){
  const list=document.getElementById("rankingList"); if(!list) return;
  const totalAdmins=document.getElementById("rankingTotalAdmins");
  const totalRatings=document.getElementById("rankingTotalRatings");
  const topScore=document.getElementById("rankingTopScore");
  const myRank=document.getElementById("myRank");
  const myRankText=document.getElementById("myRankText");
  const uid=auth.currentUser?.uid;

  list.innerHTML='<div class="ranking-empty"><i class="fa-solid fa-spinner fa-spin"></i> Analysing uploads, activities & feedback...</div>';

  buildAdminRankingRows().then(rows=>{
    totalAdmins.textContent=rows.length;
    totalRatings.textContent=rows.reduce((n,x)=>n+x.ratingCount,0);
    topScore.textContent=rows[0]?.rankScore ? rows[0].rankScore.toFixed(1) : "0.0";

    list.innerHTML=rows.length ? rows.map((r,i)=>{
      const rounded=Math.max(0,Math.min(5,Math.round(r.avgRating)));
      const stars="★".repeat(rounded)+"☆".repeat(5-rounded);
      const medal=i===0?' <span style="color:#f59e0b">🏆</span>':i===1?' <span style="color:#64748b">◆</span>':i===2?' <span style="color:#b45309">◆</span>':'';
      const you=r.uid===uid;
      return `<div class="ranking-row${you?' rank-you':''}">
        <div class="rank-number">#${r.rank}</div>
        <div class="rank-user">
          <img class="rank-avatar" src="${escapeHTML(r.photo)}" onerror="this.src='${DEFAULT_PROFILE_IMAGE}'" alt="">
          <div style="min-width:0">
            <div class="rank-name">${escapeHTML(r.name)}${medal}${you?' <span class="you-badge">YOU</span>':''}</div>
            <div class="rank-role">${escapeHTML(r.designation)}</div>
          </div>
        </div>
        <div class="rank-score">
          <div class="rank-stars" aria-label="${r.avgRating.toFixed(1)} out of 5">${stars}</div>
          <strong>${r.rankScore.toFixed(1)}/100</strong>
          <small>${r.avgRating?r.avgRating.toFixed(1):"—"}/5 • ${r.ratingCount} rating${r.ratingCount===1?'':'s'}</small>
        </div>
      </div>`;
    }).join('') : '<div class="ranking-empty">No Admin profiles found.</div>';

    const mine=rows.find(r=>r.uid===uid);
    if(mine){
      myRank.textContent="#"+mine.rank;
      myRankText.textContent=`Score ${mine.rankScore.toFixed(1)}/100 • ${mine.avgRating?mine.avgRating.toFixed(1):"0.0"}/5 feedback`;
    }else{
      myRank.textContent="—";
      myRankText.textContent="Your Admin profile is not published yet.";
    }
  }).catch(err=>{
    console.error("Ranking load error",err);
    list.innerHTML='<div class="ranking-empty"><i class="fa-solid fa-triangle-exclamation"></i> Unable to load ranking. Check Firebase Rules for adminProfiles/teamProfiles, content and profileRatings.</div>';
  });
}

function applyFounderOnlyCourseSections(){
    const user = auth.currentUser;
    const isFounder = !!user && (user.uid === COURSE_ONLY_ADMIN_UID || String(user.email||"").trim().toLowerCase() === "astar22072006@gmail.com");
    const setVisible = (el, yes) => { if(el) el.style.display = yes ? "" : "none"; };
    // The purchase approval controls are Founder-only. Hide each section independently
    // so other admin features and the rest of the Course page remain unchanged.
    const approvalTitle = document.getElementById("refreshBtn")?.closest(".top");
    setVisible(approvalTitle, isFounder);
    setVisible(document.getElementById("notice"), isFounder);
    setVisible(document.querySelector("#courseAdminSection .stats"), isFounder);
    setVisible(document.querySelector("#courseAdminSection .course-filter-tabs"), isFounder);
    setVisible(document.getElementById("list"), isFounder);
    // Coupon QR upload card is not shown to non-Founder admins; their student list remains.
    const couponDash = document.getElementById("adminPersonalCouponDashboard");
    if(couponDash){
      const qrHeading = [...couponDash.querySelectorAll("h3")].find(h => /Your Coupon QR/i.test(h.textContent||""));
      const qrCard = qrHeading?.parentElement;
      setVisible(qrCard, isFounder);
    }
    return isFounder;
}

// Expose section navigation so the Upload Hub cards can open their matching admin pages.
window.appGo = appGo;

function showAdminMode(mode) {
    if(isFounderOnlyUploadMode(mode) && !hasFounderUploadAccess()){
        showFounderPermissionWarning();
        return false;
    }
    applyRankingVisibility();
    adminSwitcher.classList.remove("books-active", "test-active", "course-active", "rank-active");
    adminSwitcher.classList.add("test-enabled");
    newsSwitch.classList.remove("active");
    blogSwitch.classList.remove("active");
    booksSwitch.classList.remove("active");
    testSwitch.classList.remove("active");
    courseSwitch.classList.remove("active");
    rankSwitch.classList.remove("active");
    newsAdminSection.classList.remove("active");
    blogAdminSection.classList.remove("active");
    booksAdminSection.classList.remove("active");
    testAdminSection.classList.remove("active");
    document.getElementById("importantQuestionsSection")?.classList.remove("active");
    document.getElementById("htmlNotesAdminSection")?.classList.remove("active");
    document.getElementById("branchMaterialSection")?.classList.remove("active");
    document.getElementById("promotionAdminSection")?.classList.remove("active");
    courseAdminSection.classList.remove("active");
    rankAdminSection.classList.remove("active");
    adminCertificatesSection?.classList.remove("active");
    profileModal?.classList.remove("active");
    homeAdminSection?.classList.remove("active");

    if (mode === "home") {
        homeAdminSection?.classList.add("active");
        loadHomeUploads();
        if(auth.currentUser) checkAndApplyAdminActivityPolicy(auth.currentUser,{render:true});
    } else if (mode === "news") {
        newsSwitch.classList.add("active");
        newsAdminSection.classList.add("active");
        loadNews();
    } else if (mode === "blog") {
        blogSwitch.classList.add("active");
        blogAdminSection.classList.add("active");
        initBlogWriter();
        loadBlogs();
    } else if (mode === "books") {
        adminSwitcher.classList.add("books-active");
        booksSwitch.classList.add("active");
        booksAdminSection.classList.add("active");
        loadBooksTab();
    } else if (mode === "important") {
        document.getElementById("importantQuestionsSection")?.classList.add("active");
        document.getElementById("importantQuestionsSection")?.setAttribute("aria-hidden","false");
        iqLoadSaved();
    } else if (mode === "promotion") {
        const section=document.getElementById("promotionAdminSection");
        section?.classList.add("active");
        section?.setAttribute("aria-hidden","false");
        promoLoadCourses();
        promoLoadSaved();
    } else if (mode === "notes") {
        document.getElementById("htmlNotesAdminSection")?.classList.add("active");
        document.getElementById("htmlNotesAdminSection")?.setAttribute("aria-hidden","false");
        hnuLoadSaved();
    } else if (mode === "branchmaterials") {
        const section=document.getElementById("branchMaterialSection");section?.classList.add("active");section?.setAttribute("aria-hidden","false");
        bmPopulateBranches();bmLoadSaved();
    } else if (mode === "test") {
        adminSwitcher.classList.add("test-active");
        testSwitch.classList.add("active");
        testAdminSection.classList.add("active");
        testAdminSection.setAttribute("aria-hidden","false");
        loadTestSeries();
    } else if (mode === "course") {
        if(!auth.currentUser) { applyCourseVisibility(); showAdminMode("news"); return; }
        applyFounderOnlyCourseSections();
        adminSwitcher.classList.add("course-active");
        courseSwitch.classList.add("active");
        courseAdminSection.classList.add("active");
        if (isCourseAllowed()) {
            // Coupon usage is visible to signed-in admins; course tools remain Founder-only.
            document.getElementById("adminPersonalCouponDashboard").style.display = "block";
            document.getElementById("courseBuilder").style.display = "";
            document.getElementById("courseDetailPage").style.display = "";
            window.initAdminCouponDashboard?.();
            if (courseAuth.currentUser) connectCourseAdmin();
        } else {
            document.getElementById("adminPersonalCouponDashboard").style.display = "block";
            document.getElementById("courseBuilder").style.display = "none";
            document.getElementById("courseDetailPage").style.display = "none";
            window.initAdminCouponDashboard?.();
        }
    } else if (mode === "profile") {
        profileModal?.classList.add("active");
        profileModal?.classList.add("profile-view-mode");
        profileModal?.classList.remove("profile-edit-mode");
        profileModal?.setAttribute("aria-hidden","false");
        loadAdminProfile();
        syncProfilePage?.();
    } else if (mode === "ranking") {
        adminSwitcher.classList.add("rank-active");
        rankSwitch.classList.add("active");
        rankAdminSection.classList.add("active");
        renderAdminRanking();
    } else if (mode === "certificates") {
        if(!auth.currentUser || auth.currentUser.uid !== MASTER_ADMIN_UID) { showAdminMode("home"); return; }
        adminCertificatesSection?.classList.add("active");
        adminCertificatesSection?.setAttribute("aria-hidden","false");
        loadAdminCertificates();
    }
    window.scrollTo({top:0, behavior:"auto"});
}

newsSwitch.addEventListener("click", () => showAdminMode("news"));
blogSwitch.addEventListener("click", () => showAdminMode("blog"));
booksSwitch.addEventListener("click", () => showAdminMode("books"));
testSwitch.addEventListener("click", () => showAdminMode("test"));
courseSwitch.addEventListener("click", () => {
    if(!auth.currentUser) return;
    showAdminMode("course");
});
rankSwitch.addEventListener("click", () => showAdminMode("ranking"));
document.getElementById("refreshRanking")?.addEventListener("click", renderAdminRanking);

/* =====================================================
   APP HOME — CURRENT ADMIN UPLOAD SLIDER
===================================================== */

let homeUploadsLoaded = false;
let homeUploadsLoading = false;
let homeUploadsCache = [];

async function loadHomeUploads(force=false){
  const box=document.getElementById("homeUploads");
  const countEl=document.getElementById("homeUploadCount");
  const welcome=document.getElementById("homeWelcome");
  const rankValue=document.getElementById("homeRankValue");
  const user=auth.currentUser;
  if(!box||!user)return;

  const profile=adminProfile||{};
  const name=profile.name||user.displayName||(user.uid===COURSE_ONLY_ADMIN_UID?"Anubhav Gangwar":"Admin");
  if(welcome)welcome.textContent="Welcome, "+name;
  const navName=document.getElementById("appNavProfileName");
  const navAvatar=document.getElementById("appNavAvatar");
  if(navName)navName.textContent=name;
  if(navAvatar)navAvatar.src=profile.photo||DEFAULT_PROFILE_IMAGE;

  if(homeUploadsLoaded && !force){
    renderHomeUploads(homeUploadsCache, countEl, box, user.uid);
    return;
  }
  if(homeUploadsLoading)return;
  homeUploadsLoading=true;
  if(!homeUploadsLoaded) box.innerHTML='<div class="home-loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading your uploads...</div>';

  try{
    // News and Blogs are public-readable. Books use the owner query for normal admins
    // because the Firebase Rules intentionally restrict /books reads.
    const bookPromise = user.uid===COURSE_ONLY_ADMIN_UID
      ? get(ref(db,"books"))
      : get(query(ref(db,"books"), orderByChild("ownerUid"), equalTo(user.uid)));
    const [newsSnap,blogSnap,booksSnap]=await Promise.all([
      get(ref(db,"news")),
      get(ref(db,"blogs")),
      bookPromise
    ]);
    const uploads=[];
    const add=(snap,type,icon)=>{
      if(!snap || !snap.exists())return;
      snap.forEach(ch=>{
        const v=ch.val()||{};
        const owner=v.authorUid||v.ownerUid||v.uploaderUid||v.createdBy||"";
        // Home shows all already-uploaded content. We separately calculate
        // the current admin's own uploads for the reminder message below.
        uploads.push({
          ...v,id:ch.key,type,icon,title:v.title||v.name||"Untitled",
          image:v.image||v.thumb||v.ownerPhoto||DEFAULT_PROFILE_IMAGE,
          link:v.link||v.pdf||"",timestamp:Number(v.timestamp||v.createdAt||0),
          category:v.category||v.cat||v.branch||type,
          ownerUid:owner,
          ownerName:v.authorName||v.ownerName||v.uploaderName||"Admin"
        });
      });
    };
    add(newsSnap,"News","fa-newspaper");
    add(blogSnap,"Blog","fa-pen-nib");
    add(booksSnap,"Book","fa-book");
    uploads.sort((a,b)=>b.timestamp-a.timestamp);
    homeUploadsCache=uploads;
    homeUploadsLoaded=true;
    renderHomeUploads(uploads,countEl,box,user.uid);

    // Rank uses the same contribution + feedback analysis shown on the Rank page.
    buildAdminRankingRows().then(rows=>{
      const mine=rows.find(x=>x.uid===user.uid);
      if(rankValue)rankValue.textContent=mine?.rank ? "#"+mine.rank : "#—";
    }).catch(()=>{if(rankValue)rankValue.textContent="#—";});
  }catch(err){
    console.error("Home uploads error",err);
    box.innerHTML='<div class="home-empty"><i class="fa-solid fa-triangle-exclamation"></i> Unable to load your uploads. Check Firebase Rules.</div>';
    if(countEl)countEl.textContent="Upload loading failed";
  }finally{
    homeUploadsLoading=false;
  }
}

function adminReaderPage(type,id){
  const key=String(type||'').toLowerCase();
  const page=key==='news'?'news-reader.html':key==='blog'?'blog-reader.html':'book-reader.html';
  return page+'?id='+encodeURIComponent(String(id||''));
}

function renderHomeUploads(uploads,countEl,box,currentUid){
  const myUploads=uploads.filter(x=>x.ownerUid===currentUid);
  if(countEl)countEl.textContent=myUploads.length+" upload"+(myUploads.length===1?"":"s");
  const allBox=document.getElementById('allHomeUploads');
  const allCount=document.getElementById('allUploadCount');
  if(allCount)allCount.textContent=uploads.length+" upload"+(uploads.length===1?"":"s");
  const reminder=myUploads.length===0 ? `
    <div class="home-upload-reminder">
      <div class="home-upload-reminder-icon"><i class="fa-solid fa-cloud-arrow-up"></i></div>
      <div class="home-upload-reminder-content">
        <strong>⚠️ Aapne abhi tak kuch upload nahi kiya hai</strong>
        <p>News, Blog ya Book upload karo. Regular contribution rakho, warna aapki admin activity/rank par effect pad sakta hai.</p>
        <div class="home-upload-reminder-actions">
          <button type="button" onclick="showAdminMode('news')"><i class="fa-solid fa-newspaper"></i> Upload News</button>
          <button type="button" onclick="showAdminMode('blog')"><i class="fa-solid fa-pen-nib"></i> Upload Blog</button>
          <button type="button" onclick="showAdminMode('books')"><i class="fa-solid fa-book"></i> Upload Book</button>
        </div>
      </div>
    </div>` : '';
  // Keep the existing edit/delete handlers connected to the same records shown on Home.
  window.__adminNewsCache=uploads.filter(x=>x.type==='News');
  window.__adminBlogCache=uploads.filter(x=>x.type==='Blog');
  window.__allBlogsCache=window.__adminBlogCache;
  if(typeof bookItems!=='undefined') bookItems=uploads.filter(x=>x.type==='Book');
  const cardHTML=x=>{
    const isOwner=!!currentUid && x.ownerUid===currentUid;
    const canManage=isOwner || (typeof isMasterAdmin==='function' && isMasterAdmin());
    const id=String(x.id||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'");
    const editFn=x.type==='News'?'editNews':x.type==='Blog'?'editBlog':'editBookEntry';
    const deleteFn=x.type==='News'?'deleteNews':x.type==='Blog'?'deleteBlog':'deleteBookEntry';
    const thumb=x.image && x.image!==DEFAULT_PROFILE_IMAGE ? `<img src="${escapeHTML(x.image)}" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">` : '';
    return `<article class="upload-card folder-upload-card upload-material-row reveal">
      <div class="upload-material-thumb">${thumb}<span class="upload-material-fallback" style="${thumb?'display:none':''}"><i class="fa-solid fa-folder-open"></i></span></div>
      <div class="upload-material-info"><span class="upload-type"><i class="fa-solid ${escapeHTML(x.icon||'fa-file')}"></i> ${escapeHTML(x.type||'Upload')}</span>
        <h3 title="${escapeHTML(x.title||'Untitled')}">${escapeHTML(x.title||'Untitled')}</h3>
        <p>${escapeHTML(x.category||'General')}${x.ownerName?` • ${escapeHTML(x.ownerName)}`:''}</p>
        <div class="upload-material-actions"><a class="folder-open-link" href="${escapeHTML(adminReaderPage(x.type,x.id))}" target="_blank" rel="noopener"><i class="fa-solid fa-book-open"></i> Read</a>${x.link?`<a class="folder-open-link" href="${escapeHTML(x.link)}" target="_blank" rel="noopener"><i class="fa-solid fa-folder-open"></i> Open</a>`:''}${canManage?`<button type="button" class="material-edit-btn" onclick="${editFn}('${id}')"><i class="fa-solid fa-pen-to-square"></i> Edit</button><button type="button" class="material-delete-btn" onclick="${deleteFn}('${id}')"><i class="fa-solid fa-trash"></i> Delete</button>`:''}</div>
      </div></article>`;
  };
  box.innerHTML=reminder+(myUploads.length?myUploads.map(cardHTML).join(''):'<div class="home-empty">Your uploads will appear here.</div>');
  if(allBox)allBox.innerHTML=uploads.length?uploads.map(cardHTML).join(''):'<div class="home-empty">No uploaded content found yet.</div>';
  initHomeReveal();
  document.querySelectorAll('.see-all-uploads').forEach(btn=>{
    if(btn.dataset.bound==='1')return;btn.dataset.bound='1';
    btn.addEventListener('click',()=>{
      const target=document.getElementById(btn.dataset.seeAll);if(!target)return;
      const expanded=target.classList.toggle('show-all-uploads');
      btn.setAttribute('aria-expanded',String(expanded));
      btn.innerHTML=expanded?'Show Less <i class="fa-solid fa-chevron-up"></i>':'See All <i class="fa-solid fa-arrow-right"></i>';
      if(expanded)target.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  });
}

function initHomeReveal(){document.querySelectorAll("#homeAdminSection .reveal").forEach(el=>{el.classList.add("visible")});}
function syncAppNav(mode){
  document.querySelectorAll(".app-nav-link, #mobileBottomNav [data-app-target]").forEach(b=>b.classList.toggle("active",b.dataset.appTarget===mode));
}
function appGo(mode){
  if(isFounderOnlyUploadMode(mode) && !hasFounderUploadAccess()){
    showFounderPermissionWarning();
    return false;
  }
  /* Warn before leaving an active Create/Edit form. If user confirms,
     cancel/close the editor first, then continue navigation. */
  const createModalOpen = !!document.getElementById('contentCreateModal')?.classList.contains('show');
  const activeEditor = document.querySelector('.admin-upload-form:not(.is-collapsed)');
  if((createModalOpen || activeEditor) && !window.__navWarningInProgress){
    const ok = window.confirm('Create/Edit form is open. Do you want to cancel it and change section?');
    if(!ok) return;
    window.__navWarningInProgress = true;
    try{
      if(typeof window.__closeCreateEditor === 'function' && createModalOpen){
        window.__closeCreateEditor();
      }else if(activeEditor){
        activeEditor.classList.add('is-collapsed');
        if(window.bookEditId !== undefined && activeEditor.id === 'bookAdminForm'){
          try{ resetBookForm(); }catch(_){ }
        }
      }
    }finally{
      window.__navWarningInProgress = false;
    }
  }
  if(mode==="home"){showAdminMode("home");syncAppNav("home");window.scrollTo({top:0,behavior:"auto"});return;}
  if(mode==="profile"){showAdminMode("profile");syncAppNav("profile");window.scrollTo({top:0,behavior:"auto"});return;}
  if(mode==="news"){showAdminMode("news");}
  else if(mode==="blog"){showAdminMode("blog");}
  else if(mode==="books"){showAdminMode("books");}
  else if(mode==="test"){showAdminMode("test");}
  else if(mode==="important"){showAdminMode("important");}
  else if(mode==="promotion"){if(!hasFounderUploadAccess()){showFounderPermissionWarning();return false;}showAdminMode("promotion");}
  else if(mode==="notes"){showAdminMode("notes");}
  else if(mode==="branchmaterials"){showAdminMode("branchmaterials");}
  else if(mode==="course"){
    if(!hasFounderUploadAccess()){showFounderPermissionWarning();return false;}
    showAdminMode("course");
  }
  else if(mode==="ranking"){showAdminMode("ranking");}
  else {showAdminMode("news");mode="news";}
  syncAppNav(mode);window.scrollTo({top:0,behavior:"auto"});
}
document.querySelectorAll("[data-app-target]").forEach(btn=>btn.addEventListener("click",()=>appGo(btn.dataset.appTarget)));
document.querySelectorAll("[data-home-nav]").forEach(btn=>btn.addEventListener("click",()=>appGo(btn.dataset.homeNav)));
document.querySelectorAll('#homeAdminSection [data-home-nav="test"]').forEach(card=>card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();appGo('test');}}));
document.getElementById("homeRankCard")?.addEventListener("click",()=>{showAdminMode("ranking");syncAppNav("ranking");window.scrollTo({top:0,behavior:"auto"});});
document.getElementById("appNavProfile")?.addEventListener("click",()=>appGo("profile"));

/* =====================================================
   PROFESSIONAL APP HOME UI
===================================================== */
(function(){
  function syncProProfile(){
    const u=auth.currentUser, p=adminProfile||{};
    if(!u)return;
    const name=p.name||u.displayName||((u.uid===COURSE_ONLY_ADMIN_UID)?"Anubhav Gangwar":"Admin");
    const role=(u.uid===COURSE_ONLY_ADMIN_UID)?"FOUNDER":(p.designation||"ADMIN");
    const photo=p.photo||DEFAULT_PROFILE_IMAGE;
    const n=document.getElementById('proHomeName'), r=document.getElementById('proHomeRole'), a=document.getElementById('proHomeAvatar');
    if(n)n.textContent=name; if(r)r.textContent=role; if(a)a.src=photo;
  }
  const search=document.getElementById('homeSearch');
  if(search){search.addEventListener('input',()=>{
    const q=search.value.trim().toLowerCase();
    document.querySelectorAll('#homeUploads .upload-card').forEach(card=>{card.style.display=!q||card.innerText.toLowerCase().includes(q)?'':'none'});
    document.querySelectorAll('#homeAdminSection .home-module').forEach(card=>{card.style.display=!q||card.innerText.toLowerCase().includes(q)?'':'none'});
  });}
  window.addEventListener('adminProfileUpdated',syncProProfile);
  setTimeout(syncProProfile,700);
})();

/* Startup loader is intentionally controlled by Firebase Auth state above.
   It must not disappear merely because the HTML document finished parsing. */

/* =====================================================
   ADMIN CERTIFICATE DIRECTORY / SERIAL / PREVIEW SYSTEM
===================================================== */
const DE_CERT_LOGO_URL="https://anubhavfinance.wordpress.com/wp-content/uploads/2026/09/img_20260919_0921106379349376620838767.jpg";
let adminDirectoryCache=null;
let adminDirectoryCacheAt=0;
let adminCertificateRecords=[];
let adminDirectoryFilter="inactive";

function certificateProfileCreatedAt(profile, uid=""){
  const v=profile||{};
  // Service starts from the immutable profile/account creation timestamp.
  // Never fall back to profileUpdatedAt because editing a profile must not reset service.
  const ts=Number(v.profileCreatedAt||v.createdAt||v.joinedAt||0);
  if(ts) return ts;
  if(uid===auth.currentUser?.uid && auth.currentUser?.metadata?.creationTime){
    const authCreated=Date.parse(auth.currentUser.metadata.creationTime);
    if(authCreated) return authCreated;
  }
  return 0;
}

async function loadAdminDirectory(force=false){
  if(!force && adminDirectoryCache && Date.now()-adminDirectoryCacheAt<30000) return adminDirectoryCache;
  const snap=await get(ref(db,"adminProfiles"));
  const profiles=snap.val()||{};
  const entries=Object.entries(profiles).filter(([uid,p])=>p&&typeof p==="object");
  entries.sort((a,b)=>{
    const ta=certificateProfileCreatedAt(a[1],a[0]), tb=certificateProfileCreatedAt(b[1],b[0]);
    return ta-tb || a[0].localeCompare(b[0]);
  });
  const records=entries.map(([uid,p],i)=>({
    uid,
    profile:p,
    serial:i+1,
    adminNo:"2207"+String(i+1).padStart(4,"0"),
    profileCreatedAt:certificateProfileCreatedAt(p,uid)
  }));
  adminDirectoryCache=records;
  adminDirectoryCacheAt=Date.now();
  return records;
}

async function getAdminIdentityInfo(uid,profileFallback={}){
  try{
    const records=await loadAdminDirectory();
    const found=records.find(x=>x.uid===uid);
    if(found)return found;
  }catch(e){ console.warn("Admin directory read skipped:",e?.message||e); }
  return {
    uid,
    profile:profileFallback||{},
    serial:1,
    adminNo:"22070001",
    profileCreatedAt:certificateProfileCreatedAt(profileFallback,uid)
  };
}

function formatAdminDate(ts){
  if(!ts)return "Not recorded";
  return new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"}).format(new Date(Number(ts)));
}

function serviceDaysFromProfile(profile,uid=""){
  const created=certificateProfileCreatedAt(profile,uid);
  if(!created)return 0;
  return Math.max(0,Math.floor((Date.now()-created)/86400000));
}

function addServiceYears(timestamp,years){
  const d=new Date(Number(timestamp));
  if(!Number.isFinite(d.getTime())) return 0;
  const originalDay=d.getDate();
  d.setFullYear(d.getFullYear()+years);
  // Keep anniversary behavior stable around Feb 29.
  if(d.getDate()!==originalDay) d.setDate(0);
  return d.getTime();
}

function certificateTierFromDays(days,createdAt=0){
  if(createdAt){
    const now=Date.now();
    if(now>=addServiceYears(createdAt,3)) return 3;
    if(now>=addServiceYears(createdAt,2)) return 2;
    if(now>=addServiceYears(createdAt,1)) return 1;
    return 0;
  }
  return days>=1095?3:days>=730?2:days>=365?1:0;
}

function normalizeCertificateOwner(v){
  return String(v?.authorUid||v?.ownerUid||v?.uploaderUid||v?.createdBy||v?.createdByUid||v?.uid||v?.userId||v?.userUid||v?.adminUid||v?.uploadedByUid||"").trim();
}

function normalizeCertificateOwnerEmail(v){
  return String(v?.email||v?.authorEmail||v?.ownerEmail||v?.uploaderEmail||v?.createdByEmail||v?.adminEmail||v?.userEmail||"").trim().toLowerCase();
}

function bindAdminDirectoryFilters(){
  document.querySelectorAll("[data-admin-dir-filter]").forEach(btn=>{
    if(btn.dataset.bound==="1")return;
    btn.dataset.bound="1";
    btn.addEventListener("click",()=>{
      adminDirectoryFilter=btn.dataset.adminDirFilter||"inactive";
      document.querySelectorAll("[data-admin-dir-filter]").forEach(b=>{
        const on=b===btn;b.classList.toggle("primary",on);b.classList.toggle("secondary",!on);
      });
      loadAdminCertificates(true);
    });
  });
}
async function loadAdminCertificates(){
  const list=document.getElementById("adminCertificatesList");
  if(!list||!isMasterAdmin())return;
  bindAdminDirectoryFilters();
  list.innerHTML='<div class="admin-cert-loading"><i class="fa-solid fa-spinner fa-spin"></i> Loading admin profiles and Admin Rank analysis...</div>';
  try{
    const [profilesSnap,newsSnap,blogsSnap,booksSnap,adminsSnap,accessSnap,couponsSnap,ownCouponsSnap]=await Promise.all([
      get(ref(db,"adminProfiles")),
      get(ref(db,"news")),
      get(ref(db,"blogs")),
      get(ref(db,"books")),
      get(ref(db,"admins")).catch(()=>({val:()=>({})})),
      get(ref(db,"adminAccess")).catch(()=>({val:()=>({})})),
      get(ref(db,"publicAdminCoupons")).catch(()=>({val:()=>({})})),
      get(ref(db,"adminCoupons")).catch(()=>({val:()=>({})}))
    ]);
    const adminFlags=adminsSnap.val()||{};
    const accessMap=accessSnap.val()||{};
    const couponByUid={};
    Object.entries(couponsSnap.val()||{}).forEach(([key,c])=>{
      if(!c||c.active!==true||c.disabled===true)return;
      const owner=String(c.adminUid||c.uid||"");
      const code=String(c.code||c.couponCode||key).trim().toUpperCase();
      if(owner&&code)couponByUid[owner]=code;
    });
    const ownCoupons=ownCouponsSnap.val()||{};
    Object.entries(ownCoupons).forEach(([uid,c])=>{
      const code=String(c?.couponCode||c?.code||"").trim().toUpperCase();
      if(code&&!couponByUid[uid])couponByUid[uid]=code;
    });
    const rankingRows=await buildAdminRankingRows();
    const rankingByUid=Object.fromEntries(rankingRows.map(x=>[x.uid,x]));
    const profiles=profilesSnap.val()||{};
    const entries=Object.entries(profiles).filter(([uid,p])=>uid!==MASTER_ADMIN_UID && p&&typeof p==="object");
    entries.sort((a,b)=>{
      const ta=certificateProfileCreatedAt(a[1],a[0]),tb=certificateProfileCreatedAt(b[1],b[0]);
      return ta-tb||a[0].localeCompare(b[0]);
    });

    const emailToUid={};
    entries.forEach(([uid,p])=>{
      if(p.email)emailToUid[String(p.email).trim().toLowerCase()]=uid;
    });

    const stats={};
    entries.forEach(([uid,p])=>{ stats[uid]={uploads:0}; });

    const collectContent=(snap)=>{
      if(!snap?.exists())return;
      snap.forEach(ch=>{
        const v=ch.val()||{};
        let owner=normalizeCertificateOwner(v);
        if(!owner){
          const em=normalizeCertificateOwnerEmail(v);
          owner=emailToUid[em]||"";
        }
        if(!owner||!stats[owner])return;
        stats[owner].uploads++;
      });
    };
    collectContent(newsSnap); collectContent(blogsSnap); collectContent(booksSnap);

    const records=entries.map(([uid,p],i)=>{
      const s=stats[uid]||{uploads:0};
      const ranking=rankingByUid[uid]||null;
      const profileCreatedAt=certificateProfileCreatedAt(p,uid);
      const serviceDays=serviceDaysFromProfile(p,uid);
      const tier=certificateTierFromDays(serviceDays,profileCreatedAt);
      return {
        uid,profile:p,serial:i+1,adminNo:"2207"+String(i+1).padStart(4,"0"),
        profileCreatedAt,serviceDays,tier,uploads:s.uploads,
        rank:ranking?.rank||null,rankScore:ranking?.rankScore||0,
        eligible:tier>0,
        active:(uid===MASTER_ADMIN_UID)||((adminFlags[uid]===true)||(adminFlags[uid]&&typeof adminFlags[uid]==="object"&&adminFlags[uid].active!==false&&adminFlags[uid].enabled!==false&&adminFlags[uid].disabled!==true&&String(adminFlags[uid].status||"active").toLowerCase()!=="deactivated"))&&String((accessMap[uid]||{}).status||"active").toLowerCase()!=="deactivated"&&p.accountStatus!=="deactivated"&&p.adminDisabled!==true&&p.active!==false,
        couponCode:(p.couponDisabled===true?"":(couponByUid[uid]||String(p.couponCode||"").trim().toUpperCase()))
      };
    });
    adminCertificateRecords=records;
    window.__adminCertificateRecords=records;

    const totalUploads=records.reduce((n,x)=>n+x.uploads,0);
    const yearAdmins=records.filter(x=>x.tier>0).length;
    const setText=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=String(v);};
    setText("adminCertTotalAdmins",records.length);
    setText("adminCertTotalUploads",totalUploads);
    setText("adminCertYearAdmins",yearAdmins);
    setText("adminCertUpdated",new Intl.DateTimeFormat("en-IN",{timeStyle:"short"}).format(new Date()));

    if(!records.length){
      list.innerHTML='<div class="admin-cert-empty"><i class="fa-solid fa-users-slash"></i><br>No admin profiles found.</div>';
      return;
    }

    const filteredRecords=records.filter(r=>adminDirectoryFilter==="all"||(adminDirectoryFilter==="active"?r.active:!r.active));
    if(!filteredRecords.length){
      list.innerHTML=`<div class="admin-cert-empty"><i class="fa-solid fa-users-slash"></i><br>No ${adminDirectoryFilter==="active"?"active":"inactive"} admins found.</div>`;
      bindAdminDirectoryFilters();
      return;
    }
    list.innerHTML=filteredRecords.map((r,index)=>{
      const p=r.profile||{};
      const name=p.name||"Admin";
      const role=getAutoAdminDesignation(r.uid);
      const photo=p.photo||DEFAULT_PROFILE_IMAGE;
      const serviceLabel=r.tier?`${r.tier} Year certificate ready`:`${r.serviceDays} days service`;
      const statusClass=r.tier?" ready":" locked";
      const created=formatAdminDate(r.profileCreatedAt);
      return `<article class="admin-cert-row" data-admin-cert-card="${escapeHTML(r.uid)}" role="button" tabindex="0" title="Open ${escapeHTML(name)} certificate card">
        <div class="admin-cert-row-avatar-wrap">
          <img class="admin-cert-avatar" src="${escapeHTML(photo)}" onerror="this.src='${DEFAULT_PROFILE_IMAGE}'" alt="">
        </div>
        <div class="admin-cert-row-main">
          <div class="admin-cert-row-name"><strong>${escapeHTML(name)}</strong>${r.tier?'<i class="fa-solid fa-certificate" title="Certificate ready"></i>':''}</div>
          <span class="admin-cert-row-role">${escapeHTML(role)}</span>
          <div class="admin-cert-row-meta"><span>${escapeHTML(serviceLabel)}</span><span>Created ${escapeHTML(created)}</span></div>
          <div style="margin-top:5px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span style="font-size:10px;font-weight:900;padding:4px 8px;border-radius:999px;background:${r.active?'#dcfce7':'#fee2e2'};color:${r.active?'#166534':'#991b1b'}">${r.active?'ACTIVE':'INACTIVE / DEACTIVATED'}</span>
            ${r.active&&r.couponCode?`<span style="font-size:10px;font-weight:900;padding:4px 8px;border-radius:999px;background:#dbeafe;color:#1d4ed8">COUPON: ${escapeHTML(r.couponCode)}</span>`:(r.active?'<span style="font-size:10px;color:#64748b">Coupon not assigned</span>':'')}
          </div>
        </div>
        <div class="admin-cert-row-stats">
          <div><small>Service</small><b>${r.serviceDays}</b><em>days</em></div>
          <div><small>Rank</small><b>${r.rank?("#"+r.rank):"—"}</b></div>
        </div>
        <div class="admin-cert-row-arrow"><i class="fa-solid fa-chevron-right"></i></div>
        <button type="button" class="admin-cert-delete-btn" data-delete-admin-uid="${escapeHTML(r.uid)}" title="Permanently remove admin profile and associated records" style="position:absolute;right:46px;bottom:14px;border:0;border-radius:8px;padding:7px 9px;background:#fee2e2;color:#b91c1b;font-size:11px;font-weight:800;cursor:pointer;z-index:2"><i class="fa-solid fa-trash"></i> Delete Admin</button>
      </article>`;
    }).join("");

    bindAdminDirectoryFilters();
    list.querySelectorAll("[data-admin-cert-card]").forEach(card=>{
      const open=()=>{const r=adminCertificateRecords.find(x=>x.uid===card.dataset.adminCertCard);if(r)openAdminCertificatePreview(r);};
      card.addEventListener("click",e=>{if(e.target.closest("[data-delete-admin-uid]"))return;open();});
      card.addEventListener("keydown",e=>{if(e.key==='Enter'||e.key===' '){if(e.target.closest("[data-delete-admin-uid]"))return;e.preventDefault();open();}});
    });
    list.querySelectorAll("[data-delete-admin-uid]").forEach(btn=>btn.addEventListener("click",async e=>{
      e.preventDefault();e.stopPropagation();
      if(!isMasterAdmin()){alert("Only the Founder can delete admin records.");return;}
      const uid=btn.dataset.deleteAdminUid;
      const record=adminCertificateRecords.find(x=>x.uid===uid);
      if(!record||uid===MASTER_ADMIN_UID)return;
      const profile=record.profile||{};
      const name=profile.name||profile.email||uid;
      const inactive=profile.accountStatus==="deactivated"||profile.adminDisabled===true||profile.active===false&&!!profile.deactivatedAt;
      if(!inactive&&!confirm(`${name} is not marked deactivated. Delete this admin's records anyway?`))return;
      if(!confirm(`FOUNDER ACTION — DEACTIVATE & DELETE RECORDS

${name} का Admin access बंद होगा और उसकी profile, activity, team/certificate records तथा coupons हटाए जाएंगे। News/Blogs/Books में उसके बनाए content को भी हटाया जाएगा।

Firebase Authentication login account Free Plan पर browser से delete नहीं हो सकता। Login account Firebase Console से अलग हटाना होगा। आगे बढ़ें?`))return;
      btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Processing';
      try{
        const now=Date.now();
        // IMPORTANT: Keep a deactivated UID-keyed adminAccess tombstone.
        // RTDB Rules check this status to block the former admin's writes.
        const accessRecord={uid,email:profile.email||'',status:'deactivated',enabled:false,disabled:true,deactivated:true,deactivatedAt:now,updatedAt:now,reason:'founder_deactivated_on_free_plan'};
        // Realtime Database keys must not be email addresses. Store access state
        // ONLY under the Firebase Authentication UID (the canonical key).
        // Writing adminAccess/<email> caused invalid-path errors for emails
        // containing dots, even when @ was URL-encoded.
        await set(ref(db,`adminAccess/${uid}`),accessRecord);
        // Remove the admin from every directory/ranking/profile source.
        // Keep only the UID-keyed adminAccess tombstone so old Firebase Auth
        // sessions cannot regain admin write access after their profile is removed.
        const paths=[
          `admins/${uid}`,`adminProfiles/${uid}`,`adminActivity/${uid}`,
          `teamProfiles/${uid}`,`publicTeamProfiles/${uid}`,
          `certificateProfiles/${uid}`,`profileRatings/${uid}`,
          `users/${uid}`,`adminCoupons/${uid}`,`couponUsage/${uid}`
        ];
        // Gather this admin's coupon codes before deleting profile records.
        const couponCodes=new Set();
        try{
          const [pubSnap,ownCouponSnap,profileSnap,certSnap]=await Promise.all([
            get(ref(db,'publicAdminCoupons')),
            get(ref(db,`adminCoupons/${uid}`)),
            get(ref(db,`adminProfiles/${uid}`)),
            get(ref(db,`certificateProfiles/${uid}`))
          ]);
          if(pubSnap.exists()) pubSnap.forEach(ch=>{const v=ch.val()||{};if(String(v.adminUid||v.uid||'')===uid){couponCodes.add(String(v.code||v.couponCode||ch.key||'').trim().toUpperCase());}});
          if(ownCouponSnap.exists()) { const v=ownCouponSnap.val()||{}; if(v.couponCode)couponCodes.add(String(v.couponCode).trim().toUpperCase()); if(v.code)couponCodes.add(String(v.code).trim().toUpperCase()); }
          if(profileSnap.exists()){const v=profileSnap.val()||{};if(v.couponCode)couponCodes.add(String(v.couponCode).trim().toUpperCase());if(v.code)couponCodes.add(String(v.code).trim().toUpperCase());} 
          if(certSnap.exists()){const v=certSnap.val()||{};if(v.couponCode)couponCodes.add(String(v.couponCode).trim().toUpperCase());if(v.code)couponCodes.add(String(v.code).trim().toUpperCase());}
        }catch(couponReadErr){console.warn('Could not read every coupon source before admin deletion:',couponReadErr);}
        for(const code of [...couponCodes]) if(!code)couponCodes.delete(code);
        // Remove all coupon records owned by the deleted UID and invalidate its codes.
        const couponCleanupPaths=[`adminCoupons/${uid}`,`couponUsage/${uid}`];
        await Promise.all(couponCleanupPaths.map(path=>remove(ref(db,path))));
        try{
          const pub=await get(ref(db,'publicAdminCoupons'));
          if(pub.exists()){
            const jobs=[]; pub.forEach(ch=>{const v=ch.val()||{};const code=String(v.code||v.couponCode||ch.key||'').trim().toUpperCase();if(String(v.adminUid||v.uid||'')===uid||couponCodes.has(code))jobs.push(remove(ref(db,`publicAdminCoupons/${ch.key}`)));});
            await Promise.all(jobs);
          }
        }catch(err){throw new Error('Coupon cleanup failed in /publicAdminCoupons: '+(err?.message||err));}
        // Remove coupon references from every course so deleted-admin coupons cannot be selected.
        async function purgeCouponRefs(path){
          const snap=await get(ref(db,path)); if(!snap.exists())return;
          const jobs=[];
          function walk(value,nodePath){
            if(!value||typeof value!=='object')return;
            for(const [key,val] of Object.entries(value)){
              const k=String(key).trim().toUpperCase();
              const v=val&&typeof val==='object'?val:{};
              const owner=String(v.adminUid||v.uid||v.ownerUid||'');
              const valCode=String(v.code||v.couponCode||'').trim().toUpperCase();
              if((couponCodes.has(k)||couponCodes.has(valCode)) || (owner===uid && (/^courseCoupons(?:\/|$)/.test(nodePath)||/coupon/i.test(nodePath)))){
                jobs.push(remove(ref(db,`${nodePath}/${key}`)));
              }else if(val&&typeof val==='object') walk(val,`${nodePath}/${key}`);
            }
          }
          walk(snap.val(),path); await Promise.all(jobs);
        }
        await Promise.all([purgeCouponRefs('courseCoupons'),purgeCouponRefs('courseCatalog')]);
        // Remove only content clearly owned by this UID; retain records with unknown ownership.
        for(const rootPath of ["news","blogs","books"]){
          const snap=await get(ref(db,rootPath));
          if(!snap.exists())continue;
          const deletions=[];
          snap.forEach(child=>{
            const v=child.val()||{};
            if(normalizeCertificateOwner(v)===uid)deletions.push(remove(ref(db,`${rootPath}/${child.key}`)));
          });
          await Promise.all(deletions);
        }
        // Remove all admin profile/rank identity nodes after collecting coupon ownership.
        // Preserve only adminAccess/<uid> as a security tombstone for Rules.
        await Promise.all(paths.map(path=>remove(ref(db,path))));
        adminDirectoryCache=null;adminDirectoryCacheAt=0;
        try{renderAdminRanking();}catch(_){}
        alert(`${name} की Admin profile, team/public profile, rank rating, activity, coupons और संबंधित profile records Firebase Realtime Database से हटा दिए गए हैं। केवल adminAccess/${uid} security tombstone रखा गया है ताकि पुराने login session से Admin access वापस न मिले। Firebase Authentication का login user browser से सुरक्षित रूप से delete नहीं किया जा सकता; उसे Firebase Console → Authentication → Users या privileged Admin SDK/Cloud Function से अलग हटाना होगा।`);
        await loadAdminCertificates();
      }catch(err){
        console.error("Founder admin delete failed",err);
        alert("Delete failed: "+(err?.message||err)+". Check Firebase Rules allow Founder write/delete access to these paths.");
        btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-user-slash"></i> Deactivate &amp; Delete';
      }
    }));
  }catch(err){
    console.error("Admin certificates load error:",err);
    list.innerHTML='<div class="admin-cert-empty"><i class="fa-solid fa-triangle-exclamation"></i><br>Unable to load certificates. Check the adminProfiles/adminActivity read rules for the Founder.</div>';
  }
}

function openAdminCertificatePreview(record){
  if(!record)return;
  if(typeof window.openDECertificateCard === "function") window.openDECertificateCard(record);
}

function syncMasterCertificateButton(){
  const b=document.getElementById("homeCertificateBtn");
  if(!b)return;
  b.hidden=!auth.currentUser;
  const founder=isMasterAdmin();
  b.title=founder?"Founder: View all Admin Certificates":"Digital Leadership Certificate";
  const label=b.querySelector("span");
  if(label) label.textContent=founder?"Founder Certificate":"Certificate";
  b.dataset.founderOnly=founder?"true":"false";
  window.refreshDECertificate?.();
}

function openAdminCertificates(){
  // This page is intentionally available only to the Founder UID.
  if(!auth.currentUser || auth.currentUser.uid !== MASTER_ADMIN_UID) return;
  showAdminMode("certificates");
  document.querySelectorAll(".app-nav-link").forEach(x=>x.classList.remove("active"));
  window.scrollTo({top:0,behavior:"auto"});
}

function closeAdminCertificates(){
  showAdminMode("home");
  syncAppNav("home");
  document.getElementById("adminCertificatesSection")?.setAttribute("aria-hidden","true");
}

/* The main admin code runs as an ES module, so expose only this safe
   Founder-only navigation function to the certificate UI script. */
window.openAdminCertificates = openAdminCertificates;

document.getElementById("adminCertificatesBack")?.addEventListener("click",closeAdminCertificates);

/* Robust logout: explicit UI reset plus Firebase sign-out. */
async function hardAdminLogout(event){
  try{event?.preventDefault();event?.stopImmediatePropagation();}catch(_){}
  try{await signOut(courseAuth);}catch(_){}
  try{await signOut(auth);}catch(_){}
  document.body.classList.remove("admin-logged-in");
  loginPage.style.display="flex";
  adminPanel.style.display="none";
  errorBox.innerText="";
  try{window.scrollTo({top:0,behavior:"auto"});}catch(_){}
}
["logoutBtn","homeLogoutBtn","profileLogoutBtn","profileDisplayLogout","topLogoutBtn"].forEach(id=>{
  const b=document.getElementById(id);
  if(b&&!b.dataset.hardLogoutBound){
    b.dataset.hardLogoutBound="1";
    b.addEventListener("click",hardAdminLogout,true);
  }
});

/* Profile-card identity helper: sequential Serial 1 => Admin No. 22070001. */
async function getShareIdentity(uid,profile){
  return getAdminIdentityInfo(uid,profile);
}

/* Add the Diploma Engineers logo as a small circular mark and Admin No. to the shared PNG. */

/* =====================================================
   TEST SERIES ADMIN — SAME MAIN ADMIN LOGIN + FIREBASE
   Firebase path: /testSeries/{testId}
===================================================== */
let tsGeneratedTest=null;
let tsGeneratedTests=[];
let tsAllTests={};
let tsEditingId=null;
let tsLoadedOnce=false;
const TS=id=>document.getElementById(id);
const tsGetValue=id=>String(TS(id)?.value??"").trim();
const tsCleanText=v=>String(v??"").replace(/\*\*/g,"").replace(/__+/g,"").replace(/<[^>]*>/g,"").trim();
const tsEscape=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
const tsSlugify=v=>String(v||"").toLowerCase().trim().replace(/[^\w\u0900-\u097F]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80);
function tsToast(m){const b=TS("tsToast");if(!b)return;b.textContent=m;b.classList.add("show");clearTimeout(window.__tsToastTimer);window.__tsToastTimer=setTimeout(()=>b.classList.remove("show"),3000);}
function tsDbError(e){return e?.code==="PERMISSION_DENIED"?"Permission denied. Firebase Rules में testSeries के लिए admin read/write permission दें.":(e?.message||"Firebase operation failed.");}

function parseTestMCQs(raw){
  raw=String(raw||"").replace(/\r/g,"").trim();if(!raw)return[];
  const lines=raw.split("\n").map(x=>tsCleanText(x)).map(x=>x.trim()),questions=[];let current=null;
  const qRegex=/^(?:Q(?:uestion)?\s*)?(\d+)\s*[\.\):\-]\s*(.+)$/i,optRegex=/^([A-Da-d])\s*[\)\.\:\-]\s*(.+)$/,ansRegex=/^(?:answer|correct\s*answer|ans)\s*[:\-]\s*([A-Da-d])(?:\s*[\)\.\:\-]\s*(.*))?$/i;
  function pushCurrent(){if(!current)return;current.question=tsCleanText(current.question);current.options=current.options.map(x=>tsCleanText(x));current.answer=(current.answer||"").toUpperCase();if(current.question&&current.options.length>=2&&/^[A-D]$/.test(current.answer)){while(current.options.length<4)current.options.push("");current.options=current.options.slice(0,4);questions.push(current);}}
  for(const line of lines){if(!line)continue;const qm=line.match(qRegex),am=line.match(ansRegex),om=line.match(optRegex);
    if(qm){pushCurrent();current={number:Number(qm[1]),question:tsCleanText(qm[2]),options:[],answer:""};continue;}
    if(!current)continue;
    if(am){current.answer=am[1].toUpperCase();continue;}
    if(om){const letter=om[1].toUpperCase();current.options[letter.charCodeAt(0)-65]=tsCleanText(om[2]);continue;}
    const inline=line.match(/(?:answer|ans)\s*[:\-]\s*([A-Da-d])/i);if(inline){current.answer=inline[1].toUpperCase();continue;}
    if(current.options.length===0)current.question+=" "+tsCleanText(line);
  }
  pushCurrent();return questions.map((q,i)=>({id:"q"+(i+1),number:i+1,question:q.question,options:q.options,answer:q.answer}));
}

function tsParseBulkSubjects(){
  const raw=String(TS("tsBulkMcqInput")?.value||"").replace(/\r/g,"").trim();
  if(!raw){tsToast("Bulk format में subjects और MCQs paste करें.");return false;}
  const lines=raw.split("\n");
  const subjRe=/^\s*(?:#{1,3}\s*)?SUBJECT\s*[:：\-]\s*(.*?)\s*$/i;
  const subjMarks=[];
  for(let i=0;i<lines.length;i++){const m=lines[i].match(subjRe);if(m&&m[1].trim())subjMarks.push({line:i,subject:m[1].trim()});}
  // Also allow one subject entered in the Subject field with only multiple UNIT headings pasted.
  if(!subjMarks.length){
    const fallbackSubject=tsGetValue("tsSubject"), fallbackSemester=tsGetValue("tsSemester");
    if(!fallbackSubject){tsToast("SUBJECT: Subject Name लिखें या ऊपर Subject field भरें.");return false;}
    const units=tsSplitUnits(raw).filter(u=>u.unitTitle);
    if(!units.length){tsToast("UNIT-I / UNIT-1 जैसी अलग-अलग unit headings नहीं मिलीं.");return false;}
    const category=String(TS("tsBranch")?.value||"Common").trim()||"Common";
    const all=[],errors=[];
    for(const u of units){const qs=parseTestMCQs(u.raw);if(!qs.length)errors.push(fallbackSubject+" / "+u.unitTitle+": valid MCQ नहीं मिले (numbered question, A/B/C/D, Answer: B जाँचें).");else all.push({subject:fallbackSubject,category,semester:fallbackSemester,unitTitle:u.unitTitle,topic:u.unitTitle,title:fallbackSubject+" - "+u.unitTitle,questions:qs});}
    return tsFinishBulkParse(all,errors);
  }
  const all=[],errors=[];
  const category=String(TS("tsBranch")?.value||"Common").trim()||"Common";
  for(let si=0;si<subjMarks.length;si++){
    const a=subjMarks[si],end=si+1<subjMarks.length?subjMarks[si+1].line:lines.length;
    const blockLines=lines.slice(a.line+1,end),block=blockLines.join("\n"),subject=a.subject;
    const semMatch=block.match(/^\s*SEMESTER\s*[:：\-]\s*(.+?)\s*$/im);
    const semester=(semMatch?.[1]||tsGetValue("tsSemester")||"").trim();
    const content=blockLines.filter(line=>!/^\s*(?:CATEGORY|SEMESTER)\s*[:：\-]/i.test(line)).join("\n").trim();
    const units=tsSplitUnits(content).filter(u=>u.unitTitle);
    if(!semester)errors.push(subject+": SEMESTER: लिखें या ऊपर Semester चुनें.");
    if(!units.length){errors.push(subject+": UNIT-I / UNIT-1 जैसी heading नहीं मिली.");continue;}
    for(const u of units){
      const qs=parseTestMCQs(u.raw);
      if(!qs.length)errors.push(subject+" / "+u.unitTitle+": valid MCQ नहीं मिले (numbered question, A/B/C/D, Answer: B जाँचें). ");
      else all.push({subject,category,semester,unitTitle:u.unitTitle,topic:u.unitTitle,title:subject+" - "+u.unitTitle,questions:qs});
    }
  }
  return tsFinishBulkParse(all,errors);
}
function tsFinishBulkParse(all,errors){
  if(errors.length||!all.length){TS("tsBulkStatus").innerHTML="<b>Bulk parse में समस्या:</b><br>"+errors.map(tsEscape).join("<br>")+(all.length?"":"<br>कोई valid unit test नहीं बना।");tsToast("Bulk parse पूरा नहीं हुआ। ऊपर दिख रही समस्या ठीक करें.");return false;}
  tsGeneratedTests=all;tsGeneratedTest=all.length?{questions:all[0].questions}:null;
  TS("tsSemester").value=all[0]?.semester||TS("tsSemester").value;TS("tsSemester").dispatchEvent(new Event("change"));if(all[0]?.subject&&![...TS("tsSubject").options].some(o=>o.value===all[0].subject)){const op=document.createElement("option");op.value=all[0].subject;op.textContent=all[0].subject;TS("tsSubject").appendChild(op);}TS("tsSubject").value=all[0]?.subject||TS("tsSubject").value;TS("tsTopic").value="Multiple Units";TS("tsTestTitle").value=all[0]?.title||"Bulk MCQ";TS("tsFolderName").value="All Subjects";
  const total=all.reduce((n,x)=>n+x.questions.length,0),subjects=[...new Set(all.map(x=>x.subject))];
  TS("tsBulkStatus").innerHTML="<b>Preview ready:</b> "+subjects.length+" subject(s), "+all.length+" separate unit test(s), "+total+" MCQs.<br>"+all.map(g=>tsEscape(g.subject+" · "+g.unitTitle)+" — "+g.questions.length+" MCQs").join("<br>")+"<br>अब Save All as Draft या Publish All दबाएँ.";
  TS("tsStats").classList.remove("hidden");TS("tsStats").innerHTML=`<div class="ts-stat"><b>${subjects.length}</b> Subjects</div><div class="ts-stat"><b>${all.length}</b> Unit Tests</div><div class="ts-stat"><b>${total}</b> MCQs</div>`;
  TS("tsPreview").innerHTML=all.map(g=>`<div class="ts-unit-preview"><h3 style="padding:12px;background:#eff6ff;border-radius:10px;margin:14px 0 8px;color:#1d4ed8">${tsEscape(g.subject)} · ${tsEscape(g.unitTitle)} <small>(${g.questions.length} MCQs)</small></h3>${g.questions.map((q,i)=>`<div class="ts-question"><div class="ts-qhead">${i+1}. ${tsEscape(q.question)}</div>${q.options.map((op,j)=>`<div class="ts-option ${q.answer===["A","B","C","D"][j]?"correct":""}"><b>${["A","B","C","D"][j]})</b> ${tsEscape(op)}</div>`).join("")}<span class="ts-answer">Answer: ${tsEscape(q.answer)}</span></div>`).join("")}</div>`).join("");
  TS("tsGeneratedCode").textContent=JSON.stringify({bulk:true,tests:all},null,2);tsToast("Parsed "+all.length+" separate unit tests.");return true;
}
function tsValidateTest(){
  for(const [id,name] of [["tsTestTitle","Test Title"],["tsBranch","Category"],["tsSemester","Semester"],["tsSubject","Subject"],["tsTopic","Topic"]]){
    if(!tsGetValue(id)){tsToast(name+" भरना जरूरी है.");TS(id)?.focus();return false;}
  }
  if(!tsGeneratedTest?.questions?.length){tsToast("पहले AUTO CREATE TEST दबाकर questions generate करें.");return false;}
  return true;
}
function tsBuildTest(status,existing=null){
  const qs=tsGeneratedTest?.questions||[],now=Date.now();
  const selectedCategory=tsGetValue("tsBranch")||"Common";
  return {folderName:tsGetValue("tsFolderName")||"General",category:selectedCategory,branch:selectedCategory,availableToAllBranches:selectedCategory==="Common",semester:tsGetValue("tsSemester"),subject:tsGetValue("tsSubject"),topic:tsGetValue("tsTopic"),title:tsGetValue("tsTestTitle"),durationMinutes:Number(TS("tsDuration").value)||30,marksPerQuestion:Number(TS("tsMarks").value)||1,negativeMark:Number(TS("tsNegative").value)||0,passPercentage:Number(TS("tsPassPercentage").value)||40,description:tsGetValue("tsDescription"),instructions:tsGetValue("tsInstructions"),questionCount:qs.length,questions:qs.map(q=>({id:q.id,question:q.question,options:q.options,answer:q.answer})),status,active:status==="published",createdAt:existing?.createdAt||now,updatedAt:now,createdBy:auth.currentUser?.uid||"",createdByEmail:auth.currentUser?.email||""};
}
function tsRenderPreview(qs){
  TS("tsStats").classList.remove("hidden");
  TS("tsStats").innerHTML=`<div class="ts-stat"><b>${qs.length}</b> Questions</div><div class="ts-stat"><b>${TS("tsDuration").value||30}</b> Minutes</div><div class="ts-stat"><b>${TS("tsMarks").value||1}</b> Mark / Question</div><div class="ts-stat"><b>${TS("tsNegative").value||0}</b> Negative</div>`;
  const letters=["A","B","C","D"];
  TS("tsPreview").innerHTML=qs.map((q,i)=>`<div class="ts-question"><div class="ts-qhead">${i+1}. ${tsEscape(q.question)}</div>${q.options.map((op,j)=>`<div class="ts-option ${q.answer===letters[j]?"correct":""}"><b>${letters[j]})</b> ${tsEscape(op)}${q.answer===letters[j]?'<span style="float:right">✓ Correct</span>':""}</div>`).join("")}<span class="ts-answer">Answer: ${tsEscape(q.answer)}</span></div>`).join("");
}
function tsUpdateGeneratedCode(){if(tsGeneratedTests.length>1)TS("tsGeneratedCode").textContent=JSON.stringify({multiUnit:true,subject:tsGetValue("tsSubject"),units:tsGeneratedTests.map(g=>({title:g.title,topic:g.topic,unit:g.unitTitle,questionCount:g.questions.length,questions:g.questions}))},null,2);else if(tsGeneratedTest?.questions?.length)TS("tsGeneratedCode").textContent=JSON.stringify(tsBuildTest("draft"),null,2);}
function tsSplitUnits(raw){
  const text=String(raw||"").replace(/\r/g,"").trim();
  if(!text)return [];
  // Parse headings line-by-line so a heading cannot swallow the previous unit's MCQs.
  // Supported: UNIT-I, UNIT I, UNIT-1, UNIT 1, UNIT–II: Title, ## UNIT 3 - Title.
  const lines=text.split("\n"), marks=[];
  const unitHead=/^\s*(?:#{1,3}\s*)?UNIT\s*[-–—:]?\s*(VI|IV|V|III|II|I|[1-6])\b\s*(?:[:：.\)\-–—]\s*)?(.*?)\s*$/i;
  for(let i=0;i<lines.length;i++){
    const m=lines[i].match(unitHead);
    if(m)marks.push({line:i,no:String(m[1]).toUpperCase(),title:(m[2]||"").trim()});
  }
  if(!marks.length)return [{unitTitle:"",topic:tsGetValue("tsTopic")||"General",raw:text}];
  const out=[];
  for(let i=0;i<marks.length;i++){
    const a=marks[i],end=i+1<marks.length?marks[i+1].line:lines.length;
    const body=lines.slice(a.line+1,end).join("\n").trim();
    if(!body)continue;
    const heading=("UNIT-"+a.no+(a.title?" : "+a.title:"" )).trim();
    out.push({unitTitle:heading,topic:heading,raw:body});
  }
  return out;
}
function tsParseAndPreview(){
  const raw=TS("tsMcqInput").value,chunks=tsSplitUnits(raw);
  const groups=chunks.map(c=>({unitTitle:c.unitTitle,topic:c.topic,questions:parseTestMCQs(c.raw)})).filter(g=>g.questions.length);
  if(!groups.length){tsGeneratedTest=null;tsGeneratedTests=[];TS("tsPreview").innerHTML='<div class="ts-empty">Questions parse नहीं हुए। Format रखें: Unit heading → Question → A/B/C/D → Answer: B</div>';TS("tsGeneratedCode").textContent="No test generated.";TS("tsStats").classList.add("hidden");tsToast("No valid MCQs found.");return;}
  const isMultiUnit=groups.length>1 || Boolean(groups[0].unitTitle);
  // Multi-unit paste: each parsed UNIT heading becomes the saved test title automatically.
  // Single-unit paste without a UNIT heading: keep title/topic manually editable.
  if(isMultiUnit){
    if(!tsGetValue("tsTestTitle"))TS("tsTestTitle").value=groups[0].unitTitle||((tsGetValue("tsSubject")||"MCQ")+" - Unit-1");
    if(!tsGetValue("tsTopic"))TS("tsTopic").value=groups.length>1?"Multiple Units":(groups[0].unitTitle||"General");
  }else{
    if(!tsGetValue("tsTestTitle"))TS("tsTestTitle").focus();
    if(!tsGetValue("tsTopic"))TS("tsTopic").focus();
  }
  tsGeneratedTests=groups.map((g,i)=>({...g,title:g.unitTitle?g.unitTitle:(tsGetValue("tsTestTitle")||`${tsGetValue("tsSubject")||"MCQ"} Test`),questions:g.questions}));
  tsGeneratedTest={questions:tsGeneratedTests[0].questions};
  TS("tsStats").classList.remove("hidden");
  TS("tsStats").innerHTML=`<div class="ts-stat"><b>${groups.length}</b> Unit/Test(s)</div><div class="ts-stat"><b>${groups.reduce((n,g)=>n+g.questions.length,0)}</b> Questions</div><div class="ts-stat"><b>${TS("tsDuration").value||30}</b> Minutes each</div>`;
  const letters=["A","B","C","D"];
  TS("tsPreview").innerHTML=tsGeneratedTests.map(g=>`<div class="ts-unit-preview"><h3 style="padding:12px;background:#eff6ff;border-radius:10px;margin:14px 0 8px;color:#1d4ed8">${tsEscape(g.unitTitle||g.title)} <small>(${g.questions.length} MCQs)</small></h3>${g.questions.map((q,i)=>`<div class="ts-question"><div class="ts-qhead">${i+1}. ${tsEscape(q.question)}</div>${q.options.map((op,j)=>`<div class="ts-option ${q.answer===letters[j]?"correct":""}"><b>${letters[j]})</b> ${tsEscape(op)}${q.answer===letters[j]?'<span style="float:right">✓ Correct</span>':""}</div>`).join("")}<span class="ts-answer">Answer: ${tsEscape(q.answer)}</span></div>`).join("")}</div>`).join("");
  const bundle={multiUnit:true,folderName:tsGetValue("tsFolderName")||tsGetValue("tsSubject")||"General",category:tsGetValue("tsBranch")||"Common",branch:tsGetValue("tsBranch")||"Common",semester:tsGetValue("tsSemester"),subject:tsGetValue("tsSubject"),units:tsGeneratedTests.map(g=>({title:g.title,topic:g.topic,unit:g.unitTitle,questionCount:g.questions.length,questions:g.questions}))};
  TS("tsGeneratedCode").textContent=JSON.stringify(bundle,null,2);
  tsToast(`${groups.length} unit(s), ${groups.reduce((n,g)=>n+g.questions.length,0)} questions generated.`);
}
const TS_SAMPLE=`Physics MCQ – 10 Questions

**1. बल (Force) की SI इकाई क्या है?**
A) Joule
B) Newton
C) Watt
D) Pascal
**Answer: B) Newton**

**2. प्रकाश की चाल निर्वात में कितनी होती है?**
A) 3 × 10⁶ m/s
B) 3 × 10⁷ m/s
C) 3 × 10⁸ m/s
D) 3 × 10⁹ m/s
**Answer: C) 3 × 10⁸ m/s**

**3. विद्युत धारा की SI इकाई क्या है?**
A) Volt
B) Ohm
C) Ampere
D) Watt
**Answer: C) Ampere**

**4. कार्य (Work) की SI इकाई क्या है?**
A) Newton
B) Joule
C) Pascal
D) Watt
**Answer: B) Joule**

**5. पृथ्वी पर गुरुत्वीय त्वरण (g) का लगभग मान क्या है?**
A) 8.9 m/s²
B) 9.8 m/s²
C) 10.8 m/s²
D) 7.8 m/s²
**Answer: B) 9.8 m/s²**

**6. Ohm’s Law क्या है?**
A) V = IR
B) P = VI
C) F = ma
D) W = Fs
**Answer: A) V = IR**

**7. Power की SI इकाई क्या है?**
A) Joule
B) Newton
C) Watt
D) Volt
**Answer: C) Watt**

**8. Sound किस माध्यम के बिना travel नहीं कर सकता?**
A) Air
B) Water
C) Solid
D) Vacuum
**Answer: D) Vacuum**

**9. Mass को किस instrument से मापा जाता है?**
A) Spring balance
B) Beam balance
C) Ammeter
D) Barometer
**Answer: B) Beam balance**

**10. Resistance की SI इकाई क्या है?**
A) Ohm
B) Volt
C) Ampere
D) Watt
**Answer: A) Ohm**`;

function tsFillForm(t){
  if(!t)return;
  TS("tsFolderName").value=t.folderName||"";TS("tsTestTitle").value=t.title||"";TS("tsBranch").value=t.branch||t.category||"";TS("tsBranch").dispatchEvent(new Event("change"));TS("tsSemester").value=t.semester||"";TS("tsSemester").dispatchEvent(new Event("change"));if(t.subject&&![...TS("tsSubject").options].some(o=>o.value===t.subject)){const op=document.createElement("option");op.value=t.subject;op.textContent=t.subject;TS("tsSubject").appendChild(op);}TS("tsSubject").value=t.subject||"";TS("tsTopic").value=t.topic||"";
  TS("tsDuration").value=t.durationMinutes??30;TS("tsMarks").value=t.marksPerQuestion??1;TS("tsNegative").value=t.negativeMark??0;TS("tsPassPercentage").value=t.passPercentage??40;TS("tsDescription").value=t.description||"";TS("tsInstructions").value=t.instructions||"";
  if(t.multiUnit&&Array.isArray(t.units)){
    tsGeneratedTests=t.units.map((u,i)=>({unitTitle:u.unit||u.topic||("UNIT-"+(i+1)),topic:u.topic||u.unit||"",title:u.title||`${t.subject||"MCQ"} - ${u.unit||"Unit "+(i+1)}`,questions:u.questions||[]}));
    tsGeneratedTest=tsGeneratedTests.length?{questions:tsGeneratedTests[0].questions}:null;
    TS("tsMcqInput").value="";
    TS("tsPreview").innerHTML=`<div class="ts-empty">JSON में ${tsGeneratedTests.length} units और ${tsGeneratedTests.reduce((n,u)=>n+u.questions.length,0)} questions लोड हुए। Save Draft या Publish करें।</div>`;
  }else if(Array.isArray(t.questions)&&t.questions.length){tsGeneratedTests=[{unitTitle:t.unit||t.topic||"",topic:t.topic||"",title:t.title||"",questions:t.questions}];tsGeneratedTest={questions:t.questions};tsRenderPreview(t.questions);}
  TS("tsGeneratedCode").textContent=JSON.stringify(t,null,2);window.scrollTo({top:0,behavior:"smooth"});tsToast("JSON/test loaded for editing.");
}

/* Important Questions uploader: Firebase Realtime Database, autosave draft + single-sheet saves */
let iqCurrentId=null, iqDraftTimer=null;
const iqEl=id=>document.getElementById(id);
const DE_FOUNDER_UID="KirLkZUGXoZf0cXHkuCZ4Mfnxam2";
function deIsFounder(){return !!auth.currentUser && auth.currentUser.uid===DE_FOUNDER_UID;}
function deOwnsContent(record){return !!auth.currentUser && (deIsFounder() || (!!record && record.createdBy===auth.currentUser.uid));}
function deNoPermission(){alert("यह content दूसरे Admin ने बनाया है। इसे केवल बनाने वाला Admin या Founder ही Edit/Delete कर सकता है।");}
function iqStatus(msg,isError=false){const el=iqEl("iqStatus");if(el){el.textContent=msg;el.style.color=isError?"#b91c1c":"#2563eb";}}
function iqParseContent(raw){
  const text=String(raw||"").replace(/\r/g,"").trim();
  const lines=text.split("\n");
  let title="",metaLine="",units=[],current=null,questionBuffer=[];
  const flushQuestion=()=>{const q=questionBuffer.join("\n").trim();if(q&&current)current.questions.push(q);questionBuffer=[];};
  for(const line of lines){
    const t=line.trim();
    if(!t){if(questionBuffer.length)questionBuffer.push("");continue;}
    if(!title && /^#\s+/.test(t)){title=t.replace(/^#+\s*/,"").trim();continue;}
    if(!metaLine && /Diploma Engineering\s*\|/i.test(t)){metaLine=t.replace(/^>\s*/,"");continue;}
    const um=t.match(/^#{0,3}\s*UNIT\s*[-–—:]?\s*(VI|IV|V|III|II|I|[1-6])\b\s*[:\-–—.]?\s*(.*)$/i);
    if(um){flushQuestion();current={unit:"UNIT "+um[1].toUpperCase(),title:(um[2]||"").replace(/\s*\([^)]*हिंदी[^)]*\)/i,"").trim(),questions:[]};units.push(current);continue;}
    const qm=t.match(/^(?:Q\s*)?(\d{1,3})\s*[.)]\s*(.+)$/i);
    if(qm&&current){flushQuestion();questionBuffer=[qm[2].trim()];continue;}
    if(questionBuffer.length)questionBuffer.push(t);
    else if(current&&!/^[#*_`-]+$/.test(t))questionBuffer=[t];
  }
  flushQuestion();
  const meta=(metaLine||"").split("|").map(x=>x.trim());
  const subjectCandidates=meta.slice(2).filter(x=>x&&!/unit\s+(?:i|ii|iii|iv|v|vi|[1-6])/i.test(x));
  const subjectHint=subjectCandidates.find(x=>/physics|mathematics|chemistry|communication|electrical|civil|mechanical|agriculture|computer|strength|material/i.test(x))||subjectCandidates[0]||"";
  const branchHint=meta.find(x=>/agriculture|civil|mechanical|electrical|electronics|computer|information technology|chemical|dairy/i.test(x))||"";
  return {title,metaLine,meta,branchHint,subjectHint,units,questionCount:units.reduce((n,u)=>n+u.questions.length,0)};
}
function iqCollect(){
  const branch=iqEl("iqBranch").value,raw=iqEl("iqContent").value.trim(),parsed=iqParseContent(raw);
  const subject=iqEl("iqSubject").value.trim();
  const semester=iqEl("iqSemester").value;
  const title=[subject,semester ? "Semester "+semester : "",branch==="Common" ? "Common" : branch,"Important Questions"].filter(Boolean).join(" - ");
  return {title,subject,branch,category:branch,availableToAllBranches:branch==="Common",semester,visibility:branch==="Common"?"all":"branch",content:raw,units:parsed.units,unitCount:parsed.units.length,questionCount:parsed.questionCount,format:"bilingual-unit-sheet",parsedAt:Date.now()};
}
function iqRenderUnitEditor(){const box=iqEl("iqUnitEditor");if(!box)return;const parsed=iqParseContent(iqEl("iqContent").value);if(!parsed.units.length){box.innerHTML='<span style="color:#64748b;font-size:13px">No units detected yet. Use headings like UNIT I: Title and questions starting 1. 2. etc.</span>';return;}box.innerHTML=parsed.units.map((u,i)=>'<div class="iq-unit-edit" data-unit="'+i+'" style="padding:12px;background:white;border:1px solid #dbeafe;border-radius:10px"><label style="display:block;font-weight:800;margin-bottom:6px">Unit '+(i+1)+' title</label><input class="iq-unit-title" value="'+escapeHTML(u.unit+' '+u.title).replace(/"/g,'&quot;')+'" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:8px"><label style="display:block;font-weight:800;margin:10px 0 6px">Questions (Hindi / English, one question block per numbered entry)</label><textarea class="iq-unit-questions" style="width:100%;min-height:140px;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:8px;line-height:1.6">'+escapeHTML(u.questions.map((q,j)=>(j+1)+'. '+q).join('\n\n'))+'</textarea></div>').join('');}
function iqApplyUnitEditor(){const blocks=[...document.querySelectorAll('#iqUnitEditor .iq-unit-edit')];if(!blocks.length){iqStatus('पहले content paste करें ताकि units detect हों।',true);return;}const head=iqEl('iqContent').value.split(/\r?\n/).filter(x=>/^#\s+/.test(x.trim())||/Diploma Engineering\s*\|/i.test(x));const out=[...head];blocks.forEach((b,i)=>{const title=b.querySelector('.iq-unit-title').value.trim()||('UNIT '+(i+1));out.push('', '## '+title, '', b.querySelector('.iq-unit-questions').value.trim());});iqEl('iqContent').value=out.join('\n').trim();iqRenderUnitEditor();const p=iqParseContent(iqEl('iqContent').value);iqStatus('Unit editor applied: '+p.units.length+' units, '+p.questionCount+' questions. Click Save Sheet to publish changes.');}
function iqUpdateBranchPreview(){const b=iqEl("iqBranch")?.value||"",el=iqEl("iqBranchPreview");if(el)el.textContent=b?"🎯 Selected Branch — "+b:"Select a branch to continue.";}
async function iqSave(isDraft=false){
  if(!auth.currentUser){iqStatus("Please login again to save to Firebase.",true);return;}
  const d=iqCollect(); if(d.content && /\bUNIT\b/i.test(d.content) && d.unitCount>0 && d.questionCount===0){iqStatus("Units detect हुए लेकिन numbered questions नहीं मिले। हर question को 1. या 1) से शुरू करें।",true);return;} if(!d.branch||!d.subject||!d.semester||!d.content){if(!isDraft)iqStatus("Subject भरें, Branch और Semester चुनें और Questions paste करें।",true);return;}
  try{const now=Date.now();
    let r;
    if(iqCurrentId){r=ref(db,"importantQuestions/"+iqCurrentId);const oldSnap=await get(r),old=oldSnap.val();if(!old||!deOwnsContent(old)){deNoPermission();iqStatus("Only the creator Admin or Founder can edit this sheet.",true);return;}Object.assign(d,{status:isDraft?"draft":"published",createdBy:old.createdBy||auth.currentUser.uid,createdByEmail:old.createdByEmail||auth.currentUser.email||"",updatedBy:auth.currentUser.uid,updatedAt:now,createdAt:old.createdAt||now,id:iqCurrentId});await update(r,d);}else{Object.assign(d,{status:isDraft?"draft":"published",createdBy:auth.currentUser.uid,createdByEmail:auth.currentUser.email||"",updatedBy:auth.currentUser.uid,updatedAt:now});r=push(ref(db,"importantQuestions"));d.id=r.key;d.createdAt=now;await set(r,d);iqCurrentId=r.key;}
    iqStatus(isDraft?"Draft auto-saved to Firebase.":"Sheet saved successfully to Firebase.");await iqLoadSaved();
  }catch(e){console.error("Important questions save error",e);iqStatus("Save failed: "+(e.message||"Check Firebase Database Rules."),true);}
}
async function iqLoadSaved(){const list=iqEl("iqSavedList");if(!list)return;if(!auth.currentUser){list.textContent="Please login to view saved sheets.";return;}list.innerHTML="Loading saved sheets…";try{const snap=await get(ref(db,"importantQuestions"));const val=snap.val()||{};const rows=Object.entries(val).filter(([k,v])=>!!v).sort((a,b)=>(b[1].updatedAt||0)-(a[1].updatedAt||0));if(!rows.length){list.innerHTML='<div style="color:#64748b">No saved sheets yet.</div>';return;}list.innerHTML=rows.map(([id,v])=>{const canManage=deOwnsContent(v);return `<div class="iq-row"><div><b>${escapeHTML(v.title||"Untitled sheet")}</b><small>${escapeHTML(v.subject||"")} • ${escapeHTML(v.status||"draft")} • ${Number(v.questionCount)||"Content saved"} questions • ${Number(v.unitCount)||0} units${canManage?"":" • Read only"}</small></div><div style="display:flex;gap:7px;flex-wrap:wrap">${canManage?`<button type="button" class="iq-btn iq-secondary" data-iq-edit="${id}">Edit</button><button type="button" data-iq-delete="${id}">Delete</button>`:`<span style="font-size:11px;color:#64748b;align-self:center">Creator / Founder only</span>`}</div></div>`}).join("");list.querySelectorAll("[data-iq-edit]").forEach(b=>b.onclick=async()=>{const d=(await get(ref(db,"importantQuestions/"+b.dataset.iqEdit))).val();if(!d)return;if(!deOwnsContent(d)){deNoPermission();return;}iqCurrentId=b.dataset.iqEdit;iqEl("iqTitle").value=d.title||"";iqEl("iqBranch").value=d.branch||d.category||"";iqEl("iqBranch").dispatchEvent(new Event("change"));iqEl("iqSemester").value=d.semester||"";iqEl("iqSemester").dispatchEvent(new Event("change"));iqEl("iqSubject").value=d.subject||"";iqUpdateBranchPreview();iqEl("iqVisibility").value=d.visibility||"all";iqEl("iqContent").value=d.content||"";iqRenderUnitEditor();iqStatus("Loaded for editing. Edit unit titles/questions below, apply changes, then Save Sheet.");window.scrollTo({top:0,behavior:"smooth"});});list.querySelectorAll("[data-iq-delete]").forEach(b=>b.onclick=async()=>{const target=(await get(ref(db,"importantQuestions/"+b.dataset.iqDelete))).val();if(!target||!deOwnsContent(target)){deNoPermission();return;}if(!confirm("Delete this important-questions sheet permanently?"))return;try{await remove(ref(db,"importantQuestions/"+b.dataset.iqDelete));if(iqCurrentId===b.dataset.iqDelete)iqNew();iqStatus("Sheet deleted.");await iqLoadSaved();}catch(e){iqStatus("Delete failed: "+e.message,true);}});
  }catch(e){console.error(e);list.textContent="Unable to load. Check Firebase rules for importantQuestions.";}}
function iqNew(){const keepBranch=iqEl("iqBranch")?.value||"",keepSemester=iqEl("iqSemester")?.value||"";iqCurrentId=null;iqEl("iqTitle").value="";iqEl("iqContent").value="";iqEl("iqSubject").value="";iqEl("iqBranch").value=keepBranch;iqEl("iqSemester").value=keepSemester;iqUpdateBranchPreview();iqEl("iqVisibility").value="branch";iqRenderUnitEditor();iqStatus("Form cleared. Selected branch and semester are preserved.");}
iqEl("iqBranch")?.addEventListener("change",iqUpdateBranchPreview);iqUpdateBranchPreview();iqRenderUnitEditor();
iqEl("iqSaveBtn")?.addEventListener("click",()=>iqSave(false));iqEl("iqNewBtn")?.addEventListener("click",iqNew);iqEl("iqRefreshBtn")?.addEventListener("click",iqLoadSaved);iqEl("iqApplyUnitEdits")?.addEventListener("click",iqApplyUnitEditor);
iqEl("iqContent")?.addEventListener("input",()=>{
 iqRenderUnitEditor();
 const raw=iqEl("iqContent").value,parsed=iqParseContent(raw);
 iqStatus(parsed.units.length?`Auto-detected ${parsed.units.length} Units and ${parsed.questionCount} numbered questions. Enter Subject, choose Semester 1–6, then save.`:"Paste questions here. Enter Subject and choose Semester 1–6 manually.");
});

["iqSubject","iqSemester","iqContent"].forEach(id=>{iqEl(id)?.addEventListener("input",()=>{clearTimeout(iqDraftTimer);iqDraftTimer=setTimeout(()=>iqSave(true),1600);});iqEl(id)?.addEventListener("change",()=>{clearTimeout(iqDraftTimer);iqDraftTimer=setTimeout(()=>iqSave(true),1600);});});

/* =====================================================
   PROMOTION MANAGER — FOUNDER ONLY
   RTDB: /promotions/{promotionId}
   Image: Cloudinary unsigned image upload; URL saved in Firebase RTDB
===================================================== */
let promoEditingId=null,promoCurrentImageUrl="",promoCourseImageUrl="";
const promoEl=id=>document.getElementById(id);
function promoStatus(message,isError=false){const el=promoEl("promoStatus");if(el){el.textContent=message;el.style.color=isError?"#b91c1c":"#2563eb";}}
function promoIsFounder(){return !!auth.currentUser&&auth.currentUser.uid===MASTER_ADMIN_UID;}
function promoUpdatePriceField(){const free=promoEl("promoPriceType")?.value==="free";const wrap=promoEl("promoPriceWrap");if(wrap)wrap.style.display=free?"none":"flex";if(free&&promoEl("promoPrice"))promoEl("promoPrice").value="";}
function promoImageUrlChanged(){const input=promoEl("promoImageUrl"),url=String(input?.value||"").trim(),preview=promoEl("promoImagePreview");if(!preview)return;if(!url){if(promoCourseImageUrl&&!promoEditingId){preview.src=promoCourseImageUrl;preview.style.display="block";}else{preview.removeAttribute("src");preview.style.display="none";}return;}try{const u=new URL(url);if(u.protocol!=="https:")throw new Error();preview.src=u.href;preview.style.display="block";preview.onerror=()=>{preview.style.display="none";promoStatus("Image link open नहीं हो रहा। Direct image URL जाँचें।",true);};preview.onload=()=>promoStatus("Image link preview loaded.");}catch(_){preview.style.display="none";promoStatus("Valid HTTPS image URL डालें।",true);}}
async function promoLoadCourses(){
 const select=promoEl("promoCourse");if(!select||!promoIsFounder())return;
 const previous=select.value;select.innerHTML='<option value="">No course selected</option>';
 try{
  const snap=await get(ref(db,"courseCatalog"));const data=snap.val()||{};
  Object.entries(data).forEach(([id,c])=>{if(!c||typeof c!=="object"||c.deleted===true)return;const name=String(c.title||c.courseName||c.name||c.batchName||"").trim();if(!name)return;const op=document.createElement("option");op.value=id;op.textContent=name;op.dataset.title=name;op.dataset.thumbnail=String(c.thumbnail||c.bannerUrl||c.thumb||c.image||c.imageUrl||c.coverImage||c.cover||"");op.dataset.status=String(c.status||"");select.appendChild(op);});
  if(previous)select.value=previous;
  promoCourseChanged();
 }catch(e){console.warn("Promotion course list could not load:",e?.message||e);promoStatus("Course list load नहीं हुई। आप promotion बिना course के भी save कर सकते हैं।",true);}
}
function promoCourseChanged(event){
 const select=promoEl("promoCourse"),op=select?.selectedOptions?.[0],hasCourse=!!select?.value,previousCourseImage=promoCourseImageUrl;
 promoCourseImageUrl=op?.dataset?.thumbnail||"";
 // A manually entered image URL takes priority; otherwise use the course thumbnail.
 const manualUrl=String(promoEl("promoImageUrl")?.value||"").trim();
 if(!manualUrl){if(hasCourse)promoCurrentImageUrl=promoCourseImageUrl;else if(previousCourseImage&&promoCurrentImageUrl===previousCourseImage)promoCurrentImageUrl="";}
 const preview=promoEl("promoImagePreview");
 if(preview){
  const imageToShow=manualUrl||promoCurrentImageUrl||promoCourseImageUrl;
  if(imageToShow){preview.src=imageToShow;preview.style.display="block";}
  else{preview.removeAttribute("src");preview.style.display="none";}
 }
 if(hasCourse&&!promoCourseImageUrl&&!manualUrl&&!promoCurrentImageUrl)promoStatus("Selected course thumbnail नहीं मिली। Promotion image URL डालें।",true);
}
function promoReset(){
 promoEditingId=null;promoCurrentImageUrl="";promoCourseImageUrl="";
 ["promoTitle","promoPrice","promoLink","promoValidUntil","promoImageUrl","promoImageFile"].forEach(id=>{if(promoEl(id))promoEl(id).value="";});
 if(promoEl("promoPriceType"))promoEl("promoPriceType").value="free";
 if(promoEl("promoButtonType"))promoEl("promoButtonType").value="buy";
 if(promoEl("promoCourse"))promoEl("promoCourse").value="";
 if(promoEl("promoActive"))promoEl("promoActive").checked=true;

 const img=promoEl("promoImagePreview");if(img){img.removeAttribute("src");img.style.display="none";}
 if(promoEl("promoFormHeading"))promoEl("promoFormHeading").textContent="Create Promotion";
 if(promoEl("promoSaveBtn"))promoEl("promoSaveBtn").innerHTML='<i class="fa-solid fa-cloud-arrow-up"></i> Save Promotion';
 promoUpdatePriceField();promoStatus("New promotion form is ready.");
}
async function promoSave(){
 if(!promoIsFounder()){showFounderPermissionWarning();return;}
 const title=promoEl("promoTitle")?.value.trim()||"",eventName=title,priceType=promoEl("promoPriceType")?.value||"free",price=Number(promoEl("promoPrice")?.value||0),buttonType=promoEl("promoButtonType")?.value||"explore",link=promoEl("promoLink")?.value.trim()||"",validUntilValue=promoEl("promoValidUntil")?.value||"",courseSelect=promoEl("promoCourse"),courseId=courseSelect?.value||"",courseOption=courseId?courseSelect.selectedOptions[0]:null,courseTitle=courseId?(courseOption?.dataset.title||courseOption?.textContent||""):"",courseThumbnail=courseOption?.dataset.thumbnail||"",promotionTitle=title||courseTitle||"Special Offer",active=!!promoEl("promoActive")?.checked;
 const validUntil=validUntilValue?new Date(validUntilValue).getTime():0;
 if(priceType==="money"&&(!Number.isFinite(price)||price<=0)){promoStatus("Paid promotion के लिए सही Price भरें।",true);return;}
 if(link){try{const u=new URL(link);if(u.protocol!=="https:")throw new Error();}catch(_){promoStatus("Valid HTTPS Buy / Explore Link डालें।",true);return;}}
 if(!courseId&&!link){promoStatus("Course select करें या YouTube video/channel ka HTTPS link डालें।",true);return;}
 if(validUntilValue&&(!validUntil||!Number.isFinite(validUntil)||validUntil<=Date.now())){promoStatus("Offer Valid Until future date/time होना चाहिए।",true);return;}
 const manualImageUrl=String(promoEl("promoImageUrl")?.value||"").trim();
 const imageFile=promoEl("promoImageFile")?.files?.[0]||null;
 let imageUrl=manualImageUrl||promoCurrentImageUrl||courseThumbnail;
 if(imageFile){
  if(!/^image\/(png|jpeg|webp|gif)$/i.test(imageFile.type)){promoStatus("केवल JPG, PNG, WEBP या GIF image upload करें।",true);return;}
  if(imageFile.size>10*1024*1024){promoStatus("Promotion image अधिकतम 10 MB की हो सकती है।",true);return;}
 }
 if(imageUrl){try{const imageURL=new URL(imageUrl);if(imageURL.protocol!=="https:")throw new Error();imageUrl=imageURL.href;}catch(_){promoStatus("Promotion image का valid HTTPS URL डालें।",true);return;}}
 if(!imageFile&&!imageUrl){promoStatus("Promotion image upload करें, direct HTTPS link डालें या thumbnail वाला course select करें।",true);return;}
 const btn=promoEl("promoSaveBtn");if(btn){btn.disabled=true;btn.textContent="Preparing upload...";}
 try{
  if(imageFile){promoStatus("Cloudinary पर promotion image upload हो रही है...");const uploaded=await uploadToCloudinary(imageFile,p=>{if(btn)btn.textContent=`Uploading image ${p}%...`;});imageUrl=uploaded.secure_url;if(!imageUrl)throw new Error("Cloudinary ने secure image URL नहीं लौटाया।");}
  const storagePath="";
  const now=Date.now(),promotionId=promoEditingId||push(ref(db,"promotions")).key,oldSnap=promoEditingId?await get(ref(db,"promotions/"+promoEditingId)):null,oldRecord=oldSnap?.val();
  if(promoEditingId&&!oldRecord)throw new Error("Promotion record not found.");
  const record={id:promotionId,title:promotionTitle,eventName,imageUrl,storagePath,priceType,price:priceType==="money"?price:0,priceLabel:priceType==="free"?"Free":"₹"+price,buttonType,buttonLabel:(!courseId&&/((youtube\.com)|(youtu\.be))/i.test(link))?"Watch on YouTube":(buttonType==="buy"?"Buy Now":"Explore Now"),actionTarget:courseId?(buttonType==="buy"?"course_payment":"course_explore"):"external_link",link,courseId,courseTitle,validUntil:validUntil||0,validUntilISO:validUntil?new Date(validUntil).toISOString():"",active,status:active?"published":"inactive",createdBy:oldRecord?.createdBy||auth.currentUser.uid,updatedBy:auth.currentUser.uid,createdAt:oldRecord?.createdAt||now,updatedAt:now};
  // Save at individual child paths. This works with Firebase rules that grant
  // access to /promotions/$id but do not grant a root-level transaction.
  if(active){
   const existingSnap=await get(ref(db,"promotions"));
   const existing=existingSnap.val()||{};
   for(const [otherId,other] of Object.entries(existing)){
    if(otherId!==promotionId&&other&&typeof other==="object"&&(other.active!==false||other.status!=="inactive")){
     await update(ref(db,"promotions/"+otherId),{active:false,status:"inactive",updatedAt:now});
    }
   }
  }
  await set(ref(db,"promotions/"+promotionId),record);
  promoCurrentImageUrl=imageUrl;promoStatus(active?"Promotion publish हो गया। बाकी सभी promotions automatically Inactive कर दिए गए हैं।":"Promotion save हो गया और Inactive रखा गया है।");promoReset();await promoLoadSaved();
 }catch(e){console.error("Promotion save failed:",e);promoStatus("Save failed: "+(e.message||"Check Firebase Database / Storage Rules."),true);}
 finally{if(btn){btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-cloud-arrow-up"></i> Save Promotion';}}
}
async function promoEdit(id){
 if(!promoIsFounder()){showFounderPermissionWarning();return;}
 try{const d=(await get(ref(db,"promotions/"+id))).val();if(!d)return;promoEditingId=id;promoCurrentImageUrl=d.imageUrl||d.bannerUrl||"";
 promoEl("promoTitle").value=d.title||d.eventName||"";
 promoEl("promoImageUrl").value=d.imageUrl||d.bannerUrl||"";promoEl("promoPriceType").value=d.priceType||"free";promoEl("promoPrice").value=d.price||"";
 promoEl("promoButtonType").value=d.buttonType||"buy";promoEl("promoLink").value=d.link||d.url||"";
 promoEl("promoValidUntil").value=d.validUntil?new Date(Number(d.validUntil)).toISOString().slice(0,16):"";
 promoEl("promoActive").checked=d.active!==false&&d.status!=="inactive";
 await promoLoadCourses();if(d.courseId)promoEl("promoCourse").value=d.courseId;promoCourseChanged();if(!d.courseId){promoCurrentImageUrl=d.imageUrl||d.bannerUrl||"";const oldImg=promoEl("promoImagePreview");if(oldImg&&promoCurrentImageUrl){oldImg.src=promoCurrentImageUrl;oldImg.style.display="block";}}
 const img=promoEl("promoImagePreview");if(img&&(promoCurrentImageUrl||promoCourseImageUrl)){img.src=promoCurrentImageUrl||promoCourseImageUrl;img.style.display="block";}
 promoEl("promoFormHeading").textContent="Edit Promotion";promoEl("promoSaveBtn").innerHTML='<i class="fa-solid fa-floppy-disk"></i> Update Promotion';promoUpdatePriceField();promoStatus("Promotion loaded. Update the fields and save.");window.scrollTo({top:0,behavior:"smooth"});
 }catch(e){promoStatus("Could not load promotion: "+(e.message||e),true);}
}
async function promoDelete(id){
 if(!promoIsFounder()){showFounderPermissionWarning();return;}
 if(!confirm("Delete this promotion permanently?"))return;
 try{await remove(ref(db,"promotions/"+id));if(promoEditingId===id)promoReset();promoStatus("Promotion deleted.");await promoLoadSaved();}
 catch(e){promoStatus("Delete failed: "+(e.message||e),true);}
}
async function promoLoadSaved(){
 const box=promoEl("promoSavedList");if(!box)return;if(!promoIsFounder()){box.innerHTML="Founder Access Required";return;}
 box.innerHTML="Loading promotions...";
 try{const snap=await get(ref(db,"promotions")),rows=Object.entries(snap.val()||{}).filter(([,v])=>v&&typeof v==="object").sort((a,b)=>Number(b[1].updatedAt||b[1].createdAt||0)-Number(a[1].updatedAt||a[1].createdAt||0));
 if(!rows.length){box.innerHTML='<div style="padding:22px;text-align:center;color:#64748b">No promotions created yet.</div>';return;}
 box.innerHTML=rows.map(([id,d])=>{const expiry=Number(d.validUntil||0),expired=!!expiry&&expiry<=Date.now(),isActive=d.active!==false&&d.status!=="inactive"&&!expired;return `<article class="promo-row"><img src="${escapeHTML(d.imageUrl||d.bannerUrl||"")}" alt=""><div><h3>${escapeHTML(d.title||"Untitled Promotion")}</h3><p>${escapeHTML(d.eventName||"No event")} · ${escapeHTML(d.priceLabel||(d.priceType==="free"?"Free":"₹"+(d.price||0)))} · ${escapeHTML(d.buttonLabel||"Explore Now")}<br>${d.courseTitle?"Course: "+escapeHTML(d.courseTitle)+" · ":""}Valid until: ${d.validUntil?new Date(Number(d.validUntil)).toLocaleString("en-IN"):"—"}<br>Status: ${isActive?"Active / Published":(expired?"Expired":"Inactive")}</p></div><div class="promo-row-actions"><button class="promo-edit" type="button" data-promo-edit="${escapeHTML(id)}">Edit</button><button class="promo-delete" type="button" data-promo-delete="${escapeHTML(id)}">Delete</button></div></article>`;}).join("");
 box.querySelectorAll("[data-promo-edit]").forEach(b=>b.addEventListener("click",()=>promoEdit(b.dataset.promoEdit)));
 box.querySelectorAll("[data-promo-delete]").forEach(b=>b.addEventListener("click",()=>promoDelete(b.dataset.promoDelete)));
 }catch(e){console.error("Promotion list load failed:",e);box.innerHTML='<div style="color:#b91c1c;padding:14px">Unable to load promotions. Check Firebase Rules for /promotions.</div>';}
}
promoEl("promoPriceType")?.addEventListener("change",promoUpdatePriceField);
promoEl("promoImageUrl")?.addEventListener("input",promoImageUrlChanged);
promoEl("promoImageUrl")?.addEventListener("change",promoImageUrlChanged);
promoEl("promoImageFile")?.addEventListener("change",()=>{const f=promoEl("promoImageFile")?.files?.[0];if(!f)return;const preview=promoEl("promoImagePreview");if(preview){preview.src=URL.createObjectURL(f);preview.style.display="block";}promoStatus("Image selected. Save Promotion दबाने पर Cloudinary upload होगी।");});
promoEl("promoCourse")?.addEventListener("change",e=>{promoCourseChanged(e);if(e.isTrusted&&!promoEditingId&&promoEl("promoButtonType"))promoEl("promoButtonType").value="explore";});
promoEl("promoSaveBtn")?.addEventListener("click",promoSave);
promoEl("promoClearBtn")?.addEventListener("click",promoReset);
promoUpdatePriceField();

/* PDF Notes uploader: supports Firebase Storage file upload OR direct PDF URL. */
let hnuEditingId=null,hnuSelectedFile=null,hnuCurrentPdfUrl="",hnuCurrentStoragePath="";
const hnu=$=>document.getElementById($);
function hnuStatus(message,error=false){const el=hnu("hnuStatus");if(el){el.textContent=message;el.style.color=error?"#b91c1c":"#047857";}}
function hnuMode(){return document.querySelector('input[name="hnuMode"]:checked')?.value||"file";}
function hnuDriveFileId(url){try{const u=new URL(url);if(!/(^|\.)drive\.google\.com$/i.test(u.hostname)&&!/(^|\.)docs\.google\.com$/i.test(u.hostname))return "";let m=u.pathname.match(/\/file\/d\/([^/]+)/)||u.pathname.match(/\/document\/d\/([^/]+)/);return (m&&m[1])||u.searchParams.get("id")||"";}catch(_){return "";}}
function hnuPreviewUrl(url){const id=hnuDriveFileId(url);return id?"https://drive.google.com/file/d/"+encodeURIComponent(id)+"/preview":url;}
function hnuValidPdfLink(url){try{const u=new URL(url);return u.protocol==="https:"&&!!u.hostname;}catch(_){return false;}}

function hnuSetMode(mode){hnu("hnuFilePanel")?.classList.toggle("hnu-hidden",mode!=="file");hnu("hnuLinkPanel")?.classList.toggle("hnu-hidden",mode!=="link");}
function hnuShowPdf(url){const frame=hnu("hnuPreview");if(frame)frame.src=url||"about:blank";}
function hnuReset(){
 // Clear only the subject/title and PDF selection/link/preview. Keep Branch and Semester unchanged.
 hnuEditingId=null;hnuSelectedFile=null;hnuCurrentPdfUrl="";hnuCurrentStoragePath="";hnuLastAutoTitle="";
 if(hnu("hnuSubject"))hnu("hnuSubject").value="";
 if(hnu("hnuTitle"))hnu("hnuTitle").value="";
 if(hnu("hnuFile"))hnu("hnuFile").value="";
 if(hnu("hnuFileName"))hnu("hnuFileName").textContent="Only PDF files. Maximum size: 25 MB.";
 if(hnu("hnuPdfLink"))hnu("hnuPdfLink").value="";
 hnuShowPdf("");
 hnuStatus("Subject और PDF selection/link clear हो गए हैं। Branch, Semester और पहले से saved PDFs सुरक्षित हैं।");
}
async function hnuSave(){
 if(!auth.currentUser){hnuStatus("Please login again before saving notes.",true);return;}
 const branch=hnu("hnuBranch")?.value||"",subject=hnu("hnuSubject")?.value.trim()||"",semester=hnu("hnuSemester")?.value||"",title=hnu("hnuTitle")?.value.trim()||"";
 if(!branch||!subject||!semester||!title){hnuStatus("Branch, Subject, Semester और Notes Title भरना जरूरी है।",true);return;}
 const mode=hnuMode(),file=hnuSelectedFile,link=hnu("hnuPdfLink")?.value.trim()||"",btn=hnu("hnuSave");
 if(mode==="file"&&!file&&!hnuCurrentPdfUrl){hnuStatus("Please select a PDF file.",true);return;}
 if(mode==="link"&&!hnuValidPdfLink(link)){hnuStatus("Valid HTTPS PDF या Google Drive share link डालें।",true);return;}
 if(file&&(file.type!=="application/pdf"&&!/\\.pdf$/i.test(file.name))){hnuStatus("Only PDF files are allowed.",true);return;}
 if(file&&file.size>25*1024*1024){hnuStatus("PDF size 25 MB से कम रखें।",true);return;}
 if(btn){btn.disabled=true;btn.textContent="Saving...";}
 try{
  let pdfUrl=mode==="link"?link:hnuCurrentPdfUrl,storagePath=mode==="link"?"":hnuCurrentStoragePath;
  if(mode==="file"&&file){
   hnuStatus("PDF Firebase Storage पर upload हो रही है...");
   const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
   storagePath=`uploadedNotesPDFs/${auth.currentUser.uid}/${Date.now()}_${safeName}`;
   const fileRef=storageRef(storage,storagePath);
   await uploadBytes(fileRef,file,{contentType:"application/pdf",customMetadata:{uploadedBy:auth.currentUser.uid}});
   pdfUrl=await getDownloadURL(fileRef);
  }
  if(!pdfUrl)throw new Error("PDF file या link उपलब्ध नहीं है।");
  const driveId=mode==="link"?hnuDriveFileId(link):"";const now=Date.now(),data={title,branch,category:branch,availableToAllBranches:branch==="Common",subject,semester,pdfUrl,pdfLink:pdfUrl,storagePath,sourceType:mode==="file"?"pdf-file":(driveId?"google-drive-pdf-link":"pdf-link"),googleDriveFileId:driveId||null,fileName:mode==="file"?(file?.name||"notes.pdf"):"",contentType:"application/pdf",status:"published",updatedAt:now,updatedBy:auth.currentUser.uid};
  let id=hnuEditingId,old=null;
  if(id){const r=ref(db,"uploadedNotes/"+id),snap=await get(r);old=snap.val();if(!old||!deOwnsContent(old)){deNoPermission();throw new Error("Only the creator Admin or Founder can update this note.");}Object.assign(data,{createdAt:old.createdAt||now,createdBy:old.createdBy||auth.currentUser.uid,createdByEmail:old.createdByEmail||auth.currentUser.email||"",id});await update(r,data);}
  else{Object.assign(data,{createdAt:now,createdBy:auth.currentUser.uid,createdByEmail:auth.currentUser.email||""});const r=push(ref(db,"uploadedNotes"));id=r.key;data.id=id;await set(r,data);}
  // Never remove an earlier PDF automatically. Files/records are removed only with their own Delete button.
  hnuEditingId=null;hnuCurrentPdfUrl=pdfUrl;hnuCurrentStoragePath=storagePath;hnuShowPdf(pdfUrl);hnuStatus("PDF Notes successfully Firebase में save हो गए। अगली upload एक नई अलग entry के रूप में save होगी।");await hnuLoadSaved();
 }catch(e){console.error("PDF notes save error",e);hnuStatus(e.message||"Save failed. Firebase Storage/Database Rules check करें.",true);}
 finally{if(btn){btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-cloud-arrow-up"></i> Save Notes';}}
}
async function hnuPurgeLegacyHtml(){
 if(!auth.currentUser||auth.currentUser.uid!=="KirLkZUGXoZf0cXHkuCZ4Mfnxam2"){hnuStatus("Only Founder can remove old HTML note records.",true);return;}
 if(!confirm("Remove all legacy uploaded HTML notes (htmlContent records without a PDF link) from Firebase? This cannot be undone."))return;
 const btn=hnu("hnuPurgeLegacyHtml");if(btn)btn.disabled=true;
 try{const snap=await get(ref(db,"uploadedNotes"));const jobs=[];snap.forEach(ch=>{const v=ch.val()||{};const hasPdf=!!(v.pdfUrl||v.pdfLink||v.fileUrl);const legacy=!!v.htmlContent||/html/i.test(String(v.sourceType||""))||/\\.html?$/i.test(String(v.fileName||""));if(legacy&&!hasPdf)jobs.push(remove(ref(db,"uploadedNotes/"+ch.key)));});await Promise.all(jobs);hnuStatus("Removed "+jobs.length+" legacy HTML note record(s).");await hnuLoadSaved();}catch(e){hnuStatus("Could not remove legacy HTML notes: "+(e.message||e),true);}finally{if(btn)btn.disabled=false;}
}
async function hnuLoadSaved(){
 const box=hnu("hnuSavedList");if(!box)return;if(!auth.currentUser){box.textContent="Please login to view saved notes.";return;}box.innerHTML="Loading saved notes...";
 try{
  const snap=await get(ref(db,"uploadedNotes")),rows=Object.entries(snap.val()||{}).filter(([,v])=>v&&v.status!=="deleted").sort((a,b)=>Number(b[1].updatedAt||b[1].createdAt||0)-Number(a[1].updatedAt||a[1].createdAt||0));
  hnu("hnuCount").textContent=rows.length+" notes";
  if(!rows.length){box.innerHTML='<div class="hnu-note" style="padding:22px;text-align:center">No notes uploaded yet.</div>';return;}
  box.innerHTML=rows.map(([id,v])=>{const url=v.pdfUrl||v.pdfLink||"";const legacy=!!v.htmlContent&&!url;return `<div class="hnu-row"><div style="min-width:0"><b>${escapeHTML(v.title||"Untitled Notes")}</b><small>${escapeHTML(v.branch||"Common")} · ${escapeHTML(v.subject||"")} · Semester ${escapeHTML(v.semester||"")} · ${legacy?"Legacy HTML note":(v.sourceType==="google-drive-pdf-link"?"Google Drive PDF":escapeHTML(v.sourceType||"PDF"))}${deOwnsContent(v)?"":" · Read only"}</small></div><div class="hnu-row-actions">${url?`<a class="hnu-btn hnu-light" href="${escapeHTML(url)}" target="_blank" rel="noopener">Open PDF</a>`:""}${deOwnsContent(v)&&!legacy?`<button class="hnu-btn hnu-light" data-hnu-action="edit" data-hnu-id="${id}">Edit</button><button class="hnu-btn hnu-danger" data-hnu-action="delete" data-hnu-id="${id}">Delete</button>`:""}</div></div>`;}).join("");
 }catch(e){console.error(e);box.textContent="Unable to load notes. Firebase uploadedNotes read rules check करें.";}
}
async function hnuLoadOne(id){const snap=await get(ref(db,"uploadedNotes/"+id));return snap.val();}
let hnuLastAutoTitle="";
hnu("hnuSubject")?.addEventListener("input",()=>{const subject=hnu("hnuSubject").value.trim(),title=hnu("hnuTitle");const generated=subject?subject+"_NOTES_@DIPLOMA_ENGINEERS7":"";if(title&&(!title.value||title.value===hnuLastAutoTitle)){title.value=generated;hnuLastAutoTitle=generated;}});
hnu("hnuPurgeLegacyHtml")?.addEventListener("click",hnuPurgeLegacyHtml);hnu("hnuSave")?.addEventListener("click",hnuSave);hnu("hnuClear")?.addEventListener("click",hnuReset);hnu("hnuRefresh")?.addEventListener("click",hnuLoadSaved);
document.querySelectorAll('input[name="hnuMode"]').forEach(r=>r.addEventListener("change",()=>{hnuSetMode(hnuMode());hnuStatus(hnuMode()==="file"?"PDF file mode selected.":"PDF link mode selected.");}));
hnuSetMode("file");
hnu("hnuFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;if(f.type!=="application/pdf"&&!/\\.pdf$/i.test(f.name)){hnuStatus("Only PDF files are allowed.",true);e.target.value="";return;}if(f.size>25*1024*1024){hnuStatus("PDF size 25 MB से कम रखें।",true);e.target.value="";return;}hnuSelectedFile=f;hnu("hnuFileName").textContent=f.name+" · "+Math.ceil(f.size/1024)+" KB";hnuShowPdf(URL.createObjectURL(f));hnuStatus("PDF selected. Preview check करके Save Notes दबाएँ।");});
hnu("hnuPdfLink")?.addEventListener("input",()=>{const v=hnu("hnuPdfLink").value.trim();if(/^https:\/\//i.test(v)){hnuCurrentPdfUrl=v;hnuShowPdf(hnuPreviewUrl(v));}});
hnu("hnuSavedList")?.addEventListener("click",async e=>{const b=e.target.closest("[data-hnu-action]");if(!b)return;const id=b.dataset.hnuId,action=b.dataset.hnuAction;try{const d=await hnuLoadOne(id);if(!d)return;if(action==="edit"){if(!deOwnsContent(d)){deNoPermission();return;}hnuEditingId=id;hnu("hnuBranch").value=d.branch||"";hnu("hnuBranch").dispatchEvent(new Event("change"));hnu("hnuSemester").value=d.semester||"";hnu("hnuSemester").dispatchEvent(new Event("change"));hnu("hnuSubject").value=d.subject||"";hnu("hnuTitle").value=d.title||"";hnuCurrentPdfUrl=d.pdfUrl||d.pdfLink||"";hnuCurrentStoragePath=d.storagePath||"";hnuSelectedFile=null;hnu("hnuFile").value="";hnu("hnuPdfLink").value=hnuCurrentPdfUrl;const mode=d.sourceType==="pdf-link"?"link":"file";document.querySelector(`input[name="hnuMode"][value="${mode}"]`).checked=true;hnuSetMode(mode);hnuShowPdf(hnuPreviewUrl(hnuCurrentPdfUrl));hnuStatus("Editing saved PDF note. Save to update this record.");window.scrollTo({top:0,behavior:"smooth"});}else if(action==="delete"){if(!deOwnsContent(d)){deNoPermission();return;}if(!confirm("Delete this PDF notes record permanently?"))return;await remove(ref(db,"uploadedNotes/"+id));if(d.storagePath){try{await deleteObject(storageRef(storage,d.storagePath));}catch(cleanupError){console.warn("PDF Storage delete skipped",cleanupError);}}if(hnuEditingId===id){hnuEditingId=null;hnuCurrentPdfUrl="";hnuCurrentStoragePath="";}hnuStatus("Notes deleted.");await hnuLoadSaved();}}catch(err){console.error(err);hnuStatus(err.message||"Action failed.",true);if(b)b.disabled=false;}});
hnuLoadSaved();

/* Branch Material uploader: hide completed subject/category combinations and provide searchable library. */
let bmSelectedFile=null,bmCurrentPdfUrl="",bmCurrentStoragePath="",bmEditingId=null,bmAllRows=[];
const bm=$=>document.getElementById($);
const bmCategories=["Notes","Book","Practical File","Question Bank / Solved Question Paper"];
function bmCategory(v){const x=String(v||"").toLowerCase().replace(/[._-]+/g," ").trim();if(/practical|pra\s*file/.test(x))return "Practical File";if(/book/.test(x))return "Book";if(/question|important|imp\s*que|solved|pyq/.test(x))return "Question Bank / Solved Question Paper";return "Notes";}
function bmStatus(msg,error=false){const el=bm("bmStatus");if(el){el.textContent=msg;el.style.color=error?"#b91c1c":"#1d4ed8";}}
function bmMode(){return document.querySelector('input[name="bmMode"]:checked')?.value||"file";}
function bmValidLink(v){try{return new URL(v).protocol==="https:";}catch(_){return false;}}
function bmPreviewUrl(v){try{const u=new URL(v),m=u.pathname.match(/\/file\/d\/([^/]+)/)||u.pathname.match(/\/document\/d\/([^/]+)/);const id=m?.[1]||u.searchParams.get("id");return id&&/(drive\.google\.com|docs\.google\.com)$/i.test(u.hostname)?`https://drive.google.com/file/d/${id}/preview`:v;}catch(_){return v;}}
function bmSetMode(){const m=bmMode();bm("bmFilePanel")?.classList.toggle("bm-hidden",m!=="file");bm("bmLinkPanel")?.classList.toggle("bm-hidden",m!=="link");}
function bmPopulateBranches(){const target=bm("bmBranch"),source=bm("hnuBranch");if(!target)return;const old=target.value;const values=new Map();if(source)[...source.options].filter(o=>o.value).forEach(o=>values.set(o.value,o.textContent.trim()||o.value));["Architectural Assistantship", "Glass & Ceramics Engineering", "Chemical Technology (Fertilizer)", "Chemical Technology (Rubber & Plastic)", "Civil Engineering (Environmental & Pollution Control)", "Dairy Engineering", "Electrical Engineering (Industrial Control)", "Electronics Engineering (Modern Consumer Electronics Appliances)", "Electronics Engineering (Advanced Microprocessor & Interface)", "Electronics Engineering (Micro Electronics)", "Electrical & Electronics Engineering", "Leather Technology Footwear (Computer Aided Shoe Design)", "Instrumentation & Control Engineering", "Leather Technology (Tanning)", "Mechanical Engineering (Automobile)", "Mechanical Engineering (Computer Aided Design)", "Mechanical Engineering (Production)", "Mechanical Engineering (Refrigeration & Air Conditioning)", "Paint Technology", "Mechanical Engineering (Repair & Maintenance)", "Textile Chemistry", "Textile Technology", "Chemical Engineering", "Chemical Engineering (Petro Chemical)", "Plastic Mould Technology", "Electronics & Communication Engineering", "Carpet Technology", "Food Technology", "Paper & Pulp Technology", "Textile Engineering", "Mining Engineering", "Civil and Environment. Engineering", "Communication and Computer Networking", "Renewable Energy", "Printing Technology"].forEach(x=>{if(!values.has(x))values.set(x,x);});target.innerHTML='<option value="">Select Branch</option>'+[...values.entries()].map(([v,t])=>`<option value="${escapeHTML(v)}">${escapeHTML(t)}</option>`).join("");if([...target.options].some(o=>o.value===old))target.value=old;bmPopulateSubjects();}
function bmTaken(branch,sem,subject,category){return bmAllRows.some(([id,v])=>id!==bmEditingId&&v&&v.status!=="deleted"&&String(v.branch||"").trim()===branch&&String(v.semester||"").trim()===sem&&String(v.subject||v.title||"").trim().toLowerCase()===subject.trim().toLowerCase()&&bmCategory(v.materialType||v.materialCategory||v.category)===category);}
function bmRefreshCategories(){const branch=bm("bmBranch")?.value||"",sem=bm("bmSemester")?.value||"",subject=bm("bmSubject")?.value||"",sel=bm("bmMaterialType");if(!sel)return;const old=sel.value;const available=bmCategories.filter(c=>!branch||!sem||!subject||subject==="__OTHER__"||!bmTaken(branch,sem,subject,c));sel.innerHTML=available.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");if(available.includes(old))sel.value=old;else if(available.length)sel.value=available[0];if(!available.length)bmStatus("इस Subject की सभी Categories upload हो चुकी हैं। दूसरे Subject का चयन करें।");}
function bmPopulateSubjects(){const branch=bm("bmBranch")?.value||"",sem=bm("bmSemester")?.value||"",sel=bm("bmSubject");if(!sel)return;let list=[];try{if(typeof window.__deGetMasterSubjects==="function")list=window.__deGetMasterSubjects(branch,sem)||[];}catch(e){console.warn(e);}if(!list.length&&branch&&sem){const hBranch=bm("hnuBranch"),hSem=bm("hnuSemester"),hSub=bm("hnuSubject");if(hBranch&&hSem&&hSub){hBranch.value=branch;hSem.value=sem;hSem.dispatchEvent(new Event("change"));list=[...hSub.options].map(o=>o.value).filter(Boolean);}}
 const old=sel.value;list=list.filter(subject=>bmCategories.some(c=>!bmTaken(branch,sem,String(subject),c)));sel.innerHTML='<option value="">Select Subject (only pending subjects)</option>'+list.map(x=>`<option value="${escapeHTML(x)}">${escapeHTML(x)}</option>`).join("")+'<option value="__OTHER__">Other (Add New Subject)</option>';if(list.includes(old))sel.value=old;bm("bmOtherWrap")?.classList.toggle("bm-hidden",sel.value!=="__OTHER__");bmRefreshCategories();}
function bmReset(){bmEditingId=null;bmSelectedFile=null;bmCurrentPdfUrl="";bmCurrentStoragePath="";if(bm("bmFile"))bm("bmFile").value="";if(bm("bmLink"))bm("bmLink").value="";if(bm("bmOtherSubject"))bm("bmOtherSubject").value="";if(bm("bmSubject"))bm("bmSubject").value="";bm("bmOtherWrap")?.classList.add("bm-hidden");bm("bmPreview").src="about:blank";const fileRadio=document.querySelector('input[name="bmMode"][value="file"]');if(fileRadio)fileRadio.checked=true;bmSetMode();bmPopulateSubjects();bmStatus("Form cleared. Branch and semester selection preserved.");}
async function bmSave(){if(!auth.currentUser){bmStatus("Please login again before saving.",true);return;}const branch=bm("bmBranch")?.value||"",semester=bm("bmSemester")?.value||"",chosen=bm("bmSubject")?.value||"",subject=chosen==="__OTHER__"?(bm("bmOtherSubject")?.value||"").trim():chosen;const materialType=bmCategory(bm("bmMaterialType")?.value||"Notes"),mode=bmMode(),file=bmSelectedFile,link=(bm("bmLink")?.value||"").trim(),btn=bm("bmSave");if(!branch||!semester||!subject){bmStatus("Branch, Semester और Subject चुनना जरूरी है।",true);return;}if(bmTaken(branch,semester,subject,materialType)){bmStatus("इस Subject की यह Category पहले से upload है। दूसरी Category चुनें।",true);return;}if(mode==="file"&&!file&&!bmCurrentPdfUrl){bmStatus("Please select a PDF file.",true);return;}if(mode==="link"&&!bmValidLink(link)){bmStatus("Valid HTTPS PDF link डालें।",true);return;}if(file&&(file.type!=="application/pdf"&&!/\.pdf$/i.test(file.name))){bmStatus("Only PDF files are allowed.",true);return;}if(file&&file.size>25*1024*1024){bmStatus("PDF size 25 MB से कम रखें।",true);return;}btn.disabled=true;btn.textContent="Saving...";try{let pdfUrl=mode==="link"?link:bmCurrentPdfUrl,storagePath=mode==="link"?"":bmCurrentStoragePath;if(mode==="file"&&file){bmStatus("PDF Firebase Storage पर upload हो रही है...");const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");storagePath=`branchMaterialsPDFs/${auth.currentUser.uid}/${Date.now()}_${safe}`;const fr=storageRef(storage,storagePath);await uploadBytes(fr,file,{contentType:"application/pdf",customMetadata:{uploadedBy:auth.currentUser.uid}});pdfUrl=await getDownloadURL(fr);}if(!pdfUrl)throw Error("PDF file या link उपलब्ध नहीं है।");const now=Date.now(),data={title:subject,branch,category:branch,materialType,materialCategory:materialType,semester,subject,pdfUrl,pdfLink:pdfUrl,storagePath,sourceType:mode==="file"?"pdf-file":"pdf-link",fileName:mode==="file"?(file?.name||"material.pdf"):"",contentType:"application/pdf",status:"published",updatedAt:now,updatedBy:auth.currentUser.uid};let id=bmEditingId;if(id){const r=ref(db,"branchMaterials/"+id),snap=await get(r),old=snap.val();if(!old||!deOwnsContent(old))throw Error("Only creator Admin or Founder can edit this material.");Object.assign(data,{id,createdAt:old.createdAt||now,createdBy:old.createdBy||auth.currentUser.uid,createdByEmail:old.createdByEmail||auth.currentUser.email||""});await update(r,data);}else{const r=push(ref(db,"branchMaterials"));id=r.key;Object.assign(data,{id,createdAt:now,createdBy:auth.currentUser.uid,createdByEmail:auth.currentUser.email||""});await set(r,data);}bmEditingId=null;bmCurrentPdfUrl=pdfUrl;bmCurrentStoragePath=storagePath;bm("bmPreview").src=bmPreviewUrl(pdfUrl);bmStatus("Branch Material successfully Firebase में save हो गया।");await bmLoadSaved();bmPopulateSubjects();}catch(e){console.error("Branch material save error",e);bmStatus(e.message||"Save failed. Firebase Storage/Database Rules check करें.",true);}finally{btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-cloud-arrow-up"></i> Save Material';}}
function bmRenderRows(rows){const box=bm("bmSavedList");if(!box)return;bm("bmCount").textContent=`(${rows.length} / ${bmAllRows.length})`;if(!rows.length){box.innerHTML='<div style="padding:20px;color:#64748b">No matching branch materials found.</div>';return;}box.innerHTML=rows.map(([id,v])=>`<div class="bm-row"><div><b>${escapeHTML(v.subject||v.title||"Branch Material")}</b><small>${escapeHTML(v.branch||"")} · Semester ${escapeHTML(v.semester||"")} · ${escapeHTML(bmCategory(v.materialType||v.materialCategory||v.category))} · ${escapeHTML(v.fileName||v.sourceType||"PDF")}${deOwnsContent(v)?"":" · Read only"}</small></div><div class="bm-row-actions"><a class="bm-btn bm-light" href="${escapeHTML(v.pdfUrl||v.pdfLink||"#")}" target="_blank" rel="noopener">Open PDF</a>${deOwnsContent(v)?`<button class="bm-btn bm-light" data-bm-edit="${id}">Edit</button><button class="bm-btn bm-danger" data-bm-delete="${id}">Delete</button>`:""}</div></div>`).join("");}
function bmSearch(){const q=(bm("bmSearchInput")?.value||"").trim().toLowerCase();const rows=bmAllRows.filter(([id,v])=>{const hay=[v.branch,v.semester,v.subject,v.title,v.materialType,v.materialCategory,v.category,v.fileName,v.sourceType].join(" ").toLowerCase();return !q||hay.includes(q);});bmRenderRows(rows);}
async function bmLoadSaved(){const box=bm("bmSavedList");if(!box)return;if(!auth.currentUser){box.textContent="Please login to view saved materials.";return;}box.innerHTML="Loading saved materials...";try{const snap=await get(ref(db,"branchMaterials"));bmAllRows=Object.entries(snap.val()||{}).filter(([,v])=>v&&v.status!=="deleted").sort((a,b)=>Number(b[1].updatedAt||b[1].createdAt||0)-Number(a[1].updatedAt||a[1].createdAt||0));bmSearch();bmPopulateSubjects();}catch(e){console.error(e);box.textContent="Unable to load. Check Firebase Rules for /branchMaterials.";}}
async function bmLoadOne(id){return (await get(ref(db,"branchMaterials/"+id))).val();}
bm("bmBranch")?.addEventListener("change",bmPopulateSubjects);bm("bmSemester")?.addEventListener("change",bmPopulateSubjects);bm("bmSubject")?.addEventListener("change",()=>{bm("bmOtherWrap")?.classList.toggle("bm-hidden",bm("bmSubject").value!=="__OTHER__");bmRefreshCategories();});bm("bmMaterialType")?.addEventListener("change",()=>{});
document.querySelectorAll('input[name="bmMode"]').forEach(r=>r.addEventListener("change",bmSetMode));bmSetMode();
bm("bmFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;if((f.type!=="application/pdf"&&!/\.pdf$/i.test(f.name))||f.size>25*1024*1024){bmStatus("Only PDF files up to 25 MB are allowed.",true);e.target.value="";return;}bmSelectedFile=f;bm("bmPreview").src=URL.createObjectURL(f);bmStatus("PDF selected. Preview check करके Save Material दबाएँ.");});
bm("bmLink")?.addEventListener("input",()=>{const v=bm("bmLink").value.trim();if(bmValidLink(v))bm("bmPreview").src=bmPreviewUrl(v);});
bm("bmSave")?.addEventListener("click",bmSave);bm("bmClear")?.addEventListener("click",bmReset);bm("bmRefresh")?.addEventListener("click",bmLoadSaved);
bm("bmSearchBtn")?.addEventListener("click",bmSearch);bm("bmSearchClear")?.addEventListener("click",()=>{bm("bmSearchInput").value="";bmSearch();});bm("bmSearchInput")?.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();bmSearch();}});
bm("bmSavedList")?.addEventListener("click",async e=>{const edit=e.target.closest("[data-bm-edit]"),del=e.target.closest("[data-bm-delete]");const id=(edit||del)?.dataset.bmEdit||(del?.dataset.bmDelete);if(!id)return;try{const d=await bmLoadOne(id);if(!d)return;if(!deOwnsContent(d)){deNoPermission();return;}if(edit){bmEditingId=id;bmPopulateBranches();bm("bmBranch").value=d.branch||"";bm("bmSemester").value=d.semester||"";bm("bmSubject").innerHTML=`<option value="${escapeHTML(d.subject||"")}">${escapeHTML(d.subject||"")}</option>`;bm("bmSubject").value=d.subject||"";bm("bmOtherWrap")?.classList.add("bm-hidden");bmRefreshCategories();bm("bmMaterialType").value=bmCategory(d.materialType||d.materialCategory||d.category);bmCurrentPdfUrl=d.pdfUrl||d.pdfLink||"";bmCurrentStoragePath=d.storagePath||"";bmSelectedFile=null;bm("bmFile").value="";bm("bmLink").value=bmCurrentPdfUrl;const mode=d.sourceType==="pdf-link"?"link":"file";document.querySelector(`input[name="bmMode"][value="${mode}"]`).checked=true;bmSetMode();bm("bmPreview").src=bmPreviewUrl(bmCurrentPdfUrl);bmStatus("Editing saved material. Save to update this record.");window.scrollTo({top:0,behavior:"smooth"});}else if(del){if(!confirm("Delete this branch material permanently?"))return;await remove(ref(db,"branchMaterials/"+id));if(d.storagePath){try{await deleteObject(storageRef(storage,d.storagePath));}catch(x){console.warn("Storage cleanup skipped",x);}}bmStatus("Branch material deleted.");await bmLoadSaved();}}catch(err){console.error(err);bmStatus(err.message||"Action failed.",true);}});

// Branch Material tabs: Semester, Syllabus and WhatsApp
const bmBranchNames=()=>[...bm("bmBranch").options].filter(o=>o.value).map(o=>({value:o.value,label:o.textContent.trim()}));
function bmFillExtraBranches(){const opts=bmBranchNames().map(x=>`<option value="${escapeHTML(x.value)}">${escapeHTML(x.label)}</option>`).join("");["bsyBranch"].forEach(id=>{const el=bm(id);if(el)el.innerHTML='<option value="">Select Branch</option>'+opts;});}
function bmShowTab(tab){["semester","syllabus","whatsapp"].forEach(k=>{bm("bm"+(k==="whatsapp"?"WhatsApp":k[0].toUpperCase()+k.slice(1))+"Panel")?.classList.toggle("bm-hidden",k!==tab);document.querySelector(`[data-bm-tab="${k}"]`)?.classList.toggle("active",k===tab);});bm("bmSavedMaterialsCard")?.classList.toggle("bm-hidden",tab!=="semester");}
document.querySelectorAll("[data-bm-tab]").forEach(b=>b.addEventListener("click",()=>bmShowTab(b.dataset.bmTab)));
const bmExtraUrl=v=>{try{return new URL(v).protocol==="https:";}catch(_){return false;}};
let bsyBulkRecords=[];
function bsyCleanText(v){return String(v||"").replace(/\s+/g," ").trim();}
function bsyLinkFromCell(cell){const a=cell?.querySelector("a[href]");return a?.href||"";}
function bsyParseHtml(){const file=bm("bsyBulkHtml")?.files?.[0],preview=bm("bsyBulkPreview"),save=bm("bsyBulkSave");bsyBulkRecords=[];if(save)save.disabled=true;if(!file){if(preview)preview.textContent="पहले HTML file चुनें।";return;}const reader=new FileReader();reader.onload=()=>{try{const doc=new DOMParser().parseFromString(String(reader.result||""),"text/html");let rows=[];
 // Preferred import format: <tr data-branch="..." data-year2="..." data-year3="...">.
 doc.querySelectorAll("tr[data-branch]").forEach(tr=>rows.push({branch:bsyCleanText(tr.dataset.branch),year2:tr.dataset.year2||"",year3:tr.dataset.year3||""}));
 // Standard HTML table: branch name in column 2, year-2/year-3 links in columns 3 and 4.
 if(!rows.length)doc.querySelectorAll("table tr").forEach(tr=>{const cells=[...tr.querySelectorAll("th,td")];if(cells.length<3)return;const branch=bsyCleanText(cells[1]?.textContent);if(!branch||/branch\s*name/i.test(branch))return;const links=cells.slice(2).flatMap(c=>[...c.querySelectorAll("a[href]")].map(a=>({href:a.href,label:bsyCleanText(a.textContent)})));let year2="",year3="";links.forEach(x=>{if(/2nd\s*\+\s*3rd|combined|joint|संयुक्त/i.test(x.label)){year2=x.href;year3=x.href;}else if(/2nd\s*year/i.test(x.label))year2=x.href;else if(/3rd\s*year|final\s*year/i.test(x.label))year3=x.href;});if(!year2&&!year3&&links.length){year2=links[0].href;if(links[1])year3=links[1].href;}if(year2||year3)rows.push({branch,year2,year3});});
 // Also accept a compact JSON payload embedded in the uploaded HTML.
 const payload=doc.querySelector('#bteup-syllabus-data[type="application/json"]');if(payload){const data=JSON.parse(payload.textContent||'{}');if(Array.isArray(data.branches))rows=data.branches.map(x=>({branch:bsyCleanText(x.branch),year2:x.year2||"",year3:x.year3||""}));}
 const seen=new Set();bsyBulkRecords=rows.filter(x=>x.branch&&!seen.has(x.branch.toLowerCase())&&((x.year2&&bmExtraUrl(x.year2))||(x.year3&&bmExtraUrl(x.year3)))).map(x=>{seen.add(x.branch.toLowerCase());return x;});
 if(!bsyBulkRecords.length)throw new Error("इस HTML में Branch-wise syllabus table नहीं मिला। Table में Branch Name, 2nd Year और 3rd Year PDF links होने चाहिए।");
 const common=(bm('bsyCommonLink')?.value||'').trim();if(!bmExtraUrl(common))throw new Error('Common 1st Year PDF का valid HTTPS link डालें।');
 const links=bsyBulkRecords.reduce((n,x)=>n+(x.year2?1:0)+(x.year3?1:0),0);preview.innerHTML=`<div style="padding:12px;border:1px solid #bbf7d0;background:#f0fdf4;border-radius:12px"><b style="color:#166534">${bsyBulkRecords.length} Branches पढ़ी गईं · ${links} Year-wise PDF links मिले</b><div style="margin-top:6px">1st Year: Common (सभी branches) · 2nd Year: Semester 3–4 · 3rd Year: Semester 5–6</div><div style="max-height:230px;overflow:auto;margin-top:9px">${bsyBulkRecords.map(x=>`<div style="padding:6px 0;border-top:1px solid #dcfce7"><b>${escapeHTML(x.branch)}</b><br><span style="color:#64748b">2nd Year: ${x.year2?'Available':'Not found'} · 3rd Year: ${x.year3?'Available':'Not found'}${x.year2&&x.year3&&x.year2===x.year3?' · Combined PDF':''}</span></div>`).join('')}</div></div>`;save.disabled=false;
 }catch(e){preview.textContent=e.message||'HTML read failed';save.disabled=true;}};reader.onerror=()=>{preview.textContent='HTML file पढ़ने में समस्या हुई।';};reader.readAsText(file);}
async function bsySaveBulk(){if(!auth.currentUser){bm('bsyBulkPreview').textContent='Please login before saving.';return;}if(!bsyBulkRecords.length){bsyParseHtml();return;}const common=(bm('bsyCommonLink')?.value||'').trim();if(!bmExtraUrl(common)){alert('Valid Common 1st Year PDF link डालें।');return;}if(!confirm(`${bsyBulkRecords.length} branches और Common 1st Year syllabus Firebase में save/overwrite करें?`))return;const btn=bm('bsyBulkSave'),preview=bm('bsyBulkPreview');btn.disabled=true;let count=0;const now=Date.now();try{
 const writes=[];const commonData={branch:'Common',branchName:'All Branches',link:common,url:common,type:'syllabus',year:1,yearLabel:'1st Year',common:true,semesterRange:'1-2',status:'published',updatedAt:now,updatedBy:auth.currentUser.uid,createdBy:auth.currentUser.uid,createdByEmail:auth.currentUser.email||''};writes.push(set(ref(db,'branchSyllabus/Common_1'),commonData));
 for(const row of bsyBulkRecords){for(const [year,link] of [[2,row.year2],[3,row.year3]]){if(!link)continue;const node=`${row.branch.replace(/[.#$\[\]/]/g,'_')}_${year}`,data={branch:row.branch,branchName:row.branch,link,url:link,type:'syllabus',year,yearLabel:year===2?'2nd Year':'3rd Year',semesterRange:year===2?'3-4':'5-6',combined:!!(row.year2&&row.year3&&row.year2===row.year3),status:'published',updatedAt:now,updatedBy:auth.currentUser.uid,createdBy:auth.currentUser.uid,createdByEmail:auth.currentUser.email||''};writes.push(set(ref(db,`branchSyllabus/${node}`),data));}}
 await Promise.all(writes);count=writes.length;preview.innerHTML=`<div style="padding:13px;border:1px solid #bbf7d0;background:#f0fdf4;border-radius:12px;color:#166534"><b>Successfully saved!</b><br>${bsyBulkRecords.length} branches processed · ${count} Firebase records saved (including Common 1st Year).<br>2nd Year = 3rd & 4th Semester · 3rd Year = 5th & 6th Semester.</div>`;await bmLoadExtra('syllabus');
 }catch(e){console.error('Bulk syllabus save failed',e);preview.textContent='Save failed: '+(e.message||e)+' — Firebase Rules में /branchSyllabus write permission check करें.';}finally{btn.disabled=false;}}
bm('bsyParse')?.addEventListener('click',bsyParseHtml);bm('bsyBulkSave')?.addEventListener('click',bsySaveBulk);bm('bsyBulkHtml')?.addEventListener('change',()=>{bsyBulkRecords=[];bm('bsyBulkSave').disabled=true;bm('bsyBulkPreview').textContent='HTML file ready. Read HTML & Preview दबाएँ।';});
let bwaBulkRecords=[];
function bwaParseHtml(){const file=bm("bwaBulkHtml")?.files?.[0],preview=bm("bwaBulkPreview"),save=bm("bwaBulkSave");bwaBulkRecords=[];if(save)save.disabled=true;if(!file){if(preview)preview.textContent="पहले HTML file चुनें।";return;}const reader=new FileReader();reader.onload=()=>{try{const doc=new DOMParser().parseFromString(String(reader.result||""),"text/html");let rows=[];
 doc.querySelectorAll("tr[data-group]").forEach(tr=>rows.push({groupName:bsyCleanText(tr.dataset.group),link:tr.dataset.link||"",imageUrl:tr.dataset.image||""}));
 if(!rows.length)doc.querySelectorAll("table tr").forEach(tr=>{const cells=[...tr.querySelectorAll("th,td")];if(cells.length<3)return;const groupName=bsyCleanText(cells[1]?.textContent);if(!groupName||/group\s*name/i.test(groupName))return;const join=cells[2]?.querySelector("a[href]");const image=cells[3]?.querySelector("a[href],img[src]");const link=join?.href||"";const imageUrl=image?.href||image?.src||"";if(link)rows.push({groupName,link,imageUrl});});
 const payload=doc.querySelector('#diploma-whatsapp-groups-data[type="application/json"]');if(payload){const data=JSON.parse(payload.textContent||"{}");if(Array.isArray(data.groups))rows=data.groups.map(x=>({groupName:bsyCleanText(x.groupName||x.name),link:x.link||x.joinLink||"",imageUrl:x.imageUrl||x.image||""}));}
 const seen=new Set();bwaBulkRecords=rows.filter(x=>x.groupName&&bmExtraUrl(x.link)&&(!x.imageUrl||bmExtraUrl(x.imageUrl))&&!seen.has(x.groupName.toLowerCase())&&seen.add(x.groupName.toLowerCase()));
 if(!bwaBulkRecords.length)throw new Error("इस HTML में Group Name और WhatsApp Join Link नहीं मिले।");
 preview.innerHTML=`<div style="padding:12px;border:1px solid #bbf7d0;background:#f0fdf4;border-radius:12px"><b style="color:#166534">${bwaBulkRecords.length} WhatsApp Groups पढ़े गए</b><div style="max-height:280px;overflow:auto;margin-top:9px">${bwaBulkRecords.map(x=>`<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #dcfce7">${x.imageUrl?`<img src="${escapeHTML(x.imageUrl)}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:9px">`:''}<div><b>${escapeHTML(x.groupName)}</b><br><a href="${escapeHTML(x.link)}" target="_blank" rel="noopener">Test Join Link</a><small style="display:block;color:#64748b">Image: ${x.imageUrl?'Available':'Not provided'}</small></div></div>`).join('')}</div></div>`;save.disabled=false;
 }catch(e){preview.textContent=e.message||"HTML read failed";save.disabled=true;}};reader.onerror=()=>{preview.textContent="HTML file पढ़ने में समस्या हुई।";};reader.readAsText(file);}
async function bwaSaveBulk(){const preview=bm("bwaBulkPreview"),btn=bm("bwaBulkSave");if(!auth.currentUser){preview.textContent="Please login before saving.";return;}if(!bwaBulkRecords.length){bwaParseHtml();return;}if(!confirm(`${bwaBulkRecords.length} WhatsApp Groups Firebase में save/update करें?`))return;btn.disabled=true;const now=Date.now();try{const writes=bwaBulkRecords.map(x=>{const node=x.groupName.replace(/[.#$\[\]/]/g,"_");const data={branch:x.groupName,branchName:x.groupName,groupName:x.groupName,link:x.link,url:x.link,imageUrl:x.imageUrl||"",image:x.imageUrl||"",type:"whatsapp",status:"published",updatedAt:now,updatedBy:auth.currentUser.uid,createdBy:auth.currentUser.uid,createdByEmail:auth.currentUser.email||""};return set(ref(db,`branchWhatsApp/${node}`),data);});await Promise.all(writes);preview.innerHTML=`<div style="padding:13px;border:1px solid #bbf7d0;background:#f0fdf4;border-radius:12px;color:#166534"><b>Successfully saved!</b><br>${bwaBulkRecords.length} WhatsApp Groups Firebase में save/update हुए।</div>`;await bmLoadExtra("whatsapp");}catch(e){console.error("Bulk WhatsApp save failed",e);preview.textContent="Save failed: "+(e.message||e)+" — Firebase Rules में /branchWhatsApp write permission check करें.";}finally{btn.disabled=false;}}
bm("bwaParse")?.addEventListener("click",bwaParseHtml);bm("bwaBulkSave")?.addEventListener("click",bwaSaveBulk);bm("bwaBulkHtml")?.addEventListener("change",()=>{bwaBulkRecords=[];bm("bwaBulkSave").disabled=true;bm("bwaBulkPreview").textContent="HTML file ready. Read HTML & Preview दबाएँ।";});
async function bmSaveExtra(kind){const branch=bm(kind==="syllabus"?"bsyBranch":"bwaBranch")?.value?.trim()||"",link=(bm(kind==="syllabus"?"bsyLink":"bwaLink")?.value||"").trim(),year=bm("bsyYear")?.value||"",status=bm(kind==="syllabus"?"bsyStatus":"bwaStatus");const say=(m,err=false)=>{if(status){status.textContent=m;status.style.color=err?"#b91c1c":"#1d4ed8";}};if(!auth.currentUser){say("Please login before saving.",true);return;}if(!branch||!link||(kind==="syllabus"&&!year)){say(kind==="syllabus"?"Branch, Year और Syllabus Link भरें।":"Branch और WhatsApp Link भरें।",true);return;}if(!bmExtraUrl(link)){say("Valid HTTPS link डालें।",true);return;}if(kind==="whatsapp"&&(bm("bwaImage")?.value||"").trim()&&!bmExtraUrl(bm("bwaImage").value.trim())){say("Group Image का valid HTTPS URL डालें।",true);return;}const path=kind==="syllabus"?"branchSyllabus":"branchWhatsApp",node=kind==="syllabus"?`${branch.replace(/[.#$\[\]/]/g,"_")}_${year}`:branch.replace(/[.#$\[\]/]/g,"_"),now=Date.now(),imageUrl=kind==="whatsapp"?(bm("bwaImage")?.value||"").trim():"",data={branch,link,url:link,type:kind,status:"published",updatedAt:now,updatedBy:auth.currentUser.uid,createdBy:auth.currentUser.uid,createdByEmail:auth.currentUser.email||""};if(kind==="whatsapp")Object.assign(data,{groupName:branch,imageUrl,image:imageUrl});if(kind==="syllabus")Object.assign(data,{year:Number(year),yearLabel:year+(["th","st","nd","rd"][Number(year)]||"th")+" Year"});try{await set(ref(db,`${path}/${node}`),data);say(kind==="syllabus"?"Syllabus link Firebase में save हो गया।":"WhatsApp link Firebase में save हो गया।");bm(kind==="syllabus"?"bsyLink":"bwaLink").value="";if(kind==="whatsapp")bm("bwaImage").value="";await bmLoadExtra(kind);}catch(e){console.error(e);say(e.message||"Firebase में save नहीं हुआ। Database Rules जाँचें।",true);}}
async function bmLoadExtra(kind){const path=kind==="syllabus"?"branchSyllabus":"branchWhatsApp",box=bm(kind==="syllabus"?"bsySavedList":"bwaSavedList");if(!box||!auth.currentUser)return;try{const snap=await get(ref(db,path)),rows=Object.entries(snap.val()||{});box.innerHTML=rows.length?rows.map(([id,v])=>`<div class="bm-row"><div style="display:flex;gap:10px;align-items:center">${kind==="whatsapp"&&(v.imageUrl||v.image)?`<img src="${escapeHTML(v.imageUrl||v.image)}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:9px">`:''}<div><b>${escapeHTML(v.groupName||v.branch||"")}${kind==="syllabus"?" · "+escapeHTML(v.yearLabel||("Year "+v.year)):" · WhatsApp"}</b><small>${escapeHTML(v.link||v.url||"")}</small></div></div><div class="bm-row-actions"><a class="bm-btn bm-light" href="${escapeHTML(v.link||v.url||"#")}" target="_blank" rel="noopener">Open Link</a><button type="button" class="bm-btn bm-danger" data-bm-extra-delete="${escapeHTML(id)}" data-kind="${kind}">Delete</button></div></div>`).join(""):`<small style="color:#64748b">No ${kind} links saved yet.</small>`;}catch(e){box.textContent="Unable to load saved links. Check Firebase Rules.";}}
bm("bsySave")?.addEventListener("click",()=>bmSaveExtra("syllabus"));bm("bwaSave")?.addEventListener("click",()=>bmSaveExtra("whatsapp"));bm("bsyClear")?.addEventListener("click",()=>{bm("bsyYear").value="";bm("bsyLink").value="";});bm("bwaClear")?.addEventListener("click",()=>{bm("bwaBranch").value="";bm("bwaLink").value="";bm("bwaImage").value="";});
[bm("bsySavedList"),bm("bwaSavedList")].forEach(box=>box?.addEventListener("click",async e=>{const b=e.target.closest("[data-bm-extra-delete]");if(!b||!confirm("Delete this link?"))return;try{const path=b.dataset.kind==="syllabus"?"branchSyllabus":"branchWhatsApp";await remove(ref(db,`${path}/${b.dataset.bmExtraDelete}`));await bmLoadExtra(b.dataset.kind);}catch(err){alert(err.message||"Delete failed");}}));
const bmOldPopulateBranches=bmPopulateBranches;bmPopulateBranches=function(){bmOldPopulateBranches();bmFillExtraBranches();};bmPopulateBranches();bmLoadExtra("syllabus");bmLoadExtra("whatsapp");

async function tsSaveTest(status){
  if(!auth.currentUser){tsToast("Please login again.");return;}
  if(!tsGeneratedTests.length && tsGeneratedTest?.questions?.length)tsGeneratedTests=[{unitTitle:tsGetValue("tsTopic"),topic:tsGetValue("tsTopic"),title:tsGetValue("tsTestTitle"),questions:tsGeneratedTest.questions}];
  if(!tsGeneratedTests.length){tsToast("पहले AUTO GENERATE करें.");return;}
  if(!tsGetValue("tsSubject")||!tsGetValue("tsSemester")||!tsGetValue("tsBranch")){tsToast("Category, Semester और Subject भरना जरूरी है.");return;}
  const hasUnitHeadings=tsGeneratedTests.some(g=>/^UNIT\s*[-–—:]?\s*(?:VI|IV|V|III|II|I|[1-6])\b/i.test(g.unitTitle||""));
  if(!hasUnitHeadings&&(!tsGetValue("tsTestTitle")||!tsGetValue("tsTopic"))){tsToast("Single unit के लिए Test Title और Unit/Topic Title भरें.");(!tsGetValue("tsTestTitle")?TS("tsTestTitle"):TS("tsTopic")).focus();return;}
  try{
    const saved=[];
    for(const g of tsGeneratedTests){
      const now=Date.now(),qs=g.questions,selectedCategory=tsGetValue("tsBranch")||"Common";
      const data={folderName:tsGetValue("tsFolderName")||g.subject||tsGetValue("tsSubject")||"General",category:g.category||selectedCategory,branch:g.category||selectedCategory,availableToAllBranches:(g.category||selectedCategory)==="Common",semester:g.semester||tsGetValue("tsSemester"),subject:g.subject||tsGetValue("tsSubject"),topic:g.topic||g.unitTitle||tsGetValue("tsTopic"),unit:g.unitTitle||"",title:g.title||tsGetValue("tsTestTitle"),durationMinutes:Number(TS("tsDuration").value)||30,marksPerQuestion:Number(TS("tsMarks").value)||1,negativeMark:Number(TS("tsNegative").value)||0,passPercentage:Number(TS("tsPassPercentage").value)||40,description:tsGetValue("tsDescription"),instructions:tsGetValue("tsInstructions"),questionCount:qs.length,questions:qs.map(q=>({id:q.id,question:q.question,options:q.options,answer:q.answer})),status,active:status==="published",createdAt:now,updatedAt:now,createdBy:auth.currentUser.uid||"",createdByEmail:auth.currentUser.email||"",updatedBy:auth.currentUser.uid||""};
      if(tsEditingId){const old=tsAllTests[tsEditingId];if(!old||!deOwnsContent(old)){deNoPermission();return;}data.createdAt=old.createdAt||now;data.createdBy=old.createdBy||auth.currentUser.uid||"";data.createdByEmail=old.createdByEmail||auth.currentUser.email||"";data.id=tsEditingId;data.slug=old.slug||tsSlugify(data.title)+"-"+tsEditingId.slice(-5);if(status==="published")data.publishedAt=now;await update(ref(db,"testSeries/"+tsEditingId),data);saved.push(data);tsEditingId=null;}else{const newRef=push(ref(db,"testSeries"));data.id=newRef.key;data.slug=tsSlugify(data.title)+"-"+newRef.key.slice(-5);if(status==="published")data.publishedAt=now;await set(newRef,data);saved.push(data);}
    }
    TS("tsGeneratedCode").textContent=JSON.stringify({savedCount:saved.length,tests:saved},null,2);
    tsToast(`${saved.length} unit test(s) ${status==="published"?"published":"draft में save"} हुए।`);await loadTestSeries(true);
  }catch(e){console.error("Test Series save error:",e);tsToast(tsDbError(e));}
}
async function loadTestSeries(force=false){
  if(!auth.currentUser)return;
  if(tsLoadedOnce&&!force){tsRenderList();return;}
  TS("tsTestsList").innerHTML='<div class="ts-empty"><i class="fa-solid fa-spinner fa-spin"></i> Loading tests...</div>';
  try{const snap=await get(ref(db,"testSeries"));tsAllTests=snap.val()||{};tsLoadedOnce=true;tsRenderList();}
  catch(e){console.error("Test Series read error:",e);TS("tsTestsList").innerHTML=`<div class="ts-empty">${tsEscape(tsDbError(e))}</div>`;}
}
function tsRenderList(){
  const entries=Object.entries(tsAllTests).sort((a,b)=>Number(b[1]?.createdAt||0)-Number(a[1]?.createdAt||0)),published=entries.filter(([,t])=>t.status==="published"&&t.active!==false).length;
  TS("tsTestCountInfo").innerHTML=`<b>${entries.length}</b> total · <b>${published}</b> published · <b>${entries.length-published}</b> draft`;
  if(!entries.length){TS("tsTestsList").innerHTML='<div class="ts-empty">No Test Series found.</div>';return;}
  TS("tsTestsList").innerHTML=`<div class="ts-table-wrap"><table class="ts-table"><thead><tr><th>Test</th><th>Branch</th><th>Semester</th><th>Questions</th><th>Status</th><th>Action</th></tr></thead><tbody>${entries.map(([id,t])=>`<tr><td><b>${tsEscape(t.title||"Untitled")}</b><div style="font-size:10px;color:#7a8495">${tsEscape(t.subject||"")} · ${tsEscape(t.topic||"")}</div></td><td>${tsEscape(t.branch||"-")}</td><td>${tsEscape(t.semester||"-")}</td><td>${Number(t.questionCount||t.questions?.length||0)}</td><td><span class="ts-badge ${t.status==="published"?"ts-badge-published":"ts-badge-draft"}">${t.status==="published"?"Published":"Draft"}</span></td><td><div class="ts-actions" style="margin:0">${deOwnsContent(t)?`<button class="ts-btn ts-btn-light" data-ts-action="edit" data-ts-id="${tsEscape(id)}" title="Edit"><i class="fa-solid fa-pen"></i></button><button class="ts-btn ts-btn-warning" data-ts-action="toggle" data-ts-id="${tsEscape(id)}" title="Publish / Unpublish"><i class="fa-solid ${t.status==="published"?"fa-eye-slash":"fa-rocket"}"></i></button><button class="ts-btn ts-btn-danger" data-ts-action="delete" data-ts-id="${tsEscape(id)}" title="Delete"><i class="fa-solid fa-trash"></i></button>`:`<span style="font-size:11px;color:#64748b">Read only</span>`}</div></td></tr>`).join("")}</tbody></table></div>`;
}
function tsOpenConfirm(title,msg,action){TS("tsModalTitle").textContent=title;TS("tsModalText").textContent=msg;window.__tsConfirmAction=action;TS("tsConfirmModal").classList.add("show");}
function tsCloseConfirm(){window.__tsConfirmAction=null;TS("tsConfirmModal").classList.remove("show");}
async function tsTogglePublish(id){
  const t=tsAllTests[id];if(!t)return;if(!deOwnsContent(t)){deNoPermission();return;}const publishing=t.status!=="published";
  tsOpenConfirm(publishing?"Publish Test?":"Unpublish Test?",publishing?"This test will become visible to students.":"This test will be hidden from students.",async()=>{
    try{await update(ref(db,"testSeries/"+id),{status:publishing?"published":"draft",active:publishing,updatedAt:Date.now(),...(publishing?{publishedAt:Date.now()}: {})});tsToast(publishing?"Test published.":"Test unpublished.");await loadTestSeries(true);}
    catch(e){tsToast(tsDbError(e));}
  });
}
async function tsDeleteTest(id){
  const t=tsAllTests[id];if(!t)return;if(!deOwnsContent(t)){deNoPermission();return;}
  tsOpenConfirm("Delete Test?",`"${t.title||"Untitled"}" permanently delete हो जाएगा. यह action वापस नहीं किया जा सकता।`,async()=>{
    try{await remove(ref(db,"testSeries/"+id));tsToast("Test deleted.");await loadTestSeries(true);}catch(e){tsToast(tsDbError(e));}
  });
}
function tsResetForm(){
  tsEditingId=null;
  ["tsFolderName","tsTestTitle","tsSubject","tsTopic","tsDescription","tsInstructions","tsMcqInput"].forEach(id=>{if(TS(id))TS(id).value="";});
  if(TS("tsBranch"))TS("tsBranch").value="Common";if(TS("tsSemester"))TS("tsSemester").value="";
  TS("tsDuration").value=30;TS("tsMarks").value=1;TS("tsNegative").value=0;TS("tsPassPercentage").value=40;tsGeneratedTest=null;tsGeneratedTests=[];TS("tsStats").classList.add("hidden");TS("tsPreview").innerHTML='<div class="ts-empty"><i class="fa-regular fa-rectangle-list"></i><p>Questions will appear here after Auto Create.</p></div>';TS("tsGeneratedCode").textContent="No test generated yet.";
}
TS("tsBulkParseBtn")?.addEventListener("click",tsParseBulkSubjects);
TS("tsBulkDraftBtn")?.addEventListener("click",async()=>{if(tsParseBulkSubjects())await tsSaveTest("draft");});
TS("tsBulkPublishBtn")?.addEventListener("click",async()=>{if(tsParseBulkSubjects())await tsSaveTest("published");});
TS("tsSampleBtn")?.addEventListener("click",()=>{TS("tsMcqInput").value=TS_SAMPLE;if(!tsGetValue("tsTestTitle"))TS("tsTestTitle").value="Physics MCQ – 10 Questions";if(!tsGetValue("tsFolderName"))TS("tsFolderName").value="Physics";if(!tsGetValue("tsSubject"))tsToast("पहले Branch, Semester और Subject चुनें; sample MCQs फिर generate करें।");if(!tsGetValue("tsTopic"))TS("tsTopic").value="Basic Physics";tsParseAndPreview();});
TS("tsParseBtn")?.addEventListener("click",tsParseAndPreview);TS("tsClearBtn")?.addEventListener("click",tsResetForm);TS("tsDraftBtn")?.addEventListener("click",()=>tsSaveTest("draft"));TS("tsPublishBtn")?.addEventListener("click",()=>tsSaveTest("published"));TS("tsRefreshBtn")?.addEventListener("click",()=>loadTestSeries(true));TS("tsRefreshTop")?.addEventListener("click",()=>loadTestSeries(true));
TS("tsCopyCodeBtn")?.addEventListener("click",async()=>{const text=TS("tsGeneratedCode").textContent;if(!text||text==="No test generated yet.")return tsToast("Generate a test first.");try{await navigator.clipboard.writeText(text);tsToast("Test data copied.");}catch(e){tsToast("Copy failed.");}});
TS("tsDownloadCodeBtn")?.addEventListener("click",()=>{const text=TS("tsGeneratedCode").textContent;if(!text||text==="No test generated yet.")return tsToast("Generate a test first.");const blob=new Blob([text],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(tsSlugify(tsGetValue("tsTestTitle"))||"test-series")+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);});
TS("tsLoadJsonBtn")?.addEventListener("click",()=>TS("tsJsonFileInput").click());TS("tsJsonFileInput")?.addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{tsFillForm(JSON.parse(await file.text()));tsToast("JSON test loaded successfully.");}catch(err){console.error(err);tsToast("Invalid JSON file.");}finally{e.target.value="";}});
TS("tsTestsList")?.addEventListener("click",e=>{const b=e.target.closest("[data-ts-action]");if(!b)return;const id=b.dataset.tsId;if(!deOwnsContent(tsAllTests[id])){deNoPermission();return;}if(b.dataset.tsAction==="edit"){tsEditingId=id;tsFillForm(tsAllTests[id]);}if(b.dataset.tsAction==="toggle")tsTogglePublish(id);if(b.dataset.tsAction==="delete")tsDeleteTest(id);});
["tsFolderName","tsTestTitle","tsBranch","tsSemester","tsSubject","tsTopic","tsDuration","tsMarks","tsNegative","tsPassPercentage","tsDescription","tsInstructions"].forEach(id=>TS(id)?.addEventListener("input",tsUpdateGeneratedCode));
TS("tsModalCancel")?.addEventListener("click",tsCloseConfirm);TS("tsModalConfirm")?.addEventListener("click",async()=>{const action=window.__tsConfirmAction;tsCloseConfirm();if(action)await action();});TS("tsConfirmModal")?.addEventListener("click",e=>{if(e.target.id==="tsConfirmModal")tsCloseConfirm();});


/* Course content management UI */

(function(){
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  let catalog={},items=[],bannerUrl="",editing=false,listener=null,couponRows=[];
  const root=()=>ref(courseDb,"courseCatalog");
  function notice(msg,type=""){const el=$("courseBuilderNotice");if(el){el.className="course-builder-notice "+type;el.textContent=msg;}}
  function allowed(){return typeof isCourseAllowed==="function"&&isCourseAllowed()&&!!courseAuth.currentUser;}
  function uploadFile(file,kind){return new Promise((resolve,reject)=>{if(!file)return resolve("");const data=new FormData();data.append("file",file);data.append("upload_preset",UPLOAD_PRESET);const resourceType=kind==="image"?"image":kind==="raw"?"raw":"auto";const endpoint=`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`;fetch(endpoint,{method:"POST",body:data}).then(async r=>{const d=await r.json();if(!r.ok||!d.secure_url)throw new Error(d.error?.message||"Upload failed. Check Cloudinary upload preset and allowed resource type.");resolve(d.secure_url);}).catch(reject);});}
  const SEMESTERS=["1st Semester","2nd Semester","3rd Semester","4th Semester","5th Semester","6th Semester"];
  function renderSemesterChoices(selected=[]){const box=$("courseSemesterChoices");if(!box)return;box.innerHTML=SEMESTERS.map(v=>`<label style="display:flex;align-items:center;gap:7px;padding:9px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;font-size:12px"><input type="checkbox" name="courseSemesterChoice" value="${v}" ${selected.includes(v)?"checked":""} style="width:auto;margin:0">${v}</label>`).join("");box.addEventListener("change",()=>{const choices=$("courseSubjectChoices");if(choices){const selectedMap={};choices.querySelectorAll("input[data-course-subject]:checked").forEach(ch=>(selectedMap[ch.dataset.semester]??=[]).push(ch.dataset.subject));renderCourseSubjectChoices(selectedMap);}});}
  function chosenSemesters(){return [...document.querySelectorAll('input[name="courseSemesterChoice"]:checked')].map(x=>x.value);}
  function renderCouponRows(rows=[]){
    const box=$("courseCouponsEditor");if(!box)return;
    const selectedRows=(Array.isArray(rows)?rows:[]).map(x=>({
      code:String(x.code||x.couponCode||"").trim().toUpperCase(),
      qrUrl:String(x.qrUrl||x.couponQrImage||x.couponPaymentQr||""),
      price:(x.price??x.couponPrice??x.newPrice??""),
      id:String(x.id||""),file:x.file||null,
      adminUid:String(x.adminUid||x.uid||""),adminName:String(x.adminName||x.name||""),
      discountPercent:Number(x.discountPercent||20),reward:Number(x.reward??x.adminRewardRupees??20),
      random:!!x.random
    })).filter(x=>x.code);
    const saved=Array.isArray(window.__deSavedCourseCoupons)?window.__deSavedCourseCoupons:[];
    const byCode=new Map();
    saved.forEach(x=>{const code=String(x.code||x.couponCode||"").trim().toUpperCase();if(code)byCode.set(code,{...x,code,qrUrl:String(x.qrUrl||x.couponQrUrl||x.couponQrImage||""),adminUid:String(x.uid||x.adminUid||""),adminName:String(x.name||x.adminName||"Admin"),price:x.price??"",random:!!x.random});});
    selectedRows.forEach(x=>{if(!byCode.has(x.code))byCode.set(x.code,{...x,name:x.adminName||"Random / Course Coupon",random:!!x.random});else byCode.set(x.code,{...byCode.get(x.code),...x,random:false});});
    const options=[...byCode.values()].sort((a,b)=>{
      if(a.random&&!b.random)return 1;if(!a.random&&b.random)return -1;return String(a.code).localeCompare(String(b.code));
    });
    const selectedCodes=new Set(selectedRows.map(x=>x.code));
    box.style.display="flex";box.style.gap="10px";box.style.overflowX="auto";box.style.overflowY="hidden";box.style.scrollSnapType="x mandatory";box.style.padding="8px 2px 14px";box.style.alignItems="stretch";box.style.webkitOverflowScrolling="touch";
    box.innerHTML=options.map((c,i)=>{
      const code=String(c.code||"").toUpperCase(),isSelected=selectedCodes.has(code),name=c.adminName||c.name||"Admin Coupon";
      const qr=String(c.qrUrl||c.couponQrUrl||c.couponQrImage||"");
      const price=(selectedRows.find(x=>x.code===code)?.price ?? c.price ?? "");
      const discount=Number(c.discountPercent||20),reward=Number(c.reward??c.adminRewardRupees??20);
      return `<div class="course-coupon-option ${isSelected?'course-coupon-row':''}" data-coupon-option="${esc(code)}" data-coupon-index="${i}" data-admin-uid="${esc(c.adminUid||c.uid||'')}" data-admin-name="${esc(name)}" data-discount="${discount}" data-reward="${reward}" style="display:flex;flex:0 0 190px;min-width:190px;max-width:190px;flex-direction:column;gap:9px;align-items:stretch;scroll-snap-align:start;padding:12px;border:1px solid ${isSelected?'#2563eb':'#dbeafe'};border-radius:13px;background:${isSelected?'#eff6ff':'#fff'};box-shadow:0 4px 14px rgba(15,23,42,.04)">
        <label style="display:flex;align-items:flex-start;gap:8px;cursor:pointer;margin:0"><input type="checkbox" data-coupon-select ${isSelected?'checked':''} style="width:17px;height:17px;flex:none;margin:2px 0 0;accent-color:#2563eb"><span style="min-width:0"><b style="display:block;font-size:13px;color:#1d4ed8;overflow-wrap:anywhere">${esc(code)}</b><small style="display:block;color:#475569;font-size:10px;margin-top:3px;overflow-wrap:anywhere">${esc(name)}</small></span></label>
        <span style="font-size:10px;color:#64748b;line-height:1.4">${c.random?'Random course coupon':`₹30 flat discount · ₹${reward} admin reward`}</span>
        <label style="font-size:10px;font-weight:700;color:#334155;margin:0">Course price after coupon (₹)<input type="number" data-coupon-price min="0" step="1" value="${esc(price)}" placeholder="e.g. 99" style="width:100%;margin-top:4px;padding:8px;border:1px solid #dbe3ef;border-radius:8px;background:#fff" ${isSelected?'':'disabled'}></label>
        <input type="hidden" data-coupon-code value="${esc(code)}"><input type="hidden" data-coupon-existing value="${esc(qr)}"><input type="hidden" data-coupon-qr-url value="${esc(qr)}">
      </div>`;
    }).join("")+`<div class="course-coupon-add-card" style="display:flex;flex:0 0 190px;min-width:190px;max-width:190px;flex-direction:column;justify-content:center;align-items:center;gap:10px;scroll-snap-align:start;padding:14px;border:1px dashed #93c5fd;border-radius:13px;background:linear-gradient(180deg,#eff6ff,#fff);text-align:center"><div style="width:40px;height:40px;border-radius:12px;background:#dbeafe;color:#1d4ed8;display:grid;place-items:center;font-size:18px"><i class="fa-solid fa-wand-magic-sparkles"></i></div><b style="font-size:12px;color:#1e3a8a">Random Create</b><small style="font-size:10px;color:#64748b;line-height:1.45">Create a unique code and select it for this course.</small><button type="button" data-coupon-random class="course-builder-btn primary" style="width:100%;padding:9px 8px"><i class="fa-solid fa-shuffle"></i> Generate Code</button></div>`;
    box.querySelectorAll('[data-coupon-select]').forEach(chk=>chk.addEventListener('change',()=>{
      const card=chk.closest('.course-coupon-option');if(!card)return;
      const code=card.getAttribute('data-coupon-option');
      card.classList.toggle('course-coupon-row',chk.checked);
      card.style.borderColor=chk.checked?'#2563eb':'#dbeafe';card.style.background=chk.checked?'#eff6ff':'#fff';
      const price=card.querySelector('[data-coupon-price]');if(price)price.disabled=!chk.checked;
      if(chk.checked){const qr=card.querySelector('[data-coupon-existing]')?.value||'';const codeInput=card.querySelector('[data-coupon-code]');if(codeInput)codeInput.value=code;}
      couponRows=collectCouponRows();
    }));
    box.querySelectorAll('[data-coupon-price]').forEach(inp=>inp.addEventListener('input',()=>{couponRows=collectCouponRows();}));
    box.querySelector('[data-coupon-random]')?.addEventListener('click',()=>{
      const current=collectCouponRows();const existing=new Set([...saved.map(x=>String(x.code||'').toUpperCase()),...current.map(x=>x.code)]);let code='';
      do{code='DE'+Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');}while(existing.has(code));
      current.push({code,price:'',qrUrl:'',adminName:'Random / Course Coupon',random:true});renderCouponRows(current);
      const card=box.querySelector(`[data-coupon-option="${code}"]`);if(card){box.scrollTo({left:Math.max(0,card.offsetLeft-(box.clientWidth-card.offsetWidth)/2),behavior:'auto'});card.querySelector('[data-coupon-price]')?.focus({preventScroll:true});}
      notice('Random coupon '+code+' created and selected. Enter the course price after coupon, then save the course.','ok');
    });
    window.__renderCourseCouponOptions=()=>renderCouponRows(collectCouponRows());
    couponRows=selectedRows;
  }
  function collectCouponRows(){return [...document.querySelectorAll('#courseCouponsEditor .course-coupon-row')].map(row=>({
    code:(row.querySelector('[data-coupon-code]')?.value||row.getAttribute('data-coupon-option')||'').trim().toUpperCase(),
    price:row.querySelector('[data-coupon-price]')?.value===''?null:Number(row.querySelector('[data-coupon-price]')?.value),
    qrUrl:row.querySelector('[data-coupon-existing]')?.value||row.querySelector('[data-coupon-qr-url]')?.value||'',
    file:row.querySelector('[data-coupon-qr]')?.files?.[0]||null,
    adminUid:row.getAttribute('data-admin-uid')||'',adminName:row.getAttribute('data-admin-name')||'',
    discountPercent:Number(row.getAttribute('data-discount')||20),reward:Number(row.getAttribute('data-reward')||20),
    random:!((window.__deSavedCourseCoupons||[]).some(x=>String(x.code||'').toUpperCase()===(row.getAttribute('data-coupon-option')||'')))
  })).filter(c=>c.code);}
  function renumberCouponRows(){document.querySelectorAll('#courseCouponsEditor .course-coupon-row').forEach((row,i)=>{const heading=row.querySelector('b');if(heading)heading.innerHTML='<i class="fa-solid fa-ticket"></i> Coupon Code #'+(i+1);});}
  function collectCouponRows(){return [...document.querySelectorAll('#courseCouponsEditor .course-coupon-row')].map(row=>({code:(row.querySelector('[data-coupon-code]')?.value||row.getAttribute('data-coupon-option')||'').trim().toUpperCase(),price:row.querySelector('[data-coupon-price]')?.value===''?null:Number(row.querySelector('[data-coupon-price]')?.value),qrUrl:row.querySelector('[data-coupon-existing]')?.value||row.querySelector('[data-coupon-qr-url]')?.value||'',file:row.querySelector('[data-coupon-qr]')?.files?.[0]||null,adminUid:row.getAttribute('data-admin-uid')||'',adminName:row.getAttribute('data-admin-name')||'',discountPercent:Number(row.getAttribute('data-discount')||20),reward:Number(row.getAttribute('data-reward')||20),random:!((window.__deSavedCourseCoupons||[]).some(x=>String(x.code||x.couponCode||'').toUpperCase()===(row.getAttribute('data-coupon-option')||'')))})).filter(c=>c.code);}
  function fillDetailChoices(c){const semesters=Array.isArray(c.semesters)&&c.semesters.length?c.semesters:(c.semester&&c.semester!=="All"?[c.semester]:SEMESTERS);$("detailSemester").innerHTML='<option value="">Choose semester</option>'+semesters.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("");fillSubjectsForSemester(c,"");}
  function fillSubjectsForSemester(c,semester){const bySemester=c.subjectsBySemester&&typeof c.subjectsBySemester==="object"?c.subjectsBySemester:{};const masterSubjects=window.__deGetMasterSubjects?.(c.branch||c.category,semester)||[];const saved=Array.isArray(bySemester[semester])&&bySemester[semester].length?bySemester[semester]:(Array.isArray(c.subjects)?c.subjects:[]);const subjects=[...new Set([...masterSubjects,...saved])];$("detailSubject").innerHTML='<option value="">Choose subject</option>'+subjects.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("")+'<option value="__other__">＋ Other — Add New Subject</option>';$("detailOtherSubjectWrap").style.display="none";$("detailOtherSubject").value="";}
  function addItem(data={}){const idx=items.length;items.push({id:data.id||("item_"+Date.now()+"_"+idx),folderName:data.folderName||"",subject:data.subject||"",title:data.title||"",description:data.description||"",semester:data.semester||$("courseSemester").value||"All",type:data.type||"video",videoUrl:data.videoUrl||data.url||"",pdfCategory:data.pdfCategory||"notes",fileUrl:data.fileUrl||data.pdfUrl||"",fileName:data.fileName||""});renderItems();}
  function renderItems(){const box=$("courseItemsEditor");if(!box)return;if(!items.length){box.innerHTML='<div class="course-catalog-empty">No content items added yet. Click “Add Upload Item” to add a video or PDF.</div>';return;}box.innerHTML=items.map((it,i)=>`<div class="course-item-card" data-item-index="${i}"><div class="course-item-top"><b>Upload Item ${i+1}</b><button type="button" class="course-item-remove" data-remove-item="${i}"><i class="fa-solid fa-trash"></i> Remove</button></div><label class="item-label">Item Type<select data-field="type"><option value="video" ${it.type==="video"?"selected":""}>Video Link</option><option value="pdf" ${it.type==="pdf"?"selected":""}>PDF / File Upload</option></select></label><label class="item-label">Folder Name / Module<input data-field="folderName" value="${esc(it.folderName)}" placeholder="e.g. Unit 1 / Chapter 1"></label><label class="item-label">Subject<input data-field="subject" value="${esc(it.subject)}" placeholder="Subject name"></label><label class="item-label">Item Title *<input data-field="title" value="${esc(it.title)}" placeholder="Lecture / Notes title"></label><label class="item-label">Semester<select data-field="semester"><option ${it.semester==="All"?"selected":""}>All</option>${[1,2,3,4,5,6].map(n=>`<option ${it.semester===n+"th Semester"?"selected":""}>${n+"th Semester"}</option>`).join("")}</select></label>${it.type==="video"?`<label class="item-label item-wide">Video Link (YouTube etc.)<input data-field="videoUrl" value="${esc(it.videoUrl)}" placeholder="https://..."></label>`:`<label class="item-label">PDF Category<select data-field="pdfCategory">${[["notes","Notes"],["imp_questions","Important Questions"],["pyq","Previous Year Questions"],["assignment","Assignment"],["syllabus","Syllabus"],["other","Other"]].map(([v,t])=>`<option value="${v}" ${it.pdfCategory===v?"selected":""}>${t}</option>`).join("")}</select></label><label class="item-label">Upload PDF<input type="file" data-file-field="pdf" accept="application/pdf,.pdf"><small>${it.fileName?"Current file: "+esc(it.fileName):it.fileUrl?"Existing PDF uploaded":"Choose a PDF file"}</small></label>`}<label class="item-label item-wide">Item Description<textarea data-field="description" rows="2" placeholder="Short description">${esc(it.description)}</textarea></label></div>`).join("");}
  function readItemsFromUI(){document.querySelectorAll("#courseItemsEditor .course-item-card").forEach(card=>{const i=Number(card.dataset.itemIndex);if(!items[i])return;card.querySelectorAll("[data-field]").forEach(el=>items[i][el.dataset.field]=el.value.trim());});}
  async function saveCourse(status){if(!allowed()){notice("Only the authorized Course Admin account can create or approve courses.","err");return;}window.__deSyncCourseSubjectText?.();const subjectMap=JSON.parse($("courseSubjects").dataset.subjectsBySemester||"{}");const title=$("courseTitle").value.trim(),description=$("courseDescription").value.trim(),subjects=[...new Set(Object.values(subjectMap).flat())],semesters=chosenSemesters();if(!title||!description||!$("courseCategory").value){notice("Course title, category and description are required.","err");return;}if(!subjects.length){notice("Add all subject names, one per line.","err");return;}if(!semesters.length){notice("Select at least one semester included in this course.","err");return;}const isFree=$("courseAccessType").value==="free";const baseCoursePrice=isFree?0:Math.max(1,Number($("coursePrice").value)||0);if(!isFree&&baseCoursePrice<1){notice("Enter a valid course fee or select Free Access.","err");return;}let activeCouponMap={},adminProfilesMap={},adminAccessMap={};if(!isFree){try{const [couponSnap,profileSnap,accessSnap]=await Promise.all([get(ref(courseDb,"publicAdminCoupons")),get(ref(courseDb,"adminProfiles")),get(ref(courseDb,"adminAccess")).catch(()=>null)]);activeCouponMap=couponSnap.exists()?(couponSnap.val()||{}):{};adminProfilesMap=profileSnap.exists()?(profileSnap.val()||{}):{};adminAccessMap=accessSnap?.exists()?(accessSnap.val()||{}):{};}catch(couponErr){notice("Could not load Founder-created Admin coupons: "+(couponErr?.message||couponErr),"err");return;}}const coupons=Object.entries(activeCouponMap).filter(([key,c])=>{if(!c||c.active!==true||c.disabled===true)return false;const code=String(c.code||c.couponCode||key).trim().toUpperCase(),owner=String(c.adminUid||c.uid||"");if(!code||!owner||owner.startsWith("custom_"))return false;if(owner==="KirLkZUGXoZf0cXHkuCZ4Mfnxam2")return true;const profile=adminProfilesMap[owner]||{},access=adminAccessMap[owner]||{},state=String(profile.accountStatus||profile.status||"active").toLowerCase(),accessState=String(access.status||"active").toLowerCase();return !!adminProfilesMap[owner]&&profile.active!==false&&profile.enabled!==false&&profile.disabled!==true&&profile.deactivated!==true&&profile.manualDeactivated!==true&&profile.deactivationSource!=="founder"&&!['disabled','deactivated','removed','inactive','suspended','deleted'].includes(state)&&!['disabled','deactivated','removed','inactive','suspended'].includes(accessState)&&access.enabled!==false&&access.disabled!==true&&access.deactivated!==true&&String(profile.couponCode||"").trim().toUpperCase()===code;}).map(([key,c])=>{const code=String(c.code||c.couponCode||key).trim().toUpperCase();return {code,couponCode:code,price:Math.max(0,baseCoursePrice-30),couponPrice:Math.max(0,baseCoursePrice-30),newPrice:Math.max(0,baseCoursePrice-30),qrUrl:c.qrUrl||c.couponQrUrl||c.couponQrImage||"",adminUid:String(c.adminUid||c.uid||""),uid:String(c.adminUid||c.uid||""),adminName:c.adminName||c.name||"Admin",discountPercent:0,discountType:"flat",reward:Number(c.adminRewardRupees||20),adminRewardRupees:Number(c.adminRewardRupees||20),random:false,discountAmount:30,active:true};});const saveBtn=$("courseSaveBtn");saveBtn.disabled=true;try{notice("Uploading course banner and coupon QR images…");const newBanner=$("courseBannerFile").files[0];if(newBanner)bannerUrl=await uploadFile(newBanner,"image");const savedCoupons=[];for(const c of coupons){let url=c.qrUrl;if(c.file)url=await uploadFile(c.file,"image");savedCoupons.push({code:c.code,couponCode:c.code,price:c.price,couponPrice:c.price,newPrice:c.price,qrUrl:url,couponQrImage:url,couponPaymentQr:url,adminUid:c.random?"":(c.adminUid||""),adminName:c.random?"Random / Course Coupon":(c.adminName||""),random:!!c.random,discountPercent:0,discountType:"flat",discountAmount:30,adminRewardRupees:c.reward||20,updatedAt:Date.now()});}const oldId=$("courseEditId").value,id=oldId||push(root()).key,old=catalog[id]||{};const record={...old,id,title,description,category:$("courseCategory").value,branch:$("courseCategory").value,semester:$("courseSemester").value,semesters,subjects,subjectsBySemester:subjectMap,price:baseCoursePrice,accessType:isFree?"free":"paid",freeAccess:isFree,thumbnail:bannerUrl,coupons:savedCoupons,couponCodes:savedCoupons.map(c=>c.code),couponCode:savedCoupons[0]?.code||"",couponQrImage:savedCoupons[0]?.qrUrl||"",couponPaymentQr:savedCoupons[0]?.qrUrl||"",items:Array.isArray(old.items)?old.items:[],status:status==="draft"?"draft":"approved",approved:status!=="draft",approvedAt:status==="draft"?(old.approvedAt||null):(old.approvedAt||Date.now()),approvedBy:status==="draft"?(old.approvedBy||""):(old.approvedBy||courseAuth.currentUser.email||"Founder"),createdAt:old.createdAt||Date.now(),updatedAt:Date.now(),createdBy:old.createdBy||courseAuth.currentUser.uid,updatedBy:courseAuth.currentUser.uid};delete record.qrImage;delete record.paymentQr;delete record.paymentQR;delete record.paymentImage;delete record.qrUrl;delete record.qrCodeUrl;delete record.paymentQrUrl;delete record.paymentImageUrl;await set(ref(courseDb,"courseCatalog/"+id),record);if(typeof window.deSyncAdminCouponsToCourse==="function"){await window.deSyncAdminCouponsToCourse(id);}notice((status==="draft"?"Course setup saved. You can add videos/PDFs later from Open Course." :"Course published successfully. Open Course later to add videos/PDFs by subject and semester.")+" Automatically attached all currently active Founder-assigned Admin coupon codes to this course.","ok");resetForm(false);activateTab("manage");}catch(e){console.error(e);const raw=String(e?.message||e||"Firebase/Cloudinary error");const msg=/permission_denied|permission denied|PERMISSION_DENIED/i.test(raw)?"Firebase Permission Denied: publish the uploaded rules and verify /courseCatalog/$courseId write access for the signed-in UID/email.":"Save failed: "+raw;notice(msg,"err");}finally{saveBtn.disabled=false;}}
  function resetForm(clearNotice=true){$("courseCreateForm")?.reset();$("courseAccessType").value="paid";$("coursePrice").value=499;updateCourseAccessUI();$("courseEditId").value="";bannerUrl="";items=[];renderItems();renderSemesterChoices([]);window.__deRenderCourseSubjectChoices?.();renderCouponRows([]);const preview=$("courseBannerPreview");preview.hidden=true;preview.removeAttribute("src");editing=false;$("courseSaveBtn").innerHTML='<i class="fa-solid fa-cloud-arrow-up"></i> Publish Course';if(clearNotice)notice("Form reset. Add course details and content items.");}
  function editCourse(id){const c=catalog[id];if(!c)return;resetForm(false);$("courseEditId").value=id;$("courseTitle").value=c.title||"";$("courseDescription").value=c.description||"";$("courseCategory").value=c.category||c.branch||"Common";$("courseSemester").value=c.semester||"All";$("coursePrice").value=c.price??499;$("courseAccessType").value=(c.accessType==="free"||c.freeAccess===true||Number(c.price)===0)?"free":"paid";updateCourseAccessUI();$("courseSubjects").value=(Array.isArray(c.subjects)?c.subjects:[]).join("\n");renderSemesterChoices(Array.isArray(c.semesters)&&c.semesters.length?c.semesters:(c.semester&&c.semester!=="All"?[c.semester]:[]));setTimeout(()=>{window.__deRenderCourseSubjectChoices?.(c.subjectsBySemester||{});},0);bannerUrl=c.thumbnail||c.bannerUrl||"";let savedCoupons=Array.isArray(c.coupons)?c.coupons:[];if(!savedCoupons.length&&(c.couponCode||c.couponQrImage||c.couponPaymentQr))savedCoupons=[{code:c.couponCode||"",qrUrl:c.couponQrImage||c.couponPaymentQr||""}];renderCouponRows(savedCoupons);if(bannerUrl){$("courseBannerPreview").src=bannerUrl;$("courseBannerPreview").hidden=false;}items=Array.isArray(c.items)?c.items.map(x=>({...x})):[];renderItems();$("courseSaveBtn").innerHTML='<i class="fa-solid fa-floppy-disk"></i> Update Course';activateTab("create");window.scrollTo({top:$("courseBuilder").offsetTop-80,behavior:"smooth"});notice("Editing course. Coupon codes and their QR images will be saved with the existing course ID.");}
  function card(id,c,approval=false){const status=c.status|| (c.approved?"approved":"pending");return `<article class="course-catalog-card">${c.thumbnail||c.bannerUrl?`<img src="${esc(c.thumbnail||c.bannerUrl)}" alt="Course banner" loading="lazy">`:""}<div class="course-catalog-body"><span class="course-status ${status==="approved"?"approved":status==="rejected"?"rejected":"pending"}">${esc(status.toUpperCase())}</span><h3>${esc(c.title||"Untitled Course")}</h3><p>${esc(c.description||"")}</p><div class="course-catalog-meta"><span>${esc(c.category||c.branch||"Common")}</span><span>${esc(c.semester||"All Semesters")}</span><span>${Array.isArray(c.subjects)?c.subjects.length:0} subjects</span><span>${Array.isArray(c.semesters)?c.semesters.length:0} semesters</span><span>${Array.isArray(c.items)?c.items.length:0} items</span><span>${(c.accessType==="free"||c.freeAccess===true||Number(c.price)===0)?"FREE":"₹"+(Number(c.price)||0)}</span></div><div class="course-card-actions"><button data-course-open="${esc(id)}" class="course-open-btn"><i class="fa-solid fa-folder-open"></i> Open Course</button><button data-course-edit="${esc(id)}" style="background:#dbeafe;color:#1d4ed8"><i class="fa-solid fa-pen"></i> Edit</button><button data-course-content="${esc(id)}" style="background:#dcfce7;color:#166534"><i class="fa-solid fa-cloud-arrow-up"></i> Content Upload</button><button data-course-delete="${esc(id)}" style="background:#f1f5f9;color:#475569">Delete</button></div></div></article>`;}
  function renderCatalog(){const q=($("courseCatalogSearch")?.value||"").toLowerCase();const entries=Object.entries(catalog).filter(([id,c])=>[c.title,c.category,c.branch,c.description].join(" ").toLowerCase().includes(q));$("courseCatalogCount").textContent=String(Object.keys(catalog).length);$("courseCatalogList").innerHTML=entries.length?entries.map(([id,c])=>card(id,c)).join(""):'<div class="course-catalog-empty">No courses found. Create your first course.</div>'; }
  function activateTab(name){document.querySelectorAll(".course-builder-tab").forEach(b=>b.classList.toggle("active",b.dataset.courseTab===name));document.querySelectorAll(".course-builder-panel").forEach(p=>p.classList.toggle("active",p.id==={create:"courseCreatePanel",manage:"courseManagePanel"}[name]));}
  function listen(){if(!allowed())return;if(listener)return;listener=onValue(root(),snap=>{catalog=snap.val()||{};renderCatalog();},err=>notice("Course catalog Firebase error: "+err.message,"err"));}
  let detailCourseId=null; let detailEditingIndex=null;
  function detailNotice(message,type=""){const el=$("courseDetailNotice");if(!el)return;el.textContent=message;el.className="course-detail-notice show "+type;}
  function openCourseDetail(id){const c=catalog[id];if(!c)return;detailCourseId=id;$("courseBuilder").style.display="none";$("courseDetailPage").classList.add("open");$("courseDetailName").textContent=c.title||"Course Content";$("courseDetailMeta").textContent=[c.category||c.branch||"Common",(Array.isArray(c.semesters)?c.semesters:[c.semester||"All Semesters"]).join(", "),"Fee ₹"+(Number(c.price)||0),(c.status|| (c.approved?"approved":"pending")).toUpperCase()].join(" • ");fillDetailChoices(c);$("detailFolderName").value="";$("detailContentTitle").value="";$("detailContentUrl").value="";$("detailPdfLink").value="";$("detailOtherSubject").value="";renderDetailTypeFields();renderCourseDetail();window.scrollTo({top:0,behavior:"smooth"});}
  function renderCourseDetail(){const c=catalog[detailCourseId];if(!c)return;const all=Array.isArray(c.items)?c.items:[];$("courseDetailCount").textContent=all.length+" resources";const folders={};all.forEach((it,i)=>{const name=(it.folderName||"General").trim()||"General";(folders[name]||(folders[name]=[])).push({...it,_index:i});});const names=Object.keys(folders);$("courseDetailFolders").innerHTML=names.length?names.map(name=>`<section class="course-folder"><div class="course-folder-head"><span><i class="fa-solid fa-folder"></i> ${esc(name)}</span><span>${folders[name].length} item${folders[name].length===1?"":"s"}</span></div><div class="course-folder-items">${folders[name].map(it=>{const video=it.type==="video";const url=video?(it.videoUrl||it.url||""):(it.fileUrl||it.pdfUrl||it.pdfLink||it.url||"");return `<div class="course-resource-row"><div><div class="course-resource-name"><i class="fa-solid ${video?"fa-circle-play":"fa-file-pdf"}" style="color:${video?"#2563eb":"#dc2626"};margin-right:6px"></i>${esc(it.title||it.fileName||(video?"Untitled Video":"Untitled PDF"))}</div><div class="course-resource-type">${video?"VIDEO":"PDF / DOCUMENT"}${it.subject?" • "+esc(it.subject):""}${it.semester?" • "+esc(it.semester):""}${it.fileName?" • "+esc(it.fileName):""}</div></div><div class="course-resource-actions">${url?`<a class="course-resource-open" href="${esc(url)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open</a>`:""}<button type="button" class="course-resource-open" data-detail-edit="${it._index}"><i class="fa-solid fa-pen"></i> Edit</button><button type="button" class="course-resource-delete" data-detail-delete="${it._index}"><i class="fa-solid fa-trash"></i> Remove</button></div></div>`}).join("")}</div></section>`).join(""):'<div class="course-detail-empty"><i class="fa-regular fa-folder-open" style="font-size:26px;display:block;margin-bottom:8px"></i>No folders or content yet. Use the form above to add your first video or PDF.</div>'; }
  function cancelCourseItemEdit(options={}){
    // After saving a content item, keep the current semester, subject and folder selected
    // so the next video only needs a title and video link. Explicit cancel/reset clears them.
    const keep=options.keepSelection===true;
    const semester=keep?$('detailSemester')?.value||'':'';
    const subject=keep?$('detailSubject')?.value||'':'';
    const folder=keep?$('detailFolderName')?.value||'':'';
    const type=keep?$('detailContentType')?.value||'video':'video';
    detailEditingIndex=null;
    $('courseDetailForm')?.reset();
    if(keep){
      if(semester){const sem=$('detailSemester');if(![...sem.options].some(o=>o.value===semester)){const opt=document.createElement('option');opt.value=semester;opt.textContent=semester;sem.appendChild(opt);}sem.value=semester;}
      const c=catalog[detailCourseId]||{};
      fillSubjectsForSemester(c,semester);
      if(subject&&subject!=='__other__'&&![...$('detailSubject').options].some(o=>o.value===subject)){const opt=document.createElement('option');opt.value=subject;opt.textContent=subject;$('detailSubject').insertBefore(opt,$('detailSubject').lastElementChild);}
      $('detailSubject').value=subject;
      $('detailFolderName').value=folder;
      $('detailContentType').value=type;
    }else{
      $('detailOtherSubject').value='';
      $('detailFolderName').value='';
      $('detailContentTitle').value='';
      $('detailContentUrl').value='';
      $('detailPdfLink').value='';
    }
    $('detailOtherSubjectWrap').style.display='none';
    $('courseDetailAddBtn').innerHTML='<i class="fa-solid fa-plus"></i> Add to Course';
    $('courseDetailCancelEdit').style.display='none';
    renderDetailTypeFields();
  }
  function beginCourseItemEdit(index){const c=catalog[detailCourseId]||{},it=(Array.isArray(c.items)?c.items:[])[index];if(!it)return;detailEditingIndex=index;const sem=$('detailSemester');if(![...sem.options].some(o=>o.value===it.semester)){const o=document.createElement('option');o.value=it.semester;o.textContent=it.semester;sem.appendChild(o);}sem.value=it.semester||'';fillSubjectsForSemester(c,sem.value);if(it.subject&&![...$('detailSubject').options].some(o=>o.value===it.subject)){const o=document.createElement('option');o.value=it.subject;o.textContent=it.subject;$('detailSubject').insertBefore(o,$('detailSubject').lastElementChild);} $('detailSubject').value=it.subject||'';$('detailFolderName').value=it.folderName||'';$('detailContentType').value=it.type||'video';$('detailContentTitle').value=it.title||'';$('detailContentUrl').value=it.videoUrl||it.url||'';$('detailPdfLink').value=it.fileUrl||it.pdfUrl||it.pdfLink||'';$('detailPdfFile').value='';$('detailOtherSubjectWrap').style.display='none';renderDetailTypeFields();$('courseDetailAddBtn').innerHTML='<i class="fa-solid fa-floppy-disk"></i> Save Changes';$('courseDetailCancelEdit').style.display='inline-flex';detailNotice('Editing content. If you do not choose a new PDF file or link, the existing PDF will be kept.');$('courseDetailForm').scrollIntoView({behavior:'smooth',block:'start'});}
  async function addCourseDetailItem(){
    if(!allowed()){detailNotice("Course editing requires the Founder account to be signed in to both Firebase projects. Log out and log in again, then retry.","err");return;}
    const semester=$("detailSemester").value;let subject=$("detailSubject").value;
    const isOther=subject==="__other__",newSubject=$("detailOtherSubject").value.trim();if(isOther){subject=newSubject;if(subject&&window.__deAddMasterSubject){try{await window.__deAddMasterSubject(c.branch||c.category,semester,subject);}catch(masterErr){console.warn("Shared subject master update skipped",masterErr);}}}
    const folder=$("detailFolderName").value.trim()||"General",type=$("detailContentType").value,title=$("detailContentTitle").value.trim(),url=$("detailContentUrl").value.trim(),pdfLink=$("detailPdfLink").value.trim(),pdfFile=$("detailPdfFile").files?.[0];
    if(!detailCourseId){detailNotice("Open a course first, then add the video or PDF.","err");return;}
    const oldLocal=catalog[detailCourseId]||{};let current=oldLocal;
    const btn=$("courseDetailAddBtn");
    try{
      btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Saving…';
      // Always fetch the latest record so editing content cannot overwrite another saved change.
      const fresh=await get(ref(courseDb,"courseCatalog/"+detailCourseId));
      if(!fresh.exists())throw new Error("Course record was not found in courseCatalog.");
      current=fresh.val()||{};
      const all=Array.isArray(current.items)?[...current.items]:[];
      const oldItem=detailEditingIndex!==null?all[detailEditingIndex]:null;
      if(!subject||!semester||!title||(type==="video"&&!url)||(type==="pdf"&&!pdfFile&&!pdfLink&&!(oldItem&&(oldItem.fileUrl||oldItem.pdfUrl||oldItem.url))))throw new Error("Choose semester and subject, enter a title, and provide a video link or PDF file/link.");
      if(type==="pdf"&&pdfFile&&pdfFile.type&&pdfFile.type!=="application/pdf")throw new Error("Please select a PDF file.");
      let finalUrl=type==="video"?url:(pdfLink||(oldItem&&(oldItem.fileUrl||oldItem.pdfUrl||oldItem.url))||""),fileName=type==="pdf"&&oldItem?oldItem.fileName||"":"";
      if(type==="pdf"&&pdfFile){detailNotice("Uploading PDF file…");finalUrl=await uploadFile(pdfFile,"raw");fileName=pdfFile.name;}
      const item={...(oldItem||{}),id:oldItem?.id||("item_"+Date.now()+"_"+Math.random().toString(36).slice(2,7)),folderName:folder,subject,semester,type,title,...(type==="video"?{videoUrl:finalUrl,url:finalUrl,fileUrl:"",pdfUrl:"",fileName:""}:{videoUrl:"",fileUrl:finalUrl,pdfUrl:finalUrl,pdfLink:finalUrl,url:finalUrl,pdfCategory:oldItem?.pdfCategory||"notes",fileName}),order:detailEditingIndex!==null?(oldItem.order||detailEditingIndex+1):all.length+1,createdAt:oldItem?.createdAt||Date.now(),createdBy:oldItem?.createdBy||courseAuth.currentUser.uid,updatedAt:Date.now(),updatedBy:courseAuth.currentUser.uid};
      if(detailEditingIndex!==null)all[detailEditingIndex]=item;else all.push(item);
      // Change only items + audit metadata. Do not rewrite course subjects/semesters while saving a lecture.
      await update(ref(courseDb,"courseCatalog/"+detailCourseId),{items:all,updatedAt:Date.now(),updatedBy:courseAuth.currentUser.uid});
      const verify=await get(ref(courseDb,"courseCatalog/"+detailCourseId));if(!verify.exists())throw new Error("Saved request returned, but course could not be re-read.");
      catalog[detailCourseId]=verify.val();cancelCourseItemEdit({keepSelection:!oldItem});detailNotice((oldItem?"Content updated":"Video/PDF saved")+" under "+subject+" • "+semester+". Subject, semester and folder are kept selected for the next upload.","ok");renderCourseDetail();renderCatalog();
    }catch(err){console.error("Course content save failed",err);const raw=String(err?.code?err.code+": ":"")+String(err?.message||err||"Firebase error");detailNotice(/permission_denied|permission denied|PERMISSION_DENIED/i.test(raw)?"Firebase Permission Denied: Admin Rules must allow this Founder UID to update /courseCatalog/"+detailCourseId+". No content was confirmed saved. Error: "+raw:"Could not save content: "+raw,"err");}
    finally{btn.disabled=false;btn.innerHTML=detailEditingIndex===null?'<i class="fa-solid fa-plus"></i> Add to Course':'<i class="fa-solid fa-floppy-disk"></i> Save Changes';}
  }
  function renderDetailTypeFields(){const video=$("detailContentType").value==="video";$("detailTitleLabel").firstChild.textContent=video?"Video Title *":"PDF Title *";$("detailContentTitle").placeholder=video?"e.g. Lecture 1 - Introduction":"e.g. Unit 1 Notes PDF";$("detailUrlLabel").style.display=video?"":"none";$("detailPdfLinkLabel").style.display=video?"none":"";$("detailPdfFileLabel").style.display=video?"none":"";$("detailContentUrl").required=video;$("detailPdfLink").required=false;$("detailContentUrl").placeholder="https://www.youtube.com/watch?v=...";}
  $("courseDetailAddBtn")?.addEventListener("click",addCourseDetailItem);
  $("courseDetailCancelEdit")?.addEventListener("click",cancelCourseItemEdit);
  $("courseDetailClearBtn")?.addEventListener("click",()=>setTimeout(cancelCourseItemEdit,0));
  $("courseDetailBack")?.addEventListener("click",()=>{$("courseDetailPage").classList.remove("open");$("courseBuilder").style.display="";detailCourseId=null;window.scrollTo({top:0,behavior:"smooth"});});
  $("courseDetailRefresh")?.addEventListener("click",async()=>{if(!detailCourseId)return;try{const snap=await get(ref(courseDb,"courseCatalog/"+detailCourseId));if(snap.exists()){catalog[detailCourseId]=snap.val();$("courseDetailName").textContent=catalog[detailCourseId].title||"Course Content";renderCourseDetail();renderCatalog();detailNotice("Course content refreshed.");}}catch(err){detailNotice("Refresh failed: "+err.message,"err");}});
  $("detailContentType")?.addEventListener("change",renderDetailTypeFields);
  $("detailSemester")?.addEventListener("change",()=>{const c=catalog[detailCourseId]||{};fillSubjectsForSemester(c,$("detailSemester").value);});
  $("detailSubject")?.addEventListener("change",()=>{$("detailOtherSubjectWrap").style.display=$("detailSubject").value==="__other__"?"":"none";if($("detailSubject").value!=="__other__")$("detailOtherSubject").value="";});
  $("courseDetailFolders")?.addEventListener("click",async e=>{const editBtn=e.target.closest("[data-detail-edit]");if(editBtn){beginCourseItemEdit(Number(editBtn.dataset.detailEdit));return;}const b=e.target.closest("[data-detail-delete]");if(!b||!detailCourseId)return;if(!allowed()||!confirm("Remove this item from the course?"))return;try{const c=catalog[detailCourseId]||{},all=Array.isArray(c.items)?[...c.items]:[];if(detailEditingIndex===Number(b.dataset.detailDelete))cancelCourseItemEdit();all.splice(Number(b.dataset.detailDelete),1);await update(ref(courseDb,"courseCatalog/"+detailCourseId),{items:all,updatedAt:Date.now(),updatedBy:courseAuth.currentUser.uid});catalog[detailCourseId]={...c,items:all};renderCourseDetail();renderCatalog();detailNotice("Item removed.");}catch(err){detailNotice("Remove failed: "+err.message,"err");}});
  document.addEventListener("click",async e=>{const open=e.target.closest("[data-course-open]");if(open){openCourseDetail(open.dataset.courseOpen);return;}const content=e.target.closest("[data-course-content]");if(content){openCourseDetail(content.dataset.courseContent);return;}const tab=e.target.closest("[data-course-tab]");if(tab){activateTab(tab.dataset.courseTab);listen();}const add=e.target.closest("#courseAddItemBtn");if(add){readItemsFromUI();addItem();}const rem=e.target.closest("[data-remove-item]");if(rem){readItemsFromUI();items.splice(Number(rem.dataset.removeItem),1);renderItems();}const edit=e.target.closest("[data-course-edit]");if(edit)editCourse(edit.dataset.courseEdit);const del=e.target.closest("[data-course-delete]");if(del){if(!allowed()||!confirm("Delete this course and its content metadata? Uploaded Cloudinary files are not deleted."))return;try{const courseId=del.dataset.courseDelete;const snap=await get(ref(courseDb,"courseCatalog/"+courseId));if(!snap.exists())throw new Error("Course not found.");const record=snap.val()||{};await set(ref(courseDb,"deletedCourseCatalog/"+courseId),{...record,deletedAt:Date.now(),deletedBy:courseAuth.currentUser.uid,originalCourseId:courseId});const archived=await get(ref(courseDb,"deletedCourseCatalog/"+courseId));if(!archived.exists())throw new Error("Recycle Bin archive could not be verified; original course was not deleted.");await remove(ref(courseDb,"courseCatalog/"+courseId));notice("Course moved to Recycle Bin and verified. You can restore it anytime.","ok");window.deLoadDeletedCourses?.();}catch(err){notice("Delete failed: "+err.message,"err");}}});
  // Recycle Bin: restore courses archived by the Delete button.
  if(!$('deDeletedCoursesPanel')){const panel=document.createElement('section');panel.id='deDeletedCoursesPanel';panel.style.cssText='margin:18px 0;padding:16px;border:1px solid #bfdbfe;border-radius:16px;background:#f8fbff';panel.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3 style="margin:0;color:#1d4ed8">♻️ Deleted Courses — Restore</h3><button type="button" id="deRefreshDeletedCourses" style="border:0;border-radius:9px;padding:8px 12px;background:#dbeafe;color:#1d4ed8;font-weight:800">Refresh</button></div><div id="deDeletedCoursesList" style="display:grid;gap:9px;margin-top:12px">Loading…</div>';document.querySelector('#courseAdminSection .course-admin-shell .wrap')?.prepend(panel);}
  window.deLoadDeletedCourses=async function(){const box=document.getElementById('deDeletedCoursesList');if(!box)return;try{const snap=await get(ref(courseDb,'deletedCourseCatalog'));const rows=Object.entries(snap.val()||{});box.innerHTML=rows.length?rows.map(([id,c])=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:#fff;border:1px solid #e2e8f0;border-radius:11px;padding:11px"><div><b>${String(c.title||c.courseName||'Untitled Course').replace(/[&<>]/g,'')}</b><div style="font-size:11px;color:#64748b">Deleted: ${c.deletedAt?new Date(c.deletedAt).toLocaleString():'-'}</div></div><button type="button" data-course-restore="${id}" style="border:0;border-radius:9px;padding:9px 13px;background:#16a34a;color:#fff;font-weight:800">Restore Course</button></div>`).join(''):'<p style="color:#64748b;margin:0">Recycle Bin is empty.</p>';}catch(e){box.textContent='Could not load deleted courses: '+(e.message||e);}};
  document.getElementById('deRefreshDeletedCourses')?.addEventListener('click',window.deLoadDeletedCourses);
  document.getElementById('deDeletedCoursesList')?.addEventListener('click',async e=>{const b=e.target.closest('[data-course-restore]');if(!b)return;if(!allowed())return;const id=b.dataset.courseRestore;try{const snap=await get(ref(courseDb,'deletedCourseCatalog/'+id));if(!snap.exists())throw new Error('Deleted course not found.');const c=snap.val()||{};const restored={...c};delete restored.deletedAt;delete restored.deletedBy;delete restored.originalCourseId;await set(ref(courseDb,'courseCatalog/'+id),restored);const verify=await get(ref(courseDb,'courseCatalog/'+id));if(!verify.exists())throw new Error('Course restore write could not be verified in courseCatalog.');await remove(ref(courseDb,'deletedCourseCatalog/'+id));notice('Course restored successfully and verified in Course Catalog.','ok');window.deLoadDeletedCourses();}catch(err){notice('Restore failed: '+err.message,'err');}});
  window.deLoadDeletedCourses();
  $("courseBannerFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;const preview=$("courseBannerPreview");preview.src=URL.createObjectURL(f);preview.hidden=false;});
  $("courseAddCouponBtn")?.addEventListener("click",()=>{const rows=collectCouponRows();rows.push({code:"",price:"",qrUrl:""});renderCouponRows(rows);const box=$("courseCouponsEditor");box?.scrollTo({left:box.scrollWidth,behavior:"smooth"});});
  renderCouponRows([]);
  $("courseItemsEditor")?.addEventListener("change",e=>{const card=e.target.closest(".course-item-card");if(!card)return;const i=Number(card.dataset.itemIndex);if(e.target.dataset.field==="type"){readItemsFromUI();renderItems();}});
  function updateCourseAccessUI(){const free=$("courseAccessType")?.value==="free",field=$("coursePriceField"),price=$("coursePrice");if(field)field.style.display=free?"none":"";if(price){price.disabled=free;price.required=!free;if(free)price.value="0";else if(Number(price.value)<=0)price.value="499";}}$("courseAccessType")?.addEventListener("change",updateCourseAccessUI);updateCourseAccessUI();$("courseSaveBtn")?.addEventListener("click",()=>saveCourse("approved"));$("courseSaveDraftBtn")?.addEventListener("click",()=>saveCourse("draft"));$("courseResetBtn")?.addEventListener("click",()=>resetForm());$("courseCatalogRefresh")?.addEventListener("click",()=>{catalog={};renderCatalog();if(listener){listener();listener=null;}listen();});$("courseCatalogSearch")?.addEventListener("input",renderCatalog);
  // Preserve the existing payment-approval section below; connect catalog only after the authorized account opens Course.
  const original=window.showAdminMode;
  renderItems();renderSemesterChoices([]);
  document.addEventListener("click",e=>{if(e.target.closest("#courseSwitch"))setTimeout(listen,100);});
})();

/* PERSONAL ADMIN COUPON DASHBOARD
   Each non-Founder admin owns one name-based code and its QR image.
   Usage appears when the student purchase record stores couponCode/couponOwnerUid.
*/
(function(){
  const byId=id=>document.getElementById(id);
  const safe=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&#39;");
  let ownCouponCode="", ownCouponQr="", useRows=[], usageStop=null, loading=false;
  const founder=()=>!!auth.currentUser&&(auth.currentUser.uid===COURSE_ONLY_ADMIN_UID||String(auth.currentUser.email||"").trim().toLowerCase()==="astar22072006@gmail.com");
  function makeCode(name,uid){
    let base=String(name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,12)||"ADMIN";
    return base+"20";
  }
  function status(msg,error=false){const el=byId("adminCouponQrStatus");if(el){el.textContent=msg;el.style.color=error?"#b91c1c":"#64748b";}}
  async function cloudUpload(file){const data=new FormData();data.append("file",file);data.append("upload_preset",UPLOAD_PRESET);const res=await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,{method:"POST",body:data});const json=await res.json();if(!res.ok||!json.secure_url)throw new Error(json.error?.message||"QR upload failed. Check Cloudinary upload settings.");return json.secure_url;}
  function collectPurchases(snapshot){
    const out=[]; if(!snapshot.exists()) return out;
    const rootValue=snapshot.val()||{};
    // Support current flat records /utrPurchases/{purchaseId} and legacy nested records.
    Object.entries(rootValue).forEach(([topKey,topValue])=>{
      if(!topValue || typeof topValue!=="object") return;
      if(typeof topValue.uid==="string" && (topValue.courseId || topValue.purchaseId || topValue.utr)){
        out.push({...topValue,uid:topValue.uid,courseId:topValue.courseId||"",purchaseKey:topValue.purchaseId||topKey,_flatPurchase:true});
        return;
      }
      const uid=topKey;
      Object.entries(topValue).forEach(([courseId,courseValue])=>{
        if(!courseValue || typeof courseValue!=="object") return;
        Object.entries(courseValue).forEach(([key,d])=>{
          if(!d || typeof d!=="object") return;
          out.push({...d,uid:d.uid||uid,courseId:d.courseId||courseId,purchaseKey:key,_flatPurchase:false});
        });
      });
    });
    return out;
  }
  function matchingUsage(rows){
    // Admins can view coupon usage across purchases; only Founder sees approval controls.
    return rows.filter(r=>String(r.couponCode||r.usedCouponCode||r.appliedCouponCode||(typeof r.coupon==='object'?r.coupon?.code:r.coupon)||"").trim()!=="")
      .sort((a,b)=>(Number(b.submittedAt||b.createdAt||b.timestamp)||0)-(Number(a.submittedAt||a.createdAt||a.timestamp)||0));
  }
  function renderUsage(){
    const box=byId("adminCouponUseList"),count=byId("adminCouponUseCount");if(!box)return;
    const rows=useRows; if(count)count.textContent=rows.length+" student"+(rows.length===1?"":"s");
    if(!rows.length){box.innerHTML='<div style="grid-column:1/-1;padding:25px;text-align:center;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:16px;color:#64748b"><i class="fa-solid fa-ticket" style="font-size:26px;display:block;margin-bottom:10px;color:#94a3b8"></i><b>No coupon uses found yet</b><div style="font-size:12px;margin-top:6px;line-height:1.6">When a student purchase record includes a coupon code, it will appear here., the student app must save the coupon code and coupon owner UID in their purchase request.</div></div>';return;}
    box.innerHTML=rows.map((r,i)=>{const name=r.name||r.fullName||r.studentName||"Student",branch=r.branch||r.courseBranch||"Branch not set",pic=r.profilePic||r.photoURL||r.photoUrl||"",initial=(name.trim()[0]||"S").toUpperCase(),sid=r.studentId||r.studentID||r.rollNo||r.enrollmentNo||r.enrollmentNumber||r.uid||"-",course=r.courseName||r.courseTitle||r.courseId||"Course";return `<button type="button" data-coupon-student="${i}" style="text-align:left;display:flex;gap:12px;align-items:center;padding:14px;border:1px solid #e2e8f0;border-radius:16px;background:#fff;cursor:pointer;box-shadow:0 5px 18px rgba(15,23,42,.04);color:#0f172a"><span style="width:48px;height:48px;flex:0 0 48px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:#dbeafe;color:#1d4ed8;font-weight:900">${pic?`<img src="${safe(pic)}" alt="" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.parentElement.textContent='${safe(initial)}'">`:safe(initial)}</span><span style="min-width:0;display:block;flex:1"><b style="display:block;font-size:15px;overflow-wrap:anywhere">${safe(name)}</b><span style="display:block;color:#64748b;font-size:12px;margin-top:3px">${safe(branch)}</span><span style="display:block;color:#2563eb;font-size:12px;font-weight:700;margin-top:5px">${safe(course)}</span></span><i class="fa-solid fa-chevron-right" style="color:#94a3b8"></i></button>`;}).join("");
    box.querySelectorAll("[data-coupon-student]").forEach(btn=>btn.addEventListener("click",()=>openStudent(rows[Number(btn.dataset.couponStudent)])));
  }
  function openStudent(r){const modal=byId("adminCouponStudentModal"),box=byId("adminCouponStudentDetails");if(!modal||!box)return;const name=r.name||r.fullName||r.studentName||"Student",branch=r.branch||r.courseBranch||"-",mobile=r.mobile||r.mobileNumber||r.phone||r.phoneNumber||"-",sid=r.studentId||r.studentID||r.rollNo||r.enrollmentNo||r.enrollmentNumber||r.uid||"-",course=r.courseName||r.courseTitle||r.courseId||"-",pic=r.profilePic||r.photoURL||r.photoUrl||"",email=r.email||"-",date=r.submittedAt||r.createdAt||r.timestamp;const fields=[["Name",name],["Branch",branch],["Mobile Number",mobile],["Student ID / Roll No.",sid],["Email",email],["Course Purchased",course],["Amount",(r.amount!=null?"₹"+r.amount:"-")],["Purchase Status",r.status||"pending"],["Coupon Code",r.couponCode||r.usedCouponCode||r.appliedCouponCode||(typeof r.coupon==="object"?r.coupon?.code:r.coupon)||"-"],["Purchase Date",date?new Date(Number(date)).toLocaleString():"-"]];box.innerHTML=`<div style="text-align:center;margin-bottom:16px">${pic?`<img src="${safe(pic)}" alt="Student profile" style="width:86px;height:86px;object-fit:cover;border-radius:50%;border:3px solid #dbeafe">`:`<div style="width:86px;height:86px;display:grid;place-items:center;margin:auto;border-radius:50%;background:#dbeafe;color:#1d4ed8;font-size:30px;font-weight:900">${safe((name[0]||"S").toUpperCase())}</div>`}<h3 style="margin:9px 0 0;color:#0f172a">${safe(name)}</h3><p style="margin:4px 0;color:#64748b">${safe(branch)}</p></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:9px">${fields.map(([k,v])=>`<div style="padding:11px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px"><small style="display:block;color:#64748b;font-size:10px;font-weight:800;text-transform:uppercase">${safe(k)}</small><b style="display:block;color:#0f172a;font-size:13px;margin-top:5px;overflow-wrap:anywhere">${safe(v)}</b></div>`).join("")}</div>`;modal.style.display="flex";}
  async function persistOwnCouponRecord(){
    const user=auth.currentUser;if(!user||founder()||!ownCouponCode)return;
    const profileSnap=await get(ref(db,"adminProfiles/"+user.uid));
    const profile=profileSnap.exists()?profileSnap.val()||{}:{};
    const displayName=profile.name||user.displayName||(user.email||"Admin").split("@")[0];
    const record={code:ownCouponCode,couponCode:ownCouponCode,adminUid:user.uid,uid:user.uid,adminName:displayName,name:displayName,qrUrl:ownCouponQr||"",couponQrUrl:ownCouponQr||"",active:true,updatedAt:Date.now()};
    await set(ref(db,"publicAdminCoupons/"+ownCouponCode),record);
  }
  async function loadProfile(){
    const user=auth.currentUser;if(!user||founder())return;
    const profileSnap=await get(ref(db,"adminProfiles/"+user.uid));
    const profile=profileSnap.exists()?profileSnap.val()||{}:{};
    const displayName=profile.name||user.displayName||(user.email||"Admin").split("@")[0];
    ownCouponCode=String(profile.couponCode||makeCode(displayName,user.uid)).trim().toUpperCase();
    ownCouponQr=String(profile.couponQrUrl||profile.couponQrImage||"");
    const now=Date.now();
    await update(ref(db,"adminProfiles/"+user.uid),{uid:user.uid,email:user.email||profile.email||"",name:displayName,couponCode:ownCouponCode,couponQrUrl:ownCouponQr,couponQrImage:ownCouponQr,couponCreatedAt:Number(profile.couponCreatedAt||now),updatedAt:now});
    await persistOwnCouponRecord();
    byId("adminPersonalCouponCode").textContent=ownCouponCode;
    const preview=byId("adminCouponQrPreview");
    if(ownCouponQr){preview.src=ownCouponQr;preview.hidden=false;}else{preview.removeAttribute("src");preview.hidden=true;}
    status(ownCouponQr?"Your saved QR is ready. Upload a new image to replace it.":"Your personal coupon code is active. Upload your QR image if required.");
  }
  function listenUsage(){
    if(usageStop){usageStop();usageStop=null;}
    const box=byId("adminCouponUseList");
    const user=studentAuth.currentUser;
    if(!user){if(box)box.innerHTML='<div style="grid-column:1/-1;padding:18px;color:#b91c1c;background:#fef2f2;border-radius:12px">Student Purchase Firebase login नहीं मिला। Admin Panel से Logout करके उसी Email और Password से दोबारा Login करें।</div>';return;}
    // Force a fresh secondary-project token, then attach the live listener.
    Promise.resolve(user.getIdToken(true)).then(()=>{
      if(studentAuth.currentUser?.uid!==user.uid)throw new Error('Student Purchase Firebase session बदल गया है। दोबारा Login करें।');
      usageStop=onValue(ref(studentDb,"utrPurchases"),snap=>{useRows=matchingUsage(collectPurchases(snap));renderUsage();},err=>{
        console.error("Coupon usage read failed",{code:err?.code,message:err?.message,uid:user.uid,email:user.email});
        if(box)box.innerHTML='<div style="grid-column:1/-1;padding:18px;color:#b91c1c;background:#fef2f2;border-radius:12px"><b>Coupon data Permission Denied</b><br>Student Firebase UID: '+safe(user.uid)+'<br>Email: '+safe(user.email||'not available')+'<br><br>Firebase Console → diploma-app-9a378 → Realtime Database → Rules में /utrPurchases के root पर Admin Read Rule Publish करें। यदि यह Founder account नहीं है, तो इसी Student Firebase UID को /admins/'+safe(user.uid)+' = true या /adminAccess/'+safe(user.uid)+' में enabled:true और status:active के साथ Founder द्वारा authorize करें। फिर Refresh करें।</div>';
      });
    }).catch(err=>{console.error('Coupon dashboard auth error',err);if(box)box.innerHTML='<div style="grid-column:1/-1;padding:18px;color:#b91c1c;background:#fef2f2;border-radius:12px">Student Purchase Firebase token/session error: '+safe(err?.message||err)+'. Logout करके दोबारा Login करें।</div>';});
  }
  window.initAdminCouponDashboard=async function(){if(loading||!auth.currentUser)return;loading=true;try{listenUsage();}catch(err){console.error(err);status("Could not load coupon usage: "+(err.message||err),true);}finally{loading=false;}};
  byId("adminCouponQrFile")?.addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;const img=byId("adminCouponQrPreview");img.src=URL.createObjectURL(f);img.hidden=false;status("Image selected. Click Save QR Image to upload it.");});
  byId("adminCouponQrSave")?.addEventListener("click",async()=>{if(!auth.currentUser||founder())return;const file=byId("adminCouponQrFile")?.files?.[0];if(!file&&!ownCouponQr){status("Please select a QR image first.",true);return;}const btn=byId("adminCouponQrSave");btn.disabled=true;try{status("Uploading QR image…");const url=file?await cloudUpload(file):ownCouponQr;await update(ref(db,"adminProfiles/"+auth.currentUser.uid),{couponCode:ownCouponCode,couponQrUrl:url,couponQrImage:url,couponQrUpdatedAt:Date.now()});ownCouponQr=url;await persistOwnCouponRecord();byId("adminCouponQrPreview").src=url;byId("adminCouponQrPreview").hidden=false;byId("adminCouponQrFile").value="";status("Coupon QR saved successfully.");}catch(err){console.error(err);status("QR save failed: "+(err.message||err),true);}finally{btn.disabled=false;}});
  byId("adminCouponCopy")?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(ownCouponCode||byId("adminPersonalCouponCode").textContent);const b=byId("adminCouponCopy");b.innerHTML='<i class="fa-solid fa-check"></i> Copied';setTimeout(()=>b.innerHTML='<i class="fa-regular fa-copy"></i> Copy Code',1300);}catch(_){status("Coupon code: "+ownCouponCode);}});
  byId("adminCouponShare")?.addEventListener("click",async()=>{const code=ownCouponCode||byId("adminPersonalCouponCode")?.textContent||"";const text="Use my Diploma Engineers coupon code: "+code;if(navigator.share){try{await navigator.share({title:"Diploma Engineers Coupon",text});}catch(e){if(e?.name!=="AbortError")status("Share failed. Copy the code and share it manually.",true);}}else{try{await navigator.clipboard.writeText(text);status("Coupon sharing text copied. Paste it into WhatsApp or another app.");}catch(_){status(text);}}});
  byId("adminCouponRefresh")?.addEventListener("click",()=>{loadProfile().then(listenUsage).catch(err=>status(err.message||String(err),true));});
  byId("adminCouponStudentClose")?.addEventListener("click",()=>{byId("adminCouponStudentModal").style.display="none";});
  byId("adminCouponStudentModal")?.addEventListener("click",e=>{if(e.target.id==="adminCouponStudentModal")e.currentTarget.style.display="none";});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&byId("adminCouponStudentModal"))byId("adminCouponStudentModal").style.display="none";});
})();


// Expose activity helpers to Founder Coupon Manager (a separate classic script).
// ES-module declarations are not global unless explicitly attached to window.
window.activityDateKey = activityDateKey;
window.activityTodayKey = activityTodayKey;
window.activityKeyAddDays = activityKeyAddDays;
window.activityDayDiff = activityDayDiff;
window.activityOwner = activityOwner;




/* ===== Next original module script ===== */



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


