 
 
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
 const el=id=>document.getElementById(id);
 const button=el('deWebProfile'), dialog=el('deWebAccount'), frame=el('deWebAuthFrame');
 if(!button||!dialog||!frame)return;
 let user=null, profile={}, ready=false, unsubscribe=null;
 function render(){
  el('deWebGuest').hidden=!!user;
  el('deWebMember').hidden=!user;
  if(user){
   el('deWebTitle').textContent=profile.name||user.displayName||'Student';
   el('deWebInfo').textContent=[profile.branch,profile.college,user.email].filter(Boolean).join(' • ');
   if(frame.hasAttribute('src'))frame.removeAttribute('src');
   const avatar=el('deWebAvatar');avatar.textContent='👤';
   const url=profile.profilePic||user.photoURL;
   if(url && /^https:\/\//i.test(url)){const img=document.createElement('img');img.src=url;img.alt='';avatar.replaceChildren(img);}
  }else el('deWebAvatar').textContent='👤';
 }
 function open(){
  if(!ready)return;
  render();
  if(!user&&!frame.hasAttribute('src'))frame.src='app.html?account=login';
  if(!dialog.open)dialog.showModal();
 }
 button.addEventListener('click',open);
 el('deWebClose').addEventListener('click',()=>dialog.close());
 (async()=>{
  try{
   const [{initializeApp,getApps},{getAuth,onAuthStateChanged},{getDatabase,ref,onValue}]=await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js')]);
   const app=getApps().find(a=>a.name==='[DEFAULT]')||initializeApp({apiKey:'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ',authDomain:'diploma-app-9a378.firebaseapp.com',databaseURL:'https://diploma-app-9a378-default-rtdb.firebaseio.com',projectId:'diploma-app-9a378',storageBucket:'diploma-app-9a378.firebasestorage.app',messagingSenderId:'160233059797',appId:'1:160233059797:web:be38130ed64f8bd0afb95c'});
   onAuthStateChanged(getAuth(app),u=>{
    if(unsubscribe){unsubscribe();unsubscribe=null;}
    user=u;profile={};ready=true;render();
    if(u){
     if(dialog.open)dialog.close();
     unsubscribe=onValue(ref(getDatabase(app),'users/'+u.uid),s=>{profile=s.val()||{};render();},()=>{});
    }else open();
   });
  }catch(e){console.error('Account status unavailable',e);}
 })();
})();
