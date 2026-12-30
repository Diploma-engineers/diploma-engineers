/* Embedded: js/app/app-script-016.js */
(function(){
 const root=document.getElementById('deFirebaseCourseDetail');if(!root)return;
 let activeId='',previousOverflow='';
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function close(){
  root.classList.remove('show');
  root.setAttribute('aria-hidden','true');
  document.body.style.overflow=previousOverflow;
  // Course Details back must return to the in-app Course Section page,
  // never delegate to browser history (which can exit the application).
  if(typeof window.navigateTo==='function'){
    window.navigateTo('coursePage', false);
  }else{
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active-page'));
    document.getElementById('coursePage')?.classList.add('active-page');
  }
}
 function openReaderFromDetail(id){
  const courseId=String(id||activeId||'');
  if(!courseId){console.error('[Diploma Engineers] Course Content clicked without a course id.');return;}
  window.__deCourseActiveDetailId=courseId;
  window.__deCourseReaderReturnToDetail=true;
  window.__deCoursePreviousPageId='coursePage';
  // Hide only the details overlay. Do not run its Back handler or route to Profile/Home.
  root.classList.remove('show');root.setAttribute('aria-hidden','true');
  document.body.style.overflow='hidden';
  if(typeof window.openIntegratedCourse==='function')window.openIntegratedCourse(courseId);
  else{window.__dePendingCourseId=courseId;window.dispatchEvent(new CustomEvent('de:open-integrated-course',{detail:{courseId}}));}
 }
 // Capture the Course Content action before any delegated app/profile navigation can receive it.
 document.addEventListener('click',function(e){
  const btn=e.target.closest('#deFirebaseCourseDetail [data-fcd-tab="content"],#deFirebaseCourseDetail #deFcdOpenContent');
  if(!btn)return;
  e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
  openReaderFromDetail(activeId||window.__deCourseActiveDetailId||'');
 },true);
 function openTab(tab){root.querySelectorAll('[data-fcd-tab]').forEach(b=>b.classList.toggle('active',b.dataset.fcdTab===tab));$('deFcdDetailsPanel').classList.toggle('active',tab==='details');$('deFcdContentPanel').classList.toggle('active',tab==='content');}
 const DAY_MS=24*60*60*1000;
 function dateLabel(ms){return ms?new Date(ms).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'Not recorded';}
 async function refreshDetailValidity(id){
   const el=$('deFcdValidityText'); if(!el)return;
   const inline=$('deFcdValidityInline'),inlineText=$('deFcdValidityInlineText'),buy=$('deFcdBuy'),priceBadge=$('deFcdPrice');
   const showInline=(text,approved)=>{if(inlineText)inlineText.textContent=text;if(inline)inline.style.display=approved?'block':'none';if(buy)buy.classList.toggle('de-access-approved',!!approved);if(priceBadge&&approved)priceBadge.style.display='none';else if(priceBadge)priceBadge.style.display='';};
   showInline('Course validity: 210 days from successful Cashfree payment.',false);
   el.textContent='This course is valid for 210 days from successful Cashfree payment. Checking payment status…';
   try{
     if(typeof ensureStudentFirebase==='function')ensureStudentFirebase();
     const user=window.__deStudentAuth?.currentUser||window.__deSignedInStudent||window.__deMainAuth?.currentUser||null;
     if(!user?.uid){el.textContent='This course is valid for 210 days from successful Cashfree payment. Your exact expiry date will appear after payment verification.';showInline('Course validity: 210 days from successful Cashfree payment.',false);return;}
     const v=await window.__deCourseGetApprovalRecord(user.uid,id);
     if(!v){el.textContent='This course is valid for 210 days from successful Cashfree payment. Your exact expiry date will appear here after payment verification.';showInline('Course validity: 210 days from successful Cashfree payment.',false);return;}
     const {approvedAt,expiresAt}=window.__deCourseRecordDates(v);
     if(!approvedAt||!expiresAt){el.textContent='This course is valid for 210 days from successful Cashfree payment. The exact expiry date will appear after payment verification.';showInline('Course validity: 210 days from successful Cashfree payment.',false);return;}
     const left=Math.max(0,Math.ceil((expiresAt-Date.now())/DAY_MS));
     const state=Date.now()>=expiresAt?'EXPIRED':`${left} day${left===1?'':'s'} remaining`;
     el.innerHTML=`<strong>Course expires on: ${dateLabel(expiresAt)}</strong><br>Payment verified: ${dateLabel(approvedAt)}<br><strong style="color:${left?'#166534':'#b91c1c'}">${state}</strong>`;
     const valid=Date.now()<expiresAt;showInline(`Valid till ${dateLabel(expiresAt)} · ${state}`,valid);
   }catch(err){console.warn('[Course Detail validity]',err);el.textContent='Could not load your course expiry date. Please refresh and check your internet connection.';showInline('Could not load validity. Please refresh and check your connection.',false);}
 }

 window.openFirebaseCourseDetails=async function(id){
  id=String(id||'');
  const c=(window.__deAdminCourseCatalog||{})[id];
  if(!c){
    // A missing local catalog entry may be a course the student already purchased
    // but the Admin later deleted. Check courseAccess + Firebase catalog first.
    if(typeof window.deHandleDeletedPurchasedCourseOpen==='function'){
      await window.deHandleDeletedPurchasedCourseOpen(id);
      return;
    }
    if(typeof window.openIntegratedCourse==='function')window.openIntegratedCourse(id);else window.__dePendingCourseId=id;
    return;
  }
  // Explore always opens course details so approved students can see the validity date under the title.
  activeId=id;window.__deCourseActiveDetailId=id;const title=c.title||c.name||c.courseName||'Course',branch=c.branch||c.category||'Diploma Engineering',price=Number(c.price??c.amount??99)||99;
  const banner=c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||'';
  $('deFcdBanner').querySelector('img')?.remove();if(banner){const img=document.createElement('img');img.src=banner;img.alt=title+' banner';img.onerror=()=>img.remove();$('deFcdBanner').prepend(img);}
  $('deFcdTitle').textContent=title;$('deFcdBranch').textContent=branch;$('deFcdPrice').innerHTML='<i class="fa-solid fa-share-nodes"></i>';$('deFcdPrice').setAttribute('aria-label','Share '+title+' course poster');$('deFcdBuy').innerHTML='<i class="fa-solid fa-qrcode"></i> Buy Course • ₹'+price;
  $('deFcdDescription').textContent=c.description||'Video lectures, PDF notes and study resources.';
  const items=Array.isArray(c.items)?c.items:(Array.isArray(c.content)?c.content:[]);$('deFcdCount').textContent=items.length+' lecture / PDF items included';
  const list=$('deFcdContentList');
  if(items.length){list.innerHTML=items.slice(0,30).map((it,i)=>{const obj=typeof it==='string'?{title:it}:it||{};return '<div class="de-fcd-content-item"><span class="de-fcd-content-icon"><i class="fa-solid '+(/pdf|file|document/i.test(String(obj.type||obj.title||obj.name||''))?'fa-file-pdf':'fa-play-circle')+'"></i></span><span>'+esc(obj.title||obj.name||obj.fileName||obj.subject||('Course Resource '+(i+1)))+'</span></div>';}).join('');}
  else list.innerHTML='<div class="de-fcd-content-item"><span class="de-fcd-content-icon"><i class="fa-solid fa-folder-open"></i></span><span>Semester-wise folders, subject resources, video lectures and PDF notes</span></div>';
  openTab('details');previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';root.classList.add('show');root.setAttribute('aria-hidden','false');refreshDetailValidity(activeId);
 };
 $('deFcdBack').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();close();});root.addEventListener('click',e=>{if(e.target===root)close();});
 root.querySelectorAll('[data-fcd-tab]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(typeof e.stopImmediatePropagation==='function')e.stopImmediatePropagation();if(b.dataset.fcdTab==='content'){openReaderFromDetail(activeId);return;}openTab('details');}));
 $('deFcdBuy').addEventListener('click',async(e)=>{e.preventDefault();e.stopPropagation();const id=activeId;for(let i=0;i<25&&typeof window.openCoursePayment!=='function';i++)await new Promise(r=>setTimeout(r,80));if(typeof window.openCoursePayment==='function'){window.openCoursePayment(id);}else{console.error('[Diploma Engineers] Payment module did not initialize; check Firebase module/network errors.');alert('Payment system is still loading. Please refresh the app and try again.');}});
 async function makeCoursePoster(shareTextOnly=false){
   const c=(window.__deAdminCourseCatalog||{})[String(activeId)]||{};
   const title=String(c.title||c.name||c.courseName||$('deFcdTitle').textContent||'Course');
   const branch=String(c.branch||c.category||'Diploma Engineering');
   const price=Number(c.price??c.amount??99)||99;
   const desc=String(c.description||c.desc||c.details||c.about||'Video lectures, PDF notes and study resources.');
   const appUrl='https://diplomaengineers.vercel.app/';
   const courseUrl=appUrl+'?courseId='+encodeURIComponent(activeId);
   const message='🎓 DIPLOMA ENGINEERS\n\n📚 Course: '+title+'\n🏫 Branch: '+branch+'\n\n📝 About Course:\n'+desc+'\n\n💰 Course Price: ₹'+price+'\n\n🔎 Explore Course: '+courseUrl+'\n🛒 Buy Course: Diploma Engineers App खोलें और अपना कोर्स चुनें।\n\n🌐 App Link:\n'+appUrl+'\n\n📲 More Information / WhatsApp:\n97959810987 (WhatsApp: https://wa.me/9197959810987)\n\n🚀 The Students’ Trusted Learning Platform\nLearn Today, Build Tomorrow!';
   if(shareTextOnly){await shareCourseText(message,title);return;}

   // Create a share PNG containing the course banner PLUS the Explore and Buy buttons below it.
   // The actual app buttons remain interactive; these are visual buttons in the share poster.
   const W=1200,BH=635,FOOT=165,H=BH+FOOT,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
   const ctx=canvas.getContext('2d');
   const bannerEl=$('deFcdBanner');
   const visibleImg=bannerEl?.querySelector('img');
   const imageUrl=(visibleImg&&visibleImg.currentSrc)||c.thumbnail||c.thumbnailUrl||c.bannerUrl||c.imageUrl||'';
   let imageDrawn=false;
   if(imageUrl){
     try{
       const img=new Image();img.crossOrigin='anonymous';
       await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=imageUrl;});
       const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
       if(iw&&ih){const scale=Math.max(W/iw,BH/ih),sw=W/scale,sh=BH/scale,sx=(iw-sw)/2,sy=(ih-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,0,0,W,BH);imageDrawn=true;}
     }catch(err){console.warn('[Course share] Banner image could not be embedded; using a clean fallback poster.',err);}
   }
   if(!imageDrawn){
     const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#08264d');grad.addColorStop(.58,'#1262b5');grad.addColorStop(1,'#f28a20');ctx.fillStyle=grad;ctx.fillRect(0,0,W,BH);
     ctx.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<12;i++){ctx.beginPath();ctx.arc(70+i*100,90+(i%3)*45,62,0,Math.PI*2);ctx.fill();}
     ctx.fillStyle='#fff';ctx.font='900 48px Arial';ctx.fillText('DIPLOMA ENGINEERS',55,95);
     ctx.fillStyle='#ffdb36';ctx.font='800 22px Arial';ctx.fillText('THE STUDENTS’ TRUSTED LEARNING PLATFORM',58,133);
   }
   // Match the app card's bottom title overlay while keeping the PNG image-only.
   const shade=ctx.createLinearGradient(0,BH*.52,0,BH);shade.addColorStop(0,'rgba(2,10,28,0)');shade.addColorStop(1,'rgba(2,10,28,.82)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,BH);
   // Share icon at top-right, as seen on the course card; no UPI or price badge.
   const sx=W-88,sy=82;ctx.save();ctx.shadowColor='rgba(0,0,0,.20)';ctx.shadowBlur=18;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx,sy,43,0,Math.PI*2);ctx.fill();ctx.restore();
   ctx.strokeStyle='#245be8';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx-11,sy);ctx.lineTo(sx+10,sy-12);ctx.moveTo(sx-11,sy);ctx.lineTo(sx+10,sy+12);ctx.stroke();
   [[sx-14,sy,7],[sx+14,sy-16,7],[sx+14,sy+16,7]].forEach(([x,y,r])=>{ctx.fillStyle='#245be8';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();});
   ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='900 43px Arial';
   const titleLines=[];let line='';for(const word of title.split(/\s+/)){const test=line?line+' '+word:word;if(ctx.measureText(test).width>W-100&&line){titleLines.push(line);line=word;}else line=test;}if(line)titleLines.push(line);
   const shown=titleLines.slice(-2);const titleY=BH-105-(shown.length-1)*49;shown.forEach((t,i)=>ctx.fillText(t,48,titleY+i*49));
   ctx.fillStyle='#e2e8f0';ctx.font='700 25px Arial';ctx.fillText(branch.slice(0,90),50,BH-30);

   // Bottom action strip: two clear buttons like the course card preview.
   ctx.fillStyle='#ffffff';ctx.fillRect(0,BH,W,FOOT);
   const margin=28,gap=24,btnY=BH+29,btnH=107,btnW=(W-margin*2-gap)/2;
   function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
   // Explore button
   ctx.save();ctx.shadowColor='rgba(37,99,235,.15)';ctx.shadowBlur=16;ctx.shadowOffsetY=5;roundRect(margin,btnY,btnW,btnH,28);ctx.fillStyle='#eff6ff';ctx.fill();ctx.restore();
   roundRect(margin,btnY,btnW,btnH,28);ctx.lineWidth=3;ctx.strokeStyle='#bfdbfe';ctx.stroke();
   ctx.fillStyle='#2563eb';ctx.font='900 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('◉  Explore',margin+btnW/2,btnY+btnH/2);
   // Buy Course button
   const bx=margin+btnW+gap;ctx.save();ctx.shadowColor='rgba(37,99,235,.24)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;roundRect(bx,btnY,btnW,btnH,28);const buyGrad=ctx.createLinearGradient(bx,btnY,bx+btnW,btnY+btnH);buyGrad.addColorStop(0,'#2563eb');buyGrad.addColorStop(1,'#1d4ed8');ctx.fillStyle=buyGrad;ctx.fill();ctx.restore();
   ctx.fillStyle='#ffffff';ctx.font='900 31px Arial';ctx.fillText('▦  Buy Course ₹'+price,bx+btnW/2,btnY+btnH/2);ctx.textAlign='left';ctx.textBaseline='alphabetic';

   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!blob){await shareCourseText(message,title);return;}
   const file=new File([blob],(title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'course')+'.png',{type:'image/png'});
   try{
     if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file],text:message})){
       // Share the PNG and the full caption in the SAME native share action.
       await navigator.share({title:title+' | Diploma Engineers',text:message,files:[file]});
       return;
     }
   }catch(e){if(e&&e.name==='AbortError')return;}
   // Unsupported file sharing: download the course poster PNG with Explore/Buy buttons, then open the caption in WhatsApp.
   const objectUrl=URL.createObjectURL(blob);const a=document.createElement('a');a.href=objectUrl;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),2000);
   shareCourseText(message,title,true);
 }
 async function shareCourseText(message,title,downloaded=false){
   const waUrl='https://wa.me/?text='+encodeURIComponent(message);
   // If image sharing is unsupported, open WhatsApp with the exact caption.
   // The downloaded PNG must be attached manually; browsers cannot attach it to a wa.me URL.
   if(downloaded){
     const go=confirm('Course PNG poster downloaded. Open WhatsApp with the course message?\n\nWhen WhatsApp opens, attach the downloaded PNG to send the image and message together.');
     if(go)window.open(waUrl,'_blank','noopener,noreferrer');
     return;
   }
   try{
     if(navigator.share){
       await navigator.share({title:title+' | Diploma Engineers',text:message});
       return;
     }
   }catch(e){if(e&&e.name==='AbortError')return;}
   try{
     if(navigator.clipboard&&window.isSecureContext){
       await navigator.clipboard.writeText(message);
       const go=confirm('Course message copied. Open WhatsApp to share it?');
       if(go)window.open(waUrl,'_blank','noopener,noreferrer');
       return;
     }
   }catch(e){}
   const go=confirm('Open WhatsApp with course details?');
   if(go)window.open(waUrl,'_blank','noopener,noreferrer');
   else window.prompt('Copy course details:',message);
 }
 $('deFcdPrice').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();makeCoursePoster(false);});
 $('deFcdShareText').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();makeCoursePoster(true);});
 document.addEventListener('click',async function(e){const btn=e.target.closest&&e.target.closest('[data-course-share]');if(!btn)return;e.preventDefault();e.stopPropagation();const id=String(btn.getAttribute('data-course-share')||'');if(!id)return;if(typeof window.openFirebaseCourseDetails==='function'){await window.openFirebaseCourseDetails(id);setTimeout(()=>makeCoursePoster(false),180);}},true);
 $('deFcdOpenContent').addEventListener('click',()=>openReaderFromDetail(activeId));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('show'))close();});
})();
