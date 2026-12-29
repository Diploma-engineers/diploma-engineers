

/* Embedded from js/admin-script-020.js */

(function(){
 const $=id=>document.getElementById(id);
 function setup(){
  const section=$('courseAdminSection'); if(!section||$('deCourseHub'))return;
  const shell=section.querySelector('.course-admin-shell .wrap')||section.querySelector('.course-admin-shell');
  const builder=$('courseBuilder'), detail=$('courseDetailPage'); if(!shell||!builder)return;
  const hub=document.createElement('section');hub.id='deCourseHub';hub.innerHTML=`
   <div class="de-course-hub-head"><div><span style="display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border-radius:999px;background:#dbeafe;color:#1d4ed8;font-size:10px;font-weight:900;letter-spacing:.06em"><i class="fa-solid fa-layer-group"></i> COURSE WORKSPACE</span><h2 style="margin-top:11px"><i class="fa-solid fa-graduation-cap"></i> Course Management</h2><p>Choose a workspace below. Add or edit courses, manage coupon codes, and manage Cashfree-verified student purchases from a separate page.</p></div></div>
   <div class="de-course-folder-grid">
    <button type="button" class="de-course-folder" data-de-course-page="approval"><span class="de-course-folder-icon"><i class="fa-solid fa-shield-halved"></i></span><strong>Verified Purchases</strong><small>View successful Cashfree payments, student/course details, pause access, or permanently block a purchase.</small><span class="de-folder-open">Open page <i class="fa-solid fa-arrow-right"></i></span></button>
    <button type="button" class="de-course-folder" data-de-course-page="coupon"><span class="de-course-folder-icon"><i class="fa-solid fa-ticket"></i></span><strong>Coupon Code Create</strong><small>Create or edit admin coupon codes, assign codes to profiles, and refresh saved coupons.</small><span class="de-folder-open">Open page <i class="fa-solid fa-arrow-right"></i></span></button>
    <button type="button" class="de-course-folder" data-de-course-page="create"><span class="de-course-folder-icon"><i class="fa-solid fa-folder-plus"></i></span><strong>Course Create</strong><small>Add a new course, edit existing course details, upload content, attach saved coupons, and publish courses directly without a separate approval step.</small><span class="de-folder-open">Open page <i class="fa-solid fa-arrow-right"></i></span></button>
    <button type="button" class="de-course-folder" data-de-course-page="earning"><span class="de-course-folder-icon"><i class="fa-solid fa-file-circle-check"></i></span><strong>Earning Management</strong><small>Manage student withdrawal payment approvals and verify submitted earning PDFs.</small><span class="de-folder-open">Open page <i class="fa-solid fa-arrow-right"></i></span></button>
   </div>`;
  shell.insertBefore(hub,shell.firstChild);

  // Move the Cashfree verified-purchase audit UI into its own page so its IDs and live listeners keep working.
  const approvalPage=document.createElement('section');approvalPage.id='deCourseApprovalPage';approvalPage.hidden=true;
  const approvalHead=$('refreshBtn')?.closest('.top');
  if(approvalHead){let n=approvalHead;while(n){const next=n.nextElementSibling;approvalPage.appendChild(n);if(n.id==='list')break;n=next;}}
  if(approvalPage.children.length){const back=document.createElement('button');back.type='button';back.className='de-course-page-back';back.innerHTML='<i class="fa-solid fa-arrow-left"></i> Back to Course Workspace';back.addEventListener('click',()=>show('home'));approvalPage.insertBefore(back,approvalPage.firstChild);shell.insertBefore(approvalPage,hub.nextSibling);}

  // Existing standalone coupon manager is created by the coupon setup script; wait for it and then wrap it.
  let couponPage=null;
  function ensureCouponPage(){
   const managerSection=$('deStandaloneCouponManagement');if(!managerSection)return false;
   // Never leave the coupon manager visible on the Course Workspace/home page.
   if(currentPage!=='coupon') managerSection.style.display='none';
   // If the coupon manager was initialized after the course form was wrapped, move it back to the section root first.
   if(createPage.contains(managerSection))shell.insertBefore(managerSection,createPage);
   if(!couponPage){couponPage=document.createElement('section');couponPage.id='deCourseCouponPage';couponPage.hidden=true;const back=document.createElement('button');back.type='button';back.className='de-course-page-back';back.innerHTML='<i class="fa-solid fa-arrow-left"></i> Back to Course Workspace';back.addEventListener('click',()=>show('home'));couponPage.appendChild(back);managerSection.parentNode.insertBefore(couponPage,managerSection);couponPage.appendChild(managerSection);}
   return true;
  }
  // Wrap the course builder while preserving its IDs and Firebase logic.
  const createPage=document.createElement('section');createPage.id='deCourseCreatePage';createPage.hidden=true;
  const createBack=document.createElement('button');createBack.type='button';createBack.className='de-course-page-back';createBack.innerHTML='<i class="fa-solid fa-arrow-left"></i> Back to Course Workspace';createBack.addEventListener('click',()=>show('home'));createPage.appendChild(createBack);
  builder.parentNode.insertBefore(createPage,builder);createPage.appendChild(builder);
  if(detail){createPage.appendChild(detail);}
  // Dedicated Earning PDF review page. Reads submissions from the Student project.
  const earningDb=window.studentDb,earningAuth=window.studentAuth,eGet=window.__couponFirebase?.get,eRef=window.__couponFirebase?.ref,eUpdate=window.__adminFirebaseMain?.update,eOnValue=window.__adminFirebaseMain?.onValue;
  const earningPage=document.createElement('section');earningPage.id='deCourseEarningPage';earningPage.hidden=true;
  earningPage.innerHTML=`
   <button type="button" class="de-course-page-back" data-earning-back><i class="fa-solid fa-arrow-left"></i> Back to Course Workspace</button>
   <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:8px 0 16px"><div><h2 style="margin:0;color:#1d4ed8"><i class="fa-solid fa-wallet"></i> Earning Management</h2><p style="margin:6px 0 0;color:#64748b;font-size:13px">Payment Approval और PDF Verification को अलग-अलग manage करें।</p></div><button type="button" id="deEarningAdminRefresh" class="course-builder-btn secondary"><i class="fa-solid fa-rotate"></i> Refresh</button></div>
   <div class="de-earning-section-switch" role="tablist" aria-label="Earning management sections">
    <button type="button" class="active" data-earning-section="payment" role="tab" aria-selected="true"><i class="fa-solid fa-money-bill-transfer"></i> Gift Claims <span id="deEarningPaymentTabCount">0</span></button>
    <button type="button" data-earning-section="pdf" role="tab" aria-selected="false"><i class="fa-solid fa-file-circle-check"></i> PDF Verification</button>
   </div>
   <section id="deEarningPaymentSection" data-earning-panel="payment">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 14px"><div><h3 style="margin:0;color:#0f172a"><i class="fa-solid fa-gift"></i> Student Gift Claim Requests</h3><p style="margin:5px 0 0;color:#64748b;font-size:12px">Campus Admin, T-Shirt, Bottle और Surprise Gift की requests यहाँ verify करें।</p></div><span id="deGiftClaimPendingCount" style="background:#fff7ed;color:#9a3412;border-radius:30px;padding:7px 11px;font-size:12px;font-weight:900">0 Pending</span></div>
    <div class="de-earning-admin-stats"><div><small>Total Gift Claims</small><b id="deGiftClaimTotal">0</b></div><div><small>Pending</small><b id="deGiftClaimPending">0</b></div><div><small>Verified</small><b id="deGiftClaimVerified">0</b></div><div><small>Students</small><b id="deGiftClaimStudents">0</b></div></div>
    <div class="de-earning-admin-tabs"><button class="active" data-gift-filter="pending">Pending</button><button data-gift-filter="verified">Verified</button><button data-gift-filter="all">All Claims</button></div>
    <div id="deGiftClaimMessage" style="padding:10px 12px;border-radius:10px;background:#eff6ff;color:#1e40af;font-size:12px;margin:12px 0">Loading gift claims…</div><div id="deGiftClaimList" style="display:grid;gap:10px"><p>Loading gift claims…</p></div>
   </section>
   <section id="deEarningPdfSection" data-earning-panel="pdf" hidden>
    <section class="de-student-earnings" aria-label="Student earnings">
     <div class="de-student-earnings-head"><div><span class="de-student-earnings-kicker">VERIFIED PDF CONTRIBUTIONS</span><h3><i class="fa-solid fa-users"></i> Student Earnings</h3><p>Verified PDFs के आधार पर प्रत्येक छात्र की कुल कमाई</p></div><span class="de-student-live"><i class="fa-solid fa-circle"></i> Live</span></div>
     <div id="deStudentEarningsSummary" class="de-student-earnings-summary">Loading verified student earnings…</div>
     <div id="deStudentEarningsSlider" class="de-student-earnings-slider"><p class="de-student-earnings-empty">Verified students यहाँ दिखाई देंगे।</p></div>
    </section>
    <div class="de-earning-admin-stats"><div><small>Total PDFs</small><b id="deEarningAdminTotal">0</b></div><div><small>Pending</small><b id="deEarningAdminPending">0</b></div><div><small>Verified</small><b id="deEarningAdminVerified">0</b></div><div><small>Rejected</small><b id="deEarningAdminRejected">0</b></div></div>
    <div class="de-earning-admin-tabs"><button class="active" data-earning-filter="pending">Pending</button><button data-earning-filter="verified">Verified</button><button data-earning-filter="rejected">Rejected</button><button data-earning-filter="all">All</button></div>
    <div id="deEarningAdminMessage" style="padding:10px 12px;border-radius:10px;background:#eff6ff;color:#1e40af;font-size:12px;margin:12px 0">Loading submissions…</div>
    <div id="deEarningAdminList" class="de-earning-admin-list"><p style="color:#64748b">No submissions loaded.</p></div>
   </section>
   <div id="deStudentEarningModal" class="de-student-modal" hidden role="dialog" aria-modal="true" aria-labelledby="deStudentModalName">
    <div class="de-student-modal-backdrop" data-student-modal-close></div>
    <article class="de-student-modal-card">
     <button type="button" class="de-student-modal-close" data-student-modal-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
     <div id="deStudentModalContent"></div>
    </article>
   </div>`;
  shell.insertBefore(earningPage,hub.nextSibling);
  let earningRows={},earningFilter='pending',earningListener=null,withdrawalRows={},withdrawalListener=null,giftClaimRows={},giftClaimFilter='pending',giftClaimListener=null;
  const studentProfileCache={};
  const eEsc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function earningAdminAllowed(){
   const u=earningAuth?.currentUser;
   return !!u && String(u.email||'').toLowerCase()==='astar22072006@gmail.com';
  }
  function studentInitials(name){
   return String(name||'Student').trim().split(/\s+/).filter(Boolean).slice(0,2).map(v=>v[0]).join('').toUpperCase()||'ST';
  }
  function earningAmount(row){
   const value=Number(row.earnedAmount);
   return Number.isFinite(value)&&row.earnedAmount!==null&&row.earnedAmount!==''?Math.max(0,value):Math.max(1,Math.ceil(Number(row.pages||0)/5));
  }
  async function getStudentProfile(uid){
   if(studentProfileCache[uid])return studentProfileCache[uid];
   studentProfileCache[uid]=eGet(eRef(earningDb,'users/'+uid)).then(snap=>snap.exists()?(snap.val()||{}):{}).catch(()=>({}));
   return studentProfileCache[uid];
  }
  async function renderStudentEarnings(){
   const slider=$('deStudentEarningsSlider'),summary=$('deStudentEarningsSummary');
   if(!slider||!summary)return;
   const verified=Object.values(earningRows||{}).filter(x=>String(x.status||'pending').toLowerCase()==='verified');
   const grouped={};
   verified.forEach(x=>{
    const uid=String(x.uid||'').trim();if(!uid)return;
    if(!grouped[uid])grouped[uid]={uid,rows:[],total:0,name:'',branch:'',mobile:'',photo:'',upi:''};
    grouped[uid].rows.push(x);grouped[uid].total+=earningAmount(x);
    grouped[uid].name=grouped[uid].name||x.studentName||x.name||'Student';
    grouped[uid].branch=grouped[uid].branch||x.branch||x.branchName||'Not provided';
   });
   const withdrawals=[];
   Object.entries(withdrawalRows||{}).forEach(([uid,items])=>Object.entries(items||{}).forEach(([id,x])=>{if(x&&typeof x==='object')withdrawals.push({...x,uid:x.uid||uid,id:x.id||id});}));
   const uids=Object.keys(grouped);
   if(!uids.length){
    summary.innerHTML='<b>₹0</b><span>Verified student earning</span><small>अभी कोई verified PDF नहीं है।</small>';
    slider.innerHTML='<p class="de-student-earnings-empty">अभी कोई Verified Student उपलब्ध नहीं है।</p>';return;
   }
   const profileResults=await Promise.all(uids.map(async uid=>[uid,await getStudentProfile(uid)]));
   const profileMap=Object.fromEntries(profileResults);
   const students=uids.map(uid=>{
    const item=grouped[uid],profile=profileMap[uid]||{};
    const studentWithdrawals=withdrawals.filter(x=>x.uid===uid);
    const paid=studentWithdrawals.filter(x=>String(x.status||'').toLowerCase()==='paid').reduce((sum,x)=>sum+Math.max(0,Number(x.amount||0)),0);
    const latestUpi=[...studentWithdrawals].sort((a,b)=>Number(b.requestedAt||0)-Number(a.requestedAt||0)).find(x=>x.upiId)?.upiId||profile.upiId||profile.upi||profile.vpa||'Not provided';
    item.name=profile.name||profile.fullName||profile.studentName||item.name;
    item.branch=profile.branch||profile.branchName||item.branch;
    item.mobile=profile.mobileNumber||profile.mobile||profile.phoneNumber||profile.phone||profile.contactNumber||studentWithdrawals.find(x=>x.mobileNumber||x.mobile||x.phoneNumber||x.phone)?.mobileNumber||studentWithdrawals.find(x=>x.mobileNumber||x.mobile||x.phoneNumber||x.phone)?.mobile||studentWithdrawals.find(x=>x.phoneNumber||x.phone)?.phoneNumber||studentWithdrawals.find(x=>x.phone)?.phone||'Not provided';
    item.photo=profile.photoURL||profile.photoUrl||profile.profileImage||profile.photo||profile.avatar||'';
    item.upi=latestUpi;item.paid=paid;item.remaining=Math.max(0,item.total-paid);
    return item;
   }).sort((a,b)=>b.total-a.total);
   const grand=students.reduce((sum,x)=>sum+x.total,0);
   summary.innerHTML=`<div><b>₹${grand.toLocaleString('en-IN')}</b><span>Total verified earning</span></div><div><b>${students.length}</b><span>Verified students</span></div><div><b>${verified.length}</b><span>Verified PDFs</span></div>`;
   slider.innerHTML=students.map((x,i)=>{
    const avatar=x.photo?`<img src="${eEsc(x.photo)}" alt="${eEsc(x.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.textContent='${eEsc(studentInitials(x.name))}'">`:eEsc(studentInitials(x.name));
    return `<button type="button" class="de-student-earning-profile" data-student-earning-uid="${eEsc(x.uid)}">
     <span class="de-student-avatar">${avatar}</span><strong title="${eEsc(x.name)}">${eEsc(x.name)}</strong><small>${eEsc(x.branch)}</small><b>₹${x.total.toLocaleString('en-IN')}</b><em>${x.rows.length} Verified PDF${x.rows.length===1?'':'s'}</em>
    </button>`;
   }).join('');
   slider._students=students;
  }
  function openStudentEarningCard(uid){
   const student=$('deStudentEarningsSlider')?._students?.find(x=>x.uid===uid);if(!student)return;
   const modal=$('deStudentEarningModal'),content=$('deStudentModalContent');if(!modal||!content)return;
   const avatar=student.photo?`<img src="${eEsc(student.photo)}" alt="${eEsc(student.name)}" onerror="this.style.display='none'">`:eEsc(studentInitials(student.name));
   content.innerHTML=`<header class="de-student-modal-head"><span class="de-student-avatar large">${avatar}</span><div><h3 id="deStudentModalName">${eEsc(student.name)}</h3><p>${eEsc(student.branch)} · UID: ${eEsc(student.uid)}</p></div></header>
    <div class="de-student-detail-grid">
     <div><small>Student Name</small><b>${eEsc(student.name)}</b></div><div><small>Branch</small><b>${eEsc(student.branch)}</b></div>
     <div><small>Mobile Number</small><b>${eEsc(student.mobile)}</b></div><div><small>UPI ID</small><b>${eEsc(student.upi)}</b></div>
     <div><small>Verified PDFs</small><b>${student.rows.length}</b></div><div><small>Total Earning</small><b>₹${student.total.toLocaleString('en-IN')}</b></div>
     <div><small>Already Paid</small><b>₹${student.paid.toLocaleString('en-IN')}</b></div><div class="remaining"><small>Remaining</small><b>₹${student.remaining.toLocaleString('en-IN')}</b></div>
    </div><h4 class="de-student-pdf-title">Verified PDF History</h4><div class="de-student-pdf-list">${student.rows.map(x=>`<div><span>${eEsc(x.fileName||x.subject||'PDF Submission')}</span><b>₹${earningAmount(x).toLocaleString('en-IN')}</b></div>`).join('')}</div>`;
   modal.hidden=false;document.body.classList.add('de-student-modal-open');
  }
  function renderEarningAdmin(){
   const rows=Object.values(earningRows).sort((a,b)=>Number(b.uploadedAt||b.createdAt||0)-Number(a.uploadedAt||a.createdAt||0));
   const count=k=>rows.filter(x=>String(x.status||'pending').toLowerCase()===k).length;
   $('deEarningAdminTotal').textContent=rows.length;$('deEarningAdminPending').textContent=count('pending');$('deEarningAdminVerified').textContent=count('verified');$('deEarningAdminRejected').textContent=count('rejected');
   const shown=earningFilter==='all'?rows:rows.filter(x=>String(x.status||'pending').toLowerCase()===earningFilter);
   $('deEarningAdminList').innerHTML=shown.length?shown.map(x=>{
    const status=String(x.status||'pending').toLowerCase(),pages=Number(x.pages||0),amount=Number(x.earnedAmount??Math.max(1,Math.ceil(pages/5)));
    const fileLink=x.driveUrl||x.webViewLink||x.fileUrl||('https://drive.google.com/drive/u/0/search?q='+encodeURIComponent(x.fileName||''));
    const subjectName=String(x.subject||x.fileName||'Student PDF');
    const branchName=String(x.branch||x.branchName||'Not provided');
    const semesterName=String(x.semester||'Not provided');
    const categoryName=String(x.category||x.materialType||x.materialCategory||'Notes');
    const studentName=String(x.studentName||x.name||'Student');
    return `<article class="de-earning-admin-card"><div class="de-earning-admin-cardhead"><div><b><i class="fa-solid fa-file-pdf" style="color:#dc2626;margin-right:6px"></i>${eEsc(x.fileName||'PDF Submission')}</b><small>Uploaded by: ${eEsc(studentName)} · ${x.uploadedAt?new Date(Number(x.uploadedAt)).toLocaleString():'Upload time unavailable'}</small></div><span class="de-earning-admin-status ${status}">${eEsc(status.toUpperCase())}</span></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin:12px 0"><div style="padding:11px;border:1px solid #dbeafe;background:#eff6ff;border-radius:11px"><small style="display:block;color:#1d4ed8;font-size:10px;font-weight:900;text-transform:uppercase">Student Name</small><b style="display:block;color:#172554;font-size:14px;overflow-wrap:anywhere">${eEsc(studentName)}</b></div><div style="padding:11px;border:1px solid #dbeafe;background:#eff6ff;border-radius:11px"><small style="display:block;color:#1d4ed8;font-size:10px;font-weight:900;text-transform:uppercase">Branch</small><b style="display:block;color:#172554;font-size:14px;overflow-wrap:anywhere">${eEsc(branchName)}</b></div><div style="padding:11px;border:1px solid #dbeafe;background:#eff6ff;border-radius:11px"><small style="display:block;color:#1d4ed8;font-size:10px;font-weight:900;text-transform:uppercase">Semester</small><b style="display:block;color:#172554;font-size:14px">Semester ${eEsc(semesterName)}</b></div><div style="padding:11px;border:1px solid #dbeafe;background:#eff6ff;border-radius:11px"><small style="display:block;color:#1d4ed8;font-size:10px;font-weight:900;text-transform:uppercase">Subject</small><b style="display:block;color:#172554;font-size:14px;overflow-wrap:anywhere">${eEsc(subjectName)}</b></div><div style="padding:11px;border:1px solid #fed7aa;background:#fff7ed;border-radius:11px"><small style="display:block;color:#9a3412;font-size:10px;font-weight:900;text-transform:uppercase">Category</small><b style="display:block;color:#7c2d12;font-size:14px">${eEsc(categoryName)}</b></div></div>
    <div class="de-earning-admin-meta"><span>${pages} original pages</span><span>Potential earning: ₹${amount}</span><span>PDF: ${eEsc(x.fileName||'PDF file')}</span><span>Upload time: ${x.uploadedAt?new Date(Number(x.uploadedAt)).toLocaleString():'-'}</span>${x.subjectCustom===true||x.subjectCustom==='true'?'<span style="color:#7c3aed;font-weight:800">New Subject · Other</span>':''}</div>
    <div class="de-earning-admin-actions"><a href="${eEsc(fileLink)}" target="_blank" rel="noopener"><i class="fa-solid fa-file-pdf"></i> View PDF</a>${status==='pending'?`<button type="button" data-earning-verify="${eEsc(x.uid)}|${eEsc(x.id)}"><i class="fa-solid fa-check"></i> Verify & Approve</button><button type="button" data-earning-reject="${eEsc(x.uid)}|${eEsc(x.id)}"><i class="fa-solid fa-xmark"></i> Reject</button>`:''}${status==='verified'?`<button type="button" data-earning-study-toggle="${eEsc(x.uid)}|${eEsc(x.id)}" class="${x.studyMaterialId?'':'study-upload-action'}"><i class="fa-solid ${x.studyMaterialId?'fa-cloud-arrow-down':'fa-cloud-arrow-up'}"></i> ${x.studyMaterialId?'Unupload from Study Material':'Upload to Study Material'}</button><button type="button" data-earning-delete="${eEsc(x.uid)}|${eEsc(x.id)}" style="background:#fee2e2!important;color:#b91c1c!important;border:1px solid #fecaca!important"><i class="fa-solid fa-trash"></i> Delete Verified</button>`:''}</div>
    ${status==='rejected'?`<p class="de-earning-admin-reason">Rejection reason: ${eEsc(x.rejectionMessage||'No reason entered')}</p>`:''}</article>`;
   }).join(''):'<div class="de-earning-admin-empty">No '+eEsc(earningFilter)+' PDF submissions found.</div>';
  }
  function renderEarningWithdrawals(){
   const rows=[];Object.entries(withdrawalRows||{}).forEach(([uid,items])=>Object.entries(items||{}).forEach(([id,x])=>{if(x&&typeof x==='object')rows.push({...x,uid:x.uid||uid,id:x.id||id});}));
   rows.sort((a,b)=>Number(b.requestedAt||0)-Number(a.requestedAt||0));
   const pending=rows.filter(x=>String(x.status||'pending').toLowerCase()==='pending');
   $('deEarningWithdrawalPendingCount').textContent=pending.length+' Pending';
   const paymentTabCount=$('deEarningPaymentTabCount');if(paymentTabCount)paymentTabCount.textContent=String(pending.length);
   $('deEarningWithdrawalList').innerHTML=rows.length?rows.map(x=>{const paid=String(x.status||'pending').toLowerCase()==='paid';return `<article style="border:1px solid ${paid?'#bbf7d0':'#fed7aa'};background:${paid?'#f0fdf4':'#fff'};border-radius:14px;padding:14px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b style="color:#0f172a">${eEsc(x.studentName||'Student')}</b><div style="font-size:11px;color:#64748b;margin-top:4px">${eEsc(x.email||'')} · UID: ${eEsc(x.uid)}</div></div><span style="font-size:10px;font-weight:900;padding:5px 9px;border-radius:30px;background:${paid?'#dcfce7':'#ffedd5'};color:${paid?'#166534':'#9a3412'}">${paid?'PAID':'PENDING'}</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:12px"><div style="padding:9px;background:#f8fafc;border-radius:9px"><small style="display:block;color:#64748b">Amount</small><b style="font-size:20px;color:#15803d">₹${Number(x.amount||0)}</b></div><div style="padding:9px;background:#f8fafc;border-radius:9px"><small style="display:block;color:#64748b">UPI ID</small><b style="overflow-wrap:anywhere">${eEsc(x.upiId||'Not provided')}</b></div><div style="padding:9px;background:#f8fafc;border-radius:9px"><small style="display:block;color:#64748b">Requested</small><b>${x.requestedAt?new Date(Number(x.requestedAt)).toLocaleString():'-'}</b></div></div>${paid?`<p style="margin:10px 0 0;color:#166534;font-size:12px">Paid on ${x.paidAt?new Date(Number(x.paidAt)).toLocaleString():'-'} · Admin: ${eEsc(x.paidBy||'-')}</p>`:`<button type="button" data-earning-withdraw-paid="${eEsc(x.uid)}|${eEsc(x.id)}" style="margin-top:12px;border:0;border-radius:10px;background:#15803d;color:#fff;padding:11px 14px;font-weight:900"><i class="fa-solid fa-check-double"></i> Mark Paid (after UPI transfer)</button>`}</article>`;}).join(''):'<div style="padding:20px;text-align:center;color:#64748b;border:1px dashed #cbd5e1;border-radius:12px">No withdrawal requests yet.</div>';
  }
  async function markEarningWithdrawalPaid(uid,id,btn){
   if(!earningAdminAllowed())throw new Error('Founder access required.');
   if(!confirm('क्या आपने इस छात्र को UPI पर payment सफलतापूर्वक भेज दिया है? केवल Yes के बाद request Paid mark होगी और student का available earning balance घटेगा।'))return;
   btn.disabled=true;try{await eUpdate(eRef(earningDb,`earningWithdrawals/${uid}/${id}`),{status:'paid',paidAt:Date.now(),paidBy:earningAuth.currentUser.uid});}catch(err){alert('Payment status update failed: '+(err.message||err));}finally{btn.disabled=false;}
  }
  function renderGiftClaimRequests(){
   const rows=[];Object.entries(giftClaimRows||{}).forEach(([uid,levels])=>Object.entries(levels||{}).forEach(([level,x])=>{if(x&&typeof x==='object')rows.push({...x,uid:x.uid||uid,level:Number(x.level||level)});}));
   rows.sort((a,b)=>Number(b.createdAt||b.submittedAt||0)-Number(a.createdAt||a.submittedAt||0));
   const statusOf=x=>String(x.status||x.claimStatus||'submitted').toLowerCase(),verified=rows.filter(x=>['verified','approved'].includes(statusOf(x))),pending=rows.filter(x=>!['verified','approved'].includes(statusOf(x)));
   $('deGiftClaimTotal').textContent=rows.length;$('deGiftClaimPending').textContent=pending.length;$('deGiftClaimVerified').textContent=verified.length;$('deGiftClaimStudents').textContent=new Set(rows.map(x=>x.uid)).size;$('deGiftClaimPendingCount').textContent=pending.length+' Pending';$('deEarningPaymentTabCount').textContent=pending.length;
   const shown=giftClaimFilter==='all'?rows:giftClaimFilter==='verified'?verified:pending;
   $('deGiftClaimList').innerHTML=shown.length?shown.map(x=>{const ok=['verified','approved'].includes(statusOf(x)),d=x.details||{},campus=/campus admin/i.test(x.giftName||'');const fields=Object.entries(d).map(([k,v])=>`<div style="padding:9px;background:#f8fafc;border-radius:9px"><small style="display:block;color:#64748b;text-transform:capitalize">${eEsc(k.replace(/([A-Z])/g,' $1'))}</small><b style="overflow-wrap:anywhere">${eEsc(v)}</b></div>`).join('');return `<article style="border:1px solid ${ok?'#bbf7d0':'#fed7aa'};background:white;border-radius:14px;padding:14px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b>${eEsc(d.fullName||d.name||x.studentName||'Student')}</b><div style="font-size:11px;color:#64748b">${eEsc(x.studentEmail||x.email||'')} · UID: ${eEsc(x.uid)}</div></div><b style="color:${ok?'#15803d':'#b45309'}">${ok?'VERIFIED':'PENDING'}</b></div><div style="margin:12px 0;padding:10px;background:#eff6ff;border-radius:10px"><b>${eEsc(x.giftName||'Gift')} · Level ${x.level}</b><small style="display:block;color:#64748b">${campus?'Campus Admin Form':'Delivery Details'} · ${x.createdAt?new Date(Number(x.createdAt)).toLocaleString('en-IN'):'Date unavailable'}</small></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">${fields}</div>${ok?`<p style="color:#15803d;font-weight:800;margin-top:10px">✓ Verified ${x.verifiedAt?'· '+new Date(Number(x.verifiedAt)).toLocaleString('en-IN'):''}</p>`:`<button type="button" data-gift-verify="${eEsc(x.uid)}|${x.level}" style="margin-top:12px;border:0;border-radius:10px;background:#15803d;color:white;padding:11px 15px;font-weight:900">Verify Gift Claim</button>`}</article>`;}).join(''):`<div style="padding:20px;text-align:center;color:#64748b">No ${giftClaimFilter} gift claims found.</div>`;
  }
  async function verifyGiftClaim(uid,level,btn){if(!earningAdminAllowed())throw new Error('Founder access required.');if(!confirm('Verify this gift claim? Student App will show VERIFIED / CLAIMED.'))return;btn.disabled=true;try{await eUpdate(eRef(earningDb,`giftClaims/${uid}/${level}`),{status:'Verified',claimStatus:'verified',verified:true,verifiedAt:Date.now(),verifiedBy:earningAuth.currentUser.uid});}finally{btn.disabled=false;}}
  async function loadEarningAdmin(){
   if(!earningAdminAllowed()){$('deEarningAdminMessage').textContent='Access denied: sign in with the Founder account in the Student Firebase project.';return;}
   try{
    const access=await eGet(eRef(earningDb,'adminAccess/'+earningAuth.currentUser.uid));
    if(!access.exists()||access.val()?.enabled===false||['disabled','deactivated','inactive'].includes(String(access.val()?.status||'active').toLowerCase())){$('deEarningAdminMessage').textContent='Founder access is not active in diploma-app-9a378 /adminAccess.';return;}
    if(earningListener){earningListener();earningListener=null;}
    earningListener=eOnValue(eRef(earningDb,'earningSubmissions'),snap=>{
     earningRows={};Object.entries(snap.val()||{}).forEach(([uid,items])=>Object.entries(items||{}).forEach(([id,x])=>{if(x&&typeof x==='object')earningRows[id]={...x,uid:x.uid||uid,id:x.id||id};}));
     $('deEarningAdminMessage').textContent='Live submissions loaded from diploma-app-9a378.';renderEarningAdmin();renderStudentEarnings();
    },err=>{$('deEarningAdminMessage').textContent='Could not read submissions: '+(err.message||err)+' — check Earning Rules in diploma-app-9a378.';});
    if(giftClaimListener){giftClaimListener();giftClaimListener=null;}
    giftClaimListener=eOnValue(eRef(earningDb,'giftClaims'),snap=>{giftClaimRows=snap.val()||{};$('deGiftClaimMessage').textContent='Live Gift Claims loaded from diploma-app-9a378 /giftClaims.';renderGiftClaimRequests();},err=>{$('deGiftClaimMessage').textContent='Gift Claims read permission error: '+(err.message||err)+' — Firebase Rules में Admin read access दें।';});
   }catch(err){$('deEarningAdminMessage').textContent='Unable to load: '+(err.message||err);}
  }
  async function updateEarningStatus(uid,id,status,reason=''){
   if(!earningAdminAllowed())throw new Error('Founder access required.');
   await eUpdate(eRef(earningDb,`earningSubmissions/${uid}/${id}`),status==='verified'?{status:'verified',verifiedAt:Date.now(),verifiedBy:earningAuth.currentUser.uid,rejectionMessage:''}:{status:'rejected',rejectedAt:Date.now(),rejectedBy:earningAuth.currentUser.uid,rejectionMessage:reason});
  }
  // Publish a verified student PDF into the existing Branch Material library.
  // The submission stores the created material ID so the same button can unpublish it.
  async function toggleEarningStudyMaterial(uid,id,btn,autoPublish=false){
   if(!earningAdminAllowed())throw new Error('Founder access required.');
   // Study Material lives in the Admin Panel Firebase project, not the Student Earning project.
   // Use the explicitly exposed modular Firebase helpers so this handler never depends on
   // out-of-scope globals such as set(), get(), ref(), or db.
   const adminFb=window.__adminFirebaseMain,adminDb=window.db;
   if(!adminFb?.ref||!adminFb?.get||!adminFb?.set||!adminDb)throw new Error('Admin Panel Firebase is not ready. Please refresh and try again.');
   const submissionRef=eRef(earningDb,`earningSubmissions/${uid}/${id}`);
   const snap=await eGet(submissionRef);
   if(!snap.exists())throw new Error('Student PDF submission was not found.');
   const x=snap.val()||{};
   if(String(x.status||'').toLowerCase()!=='verified')throw new Error('Only verified PDFs can be uploaded to Study Material.');
   const existingId=String(x.studyMaterialId||'').trim();
   if(existingId){
    if(!autoPublish&&!confirm('इस PDF को Study Material से Unupload करना है?'))return;
    btn.disabled=true;
    try{
     await adminFb.set(adminFb.ref(adminDb,'branchMaterials/'+existingId),null);
     await eUpdate(submissionRef,{studyMaterialId:null,studyMaterialUploaded:false,studyMaterialUnuploadedAt:Date.now(),studyMaterialUnuploadedBy:earningAuth.currentUser.uid});
     const check=await adminFb.get(adminFb.ref(adminDb,'branchMaterials/'+existingId));
     if(check.exists())throw new Error('Unupload verify failed: material still exists in Branch Material.');
    }finally{btn.disabled=false;}
    return;
   }
   const branch=String(x.branch||x.branchName||'').trim();
   const semester=String(x.semester||'').trim();
   const subject=String(x.subject||x.title||x.fileName||'Student PDF').trim();
   const pdfUrl=String(x.driveUrl||x.webViewLink||x.fileUrl||x.pdfUrl||x.pdfLink||x.url||'').trim();
   if(!branch||!semester||!subject)throw new Error('Student upload में Branch, Semester या Subject की जानकारी नहीं है.');
   if(!pdfUrl||!/^https?:\/\//i.test(pdfUrl))throw new Error('Student PDF का valid public link नहीं मिला.');
   // The student Earning form's selected category is stored in x.category.
   // Preserve that exact category so the PDF appears only in its selected tab.
   const rawType=String(x.category||x.materialType||x.materialCategory||x.pdfCategory||x.documentCategory||x.categoryType||x.type||'Notes').trim().toLowerCase();
   const materialType=/practical|pra\.?\s*file/.test(rawType)?'Practical File':/book/.test(rawType)?'Book':/question|important|imp\.?\s*que/.test(rawType)?'Question Bank':'Notes';
   const safeId=('student_'+uid+'_'+id).replace(/[.#$\[\]/]/g,'_');
   if(!autoPublish&&!confirm(`इस PDF को ${branch} → Semester ${semester} → ${subject} → ${materialType} में Publish करना है?`))return;
   // If student selected "Other", register the new subject in the Admin syllabus first.
   if(x.subjectCustom===true || x.subjectCustom==='true'){
    const catalogRef=adminFb.ref(adminDb,'branchSubjectMaster/newCatalog');
    const catalogSnap=await adminFb.get(catalogRef);
    const catalog=catalogSnap.exists()?(catalogSnap.val()||{}):{};
    const normBranch=v=>String(v||'').trim().toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const target=normBranch(branch);
    const entry=Object.entries(catalog).find(([key,val])=>{
      const n=normBranch(val?.name||key);
      return n===target || (target.includes('computer science') && n.includes('computer science'));
    });
    if(!entry)throw new Error('इस Branch का Subject Syllabus record नहीं मिला। Admin Panel में पहले Branch syllabus बनाएं।');
    const [catalogKey,branchData]=entry;
    const semKey=String(Number(semester));
    const current=Array.isArray(branchData.semesters?.[semKey])?branchData.semesters[semKey]:[];
    if(!current.some(v=>normBranch(v)===normBranch(subject))){
      const updated=[...current,subject];
      await adminFb.set(adminFb.ref(adminDb,`branchSubjectMaster/newCatalog/${catalogKey}/semesters/${semKey}`),updated);
      const verifySubject=await adminFb.get(adminFb.ref(adminDb,`branchSubjectMaster/newCatalog/${catalogKey}/semesters/${semKey}`));
      if(!verifySubject.exists() || !(verifySubject.val()||[]).some(v=>normBranch(v)===normBranch(subject)))
        throw new Error('नया Subject syllabus में save नहीं हो सका। PDF publish नहीं की गई।');
    }
   }
   btn.disabled=true;
   try{
    const now=Date.now();
    const material={
     id:safeId,
     title:subject,
     branch,
     branchName:branch,
     category:branch,
     materialType,
     materialCategory:materialType,
     semester,
     subject,
     pdfUrl,
     pdfLink:pdfUrl,
     fileUrl:pdfUrl,
     downloadUrl:pdfUrl,
     fileName:String(x.fileName||`${subject}.pdf`),
     contentType:'application/pdf',
     sourceType:'student-earning-pdf',
     sourceSubmissionId:id,
     sourceStudentUid:uid,
     studentName:String(x.studentName||x.name||'Student'),
     status:'published',
     createdAt:now,
     updatedAt:now,
     createdBy:earningAuth.currentUser.uid,
     createdByEmail:earningAuth.currentUser.email||'',
     updatedBy:earningAuth.currentUser.uid,
     studentUploaded:true,
     verifiedSubmission:true
    };
    await adminFb.set(adminFb.ref(adminDb,'branchMaterials/'+safeId),material);
    const verify=await adminFb.get(adminFb.ref(adminDb,'branchMaterials/'+safeId));
    const saved=verify.exists()?(verify.val()||{}):{};
    if(!verify.exists()||String(saved.pdfUrl||saved.pdfLink||saved.fileUrl||'')!==pdfUrl||
       String(saved.branch||saved.branchName||'').trim()!==branch||
       String(saved.semester||'').trim()!==semester||
       String(saved.subject||saved.title||'').trim()!==subject||
       String(saved.materialType||saved.materialCategory||'').trim()!==materialType){
     throw new Error('Branch Material publish could not be verified with the selected Branch/Semester/Subject/Category.');
    }
    await eUpdate(submissionRef,{studyMaterialId:safeId,studyMaterialUploaded:true,studyMaterialUploadedAt:now,studyMaterialUploadedBy:earningAuth.currentUser.uid});
   }finally{btn.disabled=false;}
  }
  // Permanently remove a verified submission and its published Branch Material copy.
  // This does not write to earningWithdrawals or any wallet/balance node.
  async function deleteVerifiedEarningSubmission(uid,id,btn){
   if(!earningAdminAllowed())throw new Error('Founder access required.');
   const adminFb=window.__adminFirebaseMain,adminDb=window.db;
   if(!adminFb?.ref||!adminFb?.get||!adminFb?.set||!adminDb)throw new Error('Admin Panel Firebase is not ready. Please refresh and try again.');
   if(typeof eRef!=='function'||typeof eGet!=='function')throw new Error('Student Earning Firebase is not ready.');
   const submissionRef=eRef(earningDb,`earningSubmissions/${uid}/${id}`);
   const snap=await eGet(submissionRef);
   if(!snap.exists())throw new Error('Student PDF submission was not found.');
   const x=snap.val()||{};
   if(String(x.status||'').toLowerCase()!=='verified')throw new Error('Only verified submissions can be deleted here.');
   const materialId=String(x.studyMaterialId||('student_'+uid+'_'+id).replace(/[.#$\/\[\]]/g,'_')).trim();
   const studentName=String(x.studentName||x.name||'Student');
   if(!confirm(`"${studentName}" की verified PDF को Firebase से permanently delete करना है?\n\n• Branch Material से प्रकाशित PDF भी हटेगी\n• Student की earning/withdrawal entries को सीधे edit नहीं किया जाएगा\n• Branch, Semester, Subject और Category दोबारा upload के लिए उपलब्ध हो सकेंगे\n\nयह action वापस नहीं होगा।`))return;
   btn.disabled=true;
   try{
    // Remove the app-visible published material first, if it exists.
    const materialRef=adminFb.ref(adminDb,'branchMaterials/'+materialId);
    const materialSnap=await adminFb.get(materialRef);
    if(materialSnap.exists()){
     const material=materialSnap.val()||{};
     if(String(material.sourceStudentUid||'')!==String(uid)||String(material.sourceSubmissionId||'')!==String(id)){
      throw new Error('Linked Branch Material ownership mismatch. Nothing was deleted.');
     }
     await adminFb.set(materialRef,null);
     const materialCheck=await adminFb.get(materialRef);
     if(materialCheck.exists())throw new Error('Branch Material delete could not be verified.');
    }
    // Delete only this submission record. No wallet, withdrawal or payment record is touched.
    const studentFb=window.__adminFirebaseMain;
    await studentFb.set(submissionRef,null);
    const submissionCheck=await eGet(submissionRef);
    if(submissionCheck.exists())throw new Error('Student submission delete could not be verified.');
   }finally{btn.disabled=false;}
  }
  earningPage.addEventListener('click',async e=>{
   if(e.target.closest('[data-student-modal-close]')){const modal=$('deStudentEarningModal');if(modal)modal.hidden=true;document.body.classList.remove('de-student-modal-open');return;}
   const studentCard=e.target.closest('[data-student-earning-uid]');if(studentCard){openStudentEarningCard(studentCard.dataset.studentEarningUid);return;}
   if(e.target.closest('[data-earning-back]')){show('home');return;}
   if(e.target.closest('#deEarningAdminRefresh')){loadEarningAdmin();return;}
   const sectionTab=e.target.closest('[data-earning-section]');if(sectionTab){const target=sectionTab.dataset.earningSection;earningPage.querySelectorAll('[data-earning-section]').forEach(b=>{const active=b===sectionTab;b.classList.toggle('active',active);b.setAttribute('aria-selected',active?'true':'false');});earningPage.querySelectorAll('[data-earning-panel]').forEach(panel=>panel.hidden=panel.dataset.earningPanel!==target);return;}
   const tab=e.target.closest('[data-earning-filter]');if(tab){earningFilter=tab.dataset.earningFilter;earningPage.querySelectorAll('[data-earning-filter]').forEach(b=>b.classList.toggle('active',b===tab));renderEarningAdmin();return;}
   const vb=e.target.closest('[data-earning-verify]');if(vb){const [uid,id]=vb.dataset.earningVerify.split('|');if(!confirm('Approve this PDF, add the earning, and automatically publish it to the selected Branch → Semester → Subject → Category?'))return;vb.disabled=true;try{await updateEarningStatus(uid,id,'verified');await toggleEarningStudyMaterial(uid,id,vb,true);alert('PDF verified and automatically published to Study Material successfully.');loadEarningAdmin();}catch(err){alert('Verification/Publish failed: '+(err.message||err)+'\nPDF may be verified; use Upload to Study Material after fixing the issue.');loadEarningAdmin();}finally{vb.disabled=false;}return;}
   const rb=e.target.closest('[data-earning-reject]');if(rb){const [uid,id]=rb.dataset.earningReject.split('|');const reason=prompt('PDF reject करने का कारण लिखें:');if(!reason?.trim())return;rb.disabled=true;try{await updateEarningStatus(uid,id,'rejected',reason.trim());}catch(err){alert('Reject failed: '+(err.message||err));}finally{rb.disabled=false;}return;}
   const studyBtn=e.target.closest('[data-earning-study-toggle]');if(studyBtn){const [uid,id]=studyBtn.dataset.earningStudyToggle.split('|');studyBtn.disabled=true;try{await toggleEarningStudyMaterial(uid,id,studyBtn);loadEarningAdmin();}catch(err){alert((studyBtn.textContent||'Study Material action')+' failed: '+(err.message||err));}finally{studyBtn.disabled=false;}return;}
   const deleteBtn=e.target.closest('[data-earning-delete]');if(deleteBtn){const [uid,id]=deleteBtn.dataset.earningDelete.split('|');deleteBtn.disabled=true;try{await deleteVerifiedEarningSubmission(uid,id,deleteBtn);loadEarningAdmin();}catch(err){alert('Verified PDF delete failed: '+(err.message||err));}finally{deleteBtn.disabled=false;}return;}
   const giftTab=e.target.closest('[data-gift-filter]');if(giftTab){giftClaimFilter=giftTab.dataset.giftFilter;earningPage.querySelectorAll('[data-gift-filter]').forEach(b=>b.classList.toggle('active',b===giftTab));renderGiftClaimRequests();return;}
   const giftVerify=e.target.closest('[data-gift-verify]');if(giftVerify){const [uid,level]=giftVerify.dataset.giftVerify.split('|');try{await verifyGiftClaim(uid,level,giftVerify);}catch(err){alert('Gift verification failed: '+(err.message||err));}return;}
  });
    let currentPage='home';
  const topBack=$('deCourseTopBack');
  const brandTitle=$('deAdminBrandTitle');
  // Keep browser/mobile Back navigation inside the Course workspace first.
  if(!history.state || !history.state.deCoursePage){
   history.replaceState({...((history.state&&typeof history.state==='object')?history.state:{}),deCoursePage:'home'},'');
  }
  function show(which,fromHistory=false){
   if(which!==currentPage && !fromHistory){
    history.pushState({...((history.state&&typeof history.state==='object')?history.state:{}),deCoursePage:which},'');
   }
   currentPage=which;
   if(topBack)topBack.hidden=which==='home';
   if(brandTitle)brandTitle.hidden=which!=='home';
   ensureCouponPage();
   hub.hidden=which!=='home';
   if(approvalPage)approvalPage.hidden=which!=='approval';
   earningPage.hidden=which!=='earning';
   if(which==='earning')loadEarningAdmin();
   if(couponPage)couponPage.hidden=which!=='coupon';
   const couponManager=$('deStandaloneCouponManagement');
   if(couponManager)couponManager.style.display=which==='coupon'?'block':'none';
   createPage.hidden=which!=='create';
   if(which==='create'){
    builder.style.display=''; if(detail)detail.style.display='';
    if(typeof window.__deActivateCourseTab==='function')window.__deActivateCourseTab('create');
    const tab=builder.querySelector('[data-course-tab="create"]');if(tab)tab.click();
   }
   if(which==='coupon'){
    const mgr=$('founderAdminCouponManager');if(mgr)mgr.style.display='block';
    const refresh=$('refreshFounderAdminCoupons');if(refresh)refresh.click();
   }
   if(which==='approval'){$('refreshBtn')?.click();}
   window.scrollTo({top:0,behavior:'smooth'});
  }
  hub.querySelectorAll('[data-de-course-page]').forEach(btn=>btn.addEventListener('click',()=>show(btn.dataset.deCoursePage)));
  // Reliable in-app Back: always return to the previous Course workspace page,
  // rather than accidentally leaving the admin panel when browser history is short.
  if(topBack)topBack.addEventListener('click',()=>{
   if(currentPage!=='home'){
    const target=(history.state&&history.state.deCoursePage&&history.state.deCoursePage!=='home')?'home':'home';
    show(target);
   } else if(typeof window.appGo==='function') {
    window.appGo('home');
   }
  });
  // Android/iOS browser back and device back gesture: restore the prior in-app page.
  window.addEventListener('popstate',event=>{
   const page=event.state&&event.state.deCoursePage;
   show(['home','approval','coupon','create','earning'].includes(page)?page:'home',true);
  });
  // Keep a valid course-workspace history entry so the first device-back action
  // returns to the workspace instead of navigating away from the admin page.
  if(!history.state || !history.state.deCoursePage){
   history.replaceState({...((history.state&&typeof history.state==='object')?history.state:{}),deCoursePage:'home'},'',location.href);
  }
  // Return to hub after navigating away and re-entering the Course section.
  window.__deCourseShowHub=()=>show('home');
  const managerPoll=setInterval(()=>{if(ensureCouponPage())clearInterval(managerPoll);},300);setTimeout(()=>clearInterval(managerPoll),12000);
  // Course details use the existing Back to Courses control; make sure it returns to the Course Create page.
  $('courseDetailBack')?.addEventListener('click',()=>{createPage.hidden=false;hub.hidden=true;},true);
  // Initial landing is the three-card grid. Existing Firebase/admin logic remains attached to original elements.
  show('home');
 }
 let tries=0;function boot(){if($('deCourseHub'))return;setup();if(!$('deCourseHub')&&tries++<35)setTimeout(boot,180);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,250));else setTimeout(boot,250);
 window.addEventListener('load',()=>setTimeout(boot,350));
})();


