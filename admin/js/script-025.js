

/* Embedded from js/admin-script-025.js */

(function(){
 const panel=document.getElementById('adminPanel');
 const topbar=document.getElementById('adminTopBar');
 const right=topbar?.querySelector('.admin-top-right');
 if(!panel||!topbar||!right||document.getElementById('deHomeHamburgerBtn'))return;
 const btn=document.createElement('button');
 btn.type='button';btn.id='deHomeHamburgerBtn';btn.setAttribute('aria-label','Open menu');btn.setAttribute('aria-expanded','false');btn.title='Menu';
 btn.innerHTML='<span></span><span></span><span></span>';
 const brand=topbar.querySelector('.admin-brand-top');
 if(brand)brand.insertBefore(btn,brand.firstChild);else right.insertBefore(btn,right.firstChild);
 const menu=document.createElement('div');menu.id='deHomeHamburgerMenu';menu.setAttribute('aria-label','Admin navigation menu');
 const items=[['home','Home','fa-house'],['news','News','fa-newspaper'],['blog','Blog','fa-pen-to-square'],['books','Books','fa-book'],['course','Courses','fa-graduation-cap'],['profile','Profile','fa-user']];
 menu.innerHTML=items.map(([mode,label,icon])=>'<button type="button" data-de-menu-mode="'+mode+'"><i class="fa-solid '+icon+'"></i><span>'+label+'</span></button>').join('');
 document.body.appendChild(menu);
 function sync(){const home=panel.classList.contains('de-home-page')||document.getElementById('homeAdminSection')?.classList.contains('active');const wantedDisplay=home?'flex':'none';if(btn.style.display!==wantedDisplay)btn.style.display=wantedDisplay;if(!home){if(menu.classList.contains('open'))menu.classList.remove('open');if(btn.getAttribute('aria-expanded')!=='false')btn.setAttribute('aria-expanded','false')}}
 btn.addEventListener('click',function(e){e.stopPropagation();if(!panel.classList.contains('de-home-page'))return;menu.classList.toggle('open');btn.setAttribute('aria-expanded',menu.classList.contains('open')?'true':'false')});
 menu.addEventListener('click',function(e){const item=e.target.closest('[data-de-menu-mode]');if(!item)return;const mode=item.dataset.deMenuMode;menu.classList.remove('open');btn.setAttribute('aria-expanded','false');if(typeof window.appGo==='function')window.appGo(mode);else if(typeof window.showAdminMode==='function')window.showAdminMode(mode);setTimeout(sync,80)});
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!btn.contains(e.target)){menu.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
 const observer=new MutationObserver(sync);observer.observe(panel,{subtree:true,attributes:true,attributeFilter:['class','hidden']});
 window.addEventListener('load',sync);sync();
})();


