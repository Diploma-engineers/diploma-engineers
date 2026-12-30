/* Embedded: js/app/app-script-030.js */
(function(){
  // Route the app's one shared back arrow into Course Content's own back stack.
  document.addEventListener('click',function(e){
    var b=e.target.closest('#headerBackBtn');
    var shell=document.getElementById('deCourseShell');
    if(!b||!shell||!shell.classList.contains('de-open'))return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    if(typeof window.deCRGoBack==='function')window.deCRGoBack();
    else {var readerBack=document.getElementById('deCRBack');if(readerBack)readerBack.click();}
  },true);
})();
