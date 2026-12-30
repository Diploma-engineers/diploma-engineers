/* Embedded: js/app/app-script-019.js */
(function(){
  function hideLoader(){
    var loader=document.getElementById('page-loader');
    if(loader){loader.classList.add('hide');loader.style.pointerEvents='none';}
    document.body.style.overflow='';
  }
  window.addEventListener('load',function(){setTimeout(hideLoader,900);},{once:true});
  setTimeout(hideLoader,4500);
  document.addEventListener('DOMContentLoaded',function(){
    setTimeout(function(){
      var loader=document.getElementById('page-loader');
      if(loader && loader.classList.contains('hide'))return;
      var app=document.getElementById('app'), auth=document.getElementById('authPage');
      if((app && getComputedStyle(app).display!=='none') || (auth && getComputedStyle(auth).display!=='none')) hideLoader();
    },1800);
  });
})();
