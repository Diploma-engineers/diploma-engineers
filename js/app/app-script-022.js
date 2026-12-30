/* Embedded: js/app/app-script-022.js */
import {getApps, initializeApp} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import {getAuth, onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import {getDatabase, ref, get, push, set} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';
(()=>{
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
