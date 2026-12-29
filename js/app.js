/* Diploma Engineers combined JavaScript. Original blocks run in their original order. */
(async function(){
try {
async function runModule0() {
const {initializeApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
const {getDatabase, ref, set, get, update, child, onValue, runTransaction, push, query, orderByChild, limitToLast} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const DE_SPECIAL_ACCOUNT_UID = "0wUQgXKdvCTbCBOo369OL2r9dj23";
  // Use the authenticated Firebase UID captured by onAuthStateChanged as the primary source.
  window.__deModerationAuthorized = false;
  const isDESpecialAccount = () => window.__deModerationAuthorized === true || auth.currentUser?.uid === DE_SPECIAL_ACCOUNT_UID;

  /* LOADER TIMEOUT & ANIMATION */
  document.addEventListener("DOMContentLoaded", function(){
    const loader = document.getElementById("page-loader");
    const bar = document.getElementById("progress-bar");
    const percent = document.getElementById("progress-percent");

    let progress = 8;
    document.body.style.overflow = "hidden";
    // Keep the loader visible while Firebase restores the persisted session.
    // The auth observer, not an arbitrary timer, decides when the app/login is ready.
    const timer = setInterval(function(){
      progress = Math.min(progress + 3, 92);
      if (bar) bar.style.width = progress + "%";
      if (percent) percent.textContent = progress + "%";
      if (progress >= 92) clearInterval(timer);
    }, 90);
  });

  window.__deFinishStartupLoader = function(){
    const loader = document.getElementById("page-loader");
    const bar = document.getElementById("progress-bar");
    const percent = document.getElementById("progress-percent");
    if (bar) bar.style.width = "100%";
    if (percent) percent.textContent = "100%";
    setTimeout(function(){
      if (loader) loader.classList.add("hide");
      document.body.style.overflow = "";
    }, 180);
  };

  /* FIREBASE CONFIGS */
  
/*
 SECURITY MODEL:
 - This is the STUDENT Firebase project: diploma-app-9a378.
 - Students may create/read their own purchase requests.
 - Students may READ their own courseAccess.
 - Students must NEVER be allowed to WRITE courseAccess.
 - Only the admin account/session configured in the Course Firebase rules
   can create verified courseAccess records.
*/

const firebaseConfig = {
    apiKey: "AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ",
    authDomain: "diploma-app-9a378.firebaseapp.com",
    databaseURL: "https://diploma-app-9a378-default-rtdb.firebaseio.com",
    projectId: "diploma-app-9a378",
    storageBucket: "diploma-app-9a378.firebasestorage.app",
    messagingSenderId: "160233059797",
    appId: "1:160233059797:web:be38130ed64f8bd0afb95c"
  };

  const newsFirebaseConfig = {
    apiKey: "AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",
    authDomain: "diplomaengineers-869df.firebaseapp.com",
    databaseURL: "https://diplomaengineers-869df-default-rtdb.firebaseio.com",
    projectId: "diplomaengineers-869df",
    storageBucket: "diplomaengineers-869df.appspot.com",
    messagingSenderId: "356779436080",
    appId: "1:356779436080:web:4b28da380e547420d0e5f5"
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getDatabase(app);
  // Only the display name is public; private student profile data remains protected.
  window.__deGetReferralProfileName = async function(uid){
    if(!uid || !/^[A-Za-z0-9_-]{10,128}$/.test(String(uid))) return "";
    try {
      const publicSnap = await get(ref(db, "publicReferralProfiles/" + String(uid)));
      const publicName = publicSnap.exists() ? String(publicSnap.val()?.name || "").trim() : "";
      if(publicName) return publicName;
      // Backward-compatible fallback: older accounts may not yet have a public referral profile.
      const userSnap = await get(ref(db, "users/" + String(uid)));
      if(userSnap.exists()) return String(userSnap.val()?.name || userSnap.val()?.displayName || "").trim();
      return "";
    } catch(error) { console.warn("Referral name lookup failed:", error?.code || error); return ""; }
  };
  const provider = new GoogleAuthProvider();

  const newsApp = initializeApp(newsFirebaseConfig, "newsApp");
  const newsDb = getDatabase(newsApp);

  async function syncOwnReferralPublicProfile(user, profile){
    if(!user?.uid) return;
    const name=String(profile?.name || user.displayName || user.email?.split("@")[0] || "Diploma Engineers User").trim().slice(0,80);
    if(name) try{await set(ref(db,"publicReferralProfiles/"+user.uid),{name,updatedAt:Date.now()});}catch(e){console.warn("Public referral profile save failed:",e?.code||e);}
  }
  // Preserve referral attribution across refreshes and the login/signup screen.
  try{const incomingRef=new URLSearchParams(location.search).get("ref");if(incomingRef&&/^[A-Za-z0-9_-]{10,128}$/.test(incomingRef)){sessionStorage.setItem("de_pending_referral_uid",incomingRef);localStorage.setItem("de_pending_referral_uid",incomingRef);}}catch(_){}
  window.__deRefreshAuthReferralBanner = async function(){
    const box=document.getElementById("deAuthReferralInvite"), nameEl=document.getElementById("deAuthReferralName");
    if(!box || !nameEl) return;
    let inviterUid="";
    try{inviterUid=new URLSearchParams(location.search).get("ref")||sessionStorage.getItem("de_pending_referral_uid")||localStorage.getItem("de_pending_referral_uid")||"";}catch(_){}
    if(!inviterUid || !/^[A-Za-z0-9_-]{10,128}$/.test(inviterUid) || (auth.currentUser && auth.currentUser.uid===inviterUid)){box.hidden=true;return;}
    box.hidden=false; nameEl.textContent="Loading…";
    const inviterName=await window.__deGetReferralProfileName(inviterUid);
    nameEl.textContent=inviterName||"Diploma Engineers Student";
  };
  window.__deRefreshAuthReferralBanner();

  let isRegister = false;
  let isEditingProfile = false;
  let currentUserData = {};
  let usageTimerInterval = null;
  let secondsSpent = 60;

  const defaultPage = "homePage";

  /*
   * EXTERNAL FILE MAP
   * Each branch/course is loaded inside an isolated iframe.
   * This prevents CSS/JS/Firebase from a child HTML file from
   * breaking or slowing the main app. Keep these files in the
   * same folder as this app.html (or change the paths below).
   */
  const EXTERNAL_FILE_MAP = Object.freeze({
    civil: "civil.html",
    computer: "computer.html",
    electrical: "electrical.html",
    electronics: "electronics.html",
    mechanical: "mechanical.html",
    it: "it.html",
    agricultural: "agricultural.html",
    admitPage: "admitcard.html",
    resultPage: "result.html",
    groupsPage: "app-group.html",
    syllabusPage: "app-syllabus.html",

  });

  const externalBranches = Object.keys(EXTERNAL_FILE_MAP);
  const externalLoadTimers = new Map();

// Optional JS for continuous Auto-Scroll Right-to-Left effect
window.addEventListener('DOMContentLoaded', () => {
  const slider = document.getElementById('facultySlider');
  if (!slider) return;

  let scrollSpeed = 1;
  let isHovered = false;
  slider.addEventListener('mouseenter', () => isHovered = true);
  slider.addEventListener('mouseleave', () => isHovered = false);
  slider.addEventListener('touchstart', () => isHovered = true, {passive:true});
  slider.addEventListener('touchend', () => isHovered = false, {passive:true});

  setInterval(() => {
    if (!isHovered && slider.scrollWidth > slider.clientWidth) {
      slider.scrollLeft += scrollSpeed;
      if (slider.scrollLeft >= (slider.scrollWidth - slider.clientWidth - 1)) slider.scrollLeft = 0;
    }
  }, 30);
});

  /* FACULTY PROFILE ID CARD */
  const facultyProfiles = {
    anubhav: {
      name: 'Anubhav Gangwar',
      role: 'Founder & CEO',
      branch: 'CIVIL ENGINEERING',
      btechCollege: '—',
      diplomaCollege: 'Jawaharlal Nehru Polytechnic',
      bio: 'Building digital learning solutions for diploma students.',
      experience: '4+ Years',
      metaRole: 'Founder / CEO',
      image: 'https://anubhavfinance.wordpress.com/wp-content/uploads/2025/09/1000210734.png',
      socials: [
        {icon:'fab fa-whatsapp', url:'https://wa.me/', label:'WhatsApp'},
        {icon:'fab fa-telegram', url:'https://t.me/diploma_engineers7', label:'Telegram'},
        {icon:'fab fa-youtube', url:'https://youtube.com/@diploma_engineers7', label:'YouTube'},
        {icon:'fab fa-instagram', url:'#', label:'Instagram'}
      ]
    },
    mukesh: {
      name: 'Mukesh Singh', role: 'Co-founder / News Expert', branch: 'NEWS & UPDATES',
      btechCollege: '—', diplomaCollege: '—',
      bio: 'Helping students with educational news, updates and guidance.', experience: '4+ Years', metaRole: 'Co-founder',
      image: 'https://anubhavfinance.wordpress.com/wp-content/uploads/2026/08/img_20260814_2345267399853346496252617.png',
      socials: [
        {icon:'fab fa-whatsapp', url:'https://wa.me/', label:'WhatsApp'},
        {icon:'fab fa-telegram', url:'https://t.me/diploma_engineers7', label:'Telegram'},
        {icon:'fab fa-youtube', url:'https://youtube.com/@diploma_engineers7', label:'YouTube'},
        {icon:'fab fa-instagram', url:'#', label:'Instagram'}
      ]
    },
    rambohd: {
      name: 'Rambohd Yadav', role: 'Content Admin', branch: 'DIPLOMA ENGINEERS',
      btechCollege: '—', diplomaCollege: '—',
      bio: 'Managing and supporting learning content for diploma students.', experience: '3+ Years', metaRole: 'Content Admin',
      image: 'https://anubhavfinance.wordpress.com/wp-content/uploads/2026/08/img_20260814_2355137798351973400648930.png',
      socials: [
        {icon:'fab fa-whatsapp', url:'https://wa.me/', label:'WhatsApp'},
        {icon:'fab fa-telegram', url:'https://t.me/diploma_engineers7', label:'Telegram'},
        {icon:'fab fa-youtube', url:'https://youtube.com/@diploma_engineers7', label:'YouTube'},
        {icon:'fab fa-instagram', url:'#', label:'Instagram'}
      ]
    }
  };

  window.openFacultyProfile = function(id) {
    const data = facultyProfiles[id];
    const modal = document.getElementById('facultyProfileModal');
    if (!data || !modal) return;
    document.getElementById('facultyProfileAvatar').src = data.image;
    document.getElementById('facultyProfileAvatar').alt = data.name;
    document.getElementById('facultyProfileName').textContent = data.name;
    document.getElementById('facultyProfileRole').textContent = data.role;
    document.getElementById('facultyProfileBio').textContent = data.bio || '—';
    document.getElementById('facultyProfileBranch').textContent = data.branch || '—';
    document.getElementById('facultyProfileExperience').textContent = data.experience || '—';
    document.getElementById('facultyProfileBtechCollege').textContent = data.btechCollege || '—';
    document.getElementById('facultyProfileDiplomaCollege').textContent = data.diplomaCollege || '—';
    const socials = document.getElementById('facultySocialRow');
    socials.innerHTML = data.socials.map(s => `<a class="faculty-social-btn" href="${s.url}" ${s.url !== '#' ? 'target="_blank" rel="noopener noreferrer"' : ''} aria-label="${s.label}"><i class="${s.icon}"></i></a>`).join('');
    modal.classList.add('show');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('faculty-modal-open');
  };

  window.shareFacultyProfile = async function() {
    const name=document.getElementById('facultyProfileName')?.textContent||'Faculty Profile';
    const role=document.getElementById('facultyProfileRole')?.textContent||'';
    const shareData={title:name,text:`${name}${role?' · '+role:''} | Diploma Engineers`,url:window.location.href};
    try{if(navigator.share) await navigator.share(shareData); else if(navigator.clipboard){await navigator.clipboard.writeText(window.location.href);alert('Profile link copied!');}}catch(e){}
  };

  window.closeFacultyProfile = function(event) {
    if (event && event.target !== event.currentTarget) return;
    const modal = document.getElementById('facultyProfileModal');
    if (!modal) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('faculty-modal-open');
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeFacultyProfile();
      window.closeStreakModal();
    }
  });



  /* ============================================================
     TRENDING SUBJECTS - LOAD tranding.html INSIDE HOME PAGE
     ============================================================ */
  window.loadTrendingPage = function(forceReload = false){
    const frame = document.getElementById('trendingFrame');
    const loading = document.querySelector('#trendingFetchWrap .home-external-loading');
    const errorBox = document.getElementById('trendingFetchError');
    if(!frame) return;

    if(forceReload){
      frame.src = 'about:blank';
      if(loading) loading.style.display = 'flex';
      if(errorBox) errorBox.style.display = 'none';
    }

    if(!forceReload && frame.dataset.loaded === 'true') return;

    const timeout = setTimeout(() => {
      if(frame.dataset.loaded !== 'true'){
        if(loading) loading.style.display='none';
        if(errorBox) errorBox.style.display='flex';
      }
    }, 12000);

    frame.onload = function(){
      clearTimeout(timeout);
      frame.dataset.loaded='true';
      if(loading) loading.style.display='none';
      if(errorBox) errorBox.style.display='none';
      frame.style.display='block';

      // Same-origin height adjustment for pages with dynamic content.
      const resize = () => {
        try{
          const doc = frame.contentDocument;
          if(!doc) return;
          const h = Math.max(220, Math.min(280,
            doc.documentElement.scrollHeight || doc.body.scrollHeight || 252));
          frame.style.height = h + 'px';
        }catch(e){
          // Ignore cross-origin resize restrictions.
        }
      };
      resize();
      setTimeout(resize, 250);
      setTimeout(resize, 800);
    };

    frame.onerror = function(){
      clearTimeout(timeout);
      if(loading) loading.style.display='none';
      if(errorBox) errorBox.style.display='flex';
    };

    frame.src = 'tranding-no-box.html';
  };

  /* Home semester slider shortcuts into the embedded Test Series folder browser. */
  window.openHomeTestSeries = function(semesterLabel) {
    if (typeof window.navigateTo === 'function') window.navigateTo('testSeriesPage');
    const search = document.getElementById('deTsSearch');
    if (search) {
      search.value = semesterLabel || '';
      search.dispatchEvent(new Event('input', {bubbles:true}));
    }
    if (typeof window.deTsResetPath === 'function') window.deTsResetPath();
    window.scrollTo({top:0,left:0,behavior:'smooth'});
  };

  /* ROUTER & NAVIGATION SYSTEM */
  window.navigateTo = function(pageId, pushToHistory = true) {
    // Profile is a protected destination: only the explicitly activated real
    // profile icon may route here. This guard sits in the base router so it
    // also covers inline handlers, delegated handlers, and later wrappers.
    if (pageId === 'profilePage' && window.__deProfileIconRoutePermit !== true && window.__deDrawerProfileRequest !== true) {
      console.warn('[Diploma Engineers] Blocked unintended Profile navigation.');
      return false;
    }
    if(pageId === 'profilePage' && auth.currentUser){ refreshAdminAccess(auth.currentUser); }
    const target = document.getElementById(pageId);
    if (!target && !EXTERNAL_FILE_MAP[pageId]) {
      console.warn("Unknown page:", pageId);
      pageId = defaultPage;
    }

    if (EXTERNAL_FILE_MAP[pageId]) {
      loadPortalFromFile(pageId);
    }

    if (pageId === 'leaderboardPage') { loadLeaderboardData(); switchCoinDashboardTab('leaderboard'); }
    if (pageId === 'feedbackPage') { loadFeedbackData(); initFeedbackForm(); }
    if (pageId === 'homePage') loadTrendingPage(false);
    if (pageId === 'booksPage') initEmbeddedBooks();
    if (pageId === 'communityPage' || pageId === 'rewardsPage') loadInviteRewards();
    if (pageId === 'testSeriesPage' && typeof window.initEmbeddedTestSeries === 'function') window.initEmbeddedTestSeries();
    if (pageId === 'testRunnerPage' && typeof window.initEmbeddedTestRunner === 'function') window.initEmbeddedTestRunner(window.__pendingTestId || '');
    if (pageId === 'profilePage') refreshAdminAccess(auth.currentUser);
    renderPageUI(pageId);

    if (pushToHistory) {
      history.pushState({ pageId }, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({top:0, left:0, behavior:'instant'});
  };

  window.goBack = function() {
    const activePage = document.querySelector('.page.active-page');
    const activeId = activePage ? activePage.id : '';

    // Phone-style folder navigation: the single top-bar back button first
    // moves up one folder instead of leaving the Test Series page.
    if (activeId === 'testSeriesPage' && typeof window.deTsGoBack === 'function') {
      if (window.deTsGoBack()) return;
      navigateTo(defaultPage, false);
      return;
    }

    // While taking a test, return to the published-test folders in the app.
    if (activeId === 'testRunnerPage') {
      navigateTo('testSeriesPage');
      return;
    }

    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigateTo(defaultPage, false);
    }
  };

  window.addEventListener("popstate", (e) => {
    const pageId = e.state?.pageId || defaultPage;
    if (EXTERNAL_FILE_MAP[pageId]) loadPortalFromFile(pageId);
    if (pageId === 'leaderboardPage') loadLeaderboardData();
    if (pageId === 'feedbackPage') { loadFeedbackData(); initFeedbackForm(); }
    if (pageId === 'homePage') loadTrendingPage(false);
    if (pageId === 'booksPage') initEmbeddedBooks();
    if (pageId === 'testSeriesPage' && typeof window.initEmbeddedTestSeries === 'function') window.initEmbeddedTestSeries();
    if (pageId === 'testRunnerPage' && typeof window.initEmbeddedTestRunner === 'function') window.initEmbeddedTestRunner(window.__pendingTestId || '');
    if (pageId === 'profilePage') refreshAdminAccess(auth.currentUser);
    renderPageUI(pageId);
    window.scrollTo({top:0, left:0, behavior:'instant'});
  });


  /* =========================================================
     EMBEDDED BOOKS SECTION
     Replaces the old book.html fetch/iframe.
  ========================================================= */
  let embeddedBooksInitialized = false;
  function initEmbeddedBooks() {
    const page = document.getElementById('booksPage');
    if(!page || embeddedBooksInitialized) return;
    const grid=page.querySelector('#booksGrid'), search=page.querySelector('#bookSearch'), count=page.querySelector('#bookCount'), noBooks=page.querySelector('#noBooks');
    // bookCount was removed from the redesigned Books UI, so it must be optional.
    // Validate only elements actually required for displaying books before marking init complete.
    if(!grid || !search || !noBooks) return;
    embeddedBooksInitialized = true;

    const defaultBooks=[
{title:"Applied Mathematics I",category:"Common",pdf:"https://drive.google.com/file/d/1Rf0MKJ4Z-zbaC5qr8mdVMrOL9TAelDdH/view?usp=drivesdk"},
{title:"Applied Physics I",category:"Common",pdf:"https://drive.google.com/file/d/1dolduK9Kq7du3-kfCrYXUxhmn_sLjzpP/view?usp=drivesdk"},
{title:"Applied Chemistry",category:"Common",pdf:"https://drive.google.com/file/d/1hSdXYyC3Nvyp1PxUaj-LhBp_o3rr8R5F/view?usp=drivesdk"},
{title:"Communication Skills",category:"Common",pdf:"https://drive.google.com/file/d/1ln7z6ak2Fp-wMVnBo9bzCL61xKh65ytm/view?usp=drivesdk"},
{title:"Engineering Drawing",category:"Common",pdf:"https://drive.google.com/file/d/1Tos3wifPCzR93ZmSeOjQ9ucCU1fKpWiD/view?usp=drivesdk"},
{title:"Applied Mathematics II",category:"Common",pdf:"https://drive.google.com/file/d/1XO-XRVEUFM7FBFoQ5kLnTpdigF28y_uM/view?usp=drivesdk"},
{title:"Applied Physics II",category:"Common",pdf:"https://drive.google.com/file/d/19HiDa2-ol9oM-3vjdvAgaKtc_KJH-uKv/view?usp=drivesdk"},
{title:"Fundamentals of Electrical & Electronics Engineering",category:"Common",pdf:"https://drive.google.com/file/d/1MFVrVnJtPv2L5kpIEc4d4FFlbkrxjLZs/view?usp=drivesdk"},
{title:"Engineering Mechanics",category:"Common",pdf:"https://drive.google.com/file/d/1pq5Z5qPpvQXA8LsyOG8LTT_dVqL8q6D8/view?usp=drivesdk"},
{title:"Environmental Studies",category:"Common",pdf:"https://drive.google.com/file/d/1LuaMc-eJ7NgOg-LXK5j2UMSf9ay6s3U0/view?usp=drivesdk"},
{title:"Introduction to IT Systems",category:"Common",pdf:"https://drive.google.com/file/d/1YAQHoQ-wmm4s0Evu2LtkHEaO-cSX8A7s/view?usp=drivesdk"},

{title:"Digital Electronics",category:"Electronics",pdf:"https://drive.google.com/file/d/1nzCjC4pH2GtN8xdyZNhfB7hngvVAmzIP/view?usp=drivesdk"},
{title:"Electronic Devices & Circuits",category:"Electronics",pdf:"https://drive.google.com/file/d/1V5kX7tZbbRaWHjiwWXqK6ozHf1bRuMTX/view?usp=drivesdk"},
{title:"Linear Integrated Circuits",category:"Electronics",pdf:"https://drive.google.com/file/d/1-l1df23wWuXiMPdNgw7QRfuSNWkCpFsV/view?usp=drivesdk"},
{title:"Principles of Electronic Communication",category:"Electronics",pdf:"https://drive.google.com/file/d/1O3UphaKLM00J5oMKAGXaR3Q93N0hhZ3E/view?usp=drivesdk"},
{title:"Microprocessor & Applications",category:"Electronics",pdf:"https://drive.google.com/file/d/1O3UphaKLM00J5oMKAGXaR3Q93N0hhZ3E/view?usp=drivesdk"},
{title:"Electronic Instrumentation & Measurements",category:"Electronics",pdf:"https://drive.google.com/file/d/17bOb-Xzv6c9FIt9UCRdl74eFPqB4vZMX/view?usp=drivesdk"},

{title:"Operating Systems",category:"Computer Science",pdf:"https://drive.google.com/file/d/1Rddlh6aYREcWXwkTOKpY-wzNkRnudhh5/view?usp=drivesdk"},
{title:"Database Management System",category:"Computer Science",pdf:"https://drive.google.com/file/d/1do0dIKwq52cTyVzS1MB7d37eU97GfKdH/view?usp=drivesdk"},
{title:"Computer Network",category:"Computer Science",pdf:"https://drive.google.com/file/d/17yNX5t_oZD9enkGVJi1sVmJOzbOp7lOe/view?usp=drivesdk"},
{title:"Data Structures using C",category:"Computer Science",pdf:"https://drive.google.com/file/d/1gOTadjGjfQ0xqUf2ea0LOj2ryDYx4zcC/view?usp=drivesdk"},

{title:"Construction Materials",category:"Civil",pdf:"https://drive.google.com/file/d/1_QmtCq45r8oN_Y5Fz6wu8yYc3BETVs3F/view?usp=drivesdk"},
{title:"Basic Surveying",category:"Civil",pdf:"https://drive.google.com/file/d/11pha_oswnd1cq2f6viKmnN-YqsaeRgmf/view?usp=drivesdk"},
{title:"Mechanics of Material",category:"Civil",pdf:"https://drive.google.com/file/d/1-SROcpofwqptR9pkko5kp9asU6TvGw5p/view?usp=drivesdk"},
{title:"Building Construction",category:"Civil",pdf:"https://drive.google.com/file/d/16B3Uyw_i0ez4lxTqzW_SXQT3rz8sq_m0/view?usp=drivesdk"},
{title:"Building Planning and Drawings",category:"Civil",pdf:"https://drive.google.com/file/d/15DbXrl9M1yi_hBwR_izB9282Lu7W07iK/view?usp=drivesdk"},
{title:"Concrete Technology",category:"Civil",pdf:"https://drive.google.com/file/d/1Qytl1kijygjD9nd_k29EY_K7vFE6MEZ4/view?usp=drivesdk"},

{title:"Hydraulics",category:"Civil",pdf:"https://drive.google.com/file/d/1uBFhBlfJFNAhOpHapipZ34C1NYe9bV6i/view?usp=drivesdk",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_000000006b4c71fabe2f28f3d1606bc65031768841505822370.png"},
{title:"Advance Surveying",category:"Civil",pdf:"https://drive.google.com/file/d/1UKdZaIyHhU9G8vhfYGwCNluV5ysFZbke/view?usp=drivesdk",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000feb471fabf9d4dfbc02cdcd16677883179639530415.png"},
{title:"Reinforced Cement Concrete Structures",category:"Civil",pdf:"https://drive.google.com/file/d/1Ia428egQcln55wixF0bXBSsn0_CmZiBp/view?usp=drivesdk"},
{title:"RCC Drawing",category:"Civil",pdf:"https://drive.google.com/file/d/1_W8l5L3xMObDurzUTnzHDMLV_AFw47sx/view?usp=drivesdk"},
{title:"Theory of Structure",category:"Civil",pdf:"https://drive.google.com/file/d/1LC2KoSZgXQwmOFtjnfsZ82xv9ei2Bau6/view?usp=drivesdk",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000dc4071fab0ad22789068dbc16591845741006678394.png"},
{title:"Water Resource Engineering",category:"Civil",pdf:"https://drive.google.com/file/d/1CKiaKHfk4Odd4RhVe1IRzNYbHoZZXFQp/view?usp=drivesdk",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000b09c71faa3990755017401f45126630317016264298.png"},
{title:"Public Health Engineering",category:"Civil",pdf:"https://drive.google.com/file/d/1GS0gG57cS337Kqhg_fop5ozKkaGBBQtY/view?usp=drivesdk",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000f45c72079311416363f02c394789402397388481580.png"},

{title:"Electric Power Transmission and Distribution",category:"Electrical",pdf:"https://drive.google.com/file/d/1VKIyK_QNRuEw-AD64bBcMWv5U30PuEeR/view?usp=drivesdk"},
{title:"Electric Machine – II",category:"Electrical",pdf:"https://drive.google.com/file/d/1BRE8Z6g6XdchlXmFF1L3XOcSB3FBdp7f/view?usp=drivesdk"},

{title:"Applied Physics 2nd",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/17785269967038020828650364357425.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/appliedphysics-iie-bookbydiplomaengineers28129-2.pdf"},
{title:"Applied Mathematics 2nd",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/17785238848774900651388760755359.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/mathematics-ii_75660889_2026_05_09_15_4128129.pdf"},
{title:"FEEE",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/17785266369195650990413638221471.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/feeee-bookbydiplomaengineers28329.pdf"},
{title:"IT System",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/17785265939797081237430626543045.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/itsysteme-bookbydiplomaengineers.pdf"},
{title:"Engineering Mechanics E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000e7c071faa2f37eca05072fdb556745736750219695.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/engineeringmechanicse-bookbydiplomaengineers.pdf"},
{title:"Environmental Science E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/17785265939797081237430626543045.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/environmentalsciencee-bookbydiplomaengineers.pdf"},
{title:"Advanced Surveying E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000feb471fabf9d4dfbc02cdcd16677883179639530415.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/advancedsurveyinge-bookbydiplomaengineers-1.pdf"},
{title:"Hydraulics E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_000000006b4c71fabe2f28f3d1606bc65031768841505822370.png",pdf:"https://anubhav.finance.blog/wp-content/uploads/2026/05/hydraulicse-bookbydiplomaengineers-3.pdf"},
{title:"Theory Of Structures E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000dc4071fab0ad22789068dbc16591845741006678394.png",pdf:"https://anubhav.finance.blog/wp-content/uploads/2026/05/theoryofstructurese-bookbydiplomaengineers-2.pdf"},
{title:"Water Resource Engineering E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000b09c71faa3990755017401f45126630317016264298.png",pdf:"https://anubhav.finance.blog/wp-content/uploads/2026/05/waterresourceengineeringe-bookbydiplomaengineers-6.pdf"},
{title:"Public Health Engineering E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000f45c72079311416363f02c394789402397388481580.png",pdf:"https://anubhav.finance.blog/wp-content/uploads/2026/05/publicheathengineeringe-bookbydiplomaengineers-4.pdf"},
{title:"CMAED",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000dbac7207a1d60542f858e24f8037818545726630343.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2024/11/construction-management-and-entrepreneur-development.pdf"},
{title:"RMB",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_000000003f287207bf60eebf4e92a2608799479752795647630.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2024/11/repiar-and-maintenace-of-building.pdf"},
{title:"DSS",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_000000001de07209a07ffc60998b7f621099887786772814605.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2024/11/desigen-of-steei-structure33.pdf"},
{title:"QSV",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000aba071fa9c8274e589af326e1002361587254253798.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2024/11/estimating-costing-valuation.pdf"},
{title:"RCC E-Book",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000c3a47207a300da5a2b16e3c32129627255035854469.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2024/11/reinforcement-cement-concrete.pdf"},
{title:"Earthquake Engineering",category:"E-Notes",image:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/05/file_00000000e29472078fd4e34ab989848f7428787996213601794.png",pdf:"https://anubhavfinance.wordpress.com/wp-content/uploads/2026/03/earthquakeengineeringbyanubhavgangwar.pdf"}
];

    defaultBooks.forEach(book=>{
      book.ownerUid='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
      book.ownerName='Founder';
      book.ownerDesignation='Founder & CEO';
    });
    function escapeHTML(value){return String(value||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');}
    function fallbackCover(title){const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><rect width="600" height="800" fill="#f1f5f9"/><rect x="55" y="55" width="490" height="690" rx="22" fill="#fff" stroke="#dbe2ea"/><text x="300" y="330" text-anchor="middle" font-size="110">📖</text><text x="300" y="455" text-anchor="middle" font-family="Arial" font-size="28" font-weight="700" fill="#334155">${escapeHTML(title).replace(/&quot;/g,'"')}</text></svg>`;return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);}
    function cleanURL(value){try{const u=new URL(String(value||''));return (u.protocol==='https:'||u.protocol==='http:')?u.href:'';}catch(e){return '';}}
    function getBookTime(book){const value=book.timestamp??book.createdAt??book.uploadedAt??book.updatedAt??book.created_at??0;if(typeof value==='number')return value;const parsed=Date.parse(value);return Number.isNaN(parsed)?0:parsed;}
    let allBooks=[...defaultBooks],firebaseBooks=[];
    // Keep the original built-in collection and merge live books from the Admin Panel.
    // Admin entries take priority when the same title is updated with a new PDF/link.
    function bookTitle(book){return String(book.title||book.name||book.bookTitle||book.bookName||book.book_name||book.subjectName||'Book').trim();}
    function bookUrl(book){return cleanURL(book.pdf||book.link||book.file||book.url||book.pdfUrl||book.fileUrl||book.pdfLink||book.bookLink||book.downloadUrl||book.downloadURL||book.fileURL||book.file_link||book.pdf_link||book.bookUrl||book.book_url||book.driveLink||book.driveUrl||'');}
    function bookKeyTitle(book){return bookTitle(book).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
    function mergeBooks(){
      const latest=[...firebaseBooks].sort((a,b)=>getBookTime(b)-getBookTime(a));
      const merged=[],seenUrls=new Set(),seenTitles=new Set();
      // Admin-panel records first so an updated admin book supersedes the old built-in entry.
      for(const book of [...latest,...defaultBooks]){
        const url=bookUrl(book);if(!url)continue;
        const normalizedUrl=url.replace(/[?#].*$/,'').replace(/\/$/,'').toLowerCase();
        const titleKey=bookKeyTitle(book);
        if(seenUrls.has(normalizedUrl)||seenTitles.has(titleKey))continue;
        seenUrls.add(normalizedUrl);if(titleKey)seenTitles.add(titleKey);merged.push(book);
      }
      allBooks=merged;
    }
    function renderBooks(){
      const query=search.value.trim().toLowerCase();
      const filtered=allBooks.filter(book=>{const title=bookTitle(book).toLowerCase();const category=String(book.category||book.branch||book.subject||'').toLowerCase();return !query||title.includes(query)||category.includes(query);});
      if(count)count.textContent=filtered.length+(filtered.length===1?' Book':' Books');grid.innerHTML='';noBooks.style.display=filtered.length?'none':'block';
      filtered.forEach(book=>{
        const title=bookTitle(book);const pdf=bookUrl(book);if(!pdf)return;
        const card=document.createElement('article');card.className='book-card';const cover=document.createElement('div');cover.className='book-cover';const img=document.createElement('img');img.alt=title;img.width=210;img.height=297;img.decoding='async';img.loading='lazy';img.fetchPriority='low';const info=document.createElement('div');info.className='book-info';const titleEl=document.createElement('div');titleEl.className='book-title';titleEl.textContent=title;info.appendChild(titleEl);cover.appendChild(img);card.appendChild(cover);card.appendChild(info);grid.appendChild(card);
        function driveThumb(url){const m=String(url||'').match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/);return m?'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w1000':'';}
        const image=cleanURL(book.image||book.thumbnail||book.thumb||book.cover||book.imageUrl||book.thumbnailUrl||book.coverUrl||'')||driveThumb(pdf);img.src=image||fallbackCover(title);img.onload=()=>cover.classList.add('is-loaded');img.onerror=()=>{img.onerror=null;cover.classList.add('is-loaded');const fb=fallbackCover(title);if(img.src!==fb)img.src=fb};
        card.setAttribute('role','link');card.setAttribute('tabindex','0');card.setAttribute('aria-label','Open '+title);const openBookLink=()=>{const directUrl=bookUrl(book);if(directUrl)window.open(directUrl,'_blank','noopener,noreferrer');};card.addEventListener('click',openBookLink);card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openBookLink();}});
      });
    }
    function renderLatestBooks(){
      const rail=document.getElementById('latestBooksRail');if(!rail)return;
      const latest=[...allBooks].filter(book=>bookUrl(book)).sort((a,b)=>getBookTime(b)-getBookTime(a)).slice(0,10);
      rail.innerHTML='';
      latest.forEach(book=>{const title=bookTitle(book);const url=bookUrl(book);if(!url)return;
        const card=document.createElement('button');card.type='button';card.className='latest-book-card';card.setAttribute('aria-label','Open '+title);
        const cover=document.createElement('div');cover.className='latest-book-cover';const img=document.createElement('img');img.loading='lazy';img.alt=title;const thumb=String(book.image||book.thumbnail||book.thumb||book.cover||book.imageUrl||book.thumbnailUrl||book.coverUrl||'');img.src=cleanURL(thumb)||fallbackCover(title);img.onerror=()=>{img.onerror=null;img.src=fallbackCover(title)};cover.appendChild(img);
        const name=document.createElement('div');name.className='latest-book-name';name.textContent=title;const tag=document.createElement('span');tag.className='latest-book-tag';tag.textContent=String(book.category||'E-Book');card.append(cover,name,tag);card.addEventListener('click',()=>window.open(url,'_blank','noopener,noreferrer'));rail.appendChild(card);
      });
      if(!latest.length){rail.innerHTML='<div style="padding:16px;color:#64748b;font-size:13px">Latest books will appear here.</div>';}
    }
    search.addEventListener('input',renderBooks);renderBooks();renderLatestBooks();
    try{
      // This is the same Firebase project/path used by the Diploma Engineers Admin Panel.
      onValue(ref(newsDb,'books'),snapshot=>{
        firebaseBooks=[];
        if(snapshot.exists())snapshot.forEach(child=>{
          const data=child.val();
          if(data&&typeof data==='object')firebaseBooks.push({id:child.key,...data});
        });
        mergeBooks();renderBooks();renderLatestBooks();
      },error=>{
        console.error('Firebase Admin Panel books read error:',error);
        // Keep built-in books visible even when Firebase is offline or permission is denied.
        mergeBooks();renderBooks();renderLatestBooks();
      });
    }catch(error){
      console.error('Firebase books initialization error:',error);
      mergeBooks();renderBooks();renderLatestBooks();
    }
  }

  function renderPageUI(targetPage) {
    const pages = document.querySelectorAll(".page");
    pages.forEach(p => {
      p.classList.remove("active-page");
      p.classList.remove("external-page");
    });

    const activeEl = document.getElementById(targetPage) || document.getElementById(defaultPage);
    activeEl.classList.add("active-page");

    if (EXTERNAL_FILE_MAP[targetPage]) {
      activeEl.classList.add("external-page");
    }

    if (targetPage === 'homePage') loadTrendingPage(false);

    const backBtn = document.getElementById("headerBackBtn");
    if (backBtn) {
      backBtn.style.display = targetPage === "homePage" ? "none" : "flex";
      backBtn.setAttribute('aria-label', targetPage === 'testSeriesPage' ? 'Go back to previous folder' : 'Go back');
      backBtn.title = targetPage === 'testSeriesPage' ? 'Back to previous folder' : 'Back';
    }
    const menuBtn = document.getElementById("menuToggleBtn");
    if (menuBtn) menuBtn.style.display = targetPage === "homePage" ? "flex" : "none";
    const bellBtn = document.getElementById("headerBellBtn");
    if (bellBtn) bellBtn.style.display = "flex";

    document.querySelectorAll('.bottom-nav .nav-link-btn').forEach(btn => btn.classList.remove('active'));
    const tab = document.getElementById('tab-' + targetPage);
    if (tab) tab.classList.add('active');
  }

  window.showAuthNotice = function(message, type = "error", title = "") {
    const host = document.getElementById("authToastHost");
    if (!host) return;
    const success = type === "success";
    const heading = title || (success ? "Success" : "Please check");
    const card = document.createElement("div");
    card.className = `auth-toast ${type}`;
    const icon = success ? "fa-circle-check" : (type === "info" ? "fa-circle-info" : "fa-circle-exclamation");
    const iconWrap = document.createElement("span"); iconWrap.className = "auth-toast-icon";
    iconWrap.innerHTML = `<i class="fas ${icon}"></i>`;
    const body = document.createElement("div");
    const strong = document.createElement("strong"); strong.textContent = heading;
    const para = document.createElement("p"); para.textContent = message;
    body.append(strong, para);
    const close = document.createElement("button"); close.type = "button"; close.setAttribute("aria-label", "Close notification"); close.innerHTML = "&times;";
    close.onclick = () => card.remove();
    card.append(iconWrap, body, close); host.appendChild(card);
    setTimeout(() => { if (card.isConnected) card.remove(); }, 5000);
  };

  window.toggleForm = function() {
    isRegister = !isRegister;
    document.getElementById("formTitle").innerText = isRegister ? "Register Account" : "Login";
    document.getElementById("submitBtnText").innerText = isRegister ? "Register" : "Login";
    document.getElementById("registerFields").style.display = isRegister ? "block" : "none";
    document.getElementById("switchText").innerText = isRegister ? "Already Have Account? Login" : "New User? Register Here";
    const forgotRow = document.getElementById("forgotPasswordRow");
    if (forgotRow) forgotRow.style.display = isRegister ? "none" : "flex";
    const passwordInput = document.getElementById("password");
    if (passwordInput) passwordInput.autocomplete = isRegister ? "new-password" : "current-password";
  };

  window.forgotPassword = async function() {
    const emailInput = document.getElementById("email");
    const email = (emailInput?.value || "").trim();
    if (!email) {
      showAuthNotice("Enter your registered email address in the Email Address field first.", "error", "Email required");
      emailInput?.focus();
      return;
    }
    const resetButton = document.querySelector('#forgotPasswordRow button');
    const originalText = resetButton?.textContent || "Forgot Password?";
    if (resetButton) { resetButton.disabled = true; resetButton.textContent = "Sending reset link..."; }
    try {
      await sendPasswordResetEmail(auth, email);
      showAuthNotice("If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.", "success", "Check your email");
    } catch (e) {
      const code = String(e?.code || "");
      if (code.includes("auth/invalid-email")) {
        showAuthNotice("Please enter a valid email address.", "error", "Invalid email");
      } else if (code.includes("auth/too-many-requests")) {
        showAuthNotice("Too many attempts. Please wait a while and try again.", "error", "Try again later");
      } else if (code.includes("auth/network-request-failed")) {
        showAuthNotice("Network problem. Check your internet connection and try again.", "error", "Connection problem");
      } else if (code.includes("auth/operation-not-allowed")) {
        showAuthNotice("Email/password sign-in is disabled in Firebase Authentication. Enable the Email/Password provider in Firebase Console.", "error", "Login setup required");
      } else if (code.includes("auth/too-many-requests")) {
        showAuthNotice("Too many attempts. Please wait a little and try again, or reset your password.", "error", "Please wait");
      } else if (code.includes("auth/unauthorized-domain")) {
        showAuthNotice("This website domain is not authorized in Firebase Authentication. Add diplomaengineers.vercel.app to Authorized domains.", "error", "Domain not authorized");
      } else {
        showAuthNotice("Could not send the reset email. Check the email address and Firebase Authentication settings, then try again.", "error", "Reset email failed");
        console.error("Password reset email error:", e);
      }
    } finally {
      if (resetButton) { resetButton.disabled = false; resetButton.textContent = originalText; }
    }
  };

  // Login history for the Founder Student Tracker. Uses the existing student
  // profile record, so no second login system is introduced. Historical
  // sign-ins cannot be reconstructed; tracking starts after this update.
  async function recordStudentLogin(user, method = "email") {
    if (!user || !user.uid) return;
    const now = Date.now();
    const profileRef = ref(db, "users/" + user.uid);
    try {
      const snap = await get(profileRef);
      const existing = snap.exists() && snap.val() && typeof snap.val() === "object"
        ? snap.val() : {};
      // Keep existing profile values untouched; fill only missing basics.
      const updates = {
        email: user.email || existing.email || "",
        firstLoginAt: Number(existing.firstLoginAt) || Number(existing.createdAt) || now,
        lastLoginAt: now,
        lastLoginMethod: method,
        loginCount: (Number(existing.loginCount) || 0) + 1
      };
      if (!existing.name) updates.name = user.displayName || "Engineer";
      if (!existing.profilePic) updates.profilePic = user.photoURL || "";
      if (!existing.branch) updates.branch = "Civil Engineering";
      if (!existing.mobile) updates.mobile = "N/A";
      if (existing.coins === undefined) updates.coins = 0;
      if (existing.college === undefined) updates.college = "";
      if (existing.enrollment === undefined) updates.enrollment = "";
      if (existing.address === undefined) updates.address = "";
      if (existing.semester === undefined) updates.semester = "";
      await update(profileRef, updates);
    } catch (err) {
      // Tracking failures must never block login or disturb app navigation.
      console.warn("Login history could not be saved:", err);
    }
  }

  window.submitAuthForm = async function() {
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value;
    
    if (!email || !password) {
      showAuthNotice("Please enter your email address and password.", "error", "Details required");
      return;
    }

    const authButton = document.getElementById("submitBtnText");
    const originalAuthButtonText = authButton ? authButton.textContent : "";
    if (authButton) { authButton.disabled = true; authButton.textContent = isRegister ? "Creating account..." : "Logging in..."; }
    try {
      if (isRegister) {
        let name = document.getElementById("name").value.trim();
        let branch = document.getElementById("branch").value;
        let mobile = document.getElementById("mobile").value.trim();
        
        if (!name || !mobile) {
          showAuthNotice("Please fill in your full name and mobile number.", "error", "Details required");
          if (authButton) { authButton.disabled = false; authButton.textContent = originalAuthButtonText || "Register"; }
          return;
        }

        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const referrerUid = new URLSearchParams(window.location.search).get("ref") || (()=>{try{return sessionStorage.getItem("de_pending_referral_uid")||localStorage.getItem("de_pending_referral_uid")}catch(e){return ""}})();
        const validReferrer = referrerUid && referrerUid !== cred.user.uid && /^[A-Za-z0-9_-]{10,128}$/.test(referrerUid) ? referrerUid : "";
        // Save referredBy with the initial student profile. This ensures attribution
        // survives even if the separate referral-list write is temporarily blocked.
        await set(ref(db, "users/" + cred.user.uid), {
          name, email, branch, mobile, coins: 0,
          college: "", enrollment: "", address: "", semester: "", profilePic: "",
          firstLoginAt: Date.now(), lastLoginAt: Date.now(), lastLoginMethod: "email-registration", loginCount: 1,
          ...(validReferrer ? { referredBy: validReferrer } : {})
        });
        try {
          await syncOwnReferralPublicProfile(cred.user, { name });
          if(validReferrer){
            await set(ref(db,"referrals/"+validReferrer+"/"+cred.user.uid),{uid:cred.user.uid,name,email,createdAt:Date.now(),source:"invite-link",rewardCoins:50,rewardStatus:"pending"});
            try{sessionStorage.removeItem("de_pending_referral_uid");localStorage.removeItem("de_pending_referral_uid")}catch(_){}
          }
        } catch(referralError) {
          console.error("[Diploma Engineers] Referral list record could not be saved:",referralError);
          showAuthNotice("Account बन गया है और referral UID प्रोफाइल में सेव है, लेकिन Invite list record सेव नहीं हुआ। Firebase Rules में referrals permissions Publish करें।","warning","Referral list pending");
        }
        showAuthNotice("Your registration is complete. Your account is ready to use.", "success", "Registration complete");
      } else {
        // App authentication is the only login step. Admin access is then
        // verified separately by EXACT EMAIL against the Admin Firebase
        // public access registry. Password/name are NOT compared.
        const cred = await signInWithEmailAndPassword(auth, email, password);
        await recordStudentLogin(cred.user, "email");
        setTimeout(() => { if(auth.currentUser) refreshAdminAccess(auth.currentUser); }, 0);
      }
    } catch (e) {
      if (authButton) { authButton.disabled = false; authButton.textContent = originalAuthButtonText || (isRegister ? "Register" : "Login"); }
      const code = String(e?.code || "");
      if (code.includes("auth/email-already-in-use")) {
        showAuthNotice("This email is already registered. Please log in instead.", "error", "Account already exists");
      } else if (code.includes("auth/invalid-credential") || code.includes("auth/wrong-password") || code.includes("auth/user-not-found")) {
        showAuthNotice("Wrong email or password. Check your details and try again.", "error", "Login failed");
      } else if (code.includes("auth/invalid-email")) {
        showAuthNotice("Please enter a valid email address.", "error", "Invalid email");
      } else if (code.includes("auth/weak-password")) {
        showAuthNotice("Please use a stronger password (at least 6 characters).", "error", "Weak password");
      } else if (code.includes("auth/network-request-failed")) {
        showAuthNotice("Network problem. Check your internet connection and try again.", "error", "Connection problem");
      } else if (code.includes("auth/unauthorized-domain")) {
        showAuthNotice("Firebase Authentication में diplomaengineers.vercel.app को Authorized domains में जोड़ें।", "error", "Domain not authorized");
      } else if (code.includes("auth/operation-not-allowed")) {
        showAuthNotice("Firebase Console → Authentication → Sign-in method में Email/Password enable करें।", "error", "Login method disabled");
      } else if (code.includes("auth/too-many-requests")) {
        showAuthNotice("बहुत बार प्रयास हुआ है। कुछ देर बाद फिर कोशिश करें।", "error", "Please wait");
      } else if (code.includes("auth/user-disabled")) {
        showAuthNotice("यह अकाउंट disabled है। Admin से संपर्क करें।", "error", "Account disabled");
      } else {
        showAuthNotice(e?.message || "Please try again.", "error", isRegister ? "Registration failed" : "Login failed");
      }
    }
  };

  window.googleLogin = async function() {
    try {
      const result = await signInWithPopup(auth, provider);
      const googleUser = result.user;
      // Check profile existence BEFORE recordStudentLogin, because that helper
      // creates a basic profile and would otherwise hide a first-time signup.
      const beforeProfile = await get(ref(db, "users/" + googleUser.uid));
      const isNewStudent = !beforeProfile.exists() || result._tokenResponse?.isNewUser === true;
      if (!beforeProfile.exists()) {
        const referrerUid = new URLSearchParams(window.location.search).get("ref") || (()=>{try{return sessionStorage.getItem("de_pending_referral_uid")||localStorage.getItem("de_pending_referral_uid")}catch(e){return ""}})();
        const validReferrer = referrerUid && referrerUid !== googleUser.uid && /^[A-Za-z0-9_-]{10,128}$/.test(referrerUid) ? referrerUid : "";
        await set(ref(db, "users/" + googleUser.uid), {
          name: googleUser.displayName || "Google User",
          email: googleUser.email || "",
          branch: "Civil Engineering",
          mobile: "N/A", coins: 0,
          college: "", enrollment: "", address: "", semester: "", profilePic: googleUser.photoURL || "",
          firstLoginAt: Date.now(), lastLoginAt: Date.now(), lastLoginMethod: "google-registration", loginCount: 1,
          ...(validReferrer ? { referredBy: validReferrer } : {})
        });
        try {
          await syncOwnReferralPublicProfile(googleUser,{name:googleUser.displayName||"Google User"});
          if(validReferrer){
            await set(ref(db,"referrals/"+validReferrer+"/"+googleUser.uid),{
              uid:googleUser.uid,name:googleUser.displayName||"Google User",email:googleUser.email||"",
              createdAt:Date.now(),source:"invite-link",rewardCoins:50,rewardStatus:"pending"
            });
            try{sessionStorage.removeItem("de_pending_referral_uid");localStorage.removeItem("de_pending_referral_uid")}catch(_){}
          }
        } catch(referralError) {
          console.error("[Diploma Engineers] Google referral list record could not be saved:",referralError);
          showAuthNotice("Google account बन गया है और referral UID प्रोफाइल में सेव है, लेकिन Invite list record सेव नहीं हुआ। Firebase Rules Publish करें।","warning","Referral list pending");
        }
      } else {
        await syncOwnReferralPublicProfile(googleUser,beforeProfile.val()||{});
      }
      await recordStudentLogin(googleUser, isNewStudent ? "google-registration" : "google");
      setTimeout(() => { if(auth.currentUser) refreshAdminAccess(auth.currentUser); }, 0);
    } catch (e) {
      const code = String(e?.code || "");
      if (code.includes("auth/unauthorized-domain")) showAuthNotice("Firebase Authentication में diplomaengineers.vercel.app को Authorized domains में जोड़ें।", "error", "Domain not authorized");
      else if (code.includes("auth/popup-blocked")) showAuthNotice("Browser ने Google popup block कर दिया। Popup allow करके फिर कोशिश करें।", "error", "Popup blocked");
      else showAuthNotice(e?.message || "Google sign-in failed. Please try again.", "error", "Google Login failed");
    }
  };

  window.logoutFirebase = async function() {
    if (usageTimerInterval) clearInterval(usageTimerInterval);
    const switchBtn = document.getElementById("topAdminSwitch");
    if(switchBtn) switchBtn.style.display = "none";
    const box = document.getElementById("profileAdminAccess");
    if(box) box.hidden = true;
    signOut(auth);
  };

  let userProfileListener = null;

  onAuthStateChanged(auth, async (user) => {
    window.__deModerationAuthorized = !!user && String(user.uid) === DE_SPECIAL_ACCOUNT_UID;
    document.body.classList.toggle("de-special-user", window.__deModerationAuthorized);
    // Rebuild feedback cards after Firebase resolves the login state, so the
    // moderation controls are not missed when feedback loads before auth settles.
    if (Array.isArray(allFeedbackCache) && allFeedbackCache.length) {
      requestAnimationFrame(() => {
        const cached = allFeedbackCache;
        if (typeof renderAllFeedbackList === "function") renderAllFeedbackList();
        const track = document.getElementById("feedbackTrack");
        if (track && typeof renderRecentFeedbackFromCache === "function") renderRecentFeedbackFromCache(cached);
      });
    }
    try {
      if (user) {
        // A restored/created account goes straight to Home after the startup loader.
        const onboarding = document.getElementById("deOnboarding");
        if (onboarding) { onboarding.hidden = true; onboarding.setAttribute("aria-hidden", "true"); onboarding.style.setProperty("display", "none", "important"); }
        document.body.classList.add("de-authenticated");
        document.body.classList.remove("de-auth-pending");
        // Always create a usable profile immediately from Firebase Auth.
        // This keeps Profile/Leaderboard working even if the profile node is
        // temporarily empty while the Realtime Database listener starts.
        currentUserData = {
          name: user.displayName || "Engineer",
          email: user.email || "-",
          mobile: "",
          branch: "Diploma Member",
          college: "",
          enrollment: "",
          semester: "",
          address: "",
          profilePic: user.photoURL || "",
          coins: 0,
          streak: { currentDays: 0, bestDays: 0, lastCoinDate: "", updatedAt: 0 }
        };
        updateProfileUI(currentUserData);
        checkDualProjectRegistration(user);

        if (userProfileListener) {
          try { userProfileListener(); } catch (_) {}
          userProfileListener = null;
        }

        const userRef = ref(db, `users/${user.uid}`);
        let publicReferralProfileSynced = false;
        const handleProfile = (snapshot) => {
          if (snapshot.exists()) {
            currentUserData = { ...currentUserData, ...snapshot.val() };
          } else {
            // Create the missing profile record once so Profile, coins and
            // leaderboard have a consistent source of truth.
            set(userRef, currentUserData).catch(err => console.warn("Profile create failed:", err));
          }
          if (!publicReferralProfileSynced) {
            publicReferralProfileSynced = true;
            syncOwnReferralPublicProfile(user, currentUserData);
          }
          updateProfileUI(currentUserData);
          renderStreakUI(currentUserData.streak || {});
          loadApprovedHomeCoursesSafe();
        };
        const unsubscribeProfile = onValue(userRef, handleProfile, (error) => {
          console.warn("Profile read failed:", error);
          updateProfileUI(currentUserData);
        });
        userProfileListener = () => unsubscribeProfile();

        document.getElementById("authPage").style.display = "none";
        document.getElementById("app").style.display = "block";
        document.body.classList.remove("de-auth-pending");
        if (window.__deFinishStartupLoader) window.__deFinishStartupLoader();
        await refreshAdminAccess(user);

        const targetPage = defaultPage;
        if (externalBranches.includes(targetPage)) loadPortalFromFile(targetPage);
        if (targetPage === 'leaderboardPage') loadLeaderboardData(true);
        loadFeedbackData();
        initFeedbackForm();
        history.replaceState({ pageId: targetPage }, "", window.location.pathname + window.location.search);
        renderPageUI(targetPage);
        loadNewsData();
        openSharedUserCardFromUrl();

        renderStreakUI(currentUserData.streak || {});
        loadStreak(user.uid);
        startCoinUsageTracker(user.uid);
      } else {
        // No Firebase account/session: always return to the first onboarding slide.
        const onboarding = document.getElementById("deOnboarding");
        if (onboarding) { onboarding.hidden = false; onboarding.removeAttribute("aria-hidden"); onboarding.style.removeProperty("display"); if (typeof window.__deResetOnboarding === "function") window.__deResetOnboarding(); }
        document.body.classList.remove("de-authenticated");
        document.body.classList.remove("de-auth-pending");
        if (userProfileListener) {
          try { userProfileListener(); } catch (_) {}
          userProfileListener = null;
        }
        if (usageTimerInterval) clearInterval(usageTimerInterval);
        currentUserData = {};
        document.getElementById("app").style.display = "none";
        // A visitor without a Firebase session must see the onboarding slider first.
        // The login/register form is opened only by the final onboarding button or Skip.
        const authScreen = document.getElementById("authPage");
        if (authScreen) {
          authScreen.hidden = true;
          authScreen.setAttribute("aria-hidden", "true");
          authScreen.style.setProperty("display", "none", "important");
        }
        if (onboarding) {
          // First hide the login panel, then reveal slide 1 after the loader has
          // completed. This guarantees the requested loader -> onboarding order.
          onboarding.hidden = false;
          onboarding.removeAttribute("aria-hidden");
          onboarding.style.setProperty("display", "flex", "important");
          if (typeof window.__deResetOnboarding === "function") window.__deResetOnboarding();
        }
        document.body.classList.remove("de-auth-pending");
        if (window.__deFinishStartupLoader) window.__deFinishStartupLoader();
      }
    } catch (err) {
      console.error("Auth state handling failed:", err);
    }
  });

  async function loadApprovedHomeCoursesSafe() {
    try {
      if (typeof window.loadApprovedHomeCoursesExternal === "function") {
        await window.loadApprovedHomeCoursesExternal();
      }
    } catch (_) {}
  }

  function startCoinUsageTracker(uid) {
    if (usageTimerInterval) clearInterval(usageTimerInterval);

    secondsSpent = 60;
    const timerDisplay = document.getElementById("timerSecs");

    usageTimerInterval = setInterval(() => {
      secondsSpent--;
      if (timerDisplay) timerDisplay.innerText = secondsSpent + "s";

      if (secondsSpent <= 0) {
        secondsSpent = 60;
        incrementUserCoins(uid);
      }
    }, 1000);
  }

  /* =========================================================
     DAILY STREAK SYSTEM
     - A streak is created when at least one coin is added today.
     - Multiple coins on the same date do NOT increase the streak.
     - Yesterday -> today continues the streak.
     - Any gap resets the next coin to Day 1.
     ========================================================= */
  let streakData = { currentDays: 0, bestDays: 0, lastCoinDate: "", updatedAt: 0 };

  function getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function dateFromKey(key) {
    if (!key || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
    const [y,m,d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function dayDiff(fromKey, toKey) {
    const a = dateFromKey(fromKey);
    const b = dateFromKey(toKey);
    if (!a || !b) return Infinity;
    return Math.round((b - a) / 86400000);
  }

  function getEffectiveStreak(data = streakData) {
    const today = getLocalDateKey();
    if (!data?.lastCoinDate) return 0;
    const diff = dayDiff(data.lastCoinDate, today);
    return diff <= 1 ? Number(data.currentDays) || 0 : 0;
  }

  function buildStreakDays(containerId, data = streakData, count = 7) {
    const box = document.getElementById(containerId); if (!box) return;
    const today = new Date(), sunday = new Date(today); sunday.setDate(today.getDate()-today.getDay());
    const names = ["SUN","MON","TUE","WED","THU","FRI","SAT"], html=[];
    for(let i=0;i<7;i++){const dt=new Date(sunday);dt.setDate(sunday.getDate()+i);const key=getLocalDateKey(dt),isToday=key===getLocalDateKey(today),done=!!data?.activeDates?.[key];html.push(`<div class="streak-day${done?" done":""}${isToday?" today":""}"><span class="day-name">${names[i]}</span><span class="day-num">${dt.getDate()}</span></div>`);}
    box.innerHTML=html.join("");
  }

  function renderStreakUI(data = streakData) {
    streakData = {
      currentDays: Number(data?.currentDays) || 0,
      bestDays: Number(data?.bestDays) || 0,
      lastCoinDate: data?.lastCoinDate || "",
      updatedAt: Number(data?.updatedAt) || 0,
      activeDates: data?.activeDates && typeof data.activeDates === "object" ? data.activeDates : {}
    };

    const effective = getEffectiveStreak(streakData);
    const gap = streakData.lastCoinDate && dayDiff(streakData.lastCoinDate, getLocalDateKey()) > 1;

    const set = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    set("navStreakCount", effective);
    set("streakHomeCount", effective);
    set("streakCurrentStat", effective);
    set("streakBestStat", streakData.bestDays);

    const homeStatus = document.getElementById("streakHomeStatus");
    const homeFooter = document.getElementById("streakHomeFooter");
    const modalMessage = document.getElementById("streakModalMessage");
    const homeFire = document.getElementById("streakHomeFire");
    const modalFire = document.getElementById("streakModalFire");

    if (gap) {
      if (homeStatus) homeStatus.textContent = "You missed a day. Add a coin today to restart.";
      if (homeFooter) homeFooter.textContent = "😔 Streak broken — next coin starts Day 1";
      if (modalMessage) modalMessage.textContent = "😔 Your previous streak broke because a full day was missed. Add a coin today to start again.";
      if (homeFire) homeFire.textContent = "😔";
      if (modalFire) modalFire.textContent = "😔";
    } else if (effective > 0) {
      if (homeStatus) homeStatus.textContent = "Keep adding at least one coin every day.";
      if (homeFooter) homeFooter.textContent = effective === 1 ? "1 day completed — come back tomorrow" : `${effective} days continuous — keep it going!`;
      if (modalMessage) modalMessage.textContent = "🔥 Great job! Add at least one coin every day to keep your streak alive.";
      if (homeFire) homeFire.textContent = "🔥";
      if (modalFire) modalFire.textContent = "🔥";
    } else {
      if (homeStatus) homeStatus.textContent = "Add at least one coin today to start.";
      if (homeFooter) homeFooter.textContent = "Start your streak today";
      if (modalMessage) modalMessage.textContent = "Add a coin today to start your daily streak.";
      if (homeFire) homeFire.textContent = "🔥";
      if (modalFire) modalFire.textContent = "🔥";
    }

    buildStreakDays("streakHomeDays", streakData, 7);
    buildStreakDays("streakWeekGrid", streakData, 7);
  }

  async function loadStreak(uid) {
    try {
      const snap = await get(ref(db, `users/${uid}/streak`));
      const loaded = snap.exists() ? snap.val() : {};
      const todayKey = getLocalDateKey();
      const dates = loaded.activeDates && typeof loaded.activeDates === "object" ? loaded.activeDates : {};
      if (!dates[todayKey]) { dates[todayKey] = true; try { await set(ref(db, `users/${uid}/streak/activeDates/${todayKey}`), true); } catch (e) { console.warn("Activity date save failed", e); } }
      loaded.activeDates = dates; renderStreakUI(loaded);
    } catch (e) {
      console.warn("Streak load failed:", e);
      renderStreakUI({});
    }
  }

  async function incrementUserCoins(uid) {
    const coinRef = ref(db, `users/${uid}/coins`);
    const streakRef = ref(db, `users/${uid}/streak`);
    const today = getLocalDateKey();

    try {
      await runTransaction(coinRef, (currentCoins) => (Number(currentCoins) || 0) + 1);

      await runTransaction(streakRef, (current) => {
        current = current || {};
        const lastDate = current.lastCoinDate || "";
        const oldCurrent = Number(current.currentDays) || 0;
        const oldBest = Number(current.bestDays) || 0;
        const currentDays = lastDate === today
          ? oldCurrent
          : (dayDiff(lastDate, today) === 1 ? oldCurrent + 1 : 1);

        const activeDates = current.activeDates && typeof current.activeDates === "object" ? current.activeDates : {};
        activeDates[today] = true;
        return { currentDays, bestDays: Math.max(oldBest, currentDays), lastCoinDate: today, activeDates, updatedAt: Date.now() };
      });

      const [coinSnap, streakSnap] = await Promise.all([
        get(coinRef),
        get(streakRef)
      ]);
      currentUserData.coins = coinSnap.exists() ? Number(coinSnap.val()) || 0 : Number(currentUserData.coins) || 0;
      currentUserData.streak = streakSnap.exists() ? streakSnap.val() : {};
      renderStreakUI(currentUserData.streak);
    } catch (e) {
      console.error("Coin + Streak Update Failed: ", e);
    }
  }

  window.openStreakModal = function() {
    renderStreakUI(streakData);
    const modal = document.getElementById("streakModal");
    if (!modal) return;
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  let streakCalendarCursor = new Date();
  window.openStreakCalendar = function(){const page=document.getElementById("streakCalendarPage");if(!page)return;streakCalendarCursor=new Date();streakCalendarCursor.setDate(1);renderStreakCalendar();page.classList.add("show");page.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";};
  window.closeStreakCalendar = function(){const page=document.getElementById("streakCalendarPage");if(!page)return;page.classList.remove("show");page.setAttribute("aria-hidden","true");document.body.style.overflow=document.getElementById("streakModal")?.classList.contains("show")?"hidden":"";};
  window.changeStreakCalendarMonth = function(delta){streakCalendarCursor.setMonth(streakCalendarCursor.getMonth()+delta);renderStreakCalendar();};
  function renderStreakCalendar(){const grid=document.getElementById("streakCalendarGrid");if(!grid)return;const y=streakCalendarCursor.getFullYear(),m=streakCalendarCursor.getMonth(),today=getLocalDateKey(),active=streakData?.activeDates||{};document.getElementById("streakCalendarMonthLabel").textContent=streakCalendarCursor.toLocaleDateString("en-IN",{month:"long",year:"numeric"});const names=["SUN","MON","TUE","WED","THU","FRI","SAT"];let html=names.map(n=>`<div class="streak-cal-week">${n}</div>`).join("");const first=new Date(y,m,1).getDay(),total=new Date(y,m+1,0).getDate();for(let i=0;i<first;i++)html+="<div></div>";let count=0;for(let d=1;d<=total;d++){const key=getLocalDateKey(new Date(y,m,d)),done=!!active[key],isToday=key===today;if(done)count++;html+=`<div class="streak-cal-date${done?" active":""}${isToday?" today":""}" title="${done?"Active":"Inactive"}">${d}</div>`;}grid.innerHTML=html;document.getElementById("streakCalendarSummary").textContent=`${count} active days this month · ${Object.keys(active).filter(k=>active[k]).length} recorded active days overall. Green = active, grey = inactive, red = today.`;}

  window.closeStreakModal = function(event) {
    if (event && event.target !== event.currentTarget) return;
    const modal = document.getElementById("streakModal");
    if (!modal) return;
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  function makeStreakShareCanvas() {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    const name = currentUserData?.name || auth.currentUser?.displayName || "Engineer";
    const effective = getEffectiveStreak(streakData);

    const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
    gradient.addColorStop(0, "#fff7ed");
    gradient.addColorStop(1, "#ffffff");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#2563eb";
    ctx.fillRect(0, 0, canvas.width, 18);

    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 62px Arial";
    ctx.fillText("Diploma Engineers", 540, 145);

    ctx.fillStyle = "#ea580c";
    ctx.font = "900 230px Arial";
    ctx.fillText("🔥", 540, 430);

    ctx.fillStyle = "#111827";
    ctx.font = "900 180px Arial";
    ctx.fillText(String(effective), 540, 660);

    ctx.fillStyle = "#ea580c";
    ctx.font = "900 48px Arial";
    ctx.fillText(effective === 1 ? "DAY STREAK" : "DAYS STREAK", 540, 735);

    ctx.fillStyle = "#475569";
    ctx.font = "700 40px Arial";
    ctx.fillText("Daily learning • Daily progress", 540, 820);

    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(540, 970, 86, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = "900 78px Arial";
    ctx.fillText((name.trim().charAt(0) || "E").toUpperCase(), 540, 997);

    ctx.fillStyle = "#111827";
    ctx.font = "900 52px Arial";
    ctx.fillText(name, 540, 1125);

    ctx.fillStyle = "#64748b";
    ctx.font = "600 28px Arial";
    ctx.fillText(`Keep going • ${getLocalDateKey()}`, 540, 1190);

    return canvas;
  }

  window.shareStreakCard = async function() {
    try {
      const canvas = makeStreakShareCanvas();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png", 1));
      if (!blob) throw new Error("Could not create image.");

      const name = currentUserData?.name || auth.currentUser?.displayName || "Engineer";
      const effective = getEffectiveStreak(streakData);
      const file = new File([blob], `diploma-engineers-streak-${effective}-days.png`, { type: "image/png" });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "My Diploma Engineers Streak",
          text: `${name} has a ${effective}-day streak on Diploma Engineers! 🔥`,
          files: [file]
        });
        return;
      }

      if (navigator.share) {
        await navigator.share({
          title: "My Diploma Engineers Streak",
          text: `${name} has a ${effective}-day streak on Diploma Engineers! 🔥`
        });
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      if (e?.name !== "AbortError") {
        console.error("Streak share failed:", e);
        alert("Streak image could not be shared. Please try again.");
      }
    }
  };

  // Personal referral URL format: /app.html?ref=FIREBASE_AUTH_UID
  // Every logged-in student gets their own UID in the link; never use a fixed sample UID.
  function getPersonalInviteUrl() {
    const user = auth.currentUser;
    const base = "https://diplomaengineers.vercel.app/app.html";
    if (!user || !user.uid) return base;
    return `${base}?ref=${encodeURIComponent(user.uid)}`;
  }
  window.getPersonalInviteUrl = getPersonalInviteUrl;
  window.copyInviteLink = async function() {
    const user = auth.currentUser;
    if (!user) { alert("Please login first."); return; }
    const url = getPersonalInviteUrl();
    const input = document.getElementById("deInviteUrl");
    if (input) input.value = url;
    try { await navigator.clipboard.writeText(url); alert("Your invite link has been copied!"); }
    catch (e) { if (input) { input.focus(); input.select(); } prompt("Copy your personal invite link:", url); }
  };
  window.shareInviteWhatsApp = function() {
    const user = auth.currentUser;
    if (!user) { alert("Please login first."); return; }
    const name = currentUserData.name || user.displayName || "Engineer";
    const msg = `Join Diploma Engineers with my invite link, ${name}!\\n${getPersonalInviteUrl()}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener");
  };
  window.shareInviteStatus = function() {
    const user = auth.currentUser;
    if (!user) { alert("Please login first."); return; }
    const name = currentUserData.name || user.displayName || "Engineer";
    const url = getPersonalInviteUrl();
    const msg = `Join Diploma Engineers! Learn, prepare and grow with us. Invited by ${name}. ${url}`;
    if (navigator.share) navigator.share({title:"Invite to Diploma Engineers",text:msg,url}).catch(e=>{if(e?.name!=="AbortError")console.warn(e);});
    else window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener");
  };
  window.shareReferralLink = window.shareInviteStatus;
  window.loadInviteRewards = async function() {
    const user=auth.currentUser, link=document.getElementById("deInviteUrl");
    if(link) link.value = user && user.uid ? `${"https://diplomaengineers.vercel.app/app.html"}?ref=${encodeURIComponent(user.uid)}` : "https://diplomaengineers.vercel.app/app.html";
    // Sequential coin targets: Level 1 = 2,000; Level 2 = 4,000; Level 3 = 8,000; then double each level.
    const levels=Array.from({length:50},(_,i)=>2000*Math.pow(2,i));
    const levelList=document.getElementById("deInviteLevelList");
    let referrals={}, totalCoins=Number(currentUserData?.coins)||0;
    if(user){
      try{
        await syncOwnReferralPublicProfile(user,currentUserData||{});
        const refSnap=await get(ref(db,"referrals/"+user.uid));
        if(refSnap.exists())referrals=refSnap.val()||{};
        // Recover older successful referrals that have referredBy saved on the new user's profile,
        // even if the separate referrals/{referrer}/{newUser} record was not written at signup.
        try{
          const allUsersSnap=await get(ref(db,"users"));
          if(allUsersSnap.exists()){
            const allUsers=allUsersSnap.val()||{};
            Object.entries(allUsers).forEach(([joinedUid,profile])=>{
              if(profile && String(profile.referredBy||"")===user.uid && !referrals[joinedUid]){
                referrals[joinedUid]={uid:joinedUid,name:profile.name||profile.displayName||"Diploma Engineers User",email:profile.email||"",createdAt:Number(profile.firstLoginAt||profile.createdAt||profile.lastLoginAt)||0,source:"invite-link",rewardCoins:50,rewardStatus:"pending"};
              }
            });
          }
        }catch(recoveryError){console.warn("Could not recover older referral profiles:",recoveryError?.code||recoveryError);}
        const userSnap=await get(ref(db,"users/"+user.uid));
        if(userSnap.exists())totalCoins=Number(userSnap.val()?.coins)||0;
      }catch(e){console.warn("[Diploma Engineers] Could not load reward data:",e);}
    }
    // Resolve each joined student's current profile from /users/{uid}. The
    // referral node is the index; the profile card uses the same source as leaderboard.
    const entries=await Promise.all(Object.entries(referrals).map(async([joinedUid,item])=>{
      let profile={};
      try{const profileSnap=await get(ref(db,"users/"+joinedUid));if(profileSnap.exists())profile=profileSnap.val()||{};}catch(profileError){console.warn("Referral student profile lookup failed:",joinedUid,profileError?.code||profileError);}
      const merged={...(item||{}),uid:joinedUid,name:profile.name||profile.fullName||profile.displayName||profile.studentName||item?.name||"Diploma Engineers Student",email:profile.email||item?.email||"",profilePic:profile.profilePic||profile.photoURL||item?.profilePic||"",branch:profile.branch||profile.branchName||item?.branch||"",createdAt:Number(item?.createdAt||profile.firstLoginAt||profile.createdAt||profile.lastLoginAt)||0};
      return [joinedUid,merged];
    })).then(rows=>rows.sort((a,b)=>(Number(b[1]?.createdAt)||0)-(Number(a[1]?.createdAt)||0)));
    const total=entries.length;
    const totalEl=document.getElementById("deInviteTotal");if(totalEl)totalEl.textContent=total;
    const listCount=document.getElementById("deInviteListCount");if(listCount)listCount.textContent=total+(total===1?" user":" users");
    const usersList=document.getElementById("deInviteUsersList");
    if(usersList){
      if(!entries.length)usersList.innerHTML='<div class="invite-empty"><i class="fas fa-user-friends"></i><p>No referrals yet. Share your link to invite friends.</p></div>';
      else{
        const safe=v=>String(v||"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
        usersList.innerHTML=entries.map(([uid,item],i)=>{const name=safe(item?.name||"Diploma Engineers Student"),email=safe(item?.email||""),date=item?.createdAt?new Date(Number(item.createdAt)).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}):"",avatarUrl=String(item?.profilePic||"");const avatar=avatarUrl?`<img src="${safe(avatarUrl)}" alt="${name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" onerror="this.style.display='none'">`:'<i class="fas fa-user"></i>';return `<button type="button" class="invite-user-row de-invite-student-open" data-invite-student-uid="${safe(uid)}" onclick="openUserProfileCard(this.dataset.inviteStudentUid)" aria-label="Open ${name} student profile"><span class="invite-user-number">${i+1}</span><span class="invite-user-avatar">${avatar}</span><span class="invite-user-details"><strong>${name}</strong><small>${email||(date?"Joined "+safe(date):"View student profile")}</small></span><span class="invite-user-check"><i class="fas fa-chevron-right"></i></span></button>`;}).join("");
      }
    }
    const completed=Math.floor(Math.log2(Math.max(1,totalCoins/2000)))+1;
    const completedLevels=totalCoins>=2000?Math.min(levels.length,completed):0;
    const nextIndex=Math.min(completedLevels,levels.length-1), nextGoal=levels[nextIndex], previousGoal=nextIndex?levels[nextIndex-1]:0;
    const progress=completedLevels>=levels.length?100:Math.max(0,Math.min(100,((totalCoins-previousGoal)/(nextGoal-previousGoal))*100));
    const nextText=document.getElementById("deInviteNextText");
    if(nextText)nextText.innerHTML=completedLevels>=levels.length?"<b>All displayed reward levels completed!</b>":`You need <b>${Math.max(0,nextGoal-totalCoins).toLocaleString("en-IN")} more Coins</b> for Level ${completedLevels+1}!`;
    const label=document.getElementById("deInviteProgressLabel");if(label)label.textContent=`${totalCoins.toLocaleString("en-IN")} / ${nextGoal.toLocaleString("en-IN")} Coins`;
    const bar=document.getElementById("deInviteProgressBar");if(bar)bar.style.width=progress+"%";
    const current=document.getElementById("deInviteCurrentLevel");if(current)current.innerHTML=`<i class="fas fa-bullseye"></i> Current Level: ${Math.min(completedLevels+1,levels.length)}`;
    const status=document.getElementById("deInviteLevelStatus");if(status)status.textContent=`${completedLevels} Levels Completed`;
    const remaining=document.getElementById("deInviteRemainingLevels");if(remaining)remaining.textContent=`${Math.max(0,levels.length-completedLevels)} Levels Remaining`;
    const giftForLevel=(n)=>{
      if(n===1)return {name:"Campus Admin",icon:"fas fa-user-shield",kind:"admin",hasGift:true};
      if(n===3)return {name:"Black Diploma Engineers T-Shirt",icon:"fas fa-shirt",kind:"tshirt",hasGift:true};
      if(n===5)return {name:"Bottle",icon:"fas fa-bottle-water",kind:"bottle",hasGift:true};
      if([8,12,15,20].includes(n)||(n>=25&&n%5===0))return {name:"Surprise Gift",icon:"fas fa-gift",kind:"surprise",hasGift:true};
      return {name:"Level",icon:"fas fa-award",kind:"other",hasGift:false};
    };
    window.__deGiftClaimCache=window.__deGiftClaimCache||{};
    try{const claimSnap=await get(ref(db,`giftClaims/${user.uid}`));window.__deGiftClaimCache=claimSnap.exists()?(claimSnap.val()||{}):{};}catch(_){window.__deGiftClaimCache={};}
    const levelMarkup=levels.map((goal,i)=>{
      const n=i+1,prev=i?levels[i-1]:0,done=totalCoins>=goal,isCurrent=!done&&(i===0||totalCoins>=prev),locked=!done&&!isCurrent;
      // Each level owns its own progress segment: previous level target -> this level target.
      // Completed segments stay full; only the first unfinished level can move; later ones stay at 0.
      const segmentCoins=done?(goal-prev):isCurrent?Math.max(0,Math.min(totalCoins,goal)-prev):0;
      const segmentTarget=goal-prev,part=done?100:isCurrent?Math.max(0,Math.min(100,(segmentCoins/segmentTarget)*100)):0;
      const state=done?"COMPLETED":isCurrent?"IN PROGRESS":"LOCKED",gift=giftForLevel(n);
      const markClass=gift.hasGift?gift.kind:"other";
      const levelTitle=gift.hasGift?`Level ${n} · ${gift.name}`:`Level ${n}`;
      const claimedLevel=!!(window.__deGiftClaimCache&&window.__deGiftClaimCache[n]);
      return `<div class="de-reward-level ${done?"done":isCurrent?"current":"locked"}"><div class="de-reward-level-mark ${markClass}" aria-label="Level ${n}">${gift.kind==='tshirt'?`<img src="https://res.cloudinary.com/x2ry9phz/image/upload/v1798543255/file_00000000ff44922fbdc694a3d48e741d.png" alt="Diploma Engineers T-shirt">`:gift.kind==='bottle'?`<img src="https://res.cloudinary.com/x2ry9phz/image/upload/v1798543291/file_0000000085d4922faf79eca597726444.png" alt="Diploma Engineers bottle">`:`<i class="${gift.icon}"></i>`}</div><div class="de-reward-level-copy"><strong>${levelTitle}</strong><small>${segmentCoins.toLocaleString("en-IN")} / ${segmentTarget.toLocaleString("en-IN")} Coins · ${prev.toLocaleString("en-IN")} → ${goal.toLocaleString("en-IN")}${done?" · COMPLETED":isCurrent?" · IN PROGRESS":" · LOCKED"}${claimedLevel?" · Claimed":""}</small><div class="de-reward-level-track ${locked?"is-locked":""}" role="progressbar" aria-valuemin="0" aria-valuemax="${segmentTarget}" aria-valuenow="${segmentCoins}"><span style="width:${part}%"></span></div></div></div>`;
    }).join("");
    if(levelList)levelList.innerHTML=`<div class="de-reward-balance" style="padding:14px;margin-bottom:12px;border:1px solid #f3d47b;border-radius:14px;background:#fffbeb"><small style="display:block;color:#8a5b00;font-weight:800">YOUR TOTAL COINS</small><strong style="font-size:25px;color:#a66b00"><i class="fas fa-coins" style="font-size:29px"></i> ${totalCoins.toLocaleString("en-IN")}</strong><p style="margin:3px 0 0;font-size:11px;color:#8a5b00">Referral Coins + Approved PDF Coins + other earned Coins</p></div>${levelMarkup}`;
    const giftList=document.getElementById("deGiftList");
    if(giftList){
      const specialGiftAccess=!!user&&String(user.uid)===DE_SPECIAL_ACCOUNT_UID;
      const earnedGifts=levels.map((goal,i)=>({goal,n:i+1,gift:giftForLevel(i+1)})).filter(x=>x.gift.hasGift&&(specialGiftAccess||totalCoins>=x.goal));
      if(!earnedGifts.length){
        giftList.innerHTML=`<div class="de-gift-empty-motivation"><div class="de-gift-empty-icon"><span>🎁</span><span class="de-sad-face">😔</span></div><strong>No gift available</strong></div>`;
      }else{
        const claimStates=await Promise.all(earnedGifts.map(async item=>{try{const snap=await get(ref(db,`giftClaims/${user.uid}/${item.n}`));return {level:item.n,data:snap.exists()?snap.val():null};}catch(e){return {level:item.n,data:null};}}));
        const claimMap=new Map(claimStates.map(x=>[x.level,x.data]));
        giftList.innerHTML=earnedGifts.map(({goal,n,gift})=>{
          const claim=claimMap.get(n),claimed=!!claim&&["submitted","verified","approved","processing","shipped","out for delivery","delivered","claimed"].includes(String(claim.status||claim.claimStatus||"").toLowerCase());
          const cardAction=claimed?`onclick="openDEGiftOrder(${n})" role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDEGiftOrder(${n})}"`:`onclick="claimInviteGift(${n})" role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();claimInviteGift(${n})}"`;
          return `<div class="de-gift-card unlocked de-gift-order-card" ${cardAction} data-gift-level="${n}"><div class="de-gift-art ${gift.kind}">${gift.kind==='tshirt'?`<img src="https://res.cloudinary.com/x2ry9phz/image/upload/v1798543255/file_00000000ff44922fbdc694a3d48e741d.png" alt="Diploma Engineers T-shirt">`:gift.kind==='bottle'?`<img src="https://res.cloudinary.com/x2ry9phz/image/upload/v1798543291/file_0000000085d4922faf79eca597726444.png" alt="Diploma Engineers bottle">`:`<i class="${gift.icon}"></i>`}</div><div class="de-gift-copy"><strong>Level ${n}: ${gift.name}</strong><small>${goal.toLocaleString("en-IN")} Required</small><span>${claimed?"Claimed · Track your order":"Gift unlocked · Ready to claim"}</span></div><button type="button" class="de-gift-claim ${claimed?"is-claimed":""}" onclick="event.stopPropagation();${claimed?`openDEGiftOrder(${n})`:`claimInviteGift(${n})`}">${claimed?"Track Order":"Claim"}</button></div>`;
        }).join("");
      }
    }
    const hubRewards=document.getElementById("coinHubRewardList"),hubGifts=document.getElementById("coinHubGiftList");
    if(hubRewards&&levelList)hubRewards.innerHTML=levelList.innerHTML;
    if(hubGifts&&giftList)hubGifts.innerHTML=giftList.innerHTML;
  };
  window.switchCoinDashboardTab=function(tab){
    const names=["leaderboard","rewards","gift"];
    if(!names.includes(tab))tab="leaderboard";
    document.querySelectorAll("#leaderboardPage .coin-hub-tab").forEach(btn=>btn.classList.toggle("active",btn.dataset.coinTab===tab));
    document.querySelectorAll("#leaderboardPage .coin-hub-panel").forEach(panel=>panel.classList.toggle("active",panel.id===(tab==="leaderboard"?"coinHubLeaderboard":tab==="rewards"?"coinHubRewards":"coinHubGift")));
    if(tab!=="leaderboard"&&typeof window.loadInviteRewards==="function")window.loadInviteRewards();
  };
  window.switchRewardTab=function(tab){
    const rewards=tab!=="gifts",rp=document.getElementById("deRewardsPanel"),gp=document.getElementById("deGiftsPanel"),rt=document.getElementById("deMyRewardsTab"),gt=document.getElementById("deMyGiftTab");
    if(rp)rp.style.display=rewards?"block":"none";if(gp)gp.style.display=rewards?"none":"block";
    if(rt)rt.classList.toggle("active",rewards);if(gt)gt.classList.toggle("active",!rewards);
  };
  window.showDEAlreadyClaimed=function(level){
    const msg=document.getElementById("deGiftAlreadyClaimedToast");
    if(msg){msg.textContent="Already Claimed";msg.classList.add("show");clearTimeout(window.__deGiftToastTimer);window.__deGiftToastTimer=setTimeout(()=>msg.classList.remove("show"),2200);}
    else alert("Already Claimed");
  };
  const deCampusUsedKey=(uid,level)=>`deCampusAdminAccountCreated:${uid}:${level}`;
  const deCampusUsed=(claim,uid,level)=>!!(claim.adminAccountCreated||claim.campusAdminAccountCreated||claim.adminAccountCreatedAt||claim.campusAdminAccountCreatedAt||localStorage.getItem(deCampusUsedKey(uid,level)));
  const deCampusAccountButton=(claim,uid,n)=>deCampusUsed(claim,uid,n)?'<div role="status" style="margin-top:12px;padding:13px 15px;border-radius:12px;background:#e6f7f0;color:#08775b;font-weight:700;text-align:center"><i class="fas fa-check-circle"></i> You have already created an account.</div>':'<button type="button" class="de-campus-create-account" onclick="window.openCampusAdminAccountModal('+n+')"><i class="fas fa-user-shield"></i> Create Admin Panel Account</button>';
  window.openDEGiftOrder=async function(level){
    const user=auth.currentUser;if(!user){alert("Order देखने के लिए पहले login करें।");return;}
    const n=Number(level),claimRef=ref(db,`giftClaims/${user.uid}/${n}`),snap=await get(claimRef);
    if(!snap.exists()){alert("इस gift की claim अभी submit नहीं हुई है।");return;}
    let claim=snap.val()||{};
    // Assign and persist a unique order ID once for every student's individual gift claim.
    if(!claim.orderId){const orderId=`DEG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;claim={...claim,orderId};await update(claimRef,{orderId});}
    const giftName=claim.giftName||"Gift",status=String(claim.status||claim.claimStatus||claim.trackingStatus||"Submitted").trim(),normalized=status.toLowerCase().replace(/[_-]+/g," "),isCampus=/campus admin/i.test(String(claim.giftName||""));
    let page=document.getElementById("deGiftOrderPage");
    if(!page){page=document.createElement("div");page.id="deGiftOrderPage";page.className="de-gift-order-page";page.innerHTML=`<div id="deGiftOrderSharedHeader"></div><div class="de-gift-order-wrap" id="deGiftOrderWrap"><header class="de-gift-order-heading"><h2>Gift Claim Details</h2><p>आपके gift claim की जानकारी और order status</p></header><div id="deGiftOrderSummary"></div><div id="deGiftOrderVerified"></div><section class="de-gift-tracking-card" id="deGiftOrderTrackingCard"><h3 class="de-gift-tracking-title">Order Tracking</h3><div id="deGiftOrderTimeline"></div></section><section class="de-gift-tracking-card" id="deGiftOrderDetailsCard"><h3 class="de-gift-tracking-title">Delivery Details</h3><div id="deGiftOrderDetails"></div></section></div>`;document.body.appendChild(page);}
    const sharedHeader=document.getElementById("deGiftOrderSharedHeader");
    if(sharedHeader&&!sharedHeader.querySelector(".navbar")){const appHeader=document.querySelector("body > .navbar, body .navbar");if(appHeader){const clone=appHeader.cloneNode(true);clone.removeAttribute("id");clone.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));const menu=clone.querySelector(".menu-toggle-btn");if(menu)menu.style.display="none";const back=clone.querySelector(".header-back-btn");if(back){back.style.display="flex";back.setAttribute("aria-label","Go back");back.title="Back";}sharedHeader.appendChild(clone);
      clone.addEventListener("click",function(ev){const b=ev.target.closest("button,.profile-icon,a");if(!b||!clone.contains(b))return;
        if(b.matches(".header-back-btn")){ev.preventDefault();ev.stopPropagation();window.closeDEGiftOrder();return;}
        if(b.matches(".header-bell-btn")){ev.preventDefault();ev.stopPropagation();window.closeDEGiftOrder();if(typeof window.openNewsNotifications==="function")window.openNewsNotifications();else window.navigateTo("updatePage",true);return;}
        if(b.matches(".coin-btn")){ev.preventDefault();ev.stopPropagation();window.closeDEGiftOrder();window.navigateTo("leaderboardPage",true);return;}
        if(b.matches(".streak-btn")){ev.preventDefault();ev.stopPropagation();if(typeof window.openStreakModal==="function")window.openStreakModal();return;}
        if(b.matches(".profile-icon")){ev.preventDefault();ev.stopPropagation();window.closeDEGiftOrder();window.__deProfileIconRoutePermit=true;try{window.navigateTo("profilePage",true);}finally{window.__deProfileIconRoutePermit=false;}return;}
        if(b.matches(".header-bag-btn,.bag-btn,[data-nav=\"bag\"],[data-page=\"bagPage\"]")){ev.preventDefault();ev.stopPropagation();window.closeDEGiftOrder();if(typeof window.openBagHistory==="function")window.openBagHistory();else if(typeof window.navigateTo==="function")window.navigateTo("bagPage",true);return;}
        if(b.matches(".header-history-btn,.history-btn,[data-nav=\"history\"],[data-page=\"historyPage\"]")){ev.preventDefault();ev.stopPropagation();window.closeDEGiftOrder();if(typeof window.openHistory==="function")window.openHistory();else if(typeof window.navigateTo==="function")window.navigateTo("historyPage",true);return;}
      },true);
    }}
    const stages=[{keys:["submitted","claimed","order placed"],title:"Order Placed",desc:"आपकी gift claim request प्राप्त हो गई है।"},{keys:["verified","approved"],title:"Verified",desc:"आपकी claim verify हो गई है।"},{keys:["packed","packing"],title:"Packed",desc:"आपका gift पैक कर दिया गया है।"},{keys:["shipped","ship"],title:"Shipped",desc:"आपका gift courier को सौंप दिया गया है।"},{keys:["out for delivery","out for delivery"],title:"Out for Delivery",desc:"आपका order delivery के लिए निकल चुका है।"},{keys:["delivered"],title:"Delivered",desc:"आपका order successfully deliver हो चुका है।"}];
    const active=stages.reduce((found,step,i)=>step.keys.includes(normalized)?i:found,0);
    const escOrder=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    document.getElementById("deGiftOrderSummary").innerHTML=`<div class="de-gift-order-summary"><div class="de-gift-art"><i class="fas fa-gift"></i></div><div><strong>${escOrder(giftName)}</strong><small>Order ID: ${escOrder(claim.orderId)}</small><small>Level ${n} · Claimed: ${claim.createdAt?new Date(claim.createdAt).toLocaleString("en-IN"):"—"}</small></div></div>`;
    const details=claim.details||{},detailHtml=Object.entries(details).map(([k,v])=>`<p style="margin:7px 0;color:#475569;font-size:13px"><b>${escOrder(k.replace(/([A-Z])/g," $1"))}:</b> ${escOrder(v)}</p>`).join("");
    const tracking=document.getElementById("deGiftOrderTrackingCard");
    if(isCampus){tracking.innerHTML=`<h3 class="de-gift-tracking-title">Campus Admin Status</h3>${["verified","approved"].includes(normalized)?'<div class="de-gift-verified"><i class="fas fa-shield-check"></i><span>Verified</span></div>':'<div class="de-gift-verified" style="background:#eff6ff;border-color:#bfdbfe;color:#1d4ed8"><i class="fas fa-clock"></i><span>Verification Pending</span></div>'}${["verified","approved"].includes(normalized)?'<a href="https://chat.whatsapp.com/CeOCNQHgwLDB4wE7DyiY1G" target="_blank" rel="noopener noreferrer" class="de-campus-whatsapp-group"><i class="fab fa-whatsapp"></i> Join Campus Admin WhatsApp Group</a>'+deCampusAccountButton(claim,user.uid,n)+'':''}`;document.getElementById("deGiftOrderDetailsCard").innerHTML=`<h3 class="de-gift-tracking-title">Campus Admin Form Details</h3>${detailHtml}`;}
    else{tracking.innerHTML=`<h3 class="de-gift-tracking-title">Order Tracking</h3><div class="de-gift-order-id-line"><span>Order ID: <b>${escOrder(claim.orderId)}</b></span><button type="button" class="de-copy-order-id" onclick="copyDEGiftOrderId('${escOrder(claim.orderId)}',this)"><i class="fas fa-copy"></i> Copy</button></div>`+stages.map((step,i)=>{const state=i<active?"done":i===active?"active":"upcoming";const stateText=i<active?"Completed":i===active?"In Progress":"Waiting";return `<div class="de-gift-track-step ${state}" aria-label="${step.title}: ${stateText}"><div class="de-gift-track-rail"><span class="de-gift-track-dot"><i class="fas ${i<=active?"fa-check": "fa-minus"}"></i></span></div><div class="de-gift-track-copy"><strong>${step.title}</strong><small>${step.desc}</small><span class="de-gift-track-state">${stateText}</span></div></div>`;}).join("");document.getElementById("deGiftOrderDetailsCard").innerHTML=`<h3 class="de-gift-tracking-title">Delivery Details</h3>${detailHtml||"<p>No delivery details available.</p>"}`;}
    let helpFloat=document.getElementById('deCampusFloatingWhatsAppHelp');if(!helpFloat){helpFloat=document.createElement('a');helpFloat.id='deCampusFloatingWhatsAppHelp';helpFloat.className='de-campus-help-float';helpFloat.href='https://wa.me/9197959810987';helpFloat.target='_blank';helpFloat.rel='noopener noreferrer';helpFloat.setAttribute('aria-label','WhatsApp Help');helpFloat.title='WhatsApp Help';helpFloat.innerHTML='<i class="fab fa-whatsapp"></i>';document.body.appendChild(helpFloat);}helpFloat.style.display='flex';
    page.classList.add("show");document.body.style.overflow="hidden";
  };
  window.copyDEGiftOrderId=async function(orderId,button){
    const value=String(orderId||"");
    try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(value);else{const t=document.createElement("textarea");t.value=value;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();}
      if(button){const old=button.innerHTML;button.innerHTML='<i class="fas fa-check"></i> Copied';button.classList.add("copied");setTimeout(()=>{button.innerHTML=old;button.classList.remove("copied");},1600);}
    }catch(e){alert("Order ID: "+value);}
  };
  window.openCampusAdminAccountModal=async function(level){
    const user=auth.currentUser;if(!user){alert("पहले Student App में login करें।");return;}
    const claimSnap=await get(ref(db,`giftClaims/${user.uid}/${Number(level)}`));
    if(!claimSnap.exists()){alert("Campus Admin claim नहीं मिला।");return;}
    const claim=claimSnap.val()||{},status=String(claim.status||claim.claimStatus||'').toLowerCase();
    if(Number(level)!==1||!(/campus admin/i.test(String(claim.giftName||'')))||!(/verified|approved/.test(status))){alert("Admin Panel account केवल Campus Admin claim verify होने के बाद बनाया जा सकता है।");return;}
    if(deCampusUsed(claim,user.uid,Number(level))){alert('Account already created.');return;}
    const d=claim.details||{};let modal=document.getElementById('deCampusAdminAccountModal');
    if(!modal){modal=document.createElement('div');modal.id='deCampusAdminAccountModal';modal.className='de-campus-account-overlay';document.body.appendChild(modal);}
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    modal.innerHTML=`<section class="de-campus-account-box"><button class="de-campus-account-close" type="button" onclick="document.getElementById('deCampusAdminAccountModal').classList.remove('show')">×</button><div class="de-campus-account-icon"><i class="fas fa-user-shield"></i></div><h3>Create Campus Admin Account</h3><p class="de-campus-account-sub">Verified Campus Admin details automatically filled</p><div class="de-campus-account-details"><b>${esc(d.fullName||d.name||'Campus Admin')}</b><span>${esc(d.college||d.collegeName||'')}</span><span>${esc(d.branch||'')}</span><span>${esc(d.mobile||'')}</span></div><form id="deCampusAdminAccountForm"><label>Admin Panel Login Email</label><input id="deCampusAdminEmail" type="email" required autocomplete="email" placeholder="Enter your email address"><label>Create Password</label><input id="deCampusAdminPassword" type="password" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters"><small class="de-campus-account-hint">Use this email and password to log in to the Diploma Engineers Admin Panel.</small><div id="deCampusAdminAccountMessage" role="status"></div><button id="deCampusAdminCreateBtn" type="submit">Create Account</button></form></section>`;
    modal.classList.add('show');
    document.getElementById('deCampusAdminAccountForm').addEventListener('submit',async e=>{
      e.preventDefault();const btn=document.getElementById('deCampusAdminCreateBtn'),msg=document.getElementById('deCampusAdminAccountMessage');
      const email=document.getElementById('deCampusAdminEmail').value.trim().toLowerCase(),password=document.getElementById('deCampusAdminPassword').value;
      if(deCampusUsed(claim,user.uid,Number(level))){btn.disabled=true;btn.textContent='Account Created';return;}
      if(password.length<8){msg.textContent='Password कम से कम 8 characters का रखें।';return;}
      btn.disabled=true;btn.textContent='Creating Account…';msg.textContent='';
      try{
        if(!navigator.onLine) throw new Error('Internet connection उपलब्ध नहीं है। इंटरनेट चालू करके फिर कोशिश करें।');
        const token=await user.getIdToken(true);
        const controller=new AbortController();
        const requestTimer=setTimeout(()=>controller.abort(),25000);
        let response;
        try{
          response=await fetch('https://diplomaengineers.vercel.app/api/campus-admin-register',{
            method:'POST',
            mode:'cors',
            cache:'no-store',
            headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'Accept':'application/json'},
            body:JSON.stringify({level:Number(level),email,password}),
            signal:controller.signal
          });
        }finally{clearTimeout(requestTimer);}
        const raw=await response.text();let result={};
        try{result=raw?JSON.parse(raw):{};}catch(_){result={error:raw||'Server ने valid JSON response नहीं भेजा।'};}
        if(!response.ok){
          const code=String(result.code||result.errorCode||'');
          let message=result.error||result.message||'Account create नहीं हो पाया।';
          if(response.status===404)message='Registration API route नहीं मिली। Vercel पर /api/campus-admin-register deploy करें।';
          else if(response.status===405)message='Registration API में POST method enable नहीं है।';
          else if(response.status===401||response.status===403)message='Student login verify नहीं हुआ या Campus Admin claim की अनुमति नहीं मिली। दोबारा login करके कोशिश करें।';
          else if(response.status>=500&&!message)message='Server configuration में समस्या है। Admin Firebase Service Account और API deployment जाँचें।';
          if(code)message+=' ('+code+')';
          throw new Error(message);
        }
        if(result.success===false||result.ok===false)throw new Error(result.error||'Server ने account creation confirm नहीं किया।');
        // Remember successful creation for this student claim, regardless of email.
        localStorage.setItem(deCampusUsedKey(user.uid,Number(level)),'1');
        claim.adminAccountCreated=true;
        const accountButton=document.querySelector('#deGiftOrderTrackingCard .de-campus-create-account');
        if(accountButton){accountButton.outerHTML='<div role="status" style="margin-top:12px;padding:13px 15px;border-radius:12px;background:#e6f7f0;color:#08775b;font-weight:700;text-align:center"><i class="fas fa-check-circle"></i> You have already created an account.</div>';}
        try{await update(ref(db,`giftClaims/${user.uid}/${Number(level)}`),{adminAccountCreated:true,adminAccountCreatedAt:Date.now()});}catch(e){console.warn('Could not sync account creation flag',e);}
        msg.className='success';
        msg.textContent='Account successfully created! आपका Campus Admin access activate हो गया है। अब Admin Panel में इसी Gmail और बनाए गए password से login करें।';
        btn.textContent='Account Created';btn.disabled=true;
      }
      catch(err){
        msg.className='error';
        msg.textContent=err.name==='AbortError'?'Server response में समय लग रहा है। कुछ देर बाद फिर कोशिश करें।':(err.message||'Account create नहीं हो पाया।');
        btn.disabled=false;btn.textContent='Create Account';
      }
    });
  };
  window.closeDEGiftOrder=function(){const p=document.getElementById("deGiftOrderPage");if(p)p.classList.remove("show");const h=document.getElementById('deCampusFloatingWhatsAppHelp');if(h)h.style.display='none';const m=document.getElementById('deCampusAdminAccountModal');if(m)m.classList.remove('show');document.body.style.overflow="";};
  if(!document.getElementById("deGiftAlreadyClaimedToast")){const t=document.createElement("div");t.id="deGiftAlreadyClaimedToast";t.textContent="Already Claimed";t.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:11px 18px;border-radius:999px;font-weight:800;font-size:13px;z-index:2147483500;opacity:0;pointer-events:none;transition:opacity .2s";document.head.insertAdjacentHTML("beforeend",'');document.body.appendChild(t);}
  window.claimInviteGift=function(level){
    const user=auth.currentUser;
    if(!user){alert("Gift claim करने के लिए पहले login करें।");return;}
    const n=Number(level),goal=2000*Math.pow(2,n-1);
    const gift=n===1?{name:"Campus Admin",kind:"admin"}:n===3?{name:"Black Diploma Engineers T-Shirt",kind:"tshirt"}:n===5?{name:"Bottle",kind:"bottle"}:([8,12,15,20].includes(n)||(n>=25&&n%5===0))?{name:"Surprise Gift",kind:"surprise"}:null;
    if(!gift){alert("यह level claimable gift नहीं है।");return;}
    const special=String(user.uid)===DE_SPECIAL_ACCOUNT_UID;
    if(!special && Number(currentUserData?.coins||0)<goal){alert("इस gift को claim करने के लिए required level पूरा करें।");return;}
    let modal=document.getElementById("deGiftClaimModal");
    if(!modal){
      modal=document.createElement("div");modal.id="deGiftClaimModal";modal.className="de-gift-claim-modal";
      modal.innerHTML=`<section class="de-gift-claim-dialog" role="dialog" aria-modal="true" aria-labelledby="deGiftClaimTitle"><button type="button" class="de-gift-modal-close" aria-label="Close" onclick="closeDEGiftClaim()">×</button><h2 id="deGiftClaimTitle">Claim Gift</h2><p id="deGiftClaimSubtitle"></p><form id="deGiftClaimForm"><div id="deGiftClaimFields"></div><button class="de-gift-submit" type="submit">Submit Claim</button><p class="de-gift-claim-status" id="deGiftClaimStatus" role="status"></p></form></section>`;
      document.body.appendChild(modal);
      modal.addEventListener("click",e=>{if(e.target===modal)window.closeDEGiftClaim();});
      document.getElementById("deGiftClaimForm").addEventListener("submit",submitDEGiftClaim);
    }
    const esc=v=>String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const field=(label,name,placeholder,type="text",required=true)=>`<label class="de-gift-field"><span>${label}${required?'<b class="required-star">*</b>':''}</span><input name="${name}" type="${type}" placeholder="${placeholder}" ${required?"required":""} ${type==="tel"?'inputmode="numeric" maxlength="10"':''}></label>`;
    let fields="";
    if(gift.kind==="admin"){
      fields=field("पूरा नाम","fullName","अपना नाम लिखें")+field("कॉलेज का नाम","college","कॉलेज का नाम")+`<label class="de-gift-field"><span>Engineering Branch<b class="required-star">*</b></span><select name="branch" required><option value="">Branch चुनें</option>${["Civil Engineering","Computer Science Engineering","Electrical Engineering","Electronics Engineering","Mechanical Engineering","Information Technology","Agriculture Engineering","Other"].map(x=>`<option>${x}</option>`).join("")}</select></label>`+field("मोबाइल नंबर","mobile","10 digit mobile number","tel")+field("ईमेल आईडी","email","name@example.com","email");
    }else if(gift.kind==="tshirt"){
      fields=field("पूरा नाम","fullName","अपना नाम लिखें")+field("मोबाइल नंबर","mobile","10 digit mobile number","tel")+field("Alternate Mobile Number","alternateMobile","दूसरा 10 digit mobile number","tel")+`<label class="de-gift-field"><span>T-Shirt Size<b class="required-star">*</b></span><select name="size" required><option value="">Size चुनें</option>${["S","M","L","XL","XXL","XXXL"].map(x=>`<option>${x}</option>`).join("")}</select></label>`+field("House / Flat / Street","address","मकान नंबर, गली")+field("Area / Locality","area","Area / Mohalla")+field("City / Village / Post Office","city","शहर / गांव / पोस्ट ऑफिस")+field("District","district","PIN डालने पर अपने आप भरेगा")+field("State","state","PIN डालने पर अपने आप भरेगा")+field("PIN Code","pincode","6 digit PIN","text");
    }else{
      fields=field("पूरा नाम","fullName","अपना नाम लिखें")+field("मोबाइल नंबर","mobile","10 digit mobile number","tel")+field("Alternate Mobile Number","alternateMobile","दूसरा 10 digit mobile number","tel")+field("House / Flat / Street","address","मकान नंबर, गली")+field("Area / Locality","area","Area / Mohalla")+field("City / Village / Post Office","city","शहर / गांव / पोस्ट ऑफिस")+field("District","district","PIN डालने पर अपने आप भरेगा")+field("State","state","PIN डालने पर अपने आप भरेगा")+field("PIN Code","pincode","6 digit PIN","text");
    }
    modal.dataset.level=String(n);modal.dataset.giftName=gift.name;modal.dataset.giftKind=gift.kind;
    document.getElementById("deGiftClaimTitle").textContent="Claim "+gift.name;
    document.getElementById("deGiftClaimSubtitle").textContent="अपनी delivery / claim details भरें।";
    document.getElementById("deGiftClaimFields").innerHTML=fields;
    // India PIN lookup: automatically fill State, District and Post Office/City.
    const pinInput=document.querySelector('#deGiftClaimFields [name="pincode"]');
    if(pinInput){pinInput.maxLength=6;pinInput.inputMode="numeric";pinInput.addEventListener("input",async()=>{
      const pin=pinInput.value.replace(/\D/g,"").slice(0,6);pinInput.value=pin;if(pin.length!==6)return;
      const claimStatus=document.getElementById("deGiftClaimStatus");claimStatus.textContent="PIN Code verify हो रहा है…";
      try{const response=await fetch(`https://api.postalpincode.in/pincode/${pin}`,{cache:"no-store"});const result=await response.json();const post=result?.[0]?.PostOffice?.[0];
        if(!response.ok||result?.[0]?.Status!=="Success"||!post)throw new Error("PIN not found");
        const setVal=(name,value)=>{const el=document.querySelector(`#deGiftClaimFields [name="${name}"]`);if(el&&value)el.value=value;};
        setVal("district",post.District);setVal("state",post.State);setVal("city",post.Name);
        claimStatus.textContent=`PIN verified: ${post.District}, ${post.State}`;
      }catch(_){claimStatus.textContent="PIN verify नहीं हो पाया। कृपया PIN, District और State जाँचें।";}
    });}
    document.getElementById("deGiftClaimStatus").textContent="";
    const submit=modal.querySelector(".de-gift-submit");submit.disabled=false;submit.textContent="Submit Claim";
    modal.classList.add("show");
  };
  window.closeDEGiftClaim=function(){document.getElementById("deGiftClaimModal")?.classList.remove("show");};
  async function submitDEGiftClaim(event){
    event.preventDefault();
    const modal=document.getElementById("deGiftClaimModal"),form=event.currentTarget,user=auth.currentUser;
    if(!user)return;
    const submit=form.querySelector(".de-gift-submit"),status=document.getElementById("deGiftClaimStatus");
    const data=Object.fromEntries(new FormData(form).entries());
    if(data.mobile&&!/^[6-9][0-9]{9}$/.test(data.mobile.trim())){status.textContent="कृपया सही 10 अंकों का मोबाइल नंबर भरें।";return;}
    if(data.alternateMobile&&!/^[6-9][0-9]{9}$/.test(data.alternateMobile.trim())){status.textContent="कृपया सही 10 अंकों का Alternate Mobile Number भरें।";return;}
    if(data.mobile&&data.alternateMobile&&data.mobile.trim()===data.alternateMobile.trim()){status.textContent="Alternate Mobile Number, मुख्य मोबाइल नंबर से अलग होना चाहिए।";return;}
    if(data.pincode&&!/^[0-9]{6}$/.test(data.pincode.trim())){status.textContent="PIN Code 6 अंकों का होना चाहिए।";return;}
    submit.disabled=true;submit.textContent="Submitting…";status.textContent="आपकी claim request save हो रही है…";
    const level=Number(modal.dataset.level),giftName=modal.dataset.giftName,uid=user.uid,createdAt=Date.now(),orderId=`DEG-${createdAt.toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`,claimData={uid,level,giftName,claimType:modal.dataset.giftKind,studentName:currentUserData?.name||user.displayName||"",studentEmail:user.email||"",details:data,status:"Submitted",trackingStatus:"Submitted",orderId,createdAt};
    try{
      const claimRef=ref(db,`giftClaims/${uid}/${level}`);
      const prior=await get(claimRef);
      if(prior.exists()&&["Submitted","Approved","Verified","Processing","Shipped","Out for Delivery","Out for delivery","Delivered","Claimed"].includes(String(prior.val()?.status||""))){status.textContent="Already Claimed — इस gift की claim पहले ही submit हो चुकी है।";submit.disabled=true;submit.textContent="Claimed";return;}
      const created=await runTransaction(claimRef,current=>current||claimData);
      if(!created.committed||!created.snapshot?.val()||created.snapshot.val().orderId!==orderId){status.textContent="Already Claimed — इस gift की claim पहले ही submit हो चुकी है।";submit.disabled=true;submit.textContent="Claimed";return;}
      let emailQueued=false;
      try{
        const mailRef=push(ref(db,"mail"));
        const lines=Object.entries(data).map(([k,v])=>`${k}: ${v}`).join("\n");
        await set(mailRef,{to:"astar22072006@gmail.com",message:{subject:`Diploma Engineers Gift Claim - ${giftName}`,text:`New gift claim received.\nStudent UID: ${uid}\nStudent: ${claimData.studentName}\nLogin Email: ${claimData.studentEmail}\nGift: ${giftName}\nLevel: ${level}\n\nClaim details:\n${lines}\n\nSubmitted: ${new Date(claimData.createdAt).toISOString()}`,html:`<h2>New Diploma Engineers Gift Claim</h2><p><b>Student UID:</b> ${uid}<br><b>Student:</b> ${claimData.studentName}<br><b>Login Email:</b> ${claimData.studentEmail}<br><b>Gift:</b> ${giftName}<br><b>Level:</b> ${level}</p><h3>Claim Details</h3><pre>${lines}</pre>`}});
        emailQueued=true;
      }catch(mailErr){console.error("Gift claim email queue failed:",mailErr);}
      status.textContent=emailQueued?"Claim Submitted Successfully! Email notification queue में भेज दी गई है।":"Claim save हो गई है, लेकिन email queue नहीं बन सकी। Firebase Email Extension / database rules जाँचें।";
      submit.textContent="Submitted"; 
      setTimeout(()=>{window.closeDEGiftClaim();if(typeof window.loadInviteRewards==="function")window.loadInviteRewards();},2200);
    }catch(err){
      console.error("Gift claim submission failed:",err);status.textContent="Claim submit नहीं हो सकी: "+(err?.message||"Firebase permission / network error");
      submit.disabled=false;submit.textContent="Try Again";
    }
  }

  /* =========================================================
     TOP APP -> ADMIN SWITCH
     The switch is hidden by default and is enabled only when the
     currently logged-in App email also has an Admin Firebase profile.
     App Firebase: diploma-app-9a378
     Admin Firebase: diplomaengineers-869df
  ========================================================= */
  const topAdminSwitch = document.getElementById("topAdminSwitch");

  async function checkDualProjectRegistration(user){
    if(!topAdminSwitch){ return false; }
    topAdminSwitch.style.display = "none";
    if(!user?.email){ return false; }

    const email = String(user.email).trim().toLowerCase();
    const emailKey = encodeURIComponent(email).replace(/\./g, ",");

    try{
      // PRIMARY CHECK: Admin Firebase publishes a tiny adminAccess record
      // specifically so the main App can verify an admin without reading the
      // protected adminProfiles collection.
      const accessSnap = await get(ref(newsDb, `adminAccess/${emailKey}`));
      if(accessSnap.exists()){
        const access = accessSnap.val() || {};
        const accessEmail = String(access.email || "").trim().toLowerCase();
        if(accessEmail === email && access.enabled !== false){
          topAdminSwitch.style.display = "inline-flex";
          return true;
        }
      }
    }catch(err){
      console.warn("Admin access-record check failed; trying adminProfiles:", err);
    }

    try{
      // FALLBACK: exact email match in Admin Firebase adminProfiles.
      const snap = await get(ref(newsDb, "adminProfiles"));
      if(snap.exists()){
        const profiles = orderContentAdminProfiles(snap.val() || {});
        for(const profile of Object.values(profiles)){
          const profileEmail = String(profile?.email || "").trim().toLowerCase();
          if(profileEmail === email){
            topAdminSwitch.style.display = "inline-flex";
            return true;
          }
        }
      }
    }catch(err){
      console.warn("Admin profile check failed:", err);
    }

    return false;
  }

  if(topAdminSwitch){
    topAdminSwitch.addEventListener("click", ()=>{
      const user = auth.currentUser;
      if(!user?.email){ return; }
      const url = new URL("admin.html", document.baseURI);
      url.searchParams.set("fromApp", "1");
      url.searchParams.set("adminEmail", user.email);
      url.searchParams.set("returnTo", window.location.href);
      window.location.assign(url.href);
    });
  }

  /* =========================================================
     APP -> ADMIN SWITCH
     The app keeps the existing Firebase login. Because Admin uses
     a separate Firebase project, the Admin page performs the final
     same-email/admin-account verification.
  ========================================================= */
  const ADMIN_PANEL_URL = new URL("admin.html", document.baseURI).href;
  const adminAccessBox = document.getElementById("profileAdminAccess");
  const adminAccessBtn = document.getElementById("openAdminPanelBtn");
  const adminAccessText = document.getElementById("profileAdminAccessText");

  async function refreshAdminAccess(user){
    if(!adminAccessBox) return false;

    // Always start hidden. The button is revealed only after an exact
    // lower-case email match in Admin Firebase's public adminAccess registry.
    adminAccessBox.hidden = true;
    if(adminAccessBtn){
      adminAccessBtn.disabled = true;
      adminAccessBtn.style.display = 'none';
    }

    const email = String(user?.email || '').trim().toLowerCase();
    if(!email) return false;

    try{
      const key = encodeURIComponent(email).replace(/\./g, ",");
      const accessSnap = await get(ref(newsDb, `adminAccess/${key}`));
      const access = accessSnap.exists() ? (accessSnap.val() || {}) : null;
      const registeredEmail = String(access?.email || '').trim().toLowerCase();

      // EMAIL ONLY: name, App UID and Admin UID are deliberately ignored.
      const verified = !!access && registeredEmail === email && access.enabled !== false;
      if(verified){
        adminAccessBox.hidden = false;
        if(adminAccessBtn){
          adminAccessBtn.disabled = false;
          adminAccessBtn.style.display = 'inline-flex';
          adminAccessBtn.innerHTML = '<i class="fas fa-gauge-high"></i> Admin Panel';
        }
        if(adminAccessText) adminAccessText.textContent = 'Admin email verified • ' + user.email;
        console.log('[Admin Access] VERIFIED BY EXACT EMAIL:', email);
        return true;
      }

      console.log('[Admin Access] HIDDEN — no enabled adminAccess record for:', email);
      return false;
    }catch(err){
      console.error('[Admin Access] Registry read failed:', err?.code || err?.message || err);
      if(adminAccessText) adminAccessText.textContent = 'Admin access could not be verified.';
      return false;
    }
  }

  if(adminAccessBtn){
    adminAccessBtn.addEventListener("click", ()=>{
      const user = auth.currentUser;
      if(!user?.email){ alert("Please login first."); return; }
      const url = new URL(ADMIN_PANEL_URL);
      url.searchParams.set("fromApp", "1");
      url.searchParams.set("adminEmail", user.email);
      url.searchParams.set("returnTo", window.location.href);
      window.location.assign(url.href);
    });
  }

  function updateProfileUI(data) {
    data = data || {};
    const coins = Number(data.coins) || 0;
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value == null || value === "" ? "-" : String(value);
    };

    const bannerFirstName = (data.name || "Engineer").trim().split(" ")[0] || "Engineer";
    setText("userName", bannerFirstName);
    setText("userNameLarge", bannerFirstName);
    setText("profileName", data.name || "Engineer");
    setText("profileBranch", data.branch || "Diploma Member");
    setText("profileCoins", coins);
    setText("navCoinCount", `${coins} Coins`);
    setText("bannerCoinCount", `${coins} Coins`);
    setText("profileFullName", data.name || "-");
    setText("profileEmail", data.email || "-");
    setText("profileMobile", data.mobile || "-");
    setText("profileBranchName", data.branch || "-");
    setText("profileCollege", data.college || "-");
    setText("profileEnrollment", data.enrollment || "-");
    setText("profileSemester", data.semester || "-");
    setText("profileAddress", data.address || "-");

    const avatarBox = document.getElementById("profileAvatarBox");
    const navProfileIcon = document.getElementById("navProfileIcon");
    const pic = data.profilePic || "";
    if (pic) {
      if (avatarBox) avatarBox.innerHTML = `<img src="${escapeHTML(pic)}" alt="Profile Pic" loading="lazy">`;
      if (navProfileIcon) navProfileIcon.innerHTML = `<img src="${escapeHTML(pic)}" alt="User" loading="lazy">`;
    } else {
      if (avatarBox) avatarBox.innerHTML = `<i class="fas fa-user"></i>`;
      if (navProfileIcon) navProfileIcon.innerHTML = `<i class="fas fa-user-circle"></i>`;
    }

    const nameField = document.getElementById("feedbackName");
    const emailField = document.getElementById("feedbackEmail");
    const branchField = document.getElementById("feedbackBranch");

    if (nameField) nameField.value = data.name || "";
    if (emailField) emailField.value = data.email || "";
    if (branchField) branchField.value = data.branch || "Diploma Member";
    updateFeedbackPreview(data);
    initFeedbackForm();
  }


  /* =========================================================
     FEEDBACK SYSTEM
     - Saves every feedback to Firebase Realtime Database
     - Shows latest 10 feedback entries
     - Displays profile photo, name, branch, rating and message
     - Auto-sliding carousel
     ========================================================= */
  let feedbackListenerStarted = false;
  let leaderboardListenerStarted = false;
  let leaderboardUsersCache = [];
  let feedbackCarouselTimer = null;
  let feedbackCarouselIndex = 0;
  let feedbackCarouselCount = 0;
  let feedbackCarouselVisible = 1;
  let allFeedbackCache = [];

  function setFeedbackStatus(message, type) {
    const box = document.getElementById("feedbackStatus");
    if (!box) return;
    box.className = "feedback-status " + (type || "");
    box.textContent = message || "";
  }

  window.selectFeedbackRating = function(rating) {
    const hidden = document.getElementById("feedbackRating");
    if (hidden) hidden.value = String(rating);

    document.querySelectorAll("#feedbackRatingBox .feedback-star-btn").forEach(btn => {
      btn.classList.toggle("selected", Number(btn.dataset.rating) === Number(rating));
    });
  };

  function updateFeedbackPreview(data) {
    const name = data?.name || "Engineer";
    const branch = data?.branch || "Diploma Member";
    const mobile = data?.mobile || data?.phone || auth.currentUser?.phoneNumber || "";
    const avatar = document.getElementById("feedbackPreviewAvatar");
    const nameEl = document.getElementById("feedbackPreviewName");
    const branchEl = document.getElementById("feedbackPreviewBranch");

    if (nameEl) nameEl.textContent = name;
    if (branchEl) branchEl.textContent = branch;

    if (avatar) {
      if (data?.profilePic && validURL(data.profilePic)) {
        avatar.innerHTML = `<img src="${escapeHTML(data.profilePic)}" alt="${escapeHTML(name)}">`;
      } else {
        const initial = escapeHTML((name.trim().charAt(0) || "E").toUpperCase());
        avatar.innerHTML = `<span>${initial}</span>`;
      }
    }

    const nameInput = document.getElementById("feedbackName");
    const emailInput = document.getElementById("feedbackEmail");
    const branchInput = document.getElementById("feedbackBranch");
    const mobileInput = document.getElementById("feedbackMobile");
    if (nameInput) nameInput.value = name;
    if (emailInput) emailInput.value = data?.email || auth.currentUser?.email || "";
    if (branchInput) branchInput.value = branch;
    if (mobileInput) mobileInput.value = mobile;
  }

  function formatFeedbackDate(value) {
    const time = Number(value) || Date.now();
    try {
      return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      }).format(new Date(time));
    } catch {
      return "Recently";
    }
  }

  function feedbackStars(rating) {
    const n = Math.max(1, Math.min(5, Number(rating) || 0));
    return "★".repeat(n) + "☆".repeat(5 - n);
  }

  function getFeedbackVisibleCount() {
    const width = window.innerWidth || 768;
    if (width >= 1050) return 3;
    if (width >= 700) return 2;
    return 1;
  }

  function stopFeedbackCarousel() {
    if (feedbackCarouselTimer) {
      clearInterval(feedbackCarouselTimer);
      feedbackCarouselTimer = null;
    }
  }

  function feedbackCardWidth() {
    const viewport = document.getElementById("feedbackViewport");
    const card = document.querySelector("#feedbackTrack .feedback-card");
    if (!viewport || !card) return 0;
    const gap = 14;
    const visible = feedbackCarouselVisible;
    return (viewport.clientWidth - gap * (visible - 1)) / visible + gap;
  }

  function renderFeedbackDots() {
    const dots = document.getElementById("feedbackDots");
    if (!dots) return;
    dots.innerHTML = "";

    const pages = Math.max(1, Math.ceil(feedbackCarouselCount / feedbackCarouselVisible));
    for (let i = 0; i < pages; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "feedback-dot" + (i === Math.floor(feedbackCarouselIndex / feedbackCarouselVisible) ? " active" : "");
      dot.setAttribute("aria-label", "Show feedback group " + (i + 1));
      dot.onclick = () => {
        feedbackCarouselIndex = i * feedbackCarouselVisible;
        applyFeedbackCarousel(false);
      };
      dots.appendChild(dot);
    }
  }

  function applyFeedbackCarousel(animate = true) {
    const track = document.getElementById("feedbackTrack");
    if (!track) return;
    feedbackCarouselVisible = getFeedbackVisibleCount();
    const maxIndex = Math.max(0, feedbackCarouselCount - feedbackCarouselVisible);
    feedbackCarouselIndex = Math.min(feedbackCarouselIndex, maxIndex);
    const viewport = document.getElementById("feedbackViewport");
    const cards = track.querySelectorAll(".feedback-card");
    const gap = 14;
    const cardWidth = viewport ? Math.max(0, (viewport.clientWidth - gap * (feedbackCarouselVisible - 1)) / feedbackCarouselVisible) : 0;
    cards.forEach(card => {
      card.style.flex = `0 0 ${cardWidth}px`;
    });
    const step = cardWidth + gap;
    track.style.transition = animate ? "transform .55s cubic-bezier(.22,.61,.36,1)" : "none";
    track.style.transform = `translate3d(-${feedbackCarouselIndex * step}px,0,0)`;
    renderFeedbackDots();
  }

  function startFeedbackCarousel() {
    stopFeedbackCarousel();
    if (feedbackCarouselCount <= feedbackCarouselVisible) return;

    feedbackCarouselTimer = setInterval(() => {
      const maxIndex = Math.max(0, feedbackCarouselCount - feedbackCarouselVisible);
      if (feedbackCarouselIndex >= maxIndex) {
        feedbackCarouselIndex = 0;
      } else {
        feedbackCarouselIndex += feedbackCarouselVisible;
      }
      applyFeedbackCarousel(true);
    }, 4200);
  }

  const demoFeedbackPool = [
    { name: "Ravi", branch: "Civil Engineering", rating: 5, message: "😍😍😍🥰🥰", createdAt: Date.now() - 1000 * 60 * 60 * 8 },
    { name: "Ravi", branch: "Civil Engineering", rating: 5, message: "Notes aur PYQ ek hi jagah milne se padhai easy ho gayi.", createdAt: Date.now() - 1000 * 60 * 60 * 14 },
    { name: "Abhiyadav", branch: "Electrical Engineering", rating: 5, message: "App ka interface simple aur easy to use hai. Notes, PYQ aur revision material sab ek jagah mil jata hai.", createdAt: Date.now() - 1000 * 60 * 60 * 18 },
    { name: "Ankit", branch: "Computer Science Engineering", rating: 5, message: "Diploma students ke liye bahut useful platform hai. Study material aur updates achhe milte hain.", createdAt: Date.now() - 1000 * 60 * 60 * 26 },
    { name: "Priya", branch: "Mechanical Engineering", rating: 5, message: "PYQ section aur notes dono bahut helpful hain. Thank you Diploma Engineers!", createdAt: Date.now() - 1000 * 60 * 60 * 32 },
    { name: "Saurabh", branch: "Civil Engineering", rating: 5, message: "Sabhi important resources ek app me mil jate hain. Interface bhi bahut smooth hai.", createdAt: Date.now() - 1000 * 60 * 60 * 40 }
  ];

  function shuffledDemoFeedbacks(count) {
    const shuffled = [...demoFeedbackPool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count).map((item, index) => ({ ...item, id: "demo-" + index, demo: true }));
  }

  function renderRecentFeedback(snapshot) {
    const track = document.getElementById("feedbackTrack");
    if (!track) return;

    const feedbacks = [];
    if (snapshot && snapshot.exists()) {
      snapshot.forEach(childSnap => {
        const value = childSnap.val() || {};
        feedbacks.push({ id: childSnap.key, ...value });
      });
    }

    feedbacks.sort((a, b) => (Number(b.createdAt || b.timestamp || 0) - Number(a.createdAt || a.timestamp || 0)));
    allFeedbackCache = [...feedbacks];
    const realLatest = feedbacks.slice(0, 10);
    const latest10 = realLatest;

    stopFeedbackCarousel();
    feedbackCarouselIndex = 0;
    feedbackCarouselCount = latest10.length;
    feedbackCarouselVisible = getFeedbackVisibleCount();

    if (!latest10.length) {
      track.innerHTML = `
        <div class="feedback-empty" style="width:100%;">
          <i class="far fa-comment-dots"></i>
          No feedback yet. Be the first to share your experience!
        </div>`;
      const dots = document.getElementById("feedbackDots");
      if (dots) dots.innerHTML = "";
      return;
    }

    track.innerHTML = latest10.map(item => {
      const name = item.name || "Engineer";
      const branch = item.branch || "Diploma Member";
      const rating = Number(item.rating) || 0;
      const message = item.message || item.feedback || "";
      const image = item.profilePic && validURL(item.profilePic)
        ? `<img src="${escapeHTML(item.profilePic)}" alt="${escapeHTML(name)}" loading="lazy">`
        : `<span>${escapeHTML((name.trim().charAt(0) || "E").toUpperCase())}</span>`;

      return `
        <article class="feedback-card">
          <div class="feedback-card-top">
            <div class="feedback-card-avatar">${image}</div>
            <div class="feedback-card-user">
              <strong>${escapeHTML(name)}</strong>
              <span>${escapeHTML(branch)}</span>
            </div>
            <div class="feedback-card-rating" title="${rating}/5">
              ${feedbackStars(rating)}
            </div>
          </div>
          <div class="feedback-card-message">${escapeHTML(message)}</div>
          <div class="feedback-card-date"><i class="far fa-clock"></i> ${escapeHTML(formatFeedbackDate(item.createdAt || item.timestamp))}</div>
          <div class="feedback-admin-actions"><button type="button" class="feedback-edit-btn" onclick="editAnyFeedback('${escapeHTML(item.id)}')"><i class="fas fa-pen"></i> Edit</button><button type="button" class="feedback-admin-delete-btn" onclick="deleteAnyFeedback('${escapeHTML(item.id)}')"><i class="fas fa-trash"></i> Delete</button></div>
        </article>`;
    }).join("");

    // Wait one frame so the browser has the real card width before translating.
    requestAnimationFrame(() => {
      applyFeedbackCarousel(false);
      startFeedbackCarousel();
    });
  }

  function renderRecentFeedbackFromCache(feedbacks) {
    const track = document.getElementById("feedbackTrack");
    if (!track) return;
    const latest10 = (Array.isArray(feedbacks) ? feedbacks : []).slice(0, 10);
    track.innerHTML = latest10.map(item => {
      const name = item.name || "Engineer";
      const branch = item.branch || "Diploma Member";
      const rating = Number(item.rating) || 0;
      const message = item.message || item.feedback || "";
      const image = item.profilePic && validURL(item.profilePic)
        ? `<img src="${escapeHTML(item.profilePic)}" alt="${escapeHTML(name)}" loading="lazy">`
        : `<span>${escapeHTML((name.trim().charAt(0) || "E").toUpperCase())}</span>`;
      return `<article class="feedback-card"><div class="feedback-card-top"><div class="feedback-card-avatar">${image}</div><div class="feedback-card-user"><strong>${escapeHTML(name)}</strong><span>${escapeHTML(branch)}</span></div><div class="feedback-card-rating" title="${rating}/5">${feedbackStars(rating)}</div></div><div class="feedback-card-message">${escapeHTML(message)}</div><div class="feedback-card-date"><i class="far fa-clock"></i> ${escapeHTML(formatFeedbackDate(item.createdAt || item.timestamp))}</div><div class="feedback-admin-actions"><button type="button" class="feedback-edit-btn" onclick="editAnyFeedback('${escapeHTML(item.id)}')"><i class="fas fa-pen"></i> Edit</button><button type="button" class="feedback-admin-delete-btn" onclick="deleteAnyFeedback('${escapeHTML(item.id)}')"><i class="fas fa-trash"></i> Delete</button></div></article>`;
    }).join("");
    requestAnimationFrame(() => { applyFeedbackCarousel(false); startFeedbackCarousel(); });
  }

  function renderAllFeedbackList() {
    const list = document.getElementById("allFeedbackList");
    const countEl = document.getElementById("allFeedbackCount");
    if (!list) return;

    const feedbacks = Array.isArray(allFeedbackCache) ? allFeedbackCache : [];
    if (countEl) countEl.textContent = "Student experiences";

    if (!feedbacks.length) {
      list.innerHTML = `<div class="feedback-all-empty"><i class="far fa-comment-dots" style="font-size:30px;display:block;margin-bottom:9px;color:#cbd5e1;"></i>No feedback yet. Be the first to share your experience!</div>`;
      return;
    }

    list.innerHTML = feedbacks.map(item => {
      const name = item.name || "Engineer";
      const branch = item.branch || "Diploma Member";
      const rating = Number(item.rating) || 0;
      const message = item.message || item.feedback || "";
      const image = item.profilePic && validURL(item.profilePic)
        ? `<img src="${escapeHTML(item.profilePic)}" alt="${escapeHTML(name)}" loading="lazy">`
        : `<span>${escapeHTML((name.trim().charAt(0) || "E").toUpperCase())}</span>`;
      return `<article class="feedback-all-card">
        <div class="feedback-all-card-top">
          <div class="feedback-all-avatar">${image}</div>
          <div class="feedback-all-user"><strong>${escapeHTML(name)}</strong><span>${escapeHTML(branch)}</span></div>
          <div class="feedback-all-rating">${feedbackStars(rating)}</div>
        </div>
        <div class="feedback-all-message">${escapeHTML(message)}</div>
        <div class="feedback-all-date"><i class="far fa-clock"></i> ${escapeHTML(formatFeedbackDate(item.createdAt || item.timestamp))}</div>
        <div class="feedback-admin-actions"><button type="button" class="feedback-edit-btn" onclick="editAnyFeedback('${escapeHTML(item.id)}')"><i class="fas fa-pen"></i> Edit</button><button type="button" class="feedback-admin-delete-btn" onclick="deleteAnyFeedback('${escapeHTML(item.id)}')"><i class="fas fa-trash"></i> Delete</button></div>
      </article>`;
    }).join("");
  }

  window.openAllFeedback = function() {
    renderAllFeedbackList();
    const overlay = document.getElementById("allFeedbackOverlay");
    if (overlay) overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  window.closeAllFeedback = function() {
    const overlay = document.getElementById("allFeedbackOverlay");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = "";
  };

  function loadFeedbackData() {
    if (feedbackListenerStarted) return;
    feedbackListenerStarted = true;
    updateFeedbackFormAvailability();

    const feedbackRef = ref(db, "feedback");
    onValue(feedbackRef, snapshot => {
      renderRecentFeedback(snapshot);
    }, error => {
      console.error("Feedback load error:", error);
      const track = document.getElementById("feedbackTrack");
      if (track) {
        track.innerHTML = `<div class="feedback-empty" style="width:100%;"><i class="fas fa-triangle-exclamation"></i>Unable to load feedback right now.</div>`;
      }
    });
  }

  async function getMyFeedbackSnapshot() {
    const user = auth.currentUser;
    if (!user) return null;
    const snap = await get(ref(db, "feedback"));
    if (!snap.exists()) return null;
    let found = null;
    snap.forEach(childSnap => {
      const value = childSnap.val() || {};
      if (value.uid === user.uid) found = { id: childSnap.key, ...value };
    });
    return found;
  }

  async function updateFeedbackFormAvailability() {
    const form = document.getElementById("feedbackForm");
    const submitBtn = document.getElementById("feedbackSubmitBtn");
    if (!form || !submitBtn) return;
    try {
      const existing = await getMyFeedbackSnapshot();
      if (existing) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fas fa-check-circle"></i> Feedback Already Submitted`;
        form.querySelectorAll("input,textarea,button").forEach(el => {
          if (el !== submitBtn && !el.classList.contains("feedback-delete-btn")) el.disabled = true;
        });
        setFeedbackStatus("You can submit feedback only once. You can delete your feedback and submit a new one later.", "success");
      } else {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Submit Feedback`;
        form.querySelectorAll("input,textarea,button").forEach(el => el.disabled = false);
      }
    } catch (e) {
      console.warn("Feedback availability check failed:", e);
    }
  }

  // Only the designated account can moderate feedback submitted by any student.
  window.editAnyFeedback = async function(feedbackId) {
    if (!isDESpecialAccount() || !feedbackId) { alert("You are not allowed to edit feedback."); return; }
    try {
      const feedbackRef = ref(db, `feedback/${feedbackId}`);
      const snap = await get(feedbackRef);
      if (!snap.exists()) { alert("This feedback no longer exists."); return; }
      const item = snap.val() || {};
      const oldMessage = String(item.message || item.feedback || "");
      const revised = prompt("Edit this student's feedback message:", oldMessage);
      if (revised === null) return;
      if (!revised.trim()) { alert("Feedback message cannot be empty."); return; }
      await update(feedbackRef, { message: revised.trim(), editedAt: Date.now(), editedBy: DE_SPECIAL_ACCOUNT_UID });
      alert("Feedback updated successfully.");
      renderAllFeedbackList();
    } catch (error) {
      console.error("Feedback moderation edit error:", error);
      alert("Feedback could not be edited. Check Firebase Realtime Database rules.");
    }
  };

  window.deleteAnyFeedback = async function(feedbackId) {
    if (!isDESpecialAccount() || !feedbackId) { alert("You are not allowed to delete feedback."); return; }
    if (!confirm("Are you sure you want to delete this student's feedback?")) return;
    try {
      const feedbackRef = ref(db, `feedback/${feedbackId}`);
      const snap = await get(feedbackRef);
      if (!snap.exists()) { alert("This feedback no longer exists."); return; }
      await set(feedbackRef, null);
      alert("Feedback deleted successfully.");
    } catch (error) {
      console.error("Feedback moderation delete error:", error);
      alert("Feedback could not be deleted. Check Firebase Realtime Database rules.");
    }
  };

  window.deleteMyFeedback = async function(feedbackId) {
    const user = auth.currentUser;
    if (!user || !feedbackId) return;
    if (!confirm("Delete your feedback? You can submit a new feedback after deleting it.")) return;
    try {
      const feedbackRef = ref(db, `feedback/${feedbackId}`);
      const snap = await get(feedbackRef);
      if (!snap.exists() || snap.val()?.uid !== user.uid) {
        alert("You can delete only your own feedback.");
        return;
      }
      await set(feedbackRef, null);
      setFeedbackStatus("Feedback deleted. You can submit a new feedback now.", "success");
      updateFeedbackFormAvailability();
    } catch (error) {
      console.error("Feedback delete error:", error);
      setFeedbackStatus("Feedback could not be deleted: " + (error.message || "Database permission error."), "error");
    }
  };

  window.submitFeedback = async function(event) {
    event.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      setFeedbackStatus("Please login first to submit feedback.", "error");
      return;
    }

    const submitBtn = document.getElementById("feedbackSubmitBtn");
    if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Submitting...`; }
    // Do not read the entire feedback collection before writing. Many secure
    // Firebase rules allow users to create feedback but not read every user's
    // private record; that old pre-check prevented otherwise-valid submissions.
    const rating = Number(document.getElementById("feedbackRating")?.value || 0);
    const message = (document.getElementById("feedbackMessage")?.value || "").trim();
    if (rating < 1 || rating > 5) {
      setFeedbackStatus("Please select a rating from 1 to 5 stars.", "error");
      if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Submit Feedback`; }
      return;
    }
    if (!message) {
      setFeedbackStatus("Please write your feedback message.", "error");
      if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Submit Feedback`; }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Submitting...`;
    }
    setFeedbackStatus("", "");

    try {
      const data = {
        uid: user.uid,
        name: currentUserData.name || user.displayName || "Engineer",
        email: currentUserData.email || user.email || "",
        branch: currentUserData.branch || "Diploma Member",
        mobile: currentUserData.mobile || currentUserData.phone || user.phoneNumber || "",
        profilePic: currentUserData.profilePic || user.photoURL || "",
        rating, message, createdAt: Date.now()
      };

      // Auto-fill hidden fields for email delivery.
      document.getElementById("feedbackName").value = data.name;
      document.getElementById("feedbackEmail").value = data.email;
      document.getElementById("feedbackBranch").value = data.branch;
      document.getElementById("feedbackMobile").value = data.mobile;

      const newFeedbackRef = push(ref(db, "feedback"));
      await set(newFeedbackRef, data);

      // Send a copy directly to the owner's email. FormSubmit may require one-time
      // email activation for the recipient address before the first delivery.
      const emailPayload = new FormData();
      emailPayload.append("_subject", "New Diploma Engineers Feedback");
      emailPayload.append("_template", "table");
      emailPayload.append("_captcha", "false");
      emailPayload.append("Student Name", data.name);
      emailPayload.append("Branch", data.branch);
      emailPayload.append("Mobile Number", data.mobile || "Not available");
      emailPayload.append("Email", data.email || "Not available");
      emailPayload.append("Rating", `${rating}/5`);
      emailPayload.append("Feedback", message);
      emailPayload.append("Submitted At", new Date(data.createdAt).toLocaleString("en-IN"));

      fetch("https://formsubmit.co/ajax/astar22072006@gmail.com", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: emailPayload
      }).catch(err => console.warn("Feedback email delivery request failed:", err));

      // Speak exactly one thank-you voice. Any previous queued speech is cancelled first.
      try {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const speech = new SpeechSynthesisUtterance("Thanks for your feedback");
          speech.rate = 0.95;
          speech.pitch = 1;
          speech.volume = 1;
          window.speechSynthesis.speak(speech);
        }
      } catch (_) {}

      const form = document.getElementById("feedbackForm");
      if (form) form.reset();
      const hiddenRating = document.getElementById("feedbackRating");
      if (hiddenRating) hiddenRating.value = "";
      document.querySelectorAll("#feedbackRatingBox .feedback-star-btn").forEach(btn => btn.classList.remove("selected"));
      const charCount = document.getElementById("feedbackCharCount");
      if (charCount) charCount.textContent = "0 / 500";
      setFeedbackStatus("Thanks for your feedback! आपका feedback successfully submit हो गया है.", "success");
      updateFeedbackFormAvailability();
    } catch (error) {
      console.error("Feedback submit error:", error);
      setFeedbackStatus("Feedback could not be submitted: " + (error.message || "Database permission error."), "error");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Submit Feedback`;
      }
    }
  };

  function initFeedbackForm() {
    const textarea = document.getElementById("feedbackMessage");
    const counter = document.getElementById("feedbackCharCount");
    if (textarea && !textarea.dataset.bound) {
      textarea.dataset.bound = "true";
      textarea.addEventListener("input", () => {
        if (counter) counter.textContent = `${textarea.value.length} / 500`;
      });
    }
    updateFeedbackPreview(currentUserData || {});
    updateFeedbackFormAvailability();
  }

  window.addEventListener("resize", () => {
    if (document.getElementById("feedbackPage")?.classList.contains("active-page")) {
      applyFeedbackCarousel(false);
      startFeedbackCarousel();
    }
  });


  function loadLeaderboardData(force = false) {
    if (force) leaderboardListenerStarted = false;
    if (leaderboardListenerStarted) return;
    leaderboardListenerStarted = true;

    const listContainer = document.getElementById("leaderboardList");
    if (!listContainer) return;

    const usersRef = ref(db, "users");
    onValue(usersRef, (snapshot) => {
      listContainer.innerHTML = "";
      if (!snapshot.exists()) {
        listContainer.innerHTML = `<div class="empty"><p>No users found.</p></div>`;
        return;
      }

      const users = [];
      snapshot.forEach(childSnap => {
        if (childSnap.key !== DE_SPECIAL_ACCOUNT_UID) users.push({ id: childSnap.key, ...childSnap.val() });
      });

      // Firebase returns the limited result in ascending order. Sort only these 20 users.
      users.sort((a, b) => {
        const coinDiff = (Number(b.coins) || 0) - (Number(a.coins) || 0);
        if (coinDiff !== 0) return coinDiff;
        return String(a.name || "").localeCompare(String(b.name || ""));
      });
      leaderboardUsersCache = users;

      const top20 = users.slice(0, 20);

      top20.forEach((u, index) => {
        const rank = index + 1;
        let rankClass = "";
        if (rank === 1) rankClass = "rank-1";
        else if (rank === 2) rankClass = "rank-2";
        else if (rank === 3) rankClass = "rank-3";

        const avatarHTML = (u.profilePic && validURL(u.profilePic)) ?
          `<img src="${escapeHTML(u.profilePic)}" alt="${escapeHTML(u.name || 'Engineer')}" loading="lazy">` :
          `<i class="fas fa-user"></i>`;

        const card = document.createElement("div");
        card.className = "leaderboard-card leaderboard-user-clickable";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.innerHTML = `
          <div class="rank-badge ${rankClass}">#${rank}</div>
          <div class="leader-user-info">
            <div class="leader-avatar">${avatarHTML}</div>
            <div class="leader-name-box">
              <h4>${escapeHTML(u.name || "Engineer")}</h4>
              <p>${escapeHTML(u.branch || "Diploma Member")}</p>
            </div>
          </div>
          <div class="leader-coin-count">
            <i class="fas fa-coins"></i> ${Number(u.coins) || 0}
          </div>
        `;
        card.addEventListener("click", () => openUserProfileCard(u.id, rank));
        card.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openUserProfileCard(u.id, rank); }
        });
        listContainer.appendChild(card);
      });
    }, (error) => {
      console.error("Leaderboard Error:", error);
      leaderboardListenerStarted = false;
      listContainer.innerHTML = `<div class="empty"><p>Unable to load leaderboard right now.</p><button type="button" class="btn-main" style="margin-top:12px" onclick="loadLeaderboardData(true)">Retry</button></div>`;
    });
  }

  window.loadLeaderboardData = loadLeaderboardData;

  /* =========================================================
     PUBLIC USER PROFILE ID CARD
     ========================================================= */
  let activeUserCard = null;

  function sortUsersForRank(users) {
    return users.sort((a, b) => {
      const coinDiff = (Number(b.coins) || 0) - (Number(a.coins) || 0);
      if (coinDiff !== 0) return coinDiff;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
  }

  async function getUserForProfileCard(uid, knownRank = null) {
    if (!uid) return null;
    const cached = leaderboardUsersCache.find(u => u.id === uid);
    if (cached && knownRank) return { user: cached, rank: knownRank };
    const [userSnapshot, usersSnapshot] = await Promise.all([
      get(ref(db, `users/${uid}`)),
      get(ref(db, "users"))
    ]);
    if (!userSnapshot.exists()) return null;
    const user = { id: uid, ...userSnapshot.val() };
    const allUsers = [];
    usersSnapshot.forEach(childSnap => allUsers.push({ id: childSnap.key, ...childSnap.val() }));
    sortUsersForRank(allUsers);
    const index = allUsers.findIndex(item => item.id === uid);
    return { user, rank: index >= 0 ? index + 1 : knownRank || null };
  }

  function setUserProfileCard(data, rank) {
    const user = data || {};
    const name = user.name || "Engineer";
    const branch = user.branch || "Diploma Member";
    const coins = Number(user.coins) || 0;
    const uid = user.id || "-";
    const avatar = document.getElementById("userIdCardAvatar");
    if (avatar) avatar.innerHTML = (user.profilePic && validURL(user.profilePic))
      ? `<img src="${escapeHTML(user.profilePic)}" alt="${escapeHTML(name)}">`
      : `<span>${escapeHTML((name.trim().charAt(0) || "E").toUpperCase())}</span>`;
    document.getElementById("userIdCardName").textContent = name;
    document.getElementById("userIdCardBranch").textContent = branch;
    document.getElementById("userIdCardCoins").textContent = coins;
    const streakDays = Number(user.streak?.currentDays) || 0;
    const streakEl = document.getElementById("userIdCardStreak");
    if (streakEl) streakEl.textContent = `${streakDays} Day Streak`;
    document.getElementById("userIdCardUid").textContent = uid;
    document.getElementById("userIdCardRank").innerHTML = `<i class="fas fa-trophy"></i> Rank #${rank || "-"}`;
    activeUserCard = { ...user, id: uid, rank: rank || null };
    const modal = document.getElementById("userIdCardModal");
    if (modal) { modal.classList.add("show"); modal.setAttribute("aria-hidden", "false"); document.body.classList.add("user-id-modal-open"); }
  }

  window.openUserProfileCard = async function(uid, knownRank = null) {
    const modal = document.getElementById("userIdCardModal");
    if (!modal || !uid) return;
    modal.classList.add("show"); modal.setAttribute("aria-hidden", "false"); document.body.classList.add("user-id-modal-open");
    const avatar = document.getElementById("userIdCardAvatar");
    if (avatar) avatar.innerHTML = `<i class="fas fa-spinner fa-spin"></i>`;
    document.getElementById("userIdCardName").textContent = "Loading...";
    document.getElementById("userIdCardBranch").textContent = "Loading profile";
    document.getElementById("userIdCardCoins").textContent = "0";
    document.getElementById("userIdCardStreak").textContent = "0 Day Streak";
    document.getElementById("userIdCardUid").textContent = uid;
    document.getElementById("userIdCardRank").innerHTML = `<i class="fas fa-spinner fa-spin"></i> Loading rank`;
    try {
      const result = await getUserForProfileCard(uid, knownRank);
      if (!result) throw new Error("User profile not found.");
      setUserProfileCard(result.user, result.rank);
    } catch (error) {
      console.error("User card error:", error);
      document.getElementById("userIdCardName").textContent = "Profile unavailable";
      document.getElementById("userIdCardBranch").textContent = "This user could not be loaded.";
      document.getElementById("userIdCardRank").innerHTML = `<i class="fas fa-circle-exclamation"></i> Try again`;
    }
  };

  window.openOwnProfileCard = async function() {
    const user = auth.currentUser;
    if (!user) return alert("Please login first.");
    await openUserProfileCard(user.uid);
  };

  function getUserCardShareUrl(uid) {
    const base = window.location.href.split("#")[0].split("?")[0];
    return `${base}?user=${encodeURIComponent(uid)}#leaderboardPage`;
  }

  /* =========================================================
     PROFILE CARD IMAGE SHARING
     Creates a real PNG image from the visible profile data and
     shares that image through the device share sheet.
     ========================================================= */
  async function createUserProfileCardImage(user) {
    const width = 1080;
    const height = 900;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const radius = 54;

    // Background
    ctx.fillStyle = "#eef2f7";
    ctx.fillRect(0, 0, width, height);

    // Card shadow
    ctx.save();
    ctx.shadowColor = "rgba(15,23,42,.22)";
    ctx.shadowBlur = 35;
    ctx.shadowOffsetY = 16;
    roundRect(ctx, 55, 35, width - 110, height - 70, radius);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    // Header gradient
    ctx.save();
    roundRect(ctx, 55, 35, width - 110, 285, radius);
    ctx.clip();
    const gradient = ctx.createLinearGradient(55, 35, width - 55, 320);
    gradient.addColorStop(0, "#315be8");
    gradient.addColorStop(.48, "#443de4");
    gradient.addColorStop(1, "#13acd0");
    ctx.fillStyle = gradient;
    ctx.fillRect(55, 35, width - 110, 285);

    ctx.fillStyle = "rgba(255,255,255,.10)";
    ctx.beginPath(); ctx.arc(930, 65, 170, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(100, 300, 125, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Brand
    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.font = "800 30px Arial, sans-serif";
    ctx.fillText("DIPLOMA ENGINEERS", 100, 100);
    ctx.font = "600 19px Arial, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.fillText("Student Profile Card", 100, 132);

    // Avatar
    const avatarX = width / 2;
    const avatarY = 315;
    const avatarR = 100;
    ctx.save();
    ctx.shadowColor = "rgba(15,23,42,.20)";
    ctx.shadowBlur = 25;
    ctx.beginPath(); ctx.arc(avatarX, avatarY, avatarR + 10, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.restore();

    let avatarDrawn = false;
    const avatarSrc = user.photoURL || user.photo || user.profilePic || user.profilePhoto || "";
    if (avatarSrc) {
      try {
        const img = await loadImageForCanvas(avatarSrc);
        ctx.save();
        ctx.beginPath(); ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(img, avatarX - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
        ctx.restore();
        avatarDrawn = true;
      } catch (_) {}
    }
    if (!avatarDrawn) {
      ctx.beginPath(); ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
      ctx.fillStyle = "#eef5ff"; ctx.fill();
      ctx.fillStyle = "#2864e8";
      ctx.font = "800 78px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText((user.name || "E").trim().charAt(0).toUpperCase(), avatarX, avatarY + 4);
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    }

    // Main details
    const name = user.name || "Engineer";
    const branch = user.branch || "Diploma Member";
    const rank = user.rank || "-";
    const coins = Number(user.coins) || 0;
    const uid = user.id || user.uid || "-";

    ctx.textAlign = "center";
    ctx.fillStyle = "#111827";
    ctx.font = "800 42px Arial, sans-serif";
    ctx.fillText(name, width / 2, 475);
    ctx.fillStyle = "#2563eb";
    ctx.font = "700 23px Arial, sans-serif";
    ctx.fillText(branch, width / 2, 515);

    // Rank pill
    roundRect(ctx, 410, 545, 260, 58, 29);
    ctx.fillStyle = "#fff9e7"; ctx.fill();
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#a96800";
    ctx.font = "800 21px Arial, sans-serif";
    ctx.fillText(`🏆 Rank #${rank}`, width / 2, 582);

    // Meta boxes
    drawMetaBox(ctx, 110, 635, 390, 105, "COINS", String(coins));
    drawMetaBox(ctx, 520, 635, 450, 105, "USER ID", uid);

    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 16px Arial, sans-serif";
    ctx.fillText("Diploma Engineers • The Students' Trusted Learning Platform", width / 2, 805);

    return await canvasToBlob(canvas);
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawMetaBox(ctx, x, y, w, h, label, value) {
    roundRect(ctx, x, y, w, h, 20);
    ctx.fillStyle = "#f8fafc"; ctx.fill();
    ctx.strokeStyle = "#e4ebf4"; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "800 16px Arial, sans-serif";
    ctx.fillText(label, x + 22, y + 32);
    ctx.fillStyle = "#111827";
    ctx.font = label === "USER ID" ? "700 18px Arial, sans-serif" : "800 26px Arial, sans-serif";
    let safeValue = String(value);
    if (label === "USER ID" && safeValue.length > 29) safeValue = safeValue.slice(0, 29) + "…";
    ctx.fillText(safeValue, x + 22, y + 72);
  }

  function loadImageForCanvas(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Unable to create image")), "image/png", 1);
    });
  }

  window.shareUserProfileCard = async function() {
    if (!activeUserCard?.id) return;
    const user = activeUserCard;
    const url = getUserCardShareUrl(user.id);
    const name = user.name || "Engineer";
    const text = `${name}\'s Diploma Engineers Profile Card\nRank #${user.rank || "-"} • ${Number(user.coins) || 0} Coins\n\nView Profile Card: ${url}`;
    const fileName = `Diploma-Engineers-${name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "Profile"}.png`;

    try {
      const blob = await createUserProfileCardImage(user);
      const file = new File([blob], fileName, { type: "image/png" });

      // Mobile browsers: open the native share sheet with the actual PNG.
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({
          title: "Diploma Engineers Profile Card",
          text,
          files: [file]
        });
        return;
      }

      // Desktop / browsers without file sharing: download the generated image.
      const imageUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = imageUrl; a.download = fileName;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(imageUrl), 1000);
      alert("Profile card image ready. PNG image download ho gayi hai.");
    } catch (error) {
      if (error?.name === "AbortError") return;
      console.error("Profile card image share error:", error);
      try {
        await navigator.clipboard.writeText(url);
        alert("Image share unavailable. Profile card link copied instead.");
      } catch {
        alert("Profile card share nahi ho paya. Please try again.");
      }
    }
  };

  window.copyUserProfileCardLink = async function() {
    if (!activeUserCard?.id) return;
    const url = getUserCardShareUrl(activeUserCard.id);
    try { await navigator.clipboard.writeText(url); alert("Profile card link copied!"); }
    catch { prompt("Copy Profile Card Link:", url); }
  };

  window.closeUserProfileCard = function(event) {
    if (event && event.target !== event.currentTarget) return;
    const modal = document.getElementById("userIdCardModal");
    if (!modal) return;
    modal.classList.remove("show"); modal.setAttribute("aria-hidden", "true"); document.body.classList.remove("user-id-modal-open");
  };

  function openSharedUserCardFromUrl() {
    const uid = new URLSearchParams(window.location.search).get("user");
    if (uid && auth.currentUser) setTimeout(() => openUserProfileCard(uid), 80);
  }

  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeUserProfileCard(); });

  window.toggleProfileEditMode = async function() {
    const displayView = document.getElementById("profileDisplayView");
    const editView = document.getElementById("profileEditView");
    const toggleBtn = document.getElementById("profileToggleBtn");
    const uploadBtn = document.getElementById("uploadIconBtn");

    isEditingProfile = !isEditingProfile;

    if (isEditingProfile) {
      document.getElementById("editName").value = currentUserData.name || "";
      document.getElementById("editMobile").value = currentUserData.mobile || "";
      document.getElementById("editBranch").value = currentUserData.branch || "Civil Engineering";
      document.getElementById("editCollege").value = currentUserData.college || "";
      document.getElementById("editEnrollment").value = currentUserData.enrollment || "";
      document.getElementById("editSemester").value = currentUserData.semester || "";
      document.getElementById("editAddress").value = currentUserData.address || "";

      displayView.style.display = "none";
      editView.style.display = "block";
      uploadBtn.style.display = "flex";
      toggleBtn.innerText = "Save Changes";
      toggleBtn.style.background = "#16a34a";
    } else {
      const updatedData = {
        name: document.getElementById("editName").value.trim(),
        mobile: document.getElementById("editMobile").value.trim(),
        branch: document.getElementById("editBranch").value,
        college: document.getElementById("editCollege").value.trim(),
        enrollment: document.getElementById("editEnrollment").value.trim(),
        semester: document.getElementById("editSemester").value.trim(),
        address: document.getElementById("editAddress").value.trim()
      };

      const user = auth.currentUser;
      if (user) {
        try {
          await update(ref(db, "users/" + user.uid), updatedData);
          currentUserData = { ...currentUserData, ...updatedData };
          updateProfileUI(currentUserData);
          alert("Profile updated successfully!");
        } catch (e) {
          alert("Error updating profile: " + e.message);
        }
      }

      displayView.style.display = "block";
      editView.style.display = "none";
      uploadBtn.style.display = "none";
      toggleBtn.innerText = "Edit Profile";
      toggleBtn.style.background = "";
    }
  };

  window.uploadProfileImage = async function(event) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "news_upload");

    const avatarBox = document.getElementById("profileAvatarBox");
    avatarBox.innerHTML = `<i class="fas fa-spinner fa-spin"></i>`;

    try {
      const response = await fetch("https://api.cloudinary.com/v1_1/ub0qgzwa/auto/upload", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      
      if (data.secure_url) {
        const imageUrl = data.secure_url;
        const user = auth.currentUser;
        if (user) {
          await update(ref(db, "users/" + user.uid), { profilePic: imageUrl });
          currentUserData.profilePic = imageUrl;
          updateProfileUI(currentUserData);
          alert("Profile picture uploaded successfully!");
        }
      } else {
        throw new Error("Cloudinary upload failed");
      }
    } catch (err) {
      alert("Image Upload Error: " + err.message);
      updateProfileUI(currentUserData);
    }
  };

  function escapeHTML(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function validURL(value) {
    try {
      const url = new URL(value);
      return (url.protocol === "http:" || url.protocol === "https:");
    } catch {
      return false;
    }
  }

  function loadNewsData() {
    const newsList = document.getElementById("newsList");
    if (!newsList) return;
    const newsRef = ref(newsDb, "news");

    onValue(newsRef, snapshot => {
      newsList.innerHTML = "";

      if (!snapshot.exists()) {
        newsList.innerHTML = `
          <div class="empty">
            <i class="fa-regular fa-newspaper" style="font-size:32px;"></i>
            <p>No news or updates available.</p>
          </div>
        `;
        return;
      }

      const newsArray = [];
      snapshot.forEach(child => {
        newsArray.push({
          id: child.key,
          data: child.val() || {}
        });
      });

      newsArray.sort((a,b)=>{
        const ta=Number(a.data.timestamp||a.data.createdAt||a.data.uploadedAt||0);
        const tb=Number(b.data.timestamp||b.data.createdAt||b.data.uploadedAt||0);
        return (tb||0)-(ta||0);
      });
      window.__DE_NEWS_IDS = newsArray.map(item=>String(item.id));
      updateNewsBadge(window.__DE_NEWS_IDS, true);
      window.__DE_NEWS_CACHE = window.__DE_NEWS_CACHE || {};
      newsArray.forEach(item => { window.__DE_NEWS_CACHE[String(item.id)] = item.data; createNewsCard(item.id, item.data, newsList); });
    }, error => {
      console.error(error);
      newsList.innerHTML = `
        <div class="error-box">
          <p>Failed to load notifications. Please try again.</p>
        </div>
      `;
    });
  }

  function newsReaderUrl(id) {
    const u = new URL(window.location.href);
    u.searchParams.set('newsId', String(id));
    return u.href;
  }

  function deNewsValidUrl(value) {
    try { const u = new URL(String(value || '')); return /^https?:$/.test(u.protocol) ? u.href : ''; }
    catch (_) { return ''; }
  }
  function deNewsLinks(n) {
    let arr = n.links || n.externalLinks || n.external || [];
    if (!Array.isArray(arr)) arr = arr && typeof arr === 'object' ? Object.values(arr) : (typeof arr === 'string' ? [arr] : []);
    const single = n.link || n.externalLink || n.url || n.pdf || n.fileUrl || n.file;
    if (single) arr.push(single);
    return [...new Set(arr.map(deNewsValidUrl).filter(Boolean))];
  }
  window.openNewsReader = async function(id, suppliedData) {
    const overlay = document.getElementById('deNewsReaderOverlay');
    const content = document.getElementById('deNewsReaderContent');
    if (!overlay || !content) { console.error('News Reader overlay is missing from the page DOM.'); alert('News reader could not open. Please refresh the app and try again.'); return; }
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
    // Mirror the app's existing top header inside the news reader for a consistent view.
    const readerWrap = overlay.querySelector('.de-nr-wrap');
    let readerHeader = overlay.querySelector('.de-nr-app-header');
    const liveNavbar = document.querySelector('body > .navbar, .navbar');
    if (!readerHeader && readerWrap && liveNavbar) {
      readerHeader = document.createElement('div');
      readerHeader.className = 'de-nr-app-header';
      const headerClone = liveNavbar.cloneNode(true);
      headerClone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      headerClone.querySelectorAll('[aria-controls]').forEach(el => el.removeAttribute('aria-controls'));
      readerHeader.appendChild(headerClone);
      overlay.insertBefore(readerHeader, readerWrap);
    }
    const oldTitle = document.title;
    window.__deNewsReaderPreviousTitle = oldTitle;
    content.innerHTML = '<div class="de-nr-state"><i class="fa-solid fa-spinner fa-spin"></i><p>Loading news...</p></div>';
    try {
      let n = suppliedData;
      if (!n) {
        const snap = await get(ref(newsDb, 'news/' + id));
        if (!snap.exists()) throw new Error('News not found');
        n = snap.val() || {};
      }
      const title = n.title || 'Untitled News';
      const desc = n.text || n.desc || n.description || n.details || '';
      const cat = n.cat || n.category || 'NOTIFICATION';
      const image = deNewsValidUrl(n.thumb || n.image || n.thumbnail || n.thumbnailUrl || '');
      const date = n.date || n.createdDate || formatNewsDate(n.timestamp || n.createdAt || n.uploadedAt) || 'Recent';
      const by = n.by || n.authorName || n.author || n.uploaderName || n.uploadedBy || n.createdBy || 'Diploma Engineers';
      const links = deNewsLinks(n);
      const url = newsReaderUrl(id);
      window.__deNewsShare = {title, desc, url, id, image};
      document.title = title + ' | Diploma Engineers';
      content.innerHTML = `${image ? `<img class="de-nr-hero" src="${escapeHTML(image)}" alt="${escapeHTML(title)}" onload="const m=this.nextElementSibling;if(m){m.textContent='Original image size: '+this.naturalWidth+' × '+this.naturalHeight+' px';m.style.display='inline-flex';}" onerror="this.style.display='none'"> <div class="de-nr-image-size" style="display:none"></div>` : ''}
        <div class="de-nr-content"><span class="de-nr-category">${escapeHTML(cat)}</span><h1 class="de-nr-title">${escapeHTML(title)}</h1>
        <div class="de-nr-meta"><span><i class="fa-regular fa-calendar"></i> ${escapeHTML(date)}</span><span><i class="fa-solid fa-user-pen"></i> By ${escapeHTML(by)}</span></div>
        <div class="de-nr-desc">${escapeHTML(desc).replace(/\n/g,'<br>')}</div>
        ${links.length ? `<div class="de-nr-links"><h3><i class="fa-solid fa-link"></i> External Links</h3>${links.map(u=>`<a href="${escapeHTML(u)}" target="_blank" rel="noopener noreferrer">${escapeHTML(u)}</a>`).join('')}</div>` : ''}
        <div class="de-nr-share"><h3><i class="fa-solid fa-share-nodes"></i> Share this news</h3><div class="de-nr-grid">
        <button class="primary" onclick="shareNewsReaderNative()"><i class="fa-solid fa-share-nodes"></i> Share</button>
        <button onclick="shareNewsReaderWA()"><i class="fa-brands fa-whatsapp"></i> WhatsApp</button>
        <button onclick="shareNewsReaderTG()"><i class="fa-brands fa-telegram"></i> Telegram</button>
        <button onclick="shareNewsReaderFB()"><i class="fa-brands fa-facebook"></i> Facebook</button>
        <button onclick="shareNewsReaderIG()"><i class="fa-brands fa-instagram"></i> Instagram</button>
        <button onclick="copyNewsReaderLink()"><i class="fa-regular fa-copy"></i> Copy Link</button></div></div></div>`;
      // Add a history entry only when entering a different News item. When
      // popstate restores an existing News URL, do not push another entry.
      const currentNewsId = new URL(location.href).searchParams.get('newsId');
      if (String(currentNewsId || '') !== String(id)) {
        const u = new URL(location.href);
        u.searchParams.set('newsId', String(id));
        history.pushState({...(history.state || {}), deNewsReader:true, id:String(id)}, '', u.href);
      }
    } catch (err) {
      console.error('News reader error:', err);
      content.innerHTML = '<div class="de-nr-state"><h2>Unable to load news</h2><p>Please check your internet connection and try again.</p></div>';
    }
  };
  window.closeNewsReader = function() {
    const overlay = document.getElementById('deNewsReaderOverlay');
    if (overlay) overlay.style.display = 'none';
    document.body.style.overflow = '';
    document.title = window.__deNewsReaderPreviousTitle || 'Diploma Engineers Portal';
    const u = new URL(location.href); u.searchParams.delete('newsId');
    history.replaceState({}, '', u.href);
  };
  window.addEventListener('popstate', function(){
    const overlay = document.getElementById('deNewsReaderOverlay');
    const params = new URLSearchParams(location.search);
    const newsId = params.get('newsId');
    if (newsId) { window.openNewsReader(newsId); }
    else if (overlay && overlay.style.display === 'block') {
      overlay.style.display = 'none'; document.body.style.overflow = '';
      document.title = window.__deNewsReaderPreviousTitle || 'Diploma Engineers Portal';
    }
  });
  document.addEventListener('DOMContentLoaded', function(){
    const directNewsId = new URLSearchParams(location.search).get('newsId');
    if (directNewsId) window.openNewsReader(directNewsId);
  });
  window.shareNewsReaderNative = async function() {
    const n=window.__deNewsShare||{};
    await window.deShareArticle({title:n.title||'News',url:n.url||location.href,image:n.image});
  };
  window.shareNewsReaderWA = function(){const n=window.__deNewsShare||{};window.open('https://wa.me/?text='+encodeURIComponent((n.title||'News')+'\n'+n.url),'_blank','noopener');};
  window.shareNewsReaderTG = function(){const n=window.__deNewsShare||{};window.open('https://t.me/share/url?url='+encodeURIComponent(n.url||location.href)+'&text='+encodeURIComponent(n.title||'News'),'_blank','noopener');};
  window.shareNewsReaderFB = function(){const n=window.__deNewsShare||{};window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(n.url||location.href),'_blank','noopener');};
  window.shareNewsReaderIG = async function(){window.copyNewsReaderLink();alert('News link copied. Open Instagram and share it.');};
  window.copyNewsReaderLink = async function(){const n=window.__deNewsShare||{};try{await navigator.clipboard.writeText(n.url||location.href);alert('News link copied!');}catch(_){prompt('Copy News Link:',n.url||location.href);}};

  // Reliable delegated click handler: also supports news cards rendered dynamically by other app code.
  // Keep Share buttons independent; every other click inside a news card opens the reader.
  document.addEventListener('click', function(event) {
    const shareButton = event.target && event.target.closest ? event.target.closest('[data-share]') : null;
    if (shareButton) return;
    const readButton = event.target && event.target.closest ? event.target.closest('[data-read]') : null;
    const card = event.target && event.target.closest ? event.target.closest('.news-card') : null;
    if (!readButton && !card) return;
    const targetCard = readButton ? readButton.closest('.news-card') : card;
    if (!targetCard) return;
    const id = String(targetCard.id || '').replace(/^card-/, '');
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof window.openNewsReader === 'function') {
      // Prefer data already rendered into the card when available; otherwise fetch by ID.
      const cached = window.__DE_NEWS_CACHE && window.__DE_NEWS_CACHE[id];
      window.openNewsReader(id, cached || undefined);
    }
  }, true);

  function createNewsCard(id, n, container) {
    const title = n.title || "Untitled News";
    const description = n.text || n.desc || n.description || n.details || "";
    const category = n.cat || n.category || "NOTIFICATION";
    const date = n.date || n.createdDate || formatNewsDate(n.timestamp || n.createdAt || n.uploadedAt) || "Recent";
    const image = n.thumb || n.image || n.thumbnail || n.thumbnailUrl || "";
    const externalLink = n.link || n.externalLink || n.url || n.pdf || n.fileUrl || n.file || "";
    const by = n.by || n.authorName || n.author || n.uploaderName || n.uploadedBy || n.createdBy || "Diploma Engineers";
    const readerUrl = newsReaderUrl(id);

    const card = document.createElement("article");
    card.className = "news-card";
    card.id = `card-${id}`;
    card.style.cursor = "pointer";
    card.setAttribute("role", "article");

    card.innerHTML = `
      <span class="category">${escapeHTML(category)}</span>
      <h2 class="news-title"><i class="fa-solid fa-square-check"></i> ${escapeHTML(title)}</h2>
      <p class="news-description">${escapeHTML(description)}</p>
      <div class="news-meta-row">
        <span><i class="fa-regular fa-calendar"></i> ${escapeHTML(date)}</span>
        <span><i class="fa-solid fa-user-pen"></i> ${escapeHTML(by)}</span>
      </div>
      <div class="card-footer">
        <div class="action-links">
          <button class="action-btn" type="button" data-read="true"><i class="fa-solid fa-book-open"></i> Read News</button>
          <button class="action-btn" type="button" data-share="true"><i class="fa-solid fa-share-nodes"></i> Share</button>
        </div>
      </div>
    `;

    const readBtn = card.querySelector('[data-read]');
    const shareBtn = card.querySelector('[data-share]');
    if (readBtn) readBtn.addEventListener('click', e => { e.stopPropagation(); window.openNewsReader(id, n); });
    if (shareBtn) shareBtn.addEventListener('click', e => { e.stopPropagation(); openNewsShare(id, n); });
    card.addEventListener('click', () => { window.openNewsReader(id, n); });
    container.appendChild(card);
  }

  function formatNewsDate(value) {
    if (!value) return "";
    const d = new Date(typeof value === "number" ? value : String(value));
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  }

  window.openNewsNotifications = function() {
    markNewsAsSeen();
    navigateTo('updatePage');
  };

  function newsSeenStorageKey(){ return 'diploma_engineers_seen_news_v2'; }
  function readSeenNewsIds(){
    try { return new Set(JSON.parse(localStorage.getItem(newsSeenStorageKey()) || '[]')); } catch (_) { return new Set(); }
  }
  function saveSeenNewsIds(ids){
    try { localStorage.setItem(newsSeenStorageKey(), JSON.stringify(Array.from(ids).slice(-500))); } catch (_) {}
  }
  function updateNewsBadge(newsIds, initializeOnly=false){
    const badge=document.getElementById('newsBadge');
    if(!badge) return;
    let seen=readSeenNewsIds();
    if(initializeOnly && !localStorage.getItem(newsSeenStorageKey())){
      seen=new Set(newsIds);
      saveSeenNewsIds(seen);
    }
    const unseen=newsIds.filter(id=>!seen.has(id)).length;
    badge.textContent=unseen>=100?'99+':(unseen>0?`${unseen}+`:'');
    badge.classList.toggle('show',unseen>0);
  }
  function markNewsAsSeen(){
    const ids=window.__DE_NEWS_IDS || [];
    const seen=readSeenNewsIds();
    ids.forEach(id=>seen.add(id));
    saveSeenNewsIds(seen);
    updateNewsBadge(ids);
  }

  window.openNewsShare = async function(id, n={}) {
    const title = n.title || 'Diploma Engineers News';
    const url = newsReaderUrl(id);
    const text = `${title}\nRead full news on Diploma Engineers`;
    if (navigator.share) {
      try { await navigator.share({title, text, url}); return; } catch (_) {}
    }
    const panel = document.createElement('div');
    panel.className='news-share-overlay';
    panel.innerHTML=`<div class="news-share-sheet" role="dialog" aria-modal="true">
      <button class="news-share-close" type="button" aria-label="Close">×</button>
      <h3><i class="fa-solid fa-share-nodes"></i> Share News</h3>
      <div class="news-share-grid">
        <button data-share="whatsapp"><i class="fa-brands fa-whatsapp"></i><span>WhatsApp</span></button>
        <button data-share="telegram"><i class="fa-brands fa-telegram"></i><span>Telegram</span></button>
        <button data-share="facebook"><i class="fa-brands fa-facebook"></i><span>Facebook</span></button>
        <button data-share="instagram"><i class="fa-brands fa-instagram"></i><span>Instagram</span></button>
        <button data-share="x"><i class="fa-brands fa-x-twitter"></i><span>X</span></button>
        <button data-share="copy"><i class="fa-regular fa-copy"></i><span>Copy Link</span></button>
      </div></div>`;
    document.body.appendChild(panel);
    const close=()=>panel.remove();
    panel.querySelector('.news-share-close').onclick=close;
    panel.addEventListener('click',e=>{if(e.target===panel)close();});
    panel.querySelectorAll('[data-share]').forEach(btn=>btn.addEventListener('click',async()=>{
      const type=btn.dataset.share;
      const encodedUrl=encodeURIComponent(url), encodedText=encodeURIComponent(text);
      if(type==='whatsapp') window.open(`https://wa.me/?text=${encodedText}%0A${encodedUrl}`,'_blank','noopener,noreferrer');
      else if(type==='telegram') window.open(`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,'_blank','noopener,noreferrer');
      else if(type==='facebook') window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,'_blank','noopener,noreferrer');
      else if(type==='x') window.open(`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,'_blank','noopener,noreferrer');
      else if(type==='instagram') { try{await navigator.clipboard.writeText(`${text}\n${url}`); alert('News link copied. Open Instagram and share it.');}catch(_){prompt('Copy News Link:',url);} }
      else { try{await navigator.clipboard.writeText(url); alert('News link copied!');}catch(_){prompt('Copy News Link:',url);} }
      if(type!=='instagram' && type!=='copy') close();
    }));
  };

  window.toggleDetails = function(id) {
    const panel = document.getElementById(`panel-${id}`);
    if (panel) {
      panel.classList.toggle("active");
    }
  };

  window.shareWhatsApp = function(title, id) { openNewsShare(id, {title}); };
  window.shareTelegram = function(title, id) { openNewsShare(id, {title}); };
  window.copyLink = async function(title, id) { const url=newsReaderUrl(id); try{await navigator.clipboard.writeText(url);alert('Link Copied!');}catch(_){prompt('Copy Link:',url);} };

  // Branch quick sections open as an in-app overlay by temporarily moving the real page node.
  // This preserves the page's original Firebase data, event handlers, Explore/Buy/PDF/Test flows.
  window.openBranchQuickPage = function(pageId, branchId) {
    const branchNames = {civil:'Civil Engineering',computer:'Computer Science',electrical:'Electrical Engineering',electronics:'Electronics Engineering',mechanical:'Mechanical Engineering',it:'Information Technology',agricultural:'Agriculture Engineering'};
    const branch = branchNames[branchId] || branchId;
    window.__deBranchQuickFilter = branch;
    const target = document.getElementById(pageId);
    if(!target) return;
    if(window.__deBranchInlineRestore) window.closeBranchInlinePage?.();
    const overlay=document.createElement('div'); overlay.id='__de_branch_inline_overlay';
    overlay.innerHTML=`<div class='de-inline-head'><button class='de-inline-back' type='button' aria-label='Back'><i class='fas fa-arrow-left'></i></button><span class='de-inline-title'>${pageId==='coursePage'?'Courses':pageId==='importantQuestionsPage'?'Important Questions':'Test Series'}</span><span class='de-inline-branch'>${branch}</span></div><div class='de-inline-content'></div>`;
    document.body.appendChild(overlay);
    const content=overlay.querySelector('.de-inline-content');
    const originalParent=target.parentNode, originalNext=target.nextSibling, originalStyle=target.getAttribute('style'), originalClass=target.className;
    content.appendChild(target); target.style.display='block'; target.classList.add('de-branch-inline-active');
    window.__deBranchInlineRestore={target,originalParent,originalNext,originalStyle,originalClass,overlay};
    overlay.querySelector('.de-inline-back').onclick=()=>window.closeBranchInlinePage();
    if(pageId==='coursePage'){
      const search=document.getElementById('courseSearchInput'); if(search){search.value=branch;search.dispatchEvent(new Event('input',{bubbles:true}));}
    } else if(pageId==='importantQuestionsPage'){
      const search=document.getElementById('iqAppSearch'); if(search){search.value=branch;search.dispatchEvent(new Event('input',{bubbles:true}));}
    } else if(pageId==='testSeriesPage'){
      const search=document.getElementById('deTsSearch'); if(search){search.value=branch;search.dispatchEvent(new Event('input',{bubbles:true}));}
    }
    overlay.querySelectorAll('button').forEach(b=>{if(b.classList.contains('de-inline-back'))return;});
  };
  window.closeBranchInlinePage=function(){
    const state=window.__deBranchInlineRestore;if(!state)return;
    const {target,originalParent,originalNext,originalStyle,originalClass,overlay}=state;
    if(originalParent){if(originalNext&&originalNext.parentNode===originalParent)originalParent.insertBefore(target,originalNext);else originalParent.appendChild(target);}
    if(originalStyle===null)target.removeAttribute('style');else target.setAttribute('style',originalStyle);
    target.className=originalClass;
    overlay?.remove();window.__deBranchInlineRestore=null;
  };


  window.loadPortalFromFile = async function loadPortalFromFile(portalId, forceReload = false) {
    const container = document.getElementById(portalId);
    const fileName = EXTERNAL_FILE_MAP[portalId];
    if (!container || !fileName) return;

    // If already loaded, just show it.
    if (container.dataset.loaded === "true" && container.querySelector('.external-frame')) return;

    const safeId = 'external-' + portalId.replace(/[^a-zA-Z0-9_-]/g, '-');
    const existingFrame = container.querySelector('.external-frame');
    if (existingFrame) existingFrame.remove();

    container.classList.add('external-page');
    container.innerHTML = `
      <div class="external-frame-wrap">
        <div class="external-loading" id="${safeId}-loading">
          <div class="box">
            <i class="fas fa-spinner fa-spin"></i>
            <div style="font-weight:800;font-size:14px;">The student Trusted Learning Platform.</div>
            <div style="font-size:11px;margin-top:5px;">Please wait</div>
          </div>
        </div>
        <div class="external-error" id="${safeId}-error">
          <div class="box">
            <i class="fas fa-triangle-exclamation" style="font-size:30px;color:#ef4444;margin-bottom:10px;"></i>
            <h3>Page could not be loaded</h3>
            <p>The content could not be loaded right now. Please check your internet connection and try again.</p>
            <button class="external-retry" type="button" onclick="loadPortalFromFile('${escapeHTML(portalId)}', true)">Retry</button>
          </div>
        </div>
        <iframe class="external-frame" id="${safeId}-frame" title="The student Trusted Learning Platform." src="about:blank" loading="eager" allow="fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>
      </div>`;

    const frame = document.getElementById(safeId + '-frame');
    const loading = document.getElementById(safeId + '-loading');
    const errorBox = document.getElementById(safeId + '-error');
    if (!frame) return;

    const showError = () => {
      if (loading) loading.style.display = 'none';
      if (frame) { frame.style.display = 'none'; frame.src = 'about:blank'; }
      if (errorBox) errorBox.style.display = 'flex';
      container.dataset.loaded = 'false';
    };

    const timerKey = portalId;
    if (externalLoadTimers.has(timerKey)) clearTimeout(externalLoadTimers.get(timerKey));
    externalLoadTimers.set(timerKey, setTimeout(showError, 15000));

    frame.addEventListener('load', () => {
      if (externalLoadTimers.has(timerKey)) {
        clearTimeout(externalLoadTimers.get(timerKey));
        externalLoadTimers.delete(timerKey);
      }

      // Same-origin files allow us to detect a genuine server error and
      // also remove the child's body margin when appropriate.
      try {
        const doc = frame.contentDocument;
        const body = doc && doc.body;
        const text = (body?.innerText || '').trim().toLowerCase();
        const title = (doc?.title || '').toLowerCase();
        const looksLike404 = /404|not found|cannot get \/|failed to load resource/.test(text + ' ' + title);
        if (looksLike404 && text.length < 1200) { showError(); return; }

        if (body) body.style.margin = body.style.margin || '0';
        if (doc?.documentElement) doc.documentElement.style.background = '#fff';

        // Branch pages get quick access to branch-specific Courses, Important Questions and Test Series.
        if (['civil','computer','electrical','electronics','mechanical','it','agricultural'].includes(portalId) && doc && body && !doc.getElementById('__de_branch_quicklinks')) {
          const branchNames = {civil:'Civil Engineering',computer:'Computer Science',electrical:'Electrical Engineering',electronics:'Electronics Engineering',mechanical:'Mechanical Engineering',it:'Information Technology',agricultural:'Agriculture Engineering'};
          const quick = doc.createElement('div'); quick.id='__de_branch_quicklinks';
          quick.innerHTML = `<button onclick="parent.openBranchQuickPage('coursePage','${portalId}');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.ownerDocument.querySelectorAll('button.active').forEach(b=>{if(!this.parentNode.contains(b))b.classList.remove('active')});this.classList.add('active')"><i class='fas fa-graduation-cap'></i> Courses</button><button onclick="parent.openBranchQuickPage('importantQuestionsPage','${portalId}');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.ownerDocument.querySelectorAll('button.active').forEach(b=>{if(!this.parentNode.contains(b))b.classList.remove('active')});this.classList.add('active')"><i class='fas fa-circle-question'></i> Important Questions</button><button onclick="parent.openBranchQuickPage('testSeriesPage','${portalId}');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.ownerDocument.querySelectorAll('button.active').forEach(b=>{if(!this.parentNode.contains(b))b.classList.remove('active')});this.classList.add('active')"><i class='fas fa-clipboard-check'></i> Test Series</button>`;
          body.insertBefore(quick, body.firstChild);
        }

        // Apply the same app-like no-selection protection inside local child pages.
        if (doc && !doc.getElementById('__de_app_lock_style')) {
          const lockStyle = doc.createElement('style');
          lockStyle.id = '__de_app_lock_style';
          lockStyle.textContent = `html,body,*{user-select:none!important;-webkit-user-select:none!important;-webkit-touch-callout:none!important}img,svg,video{user-drag:none!important;-webkit-user-drag:none!important}`;
          (doc.head || doc.documentElement).appendChild(lockStyle);
          ['contextmenu','selectstart','dragstart','copy','cut'].forEach(type => doc.addEventListener(type, e => e.preventDefault(), true));
          doc.addEventListener('keydown', e => {
            const k=String(e.key||'').toLowerCase();
            if((e.ctrlKey||e.metaKey)&&['a','c','u','s','p'].includes(k)){e.preventDefault();e.stopPropagation();}
            if(e.key==='F12'||(e.ctrlKey&&e.shiftKey&&['i','j','c'].includes(k))){e.preventDefault();e.stopPropagation();}
          }, true);
        }
      } catch (e) {
        // Cross-origin is still valid; iframe itself will display the page.
      }

      if (loading) loading.style.display = 'none';
      if (errorBox) errorBox.style.display = 'none';
      if (frame) frame.style.display = 'block';
      container.dataset.loaded = 'true';
    }, {once:true});

    frame.addEventListener('error', showError, {once:true});
    frame.src = fileName;
  }

  function renderDefaultSemLayout(container, semId) {
    const title = semId === 'sem1' ? '1st Semester (Common)' : '2nd Semester (Common)';
    container.innerHTML = `
      <div class="section-title">${title}</div>
      <div class="notice">
        <h5>Semester Study Material</h5>
        <p>Dynamic syllabus & notes for ${title} will be populated here.</p>
      </div>`;
    container.dataset.loaded = "true";
  }

  function renderDefaultAdmitLayout(container) {
    container.innerHTML = `
      <div class="section-title">Admit Card Portal</div>
      <div class="notice">
        <h5>Admit Card Portal</h5>
        <p>BTEUP & Board Admit Cards links and updates.</p>
      </div>`;
    container.dataset.loaded = "true";
  }

  function renderDefaultResultLayout(container) {
    container.innerHTML = `
      <div class="section-title">Result Portal</div>
      <div class="notice">
        <h5>Semester Results</h5>
        <p>Check BTEUP Diploma Semester examination results here.</p>
      </div>`;
    container.dataset.loaded = "true";
  }

  // App-like routing: internal page IDs and child filenames are not exposed in the address bar.
  window.addEventListener('load', () => {
    const initialPage = defaultPage;
    history.replaceState({pageId: initialPage}, '', window.location.pathname + window.location.search);
    if (EXTERNAL_FILE_MAP[initialPage]) loadPortalFromFile(initialPage);
    if (initialPage === 'leaderboardPage') loadLeaderboardData();
    if (initialPage === 'feedbackPage') { loadFeedbackData(); initFeedbackForm(); }
    renderPageUI(initialPage);
  });


  /* =========================================================
     IN-APP LEGAL DOCUMENT SYSTEM
     ========================================================= */
  const LEGAL_DOCUMENTS = {
    privacy: {
      title: 'Privacy Policy',
      icon: 'fa-shield-halved',
      badge: 'Privacy & Data',
      sections: [
        ['Introduction', 'Diploma Engineers is an educational platform providing study materials, courses, notes, e-books, video lectures, mock tests, job guidance and related student services. This policy explains how information may be collected and used while using the platform.'],
        ['Information We Collect', 'Depending on the feature you use, information may include your name, email address, mobile number, branch, college, enrollment details, semester, address, profile picture, account information, feedback and platform activity.'],
        ['How We Use Information', 'Information may be used to create and manage accounts, provide educational services, personalize the app, display profile information, maintain leaderboard and feedback features, improve platform performance, communicate important updates and protect the service.'],
        ['Third-Party Services', 'Diploma Engineers may use third-party services such as Firebase, Cloudinary, YouTube, payment providers and other external platforms. Those services may process information according to their own terms and privacy policies.'],
        ['Data Security', 'Reasonable technical and organizational measures may be used to protect information. However, no internet-based service can guarantee absolute security.'],
        ['Cookies & Similar Technologies', 'The platform may use local storage, cookies or similar browser technologies for authentication, preferences, session management and app functionality.'],
        ['Your Responsibility', 'Please keep your account credentials secure and avoid submitting information that you do not want stored or processed by the platform.'],
        ['Changes to this Policy', 'This policy may be updated from time to time. Changes can be published inside the app or on the official website with an updated date.'],
        ['Contact', 'For privacy-related questions or requests, please contact Diploma Engineers through its official website or communication channels.']
      ]
    },
    disclaimer: {
      title: 'Disclaimer',
      icon: 'fa-circle-info',
      badge: 'Important Notice',
      sections: [
        ['Educational Purpose', 'Diploma Engineers provides educational, informational and career-guidance content. It is not a substitute for official notifications, professional advice or institutional instructions.'],
        ['Accuracy of Information', 'Reasonable efforts are made to keep information useful and updated, but every article, syllabus item, job update, exam date, result, fee, eligibility detail or link may not always be complete, current or error-free.'],
        ['Official Verification', 'Users should verify important information from the relevant official board, university, government department, recruiter or other authoritative source before taking action.'],
        ['External Links', 'The platform may link to YouTube, job portals, documents, social networks and other third-party websites. Diploma Engineers does not control or guarantee their availability, accuracy, security or privacy practices.'],
        ['Jobs & Career Information', 'Job listings, internships, apprenticeships, salary information and career guidance are for informational purposes. Verify vacancies, eligibility, deadlines, fees and application requirements with the official organization.'],
        ['Study Material & Copyright', 'Third-party material remains the property of its respective owners. Diploma Engineers does not claim ownership of content that belongs to third parties. Copyright concerns can be reported through official contact channels.'],
        ['No Guarantee', 'Use of the platform does not guarantee exam success, admission, job selection, salary, financial benefit or any particular result. Users remain responsible for decisions made using platform information.']
      ]
    },
    refund: {
      title: 'Refund Policy',
      icon: 'fa-ban',
      badge: 'Payment Policy',
      sections: [
        ['No Refund', 'All payments made to Diploma Engineers are non-refundable. Once a payment has been successfully completed for a course, digital content, study material, subscription or other paid service, the amount cannot normally be refunded or reversed.'],
        ['Courses & Digital Content', 'Payments for online courses, video lectures, notes, e-books, PDFs, premium resources and other digital educational materials are non-refundable once the order is processed or access has been provided.'],
        ['Change of Mind', 'Refunds are not provided because of a change of mind, lack of use, failure to attend classes, failure to download content or personal reasons after purchase.'],
        ['Device & Internet Issues', 'Refunds are not normally issued because of internet connectivity, device compatibility, browser problems, operating-system issues or similar conditions on the user side.'],
        ['Duplicate or Technical Payment', 'If you believe a technical issue caused a duplicate charge or incorrect payment, contact Diploma Engineers with transaction details. Such cases may be reviewed individually.'],
        ['Payment Gateway Issues', 'If money is debited but a payment is not successfully received by the platform, verification may be required with the bank or payment gateway. Any reversal or settlement follows the provider’s process.'],
        ['Exceptions', 'An exception may be considered only where required by applicable law, a verified duplicate transaction, an accidental charge confirmed by payment records or another situation expressly approved by management.']
      ]
    },
    terms: {
      title: 'Terms & Conditions',
      icon: 'fa-file-contract',
      badge: 'Platform Rules',
      sections: [
        ['Acceptance of Terms', 'By accessing the website, creating an account, using the app, accessing content or purchasing a service, you agree to these Terms & Conditions.'],
        ['User Accounts', 'Users are responsible for keeping login credentials secure and for activity performed through their accounts. Do not share passwords or attempt to access another user’s account.'],
        ['Educational Content', 'Content is provided for educational and informational purposes. Time-sensitive information such as exam dates, eligibility, jobs and admissions should be verified through official sources.'],
        ['Copyright & Intellectual Property', 'Unless otherwise stated, original Diploma Engineers branding, page design, written content and platform elements belong to Diploma Engineers or their respective owners. Third-party material remains the property of its owners.'],
        ['Prohibited Use', 'Users must not use the platform for unlawful activities, attempt to hack or disrupt the service, upload harmful content, impersonate others or copy, sell or redistribute protected content without permission.'],
        ['Paid Courses & Services', 'Some courses, resources or services may require payment. Users should review descriptions and purchase information before completing a transaction. Payments are subject to the Refund Policy.'],
        ['Third-Party Links & Services', 'The platform may contain third-party services such as payment providers, YouTube, Firebase, Cloudinary and social platforms. Their own terms and privacy policies may apply.'],
        ['Limitation of Liability', 'To the extent permitted by applicable law, Diploma Engineers will not be responsible for losses or damages arising from reliance on website content, third-party sites, service interruptions, technical issues or decisions made using platform information.'],
        ['Service Availability', 'Features, pages, courses, resources or other parts of the platform may be updated, suspended, modified or discontinued without a guarantee of continuous availability.'],
        ['Account Suspension or Termination', 'Diploma Engineers may suspend or terminate access for misuse, fraud, abuse, violation of these terms, unauthorized access attempts or conduct that may harm the platform or its users.'],
        ['Changes to Terms', 'These Terms & Conditions may be updated from time to time. Continued use after an update indicates acceptance of the updated terms.']
      ]
    }
  };

  window.showLegalDocument = function(type){
    const doc = LEGAL_DOCUMENTS[type] || LEGAL_DOCUMENTS.privacy;
    const container = document.getElementById('legalDocument');
    if(!container) return;

    document.querySelectorAll('.legal-nav-card').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.legal === (LEGAL_DOCUMENTS[type] ? type : 'privacy'));
    });

    const sections = doc.sections.map((item,index) => {
      const cls = (type === 'refund' && index === 0) ? 'legal-section legal-danger' : 'legal-section';
      return `\n        <section class="${cls}">\n          <h3>${escapeHTML(item[0])}</h3>\n          <p>${escapeHTML(item[1])}</p>\n        </section>`;
    }).join('');

    container.innerHTML = `
      <div class="legal-doc-head">
        <div class="legal-doc-badge"><i class="fas ${doc.icon}"></i>${escapeHTML(doc.badge)}</div>
        <h2 class="legal-doc-title">${escapeHTML(doc.title)}</h2>
        <p class="legal-doc-updated">Last Updated: 16 August 2026</p>
      </div>
      <div class="legal-scroll" id="legalScrollArea">
        ${sections}
        <section class="legal-section legal-callout">
          <h3>Need Help?</h3>
          <p>Please use the official Diploma Engineers contact channels for questions related to this policy.</p>
        </section>
      </div>
      <div class="legal-close-row">
        <button class="legal-close-btn" type="button" onclick="goBack()"><i class="fas fa-arrow-left"></i> Back to App</button>
      </div>
    `;

    const scrollArea = document.getElementById('legalScrollArea');
    if(scrollArea) scrollArea.scrollTop = 0;
  };

  window.openLegalInApp = function(type){
    showLegalDocument(type);
    navigateTo('legalPage');
  };

  // Ensure policy cards also work from any manually created footer link.
  document.addEventListener('click', function(e){
    const link = e.target.closest && e.target.closest('a');
    if(!link) return;
    const href = String(link.getAttribute('href') || '').toLowerCase();
    const map = href.includes('privacypolicy') ? 'privacy' :
                href.includes('disclaimer') ? 'disclaimer' :
                href.includes('refundpolicy') ? 'refund' :
                href.includes('tearm') || href.includes('terms') ? 'terms' : null;
    if(map){
      const withinApp = document.getElementById('app') && document.getElementById('app').contains(link);
      if(withinApp){
        e.preventDefault();
        openLegalInApp(map);
      }
    }
  }, true);

  // If app starts directly on #legalPage, show Privacy Policy by default.
  const originalRenderPageUI = window.renderPageUI;
  if(typeof originalRenderPageUI === 'function'){
    window.renderPageUI = function(targetPage){
      originalRenderPageUI(targetPage);
      if(targetPage === 'legalPage'){
        if(!document.getElementById('legalDocument')?.innerHTML.trim()) showLegalDocument('privacy');
      }
    };
  }


}
await runModule0();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  const blockedKeys = new Set(['c','u','s','p','a']);\n  const isEditable = el => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);\n  document.addEventListener('contextmenu', e => e.preventDefault(), {capture:true});\n  document.addEventListener('selectstart', e => e.preventDefault(), {capture:true});\n  document.addEventListener('dragstart', e => e.preventDefault(), {capture:true});\n  document.addEventListener('copy', e => e.preventDefault(), {capture:true});\n  document.addEventListener('cut', e => e.preventDefault(), {capture:true});\n  document.addEventListener('keydown', e => {\n    const key = String(e.key || '').toLowerCase();\n    if ((e.ctrlKey || e.metaKey) && blockedKeys.has(key)) { e.preventDefault(); e.stopPropagation(); return false; }\n    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['i','j','c'].includes(key))) { e.preventDefault(); e.stopPropagation(); return false; }\n  }, {capture:true});\n  document.addEventListener('dragover', e => e.preventDefault(), {capture:true});\n  window.addEventListener('offline', () => {\n    const ov=document.getElementById('appProtectionOverlay');\n    const title=document.getElementById('appProtectionTitle');\n    const msg=document.getElementById('appProtectionMessage');\n    if(ov){ title.textContent='No Internet Connection'; msg.textContent='Please check your internet connection and try again.'; ov.classList.add('show'); ov.setAttribute('aria-hidden','false'); }\n  });\n  window.addEventListener('online', () => {\n    const ov=document.getElementById('appProtectionOverlay');\n    if(ov){ ov.classList.remove('show'); ov.setAttribute('aria-hidden','true'); }\n  });\n})();\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule2() {
const {getDatabase,ref,get,push,set,update,onValue} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const {getAuth,onAuthStateChanged} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");const {getApps} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");// Expose the payment opener as soon as this module starts. Function declarations
// are hoisted, so the course-detail Buy button can call it even before the rest
// of the payment module finishes initializing.
window.openCoursePayment = openPayment;

const paidCourseIds=[]; // Hardcoded ₹99 courses removed. Firebase catalog courses remain enabled.
const courseNames={};
const overlay=document.getElementById('paymentOverlay'),courseEl=document.getElementById('paymentCourseName'),utrEl=document.getElementById('paymentUTR'),submitEl=document.getElementById('paymentSubmit'),statusEl=document.getElementById('paymentStatus');
let db=null,auth2=null,currentUid=null,currentProfile={},currentCourse=null,accessUnsub=null,homeAccessUnsub=null,appliedCoupon=null,currentPaymentAmount=99,currentOriginalPaymentAmount=99;
let activeCashfreeOrderId='';let cashfreeReturnCheckInFlight=false;
const COURSE_PAYMENT_UPI_ID='astar22072006-1@okaxis';
function courseUpiPaymentUri(amount,courseId){
 const value=Math.max(0,Number(amount)||0).toFixed(2);
 const title=String(courseNames[courseId]||getCourseDisplayName(courseId)||courseId||'Diploma Engineers Course').slice(0,70);
 const params=new URLSearchParams({pa:COURSE_PAYMENT_UPI_ID,pn:'Diploma Engineers',am:value,cu:'INR',tn:'Course payment - '+title});
 return 'upi://pay?'+params.toString();
}
function loadLocalQrLibrary(){
 if(window.QRCode)return Promise.resolve(window.QRCode);
 if(window.__deQrLibraryPromise)return window.__deQrLibraryPromise;
 window.__deQrLibraryPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';script.async=true;
  script.onload=()=>window.QRCode?resolve(window.QRCode):reject(new Error('QR library did not initialize'));
  script.onerror=()=>reject(new Error('QR library could not load'));document.head.appendChild(script);
 });return window.__deQrLibraryPromise;
}
async function refreshCoursePaymentQR(){
 const img=overlay?.querySelector('.payment-qr');if(!img||!currentCourse)return;
 const upiUri=courseUpiPaymentUri(currentPaymentAmount,currentCourse);
 const renderId=(window.__deQrRenderId||0)+1;window.__deQrRenderId=renderId;
 img.dataset.upiUri=upiUri;img.dataset.qrSource='auto-generated';img.alt='UPI QR for ₹'+Number(currentPaymentAmount).toFixed(2);
 img.style.setProperty('display',selectedCoursePayMethod==='qr'?'block':'none','important');img.style.setProperty('visibility','visible','important');img.style.setProperty('opacity','1','important');
 img.style.setProperty('width','min(280px,80vw)','important');img.style.setProperty('height','auto','important');img.style.setProperty('min-height','180px','important');img.style.setProperty('object-fit','contain','important');
 img.removeAttribute('src');
 const note=overlay.querySelector('.payment-note');if(note)note.textContent='Generating UPI QR for ₹'+Number(currentPaymentAmount).toFixed(2)+'…';
 const showHosted=()=>{
  if(renderId!==window.__deQrRenderId)return;
  const encoded=encodeURIComponent(upiUri);
  const urls=[
   'https://quickchart.io/qr?size=360&margin=2&text='+encoded,
   'https://api.qrserver.com/v1/create-qr-code/?size=360x360&format=png&margin=12&data='+encoded
  ];let n=0;
  const next=()=>{
   if(renderId!==window.__deQrRenderId)return;
   if(n>=urls.length){img.removeAttribute('src');if(note)note.textContent='QR image could not load. Open your UPI app and pay '+COURSE_PAYMENT_UPI_ID+' exactly ₹'+Number(currentPaymentAmount).toFixed(2)+', then submit the UTR.';return;}
   img.onerror=()=>{img.onerror=null;n++;next();};
   img.onload=()=>{if(renderId!==window.__deQrRenderId)return;img.dataset.qrSource='hosted-generated';img.style.setProperty('display',selectedCoursePayMethod==='qr'?'block':'none','important');if(note)note.textContent='Scan this QR with any UPI app and pay exactly ₹'+Number(currentPaymentAmount).toFixed(2)+'. UPI ID: '+COURSE_PAYMENT_UPI_ID+'. Enter your UTR after payment.';};
   img.src=urls[n++];
  };next();
 };
 try{
  const QR=await loadLocalQrLibrary();if(renderId!==window.__deQrRenderId)return;
  const holder=document.createElement('div');
  new QR(holder,{text:upiUri,width:360,height:360,colorDark:'#111827',colorLight:'#ffffff',correctLevel:QR.CorrectLevel.M});
  await new Promise(resolve=>setTimeout(resolve,100));if(renderId!==window.__deQrRenderId)return;
  const canvas=holder.querySelector('canvas');const generated=holder.querySelector('img');
  const dataUrl=(canvas&&canvas.toDataURL('image/png'))||(generated&&generated.src)||'';
  if(!dataUrl)throw new Error('QR image was not generated');
  img.onload=()=>{if(renderId!==window.__deQrRenderId)return;img.dataset.qrSource='local-generated';if(note)note.textContent='Scan this QR with any UPI app and pay exactly ₹'+Number(currentPaymentAmount).toFixed(2)+'. UPI ID: '+COURSE_PAYMENT_UPI_ID+'. Enter your UTR after payment.';};
  img.onerror=()=>{img.onerror=null;showHosted();};img.src=dataUrl;
 }catch(err){console.warn('[Diploma Engineers] Local QR generation failed; using hosted QR fallback:',err);showHosted();}
}

// Coupon entry is enabled only for courses loaded from the Firebase Admin catalog.
 // Founder-created Admin coupons are validated from the Admin Firebase public index.
 // Cashfree is the only paid-course checkout. No student-facing UTR or admin approval queue is used.
function isFirebaseUploadedCourse(courseId){
 const id=String(courseId||'');
 if(!id)return false;
 const catalog=(window.__deAdminCourseCatalog||{});
 if(catalog[id] && typeof catalog[id]==='object' && Object.keys(catalog[id]).length>0)return true;
 try{
  const card=Array.from(document.querySelectorAll('#adminUploadedCourseGrid .admin-uploaded-course, .admin-uploaded-course'))
   .find(el=>String(el.dataset.paidCourse||el.getAttribute('data-admin-course-buy')||'')===id || !!el.querySelector(`[data-admin-course-buy="${CSS.escape(id)}"]`));
  if(card)return true;
 }catch(e){}
 return false;
}
function setCouponVisibility(courseId){
 const box=document.getElementById('paymentCouponBox');
 const enabled=isFirebaseUploadedCourse(courseId);
 if(box){box.style.setProperty('display',enabled?'block':'none','important');box.setAttribute('aria-hidden',enabled?'false':'true');}
 const input=document.getElementById('paymentCouponCode');
 const apply=document.getElementById('applyCouponBtn');
 if(input){input.disabled=!enabled;if(!enabled)input.value='';}
 if(apply){apply.disabled=!enabled;}
 if(!enabled){appliedCoupon=null;couponStatus('');}
 return enabled;
}
const esc=v=>String(v??'').replace(/[&<>'"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m]));
const COURSE_VALIDITY_DAYS=210;
const COURSE_DAY_MS=24*60*60*1000;
function courseDateMs(value){
  if(value===null||value===undefined||value==='')return 0;
  if(typeof value==='object'){
    if(Number.isFinite(Number(value.toMillis)))return Number(value.toMillis());
    if(Number.isFinite(Number(value.seconds)))return Number(value.seconds)*1000;
    if(Number.isFinite(Number(value._seconds)))return Number(value._seconds)*1000;
  }
  const n=Number(value);
  if(Number.isFinite(n)&&n>0)return n<1e12?n*1000:n;
  const parsed=Date.parse(String(value));
  return Number.isFinite(parsed)?parsed:0;
}
function courseRecordDates(v){
  v=v&&typeof v==='object'?v:{};
  let approvedAt=courseDateMs(v.approvedAt??v.approvalAt??v.verifiedAt??v.approvedOn??v.grantedAt??v.updatedAt??v.modifiedAt??v.createdAt??v.approvedDate??v.verifiedOn);
  let expiresAt=courseDateMs(v.expiresAt??v.expiryAt??v.validUntil??v.validityEnd??v.expiryDate);
  if(!approvedAt&&expiresAt)approvedAt=expiresAt-COURSE_VALIDITY_DAYS*COURSE_DAY_MS;
  if(!expiresAt&&approvedAt)expiresAt=approvedAt+COURSE_VALIDITY_DAYS*COURSE_DAY_MS;
  return {approvedAt,expiresAt};
}
async function getCourseApprovalRecord(uid,courseId,dbInstance=null){
  if(!uid||!courseId)return null;
  // Cashfree server verification writes courseAccess directly. The Admin Panel UTR queue is not used for course access.
  const databases=[];
  try{if(typeof studentDb!=='undefined'&&studentDb)databases.push(studentDb);}catch(e){}
  if(dbInstance&& !databases.includes(dbInstance))databases.push(dbInstance);
  try{if(typeof db!=='undefined'&&db&&!databases.includes(db))databases.push(db);}catch(e){}
  const paths=[`courseAccess/${uid}/${courseId}`];
  for(const database of databases){
    for(const path of paths){
      try{
        const snap=await get(ref(database,path));
        if(!snap.exists())continue;
        const raw=snap.val();
        if(path.startsWith('courseAccess/')){
          if(raw&&typeof raw==='object')return raw;
          if(raw===true)return {approved:true,verified:true,status:'approved'};
        }
        if(raw&&typeof raw==='object'){
          if(isApproved(raw,courseId))return raw;
          const rows=Object.values(raw).filter(x=>x&&typeof x==='object'&&isApproved(x,courseId));
          if(rows.length){rows.sort((a,b)=>courseDateMs(b.approvedAt??b.approvalAt??b.verifiedAt??b.grantedAt??b.updatedAt??b.createdAt)-courseDateMs(a.approvedAt??a.approvalAt??a.verifiedAt??a.grantedAt??a.updatedAt??a.createdAt));return rows[0];}
        }
      }catch(e){console.warn('[Course validity record lookup]',path,e);}
    }
  }
  return null;
}
function courseExpiryInfo(v,courseId='',uid=currentUid){
  if(v===true||!v||typeof v!=='object')return {expired:false,expiresAt:0,approvedAt:0};
  const dates=courseRecordDates(v);
  const key='de_course_approval_'+String(uid||'guest')+'_'+String(courseId||v.courseId||v.purchaseId||'course');
  let start=dates.approvedAt;
  if(!start){try{start=courseDateMs(localStorage.getItem(key));}catch{}}
  const expiresAt=dates.expiresAt||(start?start+COURSE_VALIDITY_DAYS*COURSE_DAY_MS:0);
  return {expired:!!expiresAt&&Date.now()>=expiresAt,expiresAt,approvedAt:start};
}
const isApproved=(v,courseId='')=>{
if(v===true)return true;
if(!v)return false;
if(typeof v==='string')return ['verified','approved','active','granted','success','true'].includes(v.toLowerCase());
if(typeof v!=='object')return false;
const status=String(v.status??v.purchaseStatus??v.accessStatus??'').toLowerCase();
if(['rejected','denied','revoked','blocked','failed','cancelled','canceled'].includes(status))return false;
const yes=x=>x===true||['true','approved','verified','active','granted','success'].includes(String(x??'').toLowerCase());
const approved=yes(v.verified)||yes(v.approved)||yes(v.isApproved)||yes(v.access)||yes(v.hasAccess)||yes(v.accessGranted)||yes(v.paid)||['approved','verified','active','granted','success'].includes(status);
return approved&&!courseExpiryInfo(v,courseId).expired;
};

/* courseAccess is written only after server-side Cashfree PAID verification. */
const hasCourseAccess=(v,courseId='')=>{
// A created Cashfree order is not course access. Unlock only after the server
// writes an explicit approved/verified/paid access record.
return isApproved(v,courseId);
};
// Share approval helpers across the independent Firebase module scripts.
window.__deCourseGetApprovalRecord=getCourseApprovalRecord;
window.__deCourseRecordDates=courseRecordDates;
window.__deCourseDateMs=courseDateMs;
function showStatus(t,type='warn'){statusEl.textContent=t;statusEl.className='payment-status '+type;statusEl.style.display=t?'block':'none';}
function closePayment(){
 // Close the enlarged QR preview as well as the payment sheet. The preview is
 // a separate fixed overlay, so hiding only paymentOverlay could leave the QR
 // visible on top of the app after the payment card was closed.
 const qrPreview=document.getElementById('deQrInlinePreview');
 if(qrPreview){qrPreview.classList.remove('is-open');qrPreview.setAttribute('aria-hidden','true');const previewImg=qrPreview.querySelector('img');if(previewImg)previewImg.removeAttribute('src');}
 overlay.style.display='none';overlay.setAttribute('aria-hidden','true');
 if(accessUnsub){accessUnsub();accessUnsub=null;}currentCourse=null;
}
function openCourse(courseId){
  closePayment();
  // Admin-created catalog courses open the integrated reader/player inside this app.html.
  // No separate course-reader.html or lecture-player.html file is required.
  if(!paidCourseIds.includes(String(courseId))){
    if(typeof window.openIntegratedCourse==='function'){
      window.openIntegratedCourse(String(courseId));
    }else{
      window.__dePendingCourseId=String(courseId);
      window.dispatchEvent(new CustomEvent('de:open-integrated-course',{detail:{courseId:String(courseId)}}));
    }
    return;
  }
  if(typeof window.navigateTo==='function')window.navigateTo(courseId);
}
async function accessValue(courseId){if(!db||!currentUid)return null;const s=await get(ref(db,`courseAccess/${currentUid}/${courseId}`));return s.exists()?s.val():null;}
function watchAccess(courseId){
 if(accessUnsub){accessUnsub();accessUnsub=null;}
 if(!db||!currentUid)return;
 accessUnsub=onValue(ref(db,`courseAccess/${currentUid}/${courseId}`),snap=>{
  if(isApproved(snap.val(),courseId)){
   setPaidCardState(courseId,'approved');
   closePayment();
   showVerifyTick();
   setTimeout(()=>openCourse(courseId),450);
  }
 },err=>console.warn('Course access listener:',err));
}
async function loadAdminUploadedPaymentQR(courseId){
 const img=overlay?.querySelector('.payment-qr'); if(!img)return;
 const fallback='https://anubhavfinance.wordpress.com/wp-content/uploads/2026/08/img_20260825_1112204877039392245140523.png';
 const valid=v=>typeof v==='string'&&/^(https?:|data:image\/)/i.test(v.trim());
 const directQR=node=>{
  if(!node||typeof node!=='object')return '';
  // Prefer the payment QR fields saved by the Admin Course Upload form.
  const keys=['qrImage','paymentQr','paymentQR','paymentImage','qrUrl','qrURL','qrImageUrl','paymentQrUrl','paymentQRUrl','paymentImageUrl','qrCodeUrl','upiQr','upiQR','upiQrUrl'];
  for(const k of keys){const v=node[k];if(valid(v))return v.trim();}
  return '';
 };
 const setQR=url=>{img.onerror=()=>{img.onerror=null;img.src=fallback;img.dataset.qrSource='fallback';};img.src=url;img.dataset.qrSource=url===fallback?'fallback':'course-firebase';};
 try{
  let catalogCourse=(window.__deAdminCourseCatalog||{})[String(courseId)]||{};
  let courseQR=directQR(catalogCourse);
  // Catalog listener may not have finished when a student opens the payment modal.
  if(!courseQR){
   const base='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
   try{
    const res=await fetch(base+'/courseCatalog/'+encodeURIComponent(String(courseId))+'.json',{cache:'no-store'});
    if(res.ok){const fresh=await res.json();if(fresh&&typeof fresh==='object'){catalogCourse=fresh;courseQR=directQR(fresh);}}
   }catch(e){console.warn('Direct course QR lookup failed',e);}
  }
  if(courseQR){setQR(courseQR);return;}
  // Legacy fallback paths are checked only when this course has no uploaded QR.
  const base='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
  const paths=['courses/'+encodeURIComponent(String(courseId))+'.json','courses.json','paymentSettings.json','settings/payment.json','settings.json','appSettings.json','paymentQR.json','paymentQr.json','paymentConfig.json','config/payment.json','adminSettings/payment.json','upiSettings.json'];
  const findLegacyQR=(node,depth=0)=>{if(!node||depth>5)return '';if(typeof node==='string')return valid(node)?node.trim():'';if(Array.isArray(node)){for(const x of node){const f=findLegacyQR(x,depth+1);if(f)return f;}return '';}if(typeof node==='object'){for(const k of ['qrUrl','qrURL','qrImage','qrImageUrl','paymentQr','paymentQR','paymentQrUrl','paymentQRUrl','upiQr','upiQR','upiQrUrl','paymentImage','paymentImageUrl','qrCodeUrl']){const v=node[k];if(valid(v))return v.trim();}for(const [k,v] of Object.entries(node)){if(/qr|payment|upi/i.test(k)){const f=findLegacyQR(v,depth+1);if(f)return f;}}}return '';};
  for(const path of paths){try{const res=await fetch(base+'/'+path,{cache:'no-store'});if(!res.ok)continue;const data=await res.json();let found='';if(path==='courses.json')found=directQR(data?.[courseId]||data?.[String(courseId)]||{});else found=directQR(data)||findLegacyQR(data);if(found){setQR(found);img.dataset.qrSource='legacy-firebase';return;}}catch(e){}}
 }catch(e){console.warn('Could not load course payment QR from Firebase',e);}
 setQR(fallback);img.dataset.qrSource='fallback';
}
function couponStatus(message,type='info'){
 const el=document.getElementById('couponStatus');if(!el)return;
 el.textContent=message||'';el.className='coupon-status'+(message?' '+type:'');
}
function couponImageFrom(data){
 if(typeof data==='string' && /^(https?:|data:image\/)/i.test(data.trim()))return data.trim();
 if(!data||typeof data!=='object')return '';
 const keys=['qrImage','paymentQr','paymentQR','paymentImage','qrUrl','qrURL','qrImageUrl','paymentQrUrl','paymentQRUrl','paymentImageUrl','qrCodeUrl','upiQr','upiQR','upiQrUrl','imageUrl','image','qr','qrCode','paymentQrImage','qr_image','payment_qr','upi_qr'];
 for(const k of keys){const v=data[k];if(typeof v==='string'&&/^(https?:|data:image\/)/i.test(v.trim()))return v.trim();}
 // Also support differently-capitalized keys from older admin uploads.
 for(const [k,v] of Object.entries(data)){if(/^(qr.?image|payment.?qr|qr.?url|upi.?qr|payment.?image|image.?url)$/i.test(k)&&typeof v==='string'&&/^(https?:|data:image\/)/i.test(v.trim()))return v.trim();}
 return '';
}
function findCouponInMap(map,code){
 if(!map||typeof map!=='object')return null;
 const wanted=String(code||'').trim().toUpperCase();
 for(const [k,v] of Object.entries(map)){if(String(k).trim().toUpperCase()===wanted)return v;}
 // Some admin screens store coupon records as an array with a `code` field.
 if(Array.isArray(map)){for(const v of map){if(v&&String(v.code||v.couponCode||v.coupon||'').trim().toUpperCase()===wanted)return v;}}
 return null;
}
async function findCouponRecord(courseId,code){
 const catalog=(window.__deAdminCourseCatalog||{})[String(courseId)]||{};
 const codeMaps=[catalog.coupons,catalog.couponCodes,catalog.paymentCoupons,catalog.qrCoupons,catalog.coupon_codes,window.__dePaymentCoupons,window.__deCoupons];
 for(const map of codeMaps){const hit=findCouponInMap(map,code);if(hit!==null&&hit!==undefined)return hit;}
 const encoded=encodeURIComponent(String(code||'').trim());
 const paths=[
  `courseCatalog/${courseId}/coupons/${encoded}`,
  `courseCatalog/${courseId}/couponCodes/${encoded}`,
  `courseCatalog/${courseId}/paymentCoupons/${encoded}`,
  `courseCoupons/${courseId}/${encoded}`,
  `paymentCoupons/${encoded}`,
  `coupons/${encoded}`,
  `couponCodes/${encoded}`,
  `courseCatalog/${courseId}/coupons`,
  `courseCatalog/${courseId}/couponCodes`,
  `paymentCoupons`,`coupons`,`couponCodes`
 ];
 for(const path of paths){
  try{const snap=await get(ref(db,path));if(snap.exists()){
    const val=snap.val();
    if(/\/(coupons|couponCodes|paymentCoupons)$/.test(path)){const hit=findCouponInMap(val,code);if(hit!==null&&hit!==undefined)return hit;}
    else return val;
  }}catch(e){/* try alternate coupon storage paths */}
 }
 const base='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
 for(const path of paths){try{const r=await fetch(base+'/'+path.split('/').map(encodeURIComponent).join('/')+'.json',{cache:'no-store'});if(r.ok){const v=await r.json();if(v!==null&&v!==undefined){if(/\/(coupons|couponCodes|paymentCoupons)$/.test(path)){const hit=findCouponInMap(v,code);if(hit!==null&&hit!==undefined)return hit;}else return v;}}}catch(e){}}
 // Public, minimal coupon index: exposes only coupon code, QR, and owning admin UID.
 try{const r=await fetch(base+'/publicAdminCoupons/'+encodeURIComponent(String(code).trim().toUpperCase())+'.json',{cache:'no-store'});if(r.ok){const p=await r.json();if(p&&p.active!==false)return {...p,code,couponCode:code,couponOwnerUid:String(p.adminUid||p.couponOwnerUid||''),price:p.price??(window.__deAdminCourseCatalog||{})[String(courseId)]?.price??99,source:'publicAdminCoupons'};}}catch(e){console.warn('Public admin coupon lookup failed',e);}

 // Admin-generated coupons live in the separate Diploma Engineers Admin Firebase.
 // Read the public coupon first, then its private record/profile for QR fallback and active status.
 const adminBase='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
 const codeKey=String(code||'').trim().toUpperCase();
 const readAdmin=async path=>{
  try{const r=await fetch(adminBase+'/'+path.split('/').map(encodeURIComponent).join('/')+'.json',{cache:'no-store'});if(r.ok)return await r.json();}catch(e){}
  return null;
 };
 try{
  let adminCoupon=await readAdmin('publicAdminCoupons/'+codeKey);
  if(!adminCoupon || typeof adminCoupon!=='object') adminCoupon=await readAdmin('adminCoupons/'+codeKey);
  if(adminCoupon && typeof adminCoupon==='object'){
   const owner=String(adminCoupon.adminUid||adminCoupon.couponOwnerUid||adminCoupon.ownerUid||adminCoupon.uid||'');
   const [access,profile,privateCoupon]=owner?await Promise.all([
    readAdmin('adminAccess/'+owner),
    readAdmin('adminProfiles/'+owner),
    readAdmin('adminCoupons/'+codeKey)
   ]):[null,null,null];
   const merged={...(privateCoupon&&typeof privateCoupon==='object'?privateCoupon:{}),...adminCoupon};
   const disabled=v=>!v || v.active===false || v.enabled===false || v.isActive===false ||
     ['inactive','disabled','deactivated','blocked','suspended','removed'].includes(String(v.status||v.accountStatus||'').toLowerCase());
   if(disabled(merged) || (access && disabled(access)) || (profile && disabled(profile))){
    return null;
   }
   return {...merged,code,couponCode:code,couponOwnerUid:owner,adminUid:owner,source:'admin'};
  }
 }catch(e){console.warn('Admin coupon lookup failed:',e);}
 return null;
}
function updatePaymentPriceDisplay(amount){
 const value=Number(amount);
 if(!Number.isFinite(value)||value<1)return;
 const price=overlay.querySelector('.payment-price');
 if(price)price.textContent='₹'+value.toLocaleString('en-IN',{maximumFractionDigits:2})+' INR';
 const head=overlay.querySelector('.payment-head h3');
 if(head)head.textContent='Course Purchase • ₹'+value.toLocaleString('en-IN',{maximumFractionDigits:2});
}
function restoreCoursePaymentPrice(message='',type='info'){
 const raw=Number(currentOriginalPaymentAmount);
 currentPaymentAmount=Number.isFinite(raw)&&raw>=1?raw:99;
 appliedCoupon=null;
 updatePaymentPriceDisplay(currentPaymentAmount);
 if(message)couponStatus(message,type);
 return currentPaymentAmount;
}
async function callServerCouponCheck(courseId,code=''){
 const user=auth2?.currentUser;
 if(!user)throw new Error('Please sign in again before applying a coupon.');
 const token=await user.getIdToken(true);
 const response=await fetch('/api/validate-coupon',{
  method:'POST',
  headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
  body:JSON.stringify({courseId:String(courseId),couponCode:String(code||'').trim().toUpperCase()})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.success)throw new Error(result.error||result.message||'The server could not verify this coupon. Please try again.');
 const original=Number(result.originalAmount),final=Number(result.finalAmount),discount=Number(result.discountAmount||0);
 if(!Number.isFinite(original)||original<1||!Number.isFinite(final)||final<1||final>original||!Number.isFinite(discount)||discount<0){
  throw new Error('The server returned an invalid course price. Please contact support.');
 }
 return {...result,originalAmount:original,finalAmount:final,discountAmount:discount};
}
async function refreshPaymentBasePriceFromServer(courseId){
 try{
  const pricing=await callServerCouponCheck(courseId,'');
  if(String(currentCourse)!==String(courseId))return;
  currentOriginalPaymentAmount=pricing.originalAmount;
  if(!appliedCoupon){currentPaymentAmount=pricing.finalAmount;updatePaymentPriceDisplay(currentPaymentAmount);}
 }catch(error){console.warn('[Cashfree course price refresh]',error?.message||error);}
}
async function applyPaymentCoupon(){
 if(!currentCourse||!isFirebaseUploadedCourse(currentCourse)){restoreCoursePaymentPrice('', 'info');return;}
 const input=document.getElementById('paymentCouponCode');
 const btn=document.getElementById('applyCouponBtn');
 const code=String(input?.value||'').trim().toUpperCase();
 if(!code){restoreCoursePaymentPrice('Enter a coupon code first.','warn');return;}
 if(btn)btn.disabled=true;
 couponStatus('Verifying coupon securely…','info');
 try{
  const pricing=await callServerCouponCheck(currentCourse,code);
  if(!pricing.couponCode||String(pricing.couponCode).toUpperCase()!==code)throw new Error('The server did not confirm this coupon code.');
  if(pricing.finalAmount>=pricing.originalAmount)throw new Error('This coupon does not reduce the course price.');
  currentOriginalPaymentAmount=pricing.originalAmount;
  currentPaymentAmount=pricing.finalAmount;
  appliedCoupon={code,label:code,source:'server-verified',expectedAmount:pricing.finalAmount,discountAmount:pricing.discountAmount,owner:String(pricing.couponOwnerUid||'')};
  updatePaymentPriceDisplay(currentPaymentAmount);
  couponStatus(`Coupon ${code} verified ✓ You save ₹${pricing.discountAmount.toLocaleString('en-IN',{maximumFractionDigits:2})}. Final payable amount: ₹${pricing.finalAmount.toLocaleString('en-IN',{maximumFractionDigits:2})}.`,'ok');
 }catch(error){
  restoreCoursePaymentPrice(error?.message||'Coupon could not be verified.','err');
 }finally{if(btn)btn.disabled=false;}
}
async function openPayment(courseId){
 // Recover Firebase's persisted signed-in user if the auth-state callback has
 // not populated currentUid yet. Do not block opening the QR card for guests;
 // require sign-in only when they submit the UTR/purchase request.
 if(!currentUid && auth2?.currentUser){
   try{await loadProfile(auth2.currentUser);}catch(e){console.warn('[Diploma Engineers] Could not refresh signed-in profile:',e);}
 }
 const signedIn=!!currentUid;
 if(signedIn){
   const a=await accessValue(courseId).catch(()=>null);if(isApproved(a)){setPaidCardState(courseId,'approved');openCourse(courseId);return;}
 }
 currentCourse=courseId;setCouponVisibility(courseId);courseEl.textContent=courseNames[courseId]||getCourseDisplayName(courseId)||courseId;
 const courseRecord=(window.__deAdminCourseCatalog||{})[String(courseId)]||{};
 const courseCard=getCourseCard(courseId);
 const courseThumb=String(courseRecord.thumbnail||courseRecord.thumbnailUrl||courseRecord.bannerUrl||courseRecord.imageUrl||courseRecord.coverImage||courseRecord.coverUrl||courseCard?.querySelector('.de-firebase-course-banner-image')?.currentSrc||courseCard?.querySelector('img')?.currentSrc||'').trim();
 const preview=document.getElementById('paymentCoursePreview'),previewImg=document.getElementById('paymentCourseThumbnail');
 if(preview&&previewImg){if(courseThumb){previewImg.src=courseThumb;previewImg.alt=(courseNames[courseId]||getCourseDisplayName(courseId)||'Course')+' thumbnail';preview.style.display='flex';previewImg.onerror=()=>{preview.style.display='none';previewImg.removeAttribute('src');};}else{preview.style.display='none';previewImg.removeAttribute('src');}}
 const cardPriceRaw=Number(String(courseCard?.dataset?.price||courseCard?.getAttribute('data-price')||'').replace(/[^0-9.]/g,''));
 const priceRaw=Number(courseRecord.price??courseRecord.amount??(Number.isFinite(cardPriceRaw)&&cardPriceRaw>0?cardPriceRaw:99));
 const price=Number.isFinite(priceRaw)&&priceRaw>=1?priceRaw:99;
 currentOriginalPaymentAmount=price;
 const priceEl=overlay.querySelector('.payment-price');if(priceEl)priceEl.textContent='₹'+price.toLocaleString('en-IN',{maximumFractionDigits:2})+' INR';const head=overlay.querySelector('.payment-head h3');if(head)head.textContent='Secure Course Purchase';
 utrEl.value='';appliedCoupon=null;currentPaymentAmount=price;const couponInput=document.getElementById('paymentCouponCode');if(couponInput)couponInput.value='';couponStatus('');const couponBox=document.getElementById('paymentCouponBox');if(couponBox)couponBox.style.display='none';setCouponVisibility(courseId);const cashfreeNote=document.getElementById('cashfreePayNote');if(cashfreeNote)cashfreeNote.textContent='Secure payment powered by Cashfree. UPI, QR, cards and other enabled payment methods open here inside the app.';document.getElementById('paymentStudentName').value=currentProfile.name||'';document.getElementById('paymentStudentBranch').value=currentProfile.branch||'';document.getElementById('paymentStudentMobile').value=currentProfile.mobile||'';document.getElementById('paymentStudentEmail').value=currentProfile.email||'';showStatus('');submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 overlay.style.setProperty('display','flex','important');overlay.style.setProperty('visibility','visible','important');overlay.style.setProperty('opacity','1','important');overlay.style.setProperty('z-index','2147483646','important');overlay.setAttribute('aria-hidden','false');
 const modal=overlay.querySelector('.payment-modal');if(modal){modal.style.setProperty('display','flex','important');modal.style.setProperty('position','relative','important');modal.style.setProperty('z-index','1','important');}
 if(signedIn){watchAccess(courseId);refreshPaymentBasePriceFromServer(courseId);}else showStatus('Please sign in to continue to Cashfree checkout.','warn');
}

let legacyCashfreeCleanupForUid='';
async function cleanupLegacyCashfreeTracking(user){
 if(!user||legacyCashfreeCleanupForUid===user.uid)return;
 const key='de_cashfree_legacy_cleanup_v2_'+user.uid;
 try{if(sessionStorage.getItem(key)==='done'){legacyCashfreeCleanupForUid=user.uid;return;}}catch(e){}
 legacyCashfreeCleanupForUid=user.uid;
 try{
  const token=await user.getIdToken();
  const response=await fetch('/api/cleanup-cashfree-pending',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'Legacy Cashfree cleanup failed.');
  try{sessionStorage.setItem(key,'done');}catch(e){}
  if(Number(result.removed||0)>0)console.info('[Diploma Engineers] Removed old abandoned Cashfree tracking entries:',result.removed);
 }catch(error){legacyCashfreeCleanupForUid='';console.warn('[Diploma Engineers] Could not clean old abandoned Cashfree tracking entries:',error);}
}
async function loadProfile(user){currentUid=user.uid;currentProfile={name:user.displayName||'Engineer',email:user.email||'',profilePic:user.photoURL||'',mobile:'',branch:'Diploma Member',college:'',semester:''};try{const s=await get(ref(db,`users/${user.uid}`));if(s.exists())currentProfile={...currentProfile,...(s.val()||{})};}catch(e){console.warn('Profile read:',e);}window.__deStudentBranch=String(currentProfile.branch||currentProfile.branchName||currentProfile.department||'').trim();cleanupLegacyCashfreeTracking(user);applyPaidCards();loadApprovedHomeCourses();setTimeout(()=>{window.sortStudentCourseCards?.();window.refreshUploadedCourseCards?.();},200);}
function getCourseCard(courseId){
  return document.querySelector(`.course-card[data-paid-course="${CSS.escape(courseId)}"]`) ||
    Array.from(document.querySelectorAll('.course-card')).find(c=>c.querySelector(`button[onclick*="${courseId}"]`));
}
function setPaidCardState(courseId,state){
 const card=getCourseCard(courseId);if(!card)return;
 const approved=state==='approved';
 card.dataset.paidCourse=courseId;
 card.dataset.paidState=approved?'approved':'unpaid';
 card.classList.add('paid-course-card');
 const badge=card.querySelector('.free-badge:not(.de-firebase-course-price)');
 const isFirebaseCourse=card.classList.contains('admin-uploaded-course');
 if(isFirebaseCourse){
  const buy=card.querySelector('[data-admin-course-buy]');
  const explore=card.querySelector('[data-admin-course-explore]');
  if(badge){badge.textContent=approved?'✓ ACCESS GRANTED':`₹${getCoursePrice(courseId)} • UPI`;badge.classList.add('paid-badge');}
  if(explore){explore.innerHTML='<i class="fa-solid fa-compass"></i> Explore';explore.onclick=e=>{e.preventDefault();e.stopPropagation();openCourse(courseId);};}
  if(buy){
   buy.style.display=approved?'none':'inline-flex';
   if(approved){buy.removeAttribute('aria-label');}
   else{
    buy.innerHTML='<i class="fa-solid fa-qrcode"></i> Buy Course ₹'+getCoursePrice(courseId);
    buy.setAttribute('aria-label','Buy course');
    buy.onclick=e=>{e.preventDefault();e.stopPropagation();openPayment(courseId);};
   }
  }
  card.onclick=e=>{if(e.target.closest('button,a,input,select,textarea'))return;openCourse(courseId);};
  return;
 }
 const btn=card.querySelector('button');if(!btn)return;
 if(badge){badge.textContent=approved?'✓ ACCESS GRANTED':'₹'+getCoursePrice(courseId)+' • UPI';badge.classList.add('paid-badge');}
 if(approved){
  btn.innerHTML='<i class="fa-solid fa-unlock"></i> Access Your Course';
  btn.onclick=e=>{e.preventDefault();e.stopPropagation();openCourse(courseId);};
  card.onclick=e=>{if(e.target.closest('button,a,input,select,textarea'))return;openCourse(courseId);};
 }else{
  btn.innerHTML='<i class="fa-solid fa-lock"></i> Pay ₹'+getCoursePrice(courseId)+' & Access';
  btn.onclick=e=>{e.preventDefault();e.stopPropagation();openPayment(courseId);};
  card.onclick=e=>{if(e.target.closest('button,a,input,select,textarea'))return;openPayment(courseId);};
 }
}
async function syncPaidCardState(courseId){
 if(!currentUid)return;
 const access=await accessValue(courseId).catch(()=>null);
 setPaidCardState(courseId,isApproved(access)?'approved':'unpaid');
}
async function applyPaidCards(){
  paidCourseIds.forEach(id=>{
    document.querySelectorAll(`button[onclick*="${id}"]`).forEach(btn=>{
      const card=btn.closest('.course-card'); if(!card)return;
      card.dataset.paidCourse=id;
      card.classList.add('paid-course-card');
    });
  });
  if(currentUid){for(const id of paidCourseIds) await syncPaidCardState(id);}
}
function restoreHomeUnlockCard(){const card=document.getElementById('homeUnlockCard');if(!card)return;card.classList.remove('has-approved-courses');card.onclick=()=>window.navigateTo('coursePage');card.innerHTML='<div class="content" id="homeUnlockDefault"><h4>Unlock Courses 🚀</h4><p>Get exclusive video courses, handwritten notes, PYQ solutions & e-books.</p></div><div class="icon-box" id="homeUnlockIcon"><i class="fas fa-graduation-cap"></i></div>';}
let latestApprovedHomeCourses={};
// Share the latest approved-course map with the separate course-reader ES module.
window.__deLatestApprovedHomeCourses = latestApprovedHomeCourses;
function hiddenDeletedHomeCourseIds(){try{return new Set(JSON.parse(localStorage.getItem('de_hidden_deleted_courses_'+String(currentUid||'guest'))||'[]').map(String));}catch(e){return new Set();}}
function saveHiddenDeletedHomeCourse(id){const ids=hiddenDeletedHomeCourseIds();ids.add(String(id));try{localStorage.setItem('de_hidden_deleted_courses_'+String(currentUid||'guest'),JSON.stringify([...ids]));}catch(e){} }
function courseDateLabel(ts){if(!ts)return 'Not available';try{return new Date(Number(ts)).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});}catch(e){return 'Not available';}}
async function isCourseRemovedFromCatalog(courseId){
 try{
  // The catalog database lives in its own ES module scope. Read it through the
  // explicit window bridge installed by that module instead of referencing a
  // module-local `catalogDb` variable (which caused a ReferenceError here).
  if(typeof window.__deCheckCourseCatalogExists!=='function'){
    console.warn('[Diploma Engineers] Course catalog checker is not ready.');
    return null;
  }
  const exists=await window.__deCheckCourseCatalogExists(String(courseId));
  return exists===true?false:exists===false?true:null;
 }catch(err){console.warn('[Diploma Engineers] Could not verify course catalog status:',err);return null;}
}
function showDeletedPurchasedCourseWarning(courseId,accessData){
 const old=document.getElementById('deDeletedPurchasedCourseModal');if(old)old.remove();
 const expiry=courseExpiryInfo(accessData,courseId,currentUid).expiresAt;
 const title=courseDisplayName(courseId,accessData);
 const modal=document.createElement('div');modal.id='deDeletedPurchasedCourseModal';
 modal.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.58);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px;';
 modal.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="deDeletedCourseTitle" style="width:min(100%,430px);background:#fff;border-radius:22px;padding:24px 20px;box-shadow:0 24px 70px rgba(15,23,42,.28);text-align:center"><div style="width:56px;height:56px;margin:0 auto 13px;border-radius:17px;background:#fff7ed;color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:25px"><i class="fa-solid fa-triangle-exclamation"></i></div><h3 id="deDeletedCourseTitle" style="margin:0 0 8px;color:#111827;font-size:19px;font-weight:900">Course Not Available</h3><p style="margin:0 0 15px;color:#64748b;font-size:13px;line-height:1.55"><strong style="color:#334155">${esc(title)}</strong> has been removed from the course catalog by the Admin. You can no longer open its content.</p><div style="padding:12px 14px;border:1px solid #fed7aa;background:#fff7ed;border-radius:13px;text-align:left;margin-bottom:17px"><div style="font-size:11px;color:#9a3412;font-weight:800;text-transform:uppercase;letter-spacing:.4px;margin-bottom:4px">Your Course Expiry</div><div style="font-size:15px;color:#7c2d12;font-weight:900">${courseDateLabel(expiry)}</div></div><p style="margin:0 0 17px;color:#64748b;font-size:12px;line-height:1.45">Remove this unavailable course from your Home Screen's Unlock Courses list?</p><div style="display:flex;gap:10px"><button type="button" id="deDeletedCourseKeep" style="flex:1;min-height:45px;border:1px solid #dbe3ee;border-radius:12px;background:#fff;color:#334155;font-weight:800">Close</button><button type="button" id="deDeletedCourseRemove" style="flex:1;min-height:45px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-weight:900"><i class="fa-solid fa-trash-can"></i> Remove</button></div></div>`;
 document.body.appendChild(modal);
 const close=()=>{modal.remove();const reader=document.getElementById('deCourseShell');if(reader&&reader.classList.contains('de-open')&&typeof window.closeIntegratedCourseReader==='function')window.closeIntegratedCourseReader();};
 modal.querySelector('#deDeletedCourseKeep').addEventListener('click',close);
 modal.addEventListener('click',e=>{if(e.target===modal)close();});
 modal.querySelector('#deDeletedCourseRemove').addEventListener('click',()=>{saveHiddenDeletedHomeCourse(courseId);close();renderApprovedHomeCourses(latestApprovedHomeCourses);});
}
window.__deShowDeletedPurchasedCourseWarning = showDeletedPurchasedCourseWarning;
function isAdminPausedCourse(record){
 const status=String(record?.status??record?.courseStatus??record?.publicationStatus??'').trim().toLowerCase().replace(/[ _]+/g,'-');
 return ['paused','pause','on-hold','hold','temporarily-paused','temporarily-suspended','suspended','maintenance','admin-paused'].includes(status) || record?.paused===true || record?.isPaused===true || record?.temporarilyUnavailable===true;
}
function showAdminPausedCourseNotice(courseId,record){
 const old=document.getElementById('deAdminPausedCourseNotice');if(old)old.remove();
 const title=courseDisplayName(courseId,record||{});
 const overlay=document.createElement('div');overlay.id='deAdminPausedCourseNotice';
 overlay.style.cssText='position:fixed;inset:0;z-index:2147483001;background:rgba(15,23,42,.62);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;';
 overlay.innerHTML=`<div role="dialog" aria-modal="true" style="width:min(100%,430px);background:#fff;border-radius:22px;padding:27px 22px;box-shadow:0 24px 70px rgba(15,23,42,.3);text-align:center"><div style="width:62px;height:62px;margin:0 auto 15px;border-radius:20px;background:#fff7ed;color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:27px"><i class="fa-solid fa-pause"></i></div><div style="font-size:11px;letter-spacing:1.2px;font-weight:900;color:#ea580c;text-transform:uppercase;margin-bottom:7px">Temporarily Unavailable</div><h3 style="margin:0 0 9px;color:#111827;font-size:20px;font-weight:900">${esc(title)}</h3><p style="margin:0 0 19px;color:#475569;font-size:14px;line-height:1.65">The admin has temporarily paused this course. Please check back later. Your course access and purchase record remain safe.</p><button type="button" id="deAdminPausedClose" style="width:100%;min-height:46px;border:0;border-radius:13px;background:#2563eb;color:#fff;font-weight:900">Okay, Got It</button></div>`;
 document.body.appendChild(overlay);const close=()=>overlay.remove();overlay.querySelector('#deAdminPausedClose').addEventListener('click',close);overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
}

async function handleApprovedHomeCourseOpen(courseId,accessData){
 // Resolve the student's own access record even when this click did not originate
 // from the Home Unlock Courses list (for example, the Course Details > View button).
 let savedAccess=accessData||latestApprovedHomeCourses?.[String(courseId)]||null;
 if(!savedAccess){try{savedAccess=await accessValue(String(courseId));}catch(err){console.warn('[Diploma Engineers] Could not read course access before opening:',err);}}
 const removed=await isCourseRemovedFromCatalog(courseId);
 if(removed===true && savedAccess && hasCourseAccess(savedAccess,courseId)){
   showDeletedPurchasedCourseWarning(courseId,savedAccess);
   return;
 }
 if(removed===false && typeof window.__deGetCourseCatalogRecord==='function'){
   try{const catalogRecord=await window.__deGetCourseCatalogRecord(String(courseId));if(isAdminPausedCourse(catalogRecord)){showAdminPausedCourseNotice(courseId,catalogRecord);return;}}
   catch(err){console.warn('[Diploma Engineers] Could not check temporary course pause:',err);}
 }
 openCourse(courseId);
}
// Shared entry point for every Course Details / View / Explore route.
window.deHandleDeletedPurchasedCourseOpen=handleApprovedHomeCourseOpen;
function courseDisplayName(courseId,data){
const raw=(data&&typeof data==='object')?(data.courseName||data.name||data.title||''):'';
if(raw)return String(raw);
if(courseNames[courseId])return courseNames[courseId];
return String(courseId||'Course').replace(/[-_]+/g,' ').replace(/\b\w/g,m=>m.toUpperCase());
}

function renderApprovedHomeCourses(accessData){
const card=document.getElementById('homeUnlockCard');
if(!card)return;
const source=(accessData&&typeof accessData==='object')?accessData:{};
const hidden=hiddenDeletedHomeCourseIds();
const approved=Object.entries(source).filter(([id,d])=>{
 if(!id||hidden.has(String(id))||!hasCourseAccess(d,id))return false;
 // Expired approvals must disappear completely from the Home Unlock Courses card.
 const validity=courseExpiryInfo(d,id,currentUid);
 return !(validity.expiresAt && Date.now()>=validity.expiresAt);
}).map(([courseId,d])=>({courseId,data:d}));
if(!approved.length){restoreHomeUnlockCard();return;}
card.classList.add('has-approved-courses');
card.onclick=null;
card.innerHTML='<div class=\"content\" style=\"width:100%\"><div class=\"approved-home-title\"><i class=\"fas fa-circle-check\" style=\"color:#16a34a\"></i> Unlock Courses 🚀</div><div class=\"approved-home-subtitle\">Your purchased courses are ready. Open any course below.</div><div class=\"approved-home-list\" id=\"approvedHomeCourseList\"></div></div>';
const list=card.querySelector('#approvedHomeCourseList');
approved.forEach(({courseId,data})=>{
const item=document.createElement('div');
item.className='approved-home-course';
const title=courseDisplayName(courseId,data);
item.innerHTML=`<div class=\"approved-home-course-info\"><span class=\"approved-home-course-name\">${esc(title)}</span><span class=\"approved-home-course-status\"><i class=\"fa-solid fa-circle-check\"></i> PURCHASE VERIFIED • FULL ACCESS</span></div><button class=\"approved-home-course-open\" type=\"button\"><i class=\"fa-solid fa-play\"></i> OPEN COURSE</button>`;
item.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();handleApprovedHomeCourseOpen(courseId,data);});
list.appendChild(item);
});
}

async function loadApprovedHomeCourses(){
if(!db||!currentUid)return;
if(homeAccessUnsub){homeAccessUnsub();homeAccessUnsub=null;}
const accessRef=ref(db,`courseAccess/${currentUid}`);
const refresh=async()=>{
try{
const accessSnap=await get(accessRef);
const merged={};
if(accessSnap.exists()){const a=accessSnap.val()||{};Object.entries(a).forEach(([id,d])=>{if(hasCourseAccess(d,id))merged[id]=d;});}
// Automatically prune expired courses and courses removed from Admin Panel catalog.
// A catalog read error is treated as unknown, not as deletion, to avoid hiding valid courses offline.
for(const [courseId,record] of Object.entries(merged)){
 const validity=courseExpiryInfo(record,courseId,currentUid);
 if(validity.expiresAt && Date.now()>=validity.expiresAt){ delete merged[courseId]; continue; }
 const catalogState=await isCourseRemovedFromCatalog(courseId);
 if(catalogState!==false){ delete merged[courseId]; if(catalogState===true)saveHiddenDeletedHomeCourse(courseId); }
}
console.log('[Diploma Engineers] Home unlocked courses (active only):',merged);
latestApprovedHomeCourses=merged;
window.__deLatestApprovedHomeCourses = merged;
renderApprovedHomeCourses(merged);
}catch(err){console.error('[Diploma Engineers] Home course access error:',err);restoreHomeUnlockCard();}
};
await refresh();
homeAccessUnsub=onValue(accessRef,()=>refresh(),err=>console.error('[Diploma Engineers] courseAccess listener:',err));
if(!window.__deUnlockCoursesVisibilityRefreshBound){
 window.__deUnlockCoursesVisibilityRefreshBound=true;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&currentUid)loadApprovedHomeCourses();});
 window.addEventListener('focus',()=>{if(currentUid)loadApprovedHomeCourses();});
}
}
window.loadApprovedHomeCoursesExternal=loadApprovedHomeCourses;

window.openCoursePayment = openPayment;
window.openCourseReader = openCourse;

function showVerifyTick(){
  const o=document.getElementById('verifyTickOverlay');
  if(!o)return;
  o.style.display='grid'; o.setAttribute('aria-hidden','false');
  setTimeout(()=>{o.style.display='none';o.setAttribute('aria-hidden','true');},1050);
}
// Called by the admin catalog listener whenever published course cards are rendered.
window.refreshUploadedCourseCards=async function(){
  const grid=document.getElementById('adminUploadedCourseGrid');if(!grid)return;
  if(!currentUid)return;
  const ids=Object.keys(window.__deAdminCourseCatalog||{});
  for(const id of ids){try{await syncPaidCardState(id);}catch(e){console.warn('Uploaded course state refresh failed:',id,e);}}
  const cards=[...grid.querySelectorAll('[data-paid-course]')];
  const DAY=86400000;
  const fmtDate=ms=>ms?new Date(ms).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'';
  // Replace Buy with the expiry date only for courses approved and still valid for this signed-in student.
  for(const card of cards){
    const id=card.getAttribute('data-paid-course');
    const buy=card.querySelector('[data-admin-course-buy]');
    if(!buy)continue;
    try{
      const snap=await get(ref(db,`courseAccess/${currentUid}/${id}`));
      const v=snap.exists()?snap.val():null;
      const ok=!!v && isApproved(v,id);
      let approved=Number(v?.approvedAt??v?.approvalAt??v?.verifiedAt??v?.approvedOn??v?.grantedAt??v?.updatedAt??0)||0;
      let expiry=Number(v?.expiresAt??v?.expiryAt??v?.validUntil??v?.validityEnd??0)||0;
      if(!expiry&&approved)expiry=approved+210*DAY;
      if(!approved&&expiry)approved=expiry-210*DAY;
      const explore=card.querySelector('[data-admin-course-explore]');
      const validityNote=card.querySelector('[data-course-validity-note]');
      if(ok && expiry>Date.now()){
        buy.dataset.validityButton='true';buy.dataset.unlocked='true';buy.disabled=true;
        buy.style.display='none';
        buy.removeAttribute('title');
        if(explore) explore.style.display='inline-flex';
        if(validityNote){validityNote.hidden=false;validityNote.innerHTML='<i class="fa-regular fa-calendar-check"></i> Course valid till <strong>'+fmtDate(expiry)+'</strong>';validityNote.title=`Approved ${fmtDate(approved)} · Expires ${fmtDate(expiry)}`;}
        card.dataset.unlocked='true';
      }else{
        delete buy.dataset.validityButton;delete buy.dataset.unlocked;buy.disabled=false;buy.style.display='inline-flex';buy.removeAttribute('title');buy.style.cssText='';
        buy.innerHTML='<i class="fa-solid fa-qrcode"></i> Buy Course ₹'+getCoursePrice(id);
        buy.setAttribute('aria-label','Buy course');
        buy.onclick=e=>{e.preventDefault();e.stopPropagation();openPayment(id);};
        card.dataset.paidCourse=id;card.dataset.paidState='unpaid';
        if(explore) explore.style.display='inline-flex';
        if(validityNote){validityNote.hidden=true;validityNote.textContent='';}
        delete card.dataset.unlocked;
      }
    }catch(e){console.warn('Could not refresh course validity for',id,e);}
  }
  const unlocked=card=>card.dataset.unlocked==='true'||card.querySelector('[data-admin-course-buy]')?.dataset?.unlocked==='true';
  cards.sort((a,b)=>Number(unlocked(b))-Number(unlocked(a)));
  cards.forEach(card=>{const isOpen=unlocked(card);card.classList.toggle('de-course-is-unlocked',isOpen);const banner=card.querySelector('.de-firebase-course-banner');if(banner){let badge=banner.querySelector('.de-course-unlocked-badge');if(isOpen&&!badge){badge=document.createElement('span');badge.className='de-course-unlocked-badge';badge.innerHTML='<i class="fa-solid fa-circle-check"></i> UNLOCKED';banner.appendChild(badge);}else if(!isOpen&&badge)badge.remove();}grid.appendChild(card);});
};

function getCourseDisplayName(courseId){
 const card=getCourseCard(courseId);
 const title=card?.querySelector('[data-course-title],.course-title,h1,h2,h3,h4,.course-name,.card-title');
 return String(title?.textContent||card?.innerText||'').trim().split('\\n')[0].slice(0,180)||'Course';
}
function getCoursePrice(courseId){
 const card=getCourseCard(courseId);
 const raw=card?.dataset?.price||card?.getAttribute('data-price')||'99';
 const n=Number(String(raw).replace(/[^0-9.]/g,''));
 return Number.isFinite(n)&&n>0?n:99;
}
async function submitPurchase(){
 if(!currentUid||!currentCourse){showStatus('Please sign in to purchase this course.','err');return;}
 const user=auth2?.currentUser;
 let createdOrderId='';
 if(!user){showStatus('Your login session expired. Please sign in again.','err');return;}
 submitEl.disabled=true;submitEl.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Creating secure payment…';showStatus('Connecting to Cashfree…','warn');
 try{
   // Resolve the saved profile number before creating the order.
   const normalizeMobile=v=>{let n=String(v||'').replace(/[^0-9]/g,'');if(n.length===12&&n.startsWith('91'))n=n.slice(2);return /^[6-9][0-9]{9}$/.test(n)?n:'';};
   const profileSnap=await get(ref(db,`users/${user.uid}`));
   const saved=profileSnap.exists()?(profileSnap.val()||{}):{};
   let mobile=[saved.mobile,saved.phone,saved.mobileNumber,saved.phoneNumber,currentProfile.mobile,currentProfile.phone,user.phoneNumber].map(normalizeMobile).find(Boolean)||'';
   if(!mobile){
     const entered=window.prompt('Payment के लिए अपना 10 अंकों का मोबाइल नंबर दर्ज करें:','');
     if(entered===null){showStatus('Payment cancelled.','warn');submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';return;}
     mobile=normalizeMobile(entered);
     if(!mobile)throw new Error('Please enter a valid 10-digit Indian mobile number.');
   }
   if(saved.mobile!==mobile)await update(ref(db,`users/${user.uid}`),{mobile});
   currentProfile.mobile=mobile;
   const idToken=await user.getIdToken(true);
   const orderRes=await fetch('/api/create-order',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+idToken},body:JSON.stringify({
     courseId:String(currentCourse),couponCode:appliedCoupon?.code||'',returnPath:location.pathname,courseName:String(courseNames[currentCourse]||getCourseDisplayName(currentCourse)||'Diploma Engineers Course'),
     customer:{name:String(currentProfile.name||user.displayName||'Student'),email:String(currentProfile.email||user.email||''),phone:String(currentProfile.mobile||'')}
   })});
   const order=await orderRes.json().catch(()=>({}));
   if(!orderRes.ok||!order.payment_session_id||!order.order_id)throw new Error(order.error||order.message||'Could not create Cashfree order.');
   createdOrderId=String(order.order_id);activeCashfreeOrderId=createdOrderId;
   try{sessionStorage.setItem('de_cashfree_pending_order_id',createdOrderId);}catch(e){}
   // Only display the amount returned by the trusted order API. Never derive
   // a discount or payable amount from browser-side coupon data.
   const serverAmount=Number(order.finalAmount??order.final_amount??order.payableAmount??order.payable_amount??order.amount??order.order_amount);
   if(!Number.isFinite(serverAmount)||serverAmount<1)throw new Error('The server did not return a valid payable amount. Please contact support.');
   if(appliedCoupon&&String(order.couponCode||'').trim().toUpperCase()!==appliedCoupon.code)throw new Error('The server could not match the applied coupon to this payment. Please apply the coupon again.');
   const serverOriginal=Number(order.originalAmount??currentOriginalPaymentAmount);
   if(Number.isFinite(serverOriginal)&&serverOriginal>=serverAmount)currentOriginalPaymentAmount=serverOriginal;
   currentPaymentAmount=serverAmount;
   updatePaymentPriceDisplay(serverAmount);
   if(appliedCoupon)couponStatus('Coupon verified ✓ Final payable amount charged by Cashfree: ₹'+serverAmount.toLocaleString('en-IN',{maximumFractionDigits:2})+'.','ok');
   if(!window.Cashfree){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://sdk.cashfree.com/js/v3/cashfree.js';sc.onload=resolve;sc.onerror=()=>reject(new Error('Cashfree checkout library failed to load'));document.head.appendChild(sc);});}
   const cashfree=window.Cashfree({mode:order.environment==='production'?'production':'sandbox'});
   showStatus('Opening secure Cashfree checkout…','ok');
   // Keep Cashfree checkout embedded as an in-page modal on every device.
   // This avoids navigating away from the app to a separate hosted checkout page.
   const checkoutResult=await cashfree.checkout({paymentSessionId:order.payment_session_id,redirectTarget:'_modal'});
   if(checkoutResult?.redirect){showStatus('Cashfree checkout opened. Return to the app after completing or leaving payment.','warn');return;}
   if(checkoutResult?.error){
     const checkoutError=checkoutResult.error;
     const errorText=String(checkoutError.code||'')+' '+String(checkoutError.message||checkoutError.type||'');
     if(/cancel|closed|close|dismiss|abort|user.?drop/i.test(errorText)){
       if(createdOrderId)await verifyCashfreeReturn(createdOrderId).catch(err=>console.warn('[Cashfree cancel reconciliation]',err));
       showStatus('');
       closePayment();
       submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
       return;
     }
     throw new Error(checkoutError.message||'Payment failed. Please try again.');
   }
   // The checkout promise can resolve without paymentDetails when the student
   // dismisses the modal. Always reconcile this order with Cashfree; only PAID
   // can unlock access, while ACTIVE/FAILED/USER_DROPPED leaves Buy available.
   showStatus('Checking payment status…','warn');
   await verifyCashfreeReturn(order.order_id);
   submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 }catch(e){
   console.error('[Cashfree checkout]',e);
   if(createdOrderId){try{await verifyCashfreeReturn(createdOrderId);}catch(reconcileError){console.warn('[Cashfree failed checkout reconciliation]',reconcileError);}}
   const errorText=String(e?.code||'')+' '+String(e?.message||e||'');
   if(/cancel|closed|close|dismiss|abort|user.?drop/i.test(errorText)){
     showStatus('');closePayment();
   }else{
     showStatus('Payment failed: '+(e.message||'Please try again.'),'err');
   }
   submitEl.disabled=false;submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 }
}
// Cashfree hosted checkout replaces the old manual UPI/UTR flow.
submitEl.addEventListener('click',submitPurchase);document.getElementById('applyCouponBtn')?.addEventListener('click',applyPaymentCoupon);document.getElementById('paymentCouponCode')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyPaymentCoupon();}});
document.getElementById('paymentClose').addEventListener('click',closePayment);
overlay.addEventListener('click',e=>{if(e.target===overlay)closePayment();});
document.getElementById('paymentCouponCode')?.addEventListener('input',()=>{
 const value=String(document.getElementById('paymentCouponCode')?.value||'').trim().toUpperCase();
 if(appliedCoupon&&value!==appliedCoupon.code)restoreCoursePaymentPrice('Apply the new coupon to update the payable amount.','info');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePayment();});
document.querySelector('#notesPage .grid-2')?.addEventListener('click',e=>{
 const card=e.target.closest('.card-box');if(!card)return;
 const call=card.getAttribute('onclick')||'';let key=(call.match(/navigateTo\(['\"]([^'\"]+)['\"]\)/)||[])[1];
 if(!key){const label=card.querySelector('p')?.textContent||'';key=Object.keys(branchMap).find(k=>norm(branchMap[k].name)===norm(label));}
 if(key&&branchMap[key]&&!hasBranchData(key)){e.preventDefault();e.stopImmediatePropagation();window.showComingSoonBranch?.(branchMap[key].name);}
},true);
const originalNavigate=window.navigateTo;window.navigateTo=async function(pageId){if(paidCourseIds.includes(pageId)){if(!currentUid){alert('Please login first.');return;}const access=await accessValue(pageId).catch(()=>null);if(isApproved(access))return originalNavigate.apply(this,arguments);return openPayment(pageId);}return originalNavigate.apply(this,arguments);};
const existingApps=getApps(),existingApp=existingApps[0];if(existingApp){db=getDatabase(existingApp);auth2=getAuth(existingApp);onAuthStateChanged(auth2,user=>{if(user)loadProfile(user);else{currentUid=null;if(homeAccessUnsub){homeAccessUnsub();homeAccessUnsub=null;}restoreHomeUnlockCard();}});}
async function verifyCashfreeReturn(checkoutOrderId){
 if(cashfreeReturnCheckInFlight)return;
 const params=new URLSearchParams(location.search);
 let savedOrderId='';try{savedOrderId=sessionStorage.getItem('de_cashfree_pending_order_id')||'';}catch(e){}
 const orderId=(typeof checkoutOrderId==='string'&&checkoutOrderId)||params.get('order_id')||savedOrderId;
 if(!orderId)return;
 cashfreeReturnCheckInFlight=true;
 const cleanUrl=()=>{params.delete('order_id');const q=params.toString();history.replaceState({},'',location.pathname+(q?'?'+q:'')+location.hash);};
 const clearSavedOrder=()=>{activeCashfreeOrderId='';try{sessionStorage.removeItem('de_cashfree_pending_order_id');}catch(e){}};
 const waitForAuth=async()=>{for(let i=0;i<40&&!auth2?.currentUser;i++)await new Promise(r=>setTimeout(r,250));return auth2?.currentUser||null;};
 try{
  const user=await waitForAuth();if(!user){showStatus('Please sign in again to confirm your payment.','warn');return;}
  const token=await user.getIdToken(true);
  const res=await fetch('/api/verify-payment',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({orderId})});
  const result=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(result.error||'Payment verification is pending.');
  const status=String(result.status||'').toUpperCase();
  if(result.paid&&result.unlocked){
    const cid=String(result.courseId||'');
    if(cid){setPaidCardState(cid,'approved');await loadApprovedHomeCourses();window.refreshUploadedCourseCards?.();showVerifyTick();alert('Payment successful! Your course is now unlocked.');}
    clearSavedOrder();
  }else if(['FAILED','CANCELLED','CANCELED','USER_DROPPED','EXPIRED','CANCELLED_BY_USER','TERMINATED'].includes(status)){
    closePayment();clearSavedOrder();
    alert('Payment was not completed. No course access was granted. You can try the payment again.');
  }else if(status==='PENDING'||status==='ACTIVE'||status==='NOT_ATTEMPTED'||status===''){
    // An order that Cashfree has not marked PAID is not a student purchase.
    // The backend removes any legacy pending UTR/tracking row and leaves Buy enabled.
    closePayment();clearSavedOrder();
  }else{
    closePayment();clearSavedOrder();
  }
  cleanUrl();
 }catch(e){console.error('[Cashfree return verification]',e);alert('Payment status could not be confirmed yet: '+e.message+'. Please try again from Courses.');}
 finally{cashfreeReturnCheckInFlight=false;}
}
if(location.search.includes('order_id=') || (()=>{try{return !!sessionStorage.getItem('de_cashfree_pending_order_id');}catch(e){return false;}})()){setTimeout(()=>verifyCashfreeReturn(),800);}
// Cashfree's mobile hosted checkout can replace this page. When the student
// returns with the browser Back button, reset the checkout UI and do not show
// any pending-payment/tracking state. Successful returns are verified above.
window.addEventListener('pageshow',()=>{
 submitEl.disabled=false;
 submitEl.innerHTML='<i class="fa-solid fa-lock"></i> Pay Securely with Cashfree';
 const hasReturnOrder=new URLSearchParams(location.search).has('order_id');
 let saved='';try{saved=sessionStorage.getItem('de_cashfree_pending_order_id')||'';}catch(e){}
 if(hasReturnOrder||saved){setTimeout(()=>verifyCashfreeReturn(),250);return;}
 showStatus('');
 if(overlay.getAttribute('aria-hidden')==='false')closePayment();
});



// Course cards are loaded dynamically. Re-apply the same purchase state whenever
// the Course Section is rendered/refreshed, without changing the existing fetch flow.
let courseCardsTimer=null;
const courseCardsObserver=new MutationObserver(mutations=>{
  if(!currentUid)return;
  const addedCourseCard=mutations.some(m=>Array.from(m.addedNodes).some(n=>n.nodeType===1 && (n.matches?.('.course-card') || n.querySelector?.('.course-card'))));
  if(!addedCourseCard)return;
  clearTimeout(courseCardsTimer);
  courseCardsTimer=setTimeout(()=>applyPaidCards(),120);
});
const coursePageRoot=document.getElementById('coursePage');
if(coursePageRoot)courseCardsObserver.observe(coursePageRoot,{childList:true,subtree:true});


}
await runModule2();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  let activeCourseFilter = 'all';\n  window.__deBranchQuickFilter = '';\n\n  function courseMatchesFilter(card, filter){\n    if(filter === 'all') return true;\n    const text = (card.dataset.courseSearch || '').toLowerCase();\n    if(filter === 'year2') return text.includes('year 2') || text.includes('2nd');\n    if(filter === 'year3') return text.includes('year 3') || text.includes('3rd');\n    return text.includes(filter);\n  }\n\n  function applyCourseFilters(){\n    const input = document.getElementById('courseSearchInput');\n    const query = (input ? input.value : '').trim().toLowerCase();\n    const cards = document.querySelectorAll('#coursePage .course-card');\n    let visible = 0;\n\n    cards.forEach(card=>{\n      const text = (card.dataset.courseSearch || card.textContent || '').toLowerCase();\n      const quickBranch = String(window.__deBranchQuickFilter || '').toLowerCase();\n      const branchQuickMatch = !quickBranch || text.includes(quickBranch) || /common branch|common course|all branches/.test(text);\n      const okSearch = !query || text.includes(query) || (quickBranch && branchQuickMatch);\n      const okFilter = courseMatchesFilter(card, activeCourseFilter);\n      const show = okSearch && okFilter && branchQuickMatch;\n      card.classList.toggle('course-hidden', !show);\n      if(show) visible++;\n    });\n\n    const empty = document.getElementById('courseNoResults');\n    if(empty) empty.classList.toggle('show', visible === 0);\n  }\n\n  window.toggleCourseFilters = function(){\n    const panel = document.getElementById('courseFilterPanel');\n    const btn = document.getElementById('courseFilterBtn');\n    if(!panel || !btn) return;\n    panel.classList.toggle('show');\n    btn.classList.toggle('active', panel.classList.contains('show'));\n  };\n\n  document.addEventListener('DOMContentLoaded', function(){\n    const input = document.getElementById('courseSearchInput');\n    if(input) input.addEventListener('input', applyCourseFilters);\n\n    document.querySelectorAll('.course-filter-chip').forEach(chip=>{\n      chip.addEventListener('click', function(){\n        document.querySelectorAll('.course-filter-chip').forEach(x=>x.classList.remove('active'));\n        this.classList.add('active');\n        activeCourseFilter = this.dataset.filter || 'all';\n        applyCourseFilters();\n      });\n    });\n\n    applyCourseFilters();\n  });\n\n  // Re-apply after the app navigates back to Course Page.\n  const oldNavigateTo = window.navigateTo;\n  if(typeof oldNavigateTo === 'function'){\n    window.navigateTo = function(target){\n      const result = oldNavigateTo.apply(this, arguments);\n      if(target === 'coursePage') setTimeout(applyCourseFilters, 30);\n      return result;\n    };\n  }\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\nwindow.playPaymentSuccessSound=function(){const a=document.getElementById('paymentSuccessSound');if(!a)return;try{a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}};\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  function initHomeBannerSlider(){\n    const slider=document.getElementById('homeBannerSlider');\n    const track=document.getElementById('homeBannerTrack');\n    if(!slider||!track||slider.dataset.sliderReady==='1') return;\n    const slides=Array.from(track.querySelectorAll('.banner-slide'));\n    const dots=Array.from(document.querySelectorAll('#homeBannerDots .banner-dot'));\n    if(slides.length<2) return;\n    slider.dataset.sliderReady='1';\n    let index=0, timer=null, startX=0, deltaX=0;\n    function show(next){\n      index=(next+slides.length)%slides.length;\n      track.style.transform='translateX(-'+(index*100)+'%)';\n      dots.forEach((d,i)=>d.classList.toggle('active',i===index));\n    }\n    function start(){stop();timer=setInterval(()=>show(index+1),4000);}\n    function stop(){if(timer){clearInterval(timer);timer=null;}}\n    dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);start();}));\n    slider.addEventListener('mouseenter',stop);\n    slider.addEventListener('mouseleave',start);\n    slider.addEventListener('touchstart',e=>{stop();startX=e.touches[0].clientX;deltaX=0;},{passive:true});\n    slider.addEventListener('touchmove',e=>{deltaX=e.touches[0].clientX-startX;},{passive:true});\n    slider.addEventListener('touchend',()=>{if(Math.abs(deltaX)>45)show(index+(deltaX<0?1:-1));start();},{passive:true});\n    show(0);start();\n  }\n  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHomeBannerSlider);\n  else initHomeBannerSlider();\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n/* =========================================================\n   QR PAYMENT MODAL: KEEP USER ON CURRENT COURSE PAGE\n   Opening QR adds a temporary history state. Browser/Android\n   Back closes only the QR card; it does NOT leave the course page.\n========================================================= */\n(function(){\n  const overlay = document.getElementById('paymentOverlay');\n  if(!overlay) return;\n\n  let paymentHistoryState = false;\n  let previousHistoryState = null;\n  let previousUrl = window.location.href;\n  let closingByBack = false;\n\n  function isOpen(){\n    return overlay.getAttribute('aria-hidden') === 'false' ||\n           getComputedStyle(overlay).display !== 'none';\n  }\n\n  function addPaymentHistory(){\n    if(paymentHistoryState || !isOpen()) return;\n    previousHistoryState = history.state;\n    previousUrl = window.location.href;\n    history.pushState({\n      ...(history.state || {}),\n      __coursePaymentModal: true\n    }, '', window.location.href);\n    paymentHistoryState = true;\n  }\n\n  function removePaymentHistory(){\n    if(!paymentHistoryState) return;\n    paymentHistoryState = false;\n    try{\n      history.replaceState(previousHistoryState, '', previousUrl);\n    }catch(e){}\n    previousHistoryState = null;\n  }\n\n  function closePaymentOnly(){\n    const btn = document.getElementById('paymentClose');\n    if(btn) btn.click();\n    else {\n      overlay.style.display='none';\n      overlay.setAttribute('aria-hidden','true');\n    }\n  }\n\n  /* App's own Back button: QR open = close QR, stay on this page. */\n  const oldGoBack = window.goBack;\n  window.goBack = function(){\n    if(isOpen()){\n      closePaymentOnly();\n      removePaymentHistory();\n      return;\n    }\n    if(typeof oldGoBack === 'function') return oldGoBack.apply(this, arguments);\n  };\n\n  /* Detect the existing payment modal opening without changing the\n     existing Firebase/payment code. */\n  const observer = new MutationObserver(function(){\n    if(isOpen()) addPaymentHistory();\n  });\n  observer.observe(overlay, {attributes:true, attributeFilter:['aria-hidden','style','class']});\n\n  /* Browser / Android system Back while QR is open. */\n  window.addEventListener('popstate', function(e){\n    if(paymentHistoryState){\n      paymentHistoryState = false;\n      closingByBack = true;\n      previousHistoryState = null;\n      if(isOpen()) closePaymentOnly();\n      setTimeout(()=>{ closingByBack=false; },0);\n      e.stopImmediatePropagation();\n    }\n  }, true);\n\n  /* X button / normal close removes only the temporary modal history entry. */\n  const closeBtn = document.getElementById('paymentClose');\n  if(closeBtn){\n    closeBtn.addEventListener('click', function(){\n      if(!closingByBack) removePaymentHistory();\n    }, true);\n  }\n\n  /* If payment is submitted/approved and the app closes the modal itself,\n     remove the temporary history state so Back goes to the real previous page. */\n  const closeObserver = new MutationObserver(function(){\n    if(!isOpen() && paymentHistoryState && !closingByBack){\n      removePaymentHistory();\n    }\n  });\n  closeObserver.observe(overlay, {attributes:true, attributeFilter:['aria-hidden','style','class']});\n})();\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule7() {
const {initializeApp, getApps} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase, ref, onValue, get, set} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const {getAuth} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");const appTeamFirebaseConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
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



/* Home blog section removed by request. */


}
await runModule7();

(()=>{
const s=document.createElement('script');
s.textContent="\n/* Open the test runner inside this same app.html file. */\nwindow.__pendingTestId = \"\";\nwindow.openEmbeddedTest = function(testId){\n  if(!testId) return;\n  window.__pendingTestId = String(testId);\n  if(typeof window.navigateTo === \"function\") window.navigateTo(\"testRunnerPage\");\n};\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule9() {
const {getApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase, ref, get} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");(function(){
  let deTsTests=[];
  let deTsLoaded=false;
  let deTsLoading=false;

  const $=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");

  function fillSelect(id, values){
    const el=$(id); if(!el) return;
    const old=el.value;
    const unique=[...new Set(values.filter(Boolean).map(String))].sort((a,b)=>a.localeCompare(b));
    const label=id==="deTsBranch"?"Branches":id==="deTsSemester"?"Semesters":"Subjects";
    el.innerHTML='<option value="">All '+label+'</option>'+unique.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");
    if(unique.includes(old)) el.value=old;
  }

  function formatDate(v){
    if(!v) return "";
    const n=Number(v);
    const d=new Date(Number.isFinite(n)?n:v);
    return isNaN(d.getTime())?"":d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
  }

  let deTsPath=[];
  let deTsCourseFilter=null;
  let deTsBranchFilter="";
  const folderIcon=["fa-code-branch","fa-layer-group","fa-book-open","fa-folder-open"];
  function deTsNorm(v){return String(v??'').toLowerCase().replace(/[^a-z0-9]/g,'')}
  function deTsMatch(actual,wanted){if(!wanted||/^(all|allsemesters?)$/i.test(deTsNorm(wanted)))return true;const a=deTsNorm(actual),w=deTsNorm(wanted);if(w==='common'&&(/^(allbranches|allbranch|common|all)$/.test(a)||a.startsWith('allbranches')))return true;return !!a&&!!w&&(a===w||a.includes(w)||w.includes(a))}
  function renderTestCards(current){
    return current.map(t=>{const id=t.id||"",count=Number(t.questionCount||t.questions?.length||0),total=(Number(t.marksPerQuestion)||0)*count;return `<article class="de-ts-card"><div class="de-ts-badges"><span class="de-ts-badge green">PUBLISHED</span></div><h2>${esc(t.title||"Untitled Test")}</h2><div class="de-ts-meta">${esc(t.subject||"")} · ${esc(t.topic||t.folderName||"")} · ${esc(t.semester||"")}</div><div class="de-ts-desc">${esc(t.description||"Practice this test and check your score instantly.")}</div><div class="de-ts-info"><span><i class="fa-regular fa-circle-question"></i> ${count} Q</span><span><i class="fa-regular fa-clock"></i> ${Number(t.durationMinutes)||0} min</span><span><i class="fa-solid fa-star"></i> ${total} marks</span><span>Pass ${Number(t.passPercentage)||0}%</span></div><div class="de-ts-meta" style="margin-bottom:12px">Published ${esc(formatDate(t.publishedAt||t.createdAt))}</div><button type="button" class="de-ts-btn" data-test-id="${esc(id)}" onclick="openEmbeddedTest(this.dataset.testId)"><i class="fa-solid fa-play"></i> Start Test</button></article>`}).join("");
  }
  function fieldValue(t,key){
    if(key==="topic") return String(t.topic||t.unitName||t.unitTitle||t.unit||t.folderName||"Other Topics").trim();
    if(key==="branch") return String(t.branch||t.branchName||t.department||t.courseBranch||"").trim();
    if(key==="semester") return String(t.semester||t.semesterName||t.semesterNo||t.sem||"").trim();
    if(key==="subject") return String(t.subject||t.subjectName||t.paper||"").trim();
    return String(t[key]||"").trim();
  }
  function uniqueVals(items,key){
    return [...new Map(items.map(t=>fieldValue(t,key)).filter(Boolean).map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()].sort((a,b)=>a.localeCompare(b));
  }
  function folderCard(label,level,count){
    const icons=["fa-code-branch","fa-layer-group","fa-book-open","fa-folder-open"];
    return `<button type="button" class="de-ts-folder-card" data-folder-level="${level}" data-folder-value="${esc(label)}">
      <span class="de-ts-folder-icon"><i class="fa-solid ${icons[level]||"fa-folder"}"></i></span>
      <span class="de-ts-folder-label">${esc(label)}</span>
      <span class="de-ts-folder-count">${count} ${count===1?"item":"items"}</span>
      <i class="fa-solid fa-chevron-right de-ts-folder-arrow"></i></button>`;
  }
  function render(){
    const q=($("deTsSearch")?.value||"").trim().toLowerCase();
    // The folder keys are declared once below, after the branch filter is applied.
    const filtered=deTsTests.filter(t=>{
      const text=[t.title,t.folderName,t.branch,t.semester,t.subject,t.topic,t.description].join(" ").toLowerCase();
      const rawSem=fieldValue(t,"semester");
      const semNo=(String(rawSem).match(/\d+/)||[])[0];
      const branchValue=fieldValue(t,"branch");
      const isCommonBranch=/^(common|common branch|all branches|all branch|all)$/i.test(String(branchValue).trim());
      const isCommonFirstYear=isCommonBranch&&(semNo==="1"||semNo==="2");
      const matchesSearch=!q||text.includes(q)||(!!deTsBranchFilter&&deTsMatch(deTsBranchFilter,q)&&isCommonFirstYear);
      const matchesBranch=!deTsBranchFilter||deTsMatch(branchValue,deTsBranchFilter)||isCommonFirstYear;
      return matchesSearch&&matchesBranch;
    });
    const list=$("deTsList"); if(!list)return;
    if(!deTsLoaded){list.innerHTML='';return;}
    if(deTsCourseFilter){
      const branchTests=filtered.filter(t=>deTsMatch(fieldValue(t,"branch"),deTsCourseFilter.branch)&&deTsMatch(fieldValue(t,"semester"),deTsCourseFilter.semester));
      const allSubjects=[...new Map([...(window.__deCourseLinkedContext?.subjects||[]),...branchTests.map(t=>fieldValue(t,'subject'))].filter(Boolean).map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()].sort((a,b)=>a.localeCompare(b));
      const allMode=!deTsCourseFilter.subject||deTsNorm(deTsCourseFilter.subject)==='allsubjects';
      const matched=branchTests.filter(t=>allMode||deTsMatch(fieldValue(t,"subject"),deTsCourseFilter.subject));
      const topicOf=t=>String(t.topic||t.unitName||t.unitTitle||t.unit||t.folderName||'Other Units').trim()||'Other Units';
      const topics=[...new Set(matched.map(topicOf))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
      const topicMode=!allMode&&!!deTsCourseFilter.topic;
      if($("deTsBack"))$("deTsBack").style.display='inline-flex';
      if($("deTsBreadcrumb"))$("deTsBreadcrumb").textContent=[deTsCourseFilter.branch,deTsCourseFilter.semester,allMode?'Subjects':deTsCourseFilter.subject,deTsCourseFilter.topic||(!allMode?'Units':'')].filter(Boolean).join('  /  ');
      if($("deTsStats"))$("deTsStats").innerHTML=`<div class="de-ts-stat"><b>${allMode?allSubjects.length:(topicMode?matched.filter(t=>topicOf(t)===deTsCourseFilter.topic).length:topics.length)}</b> ${allMode?'Course Subjects':(topicMode?'Published Tests':'Units / Topics')}</div><div class="de-ts-stat"><b>${deTsTests.length}</b> Total Published Tests</div>`;
      if(allMode){
        list.innerHTML=allSubjects.length?`<div class="de-ts-folder-grid">${allSubjects.map(subject=>folderCard(subject,2,branchTests.filter(t=>deTsMatch(t.subject,subject)).length)).join('')}</div>`:'<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No subjects are listed in this course yet. Add subjects in Course Content.</p></div>';
        list.querySelectorAll('[data-folder-level="2"]').forEach(btn=>btn.addEventListener('click',()=>{
          deTsCourseFilter.subject=btn.dataset.folderValue;deTsCourseFilter.topic='';render();
          try{history.pushState({pageId:'testSeriesPage',__deTestCourseSubject:deTsCourseFilter.subject},'',location.href)}catch(e){}
        }));
      }else if(!topicMode){
        list.innerHTML=topics.length?`<div class="de-ts-folder-grid">${topics.map(topic=>folderCard(topic,3,matched.filter(t=>topicOf(t)===topic).length)).join('')}</div>`:'<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No unit folders found for '+esc(deTsCourseFilter.subject)+'. Publish tests with Unit / Topic names in Admin Panel.</p></div>';
        list.querySelectorAll('[data-folder-level="3"]').forEach(btn=>btn.addEventListener('click',()=>{
          deTsCourseFilter.topic=btn.dataset.folderValue;render();
          try{history.pushState({pageId:'testSeriesPage',__deTestCourseUnit:deTsCourseFilter.topic},'',location.href)}catch(e){}
        }));
      }else{
        const unitTests=matched.filter(t=>topicOf(t)===deTsCourseFilter.topic);
        list.innerHTML=unitTests.length?`<div class="de-ts-grid">${renderTestCards(unitTests)}</div>`:'<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No published tests found in this unit.</p></div>';
      }
      return;
    }
    const back=$("deTsBack"), crumb=$("deTsBreadcrumb");
    if(back) back.style.display=deTsPath.length?"inline-flex":"none";
    if(crumb) crumb.textContent=deTsPath.length?deTsPath.map(p=>p.value).join("  /  "):"All Branches";
    if($("deTsStats")) $("deTsStats").innerHTML=`<div class="de-ts-stat"><b>${deTsTests.length}</b> Published Tests</div><div class="de-ts-stat"><b>${filtered.length}</b> Matching Tests</div>`;
    const keys=deTsBranchFilter?["semester","subject","topic"]:["branch","semester","subject","topic"];
    const level=deTsPath.length, visualOffset=deTsBranchFilter?1:0;
    let current=filtered.filter(t=>deTsPath.every((p,i)=>deTsMatch(fieldValue(t,keys[i]),p.value)));
    if(level<keys.length){
      let vals=uniqueVals(current,keys[level]);
      if(q && level===0) vals=uniqueVals(filtered,keys[0]);
      if(!vals.length){list.innerHTML='<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No folders found.</p></div>';return;}
      list.innerHTML=`<div class="de-ts-folder-grid">${vals.map(v=>{
        const subset=current.filter(t=>deTsMatch(fieldValue(t,keys[level]),v));
        const nextCount=level===keys.length-1?subset.length:uniqueVals(subset,keys[level+1]).length;
        return folderCard(v,level+visualOffset,nextCount);
      }).join("")}</div>`;
      list.querySelectorAll("[data-folder-level]").forEach(btn=>btn.addEventListener("click",()=>{
        const l=Number(btn.dataset.folderLevel)-visualOffset, value=btn.dataset.folderValue;
        if(l<0)return;
        deTsPath=deTsPath.slice(0,l);deTsPath.push({key:keys[l],value});render();
        try{history.pushState({pageId:"testSeriesPage",__deTestFolderLevel:deTsPath.length},'',location.href)}catch(e){}
      }));
      return;
    }
    if(!current.length){list.innerHTML='<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No published tests found in this topic.</p></div>';return;}
    list.innerHTML=renderTestCards(current);
  }

  async function load(){
    if(deTsLoading) return;
    // Render the last successful list immediately; refresh from Firebase in background.
    // Keep this cache limited to the listing data and refresh it after each successful fetch.
    if(!deTsLoaded){
      try {
        const cached=localStorage.getItem("deTsPublishedListCacheV2");
        if(cached){
          const parsed=JSON.parse(cached);
          if(Array.isArray(parsed) && parsed.length){
            deTsTests=parsed; deTsLoaded=true;
            fillSelect("deTsBranch",deTsTests.map(t=>t.branch));
            fillSelect("deTsSemester",deTsTests.map(t=>t.semester));
            fillSelect("deTsSubject",deTsTests.map(t=>t.subject));
            render();
          }
        }
      } catch(cacheError) { console.warn("Test Series cache unavailable", cacheError); }
    }
    deTsLoading=true;
    try{
      /* Test Series is stored in the newsApp Firebase project. */
      let newsAppForTests;
      try { newsAppForTests = getApp("newsApp"); }
      catch (appError) { await new Promise(resolve => setTimeout(resolve, 250)); newsAppForTests = getApp("newsApp"); }
      const database=getDatabase(newsAppForTests);
      const snap=await get(ref(database,"testSeries"));
      const data=snap.val()||{};
      deTsTests=Object.entries(data)
        .map(([id,t])=>({...t,id}))
        .filter(t=>t.status==="published" && t.active!==false)
        .sort((a,b)=>(b.publishedAt||b.createdAt||0)-(a.publishedAt||a.createdAt||0));
      try { localStorage.setItem("deTsPublishedListCacheV2", JSON.stringify(deTsTests)); } catch(cacheError) { console.warn("Could not save Test Series cache",cacheError); }
      fillSelect("deTsBranch",deTsTests.map(t=>t.branch));
      fillSelect("deTsSemester",deTsTests.map(t=>t.semester));
      fillSelect("deTsSubject",deTsTests.map(t=>t.subject));
      deTsLoaded=true;
      render();
    }catch(e){
      console.error("Test Series load error:",e);
      const error=$("deTsErrorBox");
      if(error && !deTsLoaded){error.style.display="block";error.textContent="Test Series load नहीं हो सकी: "+(e.message||"Firebase error");}
      const list=$("deTsList");
      if(list && !deTsLoaded) list.innerHTML='<div class="de-ts-empty"><i class="fa-solid fa-triangle-exclamation"></i><p>Could not load data. Please check your connection and try again.</p><button type="button" class="de-ts-btn" onclick="window.initEmbeddedTestSeries&&window.initEmbeddedTestSeries()">Retry</button></div>';
    }finally{deTsLoading=false;}
  }

  function init(){
    const search=$("deTsSearch");
    if(search&&!search.dataset.tsBound){search.dataset.tsBound="1";search.addEventListener("input",render);}
    const back=$("deTsBack");
    if(back&&!back.dataset.tsBound){back.dataset.tsBound="1";back.addEventListener("click",()=>{window.deTsGoBack();});}
  }

  function loadWhenOpen(){
    init();
    const embedded=!!document.getElementById('deBranchInlineContent')?.contains(document.getElementById('testSeriesPage'));
    deTsBranchFilter=embedded?String(window.__deBranchQuickFilter||''):'';
    const search=$('deTsSearch');if(search)search.value='';
    load();render();
  }
  // Returns true when it handled a folder-level back action.
  window.__deTsPathHasFolder = function(){return deTsPath.length>0;};
  window.__deGetTestSeriesPath = function(){return deTsPath.map(p=>({key:String(p.key||''),value:String(p.value||'')}));};
  window.__deRestoreTestSeriesPath = async function(path){await load();deTsPath=Array.isArray(path)?path.map(p=>({key:String(p.key||''),value:String(p.value||'')})):[];render();return true;};
  window.deTsResetPath = function(){deTsPath.length=0;render();return true;};
  window.deTsResetEmbeddedRoot = function(){deTsCourseFilter=null;deTsPath.length=0;const search=$("deTsSearch");if(search)search.value="";render();return true;};
  window.deTsGoBack = function(){
    if(deTsCourseFilter){
       if(deTsCourseFilter.topic){deTsCourseFilter.topic='';render();return true;}
       if(deTsCourseFilter.subject&&deTsNorm(deTsCourseFilter.subject)!=='allsubjects'){deTsCourseFilter.subject='All Subjects';render();return true;}
       deTsCourseFilter=null;deTsPath.length=0;render();return true;
     }
    if(!deTsPath.length) return false;
    deTsPath.pop();
    render();
    const page=document.getElementById('testSeriesPage');
    if(page && page.classList.contains('active-page')) window.scrollTo({top:0,left:0,behavior:'smooth'});
    return true;
  };
  window.openCourseTestSeries=async function(branch,semester,subject,subjects){
    if(Array.isArray(subjects))window.__deCourseLinkedContext={...(window.__deCourseLinkedContext||{}),branch:String(branch||''),semester:String(semester||''),subjects:subjects.slice()};
    await load();deTsPath.length=0;deTsCourseFilter={branch:String(branch||''),semester:String(semester||''),subject:String(subject||'All Subjects'),topic:''};
    const search=$("deTsSearch");if(search)search.value='';render();
  };
  window.initEmbeddedTestSeries=loadWhenOpen;
  document.addEventListener("DOMContentLoaded",()=>{init();});
})();

}
await runModule9();

async function runModule10() {
const {getApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase, ref, get} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");(function(){
  let currentTestId="";
  let test=null, questions=[], currentIndex=0, answers={}, secondsLeft=0, timerInterval=null, submitted=false, runnerReady=false;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");

  function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function formatTime(sec){sec=Math.max(0,Number(sec)||0);return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0")}
  function showError(msg){clearInterval(timerInterval);if($('deTrLoading'))$('deTrLoading').style.display='none';if($('deTrApp'))$('deTrApp').style.display='none';const e=$('deTrError');if(e){e.textContent=msg;e.style.display='block'}}
  function resetRunnerUI(){
    clearInterval(timerInterval); timerInterval=null; test=null; questions=[]; currentIndex=0; answers={}; secondsLeft=0; submitted=false; window.__deLastResultPNG=null;
    $('deTrLoading').style.display='block'; $('deTrError').style.display='none'; $('deTrApp').style.display='none';
    $('deTrGate').style.display='block'; $('deTrContent').style.display='none'; $('deTrAgree').checked=false; $('deTrStartBtn').disabled=true;
    $('deTrQuestionCard').innerHTML=''; $('deTrResultCard').innerHTML=''; $('deTrResultCard').style.display='none'; $('deTrSubmitCard').style.display='block';
  }
  function bilingual(obj,enNames,hiNames,fallback=""){
    let en="",hi=""; for(const k of enNames)if(obj&&obj[k]!=null&&String(obj[k]).trim()){en=String(obj[k]);break} for(const k of hiNames)if(obj&&obj[k]!=null&&String(obj[k]).trim()){hi=String(obj[k]);break} if(!en&&!hi)en=fallback; return {en,hi};
  }
  function displayText(pair){if(pair.en&&pair.hi&&pair.en!==pair.hi)return `<span class="de-tr-bilingual-line">${esc(pair.en)}</span><span class="de-tr-bilingual-line de-tr-hindi">${esc(pair.hi)}</span>`;return esc(pair.en||pair.hi||"")}
  function questionPair(q){return bilingual(q,["questionEnglish","questionEn","englishQuestion"],["questionHindi","questionHi","hindiQuestion"],q.question||"")}
  function optionPair(q,index){
    const enKeys=[`option${index+1}English`,`option${index+1}En`],hiKeys=[`option${index+1}Hindi`,`option${index+1}Hi`];
    const p=bilingual(q,enKeys,hiKeys,""); if(p.en||p.hi)return p;
    const op=(q.options||[])[index]||""; if(typeof op==='object')return bilingual(op,["english","en"],["hindi","hi"],""); return {en:String(op),hi:""};
  }
  function instructionText(){
    const supplied=test?.instructionsEnglish||test?.instructionEnglish||test?.instructionsEn||"";
    if(String(supplied).trim()) return String(supplied);
    const mins=Number(test?.durationMinutes)||30, marks=Number(test?.marksPerQuestion)||1, neg=Number(test?.negativeMark)||0;
    return `1. Read each question carefully before selecting an answer.\n2. Total Questions: ${questions.length}.\n3. Test Duration: ${mins} minutes.\n4. Each correct answer carries ${marks} mark(s).\n5. Negative marking: ${neg} mark(s) for each wrong answer.\n6. You can use Previous and Next to review questions.\n7. You may review your answers before submitting the test.\n8. Click Submit Test after completing the test.\n9. The test will be submitted automatically when the timer reaches zero.`;
  }
  function renderGate(){
    $('deTrGateTitle').textContent=test?.title||'Test Instructions';
    $('deTrGateInstructions').textContent=instructionText();
    $('deTrAgree').checked=false; $('deTrStartBtn').disabled=true;
  }
  function renderMeta(){
    const total=questions.length, marks=(Number(test.marksPerQuestion)||1)*total;
    $('deTrMeta').innerHTML=`<span><i class="fa-solid fa-code-branch"></i> ${esc(test.branch||"")}</span><span><i class="fa-solid fa-layer-group"></i> ${esc(test.semester||"")}</span><span><i class="fa-solid fa-book"></i> ${esc(test.subject||"")}</span><span><i class="fa-solid fa-list-check"></i> ${total} Questions</span><span><i class="fa-regular fa-clock"></i> ${Number(test.durationMinutes)||0} min</span><span><i class="fa-solid fa-star"></i> ${marks} Marks</span><span><i class="fa-solid fa-minus"></i> ${Number(test.negativeMark)||0} Negative</span>`;
  }
  function updateProgress(){const answered=Object.keys(answers).length;$('deTrProgressText').textContent=`Question ${currentIndex+1} of ${questions.length}`;$('deTrAnsweredText').textContent=`${answered} Answered`;$('deTrProgressBar').style.width=(questions.length?((answered/questions.length)*100):0)+"%"}
  function renderQuestion(){
    if(submitted)return; const q=questions[currentIndex], letters=["A","B","C","D"], selected=answers[q.id]||"", qp=questionPair(q);
    $('deTrQuestionCard').innerHTML=`<div class="de-tr-qnumber">Question ${currentIndex+1} of ${questions.length}</div><div class="de-tr-question">${displayText(qp)}</div><div>${[0,1,2,3].map(i=>{const p=optionPair(q,i);return `<label class="de-tr-option ${selected===letters[i]?"selected":""}"><input type="radio" name="deTrAnswer" value="${letters[i]}" ${selected===letters[i]?"checked":""}><span class="de-tr-letter">${letters[i]})</span><span class="de-tr-option-text">${displayText(p)}</span></label>`}).join("")}</div><div class="de-tr-nav-actions"><button id="deTrPrev" type="button" class="de-tr-btn de-tr-light" ${currentIndex===0?"disabled":""}><i class="fa-solid fa-arrow-left"></i> Previous</button><button id="deTrNext" type="button" class="de-tr-btn de-tr-blue" ${currentIndex===questions.length-1?"disabled":""}>Next <i class="fa-solid fa-arrow-right"></i></button></div>`;
    document.querySelectorAll('input[name="deTrAnswer"]').forEach(input=>input.addEventListener("change",()=>{answers[q.id]=input.value;renderQuestion();updateProgress()}));
    $('deTrPrev').addEventListener('click',()=>{if(currentIndex>0){currentIndex--;renderQuestion();updateProgress();window.scrollTo({top:0,behavior:'smooth'})}});
    $('deTrNext').addEventListener('click',()=>{if(currentIndex<questions.length-1){currentIndex++;renderQuestion();updateProgress();window.scrollTo({top:0,behavior:'smooth'})}});
    updateProgress();
  }
  function startTimer(){
    secondsLeft=(Number(test.durationMinutes)||30)*60; const timer=document.getElementById('deTrTimer');
    if(timer){timer.innerHTML='<i class="fa-regular fa-clock"></i> <span>'+formatTime(secondsLeft)+'</span>';timer.classList.remove('de-tr-hidden')}
    clearInterval(timerInterval);timerInterval=setInterval(()=>{secondsLeft--;if(timer)timer.innerHTML='<i class="fa-regular fa-clock"></i> <span>'+formatTime(secondsLeft)+'</span>';if(timer&&secondsLeft<=60)timer.classList.add('warning');if(secondsLeft<=0){clearInterval(timerInterval);submitTest(true)}},1000);
  }
  function calculateResult(){let correct=0,wrong=0,unanswered=0;const marks=Number(test.marksPerQuestion)||1,negative=Number(test.negativeMark)||0;questions.forEach(q=>{const selected=answers[q.id];if(!selected)unanswered++;else if(selected===String(q.answer||"").toUpperCase())correct++;else wrong++});const score=(correct*marks)-(wrong*negative),maxMarks=questions.length*marks,percentage=maxMarks>0?(score/maxMarks)*100:0,pass=percentage>=(Number(test.passPercentage)||0);return{correct,wrong,unanswered,score,maxMarks,percentage,pass}}
  function renderReview(){
    const letters=["A","B","C","D"]; $('deTrReview').innerHTML=questions.map((q,i)=>{const selected=answers[q.id]||"Not Answered",correct=String(q.answer||"").toUpperCase(),isCorrect=selected===correct,qp=questionPair(q);return `<div class="de-tr-review-item ${isCorrect?'correct':selected==='Not Answered'?'':'wrong'}"><div class="de-tr-review-q">${i+1}. ${displayText(qp)}</div><div class="de-tr-review-line"><b>Your Answer:</b> ${esc(selected)}</div><div class="de-tr-review-line"><b>Correct Answer:</b> ${esc(correct)}</div><div style="margin-top:8px">${[0,1,2,3].map(j=>{const p=optionPair(q,j);return `<div style="font-size:12px;margin:4px 0;color:${letters[j]===correct?'#147442':letters[j]===selected&&selected!==correct?'#a91f2d':'#697386'}"><b>${letters[j]})</b> ${displayText(p)}</div>`}).join('')}</div></div>`}).join('');
  }
  function getPerformanceRank(percentage){
    const p=Number(percentage)||0;
    if(p>=90)return {label:"BEST",sub:"Outstanding Performance",icon:"fa-trophy"};
    if(p>=80)return {label:"EXCELLENT",sub:"Excellent Performance",icon:"fa-medal"};
    if(p>=70)return {label:"VERY GOOD",sub:"Very Good Performance",icon:"fa-star"};
    if(p>=60)return {label:"GOOD",sub:"Good Performance",icon:"fa-thumbs-up"};
    if(p>=40)return {label:"AVERAGE",sub:"Keep Improving",icon:"fa-chart-line"};
    return {label:"KEEP PRACTICING",sub:"Practice More & Improve",icon:"fa-dumbbell"};
  }
  function getStudentData(){
    const p=(typeof currentProfile==='object'&&currentProfile)||{};
    const u=(typeof auth!=='undefined'&&auth&&auth.currentUser)||null;
    // Some profile forms use different property names; accept the common aliases.
    const clean=(...values)=>String(values.find(v=>v!==undefined&&v!==null&&String(v).trim()!=='')||'').trim();
    let name=clean(p.name,p.fullName,p.displayName,p.studentName,p.userName,p.username,u?.displayName,u?.email?.split('@')[0],'Student');
    let branch=clean(p.branch,p.branchName,p.diplomaBranch,p.department,p.courseBranch,test?.branch,test?.branchName,'Diploma Student');
    const semester=clean(p.semester,p.currentSemester,p.semesterName,p.year,test?.semester,test?.year);
    const photo=clean(p.profilePic,p.profilePhoto,p.profileImage,p.photoURL,p.photoUrl,p.photo,p.image,p.avatar,p.avatarUrl,u?.photoURL);
    return {name:name||'Student',branch:branch||'Diploma Student',semester,photo};
  }
  async function hydrateStudentProfile(){
    try{
      const {db,ref,get,user}=await deLeaderboardFirebase();
      const snap=await get(ref(db,'users/'+user.uid));
      const saved=snap.exists()?(snap.val()||{}):{};
      const authUser=user;
      const merged={...(typeof currentProfile==='object'&&currentProfile||{}),...saved};
      merged.name=String(saved.name||saved.fullName||saved.displayName||saved.studentName||saved.userName||saved.username||merged.name||authUser.displayName||authUser.email?.split('@')[0]||'Student');
      merged.profilePic=String(saved.profilePic||saved.profilePhoto||saved.profileImage||saved.photoURL||saved.photoUrl||saved.photo||saved.image||saved.avatar||saved.avatarUrl||merged.profilePic||authUser.photoURL||'');
      merged.branch=String(saved.branch||saved.branchName||saved.diplomaBranch||saved.department||merged.branch||test?.branch||test?.branchName||'Diploma Student');
      merged.semester=String(saved.semester||saved.currentSemester||saved.semesterName||saved.year||merged.semester||test?.semester||test?.year||'');
      if(typeof currentProfile==='object'&&currentProfile) Object.assign(currentProfile,merged);
      const student=getStudentData();
      const nameEl=document.querySelector('#deTrResultCard .de-tr-student-info b');
      const subEl=document.querySelector('#deTrResultCard .de-tr-student-info span');
      const avatar=document.getElementById('deTrAvatarWrap');
      if(nameEl) nameEl.textContent=student.name;
      if(subEl) subEl.textContent=[student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student';
      if(avatar){
        if(student.photo){ avatar.classList.remove('de-tr-student-avatar-fallback'); avatar.innerHTML=`<img src="${esc(student.photo)}" alt="${esc(student.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" onerror="this.remove();this.parentElement.classList.add('de-tr-student-avatar-fallback');this.parentElement.textContent='${esc(initials(student.name))}'">`; }
        else { avatar.classList.add('de-tr-student-avatar-fallback'); avatar.textContent=initials(student.name); }
      }
      if(window.__deLastResultPNG){
        window.__deLastResultPNG.student=student;
        const result=window.__deLastResultPNG.r, rank=window.__deLastResultPNG.rank;
        if(result&&rank){ const fresh=await generateResultPNG(result,student,rank); if(fresh){window.__deLastResultPNG.dataUrl=fresh;const img=document.getElementById('deTrResultImage');if(img)img.src=fresh;} }
      }
    }catch(e){console.warn('Could not refresh student profile for Test Series:',e);}
  }
  function initials(name){return String(name||'DE').trim().split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'DE'}
  function escapeSvgText(value){return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')}
  function loadImageForCanvas(url){
    return new Promise(resolve=>{
      if(!url){resolve(null);return}
      const img=new Image(); img.crossOrigin='anonymous'; img.onload=()=>resolve(img); img.onerror=()=>resolve(null);
      img.src=url+(url.includes('?')?'&':'?')+'de_result='+Date.now();
    });
  }
  function roundedRect(ctx,x,y,w,h,r){const rr=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath()}
  function drawAvatar(ctx,img,name,x,y,size){
    ctx.save();ctx.beginPath();ctx.arc(x+size/2,y+size/2,size/2,0,Math.PI*2);ctx.clip();
    if(img){ctx.drawImage(img,x,y,size,size)}else{ctx.fillStyle='#eff6ff';ctx.fillRect(x,y,size,size);ctx.fillStyle='#1e40af';ctx.font='900 '+Math.round(size*.34)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(initials(name),x+size/2,y+size/2)}
    ctx.restore();ctx.strokeStyle='#dbeafe';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x+size/2,y+size/2,size/2-2,0,Math.PI*2);ctx.stroke();
  }
  async function generateResultPNG(r){
    const canvas=document.createElement('canvas');canvas.width=1400;canvas.height=900;const ctx=canvas.getContext('2d');
    const student=getStudentData(),rank=getPerformanceRank(r.percentage),title=String(test?.title||'Test Series'),date=new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
    ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,canvas.width,canvas.height);
    const grad=ctx.createLinearGradient(0,0,1400,0);grad.addColorStop(0,'#0F3B78');grad.addColorStop(1,'#2563eb');ctx.fillStyle=grad;ctx.fillRect(0,0,1400,165);
    const deLogo=await loadImageForCanvas('https://diplomaengineers.vercel.app/certificate%20logo.png');if(deLogo){const ratio=Math.min(390/deLogo.naturalWidth,132/deLogo.naturalHeight);const lw=deLogo.naturalWidth*ratio,lh=deLogo.naturalHeight*ratio;ctx.drawImage(deLogo,24,Math.max(8,(165-lh)/2),lw,lh)}ctx.fillStyle='#ffffff';ctx.font='600 20px Arial';ctx.textAlign='right';ctx.fillText('TEST RESULT',1350,72);ctx.font='500 16px Arial';ctx.fillText(date,1350,108);ctx.textAlign='left';
    roundedRect(ctx,60,195,1280,170,24);ctx.fillStyle='#ffffff';ctx.shadowColor='rgba(15,23,42,.08)';ctx.shadowBlur=18;ctx.shadowOffsetY=7;ctx.fill();ctx.shadowColor='transparent';
    const avatar=await loadImageForCanvas(student.photo);drawAvatar(ctx,avatar,student.name,88,230,100);
    ctx.fillStyle='#0F172A';ctx.font='900 28px Arial';ctx.textAlign='left';ctx.fillText(student.name,220,270);ctx.fillStyle='#64748B';ctx.font='600 17px Arial';ctx.fillText([student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student',220,302);
    ctx.fillStyle='#1e40af';ctx.font='900 21px Arial';ctx.fillText(title.slice(0,58),220,335);
    ctx.fillStyle=rank.label==='BEST'||rank.label==='EXCELLENT'?'#ecfdf5':rank.label==='GOOD'||rank.label==='VERY GOOD'?'#eff6ff':'#fff7ed';roundedRect(ctx,1040,228,245,102,18);ctx.fill();ctx.fillStyle='#0F172A';ctx.textAlign='center';ctx.font='900 28px Arial';ctx.fillText(rank.label,1162,270);ctx.fillStyle='#64748B';ctx.font='700 14px Arial';ctx.fillText(rank.sub,1162,298);ctx.textAlign='left';
    const boxes=[['SCORE',r.score.toFixed(2)+' / '+r.maxMarks],['PERCENTAGE',r.percentage.toFixed(1)+'%'],['CORRECT',String(r.correct)],['WRONG',String(r.wrong)],['UNANSWERED',String(r.unanswered)],['STATUS',r.pass?'PASSED':'NOT PASSED']];
    boxes.forEach((b,i)=>{const col=i%3,row=Math.floor(i/3),x=60+col*430,y=405+row*160;roundedRect(ctx,x,y,390,125,18);ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle='#e2e8f0';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#64748B';ctx.font='800 14px Arial';ctx.fillText(b[0],x+24,y+34);ctx.fillStyle=b[0]==='STATUS'?(r.pass?'#047857':'#b91c1c'):'#0F3B78';ctx.font='900 '+(b[0]==='STATUS'?30:34)+'px Arial';ctx.fillText(b[1],x+24,y+82)});
    ctx.textAlign='left';
    let dataUrl='';
    try{
      dataUrl=canvas.toDataURL('image/png');
    }catch(canvasError){
      /* Some profile-image hosts block canvas export through CORS. Rebuild without the photo so PNG generation never fails. */
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,canvas.width,canvas.height);
      const grad2=ctx.createLinearGradient(0,0,1400,0);grad2.addColorStop(0,'#0F3B78');grad2.addColorStop(1,'#2563eb');ctx.fillStyle=grad2;ctx.fillRect(0,0,1400,165);
      const deLogoFallback=await loadImageForCanvas('https://diplomaengineers.vercel.app/certificate%20logo.png');if(deLogoFallback){const ratio=Math.min(390/deLogoFallback.naturalWidth,132/deLogoFallback.naturalHeight);const lw=deLogoFallback.naturalWidth*ratio,lh=deLogoFallback.naturalHeight*ratio;ctx.drawImage(deLogoFallback,24,Math.max(8,(165-lh)/2),lw,lh)}ctx.fillStyle='#fff';ctx.font='600 20px Arial';ctx.textAlign='right';ctx.fillText('TEST RESULT',1350,72);ctx.font='500 16px Arial';ctx.fillText(date,1350,108);ctx.textAlign='left';
      roundedRect(ctx,60,195,1280,170,24);ctx.fillStyle='#fff';ctx.shadowColor='rgba(15,23,42,.08)';ctx.shadowBlur=18;ctx.shadowOffsetY=7;ctx.fill();ctx.shadowColor='transparent';
      drawAvatar(ctx,null,student.name,88,230,100);ctx.fillStyle='#0F172A';ctx.font='900 28px Arial';ctx.textAlign='left';ctx.fillText(student.name,220,270);ctx.fillStyle='#64748B';ctx.font='600 17px Arial';ctx.fillText([student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student',220,302);ctx.fillStyle='#1e40af';ctx.font='900 21px Arial';ctx.fillText(title.slice(0,58),220,335);
      ctx.fillStyle=rank.label==='BEST'||rank.label==='EXCELLENT'?'#ecfdf5':rank.label==='GOOD'||rank.label==='VERY GOOD'?'#eff6ff':'#fff7ed';roundedRect(ctx,1040,228,245,102,18);ctx.fill();ctx.fillStyle='#0F172A';ctx.textAlign='center';ctx.font='900 28px Arial';ctx.fillText(rank.label,1162,270);ctx.fillStyle='#64748B';ctx.font='700 14px Arial';ctx.fillText(rank.sub,1162,298);ctx.textAlign='left';
      boxes.forEach((b,i)=>{const col=i%3,row=Math.floor(i/3),x=60+col*430,y=405+row*160;roundedRect(ctx,x,y,390,125,18);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#e2e8f0';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#64748B';ctx.font='800 14px Arial';ctx.fillText(b[0],x+24,y+34);ctx.fillStyle=b[0]==='STATUS'?(r.pass?'#047857':'#b91c1c'):'#0F3B78';ctx.font='900 '+(b[0]==='STATUS'?30:34)+'px Arial';ctx.fillText(b[1],x+24,y+82)});
      ctx.textAlign='left';
      dataUrl=canvas.toDataURL('image/png');
    }
    window.__deLastResultPNG={dataUrl,student,r,rank,title};
    const imgEl=document.getElementById('deTrResultImage');if(imgEl)imgEl.src=dataUrl;
    return dataUrl;
  }
  function dataURLToFile(dataUrl,name){const parts=dataUrl.split(',');const mime=parts[0].match(/:(.*?);/)[1];const bin=atob(parts[1]);const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return new File([arr],name,{type:mime})}
  async function shareResultPNG(){
    const item=window.__deLastResultPNG;if(!item)return;
    const safe=item.student.name.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'student';
    const file=dataURLToFile(item.dataUrl,safe+'-test-result.png');
    if(navigator.share){
      try{if(!navigator.canShare||navigator.canShare({files:[file]})){await navigator.share({title:item.title+' Result',text:`${item.student.name} scored ${item.r.percentage.toFixed(1)}% in ${item.title}.`,files:[file]});return}await navigator.share({title:item.title+' Result',text:`${item.student.name} scored ${item.r.percentage.toFixed(1)}% in ${item.title}.`,files:[file]});return}catch(e){if(e?.name==='AbortError')return;}
    }
    downloadResultPNG();
    alert('Image sharing is not supported on this device/browser, so the PNG has been downloaded.');
  }
  function downloadResultPNG(){const item=window.__deLastResultPNG;if(!item)return;const safe=item.student.name.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'student';const a=document.createElement('a');a.href=item.dataUrl;a.download=safe+'-test-result.png';document.body.appendChild(a);a.click();a.remove()}
  async function copyResultText(){const item=window.__deLastResultPNG;if(!item)return;const txt=`Diploma Engineers Test Result\nStudent: ${item.student.name}\nTest: ${item.title}\nScore: ${item.r.score.toFixed(2)} / ${item.r.maxMarks}\nPercentage: ${item.r.percentage.toFixed(1)}%\nPerformance: ${item.rank.label}\nStatus: ${item.r.pass?'PASSED':'NOT PASSED'}`;try{await navigator.clipboard.writeText(txt);alert('Result details copied.')}catch(e){prompt('Copy Result Details:',txt)}}
  const DE_TEST_LOGO_URL = "https://anubhavfinance.wordpress.com/wp-content/uploads/2025/11/whatsapp-image-2025-11-26-at-01.09.43_629f0cdb.jpg";
  function deEscapeHtml(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  async function deLeaderboardFirebase(){
    const [{getApps},{getDatabase,ref,get,set},{getAuth}] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js'),
      import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js')
    ]);
    const apps=getApps();
    // Student login belongs to the DEFAULT Firebase project (diploma-app-9a378).
    // Keep leaderboard data in that same project so its auth token matches RTDB rules.
    const authApp=apps.find(a=>a.name==='[DEFAULT]')||apps[0];
    if(!authApp)throw new Error('Firebase app not initialized');
    const auth=getAuth(authApp),user=auth.currentUser;
    if(!user)throw new Error('Please sign in to save leaderboard results');
    return {db:getDatabase(authApp),ref,get,set,user};
  }
  async function saveSharedTestLeaderboard(payload){
    if(!payload.testId)return;
    const {db,ref,set,user}=await deLeaderboardFirebase();
    if(user.uid === DE_SPECIAL_ACCOUNT_UID) return; // This account is excluded from every leaderboard.
    const p=(typeof currentProfile==='object'&&currentProfile)||{};
    let savedProfile={};
    try{const ps=await get(ref(db,'users/'+user.uid));if(ps.exists())savedProfile=ps.val()||{};}catch(e){console.warn('Student profile lookup failed:',e);}
    const name=String(savedProfile.name||savedProfile.fullName||savedProfile.displayName||savedProfile.studentName||savedProfile.userName||savedProfile.username||payload.student.name||user.displayName||user.email?.split('@')[0]||'Student');
    const photo=String(savedProfile.profilePic||savedProfile.profilePhoto||savedProfile.profileImage||savedProfile.photoURL||savedProfile.photoUrl||savedProfile.photo||savedProfile.image||savedProfile.avatar||savedProfile.avatarUrl||payload.student.photo||p.profilePic||user.photoURL||'');
    const record={uid:user.uid,name,branch:String(savedProfile.branch||savedProfile.branchName||savedProfile.diplomaBranch||savedProfile.department||payload.student.branch||p.branch||test?.branch||test?.branchName||'Diploma Student'),semester:String(savedProfile.semester||savedProfile.currentSemester||payload.student.semester||p.semester||''),photo,profilePic:photo,email:String(savedProfile.email||user.email||''),testId:payload.testId,testTitle:String(test?.title||'Test Series'),score:Number(payload.r.score)||0,maxMarks:Number(payload.r.maxMarks)||0,percentage:Number(payload.r.percentage)||0,correct:Number(payload.r.correct)||0,wrong:Number(payload.r.wrong)||0,unanswered:Number(payload.r.unanswered)||0,passed:!!payload.r.pass,rankLabel:String(payload.rank.label||''),updatedAt:Date.now()};
    await set(ref(db,'testLeaderboards/'+encodeURIComponent(payload.testId)+'/'+user.uid),record);
    await loadSharedTestLeaderboard(payload.testId);
  }
  async function loadSharedTestLeaderboard(testId){
    const track=document.getElementById('deTrLeaderboardTrack');if(!track||!testId)return;
    track.innerHTML='<div class="de-tr-leaderboard-loading">Loading student rankings…</div>';
    try{
      const {db,ref,get}=await deLeaderboardFirebase();
      const snap=await get(ref(db,'testLeaderboards/'+encodeURIComponent(testId)));
      const data=snap.val()||{};
      let rows=Object.values(data).filter(x=>x&&x.uid&&x.uid!==DE_SPECIAL_ACCOUNT_UID);
      // Older leaderboard rows may only contain scores. Fill missing name/photo from /users/{uid}.
      rows=await Promise.all(rows.map(async x=>{
        let n=String(x.name||x.fullName||x.displayName||'').trim();
        let photo=String(x.photo||x.profilePic||x.photoURL||'').trim();
        let branch=String(x.branch||'').trim();
        if((!n||n==='Diploma Student'||n==='Diploma Engineers Student'||!photo||!branch)&&x.uid){
          try{const ps=await get(ref(db,'users/'+x.uid));if(ps.exists()){const p=ps.val()||{};n=n&&n!=='Diploma Student'&&n!=='Diploma Engineers Student'?n:String(p.name||p.fullName||p.displayName||p.studentName||p.userName||p.username||n||'Student');photo=photo||String(p.profilePic||p.profilePhoto||p.profileImage||p.photoURL||p.photoUrl||p.photo||p.image||p.avatar||p.avatarUrl||'');branch=branch||String(p.branch||p.branchName||p.diplomaBranch||p.department||'');}}catch(e){console.warn('Could not load leaderboard student profile',x.uid,e);}
        }
        return {...x,name:n||'Student',photo,profilePic:photo,branch:branch||'Diploma Student'};
      }));
      rows.sort((a,b)=>(Number(b.percentage)||0)-(Number(a.percentage)||0)||(Number(b.score)||0)-(Number(a.score)||0)||(Number(a.updatedAt)||0)-(Number(b.updatedAt)||0));
      rows=rows.slice(0,20);
      if(!rows.length){track.innerHTML='<div class="de-tr-leaderboard-loading">Be the first to complete this test and appear here.</div>';return;}
      track.innerHTML=rows.map((x,i)=>{const n=String(x.name||'Student'),photo=String(x.photo||x.profilePic||x.photoURL||'');const avatar=photo?`<img src="${deEscapeHtml(photo)}" alt="${deEscapeHtml(n)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:'';return `<article class="de-tr-rank-card"><div class="de-tr-rank-number ${i<3?'top-three':''}">${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</div><div class="de-tr-rank-avatar">${avatar}<span style="${photo?'display:none':''}">${deEscapeHtml(String(n).trim().split(/\s+/).slice(0,2).map(y=>y[0]||'').join('').toUpperCase()||'DE')}</span></div><b class="de-tr-rank-name">${deEscapeHtml(n)}</b><span class="de-tr-rank-branch">${deEscapeHtml(x.branch||'Diploma Student')}</span><strong class="de-tr-rank-score">${(Number(x.score)||0).toFixed(2)} / ${(Number(x.maxMarks)||0).toFixed(2)}</strong><span class="de-tr-rank-percent">${(Number(x.percentage)||0).toFixed(1)}%</span></article>`}).join('');
    }catch(e){console.warn('Leaderboard could not load:',e);const msg=String(e?.code||e?.message||'');track.innerHTML='<div class="de-tr-leaderboard-loading">'+(msg.includes('PERMISSION_DENIED')||msg.includes('permission_denied')?'Firebase permission denied. Add the testLeaderboards rules to the diploma-app-9a378 Realtime Database.':'Leaderboard is temporarily unavailable. Please check login and Firebase permissions.')+'</div>';}
  }


  async function savePersonalTestHistory(record){
    const {db,ref,set,user}=await deLeaderboardFirebase();
    if(!user?.uid) throw new Error('Please sign in to save your test history.');
    const attemptId=String(record.id||'test')+'_'+String(record.date||Date.now())+'_'+Math.random().toString(36).slice(2,8);
    const clean={...record,uid:user.uid,attemptId,savedAt:Date.now()};
    await set(ref(db,'testHistory/'+user.uid+'/'+attemptId),clean);
    return clean;
  }
  async function loadPersonalTestHistory(){
    const {db,ref,get,user}=await deLeaderboardFirebase();
    const snap=await get(ref(db,'testHistory/'+user.uid));
    const val=snap.val()||{};
    return Object.values(val).filter(x=>x&&x.uid===user.uid).sort((a,b)=>(Number(b.date)||Number(b.savedAt)||0)-(Number(a.date)||Number(a.savedAt)||0));
  }
  window.deLoadPersonalTestHistory=loadPersonalTestHistory;
  function submitTest(auto=false){
    if(submitted)return; const unanswered=questions.length-Object.keys(answers).length;
    if(!auto&&unanswered>0&&!confirm(`${unanswered} question(s) are unanswered. Do you want to submit the test?`))return;
    submitted=true;clearInterval(timerInterval);const r=calculateResult();const timer=document.getElementById('deTrTimer');if(timer)timer.classList.add('hidden');
    const student=getStudentData(),rank=getPerformanceRank(r.percentage);
    try{
      const profile=(typeof currentProfile==='object'&&currentProfile)||{};
      const signedUser=(typeof auth!=='undefined'&&auth&&auth.currentUser)||null;
      const storageKey=(typeof window.deTestHistoryKey==='function')?window.deTestHistoryKey():('de_test_history_v2_'+String(signedUser?.uid||profile.uid||profile.email||student.name||'guest').toLowerCase().replace(/[^a-z0-9_-]/g,'_'));
      let prior=[];try{const old=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(old))prior=old;}catch(_){}
      const record={id:String(currentTestId||test?.id||''),title:String(test?.title||'Test Series'),branch:String(test?.branch||student.branch||''),semester:String(test?.semester||student.semester||''),subject:String(test?.subject||''),topic:String(test?.topic||''),score:Number(r.score)||0,maxMarks:Number(r.maxMarks)||0,percentage:Number(r.percentage)||0,correct:Number(r.correct)||0,wrong:Number(r.wrong)||0,unanswered:Number(r.unanswered)||0,passed:!!r.pass,rank:String(rank.label||''),rankSub:String(rank.sub||''),date:Date.now(),durationMinutes:Number(test?.durationMinutes)||0};
      prior.unshift(record);
      localStorage.setItem(storageKey,JSON.stringify(prior.slice(0,300)));
      localStorage.setItem('de_test_history_last_key',storageKey);
      // Verify the write, then refresh dashboard counters/history immediately.
      const verify=JSON.parse(localStorage.getItem(storageKey)||'[]');
      if(!Array.isArray(verify)||!verify.some(x=>String(x.id)===record.id&&Number(x.date)===record.date))throw new Error('Browser storage write could not be verified');
      window.dispatchEvent(new CustomEvent('de-test-history-updated'));
      savePersonalTestHistory(record).then(()=>{window.__deTestHistorySaveError='';window.dispatchEvent(new CustomEvent('de-test-history-updated'));}).catch(err=>{console.warn('Cloud test history save failed:',err);window.__deTestHistorySaveError='Cloud history could not be saved. Check login and Firebase testHistory permissions.';window.dispatchEvent(new CustomEvent('de-test-history-updated'));});
    }catch(historyError){console.warn('Could not save local test history:',historyError);window.__deTestHistorySaveError=String(historyError?.message||historyError)}
    // Save/update this student's best/latest result for this specific test in shared Firebase.
    saveSharedTestLeaderboard({testId:String(currentTestId||test?.id||''),student,r,rank}).catch(err=>console.warn('Shared leaderboard save failed:',err));
    $('deTrQuestionCard').style.display='none';$('deTrSubmitCard').style.display='none';$('deTrResultCard').style.display='block';
    $('deTrResultCard').innerHTML=`<span class="de-tr-badge ${r.pass?'green':'red'}">${r.pass?'PASSED':'NOT PASSED'}</span><h2 style="font-family:Poppins;margin:10px 0 0">${auto?'Time Over':'Test Completed'}</h2><div class="de-tr-score">${r.score.toFixed(2)} / ${r.maxMarks}</div><p>${r.percentage.toFixed(1)}% Score · Required ${Number(test.passPercentage)||0}%</p><div class="de-tr-result-hero"><div class="de-tr-student"><div id="deTrAvatarWrap" class="de-tr-student-avatar de-tr-student-avatar-fallback">${esc(initials(student.name))}</div><div class="de-tr-student-info"><b>${esc(student.name)}</b><span>${esc([student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student')}</span></div></div><div class="de-tr-performance"><small>Performance Rank</small><i class="fa-solid ${rank.icon}"></i> ${esc(rank.label)}<br><span style="font-size:10px;font-weight:700">${esc(rank.sub)}</span></div></div><div class="de-tr-result-grid"><div class="de-tr-result-box"><b>${r.correct}</b><span>Correct</span></div><div class="de-tr-result-box"><b>${r.wrong}</b><span>Wrong</span></div><div class="de-tr-result-box"><b>${r.unanswered}</b><span>Unanswered</span></div><div class="de-tr-result-box"><b>${r.percentage.toFixed(1)}%</b><span>Percentage</span></div></div><div class="de-tr-result-image-wrap"><img id="deTrResultImage" class="de-tr-result-image" alt="Test Result PNG Preview"><div class="de-tr-result-note">Your result card is generated as a PNG with your name, profile photo, score and performance rank.</div></div><div class="de-tr-result-actions"><button id="deTrShareResultBtn" type="button" class="de-tr-result-action de-tr-share"><i class="fa-solid fa-share-nodes"></i> Share Result PNG</button><button id="deTrDownloadResultBtn" type="button" class="de-tr-result-action de-tr-download"><i class="fa-solid fa-download"></i> Download PNG</button><button id="deTrCopyResultBtn" type="button" class="de-tr-result-action de-tr-copy"><i class="fa-regular fa-copy"></i> Copy Result</button></div><div style="display:flex;justify-content:center;gap:9px;flex-wrap:wrap;margin-top:10px"><button id="deTrReviewBtn" type="button" class="de-tr-btn de-tr-light"><i class="fa-solid fa-list-check"></i> Review Answers</button><button id="deTrRetryBtn" type="button" class="de-tr-btn de-tr-primary" style="width:auto"><i class="fa-solid fa-rotate"></i> Try Again</button></div><div id="deTrReview" class="de-tr-review" style="display:none"></div><div class="de-tr-after-result"><p>Your result is being saved to your private account history.</p><button id="deTrViewAnalysisBtn" type="button" class="de-tr-btn de-tr-analysis-btn"><i class="fa-solid fa-chart-line"></i> View Full Test Analysis</button></div><section class="de-tr-leaderboard" id="deTrLeaderboard"><div class="de-tr-leaderboard-head"><div><small>TEST LEADERBOARD</small><h3>🏆 Top 20 Students</h3><p>Highest scores first · This test only</p></div><span class="de-tr-live-pill"><i></i> LIVE</span></div><div class="de-tr-leaderboard-track" id="deTrLeaderboardTrack"><div class="de-tr-leaderboard-loading">Loading student rankings…</div></div></section>`;
    loadSharedTestLeaderboard(String(currentTestId||test?.id||''));
    const avatarWrap=document.getElementById('deTrAvatarWrap');
    if(student.photo){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{avatarWrap.innerHTML='';avatarWrap.classList.remove('de-tr-student-avatar-fallback');im.className='de-tr-student-avatar';avatarWrap.replaceWith(im)};im.src=student.photo+(student.photo.includes('?')?'&':'?')+'de_result='+Date.now()}
    $('deTrReviewBtn').addEventListener('click',()=>{const review=$('deTrReview');review.style.display=review.style.display==='none'?'block':'none';if(review.style.display==='block')renderReview()});
    $('deTrRetryBtn').addEventListener('click',()=>{loadTest(currentTestId,true)});
    $('deTrShareResultBtn').addEventListener('click',shareResultPNG);$('deTrDownloadResultBtn').addEventListener('click',downloadResultPNG);$('deTrCopyResultBtn').addEventListener('click',copyResultText);
    $('deTrViewAnalysisBtn')?.addEventListener('click',()=>{
      if(typeof window.deTsResetPath==='function')window.deTsResetPath();
      if(typeof window.navigateTo==='function')window.navigateTo('testSeriesPage',true);
      else {document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active-page',el.id==='testSeriesPage'));}
      setTimeout(()=>{window.deTsRenderHistory?.();const dash=document.getElementById('deTsDashboard');if(dash){dash.scrollIntoView({behavior:'smooth',block:'start'});}},100);
    });
    hydrateStudentProfile().finally(()=>generateResultPNG(r).catch(e=>console.warn('Result PNG generation failed:',e)));
  }
  function beginTest(){
    if(!$('deTrAgree').checked)return;
    try{
      if(!Array.isArray(questions)||!questions.length) throw new Error('No questions were loaded for this test. Please go back and reopen it.');
      $('deTrGate').style.display='none';$('deTrContent').style.display='block';
      $('deTrQuestionCard').style.display='block';$('deTrQuestionCard').hidden=false;
      renderMeta();renderQuestion();
      if(!$('deTrQuestionCard').innerHTML.trim()) throw new Error('Question content could not be rendered. Please reopen this test.');
      startTimer();window.scrollTo({top:0,behavior:'smooth'});
    }catch(err){
      console.error('Could not start test question renderer:',err);
      $('deTrContent').style.display='block';$('deTrQuestionCard').style.display='block';
      $('deTrQuestionCard').innerHTML='<div class="de-tr-error" style="display:block">'+esc(err?.message||'Unable to display questions. Please reopen the test.')+'</div>';
    }
  }
  async function loadTest(id,retry=false){
    if(!id){showError('Test ID is missing. Please open the test from Published Test Series.');return}
    currentTestId=String(id); if(retry)resetRunnerUI();
    try{
      let app;try{app=getApp('newsApp')}catch(e){await new Promise(r=>setTimeout(r,250));app=getApp('newsApp')}
      const database=getDatabase(app);const snap=await get(ref(database,'testSeries/'+currentTestId));test=snap.val();
      if(!test){showError('Test not found.');return} if(test.status!=='published'||test.active===false){showError('This test is not published or is inactive.');return}
      if(!Array.isArray(test.questions)||!test.questions.length){showError('No questions are available in this test.');return}
      // Normalize legacy and current admin question formats into one stable shape.
      // Some test records use questionText / questionEn, and options may be an array or A/B/C/D object.
      questions=shuffle(test.questions.map((raw,i)=>{
        const q=raw&&typeof raw==='object'?raw:{};
        let opts=Array.isArray(q.options)?q.options.slice(0,4):[];
        if(!opts.length&&q.options&&typeof q.options==='object') opts=['A','B','C','D'].map((k,j)=>q.options[k]??q.options[k.toLowerCase()]??q.options[String(j+1)]??'');
        if(!opts.length) opts=[q.optionA??q.option1??q.option1Text??'',q.optionB??q.option2??q.option2Text??'',q.optionC??q.option3??q.option3Text??'',q.optionD??q.option4??q.option4Text??''];
        const optionValues=opts.map(o=>typeof o==='object'&&o!==null?(o.text??o.value??o.english??o.en??o.hindi??o.hi??''):o);
        return {
          ...q,
          id:String(q.id??q.questionId??('q'+(i+1))),
          question:String(q.question??q.questionText??q.text??q.prompt??q.questionEnglish??q.questionEn??q.englishQuestion??q.questionHindi??q.questionHi??q.hindiQuestion??''),
          questionEnglish:q.questionEnglish??q.questionEn??q.englishQuestion??q.questionTextEn??'',
          questionHindi:q.questionHindi??q.questionHi??q.hindiQuestion??q.questionTextHi??'',
          options:optionValues,
          answer:String(q.answer??q.correctAnswer??q.correctOption??q.answerKey??'').toUpperCase().replace(/^OPTION\s*/,''),
          option1English:q.option1English??q.optionAEnglish??q.optionAEn,
          option1Hindi:q.option1Hindi??q.optionAHindi??q.optionAHi,
          option2English:q.option2English??q.optionBEnglish??q.optionBEn,
          option2Hindi:q.option2Hindi??q.optionBHindi??q.optionBHi,
          option3English:q.option3English??q.optionCEnglish??q.optionCEn,
          option3Hindi:q.option3Hindi??q.optionCHindi??q.optionCHi,
          option4English:q.option4English??q.optionDEnglish??q.optionDEn,
          option4Hindi:q.option4Hindi??q.optionDHindi??q.optionDHi
        };
      }));
      if(!questions.length) { showError('This test does not contain any readable questions. Please edit and publish the questions again.'); return; }

      $('deTrTitle').textContent=test.title||'Test Series';$('deTrDescription').textContent=test.description||'Complete the test and check your score instantly.';renderGate();
      $('deTrLoading').style.display='none';$('deTrError').style.display='none';$('deTrApp').style.display='block';
      runnerReady=true;
    }catch(e){console.error('Embedded Test Runner error:',e);showError('Test load failed: '+(e.message||'Firebase error'))}
  }
  window.initEmbeddedTestRunner=function(id){
    const target=id||window.__pendingTestId||currentTestId;
    if(!target)return;
    if(currentTestId!==String(target)||!runnerReady)resetRunnerUI();
    loadTest(target,false);
  };
  document.addEventListener('DOMContentLoaded',()=>{
    $('deTrAgree')?.addEventListener('change',()=>{$('deTrStartBtn').disabled=!$('deTrAgree').checked});
    $('deTrStartBtn')?.addEventListener('click',beginTest);
    $('deTrSubmitBtn')?.addEventListener('click',()=>submitTest(false));
  });
})();

}
await runModule10();

async function runModule11() {
const {initializeApp, getApps} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase, ref, get, onValue} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const courseAdminConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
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

}
await runModule11();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  'use strict';\n  const tabs = ['homePage','notesPage','booksPage','coursePage','feedbackPage'];\n  let startX=0, startY=0, startTime=0, startPage='', tracking=false, suppressClickUntil=0;\n  const ignoreSelector = 'input,textarea,select,button,a,[contenteditable=\"true\"],.bottom-nav,.navbar,.feedback-viewport,.feedback-track,.latest-books-rail,.books-grid,.de-tr-leaderboard-track,.course-grid,.horizontal-scroll,.carousel,.swiper,.no-swipe';\n  function activePage(){const p=document.querySelector('.page.active-page');return p&&tabs.includes(p.id)?p.id:'';}\n  function canSwipeFrom(target){\n    if(!target || !target.closest) return false;\n    if(target.closest(ignoreSelector)) return false;\n    const page=target.closest('.page');\n    return !!(page && page.classList.contains('active-page') && tabs.includes(page.id));\n  }\n  document.addEventListener('touchstart',function(e){\n    if(!e.touches || e.touches.length!==1){tracking=false;return;}\n    const t=e.target;\n    if(!canSwipeFrom(t)){tracking=false;return;}\n    const touch=e.touches[0]; startX=touch.clientX; startY=touch.clientY; startTime=Date.now(); startPage=activePage(); tracking=!!startPage;\n  },{passive:true,capture:true});\n  document.addEventListener('touchmove',function(e){\n    if(!tracking || !e.touches || e.touches.length!==1) return;\n    const touch=e.touches[0];\n    if(Math.abs(touch.clientY-startY)>Math.abs(touch.clientX-startX)*1.15) tracking=false;\n  },{passive:true,capture:true});\n  document.addEventListener('touchend',function(e){\n    if(!tracking){return;} tracking=false;\n    const touch=e.changedTouches&&e.changedTouches[0]; if(!touch) return;\n    const dx=touch.clientX-startX, dy=touch.clientY-startY, dt=Date.now()-startTime;\n    if(Math.abs(dx)<75 || Math.abs(dy)>85 || dt>900 || Math.abs(dx)<Math.abs(dy)*1.25) return;\n    const current=activePage(); if(!current || current!==startPage) return;\n    const index=tabs.indexOf(current); const nextIndex=dx<0?index+1:index-1;\n    if(nextIndex<0 || nextIndex>=tabs.length) return;\n    if(typeof window.navigateTo!=='function') return;\n    suppressClickUntil=Date.now()+500;\n    window.navigateTo(tabs[nextIndex]);\n  },{passive:true,capture:true});\n  // Prevent a swipe ending on a clickable card from accidentally activating that card.\n  document.addEventListener('click',function(e){\n    if(Date.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();suppressClickUntil=0;}\n  },true);\n  // Add accessible descriptions to the bottom navigation controls.\n  const labels={homePage:'Home',notesPage:'Branch',booksPage:'Books',coursePage:'Courses',feedbackPage:'Feedback'};\n  Object.keys(labels).forEach(id=>{const b=document.getElementById('tab-'+id);if(b)b.setAttribute('aria-label',labels[id]+' tab. Swipe left or right to change tabs.');});\n})();\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule13() {
const {initializeApp, getApps} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase, ref, get, set, push, serverTimestamp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const {getAuth, onAuthStateChanged} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");const studentConfig={apiKey:'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ',authDomain:'diploma-app-9a378.firebaseapp.com',databaseURL:'https://diploma-app-9a378-default-rtdb.firebaseio.com',projectId:'diploma-app-9a378',storageBucket:'diploma-app-9a378.firebasestorage.app',messagingSenderId:'160233059797',appId:'1:160233059797:web:be38130ed64f8bd0afb95c'};
const catalogConfig={apiKey:'AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo',authDomain:'diplomaengineers-869df.firebaseapp.com',databaseURL:'https://diplomaengineers-869df-default-rtdb.firebaseio.com',projectId:'diplomaengineers-869df',storageBucket:'diplomaengineers-869df.appspot.com',messagingSenderId:'356779436080',appId:'1:356779436080:web:4b28da380e547420d0e5f5'};
let studentApp=getApps().find(a=>a.name==='[DEFAULT]')||null;
let studentAuth=studentApp?getAuth(studentApp):null,studentDb=studentApp?getDatabase(studentApp):null;
function ensureStudentFirebase(){studentApp=studentApp||getApps().find(a=>a.name==='[DEFAULT]')||null;if(!studentApp)studentApp=initializeApp(studentConfig,'deCourseStudentApp');studentAuth=studentAuth||getAuth(studentApp);studentDb=studentDb||getDatabase(studentApp);}
const catalogApp=getApps().find(a=>a.name==='studentCourseCatalog')||getApps().find(a=>a.name==='courseReaderCatalog')||initializeApp(catalogConfig,'studentCourseCatalog');
const catalogDb=getDatabase(catalogApp);
const $=id=>document.getElementById(id), shell=$('deCourseShell');
let signedInUser=null,currentCourseId='',currentCourse=null,currentSemester='',currentFolder='',currentSubject='',currentResourceType='',currentFolderItems=[],currentLessonIndex=0,lastView='browser',loadingToken=0;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Update the reader's top bar synchronously whenever its navigation level changes.
function setReaderTopBar(titleText, subtitleText=''){
 const title=$('deCRTopTitle'), sub=$('deCRTopSub');
 if(title) title.textContent=String(titleText||'Course Content');
 if(sub){sub.textContent=String(subtitleText||'');sub.classList.toggle('decr-hidden',!String(subtitleText||'').trim());}
}
function msg(text,type=''){const el=$('deCRMessage');el.textContent=text;el.className='decr-message'+(type?' '+type:'');el.classList.remove('decr-hidden');$('deCRBrowser').classList.add('decr-hidden');$('deCRPlayer').classList.add('decr-hidden');}
function hideMsg(){$('deCRMessage').classList.add('decr-hidden');}
function openShell(){if(!shell)return; shell.classList.add('de-open');shell.setAttribute('aria-hidden','false');shell.style.display='block';document.body.style.overflow='hidden';}
function closeShell(){if(!shell)return;shell.classList.remove('de-open');shell.setAttribute('aria-hidden','true');shell.style.display='';document.body.style.overflow='';$('deCRMedia')?.replaceChildren();currentCourse=null;currentCourseId='';currentFolderItems=[];lastView='browser';}
window.closeIntegratedCourseReader=closeShell;
async function goBack(){
 // When backing out of video/PDF playback, restore the correct folder/subject title as well as the browser view.
 if(!$('deCRPlayer').classList.contains('decr-hidden')){if(typeof deCRReturnToFolderBrowser==='function'){deCRReturnToFolderBrowser();}else{showBrowser(false);}return;}
 if(currentSubject==='__ALL_PDFS__'){currentSubject='';currentResourceType='';currentFolder='';renderFolders();$('deCRTopTitle').textContent=String(currentCourse?.title||currentCourse?.name||'Course Reader');$('deCRTopSub').textContent='Choose a subject';return;}
 if(currentSubject&&currentResourceType==='pdf'){currentResourceType='';currentFolder='';renderFolders();$('deCRTopTitle').textContent=currentSubject;$('deCRTopSub').textContent='Videos and PDF folder for this subject';return;}
 if(currentSubject){currentSubject='';currentFolder='';currentResourceType='';renderFolders();$('deCRTopTitle').textContent=String(currentCourse?.title||currentCourse?.name||'Course Reader');$('deCRTopSub').textContent='Choose a subject';return;}
 // If this reader was opened from Course Details, return to that exact details page.
 // Directly opened readers instead return to the page from which the reader was launched.
 const __returnDetail=!!window.__deCourseReaderReturnToDetail;
 const __detailId=String(window.__deCourseActiveDetailId||'');
 window.__deCourseReaderReturnToDetail=false;
 closeShell();
 if(__returnDetail && __detailId && typeof window.openFirebaseCourseDetails==='function'){
   window.openFirebaseCourseDetails(__detailId);
   return;
 }
 var __deReturnPage = window.__deCoursePreviousPageId;
 if(!__deReturnPage || !document.getElementById(__deReturnPage)) __deReturnPage='coursePage';
 if(typeof window.navigateTo==='function')window.navigateTo(__deReturnPage,false);
 else {document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active-page',p.id===__deReturnPage));}
}
// Expose the Course Reader's own hierarchical Back handler.
window.deCRGoBack = goBack;
function coursePublished(c){const st=String(c?.status??'').trim().toLowerCase();if(['rejected','draft','pending','unpublished','disabled','inactive'].includes(st))return false;return ['approved','published','live','active'].includes(st)||c?.approved===true||c?.published===true;}
function validAccess(v,courseId=currentCourseId){
if(v===true)return true;if(!v||typeof v!=='object')return false;
const st=String(v.status||v.accessStatus||v.purchaseStatus||'').toLowerCase();
if(['rejected','denied','revoked','blocked','failed','cancelled','canceled','pending'].includes(st))return false;
const yes=x=>x===true||['true','approved','verified','active','granted','success'].includes(String(x??'').toLowerCase());
const ok=yes(v.verified)||yes(v.approved)||yes(v.isApproved)||yes(v.access)||yes(v.hasAccess)||yes(v.accessGranted)||yes(v.paid)||['verified','approved','active','granted','success'].includes(st);
if(!ok)return false;
const explicit=Number(v.expiresAt??v.expiryAt??v.validUntil??v.validityEnd??0)||0;
let start=Number(v.approvedAt??v.approvalAt??v.verifiedAt??v.approvedOn??v.updatedAt??0)||0;
const key='de_course_approval_'+String(signedInUser?.uid||'guest')+'_'+String(courseId||v.courseId||v.purchaseId||'course');
if(!start){try{start=Number(localStorage.getItem(key))||0;if(!start){start=Date.now();localStorage.setItem(key,String(start));}}catch{start=Date.now();}}
return Date.now()<(explicit||start+210*24*60*60*1000);
}
function normalizeSemester(value){let s=String(value??'').trim();if(!s||/^all(\s+semesters?)?$/i.test(s))return 'All Semesters';s=s.replace(/\s+/g,' ');const numeric=s.match(/^(\d+)\s*(?:st|nd|rd|th)?(?:\s+semester)?$/i);if(numeric){const n=Number(numeric[1]),suffix=n===1?'st':n===2?'nd':n===3?'rd':'th';return `${n}${suffix} Semester`;}return s.replace(/\bsemester\b/i,'Semester').replace(/\b([1-9])(?:st|nd|rd|th)\b/i,(_m,n)=>`${n}${Number(n)===1?'st':Number(n)===2?'nd':Number(n)===3?'rd':'th'}`);}
function itemSemester(it){let s=normalizeSemester(it?.semester);if(s==='All Semesters')s=normalizeSemester(currentCourse?.semester);return s||'All Semesters';}
function getItems(){const raw=Array.isArray(currentCourse?.items)?currentCourse.items:(currentCourse?.items&&typeof currentCourse.items==='object'?Object.values(currentCourse.items):Array.isArray(currentCourse?.content)?currentCourse.content:(currentCourse?.content&&typeof currentCourse.content==='object'?Object.values(currentCourse.content):Array.isArray(currentCourse?.resources)?currentCourse.resources:[]));return raw.map((it,i)=>typeof it==='string'?{title:`Resource ${i+1}`,url:it}:it&&typeof it==='object'?it:{title:`Resource ${i+1}`,url:''}).sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0));}
function itemUrl(it){return String(it?.videoUrl||it?.fileUrl||it?.pdfUrl||it?.url||it?.link||it?.contentUrl||it?.downloadUrl||it?.fileLink||it?.youtubeUrl||'').trim();}
function isPdf(it,url=itemUrl(it)){const fields=[it?.type,it?.contentType,it?.mimeType,it?.fileType,it?.resourceType,it?.kind,it?.format,it?.extension,it?.title,it?.name,it?.fileName,it?.filename,it?.originalName].map(v=>String(v??'').toLowerCase()).join(' ');const links=[url,it?.pdfUrl,it?.fileUrl,it?.downloadUrl,it?.fileLink,it?.url,it?.link,it?.contentUrl].map(v=>String(v??'').toLowerCase()).join(' ');if(/application\/pdf|\bpdf\b|\.pdf(?:[?#\s]|$)/i.test(fields+' '+links))return true;return !!(it?.pdfUrl||it?.pdf||it?.isPdf===true||it?.mimeType==='application/pdf')&&!it?.videoUrl&&!it?.youtubeUrl;}
function youtubeEmbed(url){try{const u=new URL(url);let id='';if(u.hostname.includes('youtu.be'))id=u.pathname.split('/').filter(Boolean)[0]||'';else if(u.hostname.includes('youtube.com')||u.hostname.includes('youtube-nocookie.com'))id=u.searchParams.get('v')||((u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)||[])[1]||'');return id?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1`:'';}catch{return '';}}
function vimeoEmbed(url){try{const u=new URL(url);if(!u.hostname.includes('vimeo.com'))return '';const id=u.pathname.split('/').filter(Boolean).pop();return id&&/^\d+$/.test(id)?`https://player.vimeo.com/video/${id}`:'';}catch{return '';}}
function drivePreview(url){try{const u=new URL(url);if(!u.hostname.includes('drive.google.com'))return '';const m=u.pathname.match(/\/file\/d\/([^/]+)/);return m?`https://drive.google.com/file/d/${m[1]}/preview`:'';}catch{return '';}}
function semesters(){const items=getItems();const vals=items.map(itemSemester).filter(Boolean);if(!vals.length)return [normalizeSemester(currentCourse?.semester)];const unique=[...new Set(vals)];const rank=s=>{const m=s.match(/^(\d+)/);return m?Number(m[1]):s==='All Semesters'?0:99;};return unique.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));}
function showCourse(c){currentCourse=c;$('deCRCourseTitle').textContent=c.title||c.name||c.courseName||'Course';const items=getItems();const meta=[c.branch||c.category||'Diploma Engineering',normalizeSemester(c.semester),`${items.length} resource${items.length===1?'':'s'}`].filter(Boolean);$('deCRCourseMeta').innerHTML=meta.map(x=>`<span class="decr-pill">${esc(x)}</span>`).join('')+`<button type="button" class="decr-pill decr-details-button" id="deCRDetailsButton" style="cursor:pointer;border:1px solid #93c5fd;background:#eff6ff;color:#1d4ed8;font-weight:800">Course Details</button>`;document.getElementById('deCRDetailsButton')?.addEventListener('click',()=>{const id=String(currentCourseId||c.id||c.courseId||c.key||'');if(id&&typeof window.openFirebaseCourseDetails==='function')window.openFirebaseCourseDetails(id);else alert('Course details are not available right now.');});currentSemester=semesters()[0]||'All Semesters';currentFolder='';currentSubject='';currentResourceType='';$('deCRBrowser').classList.remove('decr-hidden');$('deCRPlayer').classList.add('decr-hidden');hideMsg();renderSemesters();renderFolders();showCourseValidity(c);}
async function showCourseValidity(c){
  const metaEl=$('deCRCourseMeta');
  const playerValidity=$('deCRPlayerValidity');
  const banner=$('deCRValidityBanner');
  if(metaEl)metaEl.querySelectorAll('.decr-validity-pill').forEach(el=>el.remove());
  const courseId=String(c?.id||c?.courseId||c?.key||currentCourseId||'');
  try{if(typeof ensureStudentFirebase==='function')ensureStudentFirebase();}catch(e){}
  const uid=window.__deStudentAuth?.currentUser?.uid||window.__deSignedInStudent?.uid||signedInUser?.uid||window.__deMainAuth?.currentUser?.uid||'';
  const DAY_MS=86400000;
  const dateLabel=ts=>ts?new Date(ts).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Not recorded';
  const paint=(approved,expiry,missing=false)=>{
    const expired=!!expiry&&Date.now()>=expiry;
    window.__deCourseValidityExpiry=expiry||0;
    const left=expiry?Math.max(0,Math.ceil((expiry-Date.now())/DAY_MS)):null;
    let label=expiry?`Expires on: ${dateLabel(expiry)}`:'This course is valid for 210 days from successful Cashfree payment.';
    if(expiry)label+=` · ${expired?'EXPIRED':left+' day'+(left===1?'':'s')+' remaining'}`;
    if(metaEl){const badge=document.createElement('span');badge.className='decr-pill decr-validity-pill';badge.style.cssText=`background:${expired?'#fee2e2':'#dcfce7'};color:${expired?'#b91c1c':'#166534'};border-color:${expired?'#fecaca':'#bbf7d0'};font-weight:800;white-space:normal`;badge.textContent=label;metaEl.appendChild(badge);}
    if(playerValidity){playerValidity.textContent=label;playerValidity.classList.toggle('expired',expired);}
    if(banner){banner.classList.toggle('expired',expired);banner.innerHTML=`<strong>${expiry?'Course Expires On: '+dateLabel(expiry):'Course Expiry Date'}</strong><span>${approved?'Approval Date: '+dateLabel(approved):'Payment verification date will appear after successful payment.'}</span><span class="decr-validity-state">${missing?'Waiting for approval record':expired?'COURSE EXPIRED':expiry?`${left} day${left===1?'':'s'} remaining`:'This course will remain valid for 210 days from successful Cashfree payment.'}</span>`;}
  };
  if(!courseId){paint(0,0,true);return;}
  try{
    const v=uid&&typeof window.__deCourseGetApprovalRecord==='function'?await window.__deCourseGetApprovalRecord(uid,courseId):null;
    if(currentCourse!==c)return;
    const {approvedAt:approved,expiresAt:expiry}=window.__deCourseRecordDates(v);
    paint(approved,expiry,!(approved&&expiry));
  }catch(e){
    console.warn('[Course validity display]',e);
    if(banner){banner.classList.remove('expired');banner.innerHTML='<strong>Course Expiry Date</strong><span>This course is valid for 210 days after admin approval.</span><span class="decr-validity-state">Your exact expiry date will appear after purchase and admin approval.</span>';}
    if(playerValidity)playerValidity.textContent='Course validity: 210 days from successful Cashfree payment.';
  }
}

function renderSemesters(){const values=semesters();if(!values.includes(currentSemester))currentSemester=values[0]||'All Semesters';$('deCRSemesterTrack').innerHTML=values.map(v=>`<button type="button" class="decr-sem ${v===currentSemester?'active':''}" data-de-sem="${esc(v)}">${esc(v)}</button>`).join('');$('deCRSemesterTrack').querySelectorAll('[data-de-sem]').forEach(btn=>btn.addEventListener('click',()=>{currentSemester=btn.dataset.deSem;currentFolder='';currentSubject='';currentResourceType='';renderSemesters();renderFolders();}));}
function itemSubject(it){return String(it.subject||it.subjectName||it.subjectTitle||it.folderName||it.module||it.unit||it.section||it.topic||it.folder||'General').trim()||'General';}
function folderGroups(){const map=new Map();getItems().forEach((it,index)=>{if(itemSemester(it)!==currentSemester)return;const subject=itemSubject(it);if(!map.has(subject))map.set(subject,[]);map.get(subject).push({...it,__sourceIndex:index});});return [...map.entries()].map(([name,items])=>({name,items}));}
function itemIsPdf(it){return isPdf(it,itemUrl(it));}
function updateCourseHelpFab(){
 const fab=$('deCRCourseHelpFab'),browser=$('deCRBrowser');
 if(!fab)return;
 const onSubjectRoot=!!browser&&!browser.classList.contains('decr-hidden')&&!currentSubject;
 fab.style.display=onSubjectRoot?'inline-flex':'none';
}
function renderFolders(){
 const groups=folderGroups(); let cards=[];
 if(!currentSubject){
  const all=getItems();
  const pdfs=all.filter(itemIsPdf);
  cards.push(...groups.map(g=>({key:g.name,name:g.name,icon:'📁',count:g.items.length,sub:'Open subject folder'})).filter(g=>g.count>0));
  cards.push({key:'__all_pdfs__',name:'Uploaded PDF Files',icon:'📄',count:pdfs.length,sub:'All branch PDFs • Open original links'});
  cards.push({key:'__course_test_series__',name:'Test Series',icon:'📝',count:1,sub:'Branch-wise subject tests'});
  cards.push({key:'__course_important_questions__',name:'Important Questions',icon:'❓',count:1,sub:'Unit-wise important questions'});
  $('deCRFolderHeading')?.replaceChildren(document.createTextNode('Course Content • Subjects & Resources'));
 }else if(currentSubject==='__ALL_PDFS__'){
  cards=getItems().filter(itemIsPdf).map((it,i)=>({key:`__pdfresource__${it.__sourceIndex}`,name:String(it.title||it.fileName||it.filename||it.name||`PDF File ${i+1}`),icon:'📄',count:1,sub:'Open PDF link',kind:'pdfresource'}));
  $('deCRFolderHeading')?.replaceChildren(document.createTextNode('Uploaded PDF Files'));
 }else{
  const group=groups.find(g=>g.name===currentSubject); const resources=(group?.items||[]);
  cards=resources.map((it,i)=>({key:`__resource__${it.__sourceIndex}`,name:String(it.title||it.fileName||it.filename||it.name||`Resource ${i+1}`),icon:itemIsPdf(it)?'📄':'▶️',count:1,sub:itemIsPdf(it)?'Open PDF file':'Open lesson / resource',kind:'resource'}));
  $('deCRFolderHeading')?.replaceChildren(document.createTextNode(currentSubject+' • Files & Lessons'));
 }
 $('deCRFolderGrid').innerHTML=cards.map(g=>`<button type="button" class="decr-folder" data-de-folder="${esc(g.key)}"><span class="decr-folder-icon">${g.icon}</span><span class="decr-folder-info"><strong>${esc(g.name)}</strong><small>${g.kind==='resource'||g.kind==='pdfresource'?esc(g.sub):`${g.count} item${g.count===1?'':'s'} • ${esc(g.sub)}`}</small></span><span class="decr-chevron">›</span></button>`).join('');
 $('deCRNoFolders').classList.toggle('decr-hidden',cards.length>0);
 $('deCRFolderGrid').querySelectorAll('[data-de-folder]').forEach(btn=>btn.addEventListener('click',()=>openFolder(btn.dataset.deFolder)));
 refreshReaderFolderLocks();
 updateCourseHelpFab();
}
function openFolder(folder){
 if(folder==='__course_notes__'){
  const branch=String(currentCourse?.branch||currentCourse?.branchName||currentCourse?.category||currentCourse?.department||currentCourse?.courseBranch||'').trim();
  const semester=String(currentSemester||currentCourse?.semester||'').trim();
  const subjects=[...new Map(getItems().filter(it=>itemSemester(it)===normalizeSemester(semester)).map(itemSubject).filter(x=>x&&x!=='General').map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()];
  if(typeof window.deOpenCourseNotes==='function')window.deOpenCourseNotes({courseId:String(currentCourseId||''),branch,semester,subjects});
  else alert('Course Notes module is still loading. Please try again.');
  return;
 }
 if(folder==='__all_pdfs__'){
  currentSubject='__ALL_PDFS__';currentResourceType='pdf';currentFolder='PDF Files';renderFolders();
  $('deCRTopTitle').textContent='Uploaded PDF Files';$('deCRTopSub').textContent='Tap a title to open its original Google Drive link';return;
 }
 if(String(folder).startsWith('__pdfresource__')){
  const idx=Number(String(folder).replace('__pdfresource__',''));
  const item=getItems().find(x=>Number(x.__sourceIndex)===idx);
  if(item){const url=safeLink(itemUrl(item));if(url)window.open(url,'_blank','noopener,noreferrer');}
  return;
 }
 if(folder==='__course_test_series__'||folder==='__course_important_questions__'){
  const branch=String(currentCourse?.branch||currentCourse?.branchName||currentCourse?.category||currentCourse?.department||currentCourse?.courseBranch||'').trim();
  const semester=String(currentSemester||currentCourse?.semester||'').trim();
  if(!branch){alert('Course branch could not be detected. Please check the course details and uploaded content.');return;}
  const linkedSubjects=[...new Map(getItems().filter(it=>itemSemester(it)===normalizeSemester(semester)).map(itemSubject).filter(x=>x&&x!=='General').map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()];
   window.__deCourseLinkedContext={courseId:String(currentCourseId||''),semester,subject:'All Subjects',branch,subjects:linkedSubjects,source:'course-content'};
  closeShell();
  if(typeof window.navigateTo==='function')window.navigateTo(folder==='__course_test_series__'?'testSeriesPage':'importantQuestionsPage',true);
  setTimeout(()=>{if(folder==='__course_test_series__'&&typeof window.openCourseTestSeries==='function')window.openCourseTestSeries(branch,semester,'All Subjects',linkedSubjects);if(folder==='__course_important_questions__'&&typeof window.openCourseImportantQuestions==='function')window.openCourseImportantQuestions(branch,semester,'All Subjects',linkedSubjects);},120);
  return;
 }
 const groups=folderGroups();
 // Recovery guard: if the browser has stale subject state after returning from the player,
 // allow a clicked subject folder to be treated as a root subject again.
 if(currentSubject && !String(folder).startsWith('__resource__') && !String(folder).startsWith('__pdfresource__') && folder!=='__all_pdfs__' && folder!=='__course_test_series__' && folder!=='__course_important_questions__'){
  if(groups.some(g=>g.name===folder)){
   currentSubject=''; currentResourceType=''; currentFolder=''; currentFolderItems=[]; currentLessonIndex=0;
  }
 }
 if(!currentSubject){
  const group=groups.find(g=>g.name===folder);if(!group)return;
  currentSubject=group.name;currentResourceType='';currentFolder='';currentFolderItems=[];currentLessonIndex=0;
  renderFolders();$('deCRTopTitle').textContent=group.name;$('deCRTopSub').textContent='Choose a PDF or lesson';
  hideMsg();shell.scrollTo({top:0,behavior:'smooth'});return;
 }
 if(currentSubject==='__ALL_PDFS__')return;
 const group=groups.find(g=>g.name===currentSubject);if(!group)return;
 const match=String(folder).match(/^__resource__(\d+)$/);if(!match)return;
 const sourceIndex=Number(match[1]);const resources=group.items;
 const idx=resources.findIndex(x=>Number(x.__sourceIndex)===sourceIndex);if(idx<0)return;
 window.__deCoursePlayerOrigin='subject';try{history.pushState({__deCourseLayer:'player',courseId:String(currentCourseId||''),folder:currentSubject,index:idx},'',location.href)}catch(e){}currentResourceType=itemIsPdf(resources[idx])?'pdf':'video';currentFolder=currentSubject;currentFolderItems=resources;currentLessonIndex=idx;
 $('deCRActiveFolder').textContent=currentSubject;$('deCRActiveFolderMeta').textContent='';
 $('deCRListTitle').textContent=currentSubject+' • Files & Lessons';renderPlaylist();renderLesson(idx);
 $('deCRTopTitle').textContent=String(resources[idx].title||resources[idx].fileName||currentSubject);$('deCRTopSub').textContent='';
 $('deCRBrowser').classList.add('decr-hidden');$('deCRPlayer').classList.remove('decr-hidden');updateCourseHelpFab();lastView='player';hideMsg();shell.scrollTo({top:0,behavior:'smooth'});
}
function deCRReturnToFolderBrowser(){
  const player=$('deCRPlayer'), browser=$('deCRBrowser'), media=$('deCRMedia');
  if(!player||player.classList.contains('decr-hidden')) return false;
  // Stop playback before changing the reader view.
  if(media){media.querySelectorAll('iframe').forEach(f=>{try{f.src='about:blank'}catch(e){}});media.querySelectorAll('video,audio').forEach(v=>{try{v.pause();v.removeAttribute('src');v.querySelectorAll('source').forEach(x=>x.removeAttribute('src'));v.load()}catch(e){}});}
  player.classList.add('decr-hidden');
  if(browser) browser.classList.remove('decr-hidden');

  // Test-Series-style stack: when a subject card launches the player directly,
  // Back returns to the subject-folder grid so another subject can be opened immediately.
  // If a lesson was launched from inside a subject's resource list, return to that list.
  const origin=String(window.__deCoursePlayerOrigin||'home');
  if(origin==='home'){
    currentSubject='';
    currentResourceType='';
    currentFolder='';
  }else{
    currentResourceType='';
    currentFolder=currentSubject||'';
  }
  currentFolderItems=[];
  currentLessonIndex=0;
  lastView='browser';
  // Paint the title before rendering the folder grid so the header never stays on the video title.
  const __deContentTitle = String(currentSubject || currentCourse?.title || currentCourse?.name || 'Course Content');
  // Update BOTH the reader app bar and the title directly under it; otherwise the
  // previous video title can remain visible after returning to Course Content.
  setReaderTopBar(
    __deContentTitle,
    currentSubject ? 'Videos and PDF folder for this subject' : 'Choose a subject or folder'
  );
  const __dePlayerTitle = $('deCRPlayerTitle');
  if (__dePlayerTitle) __dePlayerTitle.textContent = __deContentTitle;
  const __dePlayerDesc = $('deCRPlayerDesc');
  if (__dePlayerDesc) __dePlayerDesc.textContent = currentSubject ? 'Course Content • ' + currentSubject : 'Choose a subject or folder';
  renderFolders();
  hideMsg();
  try{shell?.scrollTo({top:0,behavior:'smooth'})}catch(e){}
  return true;
}
window.addEventListener('de:course-player-back',()=>deCRReturnToFolderBrowser());
async function readerCourseUnlocked(){
 const c=currentCourse&&typeof currentCourse==='object'?currentCourse:{};
 const accessType=String(c.accessType??c.access_type??'').trim().toLowerCase();
 const isFree= c.freeAccess===true || c.isFree===true || accessType==='free' || accessType==='free access' || Number(c.price??c.amount??NaN)===0;
 if(isFree)return true;
 if(!signedInUser||!studentDb||!currentCourseId)return false;
 try{
  const snap=await get(ref(studentDb,`courseAccess/${signedInUser.uid}/${currentCourseId}`));
  if(snap.exists()&&validAccess(snap.val(),currentCourseId))return true;
 }catch(e){console.warn('Course access check:',e);}
 return false;
}
async function refreshReaderFolderLocks(){
 const unlocked=await readerCourseUnlocked();
 $('deCRFolderGrid')?.querySelectorAll('[data-de-folder]').forEach(btn=>btn.classList.toggle('is-locked',!unlocked));
}
function showBrowser(scrollTop=true){lastView='browser';currentFolder='';const __deBrowserTitle=currentSubject==='__ALL_PDFS__'?'PDF Files':(currentResourceType==='pdf'?(currentSubject+' • PDF Files'):(currentSubject||String(currentCourse?.title||currentCourse?.name||'Course Reader')));setReaderTopBar(__deBrowserTitle,currentSubject==='__ALL_PDFS__'?'Choose a subject to view its uploaded PDF files':(currentResourceType==='pdf'?'All PDFs uploaded in this subject':(currentSubject?'Videos and PDF folder for this subject':'Choose a subject')));const __dePT=$('deCRPlayerTitle');if(__dePT)__dePT.textContent=__deBrowserTitle;renderFolders();$('deCRBrowser').classList.remove('decr-hidden');$('deCRPlayer').classList.add('decr-hidden');hideMsg();updateCourseHelpFab();if(scrollTop)shell.scrollTo({top:0,behavior:'smooth'});}
function renderPlaylist(){const items=currentFolderItems;$('deCRListCount').textContent=`${items.length} video/PDF item${items.length===1?'':'s'} • Select to open`; $('deCRList').innerHTML=items.map((it,i)=>{const url=itemUrl(it),pdf=isPdf(it,url),title=it.title||it.fileName||`${pdf?'PDF':'Lecture'} ${i+1}`;return `<button type="button" class="decr-item ${pdf?'pdf':''} ${i===currentLessonIndex?'active':''}" data-de-lesson="${i}"><span class="decr-item-type">${pdf?'▤':'▶'}</span><span class="decr-item-text"><strong>${esc(title)}</strong><small>${pdf?'PDF / DOCUMENT':'VIDEO LECTURE'}${it.description?' • '+esc(it.description):''}</small></span><span class="decr-item-play">›</span></button>`;}).join('');$('deCRList').querySelectorAll('[data-de-lesson]').forEach(btn=>btn.addEventListener('click',()=>renderLesson(Number(btn.dataset.deLesson))));}
function safeLink(url){try{const u=new URL(url,location.href);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
async function renderLesson(index){
 if(!Number.isInteger(index)||index<0||index>=currentFolderItems.length)return;
 currentLessonIndex=index;
 // Bind navigation immediately, before the asynchronous purchase/access check completes.
 $('deCRPrevious').disabled=index===0;
 $('deCRNext').disabled=index===currentFolderItems.length-1;
 $('deCRPrevious').onclick=()=>{if(currentLessonIndex>0)renderLesson(currentLessonIndex-1);};
 $('deCRNext').onclick=()=>{if(currentLessonIndex<currentFolderItems.length-1)renderLesson(currentLessonIndex+1);};
 window.__deLessonRenderToken=(window.__deLessonRenderToken||0)+1;
 const renderToken=window.__deLessonRenderToken;const it=currentFolderItems[index],raw=itemUrl(it),url=safeLink(raw),pdf=isPdf(it,raw),title=String(it.title||it.fileName||(pdf?'Study PDF':`Video Lecture ${index+1}`));
// Keep the top app-bar title synchronized with the currently selected video/PDF.
$('deCRTopTitle').textContent=title; $('deCRTopSub').textContent='';
$('deCRPlayerKicker').textContent=(pdf?'PDF / STUDY RESOURCE':'VIDEO LECTURE')+' • '+currentSemester.toUpperCase();$('deCRPlayerTitle').textContent=title;$('deCRPlayerDesc').textContent=String(it.description||`${currentFolder} • ${currentCourse?.title||currentCourse?.name||'Diploma Engineers Course'}`);const media=$('deCRMedia');media.innerHTML='';media.classList.toggle('pdf',pdf);$('deCRActions').innerHTML='';const unlocked=await readerCourseUnlocked();if(renderToken!==window.__deLessonRenderToken)return;if(!unlocked){$('deCRPlayerDesc').style.display='none';$('deCRPlayerKicker').style.display='none';$('deCRCreditNotice')?.style.setProperty('display','none','important');document.querySelector('.decr-video-feedback')?.style.setProperty('display','none','important');$('deCRMedia').classList.add('decr-locked-media');$('deCRList').style.filter='none';$('deCRList').style.pointerEvents='none';$('deCRList').style.userSelect='none';media.innerHTML=`<div class="decr-lock-preview">
 <button type="button" class="decr-lock-symbol decr-lock-open-payment" id="deCRLockIcon" aria-label="Unlock course and open payment form"><i class="fa-solid fa-lock"></i></button>
 <h3>Course Locked</h3>
 <p class="decr-lock-message">You have not purchased this course. Please purchase it first to play the video.</p>
 <button type="button" id="deCRUnlockBtn"><i class="fa-solid fa-qrcode"></i> Buy Course</button>
 </div>`;
 const openPaymentCard=()=>{
  if(typeof window.openCoursePayment==='function')window.openCoursePayment(currentCourseId);
  else if(typeof window.openPayment==='function')window.openPayment(currentCourseId);
  else alert('Payment form is not available. Please return to Courses and try again.');
 };
 $('deCRLockIcon').onclick=openPaymentCard;
 $('deCRUnlockBtn').onclick=openPaymentCard;$('deCRCounter').textContent=`${index+1} / ${currentFolderItems.length}`;$('deCRPrevious').disabled=index===0;$('deCRNext').disabled=index===currentFolderItems.length-1;$('deCRPrevious').onclick=()=>renderLesson(currentLessonIndex-1);$('deCRNext').onclick=()=>renderLesson(currentLessonIndex+1);$('deCRList').querySelectorAll('[data-de-lesson]').forEach(btn=>btn.classList.toggle('active',Number(btn.dataset.deLesson)===index));return;}$('deCRPlayerDesc').style.display='';$('deCRPlayerKicker').style.display='';const creditNotice=$('deCRCreditNotice');if(creditNotice){creditNotice.open=false;creditNotice.style.display=pdf?'none':'block';} $('deCRMedia').classList.remove('decr-locked-media');document.querySelector('.decr-video-feedback')?.style.removeProperty('display');$('deCRList').style.filter='';$('deCRList').style.pointerEvents='';$('deCRList').style.userSelect='';if(!url){media.innerHTML='<div class="decr-placeholder"><div class="big">📭</div><p>This item has no valid video/PDF URL. Please ask the course administrator to add a resource URL.</p></div>';}else if(pdf){const frame=document.createElement('iframe');frame.src=drivePreview(url)||url;frame.title=title;frame.loading='eager';frame.setAttribute('allow','fullscreen');frame.style.cssText='width:100%;height:100%;min-height:66vh;border:0;background:#fff;';media.appendChild(frame);}else{const drive=drivePreview(url);const embed=youtubeEmbed(url)||vimeoEmbed(url);if(drive){media.innerHTML=`<div class="decr-placeholder"><div class="big">↗</div><p>Google Drive resource को browser में खोलें।</p><a class="decr-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open Google Drive ↗</a></div>`;}else if(embed){const frame=document.createElement('iframe');frame.src=embed;frame.title=title;frame.allow='accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share;fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';media.appendChild(frame);}else if(/\.(mp4|webm|ogg|m4v)(?:[?#]|$)/i.test(url)){const video=document.createElement('video');video.src=url;video.controls=true;video.playsInline=true;video.preload='metadata';media.appendChild(video);}else{media.innerHTML=`<div class="decr-placeholder"><div class="big">▶️</div><p>This video may be hosted on a site that does not allow in-page playback. Use Open Source to view it.</p><a class="decr-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open video / resource ↗</a></div>`;}}
$('deCRActions').innerHTML='';
$('deCRCounter').textContent=`${index+1} / ${currentFolderItems.length}`;$('deCRPrevious').disabled=index===0;$('deCRNext').disabled=index===currentFolderItems.length-1;$('deCRPrevious').onclick=()=>renderLesson(currentLessonIndex-1);$('deCRNext').onclick=()=>renderLesson(currentLessonIndex+1);$('deCRList').querySelectorAll('[data-de-lesson]').forEach(btn=>btn.classList.toggle('active',Number(btn.dataset.deLesson)===index));const active=$('deCRList').querySelector('.decr-item.active');active?.scrollIntoView({block:'nearest',behavior:'smooth'});updateLikeUI();$('deCRRatingSummary').textContent='Rate this video or resource';}
async function loadIntegratedCourse(courseId){const token=++loadingToken;currentCourseId=String(courseId||'');currentCourse=null;currentSubject='';currentFolder='';currentResourceType='';openShell();msg('Loading Course Content…');if(!currentCourseId){msg('Course ID is missing. Return to Courses and open the course again.','error');return;}try{ensureStudentFirebase();const readPromise=get(ref(catalogDb,`courseCatalog/${currentCourseId}`));const courseSnap=await Promise.race([readPromise,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Firebase response timeout. Please check internet and courseCatalog read rules.')),12000))]);if(token!==loadingToken)return;if(!courseSnap.exists()){msg('Course not found. Check Admin Panel → diplomaengineers-869df → courseCatalog and verify this course ID.','error');return;}const course=courseSnap.val()||{};const status=String(course.status??course.courseStatus??course.publicationStatus??'').trim().toLowerCase().replace(/[ _]+/g,'-');if(['paused','pause','on-hold','hold','temporarily-paused','temporarily-suspended','suspended','maintenance','admin-paused'].includes(status)||course.paused===true||course.isPaused===true||course.temporarilyUnavailable===true){msg('<div style="max-width:520px;margin:30px auto;padding:30px 22px;background:#fff;border:1px solid #fed7aa;border-radius:22px;box-shadow:0 14px 40px rgba(15,23,42,.08);text-align:center;color:#334155"><div style="width:62px;height:62px;margin:0 auto 15px;border-radius:20px;background:#fff7ed;color:#ea580c;display:grid;place-items:center;font-size:26px"><i class=\"fa-solid fa-pause\"></i></div><div style="font-size:11px;letter-spacing:1px;font-weight:900;color:#ea580c;text-transform:uppercase">Temporarily Unavailable</div><h2 style="margin:9px 0;color:#0f172a">Course Temporarily Paused</h2><p style="line-height:1.65;margin:0">The admin has temporarily paused this course. Please check back later. Your course access and purchase record remain safe.</p></div>','error');return;}if(!coursePublished(course)){msg('This course is not published yet. Admin must set its status to Approved/Published.','error');return;}showCourse(course);}catch(err){console.error('[Diploma Engineers] Integrated course reader failed:',err);if(token===loadingToken)msg(`Course Content load नहीं हुआ: ${err?.code||err?.message||'Firebase error'}. Internet और diplomaengineers-869df → courseCatalog read permission जाँचें।`, 'error');}}
let deSelectedStars=0;let deCurrentFeedbackKey='';let deCurrentFeedbackTitle='';
function feedbackKey(){const raw=`${currentCourseId}_${currentSemester}_${currentFolder}_${currentLessonIndex}_${itemUrl(currentFolderItems[currentLessonIndex]||{})}`;return raw.toLowerCase().replace(/[^a-z0-9_-]+/g,'_').slice(0,180)||'lesson';}
function updateLikeUI(){const key=feedbackKey(),storeKey='de_likes_'+key;let n=0,liked=false;try{const obj=JSON.parse(localStorage.getItem(storeKey)||'{"count":0,"liked":false}');n=Number(obj.count)||0;liked=!!obj.liked;}catch{}const b=$('deCRLikeBtn');if(b){b.classList.toggle('liked',liked);b.innerHTML=`${liked?'♥':'♡'} Like <span id="deCRLikeCount">${n}</span>`;}}
$('deCRLikeBtn')?.addEventListener('click',async()=>{const rawKey=feedbackKey(),key='de_likes_'+rawKey;let o={count:0,liked:false};try{o=JSON.parse(localStorage.getItem(key)||'{"count":0,"liked":false}')}catch{}const nextLiked=!o.liked;try{localStorage.setItem(key,JSON.stringify({count:Math.max(0,(Number(o.count)||0)+(nextLiked?1:-1)),liked:nextLiked}));}catch{}updateLikeUI();const likeBtn=$('deCRLikeBtn');if(likeBtn)likeBtn.disabled=true;try{if(signedInUser){ensureStudentFirebase();const safeKey=rawKey.replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,180);const likeRef=ref(studentDb,`courseLikes/${currentCourseId}/${safeKey}/${signedInUser.uid}`);if(nextLiked){await set(likeRef,{uid:signedInUser.uid,lessonTitle:String(currentFolderItems[currentLessonIndex]?.title||currentFolderItems[currentLessonIndex]?.fileName||`Lesson ${currentLessonIndex+1}`),courseId:currentCourseId,updatedAt:Date.now()});}else{await set(likeRef,null);}const all=await get(ref(studentDb,`courseLikes/${currentCourseId}/${safeKey}`));const count=all.exists()?Object.keys(all.val()||{}).length:0;const saved={liked:nextLiked,count};try{localStorage.setItem(key,JSON.stringify(saved));}catch{}updateLikeUI();}}catch(err){console.warn('Cloud like sync unavailable; kept local like state.',err);}finally{if(likeBtn)likeBtn.disabled=false;}});
function openLessonRating(){const it=currentFolderItems[currentLessonIndex]||{};deCurrentFeedbackKey=feedbackKey();deCurrentFeedbackTitle=String(it.title||it.fileName||`Lesson ${currentLessonIndex+1}`);deSelectedStars=0;$('deCRRatingItemName').textContent=deCurrentFeedbackTitle;$('deCRRatingStatus').textContent='';$('deCRStars').querySelectorAll('button').forEach(b=>b.classList.remove('active'));$('deCRRatingOverlay').classList.add('show');$('deCRRatingOverlay').setAttribute('aria-hidden','false');}
$('deCRRateBtn')?.addEventListener('click',openLessonRating);$('deCRStars')?.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{deSelectedStars=Number(b.dataset.stars)||0;$('deCRStars').querySelectorAll('button').forEach(x=>x.classList.toggle('active',Number(x.dataset.stars)<=deSelectedStars));}));
function closeLessonRating(){$('deCRRatingOverlay').classList.remove('show');$('deCRRatingOverlay').setAttribute('aria-hidden','true');}
$('deCRRatingCancel')?.addEventListener('click',closeLessonRating);$('deCRRatingOverlay')?.addEventListener('click',e=>{if(e.target.id==='deCRRatingOverlay')closeLessonRating();});
$('deCRRatingSubmit')?.addEventListener('click',async()=>{const status=$('deCRRatingStatus'),btn=$('deCRRatingSubmit');if(!deSelectedStars){status.style.color='#b91c1c';status.textContent='Please select a star rating first.';return;}if(!signedInUser){status.style.color='#b91c1c';status.textContent='Please sign in to submit a rating.';return;}btn.disabled=true;status.style.color='#64748b';status.textContent='Submitting rating…';try{ensureStudentFirebase();let profile={};try{const ps=await get(ref(studentDb,`users/${signedInUser.uid}`));if(ps.exists())profile=ps.val()||{};}catch(profileErr){console.warn('Could not load student profile details:',profileErr);}const payload={uid:signedInUser.uid,name:String(profile.name||profile.fullName||signedInUser.displayName||'Student'),branch:String(profile.branch||profile.branchName||''),courseId:currentCourseId,courseName:String(currentCourse?.title||currentCourse?.name||currentCourse?.courseName||''),semester:currentSemester,folder:currentFolder,lessonTitle:deCurrentFeedbackTitle,resourceUrl:itemUrl(currentFolderItems[currentLessonIndex]||{}),rating:deSelectedStars,mobile:String(profile.mobile||profile.phone||profile.phoneNumber||signedInUser.phoneNumber||''),email:String(profile.email||signedInUser.email||''),college:String(profile.college||profile.diplomaCollege||''),contactEmail:'astar22072006@gmail.com',createdAt:Date.now(),status:'pending'};const node=push(ref(studentDb,`courseRatings/${currentCourseId}`));await set(node,payload);status.style.color='#15803d';status.textContent='✓ Rating submitted successfully! Student and lesson details are saved for admin review. Your video keeps playing.';$('deCRRatingSummary').textContent=`Your rating: ${deSelectedStars}/5 ★`;setTimeout(closeLessonRating,1800);}catch(err){console.error('Course rating submit failed:',err);status.style.color='#b91c1c';status.textContent=/PERMISSION_DENIED|permission_denied/i.test(String(err))?'Firebase Rules are blocking ratings. Install the supplied full Realtime Database Rules in diploma-app-9a378.':'Could not submit rating. Check your connection and sign-in.';}finally{btn.disabled=false;}});
window.openIntegratedCourse=loadIntegratedCourse;
window.deCourseReturnToReader=async function(){
 const ctx=window.__deCourseLinkedContext;if(!ctx||!ctx.courseId)return false;
 window.__deCourseLinkedContext=null;
 try{if(typeof window.navigateTo==='function')window.navigateTo('homePage',true);}catch(e){}
 await loadIntegratedCourse(ctx.courseId);
 // Restore the exact semester/subject folder the student left.
 const waitUntilReady=async()=>{for(let i=0;i<40;i++){if(String(currentCourseId)===String(ctx.courseId)&&currentCourse)break;await new Promise(r=>setTimeout(r,100));}}
 await waitUntilReady();
 if(currentCourse&&String(currentCourseId)===String(ctx.courseId)){
  const sems=semesters();currentSemester=sems.find(v=>v===ctx.semester)||sems.find(v=>v.toLowerCase()===String(ctx.semester||'').toLowerCase())||sems[0]||'All Semesters';
  currentSubject=folderGroups().some(g=>g.name===ctx.subject)?ctx.subject:'';currentFolder='';currentResourceType='';renderSemesters();renderFolders();
  $('deCRTopTitle').textContent=currentSubject||String(currentCourse.title||currentCourse.name||'Course Reader');$('deCRTopSub').textContent=currentSubject?'Videos and PDF folder for this subject':'Choose a subject';
 }
 return true;
};
window.addEventListener('de:open-integrated-course',e=>{const id=e?.detail?.courseId||window.__dePendingCourseId;if(id){window.__dePendingCourseId='';loadIntegratedCourse(id);}});
/* Semester buttons scroll horizontally by swipe/trackpad; arrow controls intentionally removed. */
window.__deStudentAuth=studentAuth;window.__deStudentDatabase=studentDb;
if(studentAuth)onAuthStateChanged(studentAuth,user=>{signedInUser=user;window.__deSignedInStudent=user||null;window.__deStudentAuth=studentAuth;window.__deStudentDatabase=studentDb;});
if(window.__dePendingCourseId){const id=window.__dePendingCourseId;window.__dePendingCourseId='';loadIntegratedCourse(id);}

}
await runModule13();

async function runModule14() {
const {initializeApp, getApps} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase, ref, onValue} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const iqConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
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


}
await runModule14();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n const root=document.getElementById('deFirebaseCourseDetail');if(!root)return;\n let activeId='',previousOverflow='';\n const $=id=>document.getElementById(id);\n const esc=v=>String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\n function close(){\n  root.classList.remove('show');\n  root.setAttribute('aria-hidden','true');\n  document.body.style.overflow=previousOverflow;\n  // Course Details back must return to the in-app Course Section page,\n  // never delegate to browser history (which can exit the application).\n  if(typeof window.navigateTo==='function'){\n    window.navigateTo('coursePage', false);\n  }else{\n    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active-page'));\n    document.getElementById('coursePage')?.classList.add('active-page');\n  }\n}\n function openReaderFromDetail(id){\n  const courseId=String(id||activeId||'');\n  if(!courseId){console.error('[Diploma Engineers] Course Content clicked without a course id.');return;}\n  window.__deCourseActiveDetailId=courseId;\n  window.__deCourseReaderReturnToDetail=true;\n  window.__deCoursePreviousPageId='coursePage';\n  // Hide only the details overlay. Do not run its Back handler or route to Profile/Home.\n  root.classList.remove('show');root.setAttribute('aria-hidden','true');\n  document.body.style.overflow='hidden';\n  if(typeof window.openIntegratedCourse==='function')window.openIntegratedCourse(courseId);\n  else{window.__dePendingCourseId=courseId;window.dispatchEvent(new CustomEvent('de:open-integrated-course',{detail:{courseId}}));}\n }\n // Capture the Course Content action before any delegated app/profile navigation can receive it.\n document.addEventListener('click',function(e){\n  const btn=e.target.closest('#deFirebaseCourseDetail [data-fcd-tab=\"content\"],#deFirebaseCourseDetail #deFcdOpenContent');\n  if(!btn)return;\n  e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();\n  openReaderFromDetail(activeId||window.__deCourseActiveDetailId||'');\n },true);\n function openTab(tab){root.querySelectorAll('[data-fcd-tab]').forEach(b=>b.classList.toggle('active',b.dataset.fcdTab===tab));$('deFcdDetailsPanel').classList.toggle('active',tab==='details');$('deFcdContentPanel').classList.toggle('active',tab==='content');}\n const DAY_MS=24*60*60*1000;\n function dateLabel(ms){return ms?new Date(ms).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'Not recorded';}\n async function refreshDetailValidity(id){\n   const el=$('deFcdValidityText'); if(!el)return;\n   const inline=$('deFcdValidityInline'),inlineText=$('deFcdValidityInlineText'),buy=$('deFcdBuy'),priceBadge=$('deFcdPrice');\n   const showInline=(text,approved)=>{if(inlineText)inlineText.textContent=text;if(inline)inline.style.display=approved?'block':'none';if(buy)buy.classList.toggle('de-access-approved',!!approved);if(priceBadge&&approved)priceBadge.style.display='none';else if(priceBadge)priceBadge.style.display='';};\n   showInline('Course validity: 210 days from successful Cashfree payment.',false);\n   el.textContent='This course is valid for 210 days from successful Cashfree payment. Checking payment status\u2026';\n   try{\n     if(typeof ensureStudentFirebase==='function')ensureStudentFirebase();\n     const user=window.__deStudentAuth?.currentUser||window.__deSignedInStudent||window.__deMainAuth?.currentUser||null;\n     if(!user?.uid){el.textContent='This course is valid for 210 days from successful Cashfree payment. Your exact expiry date will appear after payment verification.';showInline('Course validity: 210 days from successful Cashfree payment.',false);return;}\n     const v=await window.__deCourseGetApprovalRecord(user.uid,id);\n     if(!v){el.textContent='This course is valid for 210 days from successful Cashfree payment. Your exact expiry date will appear here after payment verification.';showInline('Course validity: 210 days from successful Cashfree payment.',false);return;}\n     const {approvedAt,expiresAt}=window.__deCourseRecordDates(v);\n     if(!approvedAt||!expiresAt){el.textContent='This course is valid for 210 days from successful Cashfree payment. The exact expiry date will appear after payment verification.';showInline('Course validity: 210 days from successful Cashfree payment.',false);return;}\n     const left=Math.max(0,Math.ceil((expiresAt-Date.now())/DAY_MS));\n     const state=Date.now()>=expiresAt?'EXPIRED':`${left} day${left===1?'':'s'} remaining`;\n     el.innerHTML=`<strong>Course expires on: ${dateLabel(expiresAt)}</strong><br>Payment verified: ${dateLabel(approvedAt)}<br><strong style=\"color:${left?'#166534':'#b91c1c'}\">${state}</strong>`;\n     const valid=Date.now()<expiresAt;showInline(`Valid till ${dateLabel(expiresAt)} \u00b7 ${state}`,valid);\n   }catch(err){console.warn('[Course Detail validity]',err);el.textContent='Could not load your course expiry date. Please refresh and check your internet connection.';showInline('Could not load validity. Please refresh and check your connection.',false);}\n }\n\n window.openFirebaseCourseDetails=async function(id){\n  id=String(id||'');\n  const c=(window.__deAdminCourseCatalog||{})[id];\n  if(!c){\n    // A missing local catalog entry may be a course the student already purchased\n    // but the Admin later deleted. Check courseAccess + Firebase catalog first.\n    if(typeof window.deHandleDeletedPurchasedCourseOpen==='function'){\n      await window.deHandleDeletedPurchasedCourseOpen(id);\n      return;\n    }\n    if(typeof window.openIntegratedCourse==='function')window.openIntegratedCourse(id);else window.__dePendingCourseId=id;\n    return;\n  }\n  // Explore always opens course details so approved students can see the validity date under the title.\n  activeId=id;window.__deCourseActiveDetailId=id;const title=c.title||c.name||c.courseName||'Course',branch=c.branch||c.category||'Diploma Engineering',price=Number(c.price??c.amount??99)||99;\n  const banner=c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||'';\n  $('deFcdBanner').querySelector('img')?.remove();if(banner){const img=document.createElement('img');img.src=banner;img.alt=title+' banner';img.onerror=()=>img.remove();$('deFcdBanner').prepend(img);}\n  $('deFcdTitle').textContent=title;$('deFcdBranch').textContent=branch;$('deFcdPrice').innerHTML='<i class=\"fa-solid fa-share-nodes\"></i>';$('deFcdPrice').setAttribute('aria-label','Share '+title+' course poster');$('deFcdBuy').innerHTML='<i class=\"fa-solid fa-qrcode\"></i> Buy Course \u2022 \u20b9'+price;\n  $('deFcdDescription').textContent=c.description||'Video lectures, PDF notes and study resources.';\n  const items=Array.isArray(c.items)?c.items:(Array.isArray(c.content)?c.content:[]);$('deFcdCount').textContent=items.length+' lecture / PDF items included';\n  const list=$('deFcdContentList');\n  if(items.length){list.innerHTML=items.slice(0,30).map((it,i)=>{const obj=typeof it==='string'?{title:it}:it||{};return '<div class=\"de-fcd-content-item\"><span class=\"de-fcd-content-icon\"><i class=\"fa-solid '+(/pdf|file|document/i.test(String(obj.type||obj.title||obj.name||''))?'fa-file-pdf':'fa-play-circle')+'\"></i></span><span>'+esc(obj.title||obj.name||obj.fileName||obj.subject||('Course Resource '+(i+1)))+'</span></div>';}).join('');}\n  else list.innerHTML='<div class=\"de-fcd-content-item\"><span class=\"de-fcd-content-icon\"><i class=\"fa-solid fa-folder-open\"></i></span><span>Semester-wise folders, subject resources, video lectures and PDF notes</span></div>';\n  openTab('details');previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';root.classList.add('show');root.setAttribute('aria-hidden','false');refreshDetailValidity(activeId);\n };\n $('deFcdBack').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();close();});root.addEventListener('click',e=>{if(e.target===root)close();});\n root.querySelectorAll('[data-fcd-tab]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();if(b.dataset.fcdTab==='content'){openReaderFromDetail(activeId);return;}openTab('details');}));\n $('deFcdBuy').addEventListener('click',async(e)=>{e.preventDefault();e.stopPropagation();const id=activeId;for(let i=0;i<25&&typeof window.openCoursePayment!=='function';i++)await new Promise(r=>setTimeout(r,80));if(typeof window.openCoursePayment==='function'){window.openCoursePayment(id);}else{console.error('[Diploma Engineers] Payment module did not initialize; check Firebase module/network errors.');alert('Payment system is still loading. Please refresh the app and try again.');}});\n async function makeCoursePoster(shareTextOnly=false){\n   const c=(window.__deAdminCourseCatalog||{})[String(activeId)]||{};\n   const title=String(c.title||c.name||c.courseName||$('deFcdTitle').textContent||'Course');\n   const branch=String(c.branch||c.category||'Diploma Engineering');\n   const price=Number(c.price??c.amount??99)||99;\n   const desc=String(c.description||c.desc||c.details||c.about||'Video lectures, PDF notes and study resources.');\n   const appUrl='https://diplomaengineers.vercel.app/';\n   const courseUrl=appUrl+'?courseId='+encodeURIComponent(activeId);\n   const message='\ud83c\udf93 DIPLOMA ENGINEERS\\n\\n\ud83d\udcda Course: '+title+'\\n\ud83c\udfeb Branch: '+branch+'\\n\\n\ud83d\udcdd About Course:\\n'+desc+'\\n\\n\ud83d\udcb0 Course Price: \u20b9'+price+'\\n\\n\ud83d\udd0e Explore Course: '+courseUrl+'\\n\ud83d\uded2 Buy Course: Diploma Engineers App \u0916\u094b\u0932\u0947\u0902 \u0914\u0930 \u0905\u092a\u0928\u093e \u0915\u094b\u0930\u094d\u0938 \u091a\u0941\u0928\u0947\u0902\u0964\\n\\n\ud83c\udf10 App Link:\\n'+appUrl+'\\n\\n\ud83d\udcf2 More Information / WhatsApp:\\n97959810987 (WhatsApp: https://wa.me/9197959810987)\\n\\n\ud83d\ude80 The Students\u2019 Trusted Learning Platform\\nLearn Today, Build Tomorrow!';\n   if(shareTextOnly){await shareCourseText(message,title);return;}\n\n   // Create a share PNG containing the course banner PLUS the Explore and Buy buttons below it.\n   // The actual app buttons remain interactive; these are visual buttons in the share poster.\n   const W=1200,BH=635,FOOT=165,H=BH+FOOT,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;\n   const ctx=canvas.getContext('2d');\n   const bannerEl=$('deFcdBanner');\n   const visibleImg=bannerEl?.querySelector('img');\n   const imageUrl=(visibleImg&&visibleImg.currentSrc)||c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||'';\n   let imageDrawn=false;\n   if(imageUrl){\n     try{\n       const img=new Image();img.crossOrigin='anonymous';\n       await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=imageUrl;});\n       const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;\n       if(iw&&ih){const scale=Math.max(W/iw,BH/ih),sw=W/scale,sh=BH/scale,sx=(iw-sw)/2,sy=(ih-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,0,0,W,BH);imageDrawn=true;}\n     }catch(err){console.warn('[Course share] Banner image could not be embedded; using a clean fallback poster.',err);}\n   }\n   if(!imageDrawn){\n     const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#08264d');grad.addColorStop(.58,'#1262b5');grad.addColorStop(1,'#f28a20');ctx.fillStyle=grad;ctx.fillRect(0,0,W,BH);\n     ctx.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<12;i++){ctx.beginPath();ctx.arc(70+i*100,90+(i%3)*45,62,0,Math.PI*2);ctx.fill();}\n     ctx.fillStyle='#fff';ctx.font='900 48px Arial';ctx.fillText('DIPLOMA ENGINEERS',55,95);\n     ctx.fillStyle='#ffdb36';ctx.font='800 22px Arial';ctx.fillText('THE STUDENTS\u2019 TRUSTED LEARNING PLATFORM',58,133);\n   }\n   // Match the app card's bottom title overlay while keeping the PNG image-only.\n   const shade=ctx.createLinearGradient(0,BH*.52,0,BH);shade.addColorStop(0,'rgba(2,10,28,0)');shade.addColorStop(1,'rgba(2,10,28,.82)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,BH);\n   // Share icon at top-right, as seen on the course card; no UPI or price badge.\n   const sx=W-88,sy=82;ctx.save();ctx.shadowColor='rgba(0,0,0,.20)';ctx.shadowBlur=18;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx,sy,43,0,Math.PI*2);ctx.fill();ctx.restore();\n   ctx.strokeStyle='#245be8';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx-11,sy);ctx.lineTo(sx+10,sy-12);ctx.moveTo(sx-11,sy);ctx.lineTo(sx+10,sy+12);ctx.stroke();\n   [[sx-14,sy,7],[sx+14,sy-16,7],[sx+14,sy+16,7]].forEach(([x,y,r])=>{ctx.fillStyle='#245be8';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();});\n   ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='900 43px Arial';\n   const titleLines=[];let line='';for(const word of title.split(/\\s+/)){const test=line?line+' '+word:word;if(ctx.measureText(test).width>W-100&&line){titleLines.push(line);line=word;}else line=test;}if(line)titleLines.push(line);\n   const shown=titleLines.slice(-2);const titleY=BH-105-(shown.length-1)*49;shown.forEach((t,i)=>ctx.fillText(t,48,titleY+i*49));\n   ctx.fillStyle='#e2e8f0';ctx.font='700 25px Arial';ctx.fillText(branch.slice(0,90),50,BH-30);\n\n   // Bottom action strip: two clear buttons like the course card preview.\n   ctx.fillStyle='#ffffff';ctx.fillRect(0,BH,W,FOOT);\n   const margin=28,gap=24,btnY=BH+29,btnH=107,btnW=(W-margin*2-gap)/2;\n   function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}\n   // Explore button\n   ctx.save();ctx.shadowColor='rgba(37,99,235,.15)';ctx.shadowBlur=16;ctx.shadowOffsetY=5;roundRect(margin,btnY,btnW,btnH,28);ctx.fillStyle='#eff6ff';ctx.fill();ctx.restore();\n   roundRect(margin,btnY,btnW,btnH,28);ctx.lineWidth=3;ctx.strokeStyle='#bfdbfe';ctx.stroke();\n   ctx.fillStyle='#2563eb';ctx.font='900 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('\u25c9  Explore',margin+btnW/2,btnY+btnH/2);\n   // Buy Course button\n   const bx=margin+btnW+gap;ctx.save();ctx.shadowColor='rgba(37,99,235,.24)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;roundRect(bx,btnY,btnW,btnH,28);const buyGrad=ctx.createLinearGradient(bx,btnY,bx+btnW,btnY+btnH);buyGrad.addColorStop(0,'#2563eb');buyGrad.addColorStop(1,'#1d4ed8');ctx.fillStyle=buyGrad;ctx.fill();ctx.restore();\n   ctx.fillStyle='#ffffff';ctx.font='900 31px Arial';ctx.fillText('\u25a6  Buy Course \u20b9'+price,bx+btnW/2,btnY+btnH/2);ctx.textAlign='left';ctx.textBaseline='alphabetic';\n\n   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));\n   if(!blob){await shareCourseText(message,title);return;}\n   const file=new File([blob],(title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'course')+'.png',{type:'image/png'});\n   try{\n     if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file],text:message})){\n       // Share the PNG and the full caption in the SAME native share action.\n       await navigator.share({title:title+' | Diploma Engineers',text:message,files:[file]});\n       return;\n     }\n   }catch(e){if(e&&e.name==='AbortError')return;}\n   // Unsupported file sharing: download the course poster PNG with Explore/Buy buttons, then open the caption in WhatsApp.\n   const objectUrl=URL.createObjectURL(blob);const a=document.createElement('a');a.href=objectUrl;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),2000);\n   shareCourseText(message,title,true);\n }\n async function shareCourseText(message,title,downloaded=false){\n   const waUrl='https://wa.me/?text='+encodeURIComponent(message);\n   // If image sharing is unsupported, open WhatsApp with the exact caption.\n   // The downloaded PNG must be attached manually; browsers cannot attach it to a wa.me URL.\n   if(downloaded){\n     const go=confirm('Course PNG poster downloaded. Open WhatsApp with the course message?\\n\\nWhen WhatsApp opens, attach the downloaded PNG to send the image and message together.');\n     if(go)window.open(waUrl,'_blank','noopener,noreferrer');\n     return;\n   }\n   try{\n     if(navigator.share){\n       await navigator.share({title:title+' | Diploma Engineers',text:message});\n       return;\n     }\n   }catch(e){if(e&&e.name==='AbortError')return;}\n   try{\n     if(navigator.clipboard&&window.isSecureContext){\n       await navigator.clipboard.writeText(message);\n       const go=confirm('Course message copied. Open WhatsApp to share it?');\n       if(go)window.open(waUrl,'_blank','noopener,noreferrer');\n       return;\n     }\n   }catch(e){}\n   const go=confirm('Open WhatsApp with course details?');\n   if(go)window.open(waUrl,'_blank','noopener,noreferrer');\n   else window.prompt('Copy course details:',message);\n }\n $('deFcdPrice').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();makeCoursePoster(false);});\n $('deFcdShareText').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();makeCoursePoster(true);});\n document.addEventListener('click',async function(e){const btn=e.target.closest&&e.target.closest('[data-course-share]');if(!btn)return;e.preventDefault();e.stopPropagation();const id=String(btn.getAttribute('data-course-share')||'');if(!id)return;if(typeof window.openFirebaseCourseDetails==='function'){await window.openFirebaseCourseDetails(id);setTimeout(()=>makeCoursePoster(false),180);}},true);\n $('deFcdOpenContent').addEventListener('click',()=>openReaderFromDetail(activeId));\n document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('show'))close();});\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  function boot(){\n    const root=document.getElementById('deFirebaseCourseDetail');\n    if(root && root.parentElement!==document.body) document.body.appendChild(root);\n    // Capture Explore clicks before any parent/card handlers can swallow them.\n    document.addEventListener('click',function(e){\n      const btn=e.target && e.target.closest ? e.target.closest('[data-admin-course-explore]') : null;\n      if(!btn)return;\n      e.preventDefault(); e.stopPropagation();\n      const id=String(btn.getAttribute('data-admin-course-explore')||'');\n      if(!id)return;\n      const catalog=window.__deAdminCourseCatalog||{};\n      if(catalog[id] && typeof window.openFirebaseCourseDetails==='function'){\n        window.openFirebaseCourseDetails(id);\n      }else{\n        // Firebase catalog can arrive after the user taps Explore. Retry briefly.\n        let tries=0; const timer=setInterval(function(){\n          tries++;\n          if((window.__deAdminCourseCatalog||{})[id] && typeof window.openFirebaseCourseDetails==='function'){\n            clearInterval(timer); window.openFirebaseCourseDetails(id);\n          }else if(tries>=30){\n            clearInterval(timer);\n            if(typeof window.openFirebaseCourseDetails==='function') window.openFirebaseCourseDetails(id);\n            else alert('Course details are still loading. Please wait a moment and tap Explore again.');\n          }\n        },200);\n      }\n    },true);\n    // Ensure the detail overlay has a visible layout even if older CSS overrides exist.\n    const style=document.createElement('style');\n    style.textContent='#deFirebaseCourseDetail.show{display:block!important;visibility:visible!important;opacity:1!important}#deFirebaseCourseDetail{z-index:2147483000!important}';\n    document.head.appendChild(style);\n  }\n  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n const box=document.getElementById('deQrInlinePreview'); if(!box)return;\n const preview=box.querySelector('img'); const close=()=>{box.classList.remove('is-open');box.setAttribute('aria-hidden','true');preview.removeAttribute('src');};\n document.addEventListener('click',function(e){\n   const img=e.target.closest('img'); if(!img)return;\n   const src=img.currentSrc||img.src||'';\n   const looksQr=img.classList.contains('payment-qr') || /qr/i.test((img.alt||'')+' '+(img.className||'')+' '+src) || /paymentOverlay/.test(img.closest('#paymentOverlay')?.id||'');\n   if(!looksQr || !src)return;\n   e.preventDefault(); e.stopPropagation(); preview.src=src; box.classList.add('is-open');box.setAttribute('aria-hidden','false');\n },true);\n box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.de-qr-preview-close'))close();});\n document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('is-open')){e.preventDefault();close();}});\n const payment=document.getElementById('paymentOverlay');\n if(payment){new MutationObserver(()=>{const hidden=payment.getAttribute('aria-hidden')==='true'||getComputedStyle(payment).display==='none';if(hidden&&box.classList.contains('is-open'))close();}).observe(payment,{attributes:true,attributeFilter:['aria-hidden','style','class']});}\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  function hideLoader(){\n    var loader=document.getElementById('page-loader');\n    if(loader){loader.classList.add('hide');loader.style.pointerEvents='none';}\n    document.body.style.overflow='';\n  }\n  window.addEventListener('load',function(){setTimeout(hideLoader,900);},{once:true});\n  setTimeout(hideLoader,4500);\n  document.addEventListener('DOMContentLoaded',function(){\n    setTimeout(function(){\n      var loader=document.getElementById('page-loader');\n      if(loader && loader.classList.contains('hide'))return;\n      var app=document.getElementById('app'), auth=document.getElementById('authPage');\n      if((app && getComputedStyle(app).display!=='none') || (auth && getComputedStyle(auth).display!=='none')) hideLoader();\n    },1800);\n  });\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n setInterval(function(){\n   var b=document.getElementById('deCRValidityBanner');if(!b||!b.isConnected)return;\n   var state=b.querySelector('.decr-validity-state');if(!state)return;\n   var match=(state.textContent||'').match(/^(\\d+) day(s)? remaining$/);\n   if(match&&window.__deCourseValidityExpiry){var left=Math.max(0,Math.ceil((window.__deCourseValidityExpiry-Date.now())/86400000));state.textContent=left?left+' day'+(left===1?'':'s')+' remaining':'EXPIRED';b.classList.toggle('expired',left===0);}\n },60000);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n const $=id=>document.getElementById(id);\n let previousPageId='', wasOpen=false;\n function shellOpen(){const s=$('deCourseShell');return !!(s&&s.classList.contains('de-open')&&getComputedStyle(s).display!=='none');}\n function activePageId(){const p=document.querySelector('.page.active-page');return p?p.id:'';}\n const shell=$('deCourseShell');\n if(shell){\n   const observer=new MutationObserver(function(){\n     const open=shellOpen();\n     if(open&&!wasOpen){previousPageId=activePageId()||window.__deCoursePreviousPageId||'';window.__deCoursePreviousPageId=previousPageId;}\n     wasOpen=open;\n   });\n   observer.observe(shell,{attributes:true,attributeFilter:['class','style']});\n }\n const originalBack=window.deCRGoBack;\n window.deCRGoBack=function(){\n   if(!shellOpen()){if(typeof originalBack==='function')return originalBack.apply(this,arguments);return;}\n   const p=$('deCRPlayer');\n   if(p&&!p.classList.contains('decr-hidden')&&typeof window.deCRReturnToFolderBrowser==='function')return window.deCRReturnToFolderBrowser();\n   // The original handler owns the real module-scoped subject/folder state.\n   // Always delegate to it so Back walks subject/PDF/root in the correct order.\n   if(typeof originalBack==='function')return originalBack.apply(this,arguments);\n   if(typeof window.closeShell==='function')window.closeShell();\n   const target=previousPageId&&$(previousPageId)?previousPageId:(window.__deCoursePreviousPageId&&$(window.__deCoursePreviousPageId)?window.__deCoursePreviousPageId:'coursePage');\n   if(typeof window.navigateTo==='function')window.navigateTo(target,false);\n   else document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active-page',p.id===target));\n };\n})();\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule21() {
const {getApps, initializeApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getAuth, onAuthStateChanged} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");const {getDatabase, ref, get, push, set} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");(()=>{
 const overlay=document.getElementById('deAutoFeedbackOverlay'); if(!overlay)return;
 const cfg={apiKey:'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ',authDomain:'diploma-app-9a378.firebaseapp.com',databaseURL:'https://diploma-app-9a378-default-rtdb.firebaseio.com',projectId:'diploma-app-9a378',storageBucket:'diploma-app-9a378.firebasestorage.app',messagingSenderId:'160233059797',appId:'1:160233059797:web:be38130ed64f8bd0afb95c'};
 let app=getApps().find(a=>a.name==='[DEFAULT]'); if(!app) app=getApps().find(a=>a.options?.projectId===cfg.projectId)||initializeApp(cfg);
 const auth=getAuth(app), db=getDatabase(app); let stars=0, user=null, activeMs=0, lastTick=Date.now(), timer=null, checked=false, submitting=false;
 const $=id=>document.getElementById(id);
 const localKey=uid=>'de_auto_feedback_done_'+uid;
 function closeCard(){overlay.classList.remove('deaf-show');overlay.setAttribute('aria-hidden','true');document.body.style.overflow='';}
 function openCard(){if(overlay.classList.contains('deaf-show'))return;overlay.classList.add('deaf-show');overlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
 function resetTime(){lastTick=Date.now();}
 async function hasSubmitted(u){
  try{if(localStorage.getItem(localKey(u.uid))==='1')return true;}catch{}
  try{const snap=await get(ref(db,'feedback'));if(snap.exists()){let found=false;snap.forEach(c=>{if((c.val()||{}).uid===u.uid)found=true;});if(found){try{localStorage.setItem(localKey(u.uid),'1')}catch{}return true;}}}catch(e){console.warn('Auto-feedback previous-submission check failed:',e);}
  return false;
 }
 async function checkEligibility(){if(checked||!user)return;const already=await hasSubmitted(user);if(already){checked=true;return;}checked=true;}
 function tick(){const now=Date.now(),delta=Math.min(now-lastTick,2000);lastTick=now;if(document.visibilityState==='visible'&&document.hasFocus())activeMs+=delta;if(activeMs>=120000&&user&&!overlay.classList.contains('deaf-show')){if(!checked){checkEligibility().then(()=>{if(checked&&user&&!overlay.classList.contains('deaf-show'))hasSubmitted(user).then(done=>{if(!done)openCard()})});}else{hasSubmitted(user).then(done=>{if(!done)openCard()});}}}
 onAuthStateChanged(auth,async u=>{user=u;activeMs=0;checked=false;resetTime();if(u){await checkEligibility();} });
 timer=setInterval(tick,1000);document.addEventListener('visibilitychange',resetTime);window.addEventListener('focus',resetTime);window.addEventListener('blur',resetTime);
 $('deafStars').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{stars=Number(b.dataset.rating);$('deafStars').querySelectorAll('button').forEach(x=>x.classList.toggle('active',Number(x.dataset.rating)<=stars));}));
 $('deafBack').addEventListener('click',closeCard);$('deafThanksBack').addEventListener('click',closeCard);
 $('deafSubmit').addEventListener('click',async()=>{
  if(submitting)return;const message=$('deafMessage').value.trim(),status=$('deafStatus');
  if(!user){status.textContent='Please log in to submit feedback. You can continue using the app with Back to App.';return;}
  if(!stars){status.textContent='Please select a star rating.';return;}if(!message){status.textContent='Please write your feedback first.';return;}
  submitting=true;$('deafSubmit').disabled=true;$('deafSubmit').textContent='Submitting…';status.textContent='';
  try{
   const profileSnap=await get(ref(db,'users/'+user.uid)).catch(()=>null),profile=profileSnap?.exists()?profileSnap.val()||{}:{};
   const data={uid:user.uid,name:String(profile.name||profile.fullName||user.displayName||'Engineer'),email:String(profile.email||user.email||''),branch:String(profile.branch||profile.branchName||'Diploma Member'),mobile:String(profile.mobile||profile.phone||profile.phoneNumber||user.phoneNumber||''),profilePic:String(profile.profilePic||user.photoURL||''),rating:stars,message,createdAt:Date.now(),source:'2-minute-app-prompt'};
   await set(push(ref(db,'feedback')),data);try{localStorage.setItem(localKey(user.uid),'1')}catch{}
   $('deafFormView').style.display='none';$('deafThanksView').style.display='block';
  }catch(err){console.error('Automatic feedback submission failed:',err);status.textContent=/PERMISSION_DENIED|permission_denied/i.test(String(err))?'Firebase Rules are blocking feedback. Please check the feedback write permission.':'Could not submit feedback. Please check your internet and try again.';}
  finally{submitting=false;$('deafSubmit').disabled=false;$('deafSubmit').textContent='Submit Feedback';}
 });
})();

}
await runModule21();

async function runModule22() {
const {getApp, getApps, initializeApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase, ref, get} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const snConfig={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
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

}
await runModule22();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n 'use strict';\n const $=id=>document.getElementById(id);\n let handling=false, courseHistoryGuard=false;\n const activePage=()=>document.querySelector('.page.active-page')?.id||'homePage';\n const shell=()=> $('deCourseShell');\n const shellOpen=()=>{const x=shell();return !!(x&&x.classList.contains('de-open')&&getComputedStyle(x).display!=='none');};\n const playerOpen=()=>{const x=$('deCRPlayer');return !!(shellOpen()&&x&&!x.classList.contains('decr-hidden')&&getComputedStyle(x).display!=='none');};\n const detailOpen=()=>{const x=$('deFirebaseCourseDetail');return !!(x&&x.classList.contains('show'));};\n function qrOpen(){const x=$('paymentOverlay');return !!(x&&(x.getAttribute('aria-hidden')==='false'||(getComputedStyle(x).display!=='none'&&getComputedStyle(x).visibility!=='hidden')));}\n function stepBack(){\n  if(handling)return true; handling=true;\n  try{\n   if(qrOpen()){const b=$('paymentClose');if(b)b.click();else{$('paymentOverlay').style.display='none';$('paymentOverlay').setAttribute('aria-hidden','true');}return true;}\n   const preview=$('deQrPreview')||$('deQRPreview');if(preview&&preview.classList.contains('is-open')){preview.classList.remove('is-open');preview.setAttribute('aria-hidden','true');return true;}\n   if(detailOpen()){const b=$('deFcdBack');if(b)b.click();else $('deFirebaseCourseDetail').classList.remove('show');return true;}\n   if(shellOpen()){\n    // The reader's original module-scoped handler knows the exact subject, PDF and video state.\n    if(typeof window.deCRGoBack==='function'){window.deCRGoBack();return true;}\n    return true;\n   }\n   const page=activePage();\n   if(page==='importantQuestionsPage'&&typeof window.iqNavigateBack==='function'){window.iqNavigateBack();return true;}\n   if((page==='sortNotesPage'||page==='shortNotesPage')&&typeof window.deShortNotesGoBack==='function'){\n    if(window.deShortNotesGoBack())return true;\n   }\n   if(page==='testRunnerPage'){window.navigateTo?.('testSeriesPage',false);return true;}\n   if(page==='testSeriesPage'&&typeof window.deTsGoBack==='function'&&window.__deTsPathHasFolder?.()){window.deTsGoBack();return true;}\n   if(page!=='homePage'){\n    if(history.state&&history.state.pageId){history.back();return true;}\n    window.navigateTo?.('homePage',false);return true;\n   }\n   return false;\n  } finally {setTimeout(()=>{handling=false;},80);}\n }\n window.__deUnifiedBack=stepBack;\n window.goBack=stepBack;\n // Catch both top-bar buttons before older inline/delegated handlers.\n document.addEventListener('click',function(e){\n  const b=e.target.closest('#deCRBack');\n  if(!b)return;\n  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();\n  if(typeof window.deCRGoBack==='function')window.deCRGoBack();\n },true);\n // App's global back arrow.\n document.addEventListener('click',function(e){const b=e.target.closest('#headerBackBtn');if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const readerShell=document.getElementById('deCourseShell');if(readerShell&&readerShell.classList.contains('de-open')&&typeof window.deCRGoBack==='function')window.deCRGoBack();else stepBack();},true);\n // Add a browser/Android Back history layer when Course Details opens.\n const detailRoot=$('deFirebaseCourseDetail');\n if(detailRoot){\n  let detailWas=false;\n  new MutationObserver(()=>{\n   const now=detailOpen();\n   if(now&&!detailWas)history.pushState({__deCourseDetailBackLayer:true},'',location.href);\n   detailWas=now;\n  }).observe(detailRoot,{attributes:true,attributeFilter:['class','style','aria-hidden']});\n }\n // Give the course reader a browser-history layer when it opens. Re-arm it after each\n // browser/Android Back so one press moves one internal reader level, not to Home.\n const x=shell();\n if(x){\n  let was=false;\n  new MutationObserver(()=>{\n   const now=shellOpen();\n   if(now&&!was){history.pushState({__deCourseBackLayer:true},'',location.href);courseHistoryGuard=true;}\n   was=now;\n  }).observe(x,{attributes:true,attributeFilter:['class','style']});\n }\n window.addEventListener('popstate',function(e){\n  if(qrOpen()||detailOpen()||shellOpen()){\n   e.stopImmediatePropagation();e.preventDefault();\n   if(shellOpen())history.pushState({__deCourseBackLayer:true},'',location.href);\n   stepBack();return;\n  }\n  const page=activePage();\n  if(page==='importantQuestionsPage'){\n   const reader=$('iqAppReader'),crumb=$('iqAppCrumbs');\n   if((reader&&!reader.hidden)||(crumb&&crumb.textContent.trim())){e.stopImmediatePropagation();e.preventDefault();history.pushState({__deIQBackLayer:true},'',location.href);stepBack();}\n  }else if((page==='sortNotesPage'||page==='shortNotesPage')&&typeof window.deShortNotesGoBack==='function'){\n   e.stopImmediatePropagation();e.preventDefault();history.pushState({__deSNBackLayer:true},'',location.href);stepBack();\n  }else if(page==='testSeriesPage'&&window.__deTsPathHasFolder?.()){\n   e.stopImmediatePropagation();e.preventDefault();history.pushState({__deTSBackLayer:true},'',location.href);stepBack();\n  }else if(page==='testRunnerPage'){\n   e.stopImmediatePropagation();e.preventDefault();stepBack();\n  }\n },true);\n document.addEventListener('keydown',function(e){if(e.key==='Escape'&&stepBack()){e.preventDefault();e.stopPropagation();}},true);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n const sync=()=>{\n  const coins=document.getElementById('navCoinCount')?.textContent?.trim();\n  const streak=document.getElementById('navStreakCount')?.textContent?.trim();\n  [['deFcdHeaderCoins',coins],['deCRHeaderCoins',coins],['deFcdHeaderStreak',streak],['deCRHeaderStreak',streak]].forEach(([id,value])=>{\n   const el=document.getElementById(id);if(el&&value)el.textContent=value;\n  });\n };\n sync();setInterval(sync,1000);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n 'use strict';\n if(window.__deMobileBackFinalV9)return;\n window.__deMobileBackFinalV9=true;\n\n const stack=[];\n let lastPage=document.querySelector('.page.active-page')?.id||'homePage';\n let routing=false;\n const pageNow=()=>document.querySelector('.page.active-page')?.id||'homePage';\n const isVisible=el=>!!(el&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden'&&el.getAttribute('aria-hidden')!=='true');\n\n // Wrap the FINAL router (including the payment/admin wrappers installed earlier).\n function installRouterWrapper(){\n  const current=window.navigateTo;\n  if(typeof current!=='function'||current.__deBackV9)return;\n  const wrapped=function(pageId,pushToHistory=true){\n   const from=pageNow();\n   if(!routing&&pageId&&pageId!==from){\n    stack.push(from);\n    if(stack.length>80)stack.shift();\n   }\n   // When leaving a course reader, hide its overlay so profile/notifications\n   // and other destination pages are not covered by the course shell.\n   if(pageId&&pageId!=='coursePage'&&pageId!=='homePage'){\n    const shell=document.getElementById('deCourseShell');\n    if(shell&&isVisible(shell)){\n     shell.setAttribute('aria-hidden','true');\n     shell.classList.add('decr-hidden');\n     shell.style.display='none';\n    }\n   }\n   const result=current.apply(this,arguments);\n   setTimeout(()=>{lastPage=pageNow();},0);\n   return result;\n  };\n  wrapped.__deBackV9=true;\n  window.navigateTo=wrapped;\n }\n installRouterWrapper();\n const wrapTimer=setInterval(()=>{\n  installRouterWrapper();\n  if(window.navigateTo?.__deBackV9)clearInterval(wrapTimer);\n },100);\n\n function navigateToPage(id){\n  const shell=document.getElementById('deCourseShell');\n  if(shell){\n   shell.setAttribute('aria-hidden','true');\n   shell.classList.add('decr-hidden');\n   shell.style.display='none';\n  }\n  const detail=document.getElementById('deFirebaseCourseDetail');\n  if(detail){\n   detail.classList.remove('show');\n   detail.setAttribute('aria-hidden','true');\n  }\n  if(typeof window.navigateTo==='function')window.navigateTo(id,true);\n }\n\n // Reliable delegated routing for EVERY action in both course top bars.\n // Do not depend on inline onclick handlers: some Android/WebView builds\n // suppress or fail to resolve those handlers after the reader is opened.\n document.addEventListener('click',function(e){\n  const rootSelector='#deFirebaseCourseDetail,#deCourseShell';\n  const profile=e.target.closest(rootSelector+' .de-course-profile');\n  const bell=e.target.closest(rootSelector+' .de-course-bell');\n  const coins=e.target.closest(rootSelector+' .de-course-coins');\n  const streak=e.target.closest(rootSelector+' .de-course-streak');\n  const action=profile||bell||coins||streak;\n  if(!action)return;\n\n  e.preventDefault();\n  e.stopPropagation();\n  if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();\n\n  // Hide course overlays before opening a normal app page, so they can\n  // never sit above the destination page and block its controls.\n  if(profile){if(typeof window.deOpenProfileFromIcon==='function')window.deOpenProfileFromIcon(e);return;}\n  if(bell){\n   if(typeof window.openNewsNotifications==='function'){\n    try{window.openNewsNotifications();}catch(_){navigateToPage('updatePage');}\n   }else navigateToPage('updatePage');\n   return;\n  }\n  if(coins){navigateToPage('leaderboardPage');return;}\n  if(streak){\n   const modal=document.getElementById('streakModal');\n   if(typeof window.openStreakModal==='function'){\n    try{window.openStreakModal();}catch(_){if(modal){modal.classList.add('show');modal.setAttribute('aria-hidden','false');}}\n   }else if(modal){modal.classList.add('show');modal.setAttribute('aria-hidden','false');}\n  }\n },true);\n\n function backOneLevel(){\n  // The News detail view is an overlay layered over the current app page.\n  // Its cloned header back icon must close the reader by restoring the exact\n  // previous history entry, not navigate the underlying page independently.\n  const newsReader=document.getElementById('deNewsReaderOverlay');\n  if(newsReader && getComputedStyle(newsReader).display !== 'none'){\n   const currentNewsId=new URL(location.href).searchParams.get('newsId');\n   if(currentNewsId && history.length>1){history.back();return true;}\n   if(typeof window.closeNewsReader==='function')window.closeNewsReader();\n   else {newsReader.style.display='none';document.body.style.overflow='';}\n   return true;\n  }\n  if(typeof window.deCourseNotesBack==='function'&&document.getElementById('deCourseNotesOverlay')?.classList.contains('show')){window.deCourseNotesBack();return true;}\n  // Close transient payment/reader overlays before leaving their parent page.\n  const payment=document.getElementById('paymentOverlay');\n  if(isVisible(payment)){document.getElementById('paymentClose')?.click();return true;}\n\n  const detail=document.getElementById('deFirebaseCourseDetail');\n  if(detail&&detail.classList.contains('show')){document.getElementById('deFcdBack')?.click();return true;}\n\n  const shell=document.getElementById('deCourseShell');\n  if(shell&&isVisible(shell)&&typeof window.deCRGoBack==='function'){\n   window.deCRGoBack();return true;\n  }\n\n  const page=pageNow();\n  if(page==='importantQuestionsPage'&&typeof window.iqNavigateBack==='function'){window.iqNavigateBack();return true;}\n  if((page==='sortNotesPage'||page==='shortNotesPage')&&typeof window.deShortNotesGoBack==='function'&&window.deShortNotesGoBack())return true;\n  if(page==='testSeriesPage'&&typeof window.deTsGoBack==='function'&&window.deTsGoBack())return true;\n  if(page==='testRunnerPage'){window.navigateTo?.('testSeriesPage',false);return true;}\n\n  let previous;\n  while(stack.length){\n   const candidate=stack.pop();\n   if(candidate&&candidate!==page&&document.getElementById(candidate)){previous=candidate;break;}\n  }\n  if(!previous&&window.__deCourseLinkedContext?.courseId&&typeof window.deCourseReturnToReader==='function'){\n   window.deCourseReturnToReader();return true;\n  }\n  if(!previous){\n   const statePage=history.state?.pageId;\n   if(statePage&&statePage!==page&&document.getElementById(statePage))previous=statePage;\n   else if(page!=='homePage')previous='homePage';\n   else return true;\n  }\n  routing=true;\n  if(typeof window.navigateTo==='function')window.navigateTo(previous,false);\n  else document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active-page',el.id===previous));\n  routing=false;\n  lastPage=previous;\n  return true;\n }\n\n window.goBack=backOneLevel;\n window.__deUnifiedBack=backOneLevel;\n window.deHandleMobileBack=backOneLevel;\n\n // Android Cordova/Capacitor back event, if provided by the native wrapper.\n document.addEventListener('backbutton',function(e){e.preventDefault?.();e.stopPropagation?.();e.stopImmediatePropagation?.();backOneLevel();},true);\n document.addEventListener('keydown',function(e){\n  if(e.key==='Escape'||e.keyCode===4||e.key==='BrowserBack'){\n   if(e.cancelable)e.preventDefault();\n   e.stopPropagation();backOneLevel();\n  }\n },true);\n\n // A history sentinel makes physical Android/browser Back produce popstate\n // even when the app is running as a plain web page/PWA.\n function armHistory(){\n  try{history.pushState({__deAppBackSentinel:true,pageId:pageNow()},'',location.href);}catch(_){}\n }\n // Keep a small in-app history cushion so Android/WebView cannot fall through\n // to the browser or device home screen on repeated Back presses.\n armHistory();\n armHistory();\n window.addEventListener('popstate',function(e){\n  if(e.state?.deNewsReader)return;\n  e.stopImmediatePropagation();\n  // Re-arm synchronously before routing. This prevents the WebView from\n  // reaching the external page even when the user presses Back repeatedly.\n  armHistory();\n  backOneLevel();\n },true);\n\n // Re-arm sentinel after every successful in-app page transition.\n const observer=new MutationObserver(()=>{\n  const now=pageNow();\n  if(now!==lastPage){lastPage=now;armHistory();}\n });\n const app=document.getElementById('app')||document.body;\n observer.observe(app,{subtree:true,attributes:true,attributeFilter:['class']});\n})();\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule26() {
const {getApp,getApps,initializeApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase,ref,get} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const {getAuth,onAuthStateChanged} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");const cfg={apiKey:"AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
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

}
await runModule26();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  if(window.__deExploreClickIsolationFix)return;\n  window.__deExploreClickIsolationFix=true;\n  document.addEventListener('click',function(e){\n    const detail=e.target && e.target.closest ? e.target.closest('#deFirebaseCourseDetail') : null;\n    if(!detail)return;\n    // Header icons and Course Content controls are handled by their dedicated\n    // earlier capture listeners. Any other click (including description)\n    // must not leak to app-wide handlers that accidentally open Profile.\n    const allowed=e.target.closest('#deFirebaseCourseDetail .de-course-profile, #deFirebaseCourseDetail .de-course-bell, #deFirebaseCourseDetail .de-course-coins, #deFirebaseCourseDetail .de-course-streak, #deFirebaseCourseDetail [data-fcd-tab=\"content\"], #deFirebaseCourseDetail #deFcdOpenContent, #deFirebaseCourseDetail #deFcdBack, #deFirebaseCourseDetail #deFcdBuy, #deFirebaseCourseDetail #deFcdPrice, #deFirebaseCourseDetail #deFcdShareText, #deFirebaseCourseDetail a');\n    if(allowed)return;\n    e.stopPropagation();\n  },true);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  function bind(){\n    var sharedBack=document.getElementById('headerBackBtn');\n    if(!sharedBack || sharedBack.dataset.deExploreSharedBack==='1') return;\n    sharedBack.dataset.deExploreSharedBack='1';\n    sharedBack.addEventListener('click',function(e){\n      var detail=document.getElementById('deFirebaseCourseDetail');\n      if(detail && detail.classList.contains('show')){\n        e.preventDefault();e.stopImmediatePropagation();\n        var detailBack=document.getElementById('deFcdBack');\n        if(detailBack) detailBack.click(); else detail.classList.remove('show');\n      }\n    },true);\n  }\n  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  // Route the app's one shared back arrow into Course Content's own back stack.\n  document.addEventListener('click',function(e){\n    var b=e.target.closest('#headerBackBtn');\n    var shell=document.getElementById('deCourseShell');\n    if(!b||!shell||!shell.classList.contains('de-open'))return;\n    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();\n    if(typeof window.deCRGoBack==='function')window.deCRGoBack();\n    else {var readerBack=document.getElementById('deCRBack');if(readerBack)readerBack.click();}\n  },true);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="(function(){\n 'use strict';\n if(window.__deProfileNavigationSourceIsolationFinal) return;\n window.__deProfileNavigationSourceIsolationFinal=true;\n // Keep the router implementation intact, but make Profile navigation callable\n // only through the explicitly bound real Profile icon.\n var router=window.navigateTo;\n if(typeof router!=='function') return;\n window.__deOriginalNavigateForProfileIsolation=router;\n window.navigateTo=function(pageId,pushToHistory){\n   if(pageId==='profilePage'){\n     if(window.__deProfileIconRoutePermit!==true){\n       console.warn('[Diploma Engineers] Profile navigation blocked: use the Profile icon.');\n       return;\n     }\n   }\n   return router.apply(this,arguments);\n };\n window.deOpenProfileFromIcon=function(event){\n   var target=event && event.target && event.target.closest ? event.target.closest('#navProfileIcon, .de-course-profile') : null;\n   if(!target) return;\n   if(event){event.preventDefault();event.stopPropagation();if(event.stopImmediatePropagation)event.stopImmediatePropagation();}\n   window.__deProfileIconRoutePermit=true;\n   try{return router.call(window,'profilePage',true);}\n   finally{window.__deProfileIconRoutePermit=false;}\n };\n // Ensure the primary app icon has a bounded hit area and no inherited overlay behavior.\n var icon=document.getElementById('navProfileIcon');\n if(icon){\n   // Keep the hit target strictly inside the visible avatar, never a stretched overlay.\n   icon.style.position='relative';icon.style.inset='auto';icon.style.left='auto';icon.style.right='auto';icon.style.top='auto';icon.style.bottom='auto';\n   icon.style.width='34px';icon.style.height='34px';icon.style.minWidth='34px';icon.style.minHeight='34px';icon.style.maxWidth='34px';icon.style.maxHeight='34px';\n   icon.style.flex='0 0 34px';icon.style.alignSelf='center';icon.style.zIndex='1';icon.style.pointerEvents='auto';icon.style.cursor='pointer';\n   icon.setAttribute('role','button');icon.setAttribute('tabindex','0');icon.setAttribute('aria-label','Open Profile');icon.onclick=window.deOpenProfileFromIcon;\n   icon.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();window.deOpenProfileFromIcon(e);}};\n }\n document.querySelectorAll('.de-course-profile').forEach(function(btn){btn.onclick=window.deOpenProfileFromIcon;});\n})();";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n 'use strict';\n if(window.__deExploreCommonHeaderIconsRepairV1)return;\n window.__deExploreCommonHeaderIconsRepairV1=true;\n function shown(el){return !!(el&&el.getClientRects&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none');}\n function detailOpen(){var d=document.getElementById('deFirebaseCourseDetail');return !!(d&&d.classList.contains('show'));}\n function shellOpen(){var s=document.getElementById('deCourseShell');return !!(s&&s.classList.contains('de-open')&&!s.classList.contains('decr-hidden')&&shown(s));}\n function runBack(){\n   if(detailOpen()){\n     var d=document.getElementById('deFirebaseCourseDetail');\n     d.classList.remove('show');d.setAttribute('aria-hidden','true');\n     document.body.style.overflow='';\n     if(typeof window.navigateTo==='function')window.navigateTo('coursePage',false);\n     else {document.querySelectorAll('.page').forEach(function(p){p.classList.toggle('active-page',p.id==='coursePage');});}\n     return;\n   }\n   if(shellOpen()&&typeof window.deCRGoBack==='function'){window.deCRGoBack();return;}\n   if(typeof window.goBack==='function'){window.goBack();return;}\n   if(typeof window.navigateTo==='function')window.navigateTo('homePage',false);\n }\n // Window capture is intentionally used to supersede older document-capture\n // handlers that had been stopping these header clicks before their action ran.\n window.addEventListener('click',function(e){\n   var t=e.target&&e.target.closest?e.target.closest('.navbar #headerBackBtn,.navbar #headerBellBtn,.navbar .coin-btn,.navbar .streak-btn,.navbar #navProfileIcon,#deFirebaseCourseDetail .de-course-profile,#deFirebaseCourseDetail .de-course-bell,#deFirebaseCourseDetail .de-course-coins,#deFirebaseCourseDetail .de-course-streak,#deCourseShell .de-course-profile,#deCourseShell .de-course-bell,#deCourseShell .de-course-coins,#deCourseShell .de-course-streak'):null;\n   if(!t)return;\n   e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();\n   if(t.matches('#headerBackBtn')){runBack();return;}\n   if(t.matches('#headerBellBtn,.de-course-bell')){\n     if(typeof window.openNewsNotifications==='function')window.openNewsNotifications();\n     else if(typeof window.navigateTo==='function')window.navigateTo('updatePage',true);\n     return;\n   }\n   if(t.matches('.coin-btn,.de-course-coins')){if(typeof window.navigateTo==='function')window.navigateTo('leaderboardPage',true);return;}\n   if(t.matches('.streak-btn,.de-course-streak')){if(typeof window.openStreakModal==='function')window.openStreakModal();else{var m=document.getElementById('streakModal');if(m){m.classList.add('show');m.setAttribute('aria-hidden','false');}}return;}\n   if(t.matches('#navProfileIcon,.de-course-profile')){\n     if(typeof window.deOpenProfileFromIcon==='function')window.deOpenProfileFromIcon(e);\n     else {window.__deProfileIconRoutePermit=true;try{if(typeof window.navigateTo==='function')window.navigateTo('profilePage',true);}finally{window.__deProfileIconRoutePermit=false;}}\n   }\n },true);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\nfunction showComingSoonBranch(branchName){const modal=document.getElementById('comingSoonBranchModal');const label=document.getElementById('deComingSoonBranchName');if(label)label.textContent=branchName+' \u2014 Coming Soon';if(modal){modal.classList.add('show');document.body.style.overflow='hidden';}}\nfunction closeComingSoonBranch(){const modal=document.getElementById('comingSoonBranchModal');if(modal)modal.classList.remove('show');document.body.style.overflow='';}\ndocument.addEventListener('keydown',function(e){if(e.key==='Escape')closeComingSoonBranch();});\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule33() {
const {getApps,initializeApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getDatabase,ref,onValue} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const cfg={apiKey:'AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo',authDomain:'diplomaengineers-869df.firebaseapp.com',databaseURL:'https://diplomaengineers-869df-default-rtdb.firebaseio.com',projectId:'diplomaengineers-869df',storageBucket:'diplomaengineers-869df.appspot.com',messagingSenderId:'356779436080',appId:'1:356779436080:web:4b28da380e547420d0e5'};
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

}
await runModule33();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n const branchNames={civil:'Civil Engineering',computer:'Computer Science',electrical:'Electrical Engineering',electronics:'Electronics Engineering',mechanical:'Mechanical Engineering',it:'Information Technology',agricultural:'Agriculture Engineering'};\n const pageIds={courses:'coursePage',questions:'importantQuestionsPage',tests:'testSeriesPage'};\n let inlineHost=null, movedPage=null, originalParent=null, originalNext=null, originalClass='', currentAction=null;\n function ensure(){const branch=document.getElementById('deBranchMaterialPage');if(!branch)return;const wrap=branch.querySelector('.de-bm-wrap');if(!wrap)return;\n  if(!inlineHost){inlineHost=document.createElement('section');inlineHost.id='deBranchInlineContent';inlineHost.style.cssText='display:none;width:100%;margin:8px 0 20px;';wrap.appendChild(inlineHost);}\n  const tabs=branch.querySelector('.de-bm-tabs');if(!tabs||tabs.querySelector('.de-bm-quicklink'))return;\n  const buttons=[['courses','Courses','fa-graduation-cap'],['questions','Important Questions','fa-circle-question'],['tests','Test Series','fa-clipboard-check']];\n  buttons.forEach(([action,label,icon])=>{const b=document.createElement('button');b.type='button';b.className='de-bm-quicklink';b.dataset.branchAction=action;b.innerHTML='<i class=\"fas '+icon+'\"></i> '+label;tabs.appendChild(b);});\n  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-branch-action]');if(!b)return;e.preventDefault();e.stopPropagation();showInline(b.dataset.branchAction);},true);\n }\n function restoreMoved(){if(movedPage){movedPage.className=originalClass; if(originalParent){if(originalNext&&originalNext.parentNode===originalParent)originalParent.insertBefore(movedPage,originalNext);else originalParent.appendChild(movedPage);}} movedPage=null; originalParent=null; originalNext=null; if(inlineHost){inlineHost.innerHTML='';inlineHost.style.display='none';} currentAction=null;}\n function showInline(action){ensure();\n  /* Re-clicking the active section button refreshes that section to its own root folder list.\n     Keep the selected Branch section open; do not navigate back to the Branch/Semester home. */\n  if(currentAction===action && movedPage){\n   /* Re-clicking an active quick button is an in-section Back-to-root action.\n      Keep the current Branch page visible and reset only the selected section's\n      folder navigation to its semester/subject list (never the Branch home). */\n   const branch=window.branchNameQuickLinks||branchNames[window.activeBranchForQuickLinks||'civil']||'';\n   window.__deBranchQuickFilter=branch;\n   if(action==='questions'){\n    const search=document.getElementById('iqAppSearch');\n    if(search)search.value='';\n    if(typeof window.iqResetEmbeddedRoot==='function')window.iqResetEmbeddedRoot();\n    else if(search)search.dispatchEvent(new Event('input',{bubbles:true}));\n   }else if(action==='tests'){\n    if(typeof window.deTsResetEmbeddedRoot==='function')window.deTsResetEmbeddedRoot();\n    else if(typeof window.deTsResetPath==='function')window.deTsResetPath();\n   }else if(action==='courses'){\n    const search=document.getElementById('courseSearchInput');\n    if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}\n    const root=document.querySelector('#coursePage [data-course-root],#coursePage .course-list-root');\n    if(root)root.scrollIntoView({behavior:'smooth',block:'start'});\n   }\n   const page=document.getElementById(pageIds[action]);\n   if(page)page.scrollIntoView({behavior:'smooth',block:'start'});\n   return;\n  }\n  document.querySelectorAll('#deBranchMaterialPage .de-bm-quicklink').forEach(b=>b.classList.toggle('active',b.dataset.branchAction===action));document.querySelectorAll('#deBranchMaterialPage .de-bm-tab').forEach(b=>b.classList.remove('active'));const key=window.activeBranchForQuickLinks||'civil';const branch=window.branchNameQuickLinks||branchNames[key]||key.replace(/_/g,' ');window.__deBranchQuickFilter=branch;\n  restoreMoved(); document.querySelectorAll('#deBranchMaterialPage .de-bm-panel').forEach(p=>p.classList.remove('active'));\n  const target=document.getElementById(pageIds[action]);if(!target)return;\n  currentAction=action;\n  originalParent=target.parentNode;originalNext=target.nextSibling;originalClass=target.className;movedPage=target;\n  target.classList.remove('page','active-page');inlineHost.appendChild(target);inlineHost.style.display='block';\n  document.getElementById('deBmSemesterContent')?.closest('.de-bm-panel')?.classList.remove('active');\n  const input=target.querySelector(action==='courses'?'#courseSearchInput':action==='questions'?'#iqAppSearch':'#deTsSearch');\n  if(action==='tests'){\n    // Keep the selected branch separate from the visible search field.\n    window.__deBranchQuickFilter=branch;\n    if(input){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}\n    if(typeof window.initEmbeddedTestSeries==='function')window.initEmbeddedTestSeries();\n  }else if(input){input.value=branch;input.dispatchEvent(new Event('input',{bubbles:true}));}\n  target.scrollIntoView({behavior:'smooth',block:'start'});\n }\n document.addEventListener('click',e=>{const tab=e.target.closest('[data-de-bm-tab]');if(tab&&tab.closest('#deBranchMaterialPage')){document.querySelectorAll('#deBranchMaterialPage .de-bm-quicklink').forEach(b=>b.classList.remove('active'));restoreMoved();}},true);\n const navObserver=new MutationObserver(()=>{const active=document.querySelector('.page.active-page');if(!active||active.id!=='deBranchMaterialPage')restoreMoved();});\n function initObserver(){const app=document.getElementById('app');if(app)navObserver.observe(app,{attributes:true,subtree:true,attributeFilter:['class']});}\n document.addEventListener('DOMContentLoaded',()=>{ensure();initObserver();});setTimeout(ensure,500);setTimeout(ensure,1500);\n window.openBranchQuickPage=showInline;\n window.resetBranchQuickLinks=function(){restoreMoved();document.querySelectorAll('#deBranchMaterialPage .de-bm-quicklink').forEach(b=>b.classList.remove('active'));document.querySelectorAll('#deBranchMaterialPage .de-bm-tab').forEach(b=>b.classList.remove('active'));const sem=document.querySelector('#deBranchMaterialPage [data-de-bm-tab=\\\"semester\\\"]');if(sem)sem.classList.add('active');document.querySelectorAll('#deBranchMaterialPage .de-bm-panel').forEach(p=>p.classList.remove('active'));document.querySelector('#deBranchMaterialPage [data-de-bm-panel=\\\"semester\\\"]')?.classList.add('active');};\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  function openHomeTests(){\n    window.__deBranchQuickFilter='';\n    if(typeof window.deTsResetEmbeddedRoot==='function')window.deTsResetEmbeddedRoot();\n    if(typeof window.navigateTo==='function')window.navigateTo('testSeriesPage');\n    // The page router starts the Firebase request; this second pass refreshes\n    // the view after the page is mounted, avoiding a blank first render.\n    setTimeout(function(){\n      var page=document.getElementById('testSeriesPage');\n      if(page){page.classList.add('active-page');}\n      if(typeof window.initEmbeddedTestSeries==='function')window.initEmbeddedTestSeries();\n    },180);\n  }\n  window.openHomeTestSeries=openHomeTests;\n\n  // Home dashboard Test Series tile: use one reliable entry point.\n  document.addEventListener('click',function(e){\n    var card=e.target.closest('.card-box');\n    if(!card)return;\n    var label=(card.querySelector('p')?.textContent||'').trim().toLowerCase();\n    if(label==='test series'){\n      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();\n      openHomeTests();\n    }\n  },true);\n\n  // Branch page: make sure the Test Series quick button exists and its click\n  // opens the existing branch-filtered inline view (not the Home root view).\n  function ensureBranchTestButton(){\n    var branch=document.getElementById('deBranchMaterialPage');\n    var tabs=branch?.querySelector('.de-bm-tabs');\n    if(!tabs)return;\n    if(!tabs.querySelector('[data-branch-action=\"tests\"]')){\n      var b=document.createElement('button');\n      b.type='button';b.className='de-bm-quicklink';b.dataset.branchAction='tests';\n      b.innerHTML='<i class=\"fas fa-clipboard-check\"></i> Test Series';\n      tabs.appendChild(b);\n    }\n  }\n  document.addEventListener('click',function(e){\n    var b=e.target.closest('#deBranchMaterialPage [data-branch-action=\"tests\"]');\n    if(!b)return;\n    // Existing branch handler performs the inline move and sets the branch filter.\n    setTimeout(function(){\n      var page=document.getElementById('testSeriesPage');\n      var host=document.getElementById('deBranchInlineContent');\n      if(page&&host&&host.contains(page)){\n        if(typeof window.initEmbeddedTestSeries==='function')window.initEmbeddedTestSeries();\n      }\n    },220);\n  },false);\n\n  document.addEventListener('DOMContentLoaded',ensureBranchTestButton);\n  [300,900,1800].forEach(function(ms){setTimeout(ensureBranchTestButton,ms);});\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n const esc=s=>String(s??'').replace(/[&<>\"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[ch]));\n const norm=s=>String(s??'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();\n function getImage(c){return c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||c.coverImage||c.coverUrl||'';}\n function courseBranch(c){return String(c.branch||c.branchName||c.department||c.category||c.courseBranch||'').trim();}\n function courseTitle(c){return String(c.title||c.name||c.courseName||'Course').trim();}\n function matchesBranch(c,studentBranch){\n  const target=norm(studentBranch);if(!target)return false;\n  const values=[c.branch,c.branchName,c.department,c.category,c.courseBranch].map(norm).filter(Boolean);\n  return values.some(v=>v===target||v.includes(target)||target.includes(v));\n }\n function selectCourse(entries,predicate,excludeIds=[]){\n  const matches=entries.filter(([id,c])=>!excludeIds.includes(id)&&c&&typeof c==='object'&&getImage(c)&&predicate(c));\n  matches.sort((a,b)=>courseTitle(a[1]).localeCompare(courseTitle(b[1])));\n  return matches[0]||null;\n }\n function cardHTML(item,rank,label){\n  const [id,c]=item;const img=esc(getImage(c));const title=esc(courseTitle(c));\n  return `<button type=\"button\" class=\"de-student-choice-card\" data-student-choice-course=\"${esc(id)}\" aria-label=\"Rank ${rank}: ${title}\"><span class=\"de-student-choice-rank rank-${rank}\">${rank}</span><img src=\"${img}\" alt=\"${title}\" loading=\"lazy\" draggable=\"false\"></button>`;\n }\n window.renderStudentChoiceCourses=function(){\n  const track=document.getElementById('deStudentChoiceTrack');if(!track)return;\n  const catalog=window.__deAdminCourseCatalog||{};\n  const entries=Object.entries(catalog).filter(([id,c])=>id&&c&&typeof c==='object');\n  const selected=[];\n  // Rank 1: show the First Semester course, regardless of branch.\n  const semesterValue=c=>String(c.semester??c.semesterName??c.sem??c.courseSemester??c.term??'').trim();\n  const hasSemester=(c,n)=>{\n   const rawSemester=semesterValue(c);\n   if(/^\\d+$/.test(rawSemester)&&Number(rawSemester)===n)return true;\n   const values=[rawSemester,c.title,c.name,c.courseName,c.description].map(norm).filter(Boolean);\n   const patterns=n===1?/(^|\\b)(1|1st|first)(\\b|$).*semester|semester.*(^|\\b)(1|1st|first)(\\b|$)/:\n    n===3?/(^|\\b)(3|3rd|third)(\\b|$).*semester|semester.*(^|\\b)(3|3rd|third)(\\b|$)/:'';\n   return !!patterns&&values.some(v=>patterns.test(v));\n  };\n  const firstSemester=selectCourse(entries,c=>hasSemester(c,1));\n  if(firstSemester)selected.push({item:firstSemester,rank:1});\n\n  const studentBranch=String(window.__deStudentBranch||window.currentProfile?.branch||window.currentProfile?.branchName||'').trim();\n  const used=selected.map(x=>x.item[0]);\n  const ownBranch=entries.filter(([id,c])=>!used.includes(id)&&getImage(c)&&matchesBranch(c,studentBranch));\n  ownBranch.sort((a,b)=>courseTitle(a[1]).localeCompare(courseTitle(b[1])));\n\n  // Rank 2: the signed-in student's own branch course.\n  if(ownBranch.length&&selected.length<2){selected.push({item:ownBranch[0],rank:2});used.push(ownBranch[0][0]);}\n\n  // Rank 3: prefer the same branch's 3rd Semester / 3rd Year course.\n  const thirdBranch=entries.filter(([id,c])=>!used.includes(id)&&getImage(c)&&matchesBranch(c,studentBranch)&&(\n   hasSemester(c,3)||Number(c.year??c.courseYear??c.studyYear)===3||/(3rd|third)\\s*year/.test(norm([c.title,c.name,c.courseName,c.description,c.year,c.courseYear,c.studyYear].join(' ')))\n  ));\n  thirdBranch.sort((a,b)=>courseTitle(a[1]).localeCompare(courseTitle(b[1])));\n  if(thirdBranch.length&&selected.length<3){selected.push({item:thirdBranch[0],rank:3});used.push(thirdBranch[0][0]);}\n\n  const fallbacks=[\n   {label:'Civil Engineering',test:c=>/(civil)/.test(norm([courseBranch(c),courseTitle(c)].join(' ')))},\n   {label:'Computer Science Engineering',test:c=>/(computer science|computer engineering|\\bcse\\b|\\bcs\\b)/.test(norm([courseBranch(c),courseTitle(c)].join(' ')))}\n  ];\n  for(const fallback of fallbacks){\n   if(selected.length>=3)break;\n   const item=selectCourse(entries,fallback.test,used);\n   if(item){selected.push({item,rank:selected.length+1});used.push(item[0]);}\n  }\n  // If fallback branches are unavailable, use any other published course to avoid blank slots.\n  while(selected.length<3){\n   const item=selectCourse(entries,()=>true,used);if(!item)break;\n   selected.push({item,rank:selected.length+1});used.push(item[0]);\n  }\n  if(!selected.length){track.innerHTML='<div class=\"de-student-choice-loading\">Students\u2019 Choice courses will appear here when published courses with thumbnails are available.</div>';return;}\n  track.innerHTML=selected.map(x=>cardHTML(x.item,x.rank)).join('');\n  const windowEl=document.getElementById('deStudentChoiceWindow');\n  if(windowEl&&!windowEl.dataset.dragBound){\n   windowEl.dataset.dragBound='1';let down=false,startX=0,startScroll=0,moved=false;\n   windowEl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;down=true;moved=false;startX=e.clientX;startScroll=windowEl.scrollLeft;});\n   windowEl.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-startX;if(Math.abs(dx)>5)moved=true;if(moved)windowEl.scrollLeft=startScroll-dx;});\n   const stopDrag=()=>{down=false;};windowEl.addEventListener('pointerup',stopDrag);windowEl.addEventListener('pointercancel',stopDrag);windowEl.addEventListener('pointerleave',stopDrag);\n   windowEl.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);\n  }\n  track.querySelectorAll('[data-student-choice-course]').forEach(btn=>btn.addEventListener('click',e=>{\n   e.preventDefault();e.stopPropagation();const id=String(btn.getAttribute('data-student-choice-course')||'');\n   if(id&&typeof window.openFirebaseCourseDetails==='function')window.openFirebaseCourseDetails(id);else if(id)window.__dePendingCourseId=id;\n  }));\n };\n if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>window.renderStudentChoiceCourses(),{once:true});\n else window.renderStudentChoiceCourses();\n})();\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule37() {
const {getApps,initializeApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getAuth,onAuthStateChanged} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");const {getDatabase,ref,get} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");(async function(){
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
  // Wait for Student App authentication before loading or showing any promotion.
  const studentConfig={apiKey:"AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ",authDomain:"diploma-app-9a378.firebaseapp.com",databaseURL:"https://diploma-app-9a378-default-rtdb.firebaseio.com",projectId:"diploma-app-9a378",storageBucket:"diploma-app-9a378.firebasestorage.app",messagingSenderId:"160233059797",appId:"1:160233059797:web:be38130ed64f8bd0afb95c"};
  const studentApp=getApps().find(a=>a.options?.projectId===studentConfig.projectId)||initializeApp(studentConfig,"dePromotionStudentAuth");
  const studentAuth=getAuth(studentApp);
  const signedInUser=await new Promise(resolve=>{
   let unsubscribe=()=>{};
   unsubscribe=onAuthStateChanged(studentAuth,user=>{unsubscribe();resolve(user||null);},()=>{unsubscribe();resolve(null);});
  });
  if(!signedInUser)return;

  // Promotions are maintained in the separate Admin Promotion Manager database.
  const promoConfig={apiKey:"AIzaSyAbg1QZPgF7mwaxyin7iglla01eDk_tKo",authDomain:"diplomaengineers-869df.firebaseapp.com",databaseURL:"https://diplomaengineers-869df-default-rtdb.firebaseio.com",projectId:"diplomaengineers-869df",storageBucket:"diplomaengineers-869df.appspot.com",messagingSenderId:"356779436080",appId:"1:356779436080:web:4b28da380e547420d0e5f5"};
  const promoApp=getApps().find(a=>a.options?.projectId===promoConfig.projectId)||initializeApp(promoConfig,"deStudentPromotions");
  const db=getDatabase(promoApp);
  const snap=await get(ref(db,"promotions"));
  const now=Date.now();
  const promos=Object.entries(snap.val()||{}).map(([id,p])=>({...p,id:p?.id||id})).filter(p=>p&&typeof p==="object"&&p.active!==false&&p.status!=="inactive"&&(!Number(p.validUntil)||Number(p.validUntil)>now)&&p.imageUrl);
  promos.sort((a,b)=>Number(b.updatedAt||b.createdAt||0)-Number(a.updatedAt||a.createdAt||0));
  const p=promos[0];if(!p)return;
  const sessionKey="de_promo_seen_"+String(p.id);
  if(sessionStorage.getItem(sessionKey))return;
  // Re-check authentication after the delay, in case the student logged out.
  setTimeout(()=>{if(studentAuth.currentUser&&!sessionStorage.getItem(sessionKey)){sessionStorage.setItem(sessionKey,"1");render(p);}},2000);
 }catch(error){console.warn("Promotion popup could not load:",error?.message||error);}
})();

}
await runModule37();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  // If Firebase cannot initialize (offline, blocked CDN, or config error),\n  // do not leave the user trapped on an endless loader.\n  window.setTimeout(function(){\n    if(!document.body.classList.contains('de-auth-pending')) return;\n    console.error('Startup auth check timed out. Showing sign-in screen as fallback.');\n    document.body.classList.remove('de-auth-pending');\n    var app=document.getElementById('app');\n    var authPage=document.getElementById('authPage');\n    if(app) app.style.display='none';\n    if(authPage) authPage.style.display='flex';\n    if(typeof window.__deFinishStartupLoader==='function') window.__deFinishStartupLoader();\n    else {var loader=document.getElementById('page-loader');if(loader)loader.classList.add('hide');document.body.style.overflow='';}\n  },20000);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n 'use strict';\n if(window.__deHeaderBackMenuStateFinalFixV2)return;\n window.__deHeaderBackMenuStateFinalFixV2=true;\n function visible(el){\n   if(!el)return false;\n   var cs=window.getComputedStyle(el);\n   return cs.display!=='none'&&cs.visibility!=='hidden'&&el.getClientRects().length>0;\n }\n function courseOverlayOpen(){\n   var detail=document.getElementById('deFirebaseCourseDetail');\n   if(detail&&detail.classList.contains('show')&&visible(detail))return true;\n   var shell=document.getElementById('deCourseShell');\n   if(shell&&shell.classList.contains('de-open')&&!shell.classList.contains('decr-hidden')&&visible(shell))return true;\n   // Some course launch paths render a dedicated reader/detail layer instead\n   // of changing the underlying .page.active-page.\n   var integrated=document.querySelector('#deIntegratedCourseReader.show, #deIntegratedCourseDetail.show, .de-integrated-course-reader.de-open');\n   return !!(integrated&&visible(integrated));\n }\n function sync(){\n   var page=document.querySelector('.page.active-page');\n   var isCourse=courseOverlayOpen();\n   var home=(!page||page.id==='homePage')&&!isCourse;\n   var back=document.getElementById('headerBackBtn');\n   var menu=document.getElementById('menuToggleBtn');\n   if(back){\n     back.style.setProperty('display',home?'none':'flex','important');\n     back.style.setProperty('align-items','center','important');\n     back.style.setProperty('justify-content','center','important');\n     back.setAttribute('aria-label','Go back');back.title='Back';\n     var icon=back.querySelector('i');\n     if(!icon){back.innerHTML='<i class=\"fas fa-arrow-left\" aria-hidden=\"true\"></i>';}\n     else if(!icon.classList.contains('fa-arrow-left')){icon.className='fas fa-arrow-left';}\n   }\n   if(menu)menu.style.setProperty('display',home?'flex':'none','important');\n }\n var queued=false;\n function scheduleSync(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;sync();});}\n sync();\n // Observe both the main app and overlays because the promotion's Explore\n // action opens a course layer without always changing the active page.\n if(window.MutationObserver){\n   new MutationObserver(scheduleSync).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','aria-hidden']});\n }\n document.addEventListener('click',function(e){\n   if(e.target.closest('#dePromotionAction,[data-admin-course-explore],.admin-course-explore'))setTimeout(scheduleSync,80);\n   else setTimeout(scheduleSync,0);\n },true);\n window.addEventListener('pageshow',scheduleSync);\n window.addEventListener('popstate',scheduleSync);\n setInterval(scheduleSync,700);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

async function runModule40() {
const {getApps,initializeApp} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");const {getAuth,onAuthStateChanged} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");const {getDatabase,ref,get,set,update,remove,onValue,push,runTransaction} = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");const cfg={apiKey:"AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ",authDomain:"diploma-app-9a378.firebaseapp.com",databaseURL:"https://diploma-app-9a378-default-rtdb.firebaseio.com",projectId:"diploma-app-9a378",storageBucket:"diploma-app-9a378.firebasestorage.app",messagingSenderId:"160233059797",appId:"1:160233059797:web:be38130ed64f8bd0afb95c"};
const app=getApps().find(a=>a.options?.projectId===cfg.projectId)||initializeApp(cfg,"deEarningUi");
const auth=getAuth(app),db=getDatabase(app);
let uid="",profile={},submissions={},activeFilter="all",allEarningUploads=[],earningUploadsRead=false,earningUploadsReadFailed=false,earningAvailabilityRaw={},earningAvailabilitySnapshotReady=false,adminSubmissionsSnapshotReady=false,ownSubmissionsSnapshotReady=false;
const $=id=>document.getElementById(id);
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function deNormalizeSubmission(x){
 const raw=String(x?.status??x?.approvalStatus??x?.verificationStatus??x?.reviewStatus??"").trim().toLowerCase().replace(/[ _-]+/g,"");
 if(x?.rejected===true||["reject","rejected","declined","denied"].includes(raw))return "rejected";
 if(x?.approved===true||x?.verified===true||["approved","approve","success","verified","accepted"].includes(raw))return "verified";
 if(["deleted","removed","remove"].includes(raw))return "deleted";
 if(["pending","submitted","underreview","inreview","processing",""].includes(raw))return "pending";
 return raw||"pending";
}
function deFlattenStudentSubmissions(raw,studentUid){
 const out={},seen=new WeakSet();
 const recordLike=o=>o&&typeof o==="object"&&!Array.isArray(o)&&(
  "fileName" in o||"subject" in o||"driveUrl" in o||"pdfUrl" in o||"fileUrl" in o||"pages" in o||"pageCount" in o||"totalPages" in o||"uploadedAt" in o||"rejectionMessage" in o||"rejectReason" in o
 );
 function walk(node,path,depth){
  if(!node||typeof node!=="object"||depth>8||seen.has(node))return;
  seen.add(node);
  if(recordLike(node)){
   const owner=String(node.uid||node.studentUid||node.userId||studentUid||"");
   if(!studentUid||!owner||owner===studentUid){const id=String(node.id||path.split("/").pop()||Object.keys(out).length);out[id]={...node,id,uid:owner||studentUid,status:deNormalizeSubmission(node)};}
   return;
  }
  Object.entries(node).forEach(([k,v])=>walk(v,path?path+"/"+k:k,depth+1));
 }
 walk(raw,"",0);return out;
}
function earningMaterialKey(x){
 const clean=v=>String(v??"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"");
 return [x.branch,x.semester,x.subject,x.category].map(clean).join("__");
}
function sendIdentity(){
  const f=$("deEarningPdfMakerFrame");if(!f?.contentWindow||!uid)return;
  f.contentWindow.postMessage({type:"DE_EARNING_STUDENT",uid,name:profile.name||auth.currentUser?.displayName||"Student"},"*");
  const activeUser=auth.currentUser;if(activeUser)activeUser.getIdToken().then(token=>{if(f.contentWindow)f.contentWindow.postMessage({type:"DE_EARNING_STUDENT_TOKEN",token},"*");}).catch(err=>console.warn("Earning token refresh failed:",err));
  const ownItems=Object.values(submissions||{});
  const normStatus=deNormalizeSubmission;
  f.contentWindow.postMessage({type:"DE_EARNING_STATS",stats:{
   total:ownItems.filter(x=>!["deleted"].includes(normStatus(x))).length,
   pending:ownItems.filter(x=>["pending","submitted","under_review"].includes(normStatus(x))).length,
   approved:ownItems.filter(x=>["verified","approved"].includes(normStatus(x))).length,
   rejected:ownItems.filter(x=>normStatus(x)==="rejected").length
  }},"*");
  f.contentWindow.postMessage({type:"DE_EARNING_HISTORY",items:ownItems.map((x,i)=>({...x,id:x.id||String(i),status:normStatus(x)}))},"*");
  if(earningUploadsRead)f.contentWindow.postMessage({type:"DE_EARNING_UPLOADS",items:allEarningUploads},"*");
  else if(earningUploadsReadFailed)f.contentWindow.postMessage({type:"DE_EARNING_UPLOADS_ERROR"},"*");
}
window.addEventListener("message",async e=>{
 if(e.data?.type==="DE_EARNING_READY"){sendIdentity();return;}
 if(e.data?.type!=="DE_EARNING_PDF_UPLOADED"||!uid||e.data.uid!==uid)return;
 const d=e.data;if(!d.fileName||!Number(d.pages))return;
 const key=push(ref(db,`earningSubmissions/${uid}`)).key;
 const record={...d,uid,status:"pending",rejectionMessage:"",createdAt:Date.now(),id:key};
 try{
  await set(ref(db,`earningSubmissions/${uid}/${key}`),record);
  const materialKey=earningMaterialKey(d);
  await set(ref(db,`earningMaterialAvailability/${materialKey}/${uid}`),{branch:String(d.branch||""),semester:String(d.semester||""),subject:String(d.subject||""),category:String(d.category||""),uploadedAt:Number(d.uploadedAt||Date.now())});
  alert("PDF Successfully Upload हो गई है! कृपया 24 घंटे प्रतीक्षा करें। Admin द्वारा आपकी PDF Verify और Approve होने के बाद यह Subject/Category सभी विद्यार्थियों की उपलब्ध सूची से हट जाएगी और आपके अकाउंट में Coins जोड़ दिए जाएँगे।");
}
 catch(err){console.error(err);alert("PDF Drive पर upload हुई, लेकिन earning record Firebase में save नहीं हो सका। कृपया admin से संपर्क करें।");}
});
onAuthStateChanged(auth,async user=>{
 uid=user?.uid||"";if(!uid)return;
 const snap=await get(ref(db,`users/${uid}`));profile=snap.val()||{};
 $("deEarningProfileName").textContent=profile.name||user.displayName||"Student";
 $("deEarningProfileImage").src=profile.profilePic||user.photoURL||"";
 sendIdentity();
 onValue(ref(db,`users/${uid}`),s=>{profile=s.val()||{};$("deEarningProfileName").textContent=profile.name||user.displayName||"Student";$("deEarningProfileImage").src=profile.profilePic||user.photoURL||"";renderLists();sendIdentity();});
 const isAdmin=uid==="0wUQgXKdvCTbCBOo369OL2r9dj23";
 window.__deEarningAdmin=isAdmin;
 // Shared index contains only material metadata, not student submission/private data.
 function publishEarningAvailability(){
  const flat=[];
  Object.entries(earningAvailabilityRaw||{}).forEach(([key,owners])=>Object.entries(owners||{}).forEach(([owner,x])=>{
   if(x&&typeof x==="object")flat.push({...x,uid:owner,key,status:"pending"});
  }));
  allEarningUploads=flat;earningUploadsRead=true;earningUploadsReadFailed=false;
  const frame=$("deEarningPdfMakerFrame");
  if(frame?.contentWindow)frame.contentWindow.postMessage({type:"DE_EARNING_UPLOADS",items:flat},"*");
 }
 async function reconcileOwnEarningAvailability(){
  if(isAdmin||!uid||!earningAvailabilitySnapshotReady||!ownSubmissionsSnapshotReady)return;
  const active=new Set();
  Object.values(submissions||{}).forEach(x=>{
   const st=String(x?.status||"pending").toLowerCase();
   if(!x||st==="rejected"||st==="deleted"||!x.branch||!x.semester||!x.subject||!x.category)return;
   active.add(earningMaterialKey(x));
  });
  const removals=[];
  Object.entries(earningAvailabilityRaw||{}).forEach(([key,owners])=>{
   if(owners&&Object.prototype.hasOwnProperty.call(owners,uid)&&!active.has(String(key))){
    removals.push(remove(ref(db,`earningMaterialAvailability/${key}/${uid}`)).catch(err=>console.warn("Own stale earning availability cleanup failed:",err)));
   }
  });
  if(removals.length)await Promise.all(removals);
  publishEarningAvailability();
 }
 async function reconcileEarningAvailability(){
  if(!isAdmin||!earningAvailabilitySnapshotReady||!adminSubmissionsSnapshotReady)return;
  const active=new Set();
  Object.values(submissions||{}).forEach(x=>{
   const st=String(x?.status||"pending").toLowerCase();
   if(!x||st==="rejected"||st==="deleted"||!x.uid||!x.branch||!x.semester||!x.subject||!x.category)return;
   active.add(String(x.uid)+"|"+earningMaterialKey(x));
  });
  const removals=[];
  Object.entries(earningAvailabilityRaw||{}).forEach(([key,owners])=>{
   Object.keys(owners||{}).forEach(owner=>{
    if(!active.has(String(owner)+"|"+String(key))){
     removals.push(remove(ref(db,`earningMaterialAvailability/${key}/${owner}`)).catch(err=>console.warn("Stale earning availability cleanup failed:",err)));
    }
   });
  });
  if(removals.length)await Promise.all(removals);
  publishEarningAvailability();
 }
 onValue(ref(db,"earningMaterialAvailability"),s=>{
  earningAvailabilityRaw=s.val()||{};earningAvailabilitySnapshotReady=true;
  if(isAdmin)reconcileEarningAvailability();
  else reconcileOwnEarningAvailability();
 },err=>{
  console.warn("Earning availability index is not readable:",err);
  earningUploadsReadFailed=true;
  const frame=$("deEarningPdfMakerFrame");
  if(frame?.contentWindow)frame.contentWindow.postMessage({type:"DE_EARNING_UPLOADS_ERROR"},"*");
 });
 onValue(ref(db,isAdmin?"earningSubmissions":`earningSubmissions/${uid}`),s=>{
   const raw=s.val()||{};
   if(isAdmin){
    submissions={};
    Object.entries(raw).forEach(([student,items])=>Object.entries(items||{}).forEach(([id,x])=>{
     submissions[id]={...x,id:x.id||id,uid:x.uid||student};
     const status=String(x?.status||"pending").toLowerCase();
     if(x&&status!=="rejected"&&status!=="deleted"&&x.branch&&x.semester&&x.subject&&x.category){
      const mk=earningMaterialKey(x);
      set(ref(db,`earningMaterialAvailability/${mk}/${student}`),{branch:String(x.branch),semester:String(x.semester),subject:String(x.subject),category:String(x.category),uploadedAt:Number(x.uploadedAt||x.createdAt||Date.now())}).catch(err=>console.warn("Availability index backfill failed",err));
     }
    }));
    adminSubmissionsSnapshotReady=true;
    reconcileEarningAvailability();
   }
   else{
    submissions=deFlattenStudentSubmissions(raw,uid);
    ownSubmissionsSnapshotReady=true;
    reconcileOwnEarningAvailability();
   }
   renderLists();
   if(!isAdmin)sendIdentity();
 });
});
function itemHtml(x){
 const st=String(x.status||"pending").toLowerCase();
 const coins=Number(x.earnedCoins??Math.ceil(Number(x.pages??x.pageCount??x.totalPages??0)/5));
 return `<article class="de-earning-item"><div class="de-earning-item-head"><span>${safe(x.subject||x.fileName||"PDF")}</span><span class="de-earning-status ${st}">${safe(st)}</span></div><p>${safe(x.branch||"")} · Sem ${safe(x.semester||"—")} · ${Number(x.pages??x.pageCount??x.totalPages??0)} uploaded pages</p><p><i class="fas fa-coins" style="color:#d49a16"></i> ${coins} Coins ${st==="verified"?"· Added to balance": "· After approval"}</p>${st==="rejected"?`<p style="color:#b91c1c;font-weight:700">Reason: ${safe(x.rejectionMessage||x.rejectReason||x.rejectionReason||x.reason||x.adminRemark||"Admin ने PDF reject की है।")}</p>`:""}${window.__deEarningAdmin?`<div style="display:flex;gap:8px;margin-top:10px"><button onclick="adminDEEarningStatus('${safe(x.uid)}','${safe(x.id)}','verified')" style="flex:1;background:#16a34a;color:white;border:0;border-radius:9px;padding:9px">Verify</button><button onclick="adminDEEarningReject('${safe(x.uid)}','${safe(x.id)}')" style="flex:1;background:#dc2626;color:white;border:0;border-radius:9px;padding:9px">Reject</button></div>`:""}</article>`;
}
function renderLists(){
 const vals=Object.values(submissions||{}).sort((a,b)=>Number(b.uploadedAt||b.createdAt||0)-Number(a.uploadedAt||a.createdAt||0));
 const normalized=deNormalizeSubmission;
 const pending=vals.filter(x=>normalized(x)==="pending").length;
 const verifiedItems=vals.filter(x=>normalized(x)==="verified");
 const rejectedItems=vals.filter(x=>normalized(x)==="rejected");
 const totalCoins=verifiedItems.reduce((a,x)=>a+Number(x.earnedCoins??Math.ceil(Number(x.pages??x.pageCount??x.totalPages??0)/5)),0);
 $("deEarningTotal").textContent=String(Number(profile.coins)||0);
 $("deProfilePendingCount").textContent=String(pending);
 $("deProfileVerifiedCount").textContent=String(verifiedItems.length);
 $("deProfileRejectedCount").textContent=String(rejectedItems.length);
 const list=$("deProfileSubmissionList");
 if(!vals.length){list.innerHTML='<div class="de-earning-empty">अभी कोई PDF submit नहीं की गई है।</div>';return;}
 list.innerHTML=vals.map(x=>{
  const st=normalized(x),label=st==="verified"?"Verified":st==="rejected"?"Rejected":"Pending";
  const title=safe(x.subject||x.fileName||"PDF Submission");
  const meta=[x.branch||"",x.semester?`Sem ${safe(x.semester)}`:"",`${Number(x.pages??x.pageCount??x.totalPages??0)} pages`].filter(Boolean).join(" · ");
  const coins=Number(x.earnedCoins??Math.ceil(Number(x.pages??x.pageCount??x.totalPages??0)/5));
  const reason=st==="rejected"?`<div class="de-profile-reason"><b>Admin का कारण:</b> ${safe(x.rejectionMessage||x.rejectReason||x.rejectionReason||x.reason||x.adminRemark||"कारण उपलब्ध नहीं है।")}</div>`:"";
  return `<article class="de-profile-submission"><div class="de-profile-submission-top"><div class="de-profile-submission-title">${title}</div><span class="de-profile-status ${st}">${label}</span></div><div class="de-profile-submission-meta">${meta||"PDF submission"} · <i class="fas fa-coins"></i> ${coins} Coins ${st==="verified"?"· Added":"· On approval"}</div>${reason}</article>`;
 }).join("");
}
window.openDEStudentEarnings=()=>{$("deEarningSummaryOverlay").classList.add("show");$("deEarningSummaryOverlay").setAttribute("aria-hidden","false");};
window.openDEStudentEarningProfile=()=>{$("deEarningProfileOverlay").classList.add("show");$("deEarningProfileOverlay").setAttribute("aria-hidden","false");};
window.closeDEEarningOverlays=()=>document.querySelectorAll(".de-earning-overlay").forEach(x=>{x.classList.remove("show");x.setAttribute("aria-hidden","true");});
window.openDEEarningGuide=()=>{$("deEarningGuideOverlay").classList.add("show");$("deEarningGuideOverlay").setAttribute("aria-hidden","false");};
window.copyDEEarningGuide=async()=>{const t=$("deEarningGuideMessage").innerText;try{await navigator.clipboard.writeText(t);alert("Earning Guide copy हो गई।");}catch(e){alert("Copy नहीं हो सकी। कृपया message को select करके copy करें।");}};
window.shareDEEarningGuide=async()=>{const t=$("deEarningGuideMessage").innerText;if(navigator.share){try{await navigator.share({title:"Diploma Engineers PDF Earning Guide",text:t});}catch(e){}}else{await window.copyDEEarningGuide();}};


window.__deEarningAdmin=false;
window.adminDEEarningStatus=async(student,id,status)=>{
 if(!window.__deEarningAdmin)return;
 const itemRef=ref(db,`earningSubmissions/${student}/${id}`);
 const snap=await get(itemRef);if(!snap.exists())return;
 const item=snap.val()||{};
 if(status==="verified"){
  const coins=Number(item.earnedCoins??Math.ceil(Number(item.pages??item.pageCount??item.totalPages??0)/5));
  if(!item.coinsAwarded){
   const awardRef=ref(db,`earningCoinAwards/${student}/${id}`);
   const awardTx=await runTransaction(awardRef,current=>current||{uid:student,coins,createdAt:Date.now(),source:"approved_pdf"});
   if(awardTx.committed){
    await runTransaction(ref(db,`users/${student}/coins`),current=>(Number(current)||0)+coins);
   }
  }
  await update(itemRef,{status:"verified",verifiedAt:Date.now(),rejectionMessage:"",rejectReason:"",reason:"",earnedCoins:coins,coinsAwarded:true});
 }else{
  await update(itemRef,{status,verifiedAt:Date.now(),rejectionMessage:""});
 }
};
window.adminDEEarningReject=async(student,id)=>{
 if(!window.__deEarningAdmin)return;
 const reason=prompt("Rejection reason लिखें:");if(!reason?.trim())return;
 const item=submissions[id]||{};
 await update(ref(db,`earningSubmissions/${student}/${id}`),{status:"rejected",rejectionMessage:reason.trim(),rejectReason:reason.trim(),reason:reason.trim(),rejectedAt:Date.now()});
 if(item.branch&&item.semester&&item.subject&&item.category)await remove(ref(db,`earningMaterialAvailability/${earningMaterialKey(item)}/${student}`));
};

}
await runModule40();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n 'use strict';\n if(window.__deShareableRoutesV1)return;\n window.__deShareableRoutesV1=true;\n const nativePush=history.pushState.bind(history), nativeReplace=history.replaceState.bind(history);\n let writing=false, restoring=false;\n const pageNow=()=>document.querySelector('.page.active-page')?.id||'homePage';\n const enc=o=>{try{return encodeURIComponent(JSON.stringify(o));}catch(_){return ''}};\n const dec=s=>{try{return JSON.parse(decodeURIComponent(s||''));}catch(_){return null}};\n function makeRoute(state){\n  const s=state&&typeof state==='object'?state:{};\n  if(s.__deCourseLayer==='player'){\n   const sem=document.querySelector('#deCRSemesterTrack .decr-sem.active')?.textContent?.trim()||'';\n   return {kind:'coursePlayer',pageId:'coursePage',courseId:String(s.courseId||''),folder:String(s.folder||''),lesson:Number(s.index||0),semester:sem};\n  }\n  if(s.__iqNav)return {kind:'importantQuestions',pageId:'importantQuestionsPage',path:Array.isArray(s.path)?s.path:[],chosen:s.chosen??null};\n  if(s.deNewsReader)return {kind:'news',pageId:'updatePage',newsId:String(s.id||'')};\n  const pageId=String(s.pageId||pageNow());\n  const route={kind:'page',pageId};\n  if(pageId==='testRunnerPage'&&window.__pendingTestId)route.testId=String(window.__pendingTestId);\n  if(s.__deTestFolderLevel!==undefined){route.testFolderLevel=Number(s.__deTestFolderLevel||0);route.testPath=window.__deGetTestSeriesPath?.()||[];}\n  if(s.__deTestCourseSubject)route.testSubject=String(s.__deTestCourseSubject);\n  if(s.__deTestCourseUnit)route.testUnit=String(s.__deTestCourseUnit);\n  return route;\n }\n function routeUrl(url,route){\n  let u;try{u=new URL(url||location.href,location.href)}catch(_){u=new URL(location.href)}\n  ['deRoute','dePage','deCourse','deFolder','deLesson','deSemester','deIQPath','deIQChosen','deNewsId','deTestId'].forEach(k=>u.searchParams.delete(k));\n  if(route.kind==='coursePlayer'){\n   u.searchParams.set('dePage','coursePlayer');u.searchParams.set('deCourse',route.courseId);u.searchParams.set('deFolder',route.folder);u.searchParams.set('deLesson',String(route.lesson));if(route.semester)u.searchParams.set('deSemester',route.semester);\n  }else if(route.kind==='importantQuestions'){\n   u.searchParams.set('dePage','importantQuestionsPage');u.searchParams.set('deIQPath',enc(route.path));if(route.chosen!==null&&route.chosen!==undefined)u.searchParams.set('deIQChosen',String(route.chosen));\n  }else if(route.kind==='news'){\n   u.searchParams.set('dePage','updatePage');u.searchParams.set('deNewsId',route.newsId);\n  }else{\n   u.searchParams.set('dePage',route.pageId||'homePage');if(route.testId)u.searchParams.set('deTestId',route.testId);\n  }\n  u.searchParams.set('deRoute',enc(route));\n  return u.href;\n }\n function writeRoute(state,url,replace){\n  if(writing||restoring)return;\n  const route=makeRoute(state);\n  const href=routeUrl(url||location.href,route);\n  writing=true;\n  try{(replace?nativeReplace:nativeReplace)(state||{},'',href);}catch(e){console.warn('[DE route] URL update failed',e)}\n  writing=false;\n }\n history.pushState=function(state,title,url){\n  nativePush(state||{},title||'',url||location.href);\n  writeRoute(state,url||location.href,false);\n };\n history.replaceState=function(state,title,url){\n  nativeReplace(state||{},title||'',url||location.href);\n  writeRoute(state,url||location.href,true);\n };\n function waitFor(fn,tries=80,delay=250){return new Promise(resolve=>{let n=0;const t=setInterval(()=>{let v=false;try{v=!!fn()}catch(_){}if(v||++n>=tries){clearInterval(t);resolve(v)}},delay);});}\n async function restoreRoute(route){\n  if(!route||restoring)return;\n  restoring=true;\n  try{\n   if(route.kind==='coursePlayer'&&route.courseId){\n    if(typeof window.loadIntegratedCourse==='function'){\n     await window.loadIntegratedCourse(route.courseId);\n     await waitFor(()=>document.querySelector('#deCourseShell #deCRFolderGrid [data-de-folder]'));\n     if(route.semester){const sem=[...document.querySelectorAll('#deCRSemesterTrack [data-de-sem]')].find(b=>b.textContent.trim()===route.semester);if(sem)sem.click();}\n     await waitFor(()=>document.querySelector('#deCourseShell #deCRFolderGrid [data-de-folder]'));\n     const subject=[...document.querySelectorAll('#deCourseShell #deCRFolderGrid [data-de-folder]')].find(b=>b.dataset.deFolder===route.folder);\n     if(subject)subject.click();\n     await waitFor(()=>document.querySelectorAll('#deCourseShell #deCRFolderGrid [data-de-folder^=\"__resource__\"]').length>0);\n     const resources=[...document.querySelectorAll('#deCourseShell #deCRFolderGrid [data-de-folder^=\"__resource__\"]')];\n     if(resources[Number(route.lesson||0)])resources[Number(route.lesson||0)].click();\n    }\n    return;\n   }\n   if(route.kind==='news'&&route.newsId){\n    if(typeof window.openNewsReader==='function')window.openNewsReader(route.newsId);\n    return;\n   }\n   const page=route.pageId||'homePage';\n   if(typeof window.navigateTo==='function')window.navigateTo(page,false);\n   if(route.kind==='importantQuestions'){\n    await waitFor(()=>typeof window.iqRestoreState==='function');\n    await waitFor(()=>document.getElementById('iqAppFolders'));\n    window.iqRestoreState({path:Array.isArray(route.path)?route.path:[],chosen:route.chosen??null});\n   }\n   if(page==='testSeriesPage'&&Array.isArray(route.testPath)&&route.testPath.length){await waitFor(()=>typeof window.__deRestoreTestSeriesPath==='function');await window.__deRestoreTestSeriesPath(route.testPath);}\n   if(page==='testRunnerPage'&&route.testId){window.__pendingTestId=route.testId;window.initEmbeddedTestRunner?.(route.testId);}\n  }catch(e){console.warn('[DE route] Could not restore shared destination',e)}\n  finally{restoring=false;}\n }\n // Every normal app page receives its own shareable URL. Existing folder/player\n // history states are preserved and encoded into the URL as well.\n const initial=dec(new URL(location.href).searchParams.get('deRoute'));\n if(initial){setTimeout(()=>restoreRoute(initial),650);}\n // Keep the URL meaningful if a user opens the app at its plain root URL.\n else if(!new URL(location.href).searchParams.has('dePage')){\n  setTimeout(()=>{try{writeRoute({pageId:pageNow()},location.href,true)}catch(_){}},900);\n }\n window.deGetShareableUrl=()=>location.href;\n window.deCopyCurrentPageLink=async()=>{\n  const url=location.href;\n  try{if(navigator.share){await navigator.share({title:document.title||'Diploma Engineers',url});return url;}if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url);alert('\u0907\u0938 \u092a\u0947\u091c \u0915\u093e \u0932\u093f\u0902\u0915 \u0915\u0949\u092a\u0940 \u0939\u094b \u0917\u092f\u093e \u0939\u0948\u0964');return url;}}\n  catch(e){if(e?.name==='AbortError')return url;}\n  window.prompt('\u0907\u0938 \u092a\u0947\u091c \u0915\u093e \u0932\u093f\u0902\u0915 \u0915\u0949\u092a\u0940 \u0915\u0930\u0947\u0902:',url);return url;\n };\n})();\n\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n const moved=new Map();\n const labels={1:'1st Semester',2:'2nd Semester'};\n function pageFor(sem){return document.getElementById('sem'+sem)}\n function restoreMoved(sem){const rec=moved.get(sem);if(!rec)return;const {node,parent,next,cls,oldQuickFilter}=rec;node.className=cls;if(parent){if(next&&next.parentNode===parent)parent.insertBefore(node,next);else parent.appendChild(node);}if(rec.kind==='questions')window.__deBranchQuickFilter=oldQuickFilter||'';moved.delete(sem);}\n function restoreAll(){[1,2].forEach(restoreMoved);}\n function showLocal(page,tab){restoreMoved(Number(page.dataset.commonSemester));page.querySelectorAll('[data-sem-hub-panel]').forEach(p=>p.classList.toggle('active',p.dataset.semHubPanel===tab));page.querySelectorAll('[data-sem-hub-tab]').forEach(b=>b.classList.toggle('active',b.dataset.semHubTab===tab));}\n function openEmbedded(page,sem,kind){\n  restoreMoved(sem);\n  const targetId=kind==='tests'?'testSeriesPage':'importantQuestionsPage';\n  const target=document.getElementById(targetId),host=page.querySelector('#deCommonSem'+sem+(kind==='tests'?'Tests':'Questions'));\n  if(!target||!host)return;\n  page.querySelectorAll('[data-sem-hub-panel]').forEach(p=>p.classList.toggle('active',p.dataset.semHubPanel===kind));\n  page.querySelectorAll('[data-sem-hub-tab]').forEach(b=>b.classList.toggle('active',b.dataset.semHubTab===kind));\n  moved.set(sem,{node:target,parent:target.parentNode,next:target.nextSibling,cls:target.className,kind,oldQuickFilter:window.__deBranchQuickFilter||''});\n  target.classList.remove('page','active-page');host.appendChild(target);host.style.display='block';\n  if(kind==='questions')window.__deBranchQuickFilter='Common';\n  const subjects=window.__deCommonSemesterSubjects?.(sem)||[];\n  if(kind==='tests'){\n   window.initEmbeddedTestSeries?.();\n   setTimeout(()=>window.openCourseTestSeries?.('Common',labels[sem],'All Subjects',subjects),100);\n  }else{\n   window.openCourseImportantQuestions?.('Common',labels[sem],'All Subjects',subjects);\n  }\n  page.scrollIntoView({behavior:'instant',block:'start'});\n }\n document.addEventListener('click',function(e){\n  const tab=e.target.closest('[data-sem-hub-tab]');if(tab){const page=tab.closest('.de-common-sem-page');if(!page)return;const sem=Number(page.dataset.commonSemester),kind=tab.dataset.semHubTab;if(kind==='tests'||kind==='questions')openEmbedded(page,sem,kind);else showLocal(page,kind);return;}\n  const mat=e.target.closest('[data-common-subject]');if(mat){window.__deOpenCommonSubjectMaterial?.(mat.dataset.commonSubject,mat.dataset.commonType,Number(mat.dataset.commonSem));return;}\n  const link=e.target.closest('[data-sem-open-url]');if(link){const url=link.dataset.semOpenUrl;if(url)window.open(url,'_blank','noopener,noreferrer');}\n });\n function setup(){[1,2].forEach(sem=>{const page=pageFor(sem);if(!page)return;window.__deRefreshCommonSemester?.(sem);});}\n const observer=new MutationObserver(()=>{const active=document.querySelector('.page.active-page');if(!active||!active.matches('.de-common-sem-page'))restoreAll();else{const sem=Number(active.dataset.commonSemester);window.__deRefreshCommonSemester?.(sem);}});\n function start(){setup();const app=document.getElementById('app');if(app)observer.observe(app,{attributes:true,subtree:true,attributeFilter:['class']});}\n if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();\n setTimeout(setup,800);setTimeout(setup,1800);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\nwindow.deShareArticle=async function(article){\n  const title=String(article.title||'Diploma Engineers');\n  const url=String(article.url||location.href);\n  const data={title,text:title,url};\n  if(navigator.share){\n    if(article.image && navigator.canShare){\n      try{\n        const response=await fetch(article.image);\n        if(response.ok){\n          const blob=await response.blob();\n          if(blob.type.startsWith('image/')){\n            const ext=blob.type.includes('png')?'png':blob.type.includes('webp')?'webp':'jpg';\n            const file=new File([blob],'diploma-engineers.'+ext,{type:blob.type});\n            const withImage={...data,files:[file]};\n            if(navigator.canShare(withImage)){\n              await navigator.share(withImage);return;\n            }\n          }\n        }\n      }catch(e){if(e.name==='AbortError')return;}\n    }\n    try{await navigator.share(data);return;}catch(e){if(e.name==='AbortError')return;}\n  }\n  try{await navigator.clipboard.writeText(title+'\\\\n'+url);alert('Title and link copied.');}\n  catch(e){prompt('Copy title and link:',title+'\\\\n'+url);}\n};\n\n// Allow the explicit My Profile drawer action through the existing profile guard.\nwindow.drawerNavigate=function(page){\n  closeAppDrawer();\n  if(page==='profilePage'){\n    window.__deDrawerProfileRequest=true;window.__deProfileIconRoutePermit=true;\n    try{if(typeof window.navigateTo==='function')window.navigateTo(page,true);}\n    finally{window.__deProfileIconRoutePermit=false;window.__deDrawerProfileRequest=false;}\n  }else if(typeof window.navigateTo==='function')window.navigateTo(page);\n};\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  'use strict';\n  const normalize = value => String(value || '').replace(/\\s+/g,' ').trim().toLowerCase();\n  const buttonPattern = /^(track payment|payment tracking|view payment tracking|track my payment)$/i;\n  const cardMarkers = [\n    'payment verification tracking',\n    'payment details / tracking id',\n    'payment request submitted',\n    'admin verification'\n  ];\n  function removePaymentTracking(root){\n    if(!root || root.nodeType !== 1) return;\n    const all = [root, ...root.querySelectorAll('*')];\n    for(const el of all){\n      if(!el.isConnected) continue;\n      const text = normalize(el.innerText || el.textContent);\n      const aria = normalize(el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title')));\n      const isTrackButton = (el.matches('button,a,[role=\"button\"]') && (buttonPattern.test(text) || buttonPattern.test(aria)));\n      if(isTrackButton){\n        const holder = el.closest('a,button,[role=\"button\"]');\n        if(holder) holder.remove();\n        continue;\n      }\n      const hasTrackingHeader = cardMarkers.some(marker => text.includes(marker));\n      const hasTrackingId = text.includes('tracking id') && text.includes('payment verification');\n      if(hasTrackingHeader || hasTrackingId){\n        let box = el;\n        for(let i=0;i<7 && box.parentElement;i++){\n          const p = box.parentElement;\n          const cls = normalize(p.className);\n          const role = normalize(p.getAttribute && p.getAttribute('role'));\n          if(role === 'dialog' || /modal|payment.*(card|track|verify)|(?:card|panel|popup).*payment/.test(cls)) { box=p; break; }\n          if(p === document.body || p === document.documentElement) break;\n          if(normalize(p.innerText || p.textContent).length > 4500) break;\n          box=p;\n        }\n        if(box && box !== document.body && box !== document.documentElement) box.remove();\n      }\n    }\n  }\n  function run(){\n    removePaymentTracking(document.body);\n    // Remove old payment-tracking routes/anchors without touching Buy or Cashfree checkout.\n    document.querySelectorAll('a,button,[role=\"button\"]').forEach(el=>{\n      const label=normalize((el.innerText||el.textContent)+' '+(el.getAttribute('aria-label')||'')+' '+(el.getAttribute('title')||''));\n      if(buttonPattern.test(label)) el.remove();\n    });\n  }\n  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run,{once:true}); else run();\n  const observer=new MutationObserver(records=>{\n    for(const record of records){\n      for(const node of record.addedNodes){\n        if(node.nodeType===1) removePaymentTracking(node);\n      }\n    }\n  });\n  observer.observe(document.documentElement,{childList:true,subtree:true});\n  // Some legacy app modules render their payment status after Firebase auth resolves.\n  let passes=0; const timer=setInterval(()=>{run();if(++passes>=20)clearInterval(timer);},500);\n})();\n";
document.head.appendChild(s);
s.remove();
})();

(()=>{
const s=document.createElement('script');
s.textContent="\n(function(){\n  const root=document.getElementById('deOnboarding');\n  if(!root)return;\n  const slides=[...root.querySelectorAll('.de-slide')];\n  const dots=[...root.querySelectorAll('.de-dots button')];\n  const next=document.getElementById('deNext');\n  const count=document.getElementById('deSlideCount');\n  const student=document.getElementById('deStudentCount');\n  const skip=document.getElementById('deSkip');\n  let current=0,startX=0,startY=0,dragging=false;\n  const storageKey='de_promotional_onboarding_skipped_session_v2';\n  // Onboarding is controlled by the Firebase auth observer below: signed-in users\n  // never see it; signed-out users see it only after the startup loader finishes.\n  try{sessionStorage.removeItem(storageKey)}catch(e){}\n  try{localStorage.removeItem('de_promotional_onboarding_seen_v1')}catch(e){}\n  // Read the inviter UID from the existing app referral URL: ?ref=FIREBASE_UID.\n  const referralUid = new URLSearchParams(window.location.search).get('ref') || (()=>{try{return sessionStorage.getItem('de_pending_referral_uid')||localStorage.getItem('de_pending_referral_uid')}catch(e){return ''}})();\n  if(referralUid && /^[A-Za-z0-9_-]{10,128}$/.test(referralUid)){try{sessionStorage.setItem('de_pending_referral_uid',referralUid);localStorage.setItem('de_pending_referral_uid',referralUid)}catch(e){}}\n  const referralNameEl = document.getElementById('deReferralProfile');\n  if(referralUid && /^[A-Za-z0-9_-]{10,128}$/.test(referralUid) && referralNameEl){\n    referralNameEl.hidden = false;\n    referralNameEl.className = 'de-referral-name';\n    referralNameEl.innerHTML = '<i class=\"fas fa-user-check\" aria-hidden=\"true\"></i><span>Invited by <b>Loading profile\u2026</b></span>';\n    const loadInviter = async function(){\n      // Firebase module may still be initializing; retry briefly without blocking the slider.\n      for(let attempt=0;attempt<12;attempt++){\n        if(typeof window.__deGetReferralProfileName === 'function'){\n          const name = await window.__deGetReferralProfileName(referralUid);\n          if(name){referralNameEl.innerHTML='<i class=\"fas fa-user-check\" aria-hidden=\"true\"></i><span>Invited by <b></b></span>';referralNameEl.querySelector('b').textContent=name;return;}\n          break;\n        }\n        await new Promise(resolve=>setTimeout(resolve,250));\n      }\n      referralNameEl.innerHTML = '<i class=\"fas fa-user-check\" aria-hidden=\"true\"></i><span>Invited via a student referral</span>';\n    };\n    loadInviter();\n  }\n  function openLogin(){\n    const auth=document.getElementById('authPage');\n    // Hide the onboarding with both the hidden attribute and an important\n    // inline display rule so later responsive CSS cannot keep it over auth.\n    root.hidden=true;\n    root.setAttribute('aria-hidden','true');\n    root.style.setProperty('display','none','important');\n    if(auth && !document.body.classList.contains('de-authenticated')){\n      auth.hidden=false;\n      auth.style.setProperty('display','flex','important');\n      auth.style.setProperty('visibility','visible','important');\n      auth.style.setProperty('opacity','1','important');\n      auth.setAttribute('aria-hidden','false');\n      // Make sure the login form is brought into view on mobile and desktop.\n      try{auth.scrollIntoView({block:'start',behavior:'instant'})}catch(e){}\n    }\n  }\n  function show(index,direction){\n    const old=current;\n    current=Math.max(0,Math.min(2,index));\n    slides.forEach((slide,i)=>{\n      slide.classList.remove('is-active','is-left');\n      slide.setAttribute('aria-hidden',i===current?'false':'true');\n      if(i===current){slide.classList.add('is-active');if(direction<0)slide.classList.add('is-left')}\n    });\n    dots.forEach((dot,i)=>dot.classList.toggle('active',i===current));\n    root.dataset.current=String(current);\n    count.textContent=(current+1)+' / 3';\n    next.innerHTML=current===2?'Login Karein <span>\u2192</span>':'Next <span>\u2192</span>';\n    student.hidden=current!==2;\n    skip.textContent=current===2?'Skip':'Skip';\n    if(old!==current){root.style.background=['#eaf2ff','#e9fbf0','#fff3e6'][current]}\n  }\n  function advance(){if(current<2)show(current+1,1);else openLogin()}\n  // Bind in capture phase as a safety net for mobile taps and later DOM/CSS overlays.\n  window.__deAdvanceOnboarding = advance;\n  document.addEventListener('click',function(e){\n    const btn=e.target && e.target.closest ? e.target.closest('#deNext') : null;\n    if(!btn)return;\n    e.preventDefault();e.stopPropagation();\n    if(window.__deOnboardingTapLock)return;\n    window.__deOnboardingTapLock=true;advance();setTimeout(()=>window.__deOnboardingTapLock=false,420);\n  },true);\n  skip.addEventListener('click',openLogin);\n  dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i,i<current?-1:1)));\n  root.addEventListener('touchstart',e=>{if(!e.touches||!e.touches[0])return;startX=e.touches[0].clientX;startY=e.touches[0].clientY;dragging=true},{passive:true});\n  root.addEventListener('touchend',e=>{\n    if(!dragging||!e.changedTouches||!e.changedTouches[0])return;dragging=false;\n    const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;\n    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.15){if(dx<0&&current<2)show(current+1,1);else if(dx>0&&current>0)show(current-1,-1)}\n  },{passive:true});\n  root.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&current<2)show(current+1,1);if(e.key==='ArrowLeft'&&current>0)show(current-1,-1)});\n  // Always show the slides before login for a fresh browser session. Skip/Login\n  // only hides them for the current tab; the next fresh visit sees onboarding again.\n  // Wait for Firebase's first onAuthStateChanged result. The startup loader\n  // remains above this layer during that check, preventing a logged-in user from\n  // seeing even a flash of onboarding cards.\n  root.hidden=true;\n  root.setAttribute('aria-hidden','true');\n  root.style.setProperty('display','none','important');\n  const auth=document.getElementById('authPage');\n  if(auth){auth.hidden=true;auth.setAttribute('aria-hidden','true');auth.style.setProperty('display','none','important');}\n  const observer=new MutationObserver(()=>{\n    if(document.body.classList.contains('de-authenticated')){\n      root.style.display='none';\n      root.setAttribute('aria-hidden','true');\n    }\n  });\n  observer.observe(document.body,{attributes:true,attributeFilter:['class']});\n  show(0,1);\n  window.__deResetOnboarding = function(){ current=0; show(0,1); };\n})();\n";
document.head.appendChild(s);
s.remove();
})();
} catch (error) { console.error('[Diploma Engineers] App initialization error:', error); }
})();
