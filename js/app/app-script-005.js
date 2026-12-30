/* Embedded: js/app/app-script-005.js */
window.playPaymentSuccessSound=function(){const a=document.getElementById('paymentSuccessSound');if(!a)return;try{a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}};
