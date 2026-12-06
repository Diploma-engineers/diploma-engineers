
(function(){
  function syncEarningMode(){
    var earning=!!document.querySelector('#earningPage.active-page');
    var nav=document.querySelector('#app > .navbar');
    var app=document.getElementById('app');
    if(nav)nav.classList.toggle('earning-mode',earning);
    if(app)app.classList.toggle('earning-active',earning);
  }
  var app=document.getElementById('app');
  if(app){
    new MutationObserver(syncEarningMode).observe(app,{subtree:true,attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('DOMContentLoaded',syncEarningMode);
  syncEarningMode();
})();
