 
 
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
 
