/* Embedded: js/app/app-script-011.js */
import { getApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

(function(){
  let currentTestId="";
  let test=null, questions=[], currentIndex=0, answers={}, secondsLeft=0, timerInterval=null, submitted=false, runnerReady=false;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");

  function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function formatTime(sec){sec=Math.max(0,Number(sec)||0);return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0")}
  function showError(msg){clearInterval(timerInterval);if($('deTrLoading'))$('deTrLoading').style.display='none';if($('deTrApp'))$('deTrApp').style.display='none';const e=$('deTrError');if(e){e.textContent=msg;e.style.display='block'}}
  function resetRunnerUI(){
    clearInterval(timerInterval); timerInterval=null; test=null; questions=[]; currentIndex=0; answers={}; secondsLeft=0; submitted=false; window.__deLastResultPNG=null;
    $('deTrLoading').style.display='block'; $('deTrError').style.display='none'; $('deTrApp').style.display='none';
    $('deTrGate').style.display='block'; $('deTrContent').style.display='none'; $('deTrAgree').checked=false; $('deTrStartBtn').disabled=true;
    $('deTrQuestionCard').innerHTML=''; $('deTrResultCard').innerHTML=''; $('deTrResultCard').style.display='none'; $('deTrSubmitCard').style.display='block';
  }
  function bilingual(obj,enNames,hiNames,fallback=""){
    let en="",hi=""; for(const k of enNames)if(obj&&obj[k]!=null&&String(obj[k]).trim()){en=String(obj[k]);break} for(const k of hiNames)if(obj&&obj[k]!=null&&String(obj[k]).trim()){hi=String(obj[k]);break} if(!en&&!hi)en=fallback; return {en,hi};
  }
  function displayText(pair){if(pair.en&&pair.hi&&pair.en!==pair.hi)return `<span class="de-tr-bilingual-line">${esc(pair.en)}</span><span class="de-tr-bilingual-line de-tr-hindi">${esc(pair.hi)}</span>`;return esc(pair.en||pair.hi||"")}
  function questionPair(q){return bilingual(q,["questionEnglish","questionEn","englishQuestion"],["questionHindi","questionHi","hindiQuestion"],q.question||"")}
  function optionPair(q,index){
    const enKeys=[`option${index+1}English`,`option${index+1}En`],hiKeys=[`option${index+1}Hindi`,`option${index+1}Hi`];
    const p=bilingual(q,enKeys,hiKeys,""); if(p.en||p.hi)return p;
    const op=(q.options||[])[index]||""; if(typeof op==='object')return bilingual(op,["english","en"],["hindi","hi"],""); return {en:String(op),hi:""};
  }
  function instructionText(){
    const supplied=test?.instructionsEnglish||test?.instructionEnglish||test?.instructionsEn||"";
    if(String(supplied).trim()) return String(supplied);
    const mins=Number(test?.durationMinutes)||30, marks=Number(test?.marksPerQuestion)||1, neg=Number(test?.negativeMark)||0;
    return `1. Read each question carefully before selecting an answer.\n2. Total Questions: ${questions.length}.\n3. Test Duration: ${mins} minutes.\n4. Each correct answer carries ${marks} mark(s).\n5. Negative marking: ${neg} mark(s) for each wrong answer.\n6. You can use Previous and Next to review questions.\n7. You may review your answers before submitting the test.\n8. Click Submit Test after completing the test.\n9. The test will be submitted automatically when the timer reaches zero.`;
  }
  function renderGate(){
    $('deTrGateTitle').textContent=test?.title||'Test Instructions';
    $('deTrGateInstructions').textContent=instructionText();
    $('deTrAgree').checked=false; $('deTrStartBtn').disabled=true;
  }
  function renderMeta(){
    const total=questions.length, marks=(Number(test.marksPerQuestion)||1)*total;
    $('deTrMeta').innerHTML=`<span><i class="fa-solid fa-code-branch"></i> ${esc(test.branch||"")}</span><span><i class="fa-solid fa-layer-group"></i> ${esc(test.semester||"")}</span><span><i class="fa-solid fa-book"></i> ${esc(test.subject||"")}</span><span><i class="fa-solid fa-list-check"></i> ${total} Questions</span><span><i class="fa-regular fa-clock"></i> ${Number(test.durationMinutes)||0} min</span><span><i class="fa-solid fa-star"></i> ${marks} Marks</span><span><i class="fa-solid fa-minus"></i> ${Number(test.negativeMark)||0} Negative</span>`;
  }
  function updateProgress(){const answered=Object.keys(answers).length;$('deTrProgressText').textContent=`Question ${currentIndex+1} of ${questions.length}`;$('deTrAnsweredText').textContent=`${answered} Answered`;$('deTrProgressBar').style.width=(questions.length?((answered/questions.length)*100):0)+"%"}
  function renderQuestion(){
    if(submitted)return; const q=questions[currentIndex], letters=["A","B","C","D"], selected=answers[q.id]||"", qp=questionPair(q);
    $('deTrQuestionCard').innerHTML=`<div class="de-tr-qnumber">Question ${currentIndex+1} of ${questions.length}</div><div class="de-tr-question">${displayText(qp)}</div><div>${[0,1,2,3].map(i=>{const p=optionPair(q,i);return `<label class="de-tr-option ${selected===letters[i]?"selected":""}"><input type="radio" name="deTrAnswer" value="${letters[i]}" ${selected===letters[i]?"checked":""}><span class="de-tr-letter">${letters[i]})</span><span class="de-tr-option-text">${displayText(p)}</span></label>`}).join("")}</div><div class="de-tr-nav-actions"><button id="deTrPrev" type="button" class="de-tr-btn de-tr-light" ${currentIndex===0?"disabled":""}><i class="fa-solid fa-arrow-left"></i> Previous</button><button id="deTrNext" type="button" class="de-tr-btn de-tr-blue" ${currentIndex===questions.length-1?"disabled":""}>Next <i class="fa-solid fa-arrow-right"></i></button></div>`;
    document.querySelectorAll('input[name="deTrAnswer"]').forEach(input=>input.addEventListener("change",()=>{answers[q.id]=input.value;renderQuestion();updateProgress()}));
    $('deTrPrev').addEventListener('click',()=>{if(currentIndex>0){currentIndex--;renderQuestion();updateProgress();window.scrollTo({top:0,behavior:'smooth'})}});
    $('deTrNext').addEventListener('click',()=>{if(currentIndex<questions.length-1){currentIndex++;renderQuestion();updateProgress();window.scrollTo({top:0,behavior:'smooth'})}});
    updateProgress();
  }
  function startTimer(){
    secondsLeft=(Number(test.durationMinutes)||30)*60; const timer=document.getElementById('deTrTimer');
    if(timer){timer.innerHTML='<i class="fa-regular fa-clock"></i> <span>'+formatTime(secondsLeft)+'</span>';timer.classList.remove('de-tr-hidden')}
    clearInterval(timerInterval);timerInterval=setInterval(()=>{secondsLeft--;if(timer)timer.innerHTML='<i class="fa-regular fa-clock"></i> <span>'+formatTime(secondsLeft)+'</span>';if(timer&&secondsLeft<=60)timer.classList.add('warning');if(secondsLeft<=0){clearInterval(timerInterval);submitTest(true)}},1000);
  }
  function calculateResult(){let correct=0,wrong=0,unanswered=0;const marks=Number(test.marksPerQuestion)||1,negative=Number(test.negativeMark)||0;questions.forEach(q=>{const selected=answers[q.id];if(!selected)unanswered++;else if(selected===String(q.answer||"").toUpperCase())correct++;else wrong++});const score=(correct*marks)-(wrong*negative),maxMarks=questions.length*marks,percentage=maxMarks>0?(score/maxMarks)*100:0,pass=percentage>=(Number(test.passPercentage)||0);return{correct,wrong,unanswered,score,maxMarks,percentage,pass}}
  function renderReview(){
    const letters=["A","B","C","D"]; $('deTrReview').innerHTML=questions.map((q,i)=>{const selected=answers[q.id]||"Not Answered",correct=String(q.answer||"").toUpperCase(),isCorrect=selected===correct,qp=questionPair(q);return `<div class="de-tr-review-item ${isCorrect?'correct':selected==='Not Answered'?'':'wrong'}"><div class="de-tr-review-q">${i+1}. ${displayText(qp)}</div><div class="de-tr-review-line"><b>Your Answer:</b> ${esc(selected)}</div><div class="de-tr-review-line"><b>Correct Answer:</b> ${esc(correct)}</div><div style="margin-top:8px">${[0,1,2,3].map(j=>{const p=optionPair(q,j);return `<div style="font-size:12px;margin:4px 0;color:${letters[j]===correct?'#147442':letters[j]===selected&&selected!==correct?'#a91f2d':'#697386'}"><b>${letters[j]})</b> ${displayText(p)}</div>`}).join('')}</div></div>`}).join('');
  }
  function getPerformanceRank(percentage){
    const p=Number(percentage)||0;
    if(p>=90)return {label:"BEST",sub:"Outstanding Performance",icon:"fa-trophy"};
    if(p>=80)return {label:"EXCELLENT",sub:"Excellent Performance",icon:"fa-medal"};
    if(p>=70)return {label:"VERY GOOD",sub:"Very Good Performance",icon:"fa-star"};
    if(p>=60)return {label:"GOOD",sub:"Good Performance",icon:"fa-thumbs-up"};
    if(p>=40)return {label:"AVERAGE",sub:"Keep Improving",icon:"fa-chart-line"};
    return {label:"KEEP PRACTICING",sub:"Practice More & Improve",icon:"fa-dumbbell"};
  }
  function getStudentData(){
    const p=(typeof currentProfile==='object'&&currentProfile)||{};
    const u=(typeof auth!=='undefined'&&auth&&auth.currentUser)||null;
    // Some profile forms use different property names; accept the common aliases.
    const clean=(...values)=>String(values.find(v=>v!==undefined&&v!==null&&String(v).trim()!=='')||'').trim();
    let name=clean(p.name,p.fullName,p.displayName,p.studentName,p.userName,p.username,u?.displayName,u?.email?.split('@')[0],'Student');
    let branch=clean(p.branch,p.branchName,p.diplomaBranch,p.department,p.courseBranch,test?.branch,test?.branchName,'Diploma Student');
    const semester=clean(p.semester,p.currentSemester,p.semesterName,p.year,test?.semester,test?.year);
    const photo=clean(p.profilePic,p.profilePhoto,p.profileImage,p.photoURL,p.photoUrl,p.photo,p.image,p.avatar,p.avatarUrl,u?.photoURL);
    return {name:name||'Student',branch:branch||'Diploma Student',semester,photo};
  }
  async function hydrateStudentProfile(){
    try{
      const {db,ref,get,user}=await deLeaderboardFirebase();
      const snap=await get(ref(db,'users/'+user.uid));
      const saved=snap.exists()?(snap.val()||{}):{};
      const authUser=user;
      const merged={...(typeof currentProfile==='object'&&currentProfile||{}),...saved};
      merged.name=String(saved.name||saved.fullName||saved.displayName||saved.studentName||saved.userName||saved.username||merged.name||authUser.displayName||authUser.email?.split('@')[0]||'Student');
      merged.profilePic=String(saved.profilePic||saved.profilePhoto||saved.profileImage||saved.photoURL||saved.photoUrl||saved.photo||saved.image||saved.avatar||saved.avatarUrl||merged.profilePic||authUser.photoURL||'');
      merged.branch=String(saved.branch||saved.branchName||saved.diplomaBranch||saved.department||merged.branch||test?.branch||test?.branchName||'Diploma Student');
      merged.semester=String(saved.semester||saved.currentSemester||saved.semesterName||saved.year||merged.semester||test?.semester||test?.year||'');
      if(typeof currentProfile==='object'&&currentProfile) Object.assign(currentProfile,merged);
      const student=getStudentData();
      const nameEl=document.querySelector('#deTrResultCard .de-tr-student-info b');
      const subEl=document.querySelector('#deTrResultCard .de-tr-student-info span');
      const avatar=document.getElementById('deTrAvatarWrap');
      if(nameEl) nameEl.textContent=student.name;
      if(subEl) subEl.textContent=[student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student';
      if(avatar){
        if(student.photo){ avatar.classList.remove('de-tr-student-avatar-fallback'); avatar.innerHTML=`<img src="${esc(student.photo)}" alt="${esc(student.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" onerror="this.remove();this.parentElement.classList.add('de-tr-student-avatar-fallback');this.parentElement.textContent='${esc(initials(student.name))}'">`; }
        else { avatar.classList.add('de-tr-student-avatar-fallback'); avatar.textContent=initials(student.name); }
      }
      if(window.__deLastResultPNG){
        window.__deLastResultPNG.student=student;
        const result=window.__deLastResultPNG.r, rank=window.__deLastResultPNG.rank;
        if(result&&rank){ const fresh=await generateResultPNG(result,student,rank); if(fresh){window.__deLastResultPNG.dataUrl=fresh;const img=document.getElementById('deTrResultImage');if(img)img.src=fresh;} }
      }
    }catch(e){console.warn('Could not refresh student profile for Test Series:',e);}
  }
  function initials(name){return String(name||'DE').trim().split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'DE'}
  function escapeSvgText(value){return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')}
  function loadImageForCanvas(url){
    return new Promise(resolve=>{
      if(!url){resolve(null);return}
      const img=new Image(); img.crossOrigin='anonymous'; img.onload=()=>resolve(img); img.onerror=()=>resolve(null);
      img.src=url+(url.includes('?')?'&':'?')+'de_result='+Date.now();
    });
  }
  function roundedRect(ctx,x,y,w,h,r){const rr=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath()}
  function drawAvatar(ctx,img,name,x,y,size){
    ctx.save();ctx.beginPath();ctx.arc(x+size/2,y+size/2,size/2,0,Math.PI*2);ctx.clip();
    if(img){ctx.drawImage(img,x,y,size,size)}else{ctx.fillStyle='#eff6ff';ctx.fillRect(x,y,size,size);ctx.fillStyle='#1e40af';ctx.font='900 '+Math.round(size*.34)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(initials(name),x+size/2,y+size/2)}
    ctx.restore();ctx.strokeStyle='#dbeafe';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x+size/2,y+size/2,size/2-2,0,Math.PI*2);ctx.stroke();
  }
  async function generateResultPNG(r){
    const canvas=document.createElement('canvas');canvas.width=1400;canvas.height=900;const ctx=canvas.getContext('2d');
    const student=getStudentData(),rank=getPerformanceRank(r.percentage),title=String(test?.title||'Test Series'),date=new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
    ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,canvas.width,canvas.height);
    const grad=ctx.createLinearGradient(0,0,1400,0);grad.addColorStop(0,'#0F3B78');grad.addColorStop(1,'#2563eb');ctx.fillStyle=grad;ctx.fillRect(0,0,1400,165);
    const deLogo=await loadImageForCanvas('https://diplomaengineers.vercel.app/certificate%20logo.png');if(deLogo){const ratio=Math.min(390/deLogo.naturalWidth,132/deLogo.naturalHeight);const lw=deLogo.naturalWidth*ratio,lh=deLogo.naturalHeight*ratio;ctx.drawImage(deLogo,24,Math.max(8,(165-lh)/2),lw,lh)}ctx.fillStyle='#ffffff';ctx.font='600 20px Arial';ctx.textAlign='right';ctx.fillText('TEST RESULT',1350,72);ctx.font='500 16px Arial';ctx.fillText(date,1350,108);ctx.textAlign='left';
    roundedRect(ctx,60,195,1280,170,24);ctx.fillStyle='#ffffff';ctx.shadowColor='rgba(15,23,42,.08)';ctx.shadowBlur=18;ctx.shadowOffsetY=7;ctx.fill();ctx.shadowColor='transparent';
    const avatar=await loadImageForCanvas(student.photo);drawAvatar(ctx,avatar,student.name,88,230,100);
    ctx.fillStyle='#0F172A';ctx.font='900 28px Arial';ctx.textAlign='left';ctx.fillText(student.name,220,270);ctx.fillStyle='#64748B';ctx.font='600 17px Arial';ctx.fillText([student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student',220,302);
    ctx.fillStyle='#1e40af';ctx.font='900 21px Arial';ctx.fillText(title.slice(0,58),220,335);
    ctx.fillStyle=rank.label==='BEST'||rank.label==='EXCELLENT'?'#ecfdf5':rank.label==='GOOD'||rank.label==='VERY GOOD'?'#eff6ff':'#fff7ed';roundedRect(ctx,1040,228,245,102,18);ctx.fill();ctx.fillStyle='#0F172A';ctx.textAlign='center';ctx.font='900 28px Arial';ctx.fillText(rank.label,1162,270);ctx.fillStyle='#64748B';ctx.font='700 14px Arial';ctx.fillText(rank.sub,1162,298);ctx.textAlign='left';
    const boxes=[['SCORE',r.score.toFixed(2)+' / '+r.maxMarks],['PERCENTAGE',r.percentage.toFixed(1)+'%'],['CORRECT',String(r.correct)],['WRONG',String(r.wrong)],['UNANSWERED',String(r.unanswered)],['STATUS',r.pass?'PASSED':'NOT PASSED']];
    boxes.forEach((b,i)=>{const col=i%3,row=Math.floor(i/3),x=60+col*430,y=405+row*160;roundedRect(ctx,x,y,390,125,18);ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle='#e2e8f0';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#64748B';ctx.font='800 14px Arial';ctx.fillText(b[0],x+24,y+34);ctx.fillStyle=b[0]==='STATUS'?(r.pass?'#047857':'#b91c1c'):'#0F3B78';ctx.font='900 '+(b[0]==='STATUS'?30:34)+'px Arial';ctx.fillText(b[1],x+24,y+82)});
    ctx.textAlign='left';
    let dataUrl='';
    try{
      dataUrl=canvas.toDataURL('image/png');
    }catch(canvasError){
      /* Some profile-image hosts block canvas export through CORS. Rebuild without the photo so PNG generation never fails. */
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,canvas.width,canvas.height);
      const grad2=ctx.createLinearGradient(0,0,1400,0);grad2.addColorStop(0,'#0F3B78');grad2.addColorStop(1,'#2563eb');ctx.fillStyle=grad2;ctx.fillRect(0,0,1400,165);
      const deLogoFallback=await loadImageForCanvas('https://diplomaengineers.vercel.app/certificate%20logo.png');if(deLogoFallback){const ratio=Math.min(390/deLogoFallback.naturalWidth,132/deLogoFallback.naturalHeight);const lw=deLogoFallback.naturalWidth*ratio,lh=deLogoFallback.naturalHeight*ratio;ctx.drawImage(deLogoFallback,24,Math.max(8,(165-lh)/2),lw,lh)}ctx.fillStyle='#fff';ctx.font='600 20px Arial';ctx.textAlign='right';ctx.fillText('TEST RESULT',1350,72);ctx.font='500 16px Arial';ctx.fillText(date,1350,108);ctx.textAlign='left';
      roundedRect(ctx,60,195,1280,170,24);ctx.fillStyle='#fff';ctx.shadowColor='rgba(15,23,42,.08)';ctx.shadowBlur=18;ctx.shadowOffsetY=7;ctx.fill();ctx.shadowColor='transparent';
      drawAvatar(ctx,null,student.name,88,230,100);ctx.fillStyle='#0F172A';ctx.font='900 28px Arial';ctx.textAlign='left';ctx.fillText(student.name,220,270);ctx.fillStyle='#64748B';ctx.font='600 17px Arial';ctx.fillText([student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student',220,302);ctx.fillStyle='#1e40af';ctx.font='900 21px Arial';ctx.fillText(title.slice(0,58),220,335);
      ctx.fillStyle=rank.label==='BEST'||rank.label==='EXCELLENT'?'#ecfdf5':rank.label==='GOOD'||rank.label==='VERY GOOD'?'#eff6ff':'#fff7ed';roundedRect(ctx,1040,228,245,102,18);ctx.fill();ctx.fillStyle='#0F172A';ctx.textAlign='center';ctx.font='900 28px Arial';ctx.fillText(rank.label,1162,270);ctx.fillStyle='#64748B';ctx.font='700 14px Arial';ctx.fillText(rank.sub,1162,298);ctx.textAlign='left';
      boxes.forEach((b,i)=>{const col=i%3,row=Math.floor(i/3),x=60+col*430,y=405+row*160;roundedRect(ctx,x,y,390,125,18);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#e2e8f0';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#64748B';ctx.font='800 14px Arial';ctx.fillText(b[0],x+24,y+34);ctx.fillStyle=b[0]==='STATUS'?(r.pass?'#047857':'#b91c1c'):'#0F3B78';ctx.font='900 '+(b[0]==='STATUS'?30:34)+'px Arial';ctx.fillText(b[1],x+24,y+82)});
      ctx.textAlign='left';
      dataUrl=canvas.toDataURL('image/png');
    }
    window.__deLastResultPNG={dataUrl,student,r,rank,title};
    const imgEl=document.getElementById('deTrResultImage');if(imgEl)imgEl.src=dataUrl;
    return dataUrl;
  }
  function dataURLToFile(dataUrl,name){const parts=dataUrl.split(',');const mime=parts[0].match(/:(.*?);/)[1];const bin=atob(parts[1]);const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return new File([arr],name,{type:mime})}
  async function shareResultPNG(){
    const item=window.__deLastResultPNG;if(!item)return;
    const safe=item.student.name.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'student';
    const file=dataURLToFile(item.dataUrl,safe+'-test-result.png');
    if(navigator.share){
      try{if(!navigator.canShare||navigator.canShare({files:[file]})){await navigator.share({title:item.title+' Result',text:`${item.student.name} scored ${item.r.percentage.toFixed(1)}% in ${item.title}.`,files:[file]});return}await navigator.share({title:item.title+' Result',text:`${item.student.name} scored ${item.r.percentage.toFixed(1)}% in ${item.title}.`,files:[file]});return}catch(e){if(e?.name==='AbortError')return;}
    }
    downloadResultPNG();
    alert('Image sharing is not supported on this device/browser, so the PNG has been downloaded.');
  }
  function downloadResultPNG(){const item=window.__deLastResultPNG;if(!item)return;const safe=item.student.name.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'student';const a=document.createElement('a');a.href=item.dataUrl;a.download=safe+'-test-result.png';document.body.appendChild(a);a.click();a.remove()}
  async function copyResultText(){const item=window.__deLastResultPNG;if(!item)return;const txt=`Diploma Engineers Test Result\nStudent: ${item.student.name}\nTest: ${item.title}\nScore: ${item.r.score.toFixed(2)} / ${item.r.maxMarks}\nPercentage: ${item.r.percentage.toFixed(1)}%\nPerformance: ${item.rank.label}\nStatus: ${item.r.pass?'PASSED':'NOT PASSED'}`;try{await navigator.clipboard.writeText(txt);alert('Result details copied.')}catch(e){prompt('Copy Result Details:',txt)}}
  const DE_TEST_LOGO_URL = "https://anubhavfinance.wordpress.com/wp-content/uploads/2025/11/whatsapp-image-2025-11-26-at-01.09.43_629f0cdb.jpg";
  function deEscapeHtml(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  async function deLeaderboardFirebase(){
    const [{getApps},{getDatabase,ref,get,set},{getAuth}] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js'),
      import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js')
    ]);
    const apps=getApps();
    // Student login belongs to the DEFAULT Firebase project (diploma-app-9a378).
    // Keep leaderboard data in that same project so its auth token matches RTDB rules.
    const authApp=apps.find(a=>a.name==='[DEFAULT]')||apps[0];
    if(!authApp)throw new Error('Firebase app not initialized');
    const auth=getAuth(authApp),user=auth.currentUser;
    if(!user)throw new Error('Please sign in to save leaderboard results');
    return {db:getDatabase(authApp),ref,get,set,user};
  }
  async function saveSharedTestLeaderboard(payload){
    if(!payload.testId)return;
    const {db,ref,set,user}=await deLeaderboardFirebase();
    if(user.uid === DE_SPECIAL_ACCOUNT_UID) return; // This account is excluded from every leaderboard.
    const p=(typeof currentProfile==='object'&&currentProfile)||{};
    let savedProfile={};
    try{const ps=await get(ref(db,'users/'+user.uid));if(ps.exists())savedProfile=ps.val()||{};}catch(e){console.warn('Student profile lookup failed:',e);}
    const name=String(savedProfile.name||savedProfile.fullName||savedProfile.displayName||savedProfile.studentName||savedProfile.userName||savedProfile.username||payload.student.name||user.displayName||user.email?.split('@')[0]||'Student');
    const photo=String(savedProfile.profilePic||savedProfile.profilePhoto||savedProfile.profileImage||savedProfile.photoURL||savedProfile.photoUrl||savedProfile.photo||savedProfile.image||savedProfile.avatar||savedProfile.avatarUrl||payload.student.photo||p.profilePic||user.photoURL||'');
    const record={uid:user.uid,name,branch:String(savedProfile.branch||savedProfile.branchName||savedProfile.diplomaBranch||savedProfile.department||payload.student.branch||p.branch||test?.branch||test?.branchName||'Diploma Student'),semester:String(savedProfile.semester||savedProfile.currentSemester||payload.student.semester||p.semester||''),photo,profilePic:photo,email:String(savedProfile.email||user.email||''),testId:payload.testId,testTitle:String(test?.title||'Test Series'),score:Number(payload.r.score)||0,maxMarks:Number(payload.r.maxMarks)||0,percentage:Number(payload.r.percentage)||0,correct:Number(payload.r.correct)||0,wrong:Number(payload.r.wrong)||0,unanswered:Number(payload.r.unanswered)||0,passed:!!payload.r.pass,rankLabel:String(payload.rank.label||''),updatedAt:Date.now()};
    await set(ref(db,'testLeaderboards/'+encodeURIComponent(payload.testId)+'/'+user.uid),record);
    await loadSharedTestLeaderboard(payload.testId);
  }
  async function loadSharedTestLeaderboard(testId){
    const track=document.getElementById('deTrLeaderboardTrack');if(!track||!testId)return;
    track.innerHTML='<div class="de-tr-leaderboard-loading">Loading student rankings…</div>';
    try{
      const {db,ref,get}=await deLeaderboardFirebase();
      const snap=await get(ref(db,'testLeaderboards/'+encodeURIComponent(testId)));
      const data=snap.val()||{};
      let rows=Object.values(data).filter(x=>x&&x.uid&&x.uid!==DE_SPECIAL_ACCOUNT_UID);
      // Older leaderboard rows may only contain scores. Fill missing name/photo from /users/{uid}.
      rows=await Promise.all(rows.map(async x=>{
        let n=String(x.name||x.fullName||x.displayName||'').trim();
        let photo=String(x.photo||x.profilePic||x.photoURL||'').trim();
        let branch=String(x.branch||'').trim();
        if((!n||n==='Diploma Student'||n==='Diploma Engineers Student'||!photo||!branch)&&x.uid){
          try{const ps=await get(ref(db,'users/'+x.uid));if(ps.exists()){const p=ps.val()||{};n=n&&n!=='Diploma Student'&&n!=='Diploma Engineers Student'?n:String(p.name||p.fullName||p.displayName||p.studentName||p.userName||p.username||n||'Student');photo=photo||String(p.profilePic||p.profilePhoto||p.profileImage||p.photoURL||p.photoUrl||p.photo||p.image||p.avatar||p.avatarUrl||'');branch=branch||String(p.branch||p.branchName||p.diplomaBranch||p.department||'');}}catch(e){console.warn('Could not load leaderboard student profile',x.uid,e);}
        }
        return {...x,name:n||'Student',photo,profilePic:photo,branch:branch||'Diploma Student'};
      }));
      rows.sort((a,b)=>(Number(b.percentage)||0)-(Number(a.percentage)||0)||(Number(b.score)||0)-(Number(a.score)||0)||(Number(a.updatedAt)||0)-(Number(b.updatedAt)||0));
      rows=rows.slice(0,20);
      if(!rows.length){track.innerHTML='<div class="de-tr-leaderboard-loading">Be the first to complete this test and appear here.</div>';return;}
      track.innerHTML=rows.map((x,i)=>{const n=String(x.name||'Student'),photo=String(x.photo||x.profilePic||x.photoURL||'');const avatar=photo?`<img src="${deEscapeHtml(photo)}" alt="${deEscapeHtml(n)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:'';return `<article class="de-tr-rank-card"><div class="de-tr-rank-number ${i<3?'top-three':''}">${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</div><div class="de-tr-rank-avatar">${avatar}<span style="${photo?'display:none':''}">${deEscapeHtml(String(n).trim().split(/\s+/).slice(0,2).map(y=>y[0]||'').join('').toUpperCase()||'DE')}</span></div><b class="de-tr-rank-name">${deEscapeHtml(n)}</b><span class="de-tr-rank-branch">${deEscapeHtml(x.branch||'Diploma Student')}</span><strong class="de-tr-rank-score">${(Number(x.score)||0).toFixed(2)} / ${(Number(x.maxMarks)||0).toFixed(2)}</strong><span class="de-tr-rank-percent">${(Number(x.percentage)||0).toFixed(1)}%</span></article>`}).join('');
    }catch(e){console.warn('Leaderboard could not load:',e);const msg=String(e?.code||e?.message||'');track.innerHTML='<div class="de-tr-leaderboard-loading">'+(msg.includes('PERMISSION_DENIED')||msg.includes('permission_denied')?'Firebase permission denied. Add the testLeaderboards rules to the diploma-app-9a378 Realtime Database.':'Leaderboard is temporarily unavailable. Please check login and Firebase permissions.')+'</div>';}
  }


  async function savePersonalTestHistory(record){
    const {db,ref,set,user}=await deLeaderboardFirebase();
    if(!user?.uid) throw new Error('Please sign in to save your test history.');
    const attemptId=String(record.id||'test')+'_'+String(record.date||Date.now())+'_'+Math.random().toString(36).slice(2,8);
    const clean={...record,uid:user.uid,attemptId,savedAt:Date.now()};
    await set(ref(db,'testHistory/'+user.uid+'/'+attemptId),clean);
    return clean;
  }
  async function loadPersonalTestHistory(){
    const {db,ref,get,user}=await deLeaderboardFirebase();
    const snap=await get(ref(db,'testHistory/'+user.uid));
    const val=snap.val()||{};
    return Object.values(val).filter(x=>x&&x.uid===user.uid).sort((a,b)=>(Number(b.date)||Number(b.savedAt)||0)-(Number(a.date)||Number(a.savedAt)||0));
  }
  window.deLoadPersonalTestHistory=loadPersonalTestHistory;
  function submitTest(auto=false){
    if(submitted)return; const unanswered=questions.length-Object.keys(answers).length;
    if(!auto&&unanswered>0&&!confirm(`${unanswered} question(s) are unanswered. Do you want to submit the test?`))return;
    submitted=true;clearInterval(timerInterval);const r=calculateResult();const timer=document.getElementById('deTrTimer');if(timer)timer.classList.add('hidden');
    const student=getStudentData(),rank=getPerformanceRank(r.percentage);
    try{
      const profile=(typeof currentProfile==='object'&&currentProfile)||{};
      const signedUser=(typeof auth!=='undefined'&&auth&&auth.currentUser)||null;
      const storageKey=(typeof window.deTestHistoryKey==='function')?window.deTestHistoryKey():('de_test_history_v2_'+String(signedUser?.uid||profile.uid||profile.email||student.name||'guest').toLowerCase().replace(/[^a-z0-9_-]/g,'_'));
      let prior=[];try{const old=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(old))prior=old;}catch(_){}
      const record={id:String(currentTestId||test?.id||''),title:String(test?.title||'Test Series'),branch:String(test?.branch||student.branch||''),semester:String(test?.semester||student.semester||''),subject:String(test?.subject||''),topic:String(test?.topic||''),score:Number(r.score)||0,maxMarks:Number(r.maxMarks)||0,percentage:Number(r.percentage)||0,correct:Number(r.correct)||0,wrong:Number(r.wrong)||0,unanswered:Number(r.unanswered)||0,passed:!!r.pass,rank:String(rank.label||''),rankSub:String(rank.sub||''),date:Date.now(),durationMinutes:Number(test?.durationMinutes)||0};
      prior.unshift(record);
      localStorage.setItem(storageKey,JSON.stringify(prior.slice(0,300)));
      localStorage.setItem('de_test_history_last_key',storageKey);
      // Verify the write, then refresh dashboard counters/history immediately.
      const verify=JSON.parse(localStorage.getItem(storageKey)||'[]');
      if(!Array.isArray(verify)||!verify.some(x=>String(x.id)===record.id&&Number(x.date)===record.date))throw new Error('Browser storage write could not be verified');
      window.dispatchEvent(new CustomEvent('de-test-history-updated'));
      savePersonalTestHistory(record).then(()=>{window.__deTestHistorySaveError='';window.dispatchEvent(new CustomEvent('de-test-history-updated'));}).catch(err=>{console.warn('Cloud test history save failed:',err);window.__deTestHistorySaveError='Cloud history could not be saved. Check login and Firebase testHistory permissions.';window.dispatchEvent(new CustomEvent('de-test-history-updated'));});
    }catch(historyError){console.warn('Could not save local test history:',historyError);window.__deTestHistorySaveError=String(historyError?.message||historyError)}
    // Save/update this student's best/latest result for this specific test in shared Firebase.
    saveSharedTestLeaderboard({testId:String(currentTestId||test?.id||''),student,r,rank}).catch(err=>console.warn('Shared leaderboard save failed:',err));
    $('deTrQuestionCard').style.display='none';$('deTrSubmitCard').style.display='none';$('deTrResultCard').style.display='block';
    $('deTrResultCard').innerHTML=`<span class="de-tr-badge ${r.pass?'green':'red'}">${r.pass?'PASSED':'NOT PASSED'}</span><h2 style="font-family:Poppins;margin:10px 0 0">${auto?'Time Over':'Test Completed'}</h2><div class="de-tr-score">${r.score.toFixed(2)} / ${r.maxMarks}</div><p>${r.percentage.toFixed(1)}% Score · Required ${Number(test.passPercentage)||0}%</p><div class="de-tr-result-hero"><div class="de-tr-student"><div id="deTrAvatarWrap" class="de-tr-student-avatar de-tr-student-avatar-fallback">${esc(initials(student.name))}</div><div class="de-tr-student-info"><b>${esc(student.name)}</b><span>${esc([student.branch,student.semester].filter(Boolean).join(' • ')||'Diploma Student')}</span></div></div><div class="de-tr-performance"><small>Performance Rank</small><i class="fa-solid ${rank.icon}"></i> ${esc(rank.label)}<br><span style="font-size:10px;font-weight:700">${esc(rank.sub)}</span></div></div><div class="de-tr-result-grid"><div class="de-tr-result-box"><b>${r.correct}</b><span>Correct</span></div><div class="de-tr-result-box"><b>${r.wrong}</b><span>Wrong</span></div><div class="de-tr-result-box"><b>${r.unanswered}</b><span>Unanswered</span></div><div class="de-tr-result-box"><b>${r.percentage.toFixed(1)}%</b><span>Percentage</span></div></div><div class="de-tr-result-image-wrap"><img id="deTrResultImage" class="de-tr-result-image" alt="Test Result PNG Preview"><div class="de-tr-result-note">Your result card is generated as a PNG with your name, profile photo, score and performance rank.</div></div><div class="de-tr-result-actions"><button id="deTrShareResultBtn" type="button" class="de-tr-result-action de-tr-share"><i class="fa-solid fa-share-nodes"></i> Share Result PNG</button><button id="deTrDownloadResultBtn" type="button" class="de-tr-result-action de-tr-download"><i class="fa-solid fa-download"></i> Download PNG</button><button id="deTrCopyResultBtn" type="button" class="de-tr-result-action de-tr-copy"><i class="fa-regular fa-copy"></i> Copy Result</button></div><div style="display:flex;justify-content:center;gap:9px;flex-wrap:wrap;margin-top:10px"><button id="deTrReviewBtn" type="button" class="de-tr-btn de-tr-light"><i class="fa-solid fa-list-check"></i> Review Answers</button><button id="deTrRetryBtn" type="button" class="de-tr-btn de-tr-primary" style="width:auto"><i class="fa-solid fa-rotate"></i> Try Again</button></div><div id="deTrReview" class="de-tr-review" style="display:none"></div><div class="de-tr-after-result"><p>Your result is being saved to your private account history.</p><button id="deTrViewAnalysisBtn" type="button" class="de-tr-btn de-tr-analysis-btn"><i class="fa-solid fa-chart-line"></i> View Full Test Analysis</button></div><section class="de-tr-leaderboard" id="deTrLeaderboard"><div class="de-tr-leaderboard-head"><div><small>TEST LEADERBOARD</small><h3>🏆 Top 20 Students</h3><p>Highest scores first · This test only</p></div><span class="de-tr-live-pill"><i></i> LIVE</span></div><div class="de-tr-leaderboard-track" id="deTrLeaderboardTrack"><div class="de-tr-leaderboard-loading">Loading student rankings…</div></div></section>`;
    loadSharedTestLeaderboard(String(currentTestId||test?.id||''));
    const avatarWrap=document.getElementById('deTrAvatarWrap');
    if(student.photo){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{avatarWrap.innerHTML='';avatarWrap.classList.remove('de-tr-student-avatar-fallback');im.className='de-tr-student-avatar';avatarWrap.replaceWith(im)};im.src=student.photo+(student.photo.includes('?')?'&':'?')+'de_result='+Date.now()}
    $('deTrReviewBtn').addEventListener('click',()=>{const review=$('deTrReview');review.style.display=review.style.display==='none'?'block':'none';if(review.style.display==='block')renderReview()});
    $('deTrRetryBtn').addEventListener('click',()=>{loadTest(currentTestId,true)});
    $('deTrShareResultBtn').addEventListener('click',shareResultPNG);$('deTrDownloadResultBtn').addEventListener('click',downloadResultPNG);$('deTrCopyResultBtn').addEventListener('click',copyResultText);
    $('deTrViewAnalysisBtn')?.addEventListener('click',()=>{
      if(typeof window.deTsResetPath==='function')window.deTsResetPath();
      if(typeof window.navigateTo==='function')window.navigateTo('testSeriesPage',true);
      else {document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active-page',el.id==='testSeriesPage'));}
      setTimeout(()=>{window.deTsRenderHistory?.();const dash=document.getElementById('deTsDashboard');if(dash){dash.scrollIntoView({behavior:'smooth',block:'start'});}},100);
    });
    hydrateStudentProfile().finally(()=>generateResultPNG(r).catch(e=>console.warn('Result PNG generation failed:',e)));
  }
  function beginTest(){
    if(!$('deTrAgree').checked)return;
    try{
      if(!Array.isArray(questions)||!questions.length) throw new Error('No questions were loaded for this test. Please go back and reopen it.');
      $('deTrGate').style.display='none';$('deTrContent').style.display='block';
      $('deTrQuestionCard').style.display='block';$('deTrQuestionCard').hidden=false;
      renderMeta();renderQuestion();
      if(!$('deTrQuestionCard').innerHTML.trim()) throw new Error('Question content could not be rendered. Please reopen this test.');
      startTimer();window.scrollTo({top:0,behavior:'smooth'});
    }catch(err){
      console.error('Could not start test question renderer:',err);
      $('deTrContent').style.display='block';$('deTrQuestionCard').style.display='block';
      $('deTrQuestionCard').innerHTML='<div class="de-tr-error" style="display:block">'+esc(err?.message||'Unable to display questions. Please reopen the test.')+'</div>';
    }
  }
  async function loadTest(id,retry=false){
    if(!id){showError('Test ID is missing. Please open the test from Published Test Series.');return}
    currentTestId=String(id); if(retry)resetRunnerUI();
    try{
      let app;try{app=getApp('newsApp')}catch(e){await new Promise(r=>setTimeout(r,250));app=getApp('newsApp')}
      const database=getDatabase(app);const snap=await get(ref(database,'testSeries/'+currentTestId));test=snap.val();
      if(!test){showError('Test not found.');return} if(test.status!=='published'||test.active===false){showError('This test is not published or is inactive.');return}
      if(!Array.isArray(test.questions)||!test.questions.length){showError('No questions are available in this test.');return}
      // Normalize legacy and current admin question formats into one stable shape.
      // Some test records use questionText / questionEn, and options may be an array or A/B/C/D object.
      questions=shuffle(test.questions.map((raw,i)=>{
        const q=raw&&typeof raw==='object'?raw:{};
        let opts=Array.isArray(q.options)?q.options.slice(0,4):[];
        if(!opts.length&&q.options&&typeof q.options==='object') opts=['A','B','C','D'].map((k,j)=>q.options[k]??q.options[k.toLowerCase()]??q.options[String(j+1)]??'');
        if(!opts.length) opts=[q.optionA??q.option1??q.option1Text??'',q.optionB??q.option2??q.option2Text??'',q.optionC??q.option3??q.option3Text??'',q.optionD??q.option4??q.option4Text??''];
        const optionValues=opts.map(o=>typeof o==='object'&&o!==null?(o.text??o.value??o.english??o.en??o.hindi??o.hi??''):o);
        return {
          ...q,
          id:String(q.id??q.questionId??('q'+(i+1))),
          question:String(q.question??q.questionText??q.text??q.prompt??q.questionEnglish??q.questionEn??q.englishQuestion??q.questionHindi??q.questionHi??q.hindiQuestion??''),
          questionEnglish:q.questionEnglish??q.questionEn??q.englishQuestion??q.questionTextEn??'',
          questionHindi:q.questionHindi??q.questionHi??q.hindiQuestion??q.questionTextHi??'',
          options:optionValues,
          answer:String(q.answer??q.correctAnswer??q.correctOption??q.answerKey??'').toUpperCase().replace(/^OPTION\s*/,''),
          option1English:q.option1English??q.optionAEnglish??q.optionAEn,
          option1Hindi:q.option1Hindi??q.optionAHindi??q.optionAHi,
          option2English:q.option2English??q.optionBEnglish??q.optionBEn,
          option2Hindi:q.option2Hindi??q.optionBHindi??q.optionBHi,
          option3English:q.option3English??q.optionCEnglish??q.optionCEn,
          option3Hindi:q.option3Hindi??q.optionCHindi??q.optionCHi,
          option4English:q.option4English??q.optionDEnglish??q.optionDEn,
          option4Hindi:q.option4Hindi??q.optionDHindi??q.optionDHi
        };
      }));
      if(!questions.length) { showError('This test does not contain any readable questions. Please edit and publish the questions again.'); return; }

      $('deTrTitle').textContent=test.title||'Test Series';$('deTrDescription').textContent=test.description||'Complete the test and check your score instantly.';renderGate();
      $('deTrLoading').style.display='none';$('deTrError').style.display='none';$('deTrApp').style.display='block';
      runnerReady=true;
    }catch(e){console.error('Embedded Test Runner error:',e);showError('Test load failed: '+(e.message||'Firebase error'))}
  }
  window.initEmbeddedTestRunner=function(id){
    const target=id||window.__pendingTestId||currentTestId;
    if(!target)return;
    if(currentTestId!==String(target)||!runnerReady)resetRunnerUI();
    loadTest(target,false);
  };
  document.addEventListener('DOMContentLoaded',()=>{
    $('deTrAgree')?.addEventListener('change',()=>{$('deTrStartBtn').disabled=!$('deTrAgree').checked});
    $('deTrStartBtn')?.addEventListener('click',beginTest);
    $('deTrSubmitBtn')?.addEventListener('click',()=>submitTest(false));
  });
})();
