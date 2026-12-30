/* Embedded: js/app/app-script-020.js */
(function(){
 setInterval(function(){
   var b=document.getElementById('deCRValidityBanner');if(!b||!b.isConnected)return;
   var state=b.querySelector('.decr-validity-state');if(!state)return;
   var match=(state.textContent||'').match(/^(\d+) day(s)? remaining$/);
   if(match&&window.__deCourseValidityExpiry){var left=Math.max(0,Math.ceil((window.__deCourseValidityExpiry-Date.now())/86400000));state.textContent=left?left+' day'+(left===1?'':'s')+' remaining':'EXPIRED';b.classList.toggle('expired',left===0);}
 },60000);
})();
