

/* Embedded from js/admin-script-044.js */

(function(){
 const links=[
  {key:'help',label:'Help',href:'help-campus-admin.html',icon:'fa-circle-question'},
  {key:'how-to-use',label:'How to Use',href:'how-to-use.html',icon:'fa-book-open'},
  {key:'policy',label:'Policy',href:'policy-campus-admin.html',icon:'fa-shield-halved'}
 ];
 function addLinks(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu)return;
  const profile=menu.querySelector('button[data-de-menu-mode="profile"]');
  if(!profile)return;
  let group=menu.querySelector('#deAdminHelpPolicyLinks');
  if(!group){group=document.createElement('div');group.id='deAdminHelpPolicyLinks';group.style.cssText='display:flex;flex-direction:column;align-items:stretch;width:100%;min-width:0;flex:0 0 auto;';profile.insertAdjacentElement('afterend',group);}
  links.forEach(item=>{
   let a=group.querySelector('[data-de-extra-link="'+item.key+'"]');
   if(!a){a=document.createElement('a');a.className='de-drawer-extra-link';a.setAttribute('data-de-extra-link',item.key);a.href=item.href;a.innerHTML='<i class="fa-solid '+item.icon+'" aria-hidden="true"></i><span>'+item.label+'</span>';group.appendChild(a);}
  });
  // Keep links immediately below My Profile and above Logout, even if the drawer is rebuilt.
  if(group.previousElementSibling!==profile)profile.insertAdjacentElement('afterend',group);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLinks);else addLinks();
 [200,600,1200,2200].forEach(t=>setTimeout(addLinks,t));
 const observer=new MutationObserver(()=>addLinks());
 function watch(){const menu=document.getElementById('deHomeHamburgerMenu');if(menu)observer.observe(menu,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();


