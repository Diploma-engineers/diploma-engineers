

/* Embedded from js/admin-script-003.js */

/* =========================================================
   APP UI / PROFILE AUTO-FILL / BLOG WRITER
========================================================= */
(function(){
  const MASTER_UID = "KirLkZUGXoZf0cXHkuCZ4Mfnxam2";
  function qs(x){return document.querySelector(x)}
  function syncWriter(){
    const ed=qs('#newsEditor'), hidden=qs('#newsText'), count=qs('#writerCount');
    if(!ed||!hidden)return;
    hidden.value=ed.innerText.trim();
    if(count){const words=(ed.innerText.trim().match(/\S+/g)||[]).length;count.textContent=words+' word'+(words===1?'':'s')}
  }
  function initWriter(){
    const ed=qs('#newsEditor'); if(!ed||ed.dataset.ready)return; ed.dataset.ready='1';
    document.querySelectorAll('.writer-toolbar [data-cmd]').forEach(btn=>btn.addEventListener('click',()=>{ed.focus();document.execCommand(btn.dataset.cmd,false,null);syncWriter()}));
    document.querySelectorAll('.writer-toolbar [data-block]').forEach(btn=>btn.addEventListener('click',()=>{ed.focus();document.execCommand('formatBlock',false,btn.dataset.block);syncWriter()}));
    qs('#writerLink')?.addEventListener('click',()=>{ed.focus();const url=prompt('Enter link URL');if(url)document.execCommand('createLink',false,url);syncWriter()});
    qs('#writerClear')?.addEventListener('click',()=>{ed.focus();document.execCommand('removeFormat',false,null);syncWriter()});
    ed.addEventListener('input',syncWriter);
  }
  function autoProfile(){
    const user=window.auth?.currentUser;
    if(!user)return;
    const isMaster=user.uid===MASTER_UID;
    const fallbackName=isMaster?'Anubhav Gangwar':'Admin';
    const fallbackRole=isMaster?'FOUNDER':'CONTENT ADMIN';
    const name=document.getElementById('profileName');
    const des=document.getElementById('profileDesignation');
    if(name && !name.value.trim()) name.value=fallbackName;
    if(des){des.value=isMaster?'FOUNDER':'ADMIN';des.readOnly=true;des.style.background='#f8fafc';des.title='Auto filled based on admin UID';}
    const dw=document.getElementById('dashboardWelcome'),dn=document.getElementById('dashboardProfileName'),dr=document.getElementById('dashboardProfileRole'),du=document.getElementById('dashboardProfileUid');
    const photo=document.getElementById('dashboardProfilePhoto');
    if(dw)dw.textContent='Welcome '+(name?.value.trim()||fallbackName);
    if(dn)dn.textContent=name?.value.trim()||fallbackName;
    if(dr)dr.textContent=des?.value.trim()||fallbackRole;
    const blogRole=document.getElementById('blogAuthorRole'); if(blogRole)blogRole.textContent=isMaster?'FOUNDER':'ADMIN';
    const blogDes=document.getElementById('blogDesignation'); if(blogDes)blogDes.value=isMaster?'FOUNDER':'ADMIN';
    if(du)du.textContent='UID: '+user.uid;
    if(photo && window.adminProfile?.photo)photo.src=window.adminProfile.photo;
  }
  function initReveal(){
    document.querySelectorAll('.reveal').forEach(el=>{if(el.dataset.reveal)return;el.dataset.reveal='1';});
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.08});
    document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
  }
  function initBottom(){
    document.querySelectorAll('#mobileBottomNav [data-target]').forEach(btn=>btn.addEventListener('click',()=>{
      const target=qs('#'+btn.dataset.target); if(target)target.click();
      document.querySelectorAll('#mobileBottomNav button').forEach(b=>b.classList.remove('active'));btn.classList.add('active');
      window.scrollTo({top:0,behavior:'smooth'});
    }));
    qs('#mobileProfile')?.addEventListener('click',()=>appGo('profile'));
  }
  const oldFill=window.fillProfile;
  if(typeof oldFill==='function'){
    window.fillProfile=function(data){oldFill(data);setTimeout(autoProfile,0);};
  }
  document.addEventListener('DOMContentLoaded',()=>{initWriter();initBlogWriter();initReveal();initBottom();setTimeout(autoProfile,700);});
  setInterval(()=>{initWriter();autoProfile();},1500);
})();


