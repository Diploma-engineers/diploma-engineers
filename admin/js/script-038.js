

/* Embedded from js/admin-script-035.js */

(function(){
  let certInfo={eligible:false,tier:0,verified:true,serviceDays:0,profileCreatedAt:0};
  let selectedCertificateRecord=null;
  let currentLoadToken=0;
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const formatDate=ts=>ts?new Intl.DateTimeFormat('en-IN',{dateStyle:'medium'}).format(new Date(Number(ts))):'Not recorded';
  const daysFromCreated=ts=>ts?Math.max(0,Math.floor((Date.now()-Number(ts))/86400000)):0;
  const tierFromCreated=ts=>{const days=daysFromCreated(ts);return days>=1095?3:days>=730?2:days>=365?1:0;};
  function currentCreated(profile={}){
    const v=profile||{};
    const stored=Number(v.profileCreatedAt||v.createdAt||v.joinedAt||0);
    if(stored)return stored;
    const ct=window.auth?.currentUser?.metadata?.creationTime;
    return ct?Date.parse(ct):0;
  }
  async function fetchNode(path){try{return await get(ref(db,path));}catch(e){return null;}}
  function seedCurrentRecord(){
    const u=window.auth?.currentUser;if(!u)return null;
    const p=window.adminProfile||{};
    const created=currentCreated(p);
    const days=daysFromCreated(created);
    const tier=tierFromCreated(created);
    const id=window.__currentAdminIdentity||{};
    return {uid:u.uid,profile:p,serial:Number(id.serial||1),adminNo:String(id.adminNo||'22070001'),profileCreatedAt:created,serviceDays:days,tier,uploads:0,rank:null,eligible:tier>0};
  }
  function paintRecord(r){
    if(!r)return;
    selectedCertificateRecord={...r};
    certInfo={eligible:!!r.eligible,tier:Number(r.tier||0),verified:true,serviceDays:Number(r.serviceDays||0),profileCreatedAt:Number(r.profileCreatedAt||0)};
    if($('deActivityTotal'))$('deActivityTotal').textContent=r.rank?('#'+r.rank):'—';
    if($('deActivityService'))$('deActivityService').textContent=String(r.serviceDays??0);
    if($('deServiceInfo'))$('deServiceInfo').innerHTML=r.profileCreatedAt
      ?`Account created <b>${esc(formatDate(r.profileCreatedAt))}</b>. Active service duration: <b>${Number(r.serviceDays||0)} days</b>.`
      :'Account creation date is not recorded yet.';
    updateCertUI();
    updateHomeCertificateCard();
  }
  function updateHomeCertificateCard(){
    const title=$('homeCertificateTitle'),status=$('homeCertificateStatus'),days=$('homeCertificateDays'),review=$('homeCertificateReviewBtn');
    if(!title||!status||!days||!review)return;
    days.textContent=String(certInfo.serviceDays||0)+' days';
    if(certInfo.tier>0){
      title.textContent=certInfo.tier+' Year Certificate Ready';
      status.textContent='Completed '+certInfo.serviceDays+' service days. Review and download the '+certInfo.tier+' Year certificate as PDF.';
      review.disabled=false;review.textContent='Review Certificate';
    }else if(isFounderViewer()){
      title.textContent='Founder Certificate Preview';
      status.textContent='Current service: '+certInfo.serviceDays+' days. Founder can preview the certificate now.';
      review.disabled=false;review.textContent='Preview Certificate';
    }else{
      const left=certInfo.profileCreatedAt?Math.max(0,Math.ceil((new Date(Number(certInfo.profileCreatedAt)).setFullYear(new Date(Number(certInfo.profileCreatedAt)).getFullYear()+1)-Date.now())/86400000)):365;
      title.textContent='Certificate Locked';
      status.textContent='First certificate unlocks after 1 year from account creation'+(left?' • '+left+' days remaining':'');
      review.disabled=true;review.textContent='Locked';
    }
  }
  function isFounderViewer(){
    try{return !!(window.isMasterAdmin?.() || window.auth?.currentUser?.uid==='KirLkZUGXoZf0cXHkuCZ4Mfnxam2');}
    catch(_){return false;}
  }
  function updateCertUI(){
    const badge=$('deCertBadge'),status=$('deCertStatus'),btn=$('deCertPreviewBtn');if(!badge||!status)return;
    const founder=isFounderViewer();
    if(certInfo.tier>0){
      badge.textContent='Ready';badge.className='activity-pill green';
      status.innerHTML=`<b>${certInfo.tier}-Year Digital Leadership Certificate is ready.</b><br>Service duration: <b>${certInfo.serviceDays} days</b>.`;
      if(btn){btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-certificate"></i> Review Certificate';}
    }else if(founder){
      badge.textContent='Founder Preview';badge.className='activity-pill';
      status.innerHTML=`<b>Founder preview available.</b><br>Current service duration: <b>${certInfo.serviceDays} days</b>. The certificate preview shows the exact days completed so far.`;
      if(btn){btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-eye"></i> Preview Certificate';}
    }else{
      badge.textContent='Locked';badge.className='activity-pill red';
      status.innerHTML=`Certificate locked. Service duration: <b>${certInfo.serviceDays} days</b>. It opens after the 1-year account-creation anniversary.`;
      if(btn){btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-lock"></i> Locked';}
    }
  }
  function fillCertificate(r){
    const p=r?.profile||{};const u=window.auth?.currentUser;const name=p.name||u?.displayName||'Admin';const tier=Number(r?.tier||0);const days=Number(r?.serviceDays||0);const adminNo=String(r?.adminNo||'22070001');
    $('deCertificateName').textContent=name;$('deCertificateBodyName').textContent=name;$('deCertificateBranch').textContent=p.branch||'-';$('deCertificateCollege').textContent=p.collegeName||p.college||'-';
    $('deCertificateAdminNo').textContent=adminNo;
    $('deCertificateRank').textContent=r?.rank?('#'+r.rank):'—';$('deCertificateServiceDays').textContent=days;
    $('deCertificateId').textContent='Certificate ID: '+adminNo;
    if($('deCertificatePreviewTag')) $('deCertificatePreviewTag').textContent=tier>0?'':'FOUNDER PREVIEW • '+days+' DAYS';
  }
  function openCertificate(){
    const r=selectedCertificateRecord||seedCurrentRecord()||{};
    const founder=isFounderViewer();
    if(Number(r.tier||0)<1 && !founder){alert('Certificate is locked. It becomes available after the 1-year anniversary of the account creation date.');return;}
    fillCertificate(r);
    $('deCertificateModal').classList.add('open');$('deCertificateModal').setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  }
  function closeActivity(){ $('deActivityModal')?.classList.remove('open');$('deActivityModal')?.setAttribute('aria-hidden','true');if(!$('deCertificateModal')?.classList.contains('open'))document.body.style.overflow=''; }
  function closeCertificate(){ $('deCertificateModal')?.classList.remove('open');$('deCertificateModal')?.setAttribute('aria-hidden','true');if(!$('deActivityModal')?.classList.contains('open'))document.body.style.overflow=''; }
  async function loadCurrentStats(){
    const u=window.auth?.currentUser;if(!u)return;
    const token=++currentLoadToken;
    let record=seedCurrentRecord();
    paintRecord(record);
    try{
      const pSnap=await fetchNode('adminProfiles/'+u.uid);
      if(pSnap?.exists()){
        const p=pSnap.val()||{};const created=currentCreated(p);const days=daysFromCreated(created);const tier=tierFromCreated(created);
        record={...record,profile:p,profileCreatedAt:created,serviceDays:days,tier,eligible:tier>0};paintRecord(record);
      }
      const rankingRows=await buildAdminRankingRows();
      if(token!==currentLoadToken)return;
      const mine=rankingRows.find(x=>x.uid===u.uid);
      record.rank=mine?.rank||null;
      record.rankScore=mine?.rankScore||0;
      record.uploads=(mine?.news||0)+(mine?.blogs||0)+(mine?.books||0)+(mine?.notes||0);
      paintRecord(record);
    }catch(e){console.warn('Certificate stats read:',e);}
  }
  function openActivity(){
    const record=seedCurrentRecord();
    paintRecord(record);
    $('deActivityModal')?.classList.add('open');$('deActivityModal')?.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
    loadCurrentStats();
  }
  async function downloadCertificatePDF(){
    const record=selectedCertificateRecord||seedCurrentRecord()||{};
    fillCertificate(record);

    const source=$('deCertificate');
    if(!source)return;

    if(!window.html2canvas||!window.jspdf?.jsPDF){
      alert('PDF library is still loading. Please wait a moment and try Download Certificate again.');
      return;
    }

    let pdfStage=null;

    try{
      if(document.fonts?.ready) await document.fonts.ready;

      /*
       * IMPORTANT:
       * The PDF is rendered from a completely isolated clone.
       * Therefore no preview-only item can accidentally enter the PDF,
       * and the remote WordPress logo is never handed to html2canvas.
       */
      pdfStage=source.cloneNode(true);
      pdfStage.id='deCertificatePDFStage';
      pdfStage.classList.add('de-pdf-clean');

      Object.assign(pdfStage.style,{
        position:'fixed',
        left:'-10000px',
        top:'0',
        width:'297mm',
        height:'210mm',
        margin:'0',
        transform:'none',
        display:'block',
        visibility:'visible',
        opacity:'1',
        zIndex:'-1',
        overflow:'hidden',
        background:'#fff'
      });

      /* Remove every UI/preview-only element from the PDF clone. */
      pdfStage.querySelectorAll(
        '.de-cert-issued,.de-cert-footer,.de-cert-preview-tag,.de-cert-logo-native,.de-cert-sign'
      ).forEach(node=>node.remove());

      /* Make absolutely sure the self-contained logo is visible. */
      const pdfLogo=pdfStage.querySelector('.de-cert-pdf-logo');
      if(pdfLogo){
        pdfLogo.style.display='flex';
        pdfLogo.style.visibility='visible';
        pdfLogo.style.opacity='1';
      }

      document.body.appendChild(pdfStage);

      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));

      const canvas=await html2canvas(pdfStage,{
        scale:4,
        useCORS:true,
        allowTaint:false,
        backgroundColor:'#ffffff',
        logging:false,
        imageTimeout:15000,
        removeContainer:true,
        foreignObjectRendering:false
      });

      const {jsPDF}=window.jspdf;
      const pdf=new jsPDF({
        orientation:'landscape',
        unit:'mm',
        format:'a4',
        compress:true
      });

      pdf.setFillColor(255,255,255);
      pdf.rect(0,0,297,210,'F');

      const imageData=canvas.toDataURL('image/jpeg',0.98);
      pdf.addImage(imageData,'JPEG',0,0,297,210,undefined,'FAST');

      const id=String($('deCertificateId')?.textContent||'DE-CERTIFICATE')
        .replace(/[^A-Za-z0-9_-]+/g,'_');

      pdf.save(id+'.pdf');

    }catch(err){
      console.error('Certificate PDF generation failed:',err);
      alert('PDF could not be generated. Please try again after the certificate preview is fully loaded.');
    }finally{
      if(pdfStage?.parentNode) pdfStage.parentNode.removeChild(pdfStage);
    }
  }
  function openCertificateCard(record){
    if(!record)return;paintRecord(record);$('deActivityModal')?.classList.add('open');$('deActivityModal')?.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  }
  function openForCurrentAdmin(){if(window.isMasterAdmin?.()){if(typeof window.openAdminCertificates==='function')window.openAdminCertificates();return;}openActivity();}
  document.addEventListener('DOMContentLoaded',()=>{
    $('homeCertificateBtn')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openForCurrentAdmin();});
    $('homeCertificateReviewBtn')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openForCurrentAdmin();});
    $('deActivityClose')?.addEventListener('click',closeActivity);$('deActivityModal')?.addEventListener('click',e=>{if(e.target.id==='deActivityModal')closeActivity();});
    $('deCertPreviewBtn')?.addEventListener('click',openCertificate);$('deCertificateClose')?.addEventListener('click',closeCertificate);$('deCertificateModal')?.addEventListener('click',e=>{if(e.target.id==='deCertificateModal')closeCertificate();});
    $('deCertificatePrint')?.addEventListener('click',()=>downloadCertificatePDF().catch(()=>window.print()));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCertificate();closeActivity();}});
  });
  /* Founder certificate buttons open the complete Admin Directory.
     Normal admins continue to get their own activity/certificate card. */
  window.openDEActivityHistory=()=>{
    if(isFounderViewer() && typeof window.openAdminCertificates === 'function'){
      window.openAdminCertificates();
      return;
    }
    openActivity();
  };
  window.openDECertificate=openForCurrentAdmin;
  window.openDECertificateCard=openCertificateCard;
  window.refreshDECertificate=()=>{const r=seedCurrentRecord();if(r)paintRecord(r);};
})();


