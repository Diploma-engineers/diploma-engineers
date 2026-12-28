import { studentAuth } from '../../assets/js/firebase-client.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';

export function initHeader() {
  const toggle=document.getElementById('deHeaderProfileToggle');
  const menu=document.getElementById('deHeaderProfileMenu');
  const name=document.getElementById('deHeaderStudentName');
  const email=document.getElementById('deHeaderStudentEmail');
  const logout=document.getElementById('deHeaderLogout');
  const navToggle=document.querySelector('#mainNav')?.previousElementSibling;
  if(toggle&&menu){
    toggle.addEventListener('click',()=>{
      const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    });
    document.addEventListener('click',event=>{
      if(!event.target.closest('.de-header-profile-item')){menu.hidden=true;toggle.setAttribute('aria-expanded','false');}
    });
  }
  if(navToggle?.classList.contains('navbar-toggler')){
    navToggle.addEventListener('click',()=>{
      const target=document.getElementById('mainNav');if(!target)return;
      const open=target.classList.toggle('show');navToggle.setAttribute('aria-expanded',String(open));
    });
  }
  logout?.addEventListener('click',async()=>{
    logout.disabled=true;logout.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Signing out…';
    try{await signOut(studentAuth);location.replace('index.html');}
    catch(error){console.error('[DE header logout]',error);logout.disabled=false;logout.innerHTML='<i class="fa-solid fa-right-from-bracket"></i> Logout';}
  });
  onAuthStateChanged(studentAuth,user=>{
    if(name)name.textContent=user?.displayName||'Student';
    if(email)email.textContent=user?.email||'';
    if(toggle){toggle.title=user?.email||'Student profile';toggle.setAttribute('aria-label',user?.email?'Student profile: '+user.email:'Student profile');}
  });
  const current=location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.nav-link-custom').forEach(link=>{
    if((link.getAttribute('href')||'').split('/').pop()===current)link.classList.add('active');
  });
  const nav=document.querySelector('.navbar-glass');
  const update=()=>nav?.classList.toggle('scrolled',window.scrollY>20);
  window.addEventListener('scroll',update,{passive:true});update();
}
