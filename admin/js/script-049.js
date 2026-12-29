

/* Embedded from js/admin-script-046.js */

(function(){
 const rows={home:['Home','fa-house'],news:['News','fa-newspaper'],blog:['Blog','fa-pen-to-square'],books:['Books','fa-book'],course:['Courses','fa-graduation-cap'],profile:['My Profile','fa-user']};
 const extras={'help':['Help','fa-circle-question'],'how-to-use':['How to Use','fa-book-open'],'policy':['Policy','fa-shield-halved']};
 function fix(){
   const menu=document.getElementById('deHomeHamburgerMenu');
   if(menu){
     Object.entries(rows).forEach(([mode,v])=>{
       const b=menu.querySelector('button[data-de-menu-mode="'+mode+'"]');if(!b)return;
       const [label,icon]=v;
       let i=b.querySelector(':scope > i'),sp=b.querySelector(':scope > span');
       if(!i||!sp||b.children.length!==2){b.innerHTML='<i class="fa-solid '+icon+'" aria-hidden="true"></i><span>'+label+'</span>';}
       else{i.className='fa-solid '+icon;i.setAttribute('aria-hidden','true');sp.textContent=label;}
     });
     Object.entries(extras).forEach(([key,v])=>{
       const a=menu.querySelector('a[data-de-extra-link="'+key+'"]');if(!a)return;
       const [label,icon]=v;let i=a.querySelector(':scope > i'),sp=a.querySelector(':scope > span');
       if(!i||!sp){a.innerHTML='<i class="fa-solid '+icon+'" aria-hidden="true"></i><span>'+label+'</span>';}
       else{i.className='fa-solid '+icon;i.setAttribute('aria-hidden','true');sp.textContent=label;}
     });
     const logout=menu.querySelector('button.de-drawer-logout');
     if(logout){let i=logout.querySelector(':scope > i'),sp=logout.querySelector(':scope > span');if(!i||!sp)logout.innerHTML='<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i><span>Logout</span>';else{i.className='fa-solid fa-right-from-bracket';sp.textContent='Logout';}}
   }
   document.getElementById('profileDisplayLogout')?.remove();
   document.getElementById('profileDisplayClose')?.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
 [250,700,1400].forEach(t=>setTimeout(fix,t));
})();


