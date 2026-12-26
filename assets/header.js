 
 
/* ========================================================= 
   AUTO ACTIVE LINK + SCROLL EFFECT 
========================================================= */ 
 
(function(){ 
 
  const currentPage = 
    location.pathname.split('/').pop() || 'index.html'; 
 
 
  /* ACTIVE NAVIGATION */ 
 
  document 
    .querySelectorAll('.nav-link-custom') 
    .forEach(function(link){ 
 
      const href = 
        link.getAttribute('href'); 
 
      if(href === currentPage){ 
 
        link.classList.add('active'); 
 
      } 
 
    }); 
 
 
  /* SCROLL EFFECT */ 
 
  function updateNavbar(){ 
 
    const navbar = 
      document.querySelector('.navbar-glass'); 
 
    if(!navbar) return; 
 
    if(window.scrollY > 20){ 
 
      navbar.classList.add('scrolled'); 
 
    }else{ 
 
      navbar.classList.remove('scrolled'); 
 
    } 
 
  } 
 
 
  window.addEventListener( 
    'scroll', 
    updateNavbar, 
    {passive:true} 
  ); 
 
 
  updateNavbar(); 
 
 
})(); 
 

(function(){
 const button=document.getElementById('deWebProfile'), dialog=document.getElementById('deWebAccount');
 if(!button||!dialog)return;
 let user=null, profile={};
 const el=id=>document.getElementById(id);
 function render(){
  el('deWebGuest').hidden=!!user;el('deWebMember').hidden=!user;
  el('deWebTitle').textContent=user?(profile.name||user.displayName||'Student'):'Your account';
  el('deWebInfo').textContent=user?[profile.branch,profile.college,user.email].filter(Boolean).join(' • '):'Login or create an account to continue.';
  const avatar=el('deWebAvatar');avatar.textContent='👤';
  const url=profile.profilePic||user?.photoURL;
  if(url && /^https:\/\//i.test(url)){const img=document.createElement('img');img.src=url;img.alt='';avatar.replaceChildren(img);}
 }
 button.addEventListener('click',()=>{render();dialog.showModal();});
 el('deWebClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 render();
 (async()=>{
  try{
   const [{initializeApp,getApps},{getAuth,onAuthStateChanged},{getDatabase,ref,onValue}]=await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js')]);
   const app=getApps().find(a=>a.name==='[DEFAULT]')||initializeApp({apiKey:'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ',authDomain:'diploma-app-9a378.firebaseapp.com',databaseURL:'https://diploma-app-9a378-default-rtdb.firebaseio.com',projectId:'diploma-app-9a378',storageBucket:'diploma-app-9a378.firebasestorage.app',messagingSenderId:'160233059797',appId:'1:160233059797:web:be38130ed64f8bd0afb95c'});
   let unsubscribe=null;
   onAuthStateChanged(getAuth(app),u=>{if(unsubscribe)unsubscribe();user=u;profile={};render();if(u)unsubscribe=onValue(ref(getDatabase(app),'users/'+u.uid),s=>{profile=s.val()||{};render();},()=>{});});
  }catch(e){console.warn('Account status unavailable',e);}
 })();
})();
