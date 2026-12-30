/* Embedded: js/app/app-script-046.js */
(function(){
  const root=document.getElementById('deOnboarding');
  if(!root)return;
  const slides=[...root.querySelectorAll('.de-slide')];
  const dots=[...root.querySelectorAll('.de-dots button')];
  const next=document.getElementById('deNext');
  const count=document.getElementById('deSlideCount');
  const student=document.getElementById('deStudentCount');
  const skip=document.getElementById('deSkip');
  let current=0,startX=0,startY=0,dragging=false;
  const storageKey='de_promotional_onboarding_skipped_session_v2';
  // Onboarding is controlled by the Firebase auth observer below: signed-in users
  // never see it; signed-out users see it only after the startup loader finishes.
  try{sessionStorage.removeItem(storageKey)}catch(e){}
  try{localStorage.removeItem('de_promotional_onboarding_seen_v1')}catch(e){}
  // Read the inviter UID from the existing app referral URL: ?ref=FIREBASE_UID.
  const referralUid = new URLSearchParams(window.location.search).get('ref') || (()=>{try{return sessionStorage.getItem('de_pending_referral_uid')||localStorage.getItem('de_pending_referral_uid')}catch(e){return ''}})();
  if(referralUid && /^[A-Za-z0-9_-]{10,128}$/.test(referralUid)){try{sessionStorage.setItem('de_pending_referral_uid',referralUid);localStorage.setItem('de_pending_referral_uid',referralUid)}catch(e){}}
  const referralNameEl = document.getElementById('deReferralProfile');
  if(referralUid && /^[A-Za-z0-9_-]{10,128}$/.test(referralUid) && referralNameEl){
    referralNameEl.hidden = false;
    referralNameEl.className = 'de-referral-name';
    referralNameEl.innerHTML = '<i class="fas fa-user-check" aria-hidden="true"></i><span>Invited by <b>Loading profile…</b></span>';
    const loadInviter = async function(){
      // Firebase module may still be initializing; retry briefly without blocking the slider.
      for(let attempt=0;attempt<12;attempt++){
        if(typeof window.__deGetReferralProfileName === 'function'){
          const name = await window.__deGetReferralProfileName(referralUid);
          if(name){referralNameEl.innerHTML='<i class="fas fa-user-check" aria-hidden="true"></i><span>Invited by <b></b></span>';referralNameEl.querySelector('b').textContent=name;return;}
          break;
        }
        await new Promise(resolve=>setTimeout(resolve,250));
      }
      referralNameEl.innerHTML = '<i class="fas fa-user-check" aria-hidden="true"></i><span>Invited via a student referral</span>';
    };
    loadInviter();
  }
  function openLogin(){
    const auth=document.getElementById('authPage');
    // Hide the onboarding with both the hidden attribute and an important
    // inline display rule so later responsive CSS cannot keep it over auth.
    root.hidden=true;
    root.setAttribute('aria-hidden','true');
    root.style.setProperty('display','none','important');
    if(auth && !document.body.classList.contains('de-authenticated')){
      auth.hidden=false;
      auth.style.setProperty('display','flex','important');
      auth.style.setProperty('visibility','visible','important');
      auth.style.setProperty('opacity','1','important');
      auth.setAttribute('aria-hidden','false');
      // Make sure the login form is brought into view on mobile and desktop.
      try{auth.scrollIntoView({block:'start',behavior:'instant'})}catch(e){}
    }
  }
  function show(index,direction){
    const old=current;
    current=Math.max(0,Math.min(2,index));
    slides.forEach((slide,i)=>{
      slide.classList.remove('is-active','is-left');
      slide.setAttribute('aria-hidden',i===current?'false':'true');
      if(i===current){slide.classList.add('is-active');if(direction<0)slide.classList.add('is-left')}
    });
    dots.forEach((dot,i)=>dot.classList.toggle('active',i===current));
    root.dataset.current=String(current);
    count.textContent=(current+1)+' / 3';
    next.innerHTML=current===2?'Login Karein <span>→</span>':'Next <span>→</span>';
    student.hidden=current!==2;
    skip.textContent=current===2?'Skip':'Skip';
    if(old!==current){root.style.background=['#eaf2ff','#e9fbf0','#fff3e6'][current]}
  }
  function advance(){if(current<2)show(current+1,1);else openLogin()}
  // Bind in capture phase as a safety net for mobile taps and later DOM/CSS overlays.
  window.__deAdvanceOnboarding = advance;
  document.addEventListener('click',function(e){
    const btn=e.target && e.target.closest ? e.target.closest('#deNext') : null;
    if(!btn)return;
    e.preventDefault();e.stopPropagation();
    if(window.__deOnboardingTapLock)return;
    window.__deOnboardingTapLock=true;advance();setTimeout(()=>window.__deOnboardingTapLock=false,420);
  },true);
  skip.addEventListener('click',openLogin);
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i,i<current?-1:1)));
  root.addEventListener('touchstart',e=>{if(!e.touches||!e.touches[0])return;startX=e.touches[0].clientX;startY=e.touches[0].clientY;dragging=true},{passive:true});
  root.addEventListener('touchend',e=>{
    if(!dragging||!e.changedTouches||!e.changedTouches[0])return;dragging=false;
    const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.15){if(dx<0&&current<2)show(current+1,1);else if(dx>0&&current>0)show(current-1,-1)}
  },{passive:true});
  root.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&current<2)show(current+1,1);if(e.key==='ArrowLeft'&&current>0)show(current-1,-1)});
  // Always show the slides before login for a fresh browser session. Skip/Login
  // only hides them for the current tab; the next fresh visit sees onboarding again.
  // Wait for Firebase's first onAuthStateChanged result. The startup loader
  // remains above this layer during that check, preventing a logged-in user from
  // seeing even a flash of onboarding cards.
  root.hidden=true;
  root.setAttribute('aria-hidden','true');
  root.style.setProperty('display','none','important');
  const auth=document.getElementById('authPage');
  if(auth){auth.hidden=true;auth.setAttribute('aria-hidden','true');auth.style.setProperty('display','none','important');}
  const observer=new MutationObserver(()=>{
    if(document.body.classList.contains('de-authenticated')){
      root.style.display='none';
      root.setAttribute('aria-hidden','true');
    }
  });
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  show(0,1);
  window.__deResetOnboarding = function(){ current=0; show(0,1); };
})();
