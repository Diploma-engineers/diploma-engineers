/* Diploma Engineers universal shared header.
   Add to every page: <script src="/Diploma-Engineers-Header.js" defer></script>
   This file inserts the full header and initializes auth even on pages that used fetch().innerHTML. */
(function(){
  if(window.__DE_SHARED_HEADER_LOADED__) return;
  window.__DE_SHARED_HEADER_LOADED__ = true;
  const currentScript = document.currentScript;
  const markup = `<!-- =========================================================
     WHITE LIGHT HEADER - UPDATED
     TOP SLIDING BAR REMOVED
========================================================= -->

<nav class="navbar navbar-expand-lg navbar-glass">

  <div class="container" style="max-width:1320px;">

    <!-- BRAND -->
    <a class="navbar-brand" href="index.html">

      <div class="brand-logo">
        <img
          src="https://anubhavfinance.wordpress.com/wp-content/uploads/2025/11/whatsapp-image-2025-11-26-at-01.09.43_629f0cdb.jpg" 
          alt="DE" 
        > 
      </div> 
 
      <div> 
        <span class="brand-text-1">Diploma</span> 
        <span class="brand-text-2"> Engineers</span> 
      </div> 
 
    </a> 
 
 
    <!-- MOBILE TOGGLE --> 
    <button 
      class="navbar-toggler" 
      type="button" 
      data-bs-toggle="collapse" 
      data-bs-target="#mainNav" 
      aria-controls="mainNav" 
      aria-expanded="false" 
      aria-label="Toggle navigation" 
    > 
      <span class="navbar-toggler-icon"></span> 
    </button> 
 
 
    <!-- NAVIGATION --> 
    <div class="collapse navbar-collapse" id="mainNav"> 
 
      <ul class="navbar-nav ms-auto align-items-lg-center"> 
 
        <!-- HOME --> 
        <li class="nav-item"> 
          <a class="nav-link nav-link-custom" href="index.html"> 
            <i class="fa-solid fa-house"></i> 
            Home 
          </a> 
        </li> 
 
 
        <!-- BRANCH --> 
        <li class="nav-item"> 
          <a class="nav-link nav-link-custom" href="notes.html"> 
            <i class="fa-solid fa-layer-group"></i> 
            Branch 
          </a> 
        </li> 
 
 
        <!-- SYLLABUS --> 
        <li class="nav-item"> 
          <a class="nav-link nav-link-custom" href="syllabus.html"> 
            <i class="fa-solid fa-book-open"></i> 
            Syllabus 
          </a> 
        </li> 
 
 
        <!-- RESULT --> 
        <li class="nav-item"> 
          <a class="nav-link nav-link-custom" href="web-result.html"> 
            <i class="fa-solid fa-square-poll-vertical"></i> 
            Result 
          </a> 
        </li> 
 
 
        <!-- ADMIT --> 
        <li class="nav-item"> 
          <a class="nav-link nav-link-custom" href="web-admitcard.html"> 
            <i class="fa-solid fa-id-card"></i> 
            Admit 
          </a> 
        </li> 
 
 
     
 
        <!-- NEWS --> 
        <li class="nav-item"> 
          <a class="nav-link nav-link-custom" href="news.html"> 
            <i class="fa-solid fa-newspaper"></i> 
            News 
            <span class="badge-new">NEW</span> 
          </a> 
        </li> 
 
 

 
 
        <!-- APK --> 
        <li class="nav-item"> 
          <a class="nav-link nav-link-custom" href="downloadapp.html"> 
            <i class="fa-brands fa-android"></i> 
            APK 
          </a> 
        </li> 
 
 
        <!-- STUDENT PROFILE (replaces old Login / Student Login / Admin Login dropdown) -->
        <li class="nav-item de-header-account-item">
          <button type="button" id="deHeaderAccountBtn" class="de-header-account-btn" hidden aria-label="Open profile">
            <span id="deHeaderAccountAvatar" class="de-header-account-avatar">
              <svg class="de-user-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c.7-4.2 3.4-6.3 8-6.3s7.3 2.1 8 6.3"></path></svg>
            </span>
            <span id="deHeaderAccountLabel">Profile</span>
            <svg class="de-chevron-svg" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"></path></svg>
          </button>
        </li> 
 
      </ul> 
 
    </div> 
 
  </div> 
 
</nav> 
 
 

<!-- Shared student login / create-account modal -->
<div id="deHeaderAuthOverlay" class="de-header-overlay" aria-hidden="true">
  <section class="de-auth-card" role="dialog" aria-modal="true" aria-labelledby="deAuthTitle">
    <button class="de-modal-x" type="button" data-de-close-auth aria-label="Close" hidden>×</button>
    <div class="de-auth-brand">
      <img src="https://anubhavfinance.wordpress.com/wp-content/uploads/2025/11/whatsapp-image-2025-11-26-at-01.09.43_629f0cdb.jpg" alt="Diploma Engineers">
      <div><b>Diploma Engineers</b><small>India's Free Polytechnic Study Platform</small></div>
    </div>
    <div class="de-auth-heading">
      <span class="de-auth-mark"><svg class="de-user-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c.7-4.2 3.4-6.3 8-6.3s7.3 2.1 8 6.3"></path></svg></span>
      <h2 id="deAuthTitle">Welcome Back, Engineer!</h2>
      <p id="deAuthSubtitle">Login to continue to Diploma Engineers</p>
    </div>
    <form id="deHeaderAuthForm" novalidate>
      <div id="deRegisterFields" hidden>
        <label for="deAuthName">Full Name</label><input id="deAuthName" type="text" autocomplete="name" placeholder="Enter your full name">
        <label for="deAuthMobile">Mobile Number</label><input id="deAuthMobile" type="tel" autocomplete="tel" placeholder="Enter mobile number">
        <label for="deAuthBranch">Engineering Branch</label>
        <select id="deAuthBranch">
          <option>Civil Engineering</option><option>Computer Science Engineering</option><option>Electrical Engineering</option><option>Electronics Engineering</option><option>Mechanical Engineering</option><option>Information Technology</option><option>Agriculture Engineering</option>
        </select>
      </div>
      <label for="deAuthEmail">Email Address</label><input id="deAuthEmail" type="email" autocomplete="email" placeholder="Enter your email" required>
      <label for="deAuthPassword">Password</label><input id="deAuthPassword" type="password" autocomplete="current-password" placeholder="Enter password" required>
      <div id="deAuthMessage" class="de-auth-message" role="status"></div>
      <button id="deAuthSubmit" class="de-auth-primary" type="submit">Login</button>
    </form>
    <button id="deAuthGoogle" type="button" class="de-auth-google"><b>G</b> Continue with Google</button>
    <p class="de-auth-switch"><span id="deAuthSwitchText">New User?</span> <button id="deAuthSwitch" type="button">Create Account</button></p>
    <small class="de-auth-foot">One account for Diploma Engineers pages</small>
  </section>
</div>

<!-- Student profile modal -->
<div id="deHeaderProfileOverlay" class="de-header-overlay" aria-hidden="true">
  <section class="de-profile-card" role="dialog" aria-modal="true" aria-labelledby="deProfileName">
    <button class="de-modal-x" type="button" id="deProfileClose" aria-label="Close">×</button>
    <div class="de-profile-cover"></div>
    <div class="de-profile-body">
      <div id="deProfileAvatar" class="de-profile-avatar"><svg class="de-user-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c.7-4.2 3.4-6.3 8-6.3s7.3 2.1 8 6.3"></path></svg></div>
      <h2 id="deProfileName">Student</h2><p id="deProfileBranch">Diploma Member</p>
      <div class="de-profile-coins">★ <span id="deProfileCoins">0</span> Coins</div>
      <div id="deProfileRead" class="de-profile-read">
        <div><small>Email</small><span id="deProfileEmail">-</span></div>
        <div><small>Mobile</small><span id="deProfileMobile">-</span></div>
        <div><small>College</small><span id="deProfileCollege">-</span></div>
        <div><small>Enrollment Number</small><span id="deProfileEnrollment">-</span></div>
        <div><small>Semester / Year</small><span id="deProfileSemester">-</span></div>
        <div class="de-profile-wide"><small>Address</small><span id="deProfileAddress">-</span></div>
      </div>
      <form id="deProfileEditForm" hidden>
        <label class="de-photo-label">Profile Photo<input id="deProfilePhoto" type="file" accept="image/*"></label>
        <div class="de-profile-edit-grid">
          <label>Full Name<input id="deEditName" type="text" required></label>
          <label>Mobile Number<input id="deEditMobile" type="tel"></label>
          <label>Branch<select id="deEditBranch"><option>Civil Engineering</option><option>Computer Science Engineering</option><option>Electrical Engineering</option><option>Electronics Engineering</option><option>Mechanical Engineering</option><option>Information Technology</option><option>Agriculture Engineering</option></select></label>
          <label>College Name<input id="deEditCollege" type="text"></label>
          <label>Enrollment Number<input id="deEditEnrollment" type="text"></label>
          <label>Semester / Year<input id="deEditSemester" type="text"></label>
          <label class="de-profile-wide">Address<textarea id="deEditAddress" rows="2"></textarea></label>
        </div>
        <div id="deProfileSaveMessage" class="de-auth-message" role="status"></div>
        <button id="deProfileSave" class="de-auth-primary" type="submit">Save Profile</button>
      </form>
      <div class="de-profile-buttons">
        <button id="deProfileEdit" type="button" class="de-profile-edit-btn">Edit Profile</button>
        <button id="deProfileCancel" type="button" class="de-profile-cancel-btn" hidden>Cancel</button>
      </div>
      <button id="deProfileLogout" type="button" class="de-profile-logout">Logout</button>
    </div>
  </section>
</div>

<style> 
 
/* ========================================================= 
   WHITE LIGHT HEADER 
   SLIDING TOP BAR REMOVED 
========================================================= */ 
 /* =========================================================
   FIXED HEADER CONTENT GAP
   Prevent content from hiding behind fixed navbar
========================================================= */

/* Desktop */
body{
  padding-top: 58px !important;
}

/* Tablet / Mobile */
@media(max-width:991px){
  body{
    padding-top: 58px !important;
  }
}

/* Small Mobile */
@media(max-width:576px){
  body{
    padding-top: 55px !important;
  }
}


/* =========================================================
   EXTRA SAFETY FOR FIRST PAGE SECTION
========================================================= */

main:first-child,
.page:first-child,
section:first-child,
#home:first-child{
  scroll-margin-top:70px;
}


/* =========================================================
   WHEN MOBILE MENU OPENS
   Don't disturb page layout
========================================================= */

@media(max-width:991px){

  .navbar-collapse{
    max-height:calc(100vh - 75px);
    overflow-y:auto;
  }

}

 
/* ========================================================= 
   MAIN NAVBAR 
========================================================= */ 
 
.navbar-glass{ 
 
  position:fixed; 
 
  /* IMPORTANT: 
     Previously 26px because of top sliding bar. 
     Now navbar starts directly from top. 
  */ 
  top:0; 
 
  left:0; 
 
  width:100%; 
 
  background:rgba(255,255,255,.90); 
 
  backdrop-filter:blur(16px) saturate(180%); 
 
  -webkit-backdrop-filter:blur(16px) saturate(180%); 
 
  border-bottom:1px solid rgba(226,232,240,.8); 
 
  box-shadow: 
    0 5px 18px rgba(15,23,42,.04); 
 
  z-index:99999; 
 
  transition: 
    padding .3s ease, 
    background .3s ease, 
    box-shadow .3s ease; 
 
  padding:7px 0; 
 
} 
 
 
/* ========================================================= 
   SCROLLED NAVBAR 
========================================================= */ 
 
.navbar-glass.scrolled{ 
 
  padding:5px 0; 
 
  background:rgba(255,255,255,.97); 
 
  box-shadow: 
    0 8px 25px rgba(15,23,42,.08); 
 
} 
 
 
/* ========================================================= 
   BRAND 
========================================================= */ 
 
.navbar-brand{ 
 
  display:flex; 
 
  align-items:center; 
 
  gap:8px; 
 
  font-weight:800; 
 
  font-size:16px; 
 
  text-decoration:none; 
 
} 
 
 
/* ========================================================= 
   BRAND LOGO 
========================================================= */ 
 
.brand-logo{ 
 
  width:34px; 
 
  height:34px; 
 
  border-radius:9px; 
 
  overflow:hidden; 
 
  box-shadow: 
    0 4px 12px rgba(0,0,0,.08); 
 
  border:1.5px solid white; 
 
  flex-shrink:0; 
 
} 
 
 
.brand-logo img{ 
 
  width:100%; 
 
  height:100%; 
 
  object-fit:cover; 
 
  display:block; 
 
} 
 
 
/* ========================================================= 
   BRAND TEXT 
========================================================= */ 
 
.brand-text-1{ 
 
  color:#0f172a; 
 
} 
 
 
.brand-text-2{ 
 
  color:#ff6500; 
 
} 
 
 
/* ========================================================= 
   NAV LINKS 
========================================================= */ 
 
.nav-link-custom{ 
 
  color:#334155 !important; 
 
  padding:6px 9px !important; 
 
  border-radius:9px; 
 
  font-size:11.5px; 
 
  font-weight:600; 
 
  display:flex; 
 
  align-items:center; 
 
  gap:5px; 
 
  transition: 
    background .2s ease, 
    color .2s ease, 
    transform .2s ease; 
 
  text-decoration:none; 
 
} 
 
 
/* ========================================================= 
   NAV HOVER 
========================================================= */ 
 
.nav-link-custom:hover{ 
 
  background:#fff7ed; 
 
  color:#ff6500 !important; 
 
  transform:translateY(-1px); 
 
} 
 
 
/* ========================================================= 
   ACTIVE LINK 
========================================================= */ 
 
.nav-link-custom.active{ 
 
  background:#0f172a; 
 
  color:white !important; 
 
  box-shadow: 
    0 5px 14px rgba(15,23,42,.15); 
 
} 
 
 
/* ========================================================= 
   LOGIN BUTTON 
========================================================= */ 
 
.login-btn{ 
 
  background:#ff6500; 
 
  color:white !important; 
 
  padding:7px 12px !important; 
 
  border-radius:9px; 
 
  font-weight:700; 
 
  font-size:11.5px; 
 
  box-shadow: 
    0 5px 14px rgba(255,101,0,.22); 
 
  border:none; 
 
} 
 
 
/* ========================================================= 
   LOGIN HOVER 
========================================================= */ 
 
.login-btn:hover{ 
 
  background:#ea580c; 
 
  color:white !important; 
 
} 
 
 
/* ========================================================= 
   DROPDOWN 
========================================================= */ 
 
.dropdown-modern{ 
 
  background:white; 
 
  border:1px solid #eef2f7; 
 
  border-radius:12px; 
 
  box-shadow: 
    0 15px 35px rgba(15,23,42,.1); 
 
  padding:6px; 
 
  margin-top:8px; 
 
} 
 
 
/* ========================================================= 
   DROPDOWN ITEM 
========================================================= */ 
 
.dropdown-modern .dropdown-item{ 
 
  border-radius:8px; 
 
  padding:8px 11px; 
 
  font-size:11.5px; 
 
  font-weight:500; 
 
  color:#334155; 
 
  display:flex; 
 
  align-items:center; 
 
  gap:8px; 
 
} 
 
 
/* ========================================================= 
   DROPDOWN HOVER 
========================================================= */ 
 
.dropdown-modern .dropdown-item:hover{ 
 
  background:#fff7ed; 
 
  color:#ff6500; 
 
} 
 
 
/* ========================================================= 
   NEW BADGE 
========================================================= */ 
 
.badge-new{ 
 
  background:#ef4444; 
 
  color:white; 
 
  font-size:7px; 
 
  padding:2px 5px; 
 
  border-radius:15px; 
 
  font-weight:800; 
 
  margin-left:2px; 
 
} 
 
 
/* ========================================================= 
   MOBILE TOGGLER 
========================================================= */ 
 
.navbar-toggler{ 
 
  border:none !important; 
 
  outline:none !important; 
 
  box-shadow:none !important; 
 
  border-radius:0 !important; 
 
  padding:4px 6px; 
 
} 
 
 
.navbar-toggler:focus, 
.navbar-toggler:active{ 
 
  outline:none !important; 
 
  box-shadow:none !important; 
 
  border:none !important; 
 
} 
 
 
/* ========================================================= 
   MOBILE 
========================================================= */ 
 
@media(max-width:991px){ 
 
  .navbar-glass{ 
 
    padding:7px 0; 
 
  } 
 
 
  .navbar-collapse{ 
 
    background:white; 
 
    border-radius:14px; 
 
    border:1px solid #eef2f7; 
 
    padding:12px; 
 
    margin-top:10px; 
 
    box-shadow: 
      0 15px 35px rgba(0,0,0,.07); 
 
  } 
 
 
  .nav-link-custom{ 
 
    font-size:12px; 
 
    padding:8px 10px !important; 
 
  } 
 
 
  .login-btn{ 
 
    margin-top:4px; 
 
  } 
 
} 
 
 
/* ========================================================= 
   SMALL MOBILE 
========================================================= */ 
 
@media(max-width:576px){ 
 
  .navbar-brand{ 
 
    font-size:14px; 
 
    gap:7px; 
 
  } 
 
 
  .brand-logo{ 
 
    width:32px; 
 
    height:32px; 
 
    border-radius:8px; 
 
  } 
 
 
  .navbar-glass{ 
 
    padding:6px 0; 
 
  } 
 
 
  .navbar-collapse{ 
 
    margin-left:5px; 
 
    margin-right:5px; 
 
  } 
 
} 
 

/* ================= DIPLOMA ENGINEERS SHARED AUTH / PROFILE ================= */
.de-header-account-btn{display:inline-flex!important;align-items:center;gap:8px;border:1px solid #dbeafe;background:#eff6ff;color:#1d4ed8;border-radius:30px;padding:4px 12px 4px 5px;font-weight:800;font-size:12px;cursor:pointer;min-height:38px}
.de-header-account-btn[hidden]{display:none!important}
.de-header-account-avatar{display:flex;align-items:center;justify-content:center;width:30px;height:30px;min-width:30px;border-radius:50%;overflow:hidden;background:#2563eb;color:#fff;border:2px solid white;box-shadow:0 0 0 1px #bfdbfe}
.de-header-account-avatar img,.de-profile-avatar img{width:100%;height:100%;object-fit:cover}
.de-user-svg{width:21px;height:21px;display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.de-chevron-svg{width:10px;height:10px;fill:none;stroke:currentColor;stroke-width:1.5}
.de-header-overlay{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(15,23,42,.66);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);overflow-y:auto;box-sizing:border-box}
.de-header-overlay.de-show{display:flex!important}
.de-auth-card,.de-profile-card{position:relative;width:min(100%,430px);max-height:calc(100dvh - 28px);overflow:auto;background:#fff;color:#172033;border-radius:22px;box-shadow:0 24px 80px rgba(0,0,0,.3);font-family:inherit;box-sizing:border-box}
.de-auth-card{padding:24px}
.de-auth-brand{display:flex;align-items:center;gap:10px;margin-bottom:20px}
.de-auth-brand img{width:42px;height:42px;object-fit:cover;border-radius:12px}
.de-auth-brand b{display:block;font-size:15px;color:#10213b}.de-auth-brand small{display:block;color:#64748b;font-size:10px;margin-top:2px}
.de-auth-heading{text-align:center;margin-bottom:17px}
.de-auth-mark{display:inline-flex;width:48px;height:48px;align-items:center;justify-content:center;border-radius:15px;background:#eff6ff;color:#2563eb}
.de-auth-mark .de-user-svg{width:27px;height:27px}
.de-auth-heading h2{font-size:20px;font-weight:900;margin:10px 0 4px;color:#172033}
.de-auth-heading p{font-size:12px;color:#64748b;margin:0}
.de-auth-card label,.de-profile-edit-grid label{display:block;margin:11px 0 5px;font-size:11px;font-weight:800;color:#334155}
.de-auth-card input,.de-auth-card select,.de-profile-edit-grid input,.de-profile-edit-grid select,.de-profile-edit-grid textarea,.de-photo-label input{display:block;width:100%;box-sizing:border-box;min-height:42px;padding:9px 11px;border:1px solid #dbe4f0;border-radius:10px;background:#fff;color:#172033;font:13px Arial,sans-serif;outline:none}
.de-auth-card input:focus,.de-auth-card select:focus,.de-profile-edit-grid input:focus,.de-profile-edit-grid select:focus,.de-profile-edit-grid textarea:focus{border-color:#3b82f6;box-shadow:0 0 0 3px #3b82f61c}
.de-auth-primary,.de-auth-google,.de-profile-logout{width:100%;height:44px;border:0;border-radius:11px;font-size:13px;font-weight:800;cursor:pointer}
.de-auth-primary{margin-top:13px;background:linear-gradient(100deg,#2563eb,#1d4ed8);color:#fff}
.de-auth-primary:disabled{opacity:.65;cursor:wait}
.de-auth-google{margin-top:10px;background:#fff;border:1px solid #dbe4f0;color:#334155}
.de-auth-google b{color:#4285f4;margin-right:7px;font-size:16px}
.de-auth-switch{text-align:center;font-size:12px;color:#64748b;margin:15px 0 7px}
.de-auth-switch button{border:0;background:none;color:#2563eb;font-weight:900;cursor:pointer}
.de-auth-foot{display:block;text-align:center;color:#94a3b8;font-size:10px}
.de-auth-message{min-height:15px;margin-top:8px;font-size:11px;line-height:1.4;color:#dc2626}
.de-auth-message.de-ok{color:#15803d}
.de-modal-x{position:absolute;right:12px;top:12px;z-index:4;width:34px;height:34px;border:0;border-radius:50%;background:#f1f5f9;color:#334155;font-size:22px;line-height:1;cursor:pointer}
.de-profile-card{width:min(100%,470px);border-radius:23px}
.de-profile-cover{height:105px;background:linear-gradient(120deg,#1d4ed8,#60a5fa 58%,#ff9b45)}
.de-profile-body{padding:0 22px 22px;text-align:center}
.de-profile-avatar{width:82px;height:82px;margin:-42px auto 8px;border:5px solid #fff;border-radius:50%;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#eff6ff;color:#2563eb;box-shadow:0 4px 15px #0f172a20}
.de-profile-avatar .de-user-svg{width:34px;height:34px}
.de-profile-body h2{font-size:21px;font-weight:900;margin:4px 0;color:#172033}
.de-profile-body>p{font-size:12px;color:#2563eb;font-weight:800;margin:0}
.de-profile-coins{display:inline-block;margin:11px 0;padding:7px 13px;border-radius:30px;background:#fff7e6;color:#a16207;font-size:12px;font-weight:900}
.de-profile-read,.de-profile-edit-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left}
.de-profile-read>div{min-width:0;padding:10px;border:1px solid #e8eef6;border-radius:10px;background:#f8fafc}
.de-profile-read small{display:block;color:#94a3b8;font-size:9px;font-weight:900;text-transform:uppercase;margin-bottom:4px}
.de-profile-read span{display:block;color:#1e293b;font-size:11px;font-weight:700;overflow-wrap:anywhere}
.de-profile-wide{grid-column:1/-1}
#deProfileEditForm{text-align:left;margin-top:12px}
#deProfileEditForm[hidden]{display:none!important}
.de-photo-label{display:block;font-size:11px;font-weight:800;color:#334155}
.de-photo-label input{margin-top:5px;font-size:11px}
.de-profile-edit-grid{gap:3px 9px}
.de-profile-edit-grid label{margin:7px 0 4px}
.de-profile-edit-grid input,.de-profile-edit-grid select,.de-profile-edit-grid textarea{margin-top:4px;font-size:12px}
.de-profile-buttons{display:flex;gap:8px;margin-top:13px}
.de-profile-edit-btn,.de-profile-cancel-btn{flex:1;height:40px;border:0;border-radius:10px;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:900;cursor:pointer}
.de-profile-cancel-btn{background:#f1f5f9;color:#475569}
.de-profile-buttons [hidden]{display:none!important}
.de-profile-logout{margin-top:10px;background:#fff1f2;color:#be123c}
@media(max-width:991px){.de-header-account-item{padding:8px 0}.de-header-account-btn{margin:0 auto;justify-content:center}.de-header-account-item{display:flex;justify-content:center}}
@media(max-width:440px){.de-auth-card{padding:20px 17px}.de-profile-body{padding-left:14px;padding-right:14px}.de-profile-read,.de-profile-edit-grid{grid-template-columns:1fr 1fr}}

</style>`;
  function mount(){
    if(document.getElementById('deHeaderAuthOverlay')) return;
    if(currentScript && currentScript.parentNode === document.body){
      currentScript.insertAdjacentHTML('beforebegin', markup);
    }else{
      document.body.insertAdjacentHTML('afterbegin', markup);
    }
    const currentPage = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-glass .nav-link-custom').forEach(link=>{
      if((link.getAttribute('href') || '').split('/').pop() === currentPage) link.classList.add('active');
    });
    const nav = document.querySelector('.navbar-glass');
    const updateNav = ()=>{ if(nav) nav.classList.toggle('scrolled', window.scrollY > 20); };
    window.addEventListener('scroll', updateNav, {passive:true});
    updateNav();
    (async function(){
      const { initializeApp, getApps } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
      const { getAuth, setPersistence, browserLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signOut } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
      const { getDatabase, ref, get, set, update, onValue } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");
      const { getStorage, ref: sRef, uploadBytes, getDownloadURL } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");
      
      (function(){
        const $=id=>document.getElementById(id);
        const overlay=$('deHeaderAuthOverlay'), profile=$('deHeaderProfileOverlay'), account=$('deHeaderAccountBtn');
        if(!overlay||!profile||!account||account.dataset.deReady==='1')return;
        account.dataset.deReady='1';
      
        const firebaseConfig={
          apiKey:"AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ",
          authDomain:"diploma-app-9a378.firebaseapp.com",
          databaseURL:"https://diploma-app-9a378-default-rtdb.firebaseio.com",
          projectId:"diploma-app-9a378",
          storageBucket:"diploma-app-9a378.firebasestorage.app",
          messagingSenderId:"160233059797",
          appId:"1:160233059797:web:be38130ed64f8bd0afb95c"
        };
        let app=getApps().find(a=>a.options.projectId===firebaseConfig.projectId);
        if(!app) app=initializeApp(firebaseConfig,'deSharedHeaderAuth');
        const auth=getAuth(app), db=getDatabase(app), storage=getStorage(app), google=new GoogleAuthProvider();
        google.setCustomParameters({prompt:'select_account'});
        let currentUser=null, latestProfile={};
      
        const show=el=>{el.classList.add('de-show');el.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';};
        const hide=el=>{el.classList.remove('de-show');el.setAttribute('aria-hidden','true');if(!document.querySelector('.de-header-overlay.de-show'))document.body.style.overflow='';};
        const msg=(id,t,ok=false)=>{const el=$(id);el.textContent=t||'';el.classList.toggle('de-ok',!!ok);};
        const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        const avatar=photo=>photo?`<img src="${esc(photo)}" alt="Profile photo">`:'<svg class="de-user-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c.7-4.2 3.4-6.3 8-6.3s7.3 2.1 8 6.3"></path></svg>';
        let registering=false;
      
        function authMode(reg){
          registering=!!reg;
          $('deRegisterFields').hidden=!registering;
          $('deAuthTitle').textContent=registering?'Create Your Account':'Welcome Back, Engineer!';
          $('deAuthSubtitle').textContent=registering?'Join Diploma Engineers and get started':'Login to continue to Diploma Engineers';
          $('deAuthSubmit').textContent=registering?'Create Account':'Login';
          $('deAuthSwitchText').textContent=registering?'Already have an account?':'New User?';
          $('deAuthSwitch').textContent=registering?'Login':'Create Account';
          $('deAuthPassword').autocomplete=registering?'new-password':'current-password';
          msg('deAuthMessage','');
        }
        function render(user,d={}){
          latestProfile=d;
          const name=d.name||user.displayName||'Student', photo=d.profilePic||user.photoURL||'';
          $('deHeaderAccountAvatar').innerHTML=avatar(photo);
          $('deHeaderAccountLabel').textContent=name.trim().split(/\s+/)[0]||'Profile';
          $('deProfileAvatar').innerHTML=avatar(photo);
          $('deProfileName').textContent=name;
          $('deProfileBranch').textContent=d.branch||'Diploma Member';
          $('deProfileCoins').textContent=Number(d.coins)||0;
          $('deProfileEmail').textContent=d.email||user.email||'-';
          $('deProfileMobile').textContent=d.mobile||'-';
          $('deProfileCollege').textContent=d.college||'-';
          $('deProfileEnrollment').textContent=d.enrollment||'-';
          $('deProfileSemester').textContent=d.semester||'-';
          $('deProfileAddress').textContent=d.address||'-';
          $('deEditName').value=d.name||user.displayName||'';
          $('deEditMobile').value=d.mobile||'';
          $('deEditBranch').value=d.branch||'Civil Engineering';
          $('deEditCollege').value=d.college||'';
          $('deEditEnrollment').value=d.enrollment||'';
          $('deEditSemester').value=d.semester||'';
          $('deEditAddress').value=d.address||'';
          account.hidden=false;
        }
        async function ensureUserDoc(user,initial={}){
          const r=ref(db,'users/'+user.uid),snap=await get(r);
          if(!snap.exists()){
            const data={name:initial.name||user.displayName||'Student',email:user.email||'',branch:initial.branch||'Civil Engineering',mobile:initial.mobile||'',coins:0,college:'',enrollment:'',semester:'',address:'',profilePic:user.photoURL||''};
            await set(r,data);return data;
          }
          return snap.val()||{};
        }
        function setEdit(on){
          $('deProfileRead').hidden=on;$('deProfileEditForm').hidden=!on;
          $('deProfileEdit').hidden=on;$('deProfileCancel').hidden=!on;
          msg('deProfileSaveMessage','');
        }
      
        $('deAuthSwitch').addEventListener('click',()=>authMode(!registering));
        $('deHeaderAuthForm').addEventListener('submit',async e=>{
          e.preventDefault();
          const email=$('deAuthEmail').value.trim(),password=$('deAuthPassword').value,btn=$('deAuthSubmit');
          if(!email||!password)return msg('deAuthMessage','Please enter email and password.');
          btn.disabled=true;btn.textContent=registering?'Creating account...':'Logging in...';
          try{
            if(registering){
              const name=$('deAuthName').value.trim(),mobile=$('deAuthMobile').value.trim(),branch=$('deAuthBranch').value;
              if(!name||!mobile)throw new Error('Please enter your name and mobile number.');
              if(password.length<6)throw new Error('Password must be at least 6 characters.');
              const cred=await createUserWithEmailAndPassword(auth,email,password);
              await set(ref(db,'users/'+cred.user.uid),{name,email:cred.user.email||email,mobile,branch,coins:0,college:'',enrollment:'',semester:'',address:'',profilePic:''});
            }else await signInWithEmailAndPassword(auth,email,password);
          }catch(err){
            const c=err.code||'';
            msg('deAuthMessage',c.includes('email-already-in-use')?'This email is already registered. Please login.':c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')?'Incorrect email or password.':err.message||'Authentication failed.');
          }finally{btn.disabled=false;btn.textContent=registering?'Create Account':'Login';}
        });
        $('deAuthGoogle').addEventListener('click',async()=>{
          try{await signInWithPopup(auth,google);}catch(e){msg('deAuthMessage',e.message||'Google login failed.');}
        });
        account.addEventListener('click',()=>{setEdit(false);show(profile);});
        $('deProfileClose').addEventListener('click',()=>hide(profile));
        profile.addEventListener('click',e=>{if(e.target===profile)hide(profile);});
        $('deProfileEdit').addEventListener('click',()=>setEdit(true));
        $('deProfileCancel').addEventListener('click',()=>{if(currentUser)render(currentUser,latestProfile);setEdit(false);});
        $('deProfileEditForm').addEventListener('submit',async e=>{
          e.preventDefault();if(!currentUser)return;
          const btn=$('deProfileSave');btn.disabled=true;btn.textContent='Saving...';
          try{
            const changes={name:$('deEditName').value.trim(),mobile:$('deEditMobile').value.trim(),branch:$('deEditBranch').value,college:$('deEditCollege').value.trim(),enrollment:$('deEditEnrollment').value.trim(),semester:$('deEditSemester').value.trim(),address:$('deEditAddress').value.trim(),email:currentUser.email||''};
            if(!changes.name)throw new Error('Please enter your name.');
            const file=$('deProfilePhoto').files[0];
            if(file){
              if(!file.type.startsWith('image/')||file.size>5*1024*1024)throw new Error('Select an image up to 5 MB.');
              const ext=(file.name.split('.').pop()||'jpg').replace(/[^a-z0-9]/gi,'').toLowerCase()||'jpg';
              const uploaded=await uploadBytes(sRef(storage,`users/${currentUser.uid}/profile/avatar.${ext}`),file,{contentType:file.type});
              changes.profilePic=await getDownloadURL(uploaded.ref);
            }
            await update(ref(db,'users/'+currentUser.uid),changes);
            $('deProfilePhoto').value='';msg('deProfileSaveMessage','Profile saved successfully.',true);setEdit(false);
          }catch(err){msg('deProfileSaveMessage',err.message||'Could not save profile.');}
          finally{btn.disabled=false;btn.textContent='Save Profile';}
        });
        $('deProfilePhoto').addEventListener('change',e=>{
          const f=e.target.files[0];if(!f)return;
          if(!f.type.startsWith('image/')||f.size>5*1024*1024){msg('deProfileSaveMessage','Select an image up to 5 MB.');e.target.value='';return;}
          const url=URL.createObjectURL(f);$('deProfileAvatar').innerHTML=`<img src="${url}" alt="Preview">`;$('deHeaderAccountAvatar').innerHTML=`<img src="${url}" alt="Preview">`;
        });
        $('deProfileLogout').addEventListener('click',async()=>{await signOut(auth);hide(profile);});
        document.querySelectorAll('[data-de-close-auth]').forEach(b=>b.addEventListener('click',()=>hide(overlay)));
        overlay.addEventListener('click',e=>{if(e.target===overlay)hide(overlay);});
        document.addEventListener('keydown',e=>{if(e.key==='Escape'){hide(profile);/* login is required; do not dismiss initial login */}});
      
        setPersistence(auth,browserLocalPersistence).catch(console.warn);
        onAuthStateChanged(auth,async user=>{
          currentUser=user;
          if(user){
            try{
              const initial=await ensureUserDoc(user);
              render(user,initial);
              onValue(ref(db,'users/'+user.uid),snap=>render(user,snap.val()||{}),err=>console.warn('[DE Header] Profile listener:',err));
              hide(overlay);
            }catch(err){
              console.error('[DE Header] User profile load failed:',err);
              render(user,{name:user.displayName,email:user.email});
              hide(overlay);
            }
          }else{
            account.hidden=true;
            hide(profile);
            authMode(false);
            show(overlay);
          }
        });
        authMode(false);
      })();
    })().catch(err=>console.error('[Diploma Engineers Header] Initialization failed:',err));
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
