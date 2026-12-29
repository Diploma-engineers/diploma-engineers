
  import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
  import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
  import { getDatabase, ref, set, get, update, child, onValue, runTransaction, push, query, orderByChild, limitToLast } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
  const DE_SPECIAL_ACCOUNT_UID = "0wUQgXKdvCTbCBOo369OL2r9dj23";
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
  if(!document.getElementById("deGiftAlreadyClaimedToast")){const t=document.createElement("div");t.id="deGiftAlreadyClaimedToast";t.textContent="Already Claimed";t.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:11px 18px;border-radius:999px;font-weight:800;font-size:13px;z-index:2147483500;opacity:0;pointer-events:none;transition:opacity .2s";document.head.insertAdjacentHTML("beforeend",'<link rel="stylesheet" href="css/style-043.css">');document.body.appendChild(t);}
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
    overlay.innerHTML=`<link rel="stylesheet" href="css/style-044.css"><div class='de-inline-head'><button class='de-inline-back' type='button' aria-label='Back'><i class='fas fa-arrow-left'></i></button><span class='de-inline-title'>${pageId==='coursePage'?'Courses':pageId==='importantQuestionsPage'?'Important Questions':'Test Series'}</span><span class='de-inline-branch'>${branch}</span></div><div class='de-inline-content'></div>`;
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
          quick.innerHTML = `<link rel="stylesheet" href="css/style-045.css"><button onclick="parent.openBranchQuickPage('coursePage','${portalId}');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.ownerDocument.querySelectorAll('button.active').forEach(b=>{if(!this.parentNode.contains(b))b.classList.remove('active')});this.classList.add('active')"><i class='fas fa-graduation-cap'></i> Courses</button><button onclick="parent.openBranchQuickPage('importantQuestionsPage','${portalId}');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.ownerDocument.querySelectorAll('button.active').forEach(b=>{if(!this.parentNode.contains(b))b.classList.remove('active')});this.classList.add('active')"><i class='fas fa-circle-question'></i> Important Questions</button><button onclick="parent.openBranchQuickPage('testSeriesPage','${portalId}');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('active'));this.ownerDocument.querySelectorAll('button.active').forEach(b=>{if(!this.parentNode.contains(b))b.classList.remove('active')});this.classList.add('active')"><i class='fas fa-clipboard-check'></i> Test Series</button>`;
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

