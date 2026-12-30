/* Embedded: js/app/app-script-029.js */
(function(){
  function bind(){
    var sharedBack=document.getElementById('headerBackBtn');
    if(!sharedBack || sharedBack.dataset.deExploreSharedBack==='1') return;
    sharedBack.dataset.deExploreSharedBack='1';
    sharedBack.addEventListener('click',function(e){
      var detail=document.getElementById('deFirebaseCourseDetail');
      if(detail && detail.classList.contains('show')){
        e.preventDefault();e.stopImmediatePropagation();
        var detailBack=document.getElementById('deFcdBack');
        if(detailBack) detailBack.click(); else detail.classList.remove('show');
      }
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();
