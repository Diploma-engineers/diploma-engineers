

/* Embedded from js/admin-script-043.js */

(function(){
 function fix(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu)return;
  const items={home:['Home','fa-house'],news:['News','fa-newspaper'],blog:['Blog','fa-pen-to-square'],books:['Books','fa-book'],course:['Courses','fa-graduation-cap'],profile:['My Profile','fa-user']};
  menu.querySelectorAll('button[data-de-menu-mode]').forEach(btn=>{
   const mode=btn.getAttribute('data-de-menu-mode');const item=items[mode];if(!item)return;
   // Rebuild each label to remove any stray/duplicate text while preserving delegated navigation.
   btn.innerHTML='<i class="fa-solid '+item[1]+'" aria-hidden="true"></i><span>'+item[0]+'</span>';
   btn.style.setProperty('display','flex','important');
   btn.style.setProperty('flex-direction','row','important');
   btn.style.setProperty('align-items','center','important');
   btn.style.setProperty('justify-content','flex-start','important');
   btn.style.setProperty('text-align','left','important');
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
 setTimeout(fix,250);setTimeout(fix,900);setTimeout(fix,1800);
})();


