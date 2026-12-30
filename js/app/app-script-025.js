/* Embedded: js/app/app-script-025.js */
(function(){
 const sync=()=>{
  const coins=document.getElementById('navCoinCount')?.textContent?.trim();
  const streak=document.getElementById('navStreakCount')?.textContent?.trim();
  [['deFcdHeaderCoins',coins],['deCRHeaderCoins',coins],['deFcdHeaderStreak',streak],['deCRHeaderStreak',streak]].forEach(([id,value])=>{
   const el=document.getElementById(id);if(el&&value)el.textContent=value;
  });
 };
 sync();setInterval(sync,1000);
})();
