

/* Embedded from js/admin-script-002.js */

/* Bind bottom app navigation after the nav exists */
document.querySelectorAll('#mobileBottomNav [data-app-target]').forEach(btn=>btn.addEventListener('click',()=>appGo(btn.dataset.appTarget)));
document.getElementById('mobileProfile')?.addEventListener('click',()=>appGo('profile'));




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-003.js */

/* =========================================================
   APP UI / PROFILE AUTO-FILL / BLOG WRITER
========================================================= */
(function(){
  const MASTER_UID = "KirLkZUGXoZf0cXHkuCZ4Mfnxam2";
  function qs(x){return document.querySelector(x)}
  function syncWriter(){
    const ed=qs('#newsEditor'), hidden=qs('#newsText'), count=qs('#writerCount');
    if(!ed||!hidden)return;
    hidden.value=ed.innerText.trim();
    if(count){const words=(ed.innerText.trim().match(/\S+/g)||[]).length;count.textContent=words+' word'+(words===1?'':'s')}
  }
  function initWriter(){
    const ed=qs('#newsEditor'); if(!ed||ed.dataset.ready)return; ed.dataset.ready='1';
    document.querySelectorAll('.writer-toolbar [data-cmd]').forEach(btn=>btn.addEventListener('click',()=>{ed.focus();document.execCommand(btn.dataset.cmd,false,null);syncWriter()}));
    document.querySelectorAll('.writer-toolbar [data-block]').forEach(btn=>btn.addEventListener('click',()=>{ed.focus();document.execCommand('formatBlock',false,btn.dataset.block);syncWriter()}));
    qs('#writerLink')?.addEventListener('click',()=>{ed.focus();const url=prompt('Enter link URL');if(url)document.execCommand('createLink',false,url);syncWriter()});
    qs('#writerClear')?.addEventListener('click',()=>{ed.focus();document.execCommand('removeFormat',false,null);syncWriter()});
    ed.addEventListener('input',syncWriter);
  }
  function autoProfile(){
    const user=window.auth?.currentUser;
    if(!user)return;
    const isMaster=user.uid===MASTER_UID;
    const fallbackName=isMaster?'Anubhav Gangwar':'Admin';
    const fallbackRole=isMaster?'FOUNDER':'CONTENT ADMIN';
    const name=document.getElementById('profileName');
    const des=document.getElementById('profileDesignation');
    if(name && !name.value.trim()) name.value=fallbackName;
    if(des){des.value=isMaster?'FOUNDER':'ADMIN';des.readOnly=true;des.style.background='#f8fafc';des.title='Auto filled based on admin UID';}
    const dw=document.getElementById('dashboardWelcome'),dn=document.getElementById('dashboardProfileName'),dr=document.getElementById('dashboardProfileRole'),du=document.getElementById('dashboardProfileUid');
    const photo=document.getElementById('dashboardProfilePhoto');
    if(dw)dw.textContent='Welcome '+(name?.value.trim()||fallbackName);
    if(dn)dn.textContent=name?.value.trim()||fallbackName;
    if(dr)dr.textContent=des?.value.trim()||fallbackRole;
    const blogRole=document.getElementById('blogAuthorRole'); if(blogRole)blogRole.textContent=isMaster?'FOUNDER':'ADMIN';
    const blogDes=document.getElementById('blogDesignation'); if(blogDes)blogDes.value=isMaster?'FOUNDER':'ADMIN';
    if(du)du.textContent='UID: '+user.uid;
    if(photo && window.adminProfile?.photo)photo.src=window.adminProfile.photo;
  }
  function initReveal(){
    document.querySelectorAll('.reveal').forEach(el=>{if(el.dataset.reveal)return;el.dataset.reveal='1';});
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.08});
    document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
  }
  function initBottom(){
    document.querySelectorAll('#mobileBottomNav [data-target]').forEach(btn=>btn.addEventListener('click',()=>{
      const target=qs('#'+btn.dataset.target); if(target)target.click();
      document.querySelectorAll('#mobileBottomNav button').forEach(b=>b.classList.remove('active'));btn.classList.add('active');
      window.scrollTo({top:0,behavior:'smooth'});
    }));
    qs('#mobileProfile')?.addEventListener('click',()=>appGo('profile'));
  }
  const oldFill=window.fillProfile;
  if(typeof oldFill==='function'){
    window.fillProfile=function(data){oldFill(data);setTimeout(autoProfile,0);};
  }
  document.addEventListener('DOMContentLoaded',()=>{initWriter();initBlogWriter();initReveal();initBottom();setTimeout(autoProfile,700);});
  setInterval(()=>{initWriter();autoProfile();},1500);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-004.js */

(function(){
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const currentUid=()=>window.auth?.currentUser?.uid || null;
  function addCreateButton(container,label,onClick){
    if(!container || container.querySelector('.admin-create-btn')) return;
    const b=document.createElement('button'); b.type='button'; b.className='admin-create-btn';
    b.innerHTML='<i class="fa-solid fa-plus"></i> '+label; b.addEventListener('click',onClick); container.appendChild(b);
  }
  function showForm(form){
    if(!form)return; form.classList.remove('is-collapsed'); form.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function setupNews(){
    const sec=$('#newsAdminSection'); if(!sec)return;
    const formBox=$$('#newsAdminSection .box').find(x=>(x.innerText||'').includes('Publish News'));
    const listBox=$$('#newsAdminSection .box').find(x=>(x.innerText||'').includes('Published News'));
    if(formBox)formBox.classList.add('admin-upload-form','is-collapsed');
    if(listBox){
      const h=listBox.querySelector('h2'); if(h){h.innerHTML='<i class="fa-solid fa-newspaper"></i> Your Uploaded News'; const wrap=document.createElement('div');wrap.className='admin-create-wrap';
        const title=document.createElement('div'); title.innerHTML='<div class="admin-user-only-note">Only news uploaded by your current admin account is shown here.</div>'; wrap.appendChild(title);
        addCreateButton(wrap,'Create New',()=>showForm(formBox)); h.parentElement.replaceChild(wrap,h);
      }
    }
  }
  function setupBlog(){
    const sec=$('#blogAdminSection'); if(!sec)return;
    const editor=$('#blogAdminSection .blog-editor-card');
    const list=$$('#blogAdminSection .blog-editor-card')[1];
    if(editor)editor.classList.add('admin-upload-form','is-collapsed');
    if(list){
      const header=list.querySelector('div');
      if(header){
        const old=header.querySelector('h2');
        if(old)old.innerHTML='<i class="fa-solid fa-pen-nib"></i> Your Uploaded Blogs';
        const note=document.createElement('span');note.className='admin-user-only-note';note.textContent='Only blogs uploaded by your current admin account are shown.';header.appendChild(note);
        addCreateButton(header,'Create New',()=>showForm(editor));
      }
    }
  }
  function setupBooks(){
    const sec=$('#booksAdminSection'); if(!sec)return;
    if(sec.dataset.booksSetup==='1') return;
    sec.dataset.booksSetup='1';
    const form=$('#bookAdminForm')?.closest('.panel');
    const list=$$('#booksAdminSection .panel')[1];
    if(form)form.classList.add('admin-upload-form','is-collapsed');
    if(list){
      const head=list.querySelector('h2');
      if(head){const wrap=document.createElement('div');wrap.className='admin-create-wrap';const left=document.createElement('div');left.innerHTML='<h2 style="margin:0;color:#2563eb;font-size:19px"><i class="fa-solid fa-book"></i> Your Uploaded Books</h2><div class="admin-user-only-note">Only books uploaded by your current admin account are shown here.</div>';wrap.appendChild(left);addCreateButton(wrap,'Create New',()=>showForm(form));head.replaceWith(wrap);}
    }
  }
  function setupHome(){
    $$('#homeAdminSection .home-module').forEach(card=>{
      if(card.dataset.homeBound)return;
      card.dataset.homeBound='1';
      card.addEventListener('click',()=>{
        const m=card.dataset.homeNav;
        if(m) showAdminMode(m);
      });
    });
  }
  function filterNews(){
    const uid=currentUid(); if(!uid)return;
    $$('#newsList .news-card').forEach(card=>{
      // Cards rendered by the original listener are annotated below.
      const owner=card.dataset.ownerUid||''; card.style.display=owner===uid?'':'none';
    });
  }
  // Re-render the news list with only current-user records, without changing the existing uploader structure.
  function installNewsFilter(){
    const original=window.loadNews; if(typeof original!=='function' || original.__filtered)return;
    // Function source is module-scoped and cannot be monkey patched reliably; use a DOM observer plus metadata extraction.
    const list=$('#newsList'); if(!list)return;
    const obs=new MutationObserver(()=>{
      const uid=currentUid(); if(!uid)return;
      $$('#newsList .news-card').forEach(card=>{
        if(card.dataset.ownerChecked)return;
        const title=(card.querySelector('h3')?.textContent||'').trim();
        // owner metadata is injected by the patch below in loadNews.
        if(card.dataset.ownerUid) card.style.display=card.dataset.ownerUid===uid?'':'none';
      });
    });
    obs.observe(list,{childList:true,subtree:true});
  }
  document.addEventListener('DOMContentLoaded',()=>{
    setupNews();setupBlog();setupBooks();setupHome();installNewsFilter();
    setTimeout(()=>{setupNews();setupBlog();setupBooks();setupHome();},1000);
  });
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-005.js */

/* =========================================================
   CONTENT CREATE PAGE WORKFLOW
   News / Blogs / Books open as a clean full-page editor.
========================================================= */
(function(){
  const modal=document.getElementById('contentCreateModal');
  const body=document.getElementById('contentCreateBody');
  const title=document.getElementById('contentCreateTitle');
  const sub=document.getElementById('contentCreateSubtitle');
  const closeBtn=document.getElementById('contentCreateClose');
  const cancelBtn=document.getElementById('contentCreateCancel');
  let moved=null, placeholder=null;

  function openCreate(type){
    let form=null;
    if(type==='news') form=document.querySelector('#newsAdminSection .admin-upload-form');
    if(type==='blog') form=document.querySelector('#blogAdminSection .admin-upload-form');
    if(type==='books') form=document.querySelector('#booksAdminSection .admin-upload-form');
    if(!form){
      if(type==='news') form=document.querySelector('#newsAdminSection .box');
      if(type==='blog') form=document.querySelector('#blogAdminSection .blog-editor-card');
      if(type==='books') form=document.querySelector('#bookAdminForm')?.closest('.panel');
    }
    if(!form)return;
    if(modal?.classList.contains('show') && moved===form) return;
    moved=form; placeholder=document.createComment('content-create-placeholder'); form.parentNode.insertBefore(placeholder,form); body.appendChild(form);
    form.classList.remove('is-collapsed');
    if(type==='news'){title.innerHTML='<i class="fa-solid fa-newspaper"></i> Create News';sub.textContent='Add title, category, thumbnail/image link, news text, file link or upload PDF/document.'}
    if(type==='blog'){title.innerHTML='<i class="fa-solid fa-pen-nib"></i> Create Blog';sub.textContent='Add title, thumbnail/image link, external link and HTML code or visual content.'}
    if(type==='books'){title.innerHTML='<i class="fa-solid fa-book"></i> Create Book';sub.textContent='Add title, thumbnail/image link and PDF link or upload a PDF.'}
    modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
    window.scrollTo(0,0);
  }
  // Open the same full-page editor directly for an existing record (skip Create button).
  window.__openEditEditor = function(type){
    openCreate(type);
    if(!modal?.classList.contains('show')) return;
    if(type==='news'){title.innerHTML='<i class="fa-solid fa-pen-to-square"></i> Edit News';sub.textContent='Update the selected news and save your changes.';}
    if(type==='blog'){title.innerHTML='<i class="fa-solid fa-pen-to-square"></i> Edit Blog';sub.textContent='Update the selected blog and save your changes.';}
    if(type==='books'){title.innerHTML='<i class="fa-solid fa-pen-to-square"></i> Edit Book';sub.textContent='Update the selected book and save your changes.';}
  };

  function closeCreate(){
    if(moved && placeholder && placeholder.parentNode){
      placeholder.parentNode.insertBefore(moved,placeholder);
      moved.classList.add('is-collapsed');
      placeholder.remove();
    }
    /* Closing Create/Edit is treated as Cancel so stale form data is not kept. */
    try{
      if(moved && moved.id === 'bookAdminForm'){
        if(typeof resetBookForm === 'function') resetBookForm();
      }
    }catch(_){ }
    moved=null;placeholder=null;modal.classList.remove('show');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';
  }
  window.__closeCreateEditor = closeCreate;
  document.addEventListener('click',e=>{
    const btn=e.target.closest('.admin-create-btn');
    if(!btn)return;
    e.preventDefault();e.stopImmediatePropagation();
    const sec=btn.closest('.admin-mode-section');
    openCreate(sec?.id==='newsAdminSection'?'news':sec?.id==='blogAdminSection'?'blog':'books');
  },true);
  closeBtn?.addEventListener('click',closeCreate);
  cancelBtn?.addEventListener('click',closeCreate);
  modal?.addEventListener('click',e=>{if(e.target===modal)closeCreate()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal?.classList.contains('show'))closeCreate()});

  // Keep the app home upload slider visibly connected to every content type.
  const oldRender=window.renderHomeUploads;
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-006.js */

(function(){
  const designation=document.getElementById('profileDesignation');
  if(designation){designation.readOnly=true;}
  window.addEventListener('adminProfileUpdated',()=>{ if(typeof loadAllAdminProfiles==='function' && isMasterAdmin()) loadAllAdminProfiles(); });
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-007.js */

/* Founder-wide content management UI */
(function(){
  window.setNewsEditMode=function(edit){
    const btn=document.getElementById("publishBtn"); if(btn) btn.innerHTML=edit?'<i class="fa-solid fa-rotate"></i> Update News':'<i class="fa-solid fa-cloud-arrow-up"></i> Publish News';
  };
  window.setBlogEditMode=function(edit){
    const btn=document.getElementById("publishBlogBtn"); if(btn) btn.innerHTML=edit?'<i class="fa-solid fa-rotate"></i> Update Blog':'<i class="fa-solid fa-cloud-arrow-up"></i> Publish Blog';
  };
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-008.js */

(function(){
  const syncTop=()=>{
    const n=document.getElementById('navProfileName')?.textContent || document.getElementById('dashboardProfileName')?.textContent || 'Admin';
    const av=document.getElementById('navProfileAvatar')?.src || document.getElementById('dashboardProfilePhoto')?.src;
    const tn=document.getElementById('topProfileName'); if(tn) tn.textContent=n.trim()||'Admin';
    const ta=document.getElementById('topProfileAvatar'); if(ta&&av) ta.src=av;
    const hv=document.getElementById('homeRankValue')?.textContent || '#—'; const tr=document.getElementById('topRankValue'); if(tr) tr.textContent=hv;
  };
  setInterval(syncTop,1000); syncTop();
})();




/* ===== Original inline script block ===== */


/* Disabled the incomplete offline SVG icon mapper. It replaced unknown Font Awesome
   names with a generic plus sign. The real Font Awesome icon font is used instead. */



/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-010.js */

function openAdminContentReader(type,item){
  try{
    const modal=document.getElementById('adminContentReader');
    if(!modal){ console.error('Reader modal not found'); alert('Reader could not open. Please refresh the page.'); return; }

    const titleEl=document.getElementById('adminReaderTitle');
    const metaEl=document.getElementById('adminReaderMeta');
    const imgEl=document.getElementById('adminReaderImage');
    const bodyEl=document.getElementById('adminReaderBody');
    const actionsEl=document.getElementById('adminReaderActions');
    const labelEl=document.getElementById('adminReaderType');

    const data=item||{};
    const owner=data.authorName||data.ownerName||data.uploaderName||data.createdByName||data.uploadedByName||data.displayName||data.authorEmail||data.ownerEmail||data.uploaderEmail||data.email||'Admin';
    const rawWhen=data.date||data.uploadedAt||data.publishedAt||data.timestamp||data.createdAt||data.updatedAt;
    const when=rawWhen ? (Number.isFinite(Number(rawWhen)) ? new Date(Number(rawWhen)).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}) : String(rawWhen)) : '-';
    const category=data.category||data.cat||data.branch||'';
    const title=data.title||data.name||('Untitled '+String(type||'Content'));

    if(labelEl) labelEl.textContent=String(type||'CONTENT').toUpperCase();
    if(titleEl) titleEl.textContent=title;
    if(metaEl) metaEl.innerHTML='<b>Uploaded by:</b> '+escapeHTML(owner)+' &nbsp;•&nbsp; '+escapeHTML(when)+(category?' &nbsp;•&nbsp; '+escapeHTML(category):'');

    const image=data.thumb||data.image||data.thumbnail||data.thumbnailUrl||data.imageUrl||data.coverImage||data.cover||data.bookImage||data.bookCover||'';
    if(imgEl){
      imgEl.onerror=function(){this.hidden=true; this.removeAttribute('src');};
      if(image){imgEl.src=image;imgEl.hidden=false;}else{imgEl.hidden=true;imgEl.removeAttribute('src');}
    }

    // Support the different field names used by old and new News/Blog/Book records.
    const html=data.html||data.htmlCode||data.blogHtml||data.blogContent||data.contentHtml||data.content||data.body||data.newsText||data.newsContent||data.text||data.description||data.desc||data.details||data.article||'';
    const pdf=data.pdf||data.pdfUrl||data.pdfLink||data.fileUrl||data.fileLink||data.documentUrl||data.bookPdf||data.bookURL||data.downloadUrl||'';
    const external=data.link||data.url||data.externalLink||data.file||'';

    if(bodyEl){
      bodyEl.innerHTML='';
      if(html && String(html).trim()){
        const raw=String(html).trim();
        // If the stored value contains HTML, render it. Plain text is shown safely.
        if(/<\/?[a-z][\s\S]*>/i.test(raw)) bodyEl.innerHTML=raw;
        else bodyEl.textContent=raw;
      }else if(pdf && String(type||'').toLowerCase()==='book'){
        bodyEl.innerHTML='<div class="admin-reader-no-content"><i class="fa-solid fa-book-open" style="font-size:28px;display:block;margin-bottom:9px"></i>Book details are ready. Tap <b>View PDF</b> below to open the complete book.</div>';
      }else if(pdf){
        bodyEl.innerHTML='<div class="admin-reader-pdf-loading">Opening PDF…</div><iframe class="admin-reader-pdf" title="PDF Reader" src="'+escapeHTML(pdf)+'"></iframe>';
      }else if(external){
        bodyEl.innerHTML='<div class="admin-reader-no-content">This record does not contain readable text. Use the button below to open the attached file/link.</div>';
      }else{
        bodyEl.innerHTML='<div class="admin-reader-no-content">No readable content is available for this record.</div>';
      }
    }

    if(actionsEl){
      actionsEl.innerHTML='';
      if(pdf){
        const a=document.createElement('a');
        a.href=pdf; a.target='_blank'; a.rel='noopener noreferrer';
        a.innerHTML='<i class="fa-solid fa-file-pdf"></i> '+(String(type||'').toLowerCase()==='book'?'View PDF':'Open PDF');
        actionsEl.appendChild(a);
      }
      if(external && external!==pdf){
        const a=document.createElement('a');
        a.href=external; a.target='_blank'; a.rel='noopener noreferrer';
        a.innerHTML='<i class="fa-solid fa-link"></i> Open Link';
        actionsEl.appendChild(a);
      }
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }catch(err){
    console.error('Reader open error:',err,item);
    alert('Unable to open this content: '+(err.message||err));
  }
}
window.openAdminContentReader=openAdminContentReader;

function closeAdminContentReader(){
  const modal=document.getElementById('adminContentReader');
  if(!modal)return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden','true');
  const body=document.getElementById('adminReaderBody');
  if(body) body.innerHTML='';
  document.body.style.overflow='';
}
window.closeAdminContentReader=closeAdminContentReader;

document.addEventListener('click',function(e){
  const readerLink=e.target.closest?.('a[href*="news-reader.html"],a[href*="blog-reader.html"],a[href*="book-reader.html"]');
  if(readerLink){
    const href=new URL(readerLink.href,location.href);
    const id=href.searchParams.get('id')||'';
    const path=href.pathname.toLowerCase();
    const type=path.includes('news-reader')?'News':path.includes('blog-reader')?'Blog':'Book';
    const cache=type==='News'?(window.__adminNewsCache||[]):type==='Blog'?(window.__allBlogsCache||window.__adminBlogCache||[]):(window.__allBooksCache||window.bookItems||[]);
    const item=cache.find(x=>String(x.id)===String(id));
    if(item){e.preventDefault();openAdminContentReader(type,item);return;}
  }
  const readBtn=e.target.closest?.('[data-admin-read]');
  if(readBtn){
    e.preventDefault();
    const type=readBtn.dataset.adminReadType||'Content';
    const id=readBtn.dataset.adminReadId||'';
    const cache=type.toLowerCase()==='blog'?(window.__allBlogsCache||[]):type.toLowerCase()==='news'?(window.__adminNewsCache||[]):(window.__allBooksCache||[]);
    const item=cache.find(x=>String(x.id)===String(id));
    if(item) openAdminContentReader(type,item);
    else if(readBtn.dataset.adminReadJson){
      try{openAdminContentReader(type,JSON.parse(readBtn.dataset.adminReadJson));}catch(_){alert('Content data could not be read.');}
    }else alert('Content data not found. Please refresh the page.');
  }
});

document.getElementById('adminReaderClose')?.addEventListener('click',closeAdminContentReader);
document.querySelector('#adminContentReader .admin-reader-backdrop')?.addEventListener('click',closeAdminContentReader);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAdminContentReader()});






/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-011.js */

(function(){
  const CAMPUS_ADMIN_HIRING_B64 = "PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CjxtZXRhIGNoYXJzZXQ9IlVURi04Ij4KPG1ldGEgbmFtZT0idmlld3BvcnQiIGNvbnRlbnQ9IndpZHRoPWRldmljZS13aWR0aCwgaW5pdGlhbC1zY2FsZT0xLjAiPgo8bWV0YSBuYW1lPSJ0aGVtZS1jb2xvciIgY29udGVudD0iI2ZmZmZmZiI+Cjx0aXRsZT5DYW1wdXMgQWRtaW4gSGlyaW5nIHwgRGlwbG9tYSBFbmdpbmVlcnM8L3RpdGxlPgo8bWV0YSBuYW1lPSJkZXNjcmlwdGlvbiIgY29udGVudD0iQXBwbHkgZm9yIENhbXB1cyBBZG1pbiBhdCBEaXBsb21hIEVuZ2luZWVycy4iPgoKPCEtLSBSZXF1aXJlZCBieSB0aGUgZXhpc3Rpbmcgc2hhcmVkIGhlYWRlci5odG1sLiBQYWdlIHRoZW1lIGlzIG90aGVyd2lzZSB1bmNoYW5nZWQuIC0tPgo8bGluayByZWw9InN0eWxlc2hlZXQiIGhyZWY9Imh0dHBzOi8vY2RuLmpzZGVsaXZyLm5ldC9ucG0vYm9vdHN0cmFwQDUuMy4wL2Rpc3QvY3NzL2Jvb3RzdHJhcC5taW4uY3NzIj4KPGxpbmsgcmVsPSJzdHlsZXNoZWV0IiBocmVmPSJodHRwczovL2NkbmpzLmNsb3VkZmxhcmUuY29tL2FqYXgvbGlicy9mb250LWF3ZXNvbWUvNi41LjIvY3NzL2FsbC5taW4uY3NzIj4KPGxpbmsgcmVsPSJzdHlsZXNoZWV0IiBocmVmPSJodHRwczovL2ZvbnRzLmdvb2dsZWFwaXMuY29tL2NzczI/ZmFtaWx5PVBvcHBpbnM6d2dodEA0MDA7NTAwOzYwMDs3MDA7ODAwJmRpc3BsYXk9c3dhcCI+CjxzY3JpcHQgZGVmZXIgc3JjPSJodHRwczovL2Nkbi5qc2RlbGl2ci5uZXQvbnBtL2Jvb3RzdHJhcEA1LjMuMC9kaXN0L2pzL2Jvb3RzdHJhcC5idW5kbGUubWluLmpzIj48L3NjcmlwdD4KCjxzdHlsZT4KKnsKICAgIGJveC1zaXppbmc6Ym9yZGVyLWJveDsKICAgIG1hcmdpbjowOwogICAgcGFkZGluZzowOwp9Cmh0bWx7CiAgICBzY3JvbGwtYmVoYXZpb3I6c21vb3RoOwp9CmJvZHl7CiAgICBmb250LWZhbWlseTpBcmlhbCxIZWx2ZXRpY2Esc2Fucy1zZXJpZjsKICAgIGJhY2tncm91bmQ6I2Y1ZjhmYzsKICAgIGNvbG9yOiMxNzIwMzM7CiAgICBvdmVyZmxvdy14OmhpZGRlbjsKfQojaGVhZGVyLWNvbnRhaW5lciwjZm9vdGVyLWNvbnRhaW5lcnsKICAgIHdpZHRoOjEwMCU7CiAgICBkaXNwbGF5OmJsb2NrOwogICAgbWFyZ2luOjA7CiAgICBwYWRkaW5nOjA7Cn0KI3BhZ2UtY29udGVudHsKICAgIHdpZHRoOjEwMCU7CiAgICBtYXJnaW46MDsKICAgIHBhZGRpbmc6MDsKfQoKLyogU2FmZXR5IHJlc2V0IHdoaWxlIHNoYXJlZCBoZWFkZXIgQ1NTIGxvYWRzICovCiNoZWFkZXItY29udGFpbmVyIHVsLAojaGVhZGVyLWNvbnRhaW5lciBvbHsKICAgIGxpc3Qtc3R5bGU6bm9uZSFpbXBvcnRhbnQ7CiAgICBtYXJnaW46MCFpbXBvcnRhbnQ7CiAgICBwYWRkaW5nOjAhaW1wb3J0YW50Owp9CiNoZWFkZXItY29udGFpbmVyIGxpewogICAgbGlzdC1zdHlsZTpub25lIWltcG9ydGFudDsKfQojaGVhZGVyLWNvbnRhaW5lciBhewogICAgdGV4dC1kZWNvcmF0aW9uOm5vbmU7Cn0KI2hlYWRlci1jb250YWluZXIgaW1newogICAgbWF4LXdpZHRoOjEwMCU7Cn0KI2hlYWRlci1jb250YWluZXIgYnV0dG9uewogICAgZm9udDppbmhlcml0Owp9CgovKiBQQUdFICovCi5wYWdlLXdyYXB7CiAgICB3aWR0aDoxMDAlOwogICAgbWluLWhlaWdodDo3MHZoOwogICAgcGFkZGluZzo0MnB4IDE4cHggNzBweDsKICAgIGJhY2tncm91bmQ6CiAgICAgICAgcmFkaWFsLWdyYWRpZW50KGNpcmNsZSBhdCAxMCUgNSUscmdiYSgzNyw5OSwyMzUsLjA4KSx0cmFuc3BhcmVudCAyOCUpLAogICAgICAgIHJhZGlhbC1ncmFkaWVudChjaXJjbGUgYXQgOTAlIDEwJSxyZ2JhKDI0OSwxMTUsMjIsLjA4KSx0cmFuc3BhcmVudCAyNSUpLAogICAgICAgICNmNmY5ZmQ7Cn0KLmZvcm0tc2hlbGx7CiAgICB3aWR0aDptaW4oMTA4MHB4LDEwMCUpOwogICAgbWFyZ2luOjAgYXV0bzsKfQouaGVyb3sKICAgIGJhY2tncm91bmQ6I2ZmZjsKICAgIGJvcmRlcjoxcHggc29saWQgI2UzZWFmMzsKICAgIGJvcmRlci1yYWRpdXM6MjRweDsKICAgIHBhZGRpbmc6MzRweCAzNnB4OwogICAgYm94LXNoYWRvdzowIDEycHggMzVweCByZ2JhKDE1LDM1LDcwLC4wNyk7CiAgICBtYXJnaW4tYm90dG9tOjIycHg7Cn0KLmJhZGdlewogICAgZGlzcGxheTppbmxpbmUtZmxleDsKICAgIGFsaWduLWl0ZW1zOmNlbnRlcjsKICAgIGdhcDo3cHg7CiAgICBiYWNrZ3JvdW5kOiNlZmY2ZmY7CiAgICBjb2xvcjojMjU2M2ViOwogICAgYm9yZGVyOjFweCBzb2xpZCAjZGJlYWZlOwogICAgYm9yZGVyLXJhZGl1czo5OTlweDsKICAgIHBhZGRpbmc6OHB4IDEzcHg7CiAgICBmb250LXNpemU6MTJweDsKICAgIGZvbnQtd2VpZ2h0OjgwMDsKICAgIGxldHRlci1zcGFjaW5nOi40cHg7CiAgICB0ZXh0LXRyYW5zZm9ybTp1cHBlcmNhc2U7Cn0KLmhlcm8gaDF7CiAgICBmb250LXNpemU6Y2xhbXAoMjhweCw0dncsNDJweCk7CiAgICBsaW5lLWhlaWdodDoxLjEyOwogICAgbWFyZ2luOjE1cHggMCAxMHB4OwogICAgY29sb3I6IzExMTgyNzsKfQouaGVybyBoMSBzcGFuewogICAgY29sb3I6I2Y5NzMxNjsKfQouaGVybyBwewogICAgbWF4LXdpZHRoOjc4MHB4OwogICAgY29sb3I6IzYxNzA4NzsKICAgIGxpbmUtaGVpZ2h0OjEuNzsKICAgIGZvbnQtc2l6ZToxNXB4Owp9Ci5pbmZvLWdyaWR7CiAgICBkaXNwbGF5OmdyaWQ7CiAgICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDMsMWZyKTsKICAgIGdhcDoxMnB4OwogICAgbWFyZ2luLXRvcDoyNHB4Owp9Ci5pbmZvLWJveHsKICAgIHBhZGRpbmc6MTVweDsKICAgIGJvcmRlcjoxcHggc29saWQgI2U1ZWJmMzsKICAgIGJvcmRlci1yYWRpdXM6MTRweDsKICAgIGJhY2tncm91bmQ6I2ZiZmRmZjsKfQouaW5mby1ib3ggc3Ryb25newogICAgZGlzcGxheTpibG9jazsKICAgIGNvbG9yOiMxZDRlZDg7CiAgICBmb250LXNpemU6MTRweDsKICAgIG1hcmdpbi1ib3R0b206NXB4Owp9Ci5pbmZvLWJveCBzbWFsbHsKICAgIGNvbG9yOiM2Njc1OGI7CiAgICBsaW5lLWhlaWdodDoxLjU7Cn0KCi5mb3JtLWNhcmR7CiAgICBiYWNrZ3JvdW5kOiNmZmY7CiAgICBib3JkZXI6MXB4IHNvbGlkICNlMmU4ZjA7CiAgICBib3JkZXItcmFkaXVzOjI0cHg7CiAgICBib3gtc2hhZG93OjAgMTJweCAzNXB4IHJnYmEoMTUsMzUsNzAsLjA3KTsKICAgIG92ZXJmbG93OmhpZGRlbjsKfQouZm9ybS1oZWFkewogICAgcGFkZGluZzoyNXB4IDMwcHg7CiAgICBib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZTdlZGY0Owp9Ci5mb3JtLWhlYWQgaDJ7CiAgICBmb250LXNpemU6MjFweDsKICAgIGNvbG9yOiMxMTE4Mjc7CiAgICBtYXJnaW4tYm90dG9tOjZweDsKfQouZm9ybS1oZWFkIHB7CiAgICBjb2xvcjojNzE4MDk2OwogICAgZm9udC1zaXplOjEzcHg7Cn0KZm9ybXsKICAgIHBhZGRpbmc6MzBweDsKfQouc2VjdGlvbi10aXRsZXsKICAgIGRpc3BsYXk6ZmxleDsKICAgIGFsaWduLWl0ZW1zOmNlbnRlcjsKICAgIGdhcDoxMHB4OwogICAgbWFyZ2luOjdweCAwIDE5cHg7CiAgICBjb2xvcjojMWQ0ZWQ4OwogICAgZm9udC1zaXplOjE0cHg7CiAgICBmb250LXdlaWdodDo5MDA7CiAgICB0ZXh0LXRyYW5zZm9ybTp1cHBlcmNhc2U7CiAgICBsZXR0ZXItc3BhY2luZzouNnB4Owp9Ci5zZWN0aW9uLXRpdGxlOmFmdGVyewogICAgY29udGVudDoiIjsKICAgIGhlaWdodDoxcHg7CiAgICBmbGV4OjE7CiAgICBiYWNrZ3JvdW5kOiNkY2U2ZjI7Cn0KLmdyaWR7CiAgICBkaXNwbGF5OmdyaWQ7CiAgICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDIsbWlubWF4KDAsMWZyKSk7CiAgICBnYXA6MTlweCAxNHB4OwogICAgbWFyZ2luLWJvdHRvbToyOHB4Owp9Ci5maWVsZHsKICAgIG1pbi13aWR0aDowOwp9Ci5maWVsZC5mdWxsewogICAgZ3JpZC1jb2x1bW46MS8tMTsKfQpsYWJlbHsKICAgIGRpc3BsYXk6YmxvY2s7CiAgICBtYXJnaW4tYm90dG9tOjhweDsKICAgIGNvbG9yOiMzMzQxNTU7CiAgICBmb250LXNpemU6MTJweDsKICAgIGZvbnQtd2VpZ2h0OjgwMDsKfQoucmVxewogICAgY29sb3I6I2VmNDQ0NDsKfQppbnB1dCwKc2VsZWN0LAp0ZXh0YXJlYXsKICAgIHdpZHRoOjEwMCU7CiAgICBib3JkZXI6MXB4IHNvbGlkICNkNmUwZWI7CiAgICBiYWNrZ3JvdW5kOiNmZmY7CiAgICBib3JkZXItcmFkaXVzOjEycHg7CiAgICBvdXRsaW5lOm5vbmU7CiAgICBwYWRkaW5nOjEzcHggMTRweDsKICAgIGZvbnQ6aW5oZXJpdDsKICAgIGNvbG9yOiMxODIyMzU7CiAgICB0cmFuc2l0aW9uOi4ycyBlYXNlOwp9CmlucHV0LApzZWxlY3R7CiAgICBoZWlnaHQ6NDhweDsKfQp0ZXh0YXJlYXsKICAgIG1pbi1oZWlnaHQ6MTI1cHg7CiAgICByZXNpemU6dmVydGljYWw7Cn0KaW5wdXQ6Zm9jdXMsCnNlbGVjdDpmb2N1cywKdGV4dGFyZWE6Zm9jdXN7CiAgICBib3JkZXItY29sb3I6IzYwYTVmYTsKICAgIGJveC1zaGFkb3c6MCAwIDAgNHB4IHJnYmEoMzcsOTksMjM1LC4wOSk7Cn0KaW5wdXRbdHlwZT0iZmlsZSJdewogICAgcGFkZGluZzoxMHB4OwogICAgaGVpZ2h0OmF1dG87CiAgICBiYWNrZ3JvdW5kOiNmOGZiZmY7Cn0KLmhlbHB7CiAgICBtYXJnaW4tdG9wOjZweDsKICAgIGZvbnQtc2l6ZToxMXB4OwogICAgY29sb3I6Izc0ODM5OTsKICAgIGxpbmUtaGVpZ2h0OjEuNTsKfQoKLyogY2hlY2tib3ggKi8KLnNraWxsc3sKICAgIGRpc3BsYXk6Z3JpZDsKICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoMywxZnIpOwogICAgZ2FwOjEwcHg7Cn0KLmNoZWNrewogICAgZGlzcGxheTpmbGV4OwogICAgYWxpZ24taXRlbXM6Y2VudGVyOwogICAgZ2FwOjlweDsKICAgIHBhZGRpbmc6MTJweDsKICAgIGJvcmRlcjoxcHggc29saWQgI2RjZTVlZjsKICAgIGJvcmRlci1yYWRpdXM6MTFweDsKICAgIGN1cnNvcjpwb2ludGVyOwogICAgYmFja2dyb3VuZDojZmJmZGZmOwp9Ci5jaGVjazpob3ZlcnsKICAgIGJvcmRlci1jb2xvcjojOTNjNWZkOwogICAgYmFja2dyb3VuZDojZjhmYmZmOwp9Ci5jaGVjayBpbnB1dHsKICAgIHdpZHRoOjE3cHg7CiAgICBoZWlnaHQ6MTdweDsKICAgIG1hcmdpbjowOwogICAgYWNjZW50LWNvbG9yOiMyNTYzZWI7Cn0KLmNoZWNrIHNwYW57CiAgICBmb250LXNpemU6MTJweDsKICAgIGZvbnQtd2VpZ2h0OjcwMDsKICAgIGNvbG9yOiMzYjRhNjA7Cn0KCi8qIHBob3RvICovCi5waG90by1ib3h7CiAgICBib3JkZXI6MXB4IGRhc2hlZCAjYjlkNmZmOwogICAgYmFja2dyb3VuZDojZjhmYmZmOwogICAgYm9yZGVyLXJhZGl1czoxNnB4OwogICAgcGFkZGluZzoxOHB4Owp9Ci5waG90by1yb3d7CiAgICBkaXNwbGF5OmZsZXg7CiAgICBhbGlnbi1pdGVtczpjZW50ZXI7CiAgICBnYXA6MTZweDsKfQoucGhvdG8tcHJldmlld3sKICAgIHdpZHRoOjcwcHg7CiAgICBoZWlnaHQ6NzBweDsKICAgIGJvcmRlci1yYWRpdXM6MTRweDsKICAgIGJhY2tncm91bmQ6I2VhZjNmZjsKICAgIGRpc3BsYXk6ZmxleDsKICAgIGFsaWduLWl0ZW1zOmNlbnRlcjsKICAgIGp1c3RpZnktY29udGVudDpjZW50ZXI7CiAgICBvdmVyZmxvdzpoaWRkZW47CiAgICBmbGV4Om5vbmU7CiAgICBjb2xvcjojM2I4MmY2OwogICAgZm9udC1zaXplOjI1cHg7Cn0KLnBob3RvLXByZXZpZXcgaW1newogICAgd2lkdGg6MTAwJTsKICAgIGhlaWdodDoxMDAlOwogICAgb2JqZWN0LWZpdDpjb3ZlcjsKICAgIGRpc3BsYXk6bm9uZTsKfQoucGhvdG8tdGV4dCBzdHJvbmd7CiAgICBkaXNwbGF5OmJsb2NrOwogICAgY29sb3I6IzFmMjkzNzsKICAgIGZvbnQtc2l6ZToxM3B4OwogICAgbWFyZ2luLWJvdHRvbTo0cHg7Cn0KLnBob3RvLXRleHQgc21hbGx7CiAgICBjb2xvcjojNzA4MDk3OwogICAgZm9udC1zaXplOjExcHg7Cn0KCgovKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0KICAgUkVHSVNUUkFUSU9OIFBBWU1FTlQgKyBVVFIKICAgPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09ICovCi5wYXltZW50LXNlY3Rpb257CiAgICBtYXJnaW46MCAwIDI2cHg7CiAgICBwYWRkaW5nOjIwcHg7CiAgICBib3JkZXI6MXB4IHNvbGlkICNkYmVhZmU7CiAgICBib3JkZXItcmFkaXVzOjE4cHg7CiAgICBiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxMzVkZWcsI2Y4ZmJmZiwjZmZmYWY1KTsKfQoucGF5bWVudC10b3B7CiAgICBkaXNwbGF5OmZsZXg7CiAgICBhbGlnbi1pdGVtczpjZW50ZXI7CiAgICBqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjsKICAgIGdhcDoxNXB4OwogICAgZmxleC13cmFwOndyYXA7Cn0KLnBheW1lbnQtdGl0bGV7CiAgICBtYXJnaW46MCAwIDVweDsKICAgIGZvbnQtc2l6ZToxN3B4OwogICAgZm9udC13ZWlnaHQ6OTAwOwogICAgY29sb3I6IzExMTgyNzsKfQoucGF5bWVudC1ub3RlewogICAgbWFyZ2luOjA7CiAgICBmb250LXNpemU6MTJweDsKICAgIGxpbmUtaGVpZ2h0OjEuNjsKICAgIGNvbG9yOiM2NDc0OGI7Cn0KLnBheW1lbnQtZmVlewogICAgZGlzcGxheTppbmxpbmUtZmxleDsKICAgIGFsaWduLWl0ZW1zOmNlbnRlcjsKICAgIGdhcDo3cHg7CiAgICBwYWRkaW5nOjlweCAxM3B4OwogICAgYm9yZGVyLXJhZGl1czo5OTlweDsKICAgIGJhY2tncm91bmQ6I2ZmZjdlZDsKICAgIGJvcmRlcjoxcHggc29saWQgI2ZlZDdhYTsKICAgIGNvbG9yOiNjMjQxMGM7CiAgICBmb250LXNpemU6MTNweDsKICAgIGZvbnQtd2VpZ2h0OjkwMDsKfQoucGF5bWVudC1idG57CiAgICB3aWR0aDoxMDAlOwogICAgbWFyZ2luLXRvcDoxNXB4OwogICAgaGVpZ2h0OjUwcHg7CiAgICBib3JkZXI6MDsKICAgIGJvcmRlci1yYWRpdXM6MTJweDsKICAgIGJhY2tncm91bmQ6IzE2YTM0YTsKICAgIGNvbG9yOiNmZmY7CiAgICBmb250LXNpemU6MTRweDsKICAgIGZvbnQtd2VpZ2h0OjkwMDsKICAgIGN1cnNvcjpwb2ludGVyOwogICAgYm94LXNoYWRvdzowIDlweCAyMnB4IHJnYmEoMjIsMTYzLDc0LC4yMCk7CiAgICB0cmFuc2l0aW9uOi4ycyBlYXNlOwp9Ci5wYXltZW50LWJ0bjpob3ZlcnsKICAgIGJhY2tncm91bmQ6IzE1ODAzZDsKICAgIHRyYW5zZm9ybTp0cmFuc2xhdGVZKC0xcHgpOwp9Ci5wYXltZW50LXN0YXR1c3sKICAgIGRpc3BsYXk6bm9uZTsKICAgIG1hcmdpbi10b3A6MTJweDsKICAgIHBhZGRpbmc6MTFweCAxM3B4OwogICAgYm9yZGVyLXJhZGl1czoxMXB4OwogICAgYmFja2dyb3VuZDojZjBmZGY0OwogICAgYm9yZGVyOjFweCBzb2xpZCAjYmJmN2QwOwogICAgY29sb3I6IzE2NjUzNDsKICAgIGZvbnQtc2l6ZToxMXB4OwogICAgbGluZS1oZWlnaHQ6MS41NTsKICAgIGZvbnQtd2VpZ2h0OjcwMDsKfQoucGF5bWVudC1zdGF0dXMuc2hvd3tkaXNwbGF5OmJsb2NrfQoudXRyLXJlcXVpcmVkewogICAgYm9yZGVyLWNvbG9yOiNiZmRiZmU7CiAgICBiYWNrZ3JvdW5kOiNmOGZiZmY7Cn0KLnV0ci1yZXF1aXJlZCBsYWJlbHsKICAgIGNvbG9yOiMxZTNhOGE7Cn0KLnV0ci1oZWxwewogICAgbWFyZ2luLXRvcDo2cHg7CiAgICBmb250LXNpemU6MTFweDsKICAgIGNvbG9yOiM2NDc0OGI7CiAgICBsaW5lLWhlaWdodDoxLjU7Cn0KLnBheW1lbnQtbW9kYWx7CiAgICBwb3NpdGlvbjpmaXhlZDsKICAgIGluc2V0OjA7CiAgICB6LWluZGV4OjEwMDAwMDE7CiAgICBkaXNwbGF5Om5vbmU7CiAgICBhbGlnbi1pdGVtczpjZW50ZXI7CiAgICBqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyOwogICAgcGFkZGluZzoxNnB4OwogICAgYmFja2dyb3VuZDpyZ2JhKDE1LDIzLDQyLC43NCk7CiAgICBiYWNrZHJvcC1maWx0ZXI6Ymx1cig4cHgpOwp9Ci5wYXltZW50LW1vZGFsLnNob3d7ZGlzcGxheTpmbGV4fQoucGF5bWVudC1tb2RhbC1ib3h7CiAgICB3aWR0aDptaW4oNDMwcHgsMTAwJSk7CiAgICBtYXgtaGVpZ2h0Ojk0dmg7CiAgICBvdmVyZmxvdzphdXRvOwogICAgYmFja2dyb3VuZDojZmZmOwogICAgYm9yZGVyLXJhZGl1czoyNHB4OwogICAgcGFkZGluZzoyMnB4OwogICAgYm94LXNoYWRvdzowIDI4cHggOTBweCByZ2JhKDAsMCwwLC4yOCk7CiAgICB0ZXh0LWFsaWduOmNlbnRlcjsKfQoucGF5bWVudC1tb2RhbC1jbG9zZXsKICAgIGZsb2F0OnJpZ2h0OwogICAgd2lkdGg6MzhweDsKICAgIGhlaWdodDozOHB4OwogICAgYm9yZGVyOjA7CiAgICBib3JkZXItcmFkaXVzOjUwJTsKICAgIGJhY2tncm91bmQ6I2YxZjVmOTsKICAgIGNvbG9yOiMzMzQxNTU7CiAgICBjdXJzb3I6cG9pbnRlcjsKICAgIGZvbnQtc2l6ZToxN3B4Owp9Ci5wYXltZW50LW1vZGFsLWJveCBoM3sKICAgIGNsZWFyOmJvdGg7CiAgICBtYXJnaW46OHB4IDAgNXB4OwogICAgY29sb3I6IzExMTgyNzsKICAgIGZvbnQtc2l6ZToyMnB4Owp9Ci5wYXltZW50LW1vZGFsLWJveCBwewogICAgY29sb3I6IzY0NzQ4YjsKICAgIGZvbnQtc2l6ZToxMnB4OwogICAgbGluZS1oZWlnaHQ6MS42OwogICAgbWFyZ2luOjAgMCAxM3B4Owp9Ci5xci1pbWFnZXsKICAgIHdpZHRoOm1pbigyOTBweCw5MHZ3KTsKICAgIGhlaWdodDphdXRvOwogICAgZGlzcGxheTpibG9jazsKICAgIG1hcmdpbjo4cHggYXV0byAxNXB4OwogICAgYm9yZGVyOjhweCBzb2xpZCAjZmZmOwogICAgYm9yZGVyLXJhZGl1czoxOHB4OwogICAgYm94LXNoYWRvdzowIDEycHggMzJweCByZ2JhKDE1LDM1LDcwLC4xNCk7Cn0KLnBheW1lbnQtYW1vdW50ewogICAgZGlzcGxheTppbmxpbmUtZmxleDsKICAgIHBhZGRpbmc6OXB4IDE2cHg7CiAgICBib3JkZXItcmFkaXVzOjk5OXB4OwogICAgYmFja2dyb3VuZDojZWZmNmZmOwogICAgYm9yZGVyOjFweCBzb2xpZCAjZGJlYWZlOwogICAgY29sb3I6IzFkNGVkODsKICAgIGZvbnQtc2l6ZToxNnB4OwogICAgZm9udC13ZWlnaHQ6OTAwOwp9Ci5wYXltZW50LW1vZGFsLXdhcm5pbmd7CiAgICBtYXJnaW4tdG9wOjE0cHghaW1wb3J0YW50OwogICAgcGFkZGluZzoxMXB4IDEycHg7CiAgICBib3JkZXItcmFkaXVzOjExcHg7CiAgICBiYWNrZ3JvdW5kOiNmZmY3ZWQ7CiAgICBib3JkZXI6MXB4IHNvbGlkICNmZWQ3YWE7CiAgICBjb2xvcjojOWEzNDEyIWltcG9ydGFudDsKICAgIHRleHQtYWxpZ246bGVmdDsKfQoucGF5bWVudC1kb25lLWJ0bnsKICAgIHdpZHRoOjEwMCU7CiAgICBoZWlnaHQ6NDhweDsKICAgIGJvcmRlcjowOwogICAgYm9yZGVyLXJhZGl1czoxMnB4OwogICAgYmFja2dyb3VuZDojMjU2M2ViOwogICAgY29sb3I6I2ZmZjsKICAgIGZvbnQtd2VpZ2h0OjkwMDsKICAgIGN1cnNvcjpwb2ludGVyOwp9CkBtZWRpYShtYXgtd2lkdGg6NjAwcHgpewogICAgLnBheW1lbnQtc2VjdGlvbntwYWRkaW5nOjE2cHh9CiAgICAucGF5bWVudC1tb2RhbHtwYWRkaW5nOjEwcHh9CiAgICAucGF5bWVudC1tb2RhbC1ib3h7Ym9yZGVyLXJhZGl1czoyMHB4O3BhZGRpbmc6MTdweH0KfQoKLyogZGVjbGFyYXRpb24gKi8KLmRlY2xhcmF0aW9uewogICAgZGlzcGxheTpmbGV4OwogICAgZ2FwOjEwcHg7CiAgICBhbGlnbi1pdGVtczpmbGV4LXN0YXJ0OwogICAgYmFja2dyb3VuZDojZjhmYWZjOwogICAgYm9yZGVyOjFweCBzb2xpZCAjZTVlYWYwOwogICAgYm9yZGVyLXJhZGl1czoxM3B4OwogICAgcGFkZGluZzoxNHB4OwogICAgbWFyZ2luLXRvcDo0cHg7Cn0KLmRlY2xhcmF0aW9uIGlucHV0ewogICAgd2lkdGg6MThweDsKICAgIGhlaWdodDoxOHB4OwogICAgZmxleDpub25lOwogICAgbWFyZ2luLXRvcDoycHg7CiAgICBhY2NlbnQtY29sb3I6IzI1NjNlYjsKfQouZGVjbGFyYXRpb24gbGFiZWx7CiAgICBtYXJnaW46MDsKICAgIGZvbnQtc2l6ZToxMnB4OwogICAgbGluZS1oZWlnaHQ6MS41NTsKICAgIGZvbnQtd2VpZ2h0OjYwMDsKICAgIGNvbG9yOiM1MjYxNzY7Cn0KCi5zdWJtaXQtcm93ewogICAgZGlzcGxheTpmbGV4OwogICAganVzdGlmeS1jb250ZW50OmZsZXgtZW5kOwogICAgbWFyZ2luLXRvcDoyMnB4Owp9Ci5zdWJtaXQtYnRuewogICAgYm9yZGVyOjA7CiAgICBtaW4td2lkdGg6MTkwcHg7CiAgICBoZWlnaHQ6NTBweDsKICAgIGJvcmRlci1yYWRpdXM6MTJweDsKICAgIGJhY2tncm91bmQ6IzI1NjNlYjsKICAgIGNvbG9yOiNmZmY7CiAgICBmb250LXNpemU6MTRweDsKICAgIGZvbnQtd2VpZ2h0OjkwMDsKICAgIGN1cnNvcjpwb2ludGVyOwogICAgYm94LXNoYWRvdzowIDhweCAyMHB4IHJnYmEoMzcsOTksMjM1LC4yMik7CiAgICB0cmFuc2l0aW9uOi4ycyBlYXNlOwp9Ci5zdWJtaXQtYnRuOmhvdmVyewogICAgdHJhbnNmb3JtOnRyYW5zbGF0ZVkoLTFweCk7CiAgICBiYWNrZ3JvdW5kOiMxZDRlZDg7Cn0KLnN1Ym1pdC1idG46ZGlzYWJsZWR7CiAgICBvcGFjaXR5Oi42NTsKICAgIGN1cnNvcjpub3QtYWxsb3dlZDsKICAgIHRyYW5zZm9ybTpub25lOwp9CgovKiBzdGF0dXMgKi8KLmZvcm0tc3RhdHVzewogICAgZGlzcGxheTpub25lOwogICAgbWFyZ2luOjAgMzBweCAyOHB4OwogICAgYm9yZGVyLXJhZGl1czoxM3B4OwogICAgcGFkZGluZzoxM3B4IDE1cHg7CiAgICBmb250LXNpemU6MTNweDsKICAgIGxpbmUtaGVpZ2h0OjEuNTsKfQouZm9ybS1zdGF0dXMuZXJyb3J7CiAgICBkaXNwbGF5OmJsb2NrOwogICAgYmFja2dyb3VuZDojZmVmMmYyOwogICAgYm9yZGVyOjFweCBzb2xpZCAjZmVjYWNhOwogICAgY29sb3I6I2I5MWMxYzsKfQouZm9ybS1zdGF0dXMub2t7CiAgICBkaXNwbGF5OmJsb2NrOwogICAgYmFja2dyb3VuZDojZjBmZGY0OwogICAgYm9yZGVyOjFweCBzb2xpZCAjYmJmN2QwOwogICAgY29sb3I6IzE1ODAzZDsKfQoKLyogc3VjY2VzcyBvdmVybGF5ICovCi5zdWNjZXNzLW92ZXJsYXl7CiAgICBwb3NpdGlvbjpmaXhlZDsKICAgIGluc2V0OjA7CiAgICB6LWluZGV4Ojk5OTk5OwogICAgYmFja2dyb3VuZDpyZ2JhKDE1LDIzLDQyLC41NSk7CiAgICBiYWNrZHJvcC1maWx0ZXI6Ymx1cig3cHgpOwogICAgZGlzcGxheTpub25lOwogICAgYWxpZ24taXRlbXM6Y2VudGVyOwogICAganVzdGlmeS1jb250ZW50OmNlbnRlcjsKICAgIHBhZGRpbmc6MjBweDsKfQouc3VjY2Vzcy1ib3h7CiAgICB3aWR0aDptaW4oNDMwcHgsMTAwJSk7CiAgICBiYWNrZ3JvdW5kOiNmZmY7CiAgICBib3JkZXItcmFkaXVzOjI0cHg7CiAgICBwYWRkaW5nOjMycHggMjVweDsKICAgIHRleHQtYWxpZ246Y2VudGVyOwogICAgYm94LXNoYWRvdzowIDI1cHggNzBweCByZ2JhKDAsMCwwLC4yMik7CiAgICBhbmltYXRpb246c3VjY2Vzc0luIC4yNXMgZWFzZTsKfQouc3VjY2Vzcy1pY29uewogICAgd2lkdGg6NzBweDsKICAgIGhlaWdodDo3MHB4OwogICAgYm9yZGVyLXJhZGl1czo1MCU7CiAgICBiYWNrZ3JvdW5kOiNkY2ZjZTc7CiAgICBjb2xvcjojMTZhMzRhOwogICAgZGlzcGxheTpmbGV4OwogICAgYWxpZ24taXRlbXM6Y2VudGVyOwogICAganVzdGlmeS1jb250ZW50OmNlbnRlcjsKICAgIG1hcmdpbjowIGF1dG8gMTdweDsKICAgIGZvbnQtc2l6ZTozNHB4OwogICAgZm9udC13ZWlnaHQ6OTAwOwp9Ci5zdWNjZXNzLWJveCBoM3sKICAgIGNvbG9yOiMxMTE4Mjc7CiAgICBmb250LXNpemU6MjNweDsKICAgIG1hcmdpbi1ib3R0b206OHB4Owp9Ci5zdWNjZXNzLWJveCBwewogICAgY29sb3I6IzY4Nzc4ZDsKICAgIGZvbnQtc2l6ZToxM3B4OwogICAgbGluZS1oZWlnaHQ6MS42Owp9Ci5wcm9ncmVzc3sKICAgIGhlaWdodDo0cHg7CiAgICBiYWNrZ3JvdW5kOiNlNWU3ZWI7CiAgICBib3JkZXItcmFkaXVzOjEwcHg7CiAgICBvdmVyZmxvdzpoaWRkZW47CiAgICBtYXJnaW4tdG9wOjIwcHg7Cn0KLnByb2dyZXNzIHNwYW57CiAgICBkaXNwbGF5OmJsb2NrOwogICAgd2lkdGg6MDsKICAgIGhlaWdodDoxMDAlOwogICAgYmFja2dyb3VuZDojMjU2M2ViOwogICAgYW5pbWF0aW9uOnByb2dyZXNzIDNzIGxpbmVhciBmb3J3YXJkczsKfQpAa2V5ZnJhbWVzIHByb2dyZXNzewogICAgdG97d2lkdGg6MTAwJX0KfQpAa2V5ZnJhbWVzIHN1Y2Nlc3NJbnsKICAgIGZyb217b3BhY2l0eTowO3RyYW5zZm9ybTpzY2FsZSguOTQpfQogICAgdG97b3BhY2l0eToxO3RyYW5zZm9ybTpzY2FsZSgxKX0KfQoKQG1lZGlhKG1heC13aWR0aDo3NjBweCl7CiAgICAucGFnZS13cmFwewogICAgICAgIHBhZGRpbmc6MjVweCAxMHB4IDUwcHg7CiAgICB9CiAgICAuaGVyb3sKICAgICAgICBwYWRkaW5nOjI0cHggMThweDsKICAgICAgICBib3JkZXItcmFkaXVzOjE4cHg7CiAgICB9CiAgICAuZm9ybS1oZWFkewogICAgICAgIHBhZGRpbmc6MjFweCAxOHB4OwogICAgfQogICAgZm9ybXsKICAgICAgICBwYWRkaW5nOjIycHggMThweDsKICAgIH0KICAgIC5pbmZvLWdyaWR7CiAgICAgICAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmcjsKICAgIH0KICAgIC5ncmlkewogICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczoxZnI7CiAgICAgICAgZ2FwOjE2cHg7CiAgICB9CiAgICAuZmllbGQuZnVsbHsKICAgICAgICBncmlkLWNvbHVtbjphdXRvOwogICAgfQogICAgLnNraWxsc3sKICAgICAgICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIDFmcjsKICAgIH0KICAgIC5zdWJtaXQtcm93ewogICAgICAgIGRpc3BsYXk6YmxvY2s7CiAgICB9CiAgICAuc3VibWl0LWJ0bnsKICAgICAgICB3aWR0aDoxMDAlOwogICAgfQogICAgLmZvcm0tc3RhdHVzewogICAgICAgIG1hcmdpbi1sZWZ0OjE4cHg7CiAgICAgICAgbWFyZ2luLXJpZ2h0OjE4cHg7CiAgICB9Cn0KQG1lZGlhKG1heC13aWR0aDo0MzBweCl7CiAgICAuc2tpbGxzewogICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczoxZnI7CiAgICB9CiAgICAucGhvdG8tcm93ewogICAgICAgIGFsaWduLWl0ZW1zOmZsZXgtc3RhcnQ7CiAgICB9Cn0KCi8qID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICBQUkVNSVVNIFNDUk9MTCAvIFJFVkVBTCBFRkZFQ1RTCiAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAqLwoucmV2ZWFsLW9uLXNjcm9sbHsKICAgIG9wYWNpdHk6MDsKICAgIHRyYW5zZm9ybTp0cmFuc2xhdGVZKDM0cHgpIHNjYWxlKC45ODUpOwogICAgdHJhbnNpdGlvbjpvcGFjaXR5IC43NXMgZWFzZSwgdHJhbnNmb3JtIC43NXMgY3ViaWMtYmV6aWVyKC4yMiwuNjEsLjM2LDEpOwogICAgd2lsbC1jaGFuZ2U6b3BhY2l0eSx0cmFuc2Zvcm07Cn0KLnJldmVhbC1vbi1zY3JvbGwuaXMtdmlzaWJsZXsKICAgIG9wYWNpdHk6MTsKICAgIHRyYW5zZm9ybTp0cmFuc2xhdGVZKDApIHNjYWxlKDEpOwp9Ci5yZXZlYWwtbGVmdHsKICAgIG9wYWNpdHk6MDsKICAgIHRyYW5zZm9ybTp0cmFuc2xhdGVYKC0zOHB4KTsKICAgIHRyYW5zaXRpb246b3BhY2l0eSAuNzVzIGVhc2UsIHRyYW5zZm9ybSAuNzVzIGN1YmljLWJlemllciguMjIsLjYxLC4zNiwxKTsKfQoucmV2ZWFsLXJpZ2h0ewogICAgb3BhY2l0eTowOwogICAgdHJhbnNmb3JtOnRyYW5zbGF0ZVgoMzhweCk7CiAgICB0cmFuc2l0aW9uOm9wYWNpdHkgLjc1cyBlYXNlLCB0cmFuc2Zvcm0gLjc1cyBjdWJpYy1iZXppZXIoLjIyLC42MSwuMzYsMSk7Cn0KLnJldmVhbC1sZWZ0LmlzLXZpc2libGUsLnJldmVhbC1yaWdodC5pcy12aXNpYmxlewogICAgb3BhY2l0eToxOwogICAgdHJhbnNmb3JtOnRyYW5zbGF0ZVgoMCk7Cn0KLmNhLWJlbmVmaXQ6bnRoLWNoaWxkKDIpe3RyYW5zaXRpb24tZGVsYXk6LjA4c30KLmNhLWJlbmVmaXQ6bnRoLWNoaWxkKDMpe3RyYW5zaXRpb24tZGVsYXk6LjE2c30KLmNhLWJlbmVmaXQ6bnRoLWNoaWxkKDQpe3RyYW5zaXRpb24tZGVsYXk6LjI0c30KLmNhLWNlcnQtY2FyZDpudGgtY2hpbGQoMil7dHJhbnNpdGlvbi1kZWxheTouMTBzfQouY2EtY2VydC1jYXJkOm50aC1jaGlsZCgzKXt0cmFuc2l0aW9uLWRlbGF5Oi4yMHN9CkBtZWRpYShwcmVmZXJzLXJlZHVjZWQtbW90aW9uOnJlZHVjZSl7CiAgICBodG1se3Njcm9sbC1iZWhhdmlvcjphdXRvIWltcG9ydGFudH0KICAgIC5yZXZlYWwtb24tc2Nyb2xsLC5yZXZlYWwtbGVmdCwucmV2ZWFsLXJpZ2h0LC5jYS10cmFjaywuY2EtYWRtaW4tY2FyZHsKICAgICAgICB0cmFuc2l0aW9uOm5vbmUhaW1wb3J0YW50OwogICAgICAgIGFuaW1hdGlvbjpub25lIWltcG9ydGFudDsKICAgIH0KfQoKLyogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgIENBTVBVUyBBRE1JTiBTTElERVIgKyBCRU5FRklUUyArIENFUlRJRklDQVRFIFBPTElDWQogICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gKi8KLmNhLXByb2dyYW17CiAgICB3aWR0aDptaW4oMTE4MHB4LDEwMCUpOwogICAgbWFyZ2luOjMwcHggYXV0byAwOwp9Ci5jYS1zdGlja2VyewogICAgZGlzcGxheTppbmxpbmUtZmxleDsKICAgIGFsaWduLWl0ZW1zOmNlbnRlcjsKICAgIGdhcDo5cHg7CiAgICBwYWRkaW5nOjhweCAxNHB4OwogICAgYm9yZGVyLXJhZGl1czo5OTlweDsKICAgIGJhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KDEzNWRlZywjZWVmMmZmLCNmZmY3ZWQpOwogICAgYm9yZGVyOjFweCBzb2xpZCAjZGJlNWZmOwogICAgY29sb3I6IzQzMzhjYTsKICAgIGZvbnQtc2l6ZToxMnB4OwogICAgZm9udC13ZWlnaHQ6OTAwOwogICAgYm94LXNoYWRvdzowIDdweCAyMHB4IHJnYmEoMzcsOTksMjM1LC4wOCk7Cn0KLmNhLXN0aWNrZXIgaW1newogICAgd2lkdGg6MjhweDtoZWlnaHQ6MjhweDtib3JkZXItcmFkaXVzOjUwJTtvYmplY3QtZml0OmNvdmVyOwogICAgYmFja2dyb3VuZDojZmZmO3BhZGRpbmc6MnB4O2JvcmRlcjoxcHggc29saWQgI2U1ZTdlYjsKfQouY2EtdGl0bGV7CiAgICB0ZXh0LWFsaWduOmNlbnRlcjsKICAgIG1hcmdpbjoxMnB4IGF1dG8gN3B4OwogICAgZm9udC1zaXplOmNsYW1wKDI1cHgsNHZ3LDM4cHgpOwogICAgZm9udC13ZWlnaHQ6OTAwOwogICAgY29sb3I6IzExMTgyNzsKfQouY2Etc3VidGl0bGV7CiAgICB0ZXh0LWFsaWduOmNlbnRlcjsKICAgIG1heC13aWR0aDo3ODBweDsKICAgIG1hcmdpbjowIGF1dG8gMjJweDsKICAgIGNvbG9yOiM2Njc1OGI7CiAgICBsaW5lLWhlaWdodDoxLjc7CiAgICBmb250LXNpemU6MTRweDsKfQouY2Etc2xpZGVyLXNoZWxsewogICAgcG9zaXRpb246cmVsYXRpdmU7CiAgICBvdmVyZmxvdzpoaWRkZW47CiAgICBwYWRkaW5nOjhweCA0OHB4IDE2cHg7Cn0KLmNhLXRyYWNrewogICAgZGlzcGxheTpmbGV4OwogICAgZ2FwOjE4cHg7CiAgICB0cmFuc2l0aW9uOnRyYW5zZm9ybSAuNjVzIGN1YmljLWJlemllciguMjIsLjYxLC4zNiwxKTsKICAgIHdpbGwtY2hhbmdlOnRyYW5zZm9ybTsKfQouY2EtYWRtaW4tY2FyZHsKICAgIGZsZXg6MCAwIGNhbGMoKDEwMCUgLSAzNnB4KS8zKTsKICAgIG1pbi13aWR0aDowOwogICAgYm9yZGVyOjFweCBzb2xpZCAjZTNlYWYzOwogICAgYm9yZGVyLXJhZGl1czoyMnB4OwogICAgYmFja2dyb3VuZDojZmZmOwogICAgYm94LXNoYWRvdzowIDEzcHggMzJweCByZ2JhKDE1LDM1LDcwLC4wOCk7CiAgICBvdmVyZmxvdzpoaWRkZW47CiAgICBjdXJzb3I6cG9pbnRlcjsKICAgIHRyYW5zaXRpb246LjI1cyBlYXNlOwp9Ci5jYS1hZG1pbi1jYXJkOmhvdmVye3RyYW5zZm9ybTp0cmFuc2xhdGVZKC01cHgpO2JveC1zaGFkb3c6MCAxOHB4IDM4cHggcmdiYSgxNSwzNSw3MCwuMTMpfQouY2EtYWRtaW4tcGhvdG8td3JhcHsKICAgIHBvc2l0aW9uOnJlbGF0aXZlO2hlaWdodDoyMjBweDsKICAgIGJhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KDEzNWRlZywjZWVmNGZmLCNmOGZhZmMpOwogICAgZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyOwp9Ci5jYS1hZG1pbi1waG90b3sKICAgIHdpZHRoOjEwMCU7aGVpZ2h0OjEwMCU7b2JqZWN0LWZpdDpjb3ZlcjsKfQouY2EtYWRtaW4tbG9nby1zdGlja2VyewogICAgcG9zaXRpb246YWJzb2x1dGU7bGVmdDoxNHB4O3RvcDoxNHB4OwogICAgd2lkdGg6NDNweDtoZWlnaHQ6NDNweDtib3JkZXItcmFkaXVzOjUwJTsKICAgIGJhY2tncm91bmQ6I2ZmZjtwYWRkaW5nOjVweDsKICAgIGJveC1zaGFkb3c6MCA3cHggMThweCByZ2JhKDAsMCwwLC4xNik7CiAgICBvYmplY3QtZml0OmNvdmVyOwp9Ci5jYS1hZG1pbi12ZXJpZmllZHsKICAgIHBvc2l0aW9uOmFic29sdXRlO3JpZ2h0OjEzcHg7dG9wOjEzcHg7CiAgICBwYWRkaW5nOjZweCA5cHg7Ym9yZGVyLXJhZGl1czo5OTlweDsKICAgIGJhY2tncm91bmQ6cmdiYSgyNTUsMjU1LDI1NSwuOTQpO2NvbG9yOiMyNTYzZWI7CiAgICBmb250LXNpemU6MTBweDtmb250LXdlaWdodDo5MDA7CiAgICBib3gtc2hhZG93OjAgNXB4IDE1cHggcmdiYSgwLDAsMCwuMDkpOwp9Ci5jYS1hZG1pbi1ib2R5e3BhZGRpbmc6MThweH0KLmNhLWFkbWluLW5hbWV7CiAgICBmb250LXNpemU6MThweDtmb250LXdlaWdodDo5MDA7Y29sb3I6IzExMTgyNzsKICAgIG1hcmdpbjowIDAgNXB4O3doaXRlLXNwYWNlOm5vd3JhcDtvdmVyZmxvdzpoaWRkZW47dGV4dC1vdmVyZmxvdzplbGxpcHNpczsKfQouY2EtYWRtaW4tcm9sZXtmb250LXNpemU6MTJweDtmb250LXdlaWdodDo4MDA7Y29sb3I6IzI1NjNlYjttYXJnaW4tYm90dG9tOjEwcHh9Ci5jYS1hZG1pbi1tZXRhewogICAgZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnIgMWZyO2dhcDo4cHg7Cn0KLmNhLWFkbWluLW1ldGEgZGl2ewogICAgYmFja2dyb3VuZDojZjhmYWZjO2JvcmRlcjoxcHggc29saWQgI2VkZjFmNjtib3JkZXItcmFkaXVzOjEwcHg7cGFkZGluZzo5cHg7Cn0KLmNhLWFkbWluLW1ldGEgYntkaXNwbGF5OmJsb2NrO2ZvbnQtc2l6ZToxMHB4O2NvbG9yOiM4YTk3YTg7dGV4dC10cmFuc2Zvcm06dXBwZXJjYXNlfQouY2EtYWRtaW4tbWV0YSBzcGFue2ZvbnQtc2l6ZToxMXB4O2ZvbnQtd2VpZ2h0OjgwMDtjb2xvcjojMzM0MTU1fQouY2Etb3Blbi1wcm9maWxlewogICAgbWFyZ2luLXRvcDoxM3B4O3dpZHRoOjEwMCU7aGVpZ2h0OjQycHg7Ym9yZGVyOjA7Ym9yZGVyLXJhZGl1czoxMXB4OwogICAgYmFja2dyb3VuZDojMTExODI3O2NvbG9yOiNmZmY7Zm9udC13ZWlnaHQ6OTAwO2N1cnNvcjpwb2ludGVyOwp9Ci5jYS1zbGlkZXItYnRuewogICAgcG9zaXRpb246YWJzb2x1dGU7dG9wOjUwJTt0cmFuc2Zvcm06dHJhbnNsYXRlWSgtNTAlKTsKICAgIHdpZHRoOjQycHg7aGVpZ2h0OjQycHg7Ym9yZGVyLXJhZGl1czo1MCU7Ym9yZGVyOjFweCBzb2xpZCAjZGJlM2VmOwogICAgYmFja2dyb3VuZDojZmZmO2NvbG9yOiMxZTQwYWY7Ym94LXNoYWRvdzowIDhweCAyMnB4IHJnYmEoMTUsMzUsNzAsLjEyKTsKICAgIHotaW5kZXg6NDtjdXJzb3I6cG9pbnRlcjsKfQouY2Etc2xpZGVyLWJ0bjpob3ZlcntiYWNrZ3JvdW5kOiNlZmY2ZmZ9Ci5jYS1zbGlkZXItcHJldntsZWZ0OjB9LmNhLXNsaWRlci1uZXh0e3JpZ2h0OjB9Ci5jYS1kb3Rze3RleHQtYWxpZ246Y2VudGVyO21hcmdpbi10b3A6NHB4fQouY2EtZG90ewogICAgZGlzcGxheTppbmxpbmUtYmxvY2s7d2lkdGg6N3B4O2hlaWdodDo3cHg7Ym9yZGVyLXJhZGl1czo1MCU7CiAgICBiYWNrZ3JvdW5kOiNjYmQ1ZTE7bWFyZ2luOjAgNHB4O2N1cnNvcjpwb2ludGVyO3RyYW5zaXRpb246LjJzOwp9Ci5jYS1kb3QuYWN0aXZle3dpZHRoOjIycHg7Ym9yZGVyLXJhZGl1czo5cHg7YmFja2dyb3VuZDojMjU2M2VifQoKLmNhLWJlbmVmaXQtZ3JpZHsKICAgIGRpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDQsMWZyKTtnYXA6MTRweDttYXJnaW4tdG9wOjI4cHg7Cn0KLmNhLWJlbmVmaXR7CiAgICBiYWNrZ3JvdW5kOiNmZmY7Ym9yZGVyOjFweCBzb2xpZCAjZTNlYWYzO2JvcmRlci1yYWRpdXM6MThweDtwYWRkaW5nOjIwcHg7CiAgICBib3gtc2hhZG93OjAgOXB4IDI1cHggcmdiYSgxNSwzNSw3MCwuMDYpOwp9Ci5jYS1iZW5lZml0LWljb257CiAgICB3aWR0aDo0M3B4O2hlaWdodDo0M3B4O2JvcmRlci1yYWRpdXM6MTNweDtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpjZW50ZXI7CiAgICBiYWNrZ3JvdW5kOiNlZmY2ZmY7Y29sb3I6IzI1NjNlYjtmb250LXNpemU6MThweDttYXJnaW4tYm90dG9tOjEzcHg7Cn0KLmNhLWJlbmVmaXQgaDN7Zm9udC1zaXplOjE1cHg7bWFyZ2luOjAgMCA3cHg7Y29sb3I6IzE3MjAzM30KLmNhLWJlbmVmaXQgcHtmb250LXNpemU6MTJweDtsaW5lLWhlaWdodDoxLjY1O2NvbG9yOiM2ODc3OGQ7bWFyZ2luOjB9CgouY2EtY2VydC1zZWN0aW9uewogICAgbWFyZ2luLXRvcDoyOHB4O3BhZGRpbmc6MjhweDtib3JkZXItcmFkaXVzOjI0cHg7CiAgICBiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxMzVkZWcsIzExMTgyNywjMWUzYThhKTsKICAgIGNvbG9yOiNmZmY7Ym94LXNoYWRvdzowIDE4cHggNDJweCByZ2JhKDE1LDIzLDQyLC4xNik7CiAgICBwb3NpdGlvbjpyZWxhdGl2ZTtvdmVyZmxvdzpoaWRkZW47Cn0KLmNhLWNlcnQtc2VjdGlvbjphZnRlcnsKICAgIGNvbnRlbnQ6IvCfjpMiO3Bvc2l0aW9uOmFic29sdXRlO3JpZ2h0OjI4cHg7dG9wOjE4cHg7Zm9udC1zaXplOjg1cHg7b3BhY2l0eTouMDg7Cn0KLmNhLWNlcnQtYmFkZ2V7CiAgICBkaXNwbGF5OmlubGluZS1mbGV4O3BhZGRpbmc6N3B4IDExcHg7Ym9yZGVyLXJhZGl1czo5OTlweDsKICAgIGJhY2tncm91bmQ6cmdiYSgyNTUsMjU1LDI1NSwuMTIpO2JvcmRlcjoxcHggc29saWQgcmdiYSgyNTUsMjU1LDI1NSwuMTYpOwogICAgZm9udC1zaXplOjExcHg7Zm9udC13ZWlnaHQ6OTAwOwp9Ci5jYS1jZXJ0LXNlY3Rpb24gaDJ7Zm9udC1zaXplOmNsYW1wKDIycHgsM3Z3LDMwcHgpO21hcmdpbjoxMnB4IDAgOHB4fQouY2EtY2VydC1zZWN0aW9uPnB7bWF4LXdpZHRoOjgwMHB4O2NvbG9yOiNkYmVhZmU7Zm9udC1zaXplOjEzcHg7bGluZS1oZWlnaHQ6MS43fQouY2EtY2VydC1ncmlkewogICAgZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoMywxZnIpO2dhcDoxMnB4O21hcmdpbi10b3A6MjBweDsKfQouY2EtY2VydC1jYXJkewogICAgYmFja2dyb3VuZDpyZ2JhKDI1NSwyNTUsMjU1LC4wOCk7Ym9yZGVyOjFweCBzb2xpZCByZ2JhKDI1NSwyNTUsMjU1LC4xNCk7CiAgICBib3JkZXItcmFkaXVzOjE2cHg7cGFkZGluZzoxOHB4Owp9Ci5jYS1jZXJ0LWNhcmQgc3Ryb25ne2Rpc3BsYXk6YmxvY2s7Zm9udC1zaXplOjIycHg7bWFyZ2luLWJvdHRvbTo1cHh9Ci5jYS1jZXJ0LWNhcmQgc3Bhbntmb250LXNpemU6MTFweDtjb2xvcjojZGJlYWZlO2xpbmUtaGVpZ2h0OjEuNX0KLmNhLWNlcnQtbm90ZXsKICAgIG1hcmdpbi10b3A6MTdweDtwYWRkaW5nOjEycHggMTRweDtib3JkZXItcmFkaXVzOjEycHg7CiAgICBiYWNrZ3JvdW5kOnJnYmEoMjU1LDI1NSwyNTUsLjA3KTtjb2xvcjojYmZkYmZlO2ZvbnQtc2l6ZToxMXB4O2xpbmUtaGVpZ2h0OjEuNjsKfQoKLmNhLWFjdGl2aXR5ewogICAgbWFyZ2luLXRvcDoyOHB4O2JhY2tncm91bmQ6I2ZmZjtib3JkZXI6MXB4IHNvbGlkICNlM2VhZjM7Ym9yZGVyLXJhZGl1czoyNHB4OwogICAgcGFkZGluZzoyN3B4O2JveC1zaGFkb3c6MCAxMnB4IDM1cHggcmdiYSgxNSwzNSw3MCwuMDcpOwp9Ci5jYS1hY3Rpdml0eSBoMnttYXJnaW46MCAwIDhweDtmb250LXNpemU6MjRweDtjb2xvcjojMTExODI3fQouY2EtYWN0aXZpdHk+cHtmb250LXNpemU6MTNweDtsaW5lLWhlaWdodDoxLjc7Y29sb3I6IzY4Nzc4ZH0KLmNhLXJ1bGUtbGlzdHsKICAgIGRpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDMsMWZyKTtnYXA6MTNweDttYXJnaW4tdG9wOjE4cHg7Cn0KLmNhLXJ1bGV7CiAgICBwYWRkaW5nOjE3cHg7Ym9yZGVyLXJhZGl1czoxNXB4O2JhY2tncm91bmQ6I2Y4ZmFmYztib3JkZXI6MXB4IHNvbGlkICNlOGVkZjM7Cn0KLmNhLXJ1bGUgYntkaXNwbGF5OmJsb2NrO2NvbG9yOiMxZTQwYWY7Zm9udC1zaXplOjEzcHg7bWFyZ2luLWJvdHRvbTo2cHh9Ci5jYS1ydWxlIHNwYW57Zm9udC1zaXplOjExcHg7bGluZS1oZWlnaHQ6MS42O2NvbG9yOiM2ODc3OGR9Ci5jYS13YXJuaW5newogICAgbWFyZ2luLXRvcDoxNnB4O3BhZGRpbmc6MTRweCAxNnB4O2JvcmRlci1yYWRpdXM6MTRweDsKICAgIGJhY2tncm91bmQ6I2ZmZjdlZDtib3JkZXI6MXB4IHNvbGlkICNmZWQ3YWE7Y29sb3I6IzlhMzQxMjsKICAgIGZvbnQtc2l6ZToxMnB4O2xpbmUtaGVpZ2h0OjEuNjU7Cn0KCi5jYS1hcHBseXsKICAgIG1hcmdpbi10b3A6MjhweDt0ZXh0LWFsaWduOmNlbnRlcjtwYWRkaW5nOjMwcHggMjBweDtib3JkZXItcmFkaXVzOjI0cHg7CiAgICBiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxMzVkZWcsI2VmZjZmZiwjZmZmN2VkKTtib3JkZXI6MXB4IHNvbGlkICNkYmVhZmU7Cn0KLmNhLWFwcGx5IGgye21hcmdpbjowIDAgOHB4O2NvbG9yOiMxMTE4Mjc7Zm9udC1zaXplOjI3cHh9Ci5jYS1hcHBseSBwe2NvbG9yOiM2Njc1OGI7Zm9udC1zaXplOjEzcHg7bGluZS1oZWlnaHQ6MS42O21hcmdpbi1ib3R0b206MTdweH0KLmNhLWFwcGx5LWJ0bnsKICAgIGRpc3BsYXk6aW5saW5lLWZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo5cHg7cGFkZGluZzoxM3B4IDIycHg7Ym9yZGVyLXJhZGl1czoxMnB4OwogICAgYmFja2dyb3VuZDojMjU2M2ViO2NvbG9yOiNmZmYhaW1wb3J0YW50O3RleHQtZGVjb3JhdGlvbjpub25lO2ZvbnQtd2VpZ2h0OjkwMDsKICAgIGJveC1zaGFkb3c6MCAxMHB4IDI0cHggcmdiYSgzNyw5OSwyMzUsLjIyKTsKfQoKLmNhLXByb2ZpbGUtbW9kYWx7CiAgICBwb3NpdGlvbjpmaXhlZDtpbnNldDowO3otaW5kZXg6OTk5OTk5O2Rpc3BsYXk6bm9uZTthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OmNlbnRlcjsKICAgIHBhZGRpbmc6MTBweDtiYWNrZ3JvdW5kOnJnYmEoMTUsMjMsNDIsLjcyKTtiYWNrZHJvcC1maWx0ZXI6Ymx1cig4cHgpOwp9Ci5jYS1wcm9maWxlLW1vZGFsLnNob3d7ZGlzcGxheTpmbGV4fQouY2EtbW9kYWwtYm94ewogICAgd2lkdGg6bWluKDU2MHB4LDEwMCUpO21heC1oZWlnaHQ6OTR2aDtvdmVyZmxvdzphdXRvO2JhY2tncm91bmQ6I2ZmZjtib3JkZXItcmFkaXVzOjMwcHg7CiAgICBib3gtc2hhZG93OjAgMjhweCA4MHB4IHJnYmEoMCwwLDAsLjI4KTtwb3NpdGlvbjpyZWxhdGl2ZTsKfQouY2EtbW9kYWwtY2xvc2V7CiAgICBwb3NpdGlvbjphYnNvbHV0ZTtyaWdodDoxOHB4O3RvcDoxOHB4O3dpZHRoOjQ0cHg7aGVpZ2h0OjQ0cHg7Ym9yZGVyOjA7Ym9yZGVyLXJhZGl1czo1MCU7CiAgICBiYWNrZ3JvdW5kOnJnYmEoMjU1LDI1NSwyNTUsLjIwKTtjb2xvcjojZmZmO2ZvbnQtc2l6ZToyMXB4O3otaW5kZXg6NDtjdXJzb3I6cG9pbnRlcjsKICAgIGJveC1zaGFkb3c6MCA4cHggMjBweCByZ2JhKDAsMCwwLC4xMCk7Cn0KLmNhLW1vZGFsLWNvdmVye2hlaWdodDoxNzVweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxMzVkZWcsIzI1NjNlYiwjNjBhNWZhKTtwb3NpdGlvbjpyZWxhdGl2ZTtvdmVyZmxvdzp2aXNpYmxlfQouY2EtbW9kYWwtY292ZXI6YWZ0ZXJ7Y29udGVudDoiIjtwb3NpdGlvbjphYnNvbHV0ZTtsZWZ0OjA7cmlnaHQ6MDtib3R0b206MDtoZWlnaHQ6MXB4O2JhY2tncm91bmQ6cmdiYSgyNTUsMjU1LDI1NSwuMyl9Ci5jYS1tb2RhbC1jb3ZlciBpbWd7cG9zaXRpb246YWJzb2x1dGU7bGVmdDo1MCU7Ym90dG9tOi03MHB4O3RyYW5zZm9ybTp0cmFuc2xhdGVYKC01MCUpO3dpZHRoOjE0NXB4O2hlaWdodDoxNDVweDtvYmplY3QtZml0OmNvdmVyO2JvcmRlci1yYWRpdXM6NTAlO2JvcmRlcjo4cHggc29saWQgI2ZmZjtib3gtc2hhZG93OjAgMTJweCAzMnB4IHJnYmEoMTUsMzUsNzAsLjIwKTtiYWNrZ3JvdW5kOiNmZmZ9Ci5jYS1tb2RhbC1jb250ZW50e3BhZGRpbmc6ODhweCAzMHB4IDI4cHg7dGV4dC1hbGlnbjpjZW50ZXJ9Ci5jYS1tb2RhbC1jb250ZW50IGgze2ZvbnQtc2l6ZTozNHB4O2xpbmUtaGVpZ2h0OjEuMTttYXJnaW46MCAwIDhweDtjb2xvcjojMTExODI3O2ZvbnQtd2VpZ2h0OjkwMH0KLmNhLW1vZGFsLXJvbGV7Zm9udC1zaXplOjE3cHg7Y29sb3I6IzI1NjNlYjtmb250LXdlaWdodDo5MDA7bWFyZ2luLWJvdHRvbToyOHB4O3RleHQtdHJhbnNmb3JtOnVwcGVyY2FzZX0KLmNhLW1vZGFsLWJpb3tmb250LXNpemU6MTVweDtsaW5lLWhlaWdodDoxLjg7Y29sb3I6IzYxNzA4NzttYXJnaW46MCBhdXRvO21heC13aWR0aDo0OTBweH0KLmNhLW1vZGFsLWJpbzpiZWZvcmV7Y29udGVudDoiQUJPVVQgUFJPRklMRSI7ZGlzcGxheTpibG9jaztjb2xvcjojOTRhM2I4O2ZvbnQtc2l6ZToxMnB4O2xldHRlci1zcGFjaW5nOjJweDtmb250LXdlaWdodDo5MDA7bWFyZ2luLWJvdHRvbToxMnB4fQouY2EtbW9kYWwtZGV0YWlsc3tkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnI7Z2FwOjEycHg7bWFyZ2luLXRvcDoyOHB4fQouY2EtbW9kYWwtZGV0YWlscyBkaXZ7cGFkZGluZzoxOHB4IDEycHg7Ym9yZGVyLXJhZGl1czoyMHB4O2JhY2tncm91bmQ6I2Y4ZmFmYztib3JkZXI6MXB4IHNvbGlkICNlNWVhZjB9Ci5jYS1tb2RhbC1kZXRhaWxzIGJ7ZGlzcGxheTpibG9jaztmb250LXNpemU6MTFweDtjb2xvcjojOTRhM2I4O3RleHQtdHJhbnNmb3JtOnVwcGVyY2FzZTttYXJnaW4tYm90dG9tOjhweH0KLmNhLW1vZGFsLWRldGFpbHMgc3Bhbntmb250LXNpemU6MTZweDtjb2xvcjojMTExODI3O2ZvbnQtd2VpZ2h0OjkwMH0KLmNhLW1vZGFsLXNvY2lhbHtkaXNwbGF5OmZsZXg7Z2FwOjE0cHg7bWFyZ2luLXRvcDoyNHB4O2p1c3RpZnktY29udGVudDpjZW50ZXI7ZmxleC13cmFwOndyYXB9Ci5jYS1tb2RhbC1zb2NpYWwgYXt3aWR0aDo1MHB4O2hlaWdodDo1MHB4O3BhZGRpbmc6MDtib3JkZXItcmFkaXVzOjUwJTtkaXNwbGF5OmlubGluZS1mbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO3RleHQtZGVjb3JhdGlvbjpub25lO2JhY2tncm91bmQ6I2Y0ZjhmZjtjb2xvcjojMjU2M2ViO2ZvbnQtc2l6ZToxOHB4O2ZvbnQtd2VpZ2h0OjkwMDtib3JkZXI6MXB4IHNvbGlkICNlZGYyZjg7dHJhbnNpdGlvbjouMnN9Ci5jYS1tb2RhbC1zb2NpYWwgYTpob3Zlcnt0cmFuc2Zvcm06dHJhbnNsYXRlWSgtMnB4KTtiYWNrZ3JvdW5kOiNlYWYyZmZ9Ci5jYS1tb2RhbC1hY3Rpb25ze2Rpc3BsYXk6bm9uZX0KLmNhLW1vZGFsLWJvdHRvbS1hY3Rpb25ze2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIDFmcjtnYXA6MTJweDttYXJnaW4tdG9wOjIycHh9Ci5jYS1tb2RhbC1ib3R0b20tYWN0aW9ucyBidXR0b257aGVpZ2h0OjUycHg7Ym9yZGVyOjA7Ym9yZGVyLXJhZGl1czoxNnB4O2ZvbnQtc2l6ZToxNXB4O2ZvbnQtd2VpZ2h0OjkwMDtjdXJzb3I6cG9pbnRlcjt0cmFuc2l0aW9uOi4yc30KLmNhLW1vZGFsLXNoYXJle2JhY2tncm91bmQ6I2VlZjNmYTtjb2xvcjojMzM0MTU1fQouY2EtbW9kYWwtcHJvZmlsZS1idG57YmFja2dyb3VuZDojMjU2M2ViO2NvbG9yOiNmZmY7Ym94LXNoYWRvdzowIDEwcHggMjRweCByZ2JhKDM3LDk5LDIzNSwuMjApfQouY2EtbW9kYWwtYm90dG9tLWFjdGlvbnMgYnV0dG9uOmhvdmVye3RyYW5zZm9ybTp0cmFuc2xhdGVZKC0xcHgpfQpAbWVkaWEobWF4LXdpZHRoOjYwMHB4KXsKICAgIC5jYS1tb2RhbC1ib3h7Ym9yZGVyLXJhZGl1czoyNHB4O21heC1oZWlnaHQ6OTV2aH0KICAgIC5jYS1tb2RhbC1jb3ZlcntoZWlnaHQ6MTU1cHh9CiAgICAuY2EtbW9kYWwtY292ZXIgaW1ne3dpZHRoOjEyMHB4O2hlaWdodDoxMjBweDtib3R0b206LTU4cHg7Ym9yZGVyLXdpZHRoOjZweH0KICAgIC5jYS1tb2RhbC1jb250ZW50e3BhZGRpbmc6NzNweCAxOHB4IDIycHh9CiAgICAuY2EtbW9kYWwtY29udGVudCBoM3tmb250LXNpemU6MjdweH0KICAgIC5jYS1tb2RhbC1yb2xle2ZvbnQtc2l6ZToxNHB4O21hcmdpbi1ib3R0b206MjJweH0KICAgIC5jYS1tb2RhbC1iaW97Zm9udC1zaXplOjEzcHg7bGluZS1oZWlnaHQ6MS43fQogICAgLmNhLW1vZGFsLWRldGFpbHMgZGl2e3BhZGRpbmc6MTRweCAxMHB4O2JvcmRlci1yYWRpdXM6MTZweH0KICAgIC5jYS1tb2RhbC1kZXRhaWxzIHNwYW57Zm9udC1zaXplOjEzcHh9CiAgICAuY2EtbW9kYWwtc29jaWFsIGF7d2lkdGg6NDZweDtoZWlnaHQ6NDZweH0KICAgIC5jYS1tb2RhbC1ib3R0b20tYWN0aW9uc3tnYXA6OXB4fQogICAgLmNhLW1vZGFsLWJvdHRvbS1hY3Rpb25zIGJ1dHRvbntoZWlnaHQ6NDhweDtmb250LXNpemU6MTNweDtib3JkZXItcmFkaXVzOjE0cHh9Cn0KCkBtZWRpYShtYXgtd2lkdGg6OTAwcHgpewogICAgLmNhLWFkbWluLWNhcmR7ZmxleC1iYXNpczpjYWxjKCgxMDAlIC0gMThweCkvMil9CiAgICAuY2EtYmVuZWZpdC1ncmlke2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnIgMWZyfQogICAgLmNhLXJ1bGUtbGlzdHtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyfQp9CkBtZWRpYShtYXgtd2lkdGg6NjAwcHgpewogICAgLmNhLXNsaWRlci1zaGVsbHtwYWRkaW5nOjdweCAzN3B4IDE0cHh9CiAgICAuY2EtdHJhY2t7Z2FwOjEwcHh9CiAgICAuY2EtYWRtaW4tY2FyZHtmbGV4LWJhc2lzOmNhbGMoKDEwMCUgLSAxMHB4KS8yKTtib3JkZXItcmFkaXVzOjE2cHh9CiAgICAuY2EtYWRtaW4tcGhvdG8td3JhcHtoZWlnaHQ6MTQ1cHh9CiAgICAuY2EtYWRtaW4tbG9nby1zdGlja2Vye3dpZHRoOjMycHg7aGVpZ2h0OjMycHg7bGVmdDo4cHg7dG9wOjhweDtwYWRkaW5nOjNweH0KICAgIC5jYS1hZG1pbi12ZXJpZmllZHtyaWdodDo3cHg7dG9wOjdweDtwYWRkaW5nOjRweCA2cHg7Zm9udC1zaXplOjdweH0KICAgIC5jYS1hZG1pbi1ib2R5e3BhZGRpbmc6MTBweH0KICAgIC5jYS1hZG1pbi1uYW1le2ZvbnQtc2l6ZToxM3B4O21hcmdpbi1ib3R0b206M3B4fQogICAgLmNhLWFkbWluLXJvbGV7Zm9udC1zaXplOjhweDttYXJnaW4tYm90dG9tOjdweDt3aGl0ZS1zcGFjZTpub3dyYXA7b3ZlcmZsb3c6aGlkZGVuO3RleHQtb3ZlcmZsb3c6ZWxsaXBzaXN9CiAgICAuY2EtYWRtaW4tbWV0YXtkaXNwbGF5OmJsb2NrfQogICAgLmNhLWFkbWluLW1ldGEgZGl2e2Rpc3BsYXk6bm9uZX0KICAgIC5jYS1hZG1pbi1tZXRhIGRpdjpudGgtY2hpbGQoMil7ZGlzcGxheTpibG9jaztiYWNrZ3JvdW5kOiNlZmY2ZmY7Ym9yZGVyOjA7Ym9yZGVyLXJhZGl1czo5OTlweDtwYWRkaW5nOjdweCA1cHg7dGV4dC1hbGlnbjpjZW50ZXJ9CiAgICAuY2EtYWRtaW4tbWV0YSBkaXY6bnRoLWNoaWxkKDIpIGJ7ZGlzcGxheTpub25lfQogICAgLmNhLWFkbWluLW1ldGEgZGl2Om50aC1jaGlsZCgyKSBzcGFue2ZvbnQtc2l6ZTo5cHg7Zm9udC13ZWlnaHQ6OTAwO2NvbG9yOiMyNTYzZWI7dGV4dC10cmFuc2Zvcm06dXBwZXJjYXNlfQogICAgLmNhLW9wZW4tcHJvZmlsZXttYXJnaW4tdG9wOjhweDtoZWlnaHQ6MzRweDtib3JkZXItcmFkaXVzOjlweDtmb250LXNpemU6OXB4O3BhZGRpbmc6MCA0cHh9CiAgICAuY2Etc2xpZGVyLWJ0bnt3aWR0aDozNHB4O2hlaWdodDozNHB4O2ZvbnQtc2l6ZToxMXB4fQogICAgLmNhLWJlbmVmaXQtZ3JpZCwuY2EtY2VydC1ncmlke2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnJ9CiAgICAuY2EtY2VydC1zZWN0aW9uLC5jYS1hY3Rpdml0eXtwYWRkaW5nOjIxcHh9CiAgICAuY2EtbW9kYWwtZGV0YWlsc3tncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyfQp9CgoKLyogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgIENBTVBVUyBBRE1JTiBSVUxFUyAvIEZJUlNULU9QRU4gR0FURQogICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gKi8KLmNhLXJ1bGVzLW92ZXJsYXl7CiAgICBwb3NpdGlvbjpmaXhlZDsKICAgIGluc2V0OjA7CiAgICB6LWluZGV4OjEwMDAwMDA7CiAgICBkaXNwbGF5OmZsZXg7CiAgICBhbGlnbi1pdGVtczpjZW50ZXI7CiAgICBqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyOwogICAgcGFkZGluZzoxNnB4OwogICAgYmFja2dyb3VuZDpyZ2JhKDE1LDIzLDQyLC43Mik7CiAgICBiYWNrZHJvcC1maWx0ZXI6Ymx1cig5cHgpOwp9Ci5jYS1ydWxlcy1vdmVybGF5LmhpZGRlbnsKICAgIGRpc3BsYXk6bm9uZTsKfQouY2EtcnVsZXMtY2FyZHsKICAgIHdpZHRoOm1pbig2ODBweCwxMDAlKTsKICAgIG1heC1oZWlnaHQ6Y2FsYygxMDB2aCAtIDMycHgpOwogICAgb3ZlcmZsb3c6YXV0bzsKICAgIGJhY2tncm91bmQ6I2ZmZjsKICAgIGJvcmRlcjoxcHggc29saWQgI2UyZThmMDsKICAgIGJvcmRlci1yYWRpdXM6MjRweDsKICAgIGJveC1zaGFkb3c6MCAyOHB4IDkwcHggcmdiYSgwLDAsMCwuMjgpOwogICAgcGFkZGluZzoyNXB4OwogICAgYW5pbWF0aW9uOmNhUnVsZXNJbiAuMjVzIGVhc2U7Cn0KLmNhLXJ1bGVzLWNhcmQgaDJ7CiAgICBtYXJnaW46MCAwIDE2cHg7CiAgICBjb2xvcjojMTExODI3OwogICAgZm9udC1zaXplOmNsYW1wKDIxcHgsNHZ3LDI4cHgpOwogICAgbGluZS1oZWlnaHQ6MS4yNTsKICAgIGZvbnQtd2VpZ2h0OjkwMDsKfQouY2EtcnVsZXMtbGlzdHsKICAgIG1hcmdpbjowOwogICAgcGFkZGluZy1sZWZ0OjI0cHg7CiAgICBjb2xvcjojMzM0MTU1Owp9Ci5jYS1ydWxlcy1saXN0IGxpewogICAgcGFkZGluZzo3cHggMDsKICAgIGxpbmUtaGVpZ2h0OjEuNTU7CiAgICBmb250LXNpemU6MTNweDsKfQouY2EtcnVsZXMtd2FybmluZ3sKICAgIG1hcmdpbi10b3A6MTRweDsKICAgIHBhZGRpbmc6MTJweCAxNHB4OwogICAgYm9yZGVyLXJhZGl1czoxMnB4OwogICAgYmFja2dyb3VuZDojZmZmN2VkOwogICAgYm9yZGVyOjFweCBzb2xpZCAjZmVkN2FhOwogICAgY29sb3I6IzlhMzQxMjsKICAgIGZvbnQtc2l6ZToxMnB4OwogICAgbGluZS1oZWlnaHQ6MS42OwogICAgZm9udC13ZWlnaHQ6NzAwOwp9Ci5jYS1ydWxlcy1hZ3JlZXsKICAgIGRpc3BsYXk6ZmxleDsKICAgIGdhcDoxMHB4OwogICAgYWxpZ24taXRlbXM6ZmxleC1zdGFydDsKICAgIG1hcmdpbi10b3A6MTZweDsKICAgIHBhZGRpbmc6MTNweDsKICAgIGJvcmRlcjoxcHggc29saWQgI2RiZTVlZjsKICAgIGJvcmRlci1yYWRpdXM6MTNweDsKICAgIGJhY2tncm91bmQ6I2Y4ZmFmYzsKICAgIGN1cnNvcjpwb2ludGVyOwp9Ci5jYS1ydWxlcy1hZ3JlZSBpbnB1dHsKICAgIHdpZHRoOjE5cHg7CiAgICBoZWlnaHQ6MTlweDsKICAgIGZsZXg6bm9uZTsKICAgIG1hcmdpbi10b3A6MnB4OwogICAgYWNjZW50LWNvbG9yOiMyNTYzZWI7Cn0KLmNhLXJ1bGVzLWFncmVlIHNwYW57CiAgICBjb2xvcjojNDc1NTY5OwogICAgZm9udC1zaXplOjEycHg7CiAgICBsaW5lLWhlaWdodDoxLjY7CiAgICBmb250LXdlaWdodDo3MDA7Cn0KLmNhLXJ1bGVzLWNvbnRpbnVlewogICAgd2lkdGg6MTAwJTsKICAgIGhlaWdodDo1MHB4OwogICAgbWFyZ2luLXRvcDoxNXB4OwogICAgYm9yZGVyOjA7CiAgICBib3JkZXItcmFkaXVzOjEycHg7CiAgICBiYWNrZ3JvdW5kOiMyNTYzZWI7CiAgICBjb2xvcjojZmZmOwogICAgZm9udC1zaXplOjE0cHg7CiAgICBmb250LXdlaWdodDo5MDA7CiAgICBjdXJzb3I6cG9pbnRlcjsKICAgIGJveC1zaGFkb3c6MCA5cHggMjJweCByZ2JhKDM3LDk5LDIzNSwuMjIpOwogICAgdHJhbnNpdGlvbjouMnMgZWFzZTsKfQouY2EtcnVsZXMtY29udGludWU6aG92ZXI6bm90KDpkaXNhYmxlZCl7CiAgICBiYWNrZ3JvdW5kOiMxZDRlZDg7CiAgICB0cmFuc2Zvcm06dHJhbnNsYXRlWSgtMXB4KTsKfQouY2EtcnVsZXMtY29udGludWU6ZGlzYWJsZWR7CiAgICBvcGFjaXR5Oi40ODsKICAgIGN1cnNvcjpub3QtYWxsb3dlZDsKICAgIGJveC1zaGFkb3c6bm9uZTsKfQpAa2V5ZnJhbWVzIGNhUnVsZXNJbnsKICAgIGZyb217b3BhY2l0eTowO3RyYW5zZm9ybTp0cmFuc2xhdGVZKDEwcHgpIHNjYWxlKC45Nyl9CiAgICB0b3tvcGFjaXR5OjE7dHJhbnNmb3JtOnRyYW5zbGF0ZVkoMCkgc2NhbGUoMSl9Cn0KQG1lZGlhKG1heC13aWR0aDo2MDBweCl7CiAgICAuY2EtcnVsZXMtb3ZlcmxheXtwYWRkaW5nOjEwcHh9CiAgICAuY2EtcnVsZXMtY2FyZHsKICAgICAgICBtYXgtaGVpZ2h0OmNhbGMoMTAwdmggLSAyMHB4KTsKICAgICAgICBib3JkZXItcmFkaXVzOjE5cHg7CiAgICAgICAgcGFkZGluZzoxOXB4IDE2cHg7CiAgICB9CiAgICAuY2EtcnVsZXMtbGlzdHtwYWRkaW5nLWxlZnQ6MjFweH0KICAgIC5jYS1ydWxlcy1saXN0IGxpe2ZvbnQtc2l6ZToxMnB4O3BhZGRpbmc6NnB4IDB9Cn0KCjwvc3R5bGU+Cgo8c3R5bGU+Ci8qID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICBNT0JJTEUgTUVOVSBTQUZFVFkKICAgRG9lcyBub3QgY2hhbmdlIHRoZSBleGlzdGluZyBoZWFkZXIgdGhlbWUuCiAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAqLwoKQG1lZGlhIChtYXgtd2lkdGg6IDk5MS45OHB4KXsKCiAgICAjaGVhZGVyLWNvbnRhaW5lciAubmF2YmFyLWNvbGxhcHNlLnNob3d7CiAgICAgICAgZGlzcGxheTpibG9jayAhaW1wb3J0YW50OwogICAgfQoKICAgICNoZWFkZXItY29udGFpbmVyIC5uYXZiYXItdG9nZ2xlcnsKICAgICAgICBjdXJzb3I6cG9pbnRlcjsKICAgIH0KCn0KCgo8L3N0eWxlPgoKCjxzdHlsZT4KI3BheW1lbnRNb2RhbHsKICBwb3NpdGlvbjpmaXhlZCAhaW1wb3J0YW50OwogIGluc2V0OjAgIWltcG9ydGFudDsKICB3aWR0aDoxMDAlICFpbXBvcnRhbnQ7CiAgaGVpZ2h0OjEwMCUgIWltcG9ydGFudDsKICB6LWluZGV4OjIxNDc0ODM2NDcgIWltcG9ydGFudDsKICBkaXNwbGF5Om5vbmU7CiAgYWxpZ24taXRlbXM6Y2VudGVyICFpbXBvcnRhbnQ7CiAganVzdGlmeS1jb250ZW50OmNlbnRlciAhaW1wb3J0YW50OwogIHBhZGRpbmc6MjBweCAhaW1wb3J0YW50OwogIGJveC1zaXppbmc6Ym9yZGVyLWJveCAhaW1wb3J0YW50OwogIGJhY2tncm91bmQ6cmdiYSgwLDAsMCwuNzIpICFpbXBvcnRhbnQ7Cn0KI3BheW1lbnRNb2RhbC5zaG93e2Rpc3BsYXk6ZmxleCAhaW1wb3J0YW50O30KI3BheW1lbnRNb2RhbCAucGF5bWVudC1tb2RhbC1ib3h7CiAgcG9zaXRpb246cmVsYXRpdmUgIWltcG9ydGFudDsKICB6LWluZGV4OjIxNDc0ODM2NDggIWltcG9ydGFudDsKICB3aWR0aDptaW4oNDIwcHgsOTR2dykgIWltcG9ydGFudDsKICBtYXgtaGVpZ2h0OjkydmggIWltcG9ydGFudDsKICBvdmVyZmxvdzphdXRvICFpbXBvcnRhbnQ7CiAgYmFja2dyb3VuZDojZmZmICFpbXBvcnRhbnQ7CiAgYm9yZGVyLXJhZGl1czoyMHB4ICFpbXBvcnRhbnQ7CiAgcGFkZGluZzoyMnB4ICFpbXBvcnRhbnQ7CiAgYm94LXNpemluZzpib3JkZXItYm94ICFpbXBvcnRhbnQ7CiAgYm94LXNoYWRvdzowIDIwcHggNzBweCByZ2JhKDAsMCwwLC4zNSkgIWltcG9ydGFudDsKICB0ZXh0LWFsaWduOmNlbnRlciAhaW1wb3J0YW50Owp9CiNwYXltZW50TW9kYWwgLnFyLWltYWdlewogIGRpc3BsYXk6YmxvY2sgIWltcG9ydGFudDsKICB3aWR0aDptaW4oMzAwcHgsODB2dykgIWltcG9ydGFudDsKICBoZWlnaHQ6YXV0byAhaW1wb3J0YW50OwogIG1heC1oZWlnaHQ6NTV2aCAhaW1wb3J0YW50OwogIG9iamVjdC1maXQ6Y29udGFpbiAhaW1wb3J0YW50OwogIG1hcmdpbjoxNHB4IGF1dG8gIWltcG9ydGFudDsKICBib3JkZXItcmFkaXVzOjEycHggIWltcG9ydGFudDsKfQojcGF5bWVudE1vZGFsQ2xvc2V7CiAgcG9zaXRpb246YWJzb2x1dGUgIWltcG9ydGFudDsKICB0b3A6MTBweCAhaW1wb3J0YW50OwogIHJpZ2h0OjEycHggIWltcG9ydGFudDsKICB3aWR0aDozOHB4ICFpbXBvcnRhbnQ7CiAgaGVpZ2h0OjM4cHggIWltcG9ydGFudDsKICBib3JkZXI6MCAhaW1wb3J0YW50OwogIGJvcmRlci1yYWRpdXM6NTAlICFpbXBvcnRhbnQ7CiAgY3Vyc29yOnBvaW50ZXIgIWltcG9ydGFudDsKICBmb250LXNpemU6MjRweCAhaW1wb3J0YW50OwogIGxpbmUtaGVpZ2h0OjM4cHggIWltcG9ydGFudDsKfQo8L3N0eWxlPgoKPC9oZWFkPgoKPGJvZHk+Cgo8IS0tID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0KICAgICBDQU1QVVMgQURNSU4gUlVMRVMgLSBNVVNUIEFHUkVFIEJFRk9SRSBGT1JNCiAgICAgPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAtLT4KPGRpdiBjbGFzcz0iY2EtcnVsZXMtb3ZlcmxheSIgaWQ9ImNhUnVsZXNPdmVybGF5IiByb2xlPSJkaWFsb2ciCiAgICAgYXJpYS1tb2RhbD0idHJ1ZSIgYXJpYS1sYWJlbGxlZGJ5PSJjYVJ1bGVzVGl0bGUiPgogICAgPGRpdiBjbGFzcz0iY2EtcnVsZXMtY2FyZCI+CiAgICAgICAgPGgyIGlkPSJjYVJ1bGVzVGl0bGUiPvCfjpMgQ2FtcHVzIEFkbWluIOCkrOCkqOCkqOClhyDgpLjgpYcg4KSq4KS54KSy4KWHIOCkp+CljeCkr+CkvuCkqCDgpKbgpYfgpII8L2gyPgoKICAgICAgICA8b2wgY2xhc3M9ImNhLXJ1bGVzLWxpc3QiPgogICAgICAgICAgICA8bGk+4KSF4KSq4KSo4KWHIENvbGxlZ2Ug4KSu4KWH4KSCIEFjdGl2ZSDgpLDgpLngpYfgpILgpaQ8L2xpPgogICAgICAgICAgICA8bGk+U29jaWFsIE1lZGlhIOCkquCksCBBY3RpdmUg4KSw4KS54KWH4KSC4KWkPC9saT4KICAgICAgICAgICAgPGxpPlN0dWRlbnRzIOCkleClhyDgpLLgpL/gpI8gU3R1ZHkgTWF0ZXJpYWwsIEJvb2tzIOCkr+CkviBOb3RlcyDgpIngpKrgpLLgpKzgpY3gpKcg4KSV4KSw4KS+4KSP4KSB4KWkPC9saT4KICAgICAgICAgICAgPGxpPlN0dWRlbnRzIOCkleCliyDgpLngpK7gpL7gpLDgpYcgUGxhdGZvcm0vQ2hhbm5lbCDgpLjgpYcg4KSc4KWL4KSh4KS84KWH4KSC4KWkPC9saT4KICAgICAgICAgICAgPGxpPuCkheCkquCkqOClhyBDb2xsZWdlIOCkruClh+CkgiBQbGF0Zm9ybSDgpJXgpYAgQXdhcmVuZXNzIOCkrOCkouCkvOCkvuCkj+CkgeClpDwvbGk+CiAgICAgICAgICAgIDxsaT5TdHVkZW50cyDgpJXgpYcg4KS44KS+4KSlIOCkqOCkv+Ckr+CkruCkv+CkpCBDb21tdW5pY2F0aW9uIOCksOCkluClh+CkguClpDwvbGk+CiAgICAgICAgICAgIDxsaT5FZHVjYXRpb25hbCBBY3Rpdml0aWVzIOCkruClh+CkgiDgpK/gpYvgpJfgpKbgpL7gpKgg4KSm4KWH4KSC4KWkPC9saT4KICAgICAgICAgICAgPGxpPuCkueCksCAxNCDgpKbgpL/gpKjgpYvgpIIg4KSu4KWH4KSCIOCkleCkri3gpLjgpYct4KSV4KSuIDEgUG9zdCwgU3R1ZHkgTWF0ZXJpYWwg4KSv4KS+IEVkdWNhdGlvbmFsIENvbnRyaWJ1dGlvbiDgpJXgpLDgpYfgpILgpaQ8L2xpPgogICAgICAgICAgICA8bGk+UGxhdGZvcm0g4KSV4KWHIFJ1bGVzIOCklOCksCBHdWlkZWxpbmVzIOCkleCkviDgpKrgpL7gpLLgpKgg4KSV4KSw4KWH4KSC4KWkPC9saT4KICAgICAgICAgICAgPGxpPuCkleClh+CkteCksiBDZXJ0aWZpY2F0ZSDgpK/gpL4gRGVzaWduYXRpb24g4KSV4KWHIOCksuCkv+CkjyDgpIbgpLXgpYfgpKbgpKgg4KSoIOCkleCksOClh+CkguClpDwvbGk+CiAgICAgICAgPC9vbD4KCiAgICAgICAgPGRpdiBjbGFzcz0iY2EtcnVsZXMtd2FybmluZyI+CiAgICAgICAgICAgIOKaoO+4jyBJbmFjdGl2ZSDgpLDgpLngpKjgpYcg4KSv4KS+IOCkqOCkv+CksOCljeCkp+CkvuCksOCkv+CkpCBBY3Rpdml0eSDgpKgg4KSV4KSw4KSo4KWHIOCkquCksCBDYW1wdXMgQWRtaW4gU3RhdHVzCiAgICAgICAgICAgIFN1c3BlbmQvVGVybWluYXRlIOCkleCkv+Ckr+CkviDgpJzgpL4g4KS44KSV4KSk4KS+IOCkueCliOClpAogICAgICAgIDwvZGl2PgoKICAgICAgICA8bGFiZWwgY2xhc3M9ImNhLXJ1bGVzLWFncmVlIiBmb3I9ImNhUnVsZXNBZ3JlZSI+CiAgICAgICAgICAgIDxpbnB1dCBpZD0iY2FSdWxlc0FncmVlIiB0eXBlPSJjaGVja2JveCI+CiAgICAgICAgICAgIDxzcGFuPgogICAgICAgICAgICAgICAg4KSu4KWI4KSC4KSo4KWHIOCkiuCkquCksCDgpKbgpL/gpI8g4KSX4KSPIOCkuOCkreClgCBSdWxlcyAmYW1wOyBSZXNwb25zaWJpbGl0aWVzIOCkquCkouCkvCDgpLLgpL/gpI8g4KS54KWI4KSCIOCklOCksAogICAgICAgICAgICAgICAg4KS44KSu4KSd4KSk4KS+L+CkuOCkruCkneCkpOClgCDgpLngpYLgpIEg4KSV4KS/IENhbXB1cyBBZG1pbiDgpJXgpYfgpLXgpLIg4KSP4KSVIERlc2lnbmF0aW9uIOCkqOCkueClgOCkgiwg4KSs4KSy4KWN4KSV4KS/CiAgICAgICAgICAgICAgICDgpI/gpJUg4KSc4KS/4KSu4KWN4KSu4KWH4KSm4KS+4KSw4KWAIOCkueCliOClpCDgpK7gpYjgpIIg4KS44KSt4KWAIOCkqOCkv+Ckr+CkruCli+CkgiDgpJXgpL4g4KSq4KS+4KSy4KSoIOCkleCksOCkqOClhyDgpJTgpLAg4KSo4KS/4KSv4KSu4KS/4KSkIOCksOClguCkqiDgpLjgpYcKICAgICAgICAgICAgICAgIOCkr+Cli+Ckl+CkpuCkvuCkqCDgpKbgpYfgpKjgpYcg4KSV4KWHIOCksuCkv+CkjyDgpLjgpLngpK7gpKQg4KS54KWC4KSB4KWkCiAgICAgICAgICAgIDwvc3Bhbj4KICAgICAgICA8L2xhYmVsPgoKICAgICAgICA8YnV0dG9uIGlkPSJjYVJ1bGVzQ29udGludWUiIGNsYXNzPSJjYS1ydWxlcy1jb250aW51ZSIgdHlwZT0iYnV0dG9uIiBkaXNhYmxlZD4KICAgICAgICAgICAg4piRIEkgQWdyZWUgJmFtcDsgQ29udGludWUKICAgICAgICA8L2J1dHRvbj4KICAgIDwvZGl2Pgo8L2Rpdj4KCgoKCjwhLS0gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICAgIFJFR0lTVFJBVElPTiBQQVlNRU5UIFFSIE1PREFMCiAgICAgPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAtLT4KPGRpdiBjbGFzcz0icGF5bWVudC1tb2RhbCIgaWQ9InBheW1lbnRNb2RhbCIgYXJpYS1oaWRkZW49InRydWUiPgogICAgPGRpdiBjbGFzcz0icGF5bWVudC1tb2RhbC1ib3giIHJvbGU9ImRpYWxvZyIgYXJpYS1tb2RhbD0idHJ1ZSIgYXJpYS1sYWJlbGxlZGJ5PSJwYXltZW50TW9kYWxUaXRsZSI+CiAgICAgICAgPGJ1dHRvbiBjbGFzcz0icGF5bWVudC1tb2RhbC1jbG9zZSIgaWQ9InBheW1lbnRNb2RhbENsb3NlIiB0eXBlPSJidXR0b24iIGFyaWEtbGFiZWw9IkNsb3NlIj4KICAgICAgICAgICAgPGkgY2xhc3M9ImZhcyBmYS10aW1lcyI+PC9pPgogICAgICAgIDwvYnV0dG9uPgogICAgICAgIDxoMyBpZD0icGF5bWVudE1vZGFsVGl0bGUiPvCfkrMgUmVnaXN0cmF0aW9uIFBheW1lbnQ8L2gzPgogICAgICAgIDxwPkNhbXB1cyBBZG1pbiByZWdpc3RyYXRpb24g4KSG4KSX4KWHIOCkrOCkouCkvOCkvuCkqOClhyDgpJXgpYcg4KSy4KS/4KSPIOCkquCkueCksuClhyA8Yj7igrk0OSByZWdpc3RyYXRpb24gZmVlPC9iPiDgpJXgpL4gcGF5bWVudCDgpJXgpLDgpYfgpILgpaQg4KSo4KWA4KSa4KWHIOCkpuCkv+CkjyDgpJfgpI8gUVIg4KSV4KWLIHNjYW4g4KSV4KSw4KSV4KWHIHBheW1lbnQg4KSV4KSw4KWH4KSC4KWkPC9wPgogICAgICAgIDxkaXYgY2xhc3M9InBheW1lbnQtYW1vdW50Ij5SZWdpc3RyYXRpb24gRmVlOiDigrk0OTwvZGl2PgogICAgICAgIDxpbWcgY2xhc3M9InFyLWltYWdlIiBzcmM9Imh0dHBzOi8vYW51YmhhdmZpbmFuY2Uud29yZHByZXNzLmNvbS93cC1jb250ZW50L3VwbG9hZHMvMjAyNi8wOS9pbWdfMjAyNjA5MjBfMjA0MzIwMjIyNzU0OTA5NzA2MTgyNTU1OS5wbmciIGFsdD0i4oK5NDkgUmVnaXN0cmF0aW9uIFBheW1lbnQgUVIgQ29kZSI+CiAgICAgICAgPHAgY2xhc3M9InBheW1lbnQtbW9kYWwtd2FybmluZyI+CiAgICAgICAgICAgIOKaoO+4jyBQYXltZW50IOCkleCksOCkqOClhyDgpJXgpYcg4KSs4KS+4KSmIOCkheCkquCkqOCkviA8Yj5VVFIgLyBUcmFuc2FjdGlvbiBJRDwvYj4gZm9ybSDgpK7gpYfgpIIg4KSm4KSw4KWN4KScIOCkleCksOCkqOCkviDgpIXgpKjgpL/gpLXgpL7gpLDgpY3gpK8g4KS54KWI4KWkCiAgICAgICAgICAgIOCkl+CksuCkpCDgpK/gpL4gdW52ZXJpZmlhYmxlIHRyYW5zYWN0aW9uIGRldGFpbHMg4KSu4KS/4KSy4KSo4KWHIOCkquCksCBhcHBsaWNhdGlvbiByZWplY3Qg4KSV4KWAIOCknOCkviDgpLjgpJXgpKTgpYAg4KS54KWI4KWkCiAgICAgICAgPC9wPgogICAgICAgIDxidXR0b24gY2xhc3M9InBheW1lbnQtZG9uZS1idG4iIGlkPSJwYXltZW50RG9uZUJ0biIgdHlwZT0iYnV0dG9uIj4KICAgICAgICAgICAg4pyTIFBheW1lbnQgRG9uZSDigJQgRW50ZXIgVVRSCiAgICAgICAgPC9idXR0b24+CiAgICA8L2Rpdj4KPC9kaXY+Cgo8IS0tID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0KICAgICBTSEFSRUQgSEVBREVSCiAgICAgSU1QT1JUQU5UOiBoZWFkZXIuaHRtbCBtdXN0IGJlIGluIHRoZSBzYW1lIGZvbGRlci4KICAgICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09IC0tPgo8ZGl2IGlkPSJoZWFkZXItY29udGFpbmVyIj48L2Rpdj4KCjxkaXYgaWQ9InBhZ2UtY29udGVudCI+Cgo8c2VjdGlvbiBjbGFzcz0icGFnZS13cmFwIj4KPGRpdiBjbGFzcz0iZm9ybS1zaGVsbCI+CgogICAgPGRpdiBjbGFzcz0iaGVybyByZXZlYWwtb24tc2Nyb2xsIj4KICAgICAgICA8c3BhbiBjbGFzcz0iYmFkZ2UiPvCfmoAgQ2FtcHVzIEFkbWluIEhpcmluZzwvc3Bhbj4KICAgICAgICA8aDE+QmVjb21lIGEgQ2FtcHVzIEFkbWluIGF0IDxzcGFuPkRpcGxvbWEgRW5naW5lZXJzPC9zcGFuPjwvaDE+CiAgICAgICAgPHA+CiAgICAgICAgICAgIEhlbHAgc3R1ZGVudHMgYXQgeW91ciBjb2xsZWdlIGRpc2NvdmVyIE5vdGVzLCBQWVFzLCB1cGRhdGVzLAogICAgICAgICAgICBndWlkYW5jZSBhbmQgdXNlZnVsIGVuZ2luZWVyaW5nIHJlc291cmNlcy4gRmlsbCBvdXQgdGhlIGZvcm0KICAgICAgICAgICAgY2FyZWZ1bGx5IGFuZCBzdWJtaXQgeW91ciBhcHBsaWNhdGlvbiBmb3IgcmV2aWV3LgogICAgICAgIDwvcD4KCiAgICAgICAgPGRpdiBjbGFzcz0iaW5mby1ncmlkIj4KICAgICAgICAgICAgPGRpdiBjbGFzcz0iaW5mby1ib3giPgogICAgICAgICAgICAgICAgPHN0cm9uZz7wn46TIFN0dWRlbnQgQ29tbXVuaXR5PC9zdHJvbmc+CiAgICAgICAgICAgICAgICA8c21hbGw+Q29ubmVjdCBzdHVkZW50cyB3aXRoIHVzZWZ1bCBEaXBsb21hIEVuZ2luZWVycyByZXNvdXJjZXMuPC9zbWFsbD4KICAgICAgICAgICAgPC9kaXY+CiAgICAgICAgICAgIDxkaXYgY2xhc3M9ImluZm8tYm94Ij4KICAgICAgICAgICAgICAgIDxzdHJvbmc+8J+TmiBBY2FkZW1pYyBTdXBwb3J0PC9zdHJvbmc+CiAgICAgICAgICAgICAgICA8c21hbGw+U2hhcmUgbm90ZXMsIFBZUXMsIHVwZGF0ZXMgYW5kIGltcG9ydGFudCBpbmZvcm1hdGlvbi48L3NtYWxsPgogICAgICAgICAgICA8L2Rpdj4KICAgICAgICAgICAgPGRpdiBjbGFzcz0iaW5mby1ib3giPgogICAgICAgICAgICAgICAgPHN0cm9uZz7wn6SdIENvb3JkaW5hdGlvbjwvc3Ryb25nPgogICAgICAgICAgICAgICAgPHNtYWxsPlN1cHBvcnQgY29tbXVuaWNhdGlvbiBhbmQgc3R1ZGVudCBhY3Rpdml0aWVzIG9uIGNhbXB1cy48L3NtYWxsPgogICAgICAgICAgICA8L2Rpdj4KICAgICAgICA8L2Rpdj4KICAgIDwvZGl2PgoKICAgIDxkaXYgY2xhc3M9ImZvcm0tY2FyZCByZXZlYWwtb24tc2Nyb2xsIj4KCiAgICAgICAgPGRpdiBjbGFzcz0iZm9ybS1oZWFkIj4KICAgICAgICAgICAgPGgyPkNhbXB1cyBBZG1pbiBBcHBsaWNhdGlvbiBGb3JtPC9oMj4KICAgICAgICAgICAgPHA+RmllbGRzIG1hcmtlZCB3aXRoIDxiPio8L2I+IGFyZSByZXF1aXJlZC48L3A+CiAgICAgICAgPC9kaXY+CgogICAgICAgIDxmb3JtIGlkPSJjYW1wdXNBZG1pbkZvcm0iIGVuY3R5cGU9Im11bHRpcGFydC9mb3JtLWRhdGEiIG5vdmFsaWRhdGU+CgogICAgICAgICAgICA8ZGl2IGNsYXNzPSJzZWN0aW9uLXRpdGxlIj5QZXJzb25hbCBJbmZvcm1hdGlvbjwvZGl2PgoKICAgICAgICAgICAgPGRpdiBjbGFzcz0iZ3JpZCI+CgogICAgICAgICAgICAgICAgPGRpdiBjbGFzcz0iZmllbGQiPgogICAgICAgICAgICAgICAgICAgIDxsYWJlbCBmb3I9ImZ1bGxOYW1lIj5GdWxsIE5hbWUgPHNwYW4gY2xhc3M9InJlcSI+Kjwvc3Bhbj48L2xhYmVsPgogICAgICAgICAgICAgICAgICAgIDxpbnB1dCBpZD0iZnVsbE5hbWUiIG5hbWU9IkZ1bGwgTmFtZSIgdHlwZT0idGV4dCIKICAgICAgICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9IkVudGVyIHlvdXIgZnVsbCBuYW1lIiByZXF1aXJlZD4KICAgICAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJlbWFpbCI+RW1haWwgQWRkcmVzcyA8c3BhbiBjbGFzcz0icmVxIj4qPC9zcGFuPjwvbGFiZWw+CiAgICAgICAgICAgICAgICAgICAgPGlucHV0IGlkPSJlbWFpbCIgbmFtZT0iRW1haWwiIHR5cGU9ImVtYWlsIgogICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj0iRW50ZXIgeW91ciBlbWFpbCIgcmVxdWlyZWQ+CiAgICAgICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPSJmaWVsZCI+CiAgICAgICAgICAgICAgICAgICAgPGxhYmVsIGZvcj0ibW9iaWxlIj5XaGF0c0FwcCAvIENvbnRhY3QgTnVtYmVyIDxzcGFuIGNsYXNzPSJyZXEiPio8L3NwYW4+PC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICA8aW5wdXQgaWQ9Im1vYmlsZSIgbmFtZT0iV2hhdHNBcHAgLyBDb250YWN0IE51bWJlciIKICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT0idGVsIiBpbnB1dG1vZGU9Im51bWVyaWMiIG1heGxlbmd0aD0iMTAiCiAgICAgICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPSIxMC1kaWdpdCBtb2JpbGUgbnVtYmVyIiByZXF1aXJlZD4KICAgICAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJjb2xsZWdlIj5Db2xsZWdlIE5hbWUgPHNwYW4gY2xhc3M9InJlcSI+Kjwvc3Bhbj48L2xhYmVsPgogICAgICAgICAgICAgICAgICAgIDxpbnB1dCBpZD0iY29sbGVnZSIgbmFtZT0iQ29sbGVnZSBOYW1lIiB0eXBlPSJ0ZXh0IgogICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj0iRW50ZXIgY29sbGVnZSBuYW1lIiByZXF1aXJlZD4KICAgICAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJjaXR5Ij5DaXR5IC8gRGlzdHJpY3QgPHNwYW4gY2xhc3M9InJlcSI+Kjwvc3Bhbj48L2xhYmVsPgogICAgICAgICAgICAgICAgICAgIDxpbnB1dCBpZD0iY2l0eSIgbmFtZT0iQ2l0eSAvIERpc3RyaWN0IiB0eXBlPSJ0ZXh0IgogICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj0iRW50ZXIgY2l0eSBvciBkaXN0cmljdCIgcmVxdWlyZWQ+CiAgICAgICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPSJmaWVsZCI+CiAgICAgICAgICAgICAgICAgICAgPGxhYmVsIGZvcj0iYnJhbmNoIj5CcmFuY2ggPHNwYW4gY2xhc3M9InJlcSI+Kjwvc3Bhbj48L2xhYmVsPgogICAgICAgICAgICAgICAgICAgIDxzZWxlY3QgaWQ9ImJyYW5jaCIgbmFtZT0iQnJhbmNoIiByZXF1aXJlZD4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT0iIj5TZWxlY3QgQnJhbmNoPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+Q2l2aWwgRW5naW5lZXJpbmc8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj5Db21wdXRlciBTY2llbmNlIC8gSVQ8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj5NZWNoYW5pY2FsIEVuZ2luZWVyaW5nPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+RWxlY3RyaWNhbCBFbmdpbmVlcmluZzwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPkVsZWN0cm9uaWNzIEVuZ2luZWVyaW5nPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+QWdyaWN1bHR1cmUgRW5naW5lZXJpbmc8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj5EYWlyeSBFbmdpbmVlcmluZzwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPkNoZW1pY2FsIEVuZ2luZWVyaW5nPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+T3RoZXI8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD4KICAgICAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJ5ZWFyIj5DdXJyZW50IFllYXIgPHNwYW4gY2xhc3M9InJlcSI+Kjwvc3Bhbj48L2xhYmVsPgogICAgICAgICAgICAgICAgICAgIDxzZWxlY3QgaWQ9InllYXIiIG5hbWU9IkN1cnJlbnQgWWVhciIgcmVxdWlyZWQ+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9IiI+U2VsZWN0IFllYXI8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj4xc3QgWWVhcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjJuZCBZZWFyPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+M3JkIFllYXI8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD4KICAgICAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJzZW1lc3RlciI+Q3VycmVudCBTZW1lc3RlciA8c3BhbiBjbGFzcz0icmVxIj4qPC9zcGFuPjwvbGFiZWw+CiAgICAgICAgICAgICAgICAgICAgPHNlbGVjdCBpZD0ic2VtZXN0ZXIiIG5hbWU9IkN1cnJlbnQgU2VtZXN0ZXIiIHJlcXVpcmVkPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPSIiPlNlbGVjdCBTZW1lc3Rlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjFzdCBTZW1lc3Rlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjJuZCBTZW1lc3Rlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjNyZCBTZW1lc3Rlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjR0aCBTZW1lc3Rlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjV0aCBTZW1lc3Rlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjZ0aCBTZW1lc3Rlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgIDwvc2VsZWN0PgogICAgICAgICAgICAgICAgPC9kaXY+CgogICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgIDxkaXYgY2xhc3M9InNlY3Rpb24tdGl0bGUiPkNhbXB1cyAmIENvbW11bml0eTwvZGl2PgoKICAgICAgICAgICAgPGRpdiBjbGFzcz0iZ3JpZCI+CgogICAgICAgICAgICAgICAgPGRpdiBjbGFzcz0iZmllbGQiPgogICAgICAgICAgICAgICAgICAgIDxsYWJlbCBmb3I9InJlYWNoIj5EaXJlY3QgU3R1ZGVudCBSZWFjaCA8c3BhbiBjbGFzcz0icmVxIj4qPC9zcGFuPjwvbGFiZWw+CiAgICAgICAgICAgICAgICAgICAgPHNlbGVjdCBpZD0icmVhY2giIG5hbWU9IkRpcmVjdCBTdHVkZW50IFJlYWNoIiByZXF1aXJlZD4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT0iIj5TZWxlY3Q8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj5CZWxvdyAyNSBzdHVkZW50czwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjI1IC0gNTAgc3R1ZGVudHM8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj41MCAtIDEwMCBzdHVkZW50czwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjEwMCAtIDI1MCBzdHVkZW50czwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjI1MCsgc3R1ZGVudHM8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD4KICAgICAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJyb2xlIj5Db2xsZWdlIFJvbGUgPHNwYW4gY2xhc3M9InJlcSI+Kjwvc3Bhbj48L2xhYmVsPgogICAgICAgICAgICAgICAgICAgIDxzZWxlY3QgaWQ9InJvbGUiIG5hbWU9IkNvbGxlZ2UgUm9sZSIgcmVxdWlyZWQ+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9IiI+U2VsZWN0PC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+U3R1ZGVudDwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPkNsYXNzIFJlcHJlc2VudGF0aXZlPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+U3R1ZGVudCBDb29yZGluYXRvcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPkNsdWIgLyBTb2NpZXR5IE1lbWJlcjwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPlN0dWRlbnQgTGVhZGVyPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+T3RoZXI8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD4KICAgICAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9ImZpZWxkIGZ1bGwiPgogICAgICAgICAgICAgICAgICAgIDxsYWJlbD5TdHJvbmdlc3QgU2tpbGxzIDxzcGFuIGNsYXNzPSJyZXEiPio8L3NwYW4+PC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPSJza2lsbHMiPgogICAgICAgICAgICAgICAgICAgICAgICA8bGFiZWwgY2xhc3M9ImNoZWNrIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dCB0eXBlPSJjaGVja2JveCIgbmFtZT0iU2tpbGxzIiB2YWx1ZT0iQ29tbXVuaWNhdGlvbiI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5Db21tdW5pY2F0aW9uPC9zcGFuPgogICAgICAgICAgICAgICAgICAgICAgICA8L2xhYmVsPgogICAgICAgICAgICAgICAgICAgICAgICA8bGFiZWwgY2xhc3M9ImNoZWNrIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dCB0eXBlPSJjaGVja2JveCIgbmFtZT0iU2tpbGxzIiB2YWx1ZT0iU29jaWFsIE1lZGlhIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPlNvY2lhbCBNZWRpYTwvc3Bhbj4KICAgICAgICAgICAgICAgICAgICAgICAgPC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICAgICAgPGxhYmVsIGNsYXNzPSJjaGVjayI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXQgdHlwZT0iY2hlY2tib3giIG5hbWU9IlNraWxscyIgdmFsdWU9IkNvbnRlbnQgU2hhcmluZyI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5Db250ZW50IFNoYXJpbmc8L3NwYW4+CiAgICAgICAgICAgICAgICAgICAgICAgIDwvbGFiZWw+CiAgICAgICAgICAgICAgICAgICAgICAgIDxsYWJlbCBjbGFzcz0iY2hlY2siPgogICAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0IHR5cGU9ImNoZWNrYm94IiBuYW1lPSJTa2lsbHMiIHZhbHVlPSJTdHVkZW50IENvb3JkaW5hdGlvbiI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5TdHVkZW50IENvb3JkaW5hdGlvbjwvc3Bhbj4KICAgICAgICAgICAgICAgICAgICAgICAgPC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICAgICAgPGxhYmVsIGNsYXNzPSJjaGVjayI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXQgdHlwZT0iY2hlY2tib3giIG5hbWU9IlNraWxscyIgdmFsdWU9IkxlYWRlcnNoaXAiPgogICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+TGVhZGVyc2hpcDwvc3Bhbj4KICAgICAgICAgICAgICAgICAgICAgICAgPC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICAgICAgPGxhYmVsIGNsYXNzPSJjaGVjayI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXQgdHlwZT0iY2hlY2tib3giIG5hbWU9IlNraWxscyIgdmFsdWU9IlRlY2huaWNhbCI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5UZWNobmljYWw8L3NwYW4+CiAgICAgICAgICAgICAgICAgICAgICAgIDwvbGFiZWw+CiAgICAgICAgICAgICAgICAgICAgPC9kaXY+CiAgICAgICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPSJmaWVsZCBmdWxsIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJtb3RpdmF0aW9uIj5XaHkgZG8geW91IHdhbnQgdG8gYmVjb21lIGEgQ2FtcHVzIEFkbWluPyA8c3BhbiBjbGFzcz0icmVxIj4qPC9zcGFuPjwvbGFiZWw+CiAgICAgICAgICAgICAgICAgICAgPHRleHRhcmVhIGlkPSJtb3RpdmF0aW9uIiBuYW1lPSJXaHkgZG8geW91IHdhbnQgdG8gYmVjb21lIGEgQ2FtcHVzIEFkbWluPyIKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9IlRlbGwgdXMgd2h5IHlvdSB3YW50IHRvIGpvaW4uLi4iIHJlcXVpcmVkPjwvdGV4dGFyZWE+CiAgICAgICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPSJmaWVsZCBmdWxsIj4KICAgICAgICAgICAgICAgICAgICA8bGFiZWwgZm9yPSJjb250cmlidXRpb24iPkhvdyBjYW4geW91IGNvbnRyaWJ1dGU/IDxzcGFuIGNsYXNzPSJyZXEiPio8L3NwYW4+PC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICA8dGV4dGFyZWEgaWQ9ImNvbnRyaWJ1dGlvbiIgbmFtZT0iSG93IGNhbiB5b3UgY29udHJpYnV0ZT8iCiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPSJOb3RlcywgUFlRcywgdXBkYXRlcywgY29vcmRpbmF0aW9uLCBwcm9tb3Rpb24sIGZlZWRiYWNrLi4uIgogICAgICAgICAgICAgICAgICAgICAgICAgICAgICByZXF1aXJlZD48L3RleHRhcmVhPgogICAgICAgICAgICAgICAgPC9kaXY+CgogICAgICAgICAgICAgICAgPGRpdiBjbGFzcz0iZmllbGQiPgogICAgICAgICAgICAgICAgICAgIDxsYWJlbCBmb3I9InRpbWUiPkRhaWx5IHRpbWUgeW91IGNhbiBjb250cmlidXRlIDxzcGFuIGNsYXNzPSJyZXEiPio8L3NwYW4+PC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICA8c2VsZWN0IGlkPSJ0aW1lIiBuYW1lPSJEYWlseSBDb250cmlidXRpb24gVGltZSIgcmVxdWlyZWQ+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9IiI+U2VsZWN0PC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24+TGVzcyB0aGFuIDMwIG1pbnV0ZXM8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj4zMCAtIDYwIG1pbnV0ZXM8L29wdGlvbj4KICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbj4xIC0gMiBob3Vyczwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPjIrIGhvdXJzPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgPC9zZWxlY3Q+CiAgICAgICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPSJmaWVsZCI+CiAgICAgICAgICAgICAgICAgICAgPGxhYmVsIGZvcj0icHJldmlvdXMiPkhhdmUgeW91IG1hbmFnZWQgYSBzdHVkZW50IGNvbW11bml0eSBiZWZvcmU/IDxzcGFuIGNsYXNzPSJyZXEiPio8L3NwYW4+PC9sYWJlbD4KICAgICAgICAgICAgICAgICAgICA8c2VsZWN0IGlkPSJwcmV2aW91cyIgbmFtZT0iTWFuYWdlZCBTdHVkZW50IENvbW11bml0eSBCZWZvcmUiIHJlcXVpcmVkPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPSIiPlNlbGVjdDwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPlllczwvb3B0aW9uPgogICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uPk5vPC9vcHRpb24+CiAgICAgICAgICAgICAgICAgICAgPC9zZWxlY3Q+CiAgICAgICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgPGRpdiBjbGFzcz0ic2VjdGlvbi10aXRsZSI+UHJvZmlsZSBQaG90bzwvZGl2PgoKICAgICAgICAgICAgPGRpdiBjbGFzcz0icGhvdG8tYm94Ij4KICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9InBob3RvLXJvdyI+CiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz0icGhvdG8tcHJldmlldyIgaWQ9InBob3RvUHJldmlldyI+CiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGlkPSJwaG90b0ljb24iPvCfkaQ8L3NwYW4+CiAgICAgICAgICAgICAgICAgICAgICAgIDxpbWcgaWQ9InByZXZpZXdJbWciIGFsdD0iUHJvZmlsZSBwcmV2aWV3Ij4KICAgICAgICAgICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz0icGhvdG8tdGV4dCI+CiAgICAgICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+VXBsb2FkIHlvdXIgcGhvdG88L3N0cm9uZz4KICAgICAgICAgICAgICAgICAgICAgICAgPHNtYWxsPk9wdGlvbmFsIGJ1dCByZWNvbW1lbmRlZC4gSlBHL1BORy9XZWJQLCBtYXggMiBNQi48L3NtYWxsPgogICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXQgaWQ9InByb2ZpbGVQaG90byIgbmFtZT0iUHJvZmlsZSBQaG90byIKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9ImZpbGUiIGFjY2VwdD0iaW1hZ2UvanBlZyxpbWFnZS9wbmcsaW1hZ2Uvd2VicCIKICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPSJtYXJnaW4tdG9wOjEwcHg7Ij4KICAgICAgICAgICAgICAgICAgICA8L2Rpdj4KICAgICAgICAgICAgICAgIDwvZGl2PgogICAgICAgICAgICA8L2Rpdj4KCiAgICAgICAgICAgIAo8IS0tID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0KICAgICBSRUdJU1RSQVRJT04gUEFZTUVOVCArIFVUUgogICAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gLS0+CjxkaXYgY2xhc3M9InNlY3Rpb24tdGl0bGUiIHN0eWxlPSJtYXJnaW4tdG9wOjI4cHg7Ij5SZWdpc3RyYXRpb24gUGF5bWVudDwvZGl2PgoKPGRpdiBjbGFzcz0icGF5bWVudC1zZWN0aW9uIj4KICAgIDxkaXYgY2xhc3M9InBheW1lbnQtdG9wIj4KICAgICAgICA8ZGl2PgogICAgICAgICAgICA8aDMgY2xhc3M9InBheW1lbnQtdGl0bGUiPvCfkrMg4oK5NDkgUmVnaXN0cmF0aW9uIEZlZTwvaDM+CiAgICAgICAgICAgIDxwIGNsYXNzPSJwYXltZW50LW5vdGUiPgogICAgICAgICAgICAgICAgU3VibWl0IOCkleCksOCkqOClhyDgpLjgpYcg4KSq4KS54KSy4KWHIOKCuTQ5IHJlZ2lzdHJhdGlvbiBmZWUg4KSV4KS+IHBheW1lbnQg4KSV4KSw4KWH4KSC4KWkPGJyPgogICAgICAgICAgICAgICAgUGF5bWVudCDgpJXgpYcg4KSs4KS+4KSmIFVUUiAvIFRyYW5zYWN0aW9uIElEIOCkqOClgOCkmuClhyDgpKbgpLDgpY3gpJwg4KSV4KSw4KWH4KSC4KWkCiAgICAgICAgICAgIDwvcD4KICAgICAgICA8L2Rpdj4KICAgICAgICA8c3BhbiBjbGFzcz0icGF5bWVudC1mZWUiPjxpIGNsYXNzPSJmYXMgZmEtaW5kaWFuLXJ1cGVlLXNpZ24iPjwvaT4g4oK5NDk8L3NwYW4+CiAgICA8L2Rpdj4KCiAgICA8YnV0dG9uIHR5cGU9ImJ1dHRvbiIgY2xhc3M9InBheW1lbnQtYnRuIiBpZD0ib3BlblBheW1lbnRCdG4iPgogICAgICAgIDxpIGNsYXNzPSJmYXMgZmEtcXJjb2RlIj48L2k+IFBheSDigrk0OSAmYW1wOyBWaWV3IFFSCiAgICA8L2J1dHRvbj4KCiAgICA8ZGl2IGNsYXNzPSJwYXltZW50LXN0YXR1cyIgaWQ9InBheW1lbnRTdGF0dXMiPgogICAgICAgIOKckyBQYXltZW50IHN0ZXAgb3BlbmVkLiBRUiBzY2FuIOCkleCksOCkleClhyDigrk0OSBwYXltZW50IOCkleCksOClh+Ckgiwg4KSr4KS/4KSwIOCkqOClgOCkmuClhyDgpIXgpKrgpKjgpL4gVVRSIC8gVHJhbnNhY3Rpb24gSUQg4KSt4KSw4KWH4KSC4KWkCiAgICA8L2Rpdj4KPC9kaXY+Cgo8ZGl2IGNsYXNzPSJncmlkIj4KICAgIDxkaXYgY2xhc3M9ImZpZWxkIGZ1bGwgdXRyLXJlcXVpcmVkIj4KICAgICAgICA8bGFiZWwgZm9yPSJ1dHJOdW1iZXIiPgogICAgICAgICAgICBVVFIgLyBUcmFuc2FjdGlvbiBJRCA8c3BhbiBjbGFzcz0icmVxIj4qPC9zcGFuPgogICAgICAgIDwvbGFiZWw+CiAgICAgICAgPGlucHV0IGlkPSJ1dHJOdW1iZXIiIG5hbWU9IlVUUiAvIFRyYW5zYWN0aW9uIElEIiB0eXBlPSJ0ZXh0IgogICAgICAgICAgICAgICBwbGFjZWhvbGRlcj0iUGF5bWVudCDgpJXgpYcg4KSs4KS+4KSmIFVUUiAvIFRyYW5zYWN0aW9uIElEIOCkpuCksOCljeCknCDgpJXgpLDgpYfgpIIiCiAgICAgICAgICAgICAgIGF1dG9jb21wbGV0ZT0ib2ZmIiBtaW5sZW5ndGg9IjYiIG1heGxlbmd0aD0iNTAiIHJlcXVpcmVkPgogICAgICAgIDxkaXYgY2xhc3M9InV0ci1oZWxwIj4KICAgICAgICAgICAgUGF5bWVudCBzdWNjZXNzZnVsIOCkueCli+CkqOClhyDgpJXgpYcg4KSs4KS+4KSmIOCkruCkv+CksuClhyBVVFIgLyBUcmFuc2FjdGlvbiBJRCDgpJXgpYsgZXhhY3RseSDgpKbgpLDgpY3gpJwg4KSV4KSw4KWH4KSC4KWkCiAgICAgICAgICAgIFVUUiDgpJXgpYcg4KSs4KS/4KSo4KS+IGFwcGxpY2F0aW9uIHN1Ym1pdCDgpKjgpLngpYDgpIIg4KS54KWL4KSX4KWA4KWkCiAgICAgICAgPC9kaXY+CiAgICA8L2Rpdj4KPC9kaXY+Cgo8ZGl2IGNsYXNzPSJzZWN0aW9uLXRpdGxlIiBzdHlsZT0ibWFyZ2luLXRvcDoyOHB4OyI+RGVjbGFyYXRpb248L2Rpdj4KCiAgICAgICAgICAgIDxkaXYgY2xhc3M9ImRlY2xhcmF0aW9uIj4KICAgICAgICAgICAgICAgIDxpbnB1dCBpZD0iZGVjbGFyYXRpb24iIHR5cGU9ImNoZWNrYm94IiByZXF1aXJlZD4KICAgICAgICAgICAgICAgIDxsYWJlbCBmb3I9ImRlY2xhcmF0aW9uIj4KICAgICAgICAgICAgICAgICAgICBJIGNvbmZpcm0gdGhhdCB0aGUgaW5mb3JtYXRpb24gcHJvdmlkZWQgYnkgbWUgaXMgY29ycmVjdC4KICAgICAgICAgICAgICAgICAgICBJIHVuZGVyc3RhbmQgdGhhdCBteSBhcHBsaWNhdGlvbiB3aWxsIGJlIHJldmlld2VkIGJ5CiAgICAgICAgICAgICAgICAgICAgRGlwbG9tYSBFbmdpbmVlcnMgYW5kIHN1Ym1pdHRpbmcgdGhpcyBmb3JtIGRvZXMgbm90CiAgICAgICAgICAgICAgICAgICAgZ3VhcmFudGVlIHNlbGVjdGlvbi4KICAgICAgICAgICAgICAgIDwvbGFiZWw+CiAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICAgICAgPGRpdiBpZD0iZm9ybVN0YXR1cyIgY2xhc3M9ImZvcm0tc3RhdHVzIj48L2Rpdj4KCiAgICAgICAgICAgIDxkaXYgY2xhc3M9InN1Ym1pdC1yb3ciPgogICAgICAgICAgICAgICAgPGJ1dHRvbiBpZD0ic3VibWl0QnRuIiBjbGFzcz0ic3VibWl0LWJ0biIgdHlwZT0ic3VibWl0Ij4KICAgICAgICAgICAgICAgICAgICBTdWJtaXQgQXBwbGljYXRpb24g8J+agAogICAgICAgICAgICAgICAgPC9idXR0b24+CiAgICAgICAgICAgIDwvZGl2PgoKICAgICAgICA8L2Zvcm0+CiAgICA8L2Rpdj4KCjwvZGl2Pgo8L3NlY3Rpb24+Cgo8L2Rpdj4KCgo8IS0tID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICAgIENBTVBVUyBBRE1JTiBESVJFQ1RPUlkgLyBTTElERVIKICAgICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gLS0+CjxzZWN0aW9uIGNsYXNzPSJjYS1wcm9ncmFtIHJldmVhbC1vbi1zY3JvbGwiIGFyaWEtbGFiZWxsZWRieT0iY2FtcHVzQWRtaW5EaXJlY3RvcnlUaXRsZSI+CiAgPGRpdiBzdHlsZT0idGV4dC1hbGlnbjpjZW50ZXI7Ij4KICAgIDxzcGFuIGNsYXNzPSJjYS1zdGlja2VyIj4KICAgICAgPGltZyBzcmM9Imh0dHBzOi8vYW51YmhhdmZpbmFuY2Uud29yZHByZXNzLmNvbS93cC1jb250ZW50L3VwbG9hZHMvMjAyNS8xMS93aGF0c2FwcC1pbWFnZS0yMDI1LTExLTI2LWF0LTAxLjA5LjQzXzYyOWYwY2RiLmpwZyIgYWx0PSJEaXBsb21hIEVuZ2luZWVycyI+CiAgICAgIDxpIGNsYXNzPSJmYXMgZmEtdXNlcnMiPjwvaT4gRGlwbG9tYSBFbmdpbmVlcnMgQ2FtcHVzIEFkbWluIFRlYW0KICAgIDwvc3Bhbj4KICA8L2Rpdj4KCiAgPGgyIGNsYXNzPSJjYS10aXRsZSIgaWQ9ImNhbXB1c0FkbWluRGlyZWN0b3J5VGl0bGUiPuCkueCkruCkvuCksOClhyBDYW1wdXMgQWRtaW5zPC9oMj4KICA8cCBjbGFzcz0iY2Etc3VidGl0bGUiPgogICAg4KSo4KWA4KSa4KWHIOCkpuCkv+CkluCkvuCkiCDgpKbgpYfgpKjgpYcg4KS14KS+4KSy4KWHIENhbXB1cyBBZG1pbiBwcm9maWxlcyBGaXJlYmFzZSDgpLjgpYcg4KSF4KSq4KSo4KWHLeCkhuCkqiBsb2FkIOCkueCli+CkguCkl+Clh+ClpAogICAg4KSo4KSv4KS+IEFkbWluIOCknOClgeCkoeCkvOCkpOClhyDgpLngpYAg4KSv4KS5IHNlY3Rpb24g4KSs4KS/4KSo4KS+IHBhZ2Ug4KSu4KWH4KSCIOCkqOCkvuCkriBtYW51YWxseSDgpKHgpL7gpLLgpYfgpIIgdXBkYXRlIOCkueCliyDgpJzgpL7gpI/gpJfgpL7gpaQKICAgIOCkleCkv+CkuOClgCBwcm9maWxlIOCkquCksCBjbGljayDgpJXgpLDgpJXgpYcg4KSJ4KS44KSV4KWAIOCkquClguCksOClgCDgpJzgpL7gpKjgpJXgpL7gpLDgpYAg4KSm4KWH4KSW4KWH4KSC4KWkCiAgPC9wPgoKICA8ZGl2IGNsYXNzPSJjYS1zbGlkZXItc2hlbGwiPgogICAgPGJ1dHRvbiBjbGFzcz0iY2Etc2xpZGVyLWJ0biBjYS1zbGlkZXItcHJldiIgaWQ9ImNhUHJldiIgdHlwZT0iYnV0dG9uIiBhcmlhLWxhYmVsPSJQcmV2aW91cyBBZG1pbiI+CiAgICAgIDxpIGNsYXNzPSJmYXMgZmEtY2hldnJvbi1sZWZ0Ij48L2k+CiAgICA8L2J1dHRvbj4KICAgIDxkaXYgY2xhc3M9ImNhLXRyYWNrIiBpZD0iY2FtcHVzQWRtaW5UcmFjayI+CiAgICAgIDxkaXYgc3R5bGU9IndpZHRoOjEwMCU7cGFkZGluZzo0NXB4IDEwcHg7dGV4dC1hbGlnbjpjZW50ZXI7Y29sb3I6IzY0NzQ4YjsiPgogICAgICAgIDxpIGNsYXNzPSJmYXMgZmEtc3Bpbm5lciBmYS1zcGluIj48L2k+IENhbXB1cyBBZG1pbnMgbG9hZGluZy4uLgogICAgICA8L2Rpdj4KICAgIDwvZGl2PgogICAgPGJ1dHRvbiBjbGFzcz0iY2Etc2xpZGVyLWJ0biBjYS1zbGlkZXItbmV4dCIgaWQ9ImNhTmV4dCIgdHlwZT0iYnV0dG9uIiBhcmlhLWxhYmVsPSJOZXh0IEFkbWluIj4KICAgICAgPGkgY2xhc3M9ImZhcyBmYS1jaGV2cm9uLXJpZ2h0Ij48L2k+CiAgICA8L2J1dHRvbj4KICA8L2Rpdj4KICA8ZGl2IGNsYXNzPSJjYS1kb3RzIiBpZD0iY2FEb3RzIj48L2Rpdj4KCiAgPGRpdiBjbGFzcz0iY2EtYmVuZWZpdC1ncmlkIHJldmVhbC1vbi1zY3JvbGwiPgogICAgPGFydGljbGUgY2xhc3M9ImNhLWJlbmVmaXQgcmV2ZWFsLW9uLXNjcm9sbCI+CiAgICAgIDxkaXYgY2xhc3M9ImNhLWJlbmVmaXQtaWNvbiI+PGkgY2xhc3M9ImZhcyBmYS1idWxsaG9ybiI+PC9pPjwvZGl2PgogICAgICA8aDM+VXBkYXRlcyAmIEluZm9ybWF0aW9uPC9oMz4KICAgICAgPHA+4KSF4KSq4KSo4KWHIGNvbGxlZ2Ugc3R1ZGVudHMg4KSk4KSVIGJvb2tzLCBub3RlcywgcmVzdWx0cywgc2Nob2xhcnNoaXAsIGpvYnMsIGFwcHJlbnRpY2VzaGlwIOCklOCksCBpbXBvcnRhbnQgdXBkYXRlcyDgpKrgpLngpYHgpIHgpJrgpL7gpKjgpYcg4KSu4KWH4KSCIOCkruCkpuCkpiDgpJXgpLDgpYfgpILgpaQ8L3A+CiAgICA8L2FydGljbGU+CiAgICA8YXJ0aWNsZSBjbGFzcz0iY2EtYmVuZWZpdCByZXZlYWwtb24tc2Nyb2xsIj4KICAgICAgPGRpdiBjbGFzcz0iY2EtYmVuZWZpdC1pY29uIj48aSBjbGFzcz0iZmFzIGZhLXVzZXJzIj48L2k+PC9kaXY+CiAgICAgIDxoMz5TdHVkZW50IENvbW11bml0eTwvaDM+CiAgICAgIDxwPuCkheCkquCkqOClhyBjYW1wdXMg4KSV4KWHIHN0dWRlbnRzIOCkleCliyBEaXBsb21hIEVuZ2luZWVycyDgpJXgpYcgdXNlZnVsIHN0dWR5IHJlc291cmNlcyDgpJTgpLAgc3VwcG9ydCBzeXN0ZW0g4KS44KWHIGNvbm5lY3Qg4KSV4KSw4KWH4KSC4KWkPC9wPgogICAgPC9hcnRpY2xlPgogICAgPGFydGljbGUgY2xhc3M9ImNhLWJlbmVmaXQgcmV2ZWFsLW9uLXNjcm9sbCI+CiAgICAgIDxkaXYgY2xhc3M9ImNhLWJlbmVmaXQtaWNvbiI+PGkgY2xhc3M9ImZhcyBmYS1jZXJ0aWZpY2F0ZSI+PC9pPjwvZGl2PgogICAgICA8aDM+RGlnaXRhbCBMZWFkZXJzaGlwIENlcnRpZmljYXRlPC9oMz4KICAgICAgPHA+RGlwbG9tYSBjb21wbGV0ZSDgpJXgpLDgpKjgpYcg4KSq4KSwIOCkhuCkquCkleClgCBhY3RpdmUgQ2FtcHVzIEFkbWluIHNlcnZpY2UgZHVyYXRpb24g4KSV4KWHIOCkheCkqOClgeCkuOCkvuCksCBkaWdpdGFsIGNlcnRpZmljYXRlIOCkpuCkv+Ckr+CkviDgpJzgpL7gpI/gpJfgpL7gpaQ8L3A+CiAgICA8L2FydGljbGU+CiAgICA8YXJ0aWNsZSBjbGFzcz0iY2EtYmVuZWZpdCByZXZlYWwtb24tc2Nyb2xsIj4KICAgICAgPGRpdiBjbGFzcz0iY2EtYmVuZWZpdC1pY29uIj48aSBjbGFzcz0iZmFzIGZhLWNoYXJ0LWxpbmUiPjwvaT48L2Rpdj4KICAgICAgPGgzPkxlYWRlcnNoaXAgRXhwZXJpZW5jZTwvaDM+CiAgICAgIDxwPkNvbW11bmljYXRpb24sIGNvb3JkaW5hdGlvbiwgY29udGVudCBzaGFyaW5nIOCklOCksCBzdHVkZW50IGxlYWRlcnNoaXAg4KSV4KS+IHByYWN0aWNhbCBleHBlcmllbmNlIGJ1aWxkIOCkleCksOClh+CkguClpDwvcD4KICAgIDwvYXJ0aWNsZT4KICA8L2Rpdj4KCiAgPGRpdiBjbGFzcz0iY2EtY2VydC1zZWN0aW9uIHJldmVhbC1vbi1zY3JvbGwiPgogICAgPHNwYW4gY2xhc3M9ImNhLWNlcnQtYmFkZ2UiPjxpIGNsYXNzPSJmYXMgZmEtYXdhcmQiPjwvaT4mbmJzcDsgRGlnaXRhbCBDZXJ0aWZpY2F0ZSBQb2xpY3k8L3NwYW4+CiAgICA8aDI+Q2FtcHVzIEFkbWluIOCkleClhyDgpKvgpL7gpK/gpKbgpYcg4oCUIERpZ2l0YWwgTGVhZGVyc2hpcCBDZXJ0aWZpY2F0ZSDwn46TPC9oMj4KICAgIDxwPgogICAgICBDYW1wdXMgQWRtaW4g4KSV4KWHIOCksOClguCkqiDgpK7gpYfgpIIgYWN0aXZlIOCksOCkueCkqOClhyDgpJTgpLAgRGlwbG9tYSBjb21wbGV0ZSDgpJXgpLDgpKjgpYcg4KSq4KSwCiAgICAgIOCkhuCkquCkleClgCBjb250aW51b3VzIGFjdGl2ZSBzZXJ2aWNlIOCkheCkteCkp+CkvyDgpJXgpYcg4KSF4KSo4KWB4KS44KS+4KSwIERpZ2l0YWwgTGVhZGVyc2hpcCBDZXJ0aWZpY2F0ZQogICAgICDgpKrgpY3gpLDgpKbgpL7gpKgg4KSV4KS/4KSv4KS+IOCknOCkvuCkj+Ckl+CkvuClpAogICAgPC9wPgogICAgPGRpdiBjbGFzcz0iY2EtY2VydC1ncmlkIj4KICAgICAgPGRpdiBjbGFzcz0iY2EtY2VydC1jYXJkIHJldmVhbC1vbi1zY3JvbGwiPjxzdHJvbmc+MSBZZWFyPC9zdHJvbmc+PHNwYW4+MSDgpLjgpL7gpLIg4KSV4KWAIGNvbnRpbnVvdXMgYWN0aXZlIENhbXB1cyBBZG1pbiBzZXJ2aWNlICsgRGlwbG9tYSBjb21wbGV0aW9uIOCkquCksCAxLVllYXIgRGlnaXRhbCBMZWFkZXJzaGlwIENlcnRpZmljYXRlLjwvc3Bhbj48L2Rpdj4KICAgICAgPGRpdiBjbGFzcz0iY2EtY2VydC1jYXJkIHJldmVhbC1vbi1zY3JvbGwiPjxzdHJvbmc+MiBZZWFyczwvc3Ryb25nPjxzcGFuPjIg4KS44KS+4KSyIOCkleClgCBjb250aW51b3VzIGFjdGl2ZSBzZXJ2aWNlICsgRGlwbG9tYSBjb21wbGV0aW9uIOCkquCksCAyLVllYXIgRGlnaXRhbCBMZWFkZXJzaGlwIENlcnRpZmljYXRlLjwvc3Bhbj48L2Rpdj4KICAgICAgPGRpdiBjbGFzcz0iY2EtY2VydC1jYXJkIHJldmVhbC1vbi1zY3JvbGwiPjxzdHJvbmc+MyBZZWFyczwvc3Ryb25nPjxzcGFuPjMg4KS44KS+4KSyIOCkleClgCBjb250aW51b3VzIGFjdGl2ZSBzZXJ2aWNlICsgRGlwbG9tYSBjb21wbGV0aW9uIOCkquCksCAzLVllYXIgRGlnaXRhbCBMZWFkZXJzaGlwIENlcnRpZmljYXRlLjwvc3Bhbj48L2Rpdj4KICAgIDwvZGl2PgogICAgPGRpdiBjbGFzcz0iY2EtY2VydC1ub3RlIj4KICAgICAgPGkgY2xhc3M9ImZhcyBmYS1pbmZvLWNpcmNsZSI+PC9pPgogICAgICBDZXJ0aWZpY2F0ZSBzZXJ2aWNlL2FjdGl2aXR5IHJlY29yZHMg4KSU4KSwIERpcGxvbWEgY29tcGxldGlvbiB2ZXJpZmljYXRpb24g4KSV4KWHIOCkhuCkp+CkvuCksCDgpKrgpLAgaXNzdWUg4KSV4KS/4KSv4KS+IOCknOCkvuCkj+Ckl+CkvuClpAogICAgICBJbmFjdGl2ZSDgpK/gpL4gZGlzY29udGludWVkIHBlcmlvZCDgpJXgpYsgYWN0aXZlIHNlcnZpY2UgZHVyYXRpb24g4KSu4KWH4KSCIOCktuCkvuCkruCkv+CksiDgpKjgpLngpYDgpIIg4KSV4KS/4KSv4KS+IOCknOCkvuCkj+Ckl+CkvuClpAogICAgPC9kaXY+CiAgPC9kaXY+CgogIDxkaXYgY2xhc3M9ImNhLWFjdGl2aXR5IHJldmVhbC1vbi1zY3JvbGwiPgogICAgPGgyPvCfk4UgMTQgRGF5cyBBY3Rpdml0eSBSdWxlPC9oMj4KICAgIDxwPgogICAgICBDYW1wdXMgQWRtaW4gcm9sZSDgpJXgpYsgYWN0aXZlIOCksOCkluCkqOClhyDgpJXgpYcg4KSy4KS/4KSPIOCkueCksCAxNCDgpKbgpL/gpKjgpYvgpIIg4KSV4KWHIOCkheCkguCkpuCksCDgpJXgpK4t4KS44KWHLeCkleCkriDgpJXgpYvgpIggbWVhbmluZ2Z1bCBhY3Rpdml0eQogICAgICDgpJXgpLDgpKjgpL4g4KSc4KSw4KWC4KSw4KWAIOCkueCli+Ckl+CkviDigJQg4KSc4KWI4KS44KWHIEJvb2svTm90ZXMgc2hhcmUg4KSV4KSw4KSo4KS+LCB1c2VmdWwgdXBkYXRlIHN1Ym1pdCDgpJXgpLDgpKjgpL4sIHN0dWRlbnQgc3VwcG9ydC9jb29yZGluYXRpb24sCiAgICAgIGZlZWRiYWNrIOCkr+CkviBhcHByb3ZlZCBDYW1wdXMgQWRtaW4gYWN0aXZpdHkuCiAgICA8L3A+CiAgICA8ZGl2IGNsYXNzPSJjYS1ydWxlLWxpc3QiPgogICAgICA8ZGl2IGNsYXNzPSJjYS1ydWxlIHJldmVhbC1vbi1zY3JvbGwiPjxiPjAxIMK3IEFjdGl2aXR5IOCkleCksOClh+CkgjwvYj48c3Bhbj7gpLngpLAgMTQg4KSm4KS/4KSoIOCkleClhyDgpIXgpILgpKbgpLAg4KSV4KSuLeCkuOClhy3gpJXgpK4g4KSP4KSVIGFwcHJvdmVkIGFjdGl2aXR5IHJlY29yZCDgpJXgpLDgpYfgpILgpaQ8L3NwYW4+PC9kaXY+CiAgICAgIDxkaXYgY2xhc3M9ImNhLXJ1bGUgcmV2ZWFsLW9uLXNjcm9sbCI+PGI+MDIgwrcgQWN0aXZpdHkgVHJhY2sg4KS54KWL4KSX4KWAPC9iPjxzcGFuPlN5c3RlbSBsYXN0IGFjdGl2aXR5IGRhdGUvdGltZSDgpJXgpYcg4KSG4KSn4KS+4KSwIOCkquCksCBhY3RpdmUgcGVyaW9kIHRyYWNrIOCkleCksCDgpLjgpJXgpKTgpL4g4KS54KWI4KWkPC9zcGFuPjwvZGl2PgogICAgICA8ZGl2IGNsYXNzPSJjYS1ydWxlIHJldmVhbC1vbi1zY3JvbGwiPjxiPjAzIMK3IDE0IERheXMgSW5hY3RpdmU8L2I+PHNwYW4+4KSy4KSX4KS+4KSk4KS+4KSwIDE0IOCkpuCkv+CkqCDgpKTgpJUg4KSV4KWL4KSIIGFjdGl2aXR5IHJlY29yZCDgpKjgpLngpYDgpIIg4KS54KWL4KSo4KWHIOCkquCksCBDYW1wdXMgQWRtaW4gYWNjZXNzL2FjY291bnQg4KSV4KWLIHBlcm1hbmVudGx5IGxvZ291dC9kZWFjdGl2YXRlIHBvbGljeSDgpJXgpYcg4KSF4KSo4KWB4KS44KS+4KSwIOCkleCkv+Ckr+CkviDgpJzgpL4g4KS44KSV4KSk4KS+IOCkueCliOClpDwvc3Bhbj48L2Rpdj4KICAgIDwvZGl2PgogIDwvZGl2PgoKICA8ZGl2IGNsYXNzPSJjYS1hcHBseSByZXZlYWwtb24tc2Nyb2xsIj4KICAgIDxoMj7wn5qAIOCkhuCkqiDgpK3gpYAgQ2FtcHVzIEFkbWluIOCkrOCkqOCkqOCkviDgpJrgpL7gpLngpKTgpYcg4KS54KWI4KSCPzwvaDI+CiAgICA8cD4KICAgICAg4KSF4KSq4KSo4KWHIGNvbGxlZ2Ug4KSV4KWHIERpcGxvbWEgJiBQb2x5dGVjaG5pYyBzdHVkZW50cyDgpJXgpYcg4KSy4KS/4KSPIOCkleCkvuCkriDgpJXgpLDgpYfgpIIsCiAgICAgIHVzZWZ1bCByZXNvdXJjZXMg4KSq4KS54KWB4KSB4KSa4KS+4KSP4KSBIOCklOCksCBDYW1wdXMgQWRtaW4gVGVhbSDgpJXgpL4g4KS54KS/4KS44KWN4KS44KS+IOCkrOCkqOClh+CkguClpAogICAgPC9wPgogICAgPGEgY2xhc3M9ImNhLWFwcGx5LWJ0biIgaHJlZj0iaHR0cHM6Ly9kaXBsb21hZW5naW5lZXJzLnZlcmNlbC5hcHAvY2FtcHVzLWFkbWluLWhpcmluZy5odG1sIj4KICAgICAgPGkgY2xhc3M9ImZhcyBmYS1maWxlLXBlbiI+PC9pPiBDYW1wdXMgQWRtaW4gRm9ybSDgpK3gpLDgpYfgpIIKICAgIDwvYT4KICA8L2Rpdj4KPC9zZWN0aW9uPgoKPCEtLSBQcm9maWxlIG1vZGFsIC0tPgo8ZGl2IGNsYXNzPSJjYS1wcm9maWxlLW1vZGFsIiBpZD0iY2FQcm9maWxlTW9kYWwiIGFyaWEtaGlkZGVuPSJ0cnVlIj4KICA8ZGl2IGNsYXNzPSJjYS1tb2RhbC1ib3giIHJvbGU9ImRpYWxvZyIgYXJpYS1tb2RhbD0idHJ1ZSIgYXJpYS1sYWJlbGxlZGJ5PSJjYU1vZGFsTmFtZSI+CiAgICA8YnV0dG9uIGNsYXNzPSJjYS1tb2RhbC1jbG9zZSIgaWQ9ImNhTW9kYWxDbG9zZSIgdHlwZT0iYnV0dG9uIiBhcmlhLWxhYmVsPSJDbG9zZSI+PGkgY2xhc3M9ImZhcyBmYS10aW1lcyI+PC9pPjwvYnV0dG9uPgogICAgPGRpdiBjbGFzcz0iY2EtbW9kYWwtY292ZXIiPjxpbWcgaWQ9ImNhTW9kYWxQaG90byIgYWx0PSJDYW1wdXMgQWRtaW4iPjwvZGl2PgogICAgPGRpdiBjbGFzcz0iY2EtbW9kYWwtY29udGVudCI+CiAgICAgIDxoMyBpZD0iY2FNb2RhbE5hbWUiPkNhbXB1cyBBZG1pbjwvaDM+CiAgICAgIDxkaXYgY2xhc3M9ImNhLW1vZGFsLXJvbGUiIGlkPSJjYU1vZGFsUm9sZSI+Q2FtcHVzIEFkbWluPC9kaXY+CiAgICAgIDxwIGNsYXNzPSJjYS1tb2RhbC1iaW8iIGlkPSJjYU1vZGFsQmlvIj48L3A+CiAgICAgIDxkaXYgY2xhc3M9ImNhLW1vZGFsLWRldGFpbHMiPgogICAgICAgIDxkaXY+PGI+QnJhbmNoPC9iPjxzcGFuIGlkPSJjYU1vZGFsQnJhbmNoIj7igJQ8L3NwYW4+PC9kaXY+CiAgICAgICAgPGRpdj48Yj5Db2xsZWdlPC9iPjxzcGFuIGlkPSJjYU1vZGFsQ29sbGVnZSI+4oCUPC9zcGFuPjwvZGl2PgogICAgICAgIDxkaXY+PGI+RXhwZXJpZW5jZTwvYj48c3BhbiBpZD0iY2FNb2RhbEV4cCI+4oCUPC9zcGFuPjwvZGl2PgogICAgICAgIDxkaXY+PGI+TG9jYXRpb248L2I+PHNwYW4gaWQ9ImNhTW9kYWxDaXR5Ij7igJQ8L3NwYW4+PC9kaXY+CiAgICAgIDwvZGl2PgogICAgICA8ZGl2IGNsYXNzPSJjYS1tb2RhbC1zb2NpYWwiIGlkPSJjYU1vZGFsU29jaWFsIj48L2Rpdj4KICAgICAgPGRpdiBjbGFzcz0iY2EtbW9kYWwtYm90dG9tLWFjdGlvbnMiPgogICAgICAgIDxidXR0b24gdHlwZT0iYnV0dG9uIiBjbGFzcz0iY2EtbW9kYWwtc2hhcmUiIGlkPSJjYU1vZGFsU2hhcmUiPjxpIGNsYXNzPSJmYXMgZmEtc2hhcmUtbm9kZXMiPjwvaT4gU2hhcmU8L2J1dHRvbj4KICAgICAgICA8YnV0dG9uIHR5cGU9ImJ1dHRvbiIgY2xhc3M9ImNhLW1vZGFsLXByb2ZpbGUtYnRuIiBpZD0iY2FNb2RhbFByb2ZpbGVCdG4iPjxpIGNsYXNzPSJmYXMgZmEtdXNlciI+PC9pPiBWaWV3IFByb2ZpbGU8L2J1dHRvbj4KICAgICAgPC9kaXY+CiAgICA8L2Rpdj4KICA8L2Rpdj4KPC9kaXY+CgoKPCEtLSA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgICAgU0hBUkVEIEZPT1RFUgogICAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gLS0+CjxkaXYgaWQ9ImZvb3Rlci1jb250YWluZXIiPjwvZGl2PgoKPCEtLSBTVUNDRVNTIC0tPgo8ZGl2IGNsYXNzPSJzdWNjZXNzLW92ZXJsYXkiIGlkPSJzdWNjZXNzT3ZlcmxheSI+CiAgICA8ZGl2IGNsYXNzPSJzdWNjZXNzLWJveCI+CiAgICAgICAgPGRpdiBjbGFzcz0ic3VjY2Vzcy1pY29uIj7inJM8L2Rpdj4KICAgICAgICA8aDM+QXBwbGljYXRpb24gU3VibWl0dGVkITwvaDM+CiAgICAgICAgPHA+CiAgICAgICAgICAgIFlvdXIgQ2FtcHVzIEFkbWluIHJlcXVlc3QgaGFzIGJlZW4gc3VibWl0dGVkIHN1Y2Nlc3NmdWxseS4KICAgICAgICAgICAgVGhhbmsgeW91IGZvciB5b3VyIGludGVyZXN0IGluIERpcGxvbWEgRW5naW5lZXJzLgogICAgICAgIDwvcD4KICAgICAgICA8ZGl2IGNsYXNzPSJwcm9ncmVzcyI+PHNwYW4+PC9zcGFuPjwvZGl2PgogICAgICAgIDxwIHN0eWxlPSJtYXJnaW4tdG9wOjEwcHg7Zm9udC1zaXplOjExcHg7Ij4KICAgICAgICAgICAgUmV0dXJuaW5nIHRvIEhvbWUuLi4KICAgICAgICA8L3A+CiAgICA8L2Rpdj4KPC9kaXY+Cgo8c2NyaXB0PgoidXNlIHN0cmljdCI7CgovKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0KICAgU0hBUkVEIENPTVBPTkVOVCBMT0FERVIKICAgPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09ICovCgphc3luYyBmdW5jdGlvbiBsb2FkU2hhcmVkQ29tcG9uZW50KGNvbnRhaW5lcklkLCBmaWxlTmFtZSl7CgogICAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoY29udGFpbmVySWQpOwoKICAgIGlmKCFjb250YWluZXIpIHJldHVybjsKCiAgICB0cnl7CgogICAgICAgIGNvbnN0IGNvbXBvbmVudFVSTCA9CiAgICAgICAgICAgIG5ldyBVUkwoZmlsZU5hbWUsIHdpbmRvdy5sb2NhdGlvbi5ocmVmKTsKCiAgICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaCgKICAgICAgICAgICAgY29tcG9uZW50VVJMLmhyZWYsCiAgICAgICAgICAgIHsKICAgICAgICAgICAgICAgIG1ldGhvZDoiR0VUIiwKICAgICAgICAgICAgICAgIGNhY2hlOiJuby1zdG9yZSIKICAgICAgICAgICAgfQogICAgICAgICk7CgogICAgICAgIGlmKCFyZXNwb25zZS5vayl7CiAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgICAgICAgICAgIGZpbGVOYW1lICsgIiBIVFRQICIgKyByZXNwb25zZS5zdGF0dXMKICAgICAgICAgICAgKTsKICAgICAgICB9CgogICAgICAgIGNvbnN0IGh0bWwgPSBhd2FpdCByZXNwb25zZS50ZXh0KCk7CgogICAgICAgIGNvbnN0IHBhcnNlciA9IG5ldyBET01QYXJzZXIoKTsKCiAgICAgICAgY29uc3QgZG9jID0gcGFyc2VyLnBhcnNlRnJvbVN0cmluZygKICAgICAgICAgICAgaHRtbCwKICAgICAgICAgICAgInRleHQvaHRtbCIKICAgICAgICApOwoKICAgICAgICAvKgogICAgICAgICAqIExvYWQgc3R5bGVzaGVldCBsaW5rcyBmcm9tIGNvbXBvbmVudCBpbnRvIEhFQUQuCiAgICAgICAgICovCiAgICAgICAgZG9jLnF1ZXJ5U2VsZWN0b3JBbGwoCiAgICAgICAgICAgICdsaW5rW3JlbD0ic3R5bGVzaGVldCJdLCBsaW5rW3JlbD0icHJlbG9hZCJdLCBsaW5rW3JlbD0iaWNvbiJdJwogICAgICAgICkuZm9yRWFjaChvbGRMaW5rID0+IHsKCiAgICAgICAgICAgIGNvbnN0IGhyZWYgPSBvbGRMaW5rLmdldEF0dHJpYnV0ZSgiaHJlZiIpOwoKICAgICAgICAgICAgaWYoIWhyZWYpIHJldHVybjsKCiAgICAgICAgICAgIGNvbnN0IGFic29sdXRlSHJlZiA9CiAgICAgICAgICAgICAgICBuZXcgVVJMKAogICAgICAgICAgICAgICAgICAgIGhyZWYsCiAgICAgICAgICAgICAgICAgICAgY29tcG9uZW50VVJMLmhyZWYKICAgICAgICAgICAgICAgICkuaHJlZjsKCiAgICAgICAgICAgIGNvbnN0IGV4aXN0cyA9CiAgICAgICAgICAgICAgICBBcnJheS5mcm9tKAogICAgICAgICAgICAgICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoImxpbmsiKQogICAgICAgICAgICAgICAgKS5zb21lKGxpbmsgPT4gbGluay5ocmVmID09PSBhYnNvbHV0ZUhyZWYpOwoKICAgICAgICAgICAgaWYoIWV4aXN0cyl7CgogICAgICAgICAgICAgICAgY29uc3QgbGluayA9CiAgICAgICAgICAgICAgICAgICAgZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgibGluayIpOwoKICAgICAgICAgICAgICAgIEFycmF5LmZyb20ob2xkTGluay5hdHRyaWJ1dGVzKS5mb3JFYWNoKGF0dHI9PnsKICAgICAgICAgICAgICAgICAgICBsaW5rLnNldEF0dHJpYnV0ZSgKICAgICAgICAgICAgICAgICAgICAgICAgYXR0ci5uYW1lLAogICAgICAgICAgICAgICAgICAgICAgICBhdHRyLnZhbHVlCiAgICAgICAgICAgICAgICAgICAgKTsKICAgICAgICAgICAgICAgIH0pOwoKICAgICAgICAgICAgICAgIGxpbmsuaHJlZiA9IGFic29sdXRlSHJlZjsKCiAgICAgICAgICAgICAgICBkb2N1bWVudC5oZWFkLmFwcGVuZENoaWxkKGxpbmspOwogICAgICAgICAgICB9CiAgICAgICAgfSk7CgogICAgICAgIC8qCiAgICAgICAgICogTG9hZCBzdHlsZSBibG9ja3MuCiAgICAgICAgICovCiAgICAgICAgZG9jLnF1ZXJ5U2VsZWN0b3JBbGwoInN0eWxlIikuZm9yRWFjaChvbGRTdHlsZT0+ewoKICAgICAgICAgICAgY29uc3Qgc3R5bGUgPQogICAgICAgICAgICAgICAgZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgic3R5bGUiKTsKCiAgICAgICAgICAgIHN0eWxlLnRleHRDb250ZW50ID0KICAgICAgICAgICAgICAgIG9sZFN0eWxlLnRleHRDb250ZW50OwoKICAgICAgICAgICAgZG9jdW1lbnQuaGVhZC5hcHBlbmRDaGlsZChzdHlsZSk7CiAgICAgICAgfSk7CgogICAgICAgIC8qCiAgICAgICAgICogSW5zZXJ0IGJvZHkgSFRNTCwgZXhjbHVkaW5nIHNjcmlwdHMuCiAgICAgICAgICovCiAgICAgICAgY29udGFpbmVyLmlubmVySFRNTCA9ICIiOwoKICAgICAgICBBcnJheS5mcm9tKGRvYy5ib2R5LmNoaWxkTm9kZXMpLmZvckVhY2gobm9kZT0+ewoKICAgICAgICAgICAgaWYoCiAgICAgICAgICAgICAgICBub2RlLm5vZGVUeXBlID09PSBOb2RlLkVMRU1FTlRfTk9ERSAmJgogICAgICAgICAgICAgICAgbm9kZS50YWdOYW1lLnRvTG93ZXJDYXNlKCkgPT09ICJzY3JpcHQiCiAgICAgICAgICAgICl7CiAgICAgICAgICAgICAgICByZXR1cm47CiAgICAgICAgICAgIH0KCiAgICAgICAgICAgIGNvbnRhaW5lci5hcHBlbmRDaGlsZCgKICAgICAgICAgICAgICAgIGRvY3VtZW50LmltcG9ydE5vZGUobm9kZSx0cnVlKQogICAgICAgICAgICApOwogICAgICAgIH0pOwoKICAgICAgICAvKgogICAgICAgICAqIEZpeCByZWxhdGl2ZSBpbWFnZXMuCiAgICAgICAgICovCiAgICAgICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGwoIltzcmNdIikuZm9yRWFjaChlbD0+ewoKICAgICAgICAgICAgY29uc3Qgc3JjID0gZWwuZ2V0QXR0cmlidXRlKCJzcmMiKTsKCiAgICAgICAgICAgIGlmKAogICAgICAgICAgICAgICAgc3JjICYmCiAgICAgICAgICAgICAgICAhL14oaHR0cHM/OnxkYXRhOnxibG9iOnxcLykvaS50ZXN0KHNyYykKICAgICAgICAgICAgKXsKICAgICAgICAgICAgICAgIGVsLnNyYyA9CiAgICAgICAgICAgICAgICAgICAgbmV3IFVSTCgKICAgICAgICAgICAgICAgICAgICAgICAgc3JjLAogICAgICAgICAgICAgICAgICAgICAgICBjb21wb25lbnRVUkwuaHJlZgogICAgICAgICAgICAgICAgICAgICkuaHJlZjsKICAgICAgICAgICAgfQogICAgICAgIH0pOwoKICAgICAgICAvKgogICAgICAgICAqIEZpeCByZWxhdGl2ZSBsaW5rcy4KICAgICAgICAgKi8KICAgICAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbCgiW2hyZWZdIikuZm9yRWFjaChlbD0+ewoKICAgICAgICAgICAgY29uc3QgaHJlZiA9IGVsLmdldEF0dHJpYnV0ZSgiaHJlZiIpOwoKICAgICAgICAgICAgaWYoCiAgICAgICAgICAgICAgICBocmVmICYmCiAgICAgICAgICAgICAgICAhL14oaHR0cHM/OnxtYWlsdG86fHRlbDp8I3xcLykvaS50ZXN0KGhyZWYpCiAgICAgICAgICAgICl7CiAgICAgICAgICAgICAgICBlbC5ocmVmID0KICAgICAgICAgICAgICAgICAgICBuZXcgVVJMKAogICAgICAgICAgICAgICAgICAgICAgICBocmVmLAogICAgICAgICAgICAgICAgICAgICAgICBjb21wb25lbnRVUkwuaHJlZgogICAgICAgICAgICAgICAgICAgICkuaHJlZjsKICAgICAgICAgICAgfQogICAgICAgIH0pOwoKICAgICAgICAvKgogICAgICAgICAqIEV4ZWN1dGUgc2NyaXB0cyBmcm9tIGhlYWRlci9mb290ZXIuCiAgICAgICAgICovCiAgICAgICAgZG9jLnF1ZXJ5U2VsZWN0b3JBbGwoInNjcmlwdCIpLmZvckVhY2gob2xkU2NyaXB0PT57CgogICAgICAgICAgICBjb25zdCBzY3JpcHQgPQogICAgICAgICAgICAgICAgZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgic2NyaXB0Iik7CgogICAgICAgICAgICBBcnJheS5mcm9tKG9sZFNjcmlwdC5hdHRyaWJ1dGVzKS5mb3JFYWNoKGF0dHI9PnsKCiAgICAgICAgICAgICAgICBpZihhdHRyLm5hbWUudG9Mb3dlckNhc2UoKSA9PT0gInNyYyIpewoKICAgICAgICAgICAgICAgICAgICBzY3JpcHQuc3JjID0KICAgICAgICAgICAgICAgICAgICAgICAgbmV3IFVSTCgKICAgICAgICAgICAgICAgICAgICAgICAgICAgIGF0dHIudmFsdWUsCiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb21wb25lbnRVUkwuaHJlZgogICAgICAgICAgICAgICAgICAgICAgICApLmhyZWY7CgogICAgICAgICAgICAgICAgfWVsc2V7CgogICAgICAgICAgICAgICAgICAgIHNjcmlwdC5zZXRBdHRyaWJ1dGUoCiAgICAgICAgICAgICAgICAgICAgICAgIGF0dHIubmFtZSwKICAgICAgICAgICAgICAgICAgICAgICAgYXR0ci52YWx1ZQogICAgICAgICAgICAgICAgICAgICk7CiAgICAgICAgICAgICAgICB9CiAgICAgICAgICAgIH0pOwoKICAgICAgICAgICAgaWYoIW9sZFNjcmlwdC5zcmMpewogICAgICAgICAgICAgICAgc2NyaXB0LnRleHRDb250ZW50ID0KICAgICAgICAgICAgICAgICAgICBvbGRTY3JpcHQudGV4dENvbnRlbnQ7CiAgICAgICAgICAgIH0KCiAgICAgICAgICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoc2NyaXB0KTsKICAgICAgICB9KTsKCiAgICAgICAgLyoKICAgICAgICAgKiBJbml0aWFsaXplIEJvb3RzdHJhcCBtb2JpbGUgbmF2YmFyICsgbG9naW4gZHJvcGRvd24KICAgICAgICAgKiBhZnRlciBoZWFkZXIuaHRtbCBoYXMgYWN0dWFsbHkgYmVlbiBpbnNlcnRlZC4KICAgICAgICAgKi8KICAgICAgICBpZihjb250YWluZXJJZCA9PT0gImhlYWRlci1jb250YWluZXIiKXsKICAgICAgICAgICAgaW5pdFNoYXJlZEhlYWRlckJvb3RzdHJhcCgpOwogICAgICAgIH0KCiAgICAgICAgLyoKICAgICAgICAgKiBMZXQgc2hhcmVkIGhlYWRlciBrbm93IHdoaWNoIHBhZ2UgaXMgYWN0aXZlLgogICAgICAgICAqLwogICAgICAgIGlmKGNvbnRhaW5lcklkID09PSAiaGVhZGVyLWNvbnRhaW5lciIpewoKICAgICAgICAgICAgY29uc3QgY3VycmVudCA9CiAgICAgICAgICAgICAgICBsb2NhdGlvbi5wYXRobmFtZQogICAgICAgICAgICAgICAgICAgIC5zcGxpdCgiLyIpCiAgICAgICAgICAgICAgICAgICAgLnBvcCgpCiAgICAgICAgICAgICAgICAgICAgLnRvTG93ZXJDYXNlKCk7CgogICAgICAgICAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbCgiYSIpLmZvckVhY2gobGluaz0+ewoKICAgICAgICAgICAgICAgIGNvbnN0IGhyZWYgPQogICAgICAgICAgICAgICAgICAgIGxpbmsuZ2V0QXR0cmlidXRlKCJocmVmIik7CgogICAgICAgICAgICAgICAgaWYoIWhyZWYpIHJldHVybjsKCiAgICAgICAgICAgICAgICBjb25zdCBwYWdlID0KICAgICAgICAgICAgICAgICAgICBocmVmCiAgICAgICAgICAgICAgICAgICAgLnNwbGl0KCIvIikKICAgICAgICAgICAgICAgICAgICAucG9wKCkKICAgICAgICAgICAgICAgICAgICAuc3BsaXQoIj8iKVswXQogICAgICAgICAgICAgICAgICAgIC5zcGxpdCgiIyIpWzBdCiAgICAgICAgICAgICAgICAgICAgLnRvTG93ZXJDYXNlKCk7CgogICAgICAgICAgICAgICAgaWYocGFnZSAmJiBwYWdlID09PSBjdXJyZW50KXsKICAgICAgICAgICAgICAgICAgICBsaW5rLmNsYXNzTGlzdC5hZGQoImFjdGl2ZSIpOwogICAgICAgICAgICAgICAgfQogICAgICAgICAgICB9KTsKICAgICAgICB9CgogICAgICAgIGNvbnRhaW5lci5kYXRhc2V0LmxvYWRlZCA9ICJ0cnVlIjsKCiAgICAgICAgY29uc29sZS5sb2coZmlsZU5hbWUgKyAiIGxvYWRlZCBzdWNjZXNzZnVsbHkuIik7CgogICAgfWNhdGNoKGVycm9yKXsKCiAgICAgICAgY29uc29sZS5lcnJvcigKICAgICAgICAgICAgIkZhaWxlZCB0byBsb2FkICIgKyBmaWxlTmFtZSwKICAgICAgICAgICAgZXJyb3IKICAgICAgICApOwoKICAgICAgICAvKgogICAgICAgICAqIEtlZXAgcGFnZSB1c2FibGUgZXZlbiBpZiBjb21wb25lbnQgZmFpbHMuCiAgICAgICAgICogTm8gcmF3IGJ1bGxldCBuYXZpZ2F0aW9uIGlzIGRpc3BsYXllZC4KICAgICAgICAgKi8KICAgICAgICBjb250YWluZXIuaW5uZXJIVE1MID0gIiI7CiAgICB9Cn0KCgoKLyogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgIFNIQVJFRCBIRUFERVIgQk9PVFNUUkFQIElOSVRJQUxJWkVSCiAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAqLwoKZnVuY3Rpb24gaW5pdFNoYXJlZEhlYWRlckJvb3RzdHJhcCgpewoKICAgIGNvbnN0IG5hdmJhciA9CiAgICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvcigiI2hlYWRlci1jb250YWluZXIgLm5hdmJhci1jb2xsYXBzZSIpOwoKICAgIGNvbnN0IHRvZ2dsZXIgPQogICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIiNoZWFkZXItY29udGFpbmVyIC5uYXZiYXItdG9nZ2xlciIpOwoKICAgIC8qCiAgICAgKiBOb3JtYWwgQm9vdHN0cmFwIDUgb3BlcmF0aW9uLgogICAgICovCiAgICBpZigKICAgICAgICB3aW5kb3cuYm9vdHN0cmFwICYmCiAgICAgICAgbmF2YmFyICYmCiAgICAgICAgdG9nZ2xlcgogICAgKXsKCiAgICAgICAgdHJ5ewoKICAgICAgICAgICAgYm9vdHN0cmFwLkNvbGxhcHNlLmdldE9yQ3JlYXRlSW5zdGFuY2UoCiAgICAgICAgICAgICAgICBuYXZiYXIsCiAgICAgICAgICAgICAgICB7CiAgICAgICAgICAgICAgICAgICAgdG9nZ2xlOmZhbHNlCiAgICAgICAgICAgICAgICB9CiAgICAgICAgICAgICk7CgogICAgICAgIH1jYXRjaChlcnJvcil7CgogICAgICAgICAgICBjb25zb2xlLndhcm4oCiAgICAgICAgICAgICAgICAiQm9vdHN0cmFwIG5hdmJhciBpbml0aWFsaXphdGlvbjoiLAogICAgICAgICAgICAgICAgZXJyb3IKICAgICAgICAgICAgKTsKICAgICAgICB9CgogICAgfQoKICAgIC8qCiAgICAgKiBHdWFyYW50ZWVkIGZhbGxiYWNrIGZvciB0aGUgbW9iaWxlIG1lbnUuCiAgICAgKiBJZiBCb290c3RyYXAgaXMgZGVsYXllZC9ibG9ja2VkLCB0aGUgaGFtYnVyZ2VyIHN0aWxsIHdvcmtzLgogICAgICovCiAgICBpZigKICAgICAgICB0b2dnbGVyICYmCiAgICAgICAgIXRvZ2dsZXIuZGF0YXNldC5tb2JpbGVNZW51Qm91bmQKICAgICl7CgogICAgICAgIHRvZ2dsZXIuZGF0YXNldC5tb2JpbGVNZW51Qm91bmQgPSAidHJ1ZSI7CgogICAgICAgIHRvZ2dsZXIuYWRkRXZlbnRMaXN0ZW5lcigKICAgICAgICAgICAgImNsaWNrIiwKICAgICAgICAgICAgZnVuY3Rpb24oZXZlbnQpewoKICAgICAgICAgICAgICAgIC8qCiAgICAgICAgICAgICAgICAgKiBJZiBCb290c3RyYXAgaXMgaGFuZGxpbmcgaXQsIGxldCBCb290c3RyYXAgZG8gdGhlIGpvYi4KICAgICAgICAgICAgICAgICAqLwogICAgICAgICAgICAgICAgaWYod2luZG93LmJvb3RzdHJhcCl7CiAgICAgICAgICAgICAgICAgICAgcmV0dXJuOwogICAgICAgICAgICAgICAgfQoKICAgICAgICAgICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7CgogICAgICAgICAgICAgICAgY29uc3QgaXNPcGVuID0KICAgICAgICAgICAgICAgICAgICBuYXZiYXIuY2xhc3NMaXN0LmNvbnRhaW5zKCJzaG93Iik7CgogICAgICAgICAgICAgICAgaWYoaXNPcGVuKXsKCiAgICAgICAgICAgICAgICAgICAgbmF2YmFyLmNsYXNzTGlzdC5yZW1vdmUoInNob3ciKTsKICAgICAgICAgICAgICAgICAgICB0b2dnbGVyLnNldEF0dHJpYnV0ZSgKICAgICAgICAgICAgICAgICAgICAgICAgImFyaWEtZXhwYW5kZWQiLAogICAgICAgICAgICAgICAgICAgICAgICAiZmFsc2UiCiAgICAgICAgICAgICAgICAgICAgKTsKCiAgICAgICAgICAgICAgICB9ZWxzZXsKCiAgICAgICAgICAgICAgICAgICAgbmF2YmFyLmNsYXNzTGlzdC5hZGQoInNob3ciKTsKICAgICAgICAgICAgICAgICAgICB0b2dnbGVyLnNldEF0dHJpYnV0ZSgKICAgICAgICAgICAgICAgICAgICAgICAgImFyaWEtZXhwYW5kZWQiLAogICAgICAgICAgICAgICAgICAgICAgICAidHJ1ZSIKICAgICAgICAgICAgICAgICAgICApOwogICAgICAgICAgICAgICAgfQogICAgICAgICAgICB9CiAgICAgICAgKTsKICAgIH0KCiAgICAvKgogICAgICogTG9naW4gZHJvcGRvd24gZmFsbGJhY2sgaWYgQm9vdHN0cmFwIGlzIHVuYXZhaWxhYmxlLgogICAgICovCiAgICBjb25zdCBsb2dpbkJ1dHRvbiA9CiAgICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvcigKICAgICAgICAgICAgIiNoZWFkZXItY29udGFpbmVyIC5sb2dpbi1idG4tYnRuIgogICAgICAgICk7CgogICAgY29uc3QgbG9naW5NZW51ID0KICAgICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKAogICAgICAgICAgICAiI2hlYWRlci1jb250YWluZXIgLmRyb3Bkb3duLW1lbnUiCiAgICAgICAgKTsKCiAgICBpZigKICAgICAgICBsb2dpbkJ1dHRvbiAmJgogICAgICAgIGxvZ2luTWVudSAmJgogICAgICAgICFsb2dpbkJ1dHRvbi5kYXRhc2V0LmRyb3Bkb3duQm91bmQKICAgICl7CgogICAgICAgIGxvZ2luQnV0dG9uLmRhdGFzZXQuZHJvcGRvd25Cb3VuZCA9ICJ0cnVlIjsKCiAgICAgICAgbG9naW5CdXR0b24uYWRkRXZlbnRMaXN0ZW5lcigKICAgICAgICAgICAgImNsaWNrIiwKICAgICAgICAgICAgZnVuY3Rpb24oZXZlbnQpewoKICAgICAgICAgICAgICAgIGlmKHdpbmRvdy5ib290c3RyYXApewogICAgICAgICAgICAgICAgICAgIHJldHVybjsKICAgICAgICAgICAgICAgIH0KCiAgICAgICAgICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpOwoKICAgICAgICAgICAgICAgIGxvZ2luTWVudS5jbGFzc0xpc3QudG9nZ2xlKCJzaG93Iik7CgogICAgICAgICAgICAgICAgbG9naW5CdXR0b24uc2V0QXR0cmlidXRlKAogICAgICAgICAgICAgICAgICAgICJhcmlhLWV4cGFuZGVkIiwKICAgICAgICAgICAgICAgICAgICBsb2dpbk1lbnUuY2xhc3NMaXN0LmNvbnRhaW5zKCJzaG93IikKICAgICAgICAgICAgICAgICAgICAgICAgPyAidHJ1ZSIKICAgICAgICAgICAgICAgICAgICAgICAgOiAiZmFsc2UiCiAgICAgICAgICAgICAgICApOwogICAgICAgICAgICB9CiAgICAgICAgKTsKICAgIH0KfQoKLyoKICogQWxzbyBydW4gb25jZSBhZnRlciBhbGwgcGFnZSBjb21wb25lbnRzIGFyZSBsb2FkZWQuCiAqLwp3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigKICAgICJsb2FkIiwKICAgIGZ1bmN0aW9uKCl7CgogICAgICAgIHNldFRpbWVvdXQoCiAgICAgICAgICAgIGluaXRTaGFyZWRIZWFkZXJCb290c3RyYXAsCiAgICAgICAgICAgIDEwMAogICAgICAgICk7CgogICAgfQopOwoKCi8qID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICBGT1JNIFNFVFRJTkdTCiAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAqLwoKY29uc3QgRU1BSUxfRU5EUE9JTlQgPQogICAgImh0dHBzOi8vZm9ybXN1Ym1pdC5jby9hamF4L2FzdGFyMjIwNzIwMDZAZ21haWwuY29tIjsKCmNvbnN0IEhPTUVfVVJMID0KICAgICJodHRwczovL2RpcGxvbWFlbmdpbmVlcnMudmVyY2VsLmFwcC8iOwoKLyogSWYgQ2FtcHVzIEFkbWluIEhpcmluZyB3YXMgb3BlbmVkIGZyb20gdGhlIEFkbWluIExvZ2luIHBhbmVsLAogICByZXR1cm4gdG8gdGhlIEFkbWluIExvZ2luIHBhbmVsIGFmdGVyIHN1Y2Nlc3NmdWwgc3VibWlzc2lvbi4gKi8KY29uc3QgUkVUVVJOX1RPX0FETUlOX0xPR0lOID0KICAgIG5ldyBVUkxTZWFyY2hQYXJhbXMod2luZG93LmxvY2F0aW9uLnNlYXJjaCkuZ2V0KCJyZXR1cm4iKSA9PT0gImFkbWluIjsKCmNvbnN0IFNVQk1JVF9SRVRVUk5fVVJMID0KICAgIFJFVFVSTl9UT19BRE1JTl9MT0dJTgogICAgICAgID8gImFkbWluLmh0bWwiCiAgICAgICAgOiBIT01FX1VSTDsKCgovKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0KICAgRE9NIFJFQURZCiAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAqLwoKZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigiRE9NQ29udGVudExvYWRlZCIsZnVuY3Rpb24oKXsKCgogICAgLyogPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgICAgICBDQU1QVVMgQURNSU4gUlVMRVMgR0FURQogICAgICAgVGhlIHJ1bGVzIGNhcmQgYXBwZWFycyBvbiBldmVyeSBwYWdlIG9wZW4uCiAgICAgICBUaGUgYXBwbGljYXRpb24gcmVtYWlucyBsb2NrZWQgdW50aWwgdGhlIGNoZWNrYm94IGlzIGNoZWNrZWQuCiAgICAgICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gKi8KICAgIGNvbnN0IHJ1bGVzT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYVJ1bGVzT3ZlcmxheSIpOwogICAgY29uc3QgcnVsZXNBZ3JlZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYVJ1bGVzQWdyZWUiKTsKICAgIGNvbnN0IHJ1bGVzQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiY2FSdWxlc0NvbnRpbnVlIik7CgogICAgZG9jdW1lbnQuYm9keS5zdHlsZS5vdmVyZmxvdyA9ICJoaWRkZW4iOwoKICAgIGlmKHJ1bGVzQWdyZWUgJiYgcnVsZXNDb250aW51ZSAmJiBydWxlc092ZXJsYXkpewogICAgICAgIHJ1bGVzQWdyZWUuYWRkRXZlbnRMaXN0ZW5lcigiY2hhbmdlIiwgZnVuY3Rpb24oKXsKICAgICAgICAgICAgcnVsZXNDb250aW51ZS5kaXNhYmxlZCA9ICF0aGlzLmNoZWNrZWQ7CiAgICAgICAgfSk7CgogICAgICAgIHJ1bGVzQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcigiY2xpY2siLCBmdW5jdGlvbigpewogICAgICAgICAgICBpZighcnVsZXNBZ3JlZS5jaGVja2VkKSByZXR1cm47CgogICAgICAgICAgICBydWxlc092ZXJsYXkuY2xhc3NMaXN0LmFkZCgiaGlkZGVuIik7CiAgICAgICAgICAgIHJ1bGVzT3ZlcmxheS5zZXRBdHRyaWJ1dGUoImFyaWEtaGlkZGVuIiwidHJ1ZSIpOwogICAgICAgICAgICBkb2N1bWVudC5ib2R5LnN0eWxlLm92ZXJmbG93ID0gIiI7CgogICAgICAgICAgICBjb25zdCBmaXJzdEZpZWxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImZ1bGxOYW1lIik7CiAgICAgICAgICAgIGlmKGZpcnN0RmllbGQpewogICAgICAgICAgICAgICAgc2V0VGltZW91dCgoKT0+Zmlyc3RGaWVsZC5mb2N1cygpLCAxNTApOwogICAgICAgICAgICB9CiAgICAgICAgfSk7CiAgICB9CgoKCiAgICAvKgogICAgICogTG9hZCBzaGFyZWQgaGVhZGVyIGFuZCBmb290ZXIuCiAgICAgKi8KICAgIGxvYWRTaGFyZWRDb21wb25lbnQoCiAgICAgICAgImhlYWRlci1jb250YWluZXIiLAogICAgICAgICJoZWFkZXIuaHRtbCIKICAgICk7CgogICAgbG9hZFNoYXJlZENvbXBvbmVudCgKICAgICAgICAiZm9vdGVyLWNvbnRhaW5lciIsCiAgICAgICAgImZvb3Rlci5odG1sIgogICAgKTsKCgogICAgY29uc3QgZm9ybSA9CiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhbXB1c0FkbWluRm9ybSIpOwoKICAgIGNvbnN0IHN1Ym1pdEJ0biA9CiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoInN1Ym1pdEJ0biIpOwoKICAgIGNvbnN0IHN0YXR1cyA9CiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImZvcm1TdGF0dXMiKTsKCiAgICBjb25zdCBwaG90byA9CiAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoInByb2ZpbGVQaG90byIpOwoKICAgIGNvbnN0IHByZXZpZXdJbWcgPQogICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJwcmV2aWV3SW1nIik7CgogICAgY29uc3QgcGhvdG9JY29uID0KICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgicGhvdG9JY29uIik7CgoKICAgIC8qID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgICAgICBQSE9UTyBQUkVWSUVXICsgVkFMSURBVElPTgogICAgICAgPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gKi8KCiAgICBwaG90by5hZGRFdmVudExpc3RlbmVyKCJjaGFuZ2UiLGZ1bmN0aW9uKCl7CgogICAgICAgIGNvbnN0IGZpbGUgPSB0aGlzLmZpbGVzWzBdOwoKICAgICAgICBpZighZmlsZSkgcmV0dXJuOwoKICAgICAgICBjb25zdCBhbGxvd2VkID0gWwogICAgICAgICAgICAiaW1hZ2UvanBlZyIsCiAgICAgICAgICAgICJpbWFnZS9wbmciLAogICAgICAgICAgICAiaW1hZ2Uvd2VicCIKICAgICAgICBdOwoKICAgICAgICBpZighYWxsb3dlZC5pbmNsdWRlcyhmaWxlLnR5cGUpKXsKCiAgICAgICAgICAgIHRoaXMudmFsdWUgPSAiIjsKCiAgICAgICAgICAgIHNob3dFcnJvcigKICAgICAgICAgICAgICAgICJQbGVhc2UgdXBsb2FkIEpQRywgUE5HIG9yIFdlYlAgaW1hZ2Ugb25seS4iCiAgICAgICAgICAgICk7CgogICAgICAgICAgICByZXR1cm47CiAgICAgICAgfQoKICAgICAgICBpZihmaWxlLnNpemUgPiAyICogMTAyNCAqIDEwMjQpewoKICAgICAgICAgICAgdGhpcy52YWx1ZSA9ICIiOwoKICAgICAgICAgICAgc2hvd0Vycm9yKAogICAgICAgICAgICAgICAgIlByb2ZpbGUgcGhvdG8gbXVzdCBiZSBzbWFsbGVyIHRoYW4gMiBNQi4iCiAgICAgICAgICAgICk7CgogICAgICAgICAgICByZXR1cm47CiAgICAgICAgfQoKICAgICAgICBjb25zdCByZWFkZXIgPQogICAgICAgICAgICBuZXcgRmlsZVJlYWRlcigpOwoKICAgICAgICByZWFkZXIub25sb2FkID0gZnVuY3Rpb24oZSl7CgogICAgICAgICAgICBwcmV2aWV3SW1nLnNyYyA9CiAgICAgICAgICAgICAgICBlLnRhcmdldC5yZXN1bHQ7CgogICAgICAgICAgICBwcmV2aWV3SW1nLnN0eWxlLmRpc3BsYXkgPQogICAgICAgICAgICAgICAgImJsb2NrIjsKCiAgICAgICAgICAgIHBob3RvSWNvbi5zdHlsZS5kaXNwbGF5ID0KICAgICAgICAgICAgICAgICJub25lIjsKICAgICAgICB9OwoKICAgICAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTsKICAgIH0pOwoKCiAgICAvKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICAgICAgTU9CSUxFIE5VTUJFUgogICAgICAgPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gKi8KCiAgICBkb2N1bWVudAogICAgICAgIC5nZXRFbGVtZW50QnlJZCgibW9iaWxlIikKICAgICAgICAuYWRkRXZlbnRMaXN0ZW5lcigiaW5wdXQiLGZ1bmN0aW9uKCl7CgogICAgICAgICAgICB0aGlzLnZhbHVlID0KICAgICAgICAgICAgICAgIHRoaXMudmFsdWUKICAgICAgICAgICAgICAgICAgICAucmVwbGFjZSgvXEQvZywiIikKICAgICAgICAgICAgICAgICAgICAuc2xpY2UoMCwxMCk7CiAgICAgICAgfSk7CgoKICAgIC8qID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgICAgICBTVEFUVVMgSEVMUEVSUwogICAgICAgPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0gKi8KCiAgICBmdW5jdGlvbiBzaG93RXJyb3IobWVzc2FnZSl7CgogICAgICAgIHN0YXR1cy5jbGFzc05hbWUgPQogICAgICAgICAgICAiZm9ybS1zdGF0dXMgZXJyb3IiOwoKICAgICAgICBzdGF0dXMudGV4dENvbnRlbnQgPQogICAgICAgICAgICBtZXNzYWdlOwoKICAgICAgICBzdGF0dXMuc2Nyb2xsSW50b1ZpZXcoewogICAgICAgICAgICBiZWhhdmlvcjoic21vb3RoIiwKICAgICAgICAgICAgYmxvY2s6ImNlbnRlciIKICAgICAgICB9KTsKICAgIH0KCiAgICBmdW5jdGlvbiBjbGVhclN0YXR1cygpewoKICAgICAgICBzdGF0dXMuY2xhc3NOYW1lID0KICAgICAgICAgICAgImZvcm0tc3RhdHVzIjsKCiAgICAgICAgc3RhdHVzLnRleHRDb250ZW50ID0gIiI7CiAgICB9CgoKICAgIC8qID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09CiAgICAgICBDTE9VRElOQVJZIFBST0ZJTEUgUEhPVE8gVVBMT0FECiAgICAgICBQaG90byBpcyB1cGxvYWRlZCBmaXJzdCBhbmQgaXRzIHBlcm1hbmVudCBzZWN1cmVfdXJsIGlzCiAgICAgICB0aGVuIGluY2x1ZGVkIGluIHRoZSBhcHBsaWNhdGlvbiBlbWFpbC4KICAgICAgID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09ICovCgogICAgY29uc3QgQ0xPVURJTkFSWV9DTE9VRF9OQU1FID0gInViMHFnendhIjsKICAgIGNvbnN0IENMT1VESU5BUllfVVBMT0FEX1BSRVNFVCA9ICJuZXdzX3VwbG9hZCI7CgogICAgZnVuY3Rpb24gdXBsb2FkUHJvZmlsZVBob3RvVG9DbG91ZGluYXJ5KGZpbGUpewogICAgICAgIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSxyZWplY3QpPT57CiAgICAgICAgICAgIGNvbnN0IHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpOwogICAgICAgICAgICBjb25zdCB1cmwgPSBgaHR0cHM6Ly9hcGkuY2xvdWRpbmFyeS5jb20vdjFfMS8ke0NMT1VESU5BUllfQ0xPVURfTkFNRX0vaW1hZ2UvdXBsb2FkYDsKCiAgICAgICAgICAgIHhoci5vcGVuKCJQT1NUIiwgdXJsLCB0cnVlKTsKCiAgICAgICAgICAgIHhoci51cGxvYWQub25wcm9ncmVzcyA9IGZ1bmN0aW9uKGV2ZW50KXsKICAgICAgICAgICAgICAgIGlmKGV2ZW50Lmxlbmd0aENvbXB1dGFibGUpewogICAgICAgICAgICAgICAgICAgIGNvbnN0IHBlcmNlbnQgPSBNYXRoLnJvdW5kKChldmVudC5sb2FkZWQgLyBldmVudC50b3RhbCkgKiAxMDApOwogICAgICAgICAgICAgICAgICAgIHN1Ym1pdEJ0bi50ZXh0Q29udGVudCA9IGBVcGxvYWRpbmcgUGhvdG8gJHtwZXJjZW50fSVgOwogICAgICAgICAgICAgICAgfQogICAgICAgICAgICB9OwoKICAgICAgICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCl7CiAgICAgICAgICAgICAgICB0cnl7CiAgICAgICAgICAgICAgICAgICAgY29uc3QgcmVzdWx0ID0gSlNPTi5wYXJzZSh4aHIucmVzcG9uc2VUZXh0KTsKICAgICAgICAgICAgICAgICAgICBpZih4aHIuc3RhdHVzID49IDIwMCAmJiB4aHIuc3RhdHVzIDwgMzAwICYmIHJlc3VsdC5zZWN1cmVfdXJsKXsKICAgICAgICAgICAgICAgICAgICAgICAgcmVzb2x2ZShyZXN1bHQpOwogICAgICAgICAgICAgICAgICAgIH1lbHNlewogICAgICAgICAgICAgICAgICAgICAgICByZWplY3QobmV3IEVycm9yKHJlc3VsdD8uZXJyb3I/Lm1lc3NhZ2UgfHwgIkNsb3VkaW5hcnkgdXBsb2FkIGZhaWxlZC4iKSk7CiAgICAgICAgICAgICAgICAgICAgfQogICAgICAgICAgICAgICAgfWNhdGNoKGVycm9yKXsKICAgICAgICAgICAgICAgICAgICByZWplY3QobmV3IEVycm9yKCJJbnZhbGlkIENsb3VkaW5hcnkgcmVzcG9uc2UuIikpOwogICAgICAgICAgICAgICAgfQogICAgICAgICAgICB9OwoKICAgICAgICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpewogICAgICAgICAgICAgICAgcmVqZWN0KG5ldyBFcnJvcigiTmV0d29yayBlcnJvciB3aGlsZSB1cGxvYWRpbmcgcGhvdG8uIikpOwogICAgICAgICAgICB9OwoKICAgICAgICAgICAgY29uc3QgdXBsb2FkRGF0YSA9IG5ldyBGb3JtRGF0YSgpOwogICAgICAgICAgICB1cGxvYWREYXRhLmFwcGVuZCgiZmlsZSIsIGZpbGUpOwogICAgICAgICAgICB1cGxvYWREYXRhLmFwcGVuZCgidXBsb2FkX3ByZXNldCIsIENMT1VESU5BUllfVVBMT0FEX1BSRVNFVCk7CiAgICAgICAgICAgIHVwbG9hZERhdGEuYXBwZW5kKCJmb2xkZXIiLCAiZGlwbG9tYS1lbmdpbmVlcnMvY2FtcHVzLWFkbWluIik7CgogICAgICAgICAgICB4aHIuc2VuZCh1cGxvYWREYXRhKTsKICAgICAgICB9KTsKICAgIH0KCiAgICAvKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICAgICAgU1VCTUlUCiAgICAgICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAqLwoKICAgIGZvcm0uYWRkRXZlbnRMaXN0ZW5lcigic3VibWl0Iixhc3luYyBmdW5jdGlvbihldmVudCl7CgogICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7CgogICAgICAgIGNsZWFyU3RhdHVzKCk7CgogICAgICAgIC8qCiAgICAgICAgICogQnJvd3NlciB2YWxpZGF0aW9uLgogICAgICAgICAqLwoKICAgICAgICAvKiA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PQogICAgICAgICAgIFBBWU1FTlQgLyBVVFIgUkVRVUlSRUQKICAgICAgICAgICA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PSAqLwogICAgICAgIGNvbnN0IHV0clZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoInV0ck51bWJlciIpCiAgICAgICAgICAgID8gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoInV0ck51bWJlciIpLnZhbHVlLnRyaW0oKQogICAgICAgICAgICA6ICIiOwoKICAgICAgICBpZighdXRyVmFsdWUpewogICAgICAgICAgICBzaG93RXJyb3IoIuCkquCkueCksuClhyDigrk0OSByZWdpc3RyYXRpb24gZmVlIOCkleCkviBwYXltZW50IOCkleCksOClh+CkgiDgpJTgpLAgVVRSIC8gVHJhbnNhY3Rpb24gSUQg4KSm4KSw4KWN4KScIOCkleCksOClh+CkguClpCIpOwogICAgICAgICAgICBjb25zdCB1dHJGaWVsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJ1dHJOdW1iZXIiKTsKICAgICAgICAgICAgaWYodXRyRmllbGQpewogICAgICAgICAgICAgICAgdXRyRmllbGQuZm9jdXMoKTsKICAgICAgICAgICAgICAgIHV0ckZpZWxkLnNjcm9sbEludG9WaWV3KHtiZWhhdmlvcjoic21vb3RoIiwgYmxvY2s6ImNlbnRlciJ9KTsKICAgICAgICAgICAgfQogICAgICAgICAgICByZXR1cm47CiAgICAgICAgfQoKICAgICAgICBpZih1dHJWYWx1ZS5sZW5ndGggPCA2KXsKICAgICAgICAgICAgc2hvd0Vycm9yKCLgpJXgpYPgpKrgpK/gpL4gdmFsaWQgVVRSIC8gVHJhbnNhY3Rpb24gSUQg4KSm4KSw4KWN4KScIOCkleCksOClh+CkgiAo4KSV4KSuLeCkuOClhy3gpJXgpK4gNiBjaGFyYWN0ZXJzKeClpCIpOwogICAgICAgICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgidXRyTnVtYmVyIikuZm9jdXMoKTsKICAgICAgICAgICAgcmV0dXJuOwogICAgICAgIH0KCgogICAgICAgIGlmKCFmb3JtLmNoZWNrVmFsaWRpdHkoKSl7CgogICAgICAgICAgICBmb3JtLnJlcG9ydFZhbGlkaXR5KCk7CgogICAgICAgICAgICByZXR1cm47CiAgICAgICAgfQoKICAgICAgICAvKgogICAgICAgICAqIE1vYmlsZSB2YWxpZGF0aW9uLgogICAgICAgICAqLwogICAgICAgIGNvbnN0IG1vYmlsZSA9CiAgICAgICAgICAgIGRvY3VtZW50CiAgICAgICAgICAgIC5nZXRFbGVtZW50QnlJZCgibW9iaWxlIikKICAgICAgICAgICAgLnZhbHVlCiAgICAgICAgICAgIC50cmltKCk7CgogICAgICAgIGlmKCEvXls2LTldXGR7OX0kLy50ZXN0KG1vYmlsZSkpewoKICAgICAgICAgICAgc2hvd0Vycm9yKAogICAgICAgICAgICAgICAgIlBsZWFzZSBlbnRlciBhIHZhbGlkIEluZGlhbiAxMC1kaWdpdCBtb2JpbGUgbnVtYmVyLiIKICAgICAgICAgICAgKTsKCiAgICAgICAgICAgIHJldHVybjsKICAgICAgICB9CgogICAgICAgIC8qCiAgICAgICAgICogQXQgbGVhc3Qgb25lIHNraWxsLgogICAgICAgICAqLwogICAgICAgIGNvbnN0IHNraWxscyA9CiAgICAgICAgICAgIEFycmF5LmZyb20oCiAgICAgICAgICAgICAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKAogICAgICAgICAgICAgICAgICAgICdpbnB1dFtuYW1lPSJTa2lsbHMiXTpjaGVja2VkJwogICAgICAgICAgICAgICAgKQogICAgICAgICAgICApOwoKICAgICAgICBpZihza2lsbHMubGVuZ3RoID09PSAwKXsKCiAgICAgICAgICAgIHNob3dFcnJvcigKICAgICAgICAgICAgICAgICJQbGVhc2Ugc2VsZWN0IGF0IGxlYXN0IG9uZSBzdHJvbmdlc3Qgc2tpbGwuIgogICAgICAgICAgICApOwoKICAgICAgICAgICAgcmV0dXJuOwogICAgICAgIH0KCiAgICAgICAgLyoKICAgICAgICAgKiBQaG90byB2YWxpZGF0aW9uIGFnYWluIGJlZm9yZSBzZW5kaW5nLgogICAgICAgICAqLwogICAgICAgIGNvbnN0IGZpbGUgPQogICAgICAgICAgICBwaG90by5maWxlc1swXTsKCiAgICAgICAgaWYoZmlsZSl7CgogICAgICAgICAgICBpZihmaWxlLnNpemUgPiAyICogMTAyNCAqIDEwMjQpewoKICAgICAgICAgICAgICAgIHNob3dFcnJvcigKICAgICAgICAgICAgICAgICAgICAiUHJvZmlsZSBwaG90byBtdXN0IGJlIHNtYWxsZXIgdGhhbiAyIE1CLiIKICAgICAgICAgICAgICAgICk7CgogICAgICAgICAgICAgICAgcmV0dXJuOwogICAgICAgICAgICB9CgogICAgICAgICAgICBpZigKICAgICAgICAgICAgICAgICFbCiAgICAgICAgICAgICAgICAgICAgImltYWdlL2pwZWciLAogICAgICAgICAgICAgICAgICAgICJpbWFnZS9wbmciLAogICAgICAgICAgICAgICAgICAgICJpbWFnZS93ZWJwIgogICAgICAgICAgICAgICAgXS5pbmNsdWRlcyhmaWxlLnR5cGUpCiAgICAgICAgICAgICl7CgogICAgICAgICAgICAgICAgc2hvd0Vycm9yKAogICAgICAgICAgICAgICAgICAgICJQbGVhc2UgdXBsb2FkIEpQRywgUE5HIG9yIFdlYlAgaW1hZ2Ugb25seS4iCiAgICAgICAgICAgICAgICApOwoKICAgICAgICAgICAgICAgIHJldHVybjsKICAgICAgICAgICAgfQogICAgICAgIH0KCiAgICAgICAgLyoKICAgICAgICAgKiBQcmV2ZW50IGRvdWJsZSBzdWJtaXQuCiAgICAgICAgICovCiAgICAgICAgc3VibWl0QnRuLmRpc2FibGVkID0gdHJ1ZTsKCiAgICAgICAgc3VibWl0QnRuLnRleHRDb250ZW50ID0KICAgICAgICAgICAgIlN1Ym1pdHRpbmcuLi4iOwoKICAgICAgICB0cnl7CgogICAgICAgICAgICBsZXQgcGhvdG9VcmwgPSAiIjsKCiAgICAgICAgICAgIC8qIFVwbG9hZCBwaG90byB0byBDbG91ZGluYXJ5IGJlZm9yZSBzZW5kaW5nIGVtYWlsLiAqLwogICAgICAgICAgICBpZihmaWxlKXsKICAgICAgICAgICAgICAgIHN1Ym1pdEJ0bi50ZXh0Q29udGVudCA9ICJVcGxvYWRpbmcgUGhvdG8uLi4iOwogICAgICAgICAgICAgICAgY29uc3QgY2xvdWRpbmFyeVJlc3VsdCA9IGF3YWl0IHVwbG9hZFByb2ZpbGVQaG90b1RvQ2xvdWRpbmFyeShmaWxlKTsKICAgICAgICAgICAgICAgIHBob3RvVXJsID0gY2xvdWRpbmFyeVJlc3VsdC5zZWN1cmVfdXJsOwogICAgICAgICAgICB9CgogICAgICAgICAgICBzdWJtaXRCdG4udGV4dENvbnRlbnQgPSAiU2VuZGluZyBBcHBsaWNhdGlvbi4uLiI7CgogICAgICAgICAgICBjb25zdCBkYXRhID0KICAgICAgICAgICAgICAgIG5ldyBGb3JtRGF0YShmb3JtKTsKCiAgICAgICAgICAgIC8qIFRoZSBvcmlnaW5hbCBmaWxlIGlzIG5vdCByZWxpZWQgdXBvbiBmb3IgZW1haWwgZGVsaXZlcnkuCiAgICAgICAgICAgICAgIFRoZSBwZXJtYW5lbnQgQ2xvdWRpbmFyeSBVUkwgaXMgc2VudCBpbnN0ZWFkLiAqLwogICAgICAgICAgICBkYXRhLmRlbGV0ZSgiUHJvZmlsZSBQaG90byIpOwogICAgICAgICAgICBkYXRhLmFwcGVuZCgKICAgICAgICAgICAgICAgICJQcm9maWxlIFBob3RvIFVSTCIsCiAgICAgICAgICAgICAgICBwaG90b1VybCB8fCAiTm8gcHJvZmlsZSBwaG90byB1cGxvYWRlZCIKICAgICAgICAgICAgKTsKICAgICAgICAgICAgZGF0YS5hcHBlbmQoCiAgICAgICAgICAgICAgICAiUGhvdG8gTGluayIsCiAgICAgICAgICAgICAgICBwaG90b1VybCB8fCAiTm8gcHJvZmlsZSBwaG90byB1cGxvYWRlZCIKICAgICAgICAgICAgKTsKCgogICAgICAgICAgICBkYXRhLmFwcGVuZCgKICAgICAgICAgICAgICAgICJSZWdpc3RyYXRpb24gRmVlIiwKICAgICAgICAgICAgICAgICLigrk0OSIKICAgICAgICAgICAgKTsKICAgICAgICAgICAgZGF0YS5hcHBlbmQoCiAgICAgICAgICAgICAgICAiUGF5bWVudCBSZXF1aXJlbWVudCIsCiAgICAgICAgICAgICAgICAi4oK5NDkgcmVnaXN0cmF0aW9uIGZlZSBwYWlkIGJlZm9yZSBzdWJtaXNzaW9uOyBVVFIgcHJvdmlkZWQgYnkgYXBwbGljYW50IgogICAgICAgICAgICApOwoKICAgICAgICAgICAgLyoKICAgICAgICAgICAgICogRm9ybVN1Ym1pdCBzZXR0aW5ncy4KICAgICAgICAgICAgICovCiAgICAgICAgICAgIGRhdGEuYXBwZW5kKAogICAgICAgICAgICAgICAgIl9zdWJqZWN0IiwKICAgICAgICAgICAgICAgICJOZXcgQ2FtcHVzIEFkbWluIEFwcGxpY2F0aW9uIHwgRGlwbG9tYSBFbmdpbmVlcnMiCiAgICAgICAgICAgICk7CgogICAgICAgICAgICBkYXRhLmFwcGVuZCgKICAgICAgICAgICAgICAgICJfY2FwdGNoYSIsCiAgICAgICAgICAgICAgICAiZmFsc2UiCiAgICAgICAgICAgICk7CgogICAgICAgICAgICBkYXRhLmFwcGVuZCgKICAgICAgICAgICAgICAgICJfdGVtcGxhdGUiLAogICAgICAgICAgICAgICAgInRhYmxlIgogICAgICAgICAgICApOwoKICAgICAgICAgICAgZGF0YS5hcHBlbmQoCiAgICAgICAgICAgICAgICAiX3JlcGx5dG8iLAogICAgICAgICAgICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImVtYWlsIikudmFsdWUudHJpbSgpCiAgICAgICAgICAgICk7CgogICAgICAgICAgICAvKgogICAgICAgICAgICAgKiBFeHBsaWNpdCBza2lsbHMgc3RyaW5nLgogICAgICAgICAgICAgKi8KICAgICAgICAgICAgZGF0YS5hcHBlbmQoCiAgICAgICAgICAgICAgICAiU2VsZWN0ZWQgU2tpbGxzIiwKICAgICAgICAgICAgICAgIHNraWxscwogICAgICAgICAgICAgICAgICAgIC5tYXAoaXRlbT0+aXRlbS52YWx1ZSkKICAgICAgICAgICAgICAgICAgICAuam9pbigiLCAiKQogICAgICAgICAgICApOwoKCiAgICAgICAgICAgIGNvbnN0IHJlc3BvbnNlID0KICAgICAgICAgICAgICAgIGF3YWl0IGZldGNoKAogICAgICAgICAgICAgICAgICAgIEVNQUlMX0VORFBPSU5ULAogICAgICAgICAgICAgICAgICAgIHsKICAgICAgICAgICAgICAgICAgICAgICAgbWV0aG9kOiJQT1NUIiwKICAgICAgICAgICAgICAgICAgICAgICAgYm9keTpkYXRhLAogICAgICAgICAgICAgICAgICAgICAgICBoZWFkZXJzOnsKICAgICAgICAgICAgICAgICAgICAgICAgICAgICJBY2NlcHQiOiJhcHBsaWNhdGlvbi9qc29uIgogICAgICAgICAgICAgICAgICAgICAgICB9CiAgICAgICAgICAgICAgICAgICAgfQogICAgICAgICAgICAgICAgKTsKCgogICAgICAgICAgICBsZXQgcmVzdWx0ID0ge307CgogICAgICAgICAgICB0cnl7CiAgICAgICAgICAgICAgICByZXN1bHQgPSBhd2FpdCByZXNwb25zZS5qc29uKCk7CiAgICAgICAgICAgIH1jYXRjaChlKXsKICAgICAgICAgICAgICAgIHJlc3VsdCA9IHt9OwogICAgICAgICAgICB9CgoKICAgICAgICAgICAgaWYoCiAgICAgICAgICAgICAgICAhcmVzcG9uc2Uub2sgfHwKICAgICAgICAgICAgICAgIHJlc3VsdC5zdWNjZXNzID09PSBmYWxzZQogICAgICAgICAgICApewogICAgICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKAogICAgICAgICAgICAgICAgICAgIHJlc3VsdC5tZXNzYWdlIHx8CiAgICAgICAgICAgICAgICAgICAgIkFwcGxpY2F0aW9uIGNvdWxkIG5vdCBiZSBzdWJtaXR0ZWQuIgogICAgICAgICAgICAgICAgKTsKICAgICAgICAgICAgfQoKCiAgICAgICAgICAgIC8qCiAgICAgICAgICAgICAqIFNVQ0NFU1MKICAgICAgICAgICAgICovCiAgICAgICAgICAgIGRvY3VtZW50CiAgICAgICAgICAgICAgICAuZ2V0RWxlbWVudEJ5SWQoInN1Y2Nlc3NPdmVybGF5IikKICAgICAgICAgICAgICAgIC5zdHlsZS5kaXNwbGF5ID0gImZsZXgiOwoKICAgICAgICAgICAgLyoKICAgICAgICAgICAgICogUmVzZXQgZm9ybSBhZnRlciBzdWNjZXNzZnVsIHN1Ym1pdC4KICAgICAgICAgICAgICovCiAgICAgICAgICAgIGZvcm0ucmVzZXQoKTsKICAgICAgICAgICAgaWYocGF5bWVudFN0YXR1cykgcGF5bWVudFN0YXR1cy5jbGFzc0xpc3QucmVtb3ZlKCJzaG93Iik7CgoKICAgICAgICAgICAgcHJldmlld0ltZy5zdHlsZS5kaXNwbGF5ID0KICAgICAgICAgICAgICAgICJub25lIjsKCiAgICAgICAgICAgIHBob3RvSWNvbi5zdHlsZS5kaXNwbGF5ID0KICAgICAgICAgICAgICAgICJibG9jayI7CgoKICAgICAgICAgICAgLyoKICAgICAgICAgICAgICogUmV0dXJuIGhvbWUgYWZ0ZXIgMyBzZWNvbmRzLgogICAgICAgICAgICAgKi8KICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpewoKICAgICAgICAgICAgICAgIGlmKHdpbmRvdy5wYXJlbnQgJiYgd2luZG93LnBhcmVudCAhPT0gd2luZG93KXsKICAgICAgICAgICAgICAgICAgICB3aW5kb3cucGFyZW50LnBvc3RNZXNzYWdlKHt0eXBlOiJjYW1wdXMtYWRtaW4tc3VibWl0LXN1Y2Nlc3MifSwgIioiKTsKICAgICAgICAgICAgICAgIH1lbHNlewogICAgICAgICAgICAgICAgICAgIHdpbmRvdy5sb2NhdGlvbi5ocmVmID0gU1VCTUlUX1JFVFVSTl9VUkw7CiAgICAgICAgICAgICAgICB9CgogICAgICAgICAgICB9LDMwMDApOwoKCiAgICAgICAgfWNhdGNoKGVycm9yKXsKCiAgICAgICAgICAgIGNvbnNvbGUuZXJyb3IoZXJyb3IpOwoKICAgICAgICAgICAgc2hvd0Vycm9yKAogICAgICAgICAgICAgICAgIlVuYWJsZSB0byBzdWJtaXQgeW91ciBhcHBsaWNhdGlvbiByaWdodCBub3cuIFBsZWFzZSB0cnkgYWdhaW4uIgogICAgICAgICAgICApOwoKICAgICAgICAgICAgc3VibWl0QnRuLmRpc2FibGVkID0gZmFsc2U7CgogICAgICAgICAgICBzdWJtaXRCdG4udGV4dENvbnRlbnQgPQogICAgICAgICAgICAgICAgIlN1Ym1pdCBBcHBsaWNhdGlvbiDwn5qAIjsKICAgICAgICB9CgogICAgfSk7Cgp9KTsKPC9zY3JpcHQ+CgoKPHNjcmlwdCB0eXBlPSJtb2R1bGUiPgppbXBvcnQgeyBpbml0aWFsaXplQXBwLCBnZXRBcHBzIH0gZnJvbSAiaHR0cHM6Ly93d3cuZ3N0YXRpYy5jb20vZmlyZWJhc2Vqcy8xMC44LjAvZmlyZWJhc2UtYXBwLmpzIjsKaW1wb3J0IHsgZ2V0RGF0YWJhc2UsIHJlZiwgb25WYWx1ZSB9IGZyb20gImh0dHBzOi8vd3d3LmdzdGF0aWMuY29tL2ZpcmViYXNlanMvMTAuOC4wL2ZpcmViYXNlLWRhdGFiYXNlLmpzIjsKCmNvbnN0IENBX0hJRERFTl9VSURTID0gbmV3IFNldChbCiAgIm5CTzg2YWJXZDRoSlFCVTQ2OFpmRWtuWXh5SzIiLAogICJLaXJMa1pVR1hvWmYwY1hIa3VDWjRNZm54YW0yIgpdKTsKCmNvbnN0IGNhRmlyZWJhc2VDb25maWcgPSB7CiAgYXBpS2V5OiAiQUl6YVN5QWJxMUcxWlBnRjdtd2F4eWluN2lnbGxhMDFlRGtfdEtvIiwKICBhdXRoRG9tYWluOiAiZGlwbG9tYWVuZ2luZWVycy04NjlkZi5maXJlYmFzZWFwcC5jb20iLAogIGRhdGFiYXNlVVJMOiAiaHR0cHM6Ly9kaXBsb21hZW5naW5lZXJzLTg2OWRmLWRlZmF1bHQtcnRkYi5maXJlYmFzZWlvLmNvbSIsCiAgcHJvamVjdElkOiAiZGlwbG9tYWVuZ2luZWVycy04NjlkZiIsCiAgc3RvcmFnZUJ1Y2tldDogImRpcGxvbWFlbmdpbmVlcnMtODY5ZGYuYXBwc3BvdC5jb20iLAogIG1lc3NhZ2luZ1NlbmRlcklkOiAiMzU2Nzc5NDM2MDgwIiwKICBhcHBJZDogIjE6MzU2Nzc5NDM2MDgwOndlYjo0YjI4ZGEzODBlNTQ3NDIwZDBlNWY1Igp9OwoKY29uc3QgY2FBcHAgPSBnZXRBcHBzKCkuZmluZChhID0+IGEubmFtZSA9PT0gImNhbXB1c0FkbWluRGlyZWN0b3J5QXBwIikKICB8fCBpbml0aWFsaXplQXBwKGNhRmlyZWJhc2VDb25maWcsICJjYW1wdXNBZG1pbkRpcmVjdG9yeUFwcCIpOwpjb25zdCBjYURiID0gZ2V0RGF0YWJhc2UoY2FBcHApOwoKY29uc3QgRkFMTEJBQ0tfQ0FfUEhPVE8gPSAiaHR0cHM6Ly9hbnViaGF2ZmluYW5jZS53b3JkcHJlc3MuY29tL3dwLWNvbnRlbnQvdXBsb2Fkcy8yMDI1LzExL3doYXRzYXBwLWltYWdlLTIwMjUtMTEtMjYtYXQtMDEuMDkuNDNfNjI5ZjBjZGIuanBnIjsKbGV0IGNhUHJvZmlsZXMgPSB7fTsKbGV0IGNhSW5kZXggPSAwOwpsZXQgY2FUaW1lciA9IG51bGw7CmxldCBjYVZpc2libGVDb3VudCA9IDM7CgpmdW5jdGlvbiBjYVZhbChkLCBrZXlzLCBmYWxsYmFjaz0i4oCUIil7CiAgZm9yKGNvbnN0IGsgb2Yga2V5cyl7CiAgICBpZihkICYmIGRba10gIT0gbnVsbCAmJiBTdHJpbmcoZFtrXSkudHJpbSgpICE9PSAiIikgcmV0dXJuIFN0cmluZyhkW2tdKS50cmltKCk7CiAgfQogIHJldHVybiBmYWxsYmFjazsKfQpmdW5jdGlvbiBjYUVzYyh2KXsKICByZXR1cm4gU3RyaW5nKHYgPz8gIiIpLnJlcGxhY2UoL1smPD4iJ10vZywgYyA9PiAoewogICAgIiYiOiImYW1wOyIsIjwiOiImbHQ7IiwiPiI6IiZndDsiLCciJzoiJnF1b3Q7IiwiJyI6IiYjMDM5OyIKICB9W2NdKSk7Cn0KZnVuY3Rpb24gY2FQaG90byhkKXsKICByZXR1cm4gY2FWYWwoZCxbInBob3RvIiwiaW1nIiwiaW1hZ2UiLCJwcm9maWxlUGhvdG8iXSxGQUxMQkFDS19DQV9QSE9UTyk7Cn0KZnVuY3Rpb24gY2FMaW5rKHYpewogIGNvbnN0IHU9U3RyaW5nKHZ8fCIiKS50cmltKCk7CiAgcmV0dXJuIC9eKGh0dHBzPzp8bWFpbHRvOnx0ZWw6fHdoYXRzYXBwOikvaS50ZXN0KHUpID8gdSA6ICIiOwp9CmZ1bmN0aW9uIGNhR2V0RW50cmllcygpewogIHJldHVybiBPYmplY3QuZW50cmllcyhjYVByb2ZpbGVzKQogICAgLmZpbHRlcigoW3VpZCxkXSkgPT4gZCAmJiB0eXBlb2YgZCA9PT0gIm9iamVjdCIgJiYgIUNBX0hJRERFTl9VSURTLmhhcyh1aWQpKQogICAgLnNvcnQoKGEsYik9PnsKICAgICAgY29uc3QgdGE9TnVtYmVyKGFbMV0uY3JlYXRlZEF0fHxhWzFdLnByb2ZpbGVDcmVhdGVkQXR8fGFbMV0uam9pbmVkQXR8fGFbMV0udXBkYXRlZEF0KXx8MDsKICAgICAgY29uc3QgdGI9TnVtYmVyKGJbMV0uY3JlYXRlZEF0fHxiWzFdLnByb2ZpbGVDcmVhdGVkQXR8fGJbMV0uam9pbmVkQXR8fGJbMV0udXBkYXRlZEF0KXx8MDsKICAgICAgcmV0dXJuIHRhLXRiOwogICAgfSk7Cn0KZnVuY3Rpb24gY2FVcGRhdGVWaXNpYmxlQ291bnQoKXsKICBjYVZpc2libGVDb3VudCA9IHdpbmRvdy5pbm5lcldpZHRoIDw9IDkwMCA/IDIgOiAzOwp9CmZ1bmN0aW9uIGNhUmVuZGVyKCl7CiAgY29uc3QgdHJhY2s9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhbXB1c0FkbWluVHJhY2siKTsKICBjb25zdCBkb3RzPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYURvdHMiKTsKICBpZighdHJhY2spIHJldHVybjsKICBjYVVwZGF0ZVZpc2libGVDb3VudCgpOwogIGNvbnN0IGVudHJpZXM9Y2FHZXRFbnRyaWVzKCk7CiAgaWYoIWVudHJpZXMubGVuZ3RoKXsKICAgIHRyYWNrLmlubmVySFRNTD0nPGRpdiBzdHlsZT0id2lkdGg6MTAwJTtwYWRkaW5nOjQ1cHggMTBweDt0ZXh0LWFsaWduOmNlbnRlcjtjb2xvcjojNjQ3NDhiOyI+PGkgY2xhc3M9ImZhcyBmYS11c2Vycy1zbGFzaCI+PC9pPjxicj48Yj5ObyBDYW1wdXMgQWRtaW4gcHJvZmlsZXMgZm91bmQgeWV0LjwvYj48YnI+PHNtYWxsPkFwcHJvdmVkIHByb2ZpbGVzIHdpbGwgYXBwZWFyIGF1dG9tYXRpY2FsbHkgaGVyZS48L3NtYWxsPjwvZGl2Pic7CiAgICBpZihkb3RzKSBkb3RzLmlubmVySFRNTD0iIjsKICAgIHJldHVybjsKICB9CgogIGNvbnN0IGNhcmRDb3VudD1NYXRoLm1heCgxLCBlbnRyaWVzLmxlbmd0aCAtIGNhVmlzaWJsZUNvdW50ICsgMSk7CiAgaWYoY2FJbmRleCA+PSBjYXJkQ291bnQpIGNhSW5kZXg9MDsKCiAgdHJhY2suaW5uZXJIVE1MPWVudHJpZXMubWFwKChbdWlkLGRdKT0+ewogICAgY29uc3QgbmFtZT1jYVZhbChkLFsibmFtZSIsImZ1bGxOYW1lIl0sIkNhbXB1cyBBZG1pbiIpOwogICAgY29uc3Qgcm9sZT1jYVZhbChkLFsiZGVzaWduYXRpb24iLCJyb2xlIl0sIkNhbXB1cyBBZG1pbiIpOwogICAgY29uc3QgYnJhbmNoPWNhVmFsKGQsWyJicmFuY2giXSwi4oCUIik7CiAgICBjb25zdCBjb2xsZWdlPWNhVmFsKGQsWyJjb2xsZWdlTmFtZSIsImNvbGxlZ2UiLCJjb2xsZWdlX25hbWUiLCJkaXBsb21hQ29sbGVnZSIsImRpcGxvbWFDb2xsZWdlTmFtZSJdLCLigJQiKTsKICAgIGNvbnN0IGV4cFJhdz1jYVZhbChkLFsiZXhwZXJpZW5jZSIsImV4cCJdLCLigJQiKTsKICAgIGNvbnN0IGV4cD1leHBSYXcgPT09ICLigJQiID8gIuKAlCIgOiAoLyh5ZWFyfHllYXJzfHlyfHlycykvaS50ZXN0KGV4cFJhdykgPyBleHBSYXcgOiBleHBSYXcgKyAiIFllYXJzIik7CiAgICByZXR1cm4gYAogICAgICA8YXJ0aWNsZSBjbGFzcz0iY2EtYWRtaW4tY2FyZCIgZGF0YS11aWQ9IiR7Y2FFc2ModWlkKX0iIHRhYmluZGV4PSIwIiByb2xlPSJidXR0b24iIGFyaWEtbGFiZWw9Ik9wZW4gJHtjYUVzYyhuYW1lKX0gcHJvZmlsZSI+CiAgICAgICAgPGRpdiBjbGFzcz0iY2EtYWRtaW4tcGhvdG8td3JhcCI+CiAgICAgICAgICA8aW1nIGNsYXNzPSJjYS1hZG1pbi1waG90byIgc3JjPSIke2NhRXNjKGNhUGhvdG8oZCkpfSIgYWx0PSIke2NhRXNjKG5hbWUpfSIgbG9hZGluZz0ibGF6eSIKICAgICAgICAgICAgICAgb25lcnJvcj0idGhpcy5zcmM9JyR7RkFMTEJBQ0tfQ0FfUEhPVE99JyI+CiAgICAgICAgICA8aW1nIGNsYXNzPSJjYS1hZG1pbi1sb2dvLXN0aWNrZXIiIHNyYz0iJHtGQUxMQkFDS19DQV9QSE9UT30iIGFsdD0iRGlwbG9tYSBFbmdpbmVlcnMiPgogICAgICAgICAgPHNwYW4gY2xhc3M9ImNhLWFkbWluLXZlcmlmaWVkIj48aSBjbGFzcz0iZmFzIGZhLWNpcmNsZS1jaGVjayI+PC9pPiBDYW1wdXMgQWRtaW48L3NwYW4+CiAgICAgICAgPC9kaXY+CiAgICAgICAgPGRpdiBjbGFzcz0iY2EtYWRtaW4tYm9keSI+CiAgICAgICAgICA8aDMgY2xhc3M9ImNhLWFkbWluLW5hbWUiPiR7Y2FFc2MobmFtZSl9PC9oMz4KICAgICAgICAgIDxkaXYgY2xhc3M9ImNhLWFkbWluLXJvbGUiPiR7Y2FFc2Mocm9sZSl9PC9kaXY+CiAgICAgICAgICA8ZGl2IGNsYXNzPSJjYS1hZG1pbi1tZXRhIj4KICAgICAgICAgICAgPGRpdj48Yj5CcmFuY2g8L2I+PHNwYW4+JHtjYUVzYyhicmFuY2gpfTwvc3Bhbj48L2Rpdj4KICAgICAgICAgICAgPGRpdj48Yj5ZZWFyPC9iPjxzcGFuPiR7Y2FFc2MoZXhwKX08L3NwYW4+PC9kaXY+CiAgICAgICAgICAgIDxkaXY+PGI+Q29sbGVnZTwvYj48c3Bhbj4ke2NhRXNjKGNvbGxlZ2UpfTwvc3Bhbj48L2Rpdj4KICAgICAgICAgICAgPGRpdj48Yj5TdGF0dXM8L2I+PHNwYW4+QWN0aXZlIFRlYW08L3NwYW4+PC9kaXY+CiAgICAgICAgICA8L2Rpdj4KICAgICAgICAgIDxidXR0b24gY2xhc3M9ImNhLW9wZW4tcHJvZmlsZSIgdHlwZT0iYnV0dG9uIj48aSBjbGFzcz0iZmFzIGZhLXVzZXIiPjwvaT4gVmlldyBQcm9maWxlPC9idXR0b24+CiAgICAgICAgPC9kaXY+CiAgICAgIDwvYXJ0aWNsZT5gOwogIH0pLmpvaW4oIiIpOwoKICB0cmFjay5xdWVyeVNlbGVjdG9yQWxsKCIuY2EtYWRtaW4tY2FyZCIpLmZvckVhY2goY2FyZD0+ewogICAgY29uc3Qgb3Blbj0oKT0+Y2FPcGVuUHJvZmlsZShjYXJkLmRhdGFzZXQudWlkKTsKCiAgICAvKiBXaG9sZSBjYXJkIG9wZW5zIHRoZSBUZWFtLXN0eWxlIHF1aWNrIHByb2ZpbGUgbW9kYWwuICovCiAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoImNsaWNrIixlPT57CiAgICAgIGlmKCFlLnRhcmdldC5jbG9zZXN0KCJidXR0b24iKSkgb3BlbigpOwogICAgfSk7CgogICAgLyogVmlldyBQcm9maWxlIGluc2lkZSB0aGUgY2FyZCBhbHNvIG9wZW5zIHRoZSBzYW1lIG1vZGFsIGZpcnN0LiAqLwogICAgY2FyZC5xdWVyeVNlbGVjdG9yKCJidXR0b24iKT8uYWRkRXZlbnRMaXN0ZW5lcigiY2xpY2siLGU9PnsKICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTsKICAgICAgb3BlbigpOwogICAgfSk7CgogICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCJrZXlkb3duIixlPT57CiAgICAgIGlmKGUua2V5PT09IkVudGVyInx8ZS5rZXk9PT0iICIpewogICAgICAgIGUucHJldmVudERlZmF1bHQoKTsKICAgICAgICBvcGVuKCk7CiAgICAgIH0KICAgIH0pOwogIH0pOwoKICBpZihkb3RzKXsKICAgIGRvdHMuaW5uZXJIVE1MPSIiOwogICAgZm9yKGxldCBpPTA7aTxjYXJkQ291bnQ7aSsrKXsKICAgICAgY29uc3QgZG90PWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoInNwYW4iKTsKICAgICAgZG90LmNsYXNzTmFtZT0iY2EtZG90IisoaT09PWNhSW5kZXg/IiBhY3RpdmUiOiIiKTsKICAgICAgZG90LmFkZEV2ZW50TGlzdGVuZXIoImNsaWNrIiwoKT0+e2NhSW5kZXg9aTtjYU1vdmUoKTtjYVJlc3RhcnQoKTt9KTsKICAgICAgZG90cy5hcHBlbmRDaGlsZChkb3QpOwogICAgfQogIH0KICBjYU1vdmUoKTsKfQpmdW5jdGlvbiBjYU1vdmUoKXsKICBjb25zdCB0cmFjaz1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiY2FtcHVzQWRtaW5UcmFjayIpOwogIGlmKCF0cmFjayB8fCAhdHJhY2suY2hpbGRyZW4ubGVuZ3RoKSByZXR1cm47CiAgY2FVcGRhdGVWaXNpYmxlQ291bnQoKTsKICBjb25zdCBmaXJzdD10cmFjay5jaGlsZHJlblswXTsKICBjb25zdCBnYXA9cGFyc2VGbG9hdChnZXRDb21wdXRlZFN0eWxlKHRyYWNrKS5nYXApfHwwOwogIGNvbnN0IGNhcmRXaWR0aD1maXJzdC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS53aWR0aCArIGdhcDsKICB0cmFjay5zdHlsZS50cmFuc2Zvcm09YHRyYW5zbGF0ZVgoLSR7Y2FJbmRleCpjYXJkV2lkdGh9cHgpYDsKICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCIuY2EtZG90IikuZm9yRWFjaCgoZCxpKT0+ZC5jbGFzc0xpc3QudG9nZ2xlKCJhY3RpdmUiLGk9PT1jYUluZGV4KSk7Cn0KZnVuY3Rpb24gY2FTdGVwKGRpcil7CiAgY29uc3QgZW50cmllcz1jYUdldEVudHJpZXMoKTsKICBjb25zdCBtYXg9TWF0aC5tYXgoMCxlbnRyaWVzLmxlbmd0aC1jYVZpc2libGVDb3VudCk7CiAgaWYoIWVudHJpZXMubGVuZ3RoKSByZXR1cm47CgogIGNhSW5kZXggKz0gZGlyOwoKICAvKiBJbmZpbml0ZS1zdHlsZSB3cmFwOiBhZnRlciB0aGUgbGFzdCBzbGlkZSwgc3RhcnQgYWdhaW4gYXQgY2FyZCAxLiAqLwogIGlmKGNhSW5kZXggPiBtYXgpIGNhSW5kZXggPSAwOwogIGlmKGNhSW5kZXggPCAwKSBjYUluZGV4ID0gbWF4OwoKICBjYU1vdmUoKTsKICBjYVJlc3RhcnQoKTsKfQpmdW5jdGlvbiBjYVJlc3RhcnQoKXsKICBjbGVhckludGVydmFsKGNhVGltZXIpOwogIGNvbnN0IGVudHJpZXM9Y2FHZXRFbnRyaWVzKCk7CiAgaWYoZW50cmllcy5sZW5ndGggPiBjYVZpc2libGVDb3VudCl7CiAgICBjYVRpbWVyPXNldEludGVydmFsKCgpPT5jYVN0ZXAoMSksMzUwMCk7CiAgfQp9CgovKiBUb3VjaCBzd2lwZSBmb3IgbW9iaWxlL3RhYmxldC4gKi8KKGZ1bmN0aW9uIHNldHVwQ2FtcHVzU2xpZGVyVG91Y2goKXsKICBsZXQgc3RhcnRYPTA7CiAgbGV0IHN0YXJ0WT0wOwogIGNvbnN0IHNoZWxsPWRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIi5jYS1zbGlkZXItc2hlbGwiKTsKICBpZighc2hlbGwpIHJldHVybjsKCiAgc2hlbGwuYWRkRXZlbnRMaXN0ZW5lcigidG91Y2hzdGFydCIsZT0+ewogICAgY29uc3QgdD1lLmNoYW5nZWRUb3VjaGVzWzBdOwogICAgc3RhcnRYPXQuY2xpZW50WDsKICAgIHN0YXJ0WT10LmNsaWVudFk7CiAgfSx7cGFzc2l2ZTp0cnVlfSk7CgogIHNoZWxsLmFkZEV2ZW50TGlzdGVuZXIoInRvdWNoZW5kIixlPT57CiAgICBjb25zdCB0PWUuY2hhbmdlZFRvdWNoZXNbMF07CiAgICBjb25zdCBkeD10LmNsaWVudFgtc3RhcnRYOwogICAgY29uc3QgZHk9dC5jbGllbnRZLXN0YXJ0WTsKICAgIGlmKE1hdGguYWJzKGR4KT40NSAmJiBNYXRoLmFicyhkeCk+TWF0aC5hYnMoZHkpKXsKICAgICAgY2FTdGVwKGR4PDAgPyAxIDogLTEpOwogICAgfQogIH0se3Bhc3NpdmU6dHJ1ZX0pOwp9KSgpOwpmdW5jdGlvbiBjYU9wZW5Qcm9maWxlKHVpZCl7CiAgY29uc3QgZD1jYVByb2ZpbGVzW3VpZF07IGlmKCFkKXJldHVybjsKICBjb25zdCBtb2RhbD1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiY2FQcm9maWxlTW9kYWwiKTsKICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiY2FNb2RhbFBob3RvIikuc3JjPWNhUGhvdG8oZCk7CiAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhTW9kYWxOYW1lIikudGV4dENvbnRlbnQ9Y2FWYWwoZCxbIm5hbWUiLCJmdWxsTmFtZSJdLCJDYW1wdXMgQWRtaW4iKTsKICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiY2FNb2RhbFJvbGUiKS50ZXh0Q29udGVudD1jYVZhbChkLFsiZGVzaWduYXRpb24iLCJyb2xlIl0sIkNhbXB1cyBBZG1pbiIpOwogIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYU1vZGFsQmlvIikudGV4dENvbnRlbnQ9Y2FWYWwoZCxbImFib3V0IiwiYmlvIl0sIkNhbXB1cyBBZG1pbiBwcm9maWxlIGluZm9ybWF0aW9uLiIpOwogIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYU1vZGFsQnJhbmNoIikudGV4dENvbnRlbnQ9Y2FWYWwoZCxbImJyYW5jaCJdLCLigJQiKTsKICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiY2FNb2RhbENvbGxlZ2UiKS50ZXh0Q29udGVudD1jYVZhbChkLFsiY29sbGVnZU5hbWUiLCJjb2xsZWdlIiwiY29sbGVnZV9uYW1lIiwiZGlwbG9tYUNvbGxlZ2UiLCJkaXBsb21hQ29sbGVnZU5hbWUiXSwi4oCUIik7CiAgY29uc3QgbW9kYWxFeHBSYXc9Y2FWYWwoZCxbImV4cGVyaWVuY2UiLCJleHAiXSwi4oCUIik7CiAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhTW9kYWxFeHAiKS50ZXh0Q29udGVudCA9IG1vZGFsRXhwUmF3ID09PSAi4oCUIiA/ICLigJQiIDogKC8oeWVhcnx5ZWFyc3x5cnx5cnMpL2kudGVzdChtb2RhbEV4cFJhdykgPyBtb2RhbEV4cFJhdyA6IG1vZGFsRXhwUmF3ICsgIiBZZWFycyIpOwogIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYU1vZGFsQ2l0eSIpLnRleHRDb250ZW50PWNhVmFsKGQsWyJjaXR5IiwiZGlzdHJpY3QiLCJsb2NhdGlvbiJdLCLigJQiKTsKICBjb25zdCBzb2NpYWw9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhTW9kYWxTb2NpYWwiKTsKICBpZihzb2NpYWwpIHNvY2lhbC5pbm5lckhUTUw9IiI7CiAgY29uc3QgbGlua3M9WwogICAgWyJ3aGF0c2FwcCIsIldoYXRzQXBwIiwiZmFiIGZhLXdoYXRzYXBwIl0sCiAgICBbInRlbGVncmFtIiwiVGVsZWdyYW0iLCJmYWIgZmEtdGVsZWdyYW0tcGxhbmUiXSwKICAgIFsieW91dHViZSIsIllvdVR1YmUiLCJmYWIgZmEteW91dHViZSJdLAogICAgWyJpbnN0YWdyYW0iLCJJbnN0YWdyYW0iLCJmYWIgZmEtaW5zdGFncmFtIl0sCiAgICBbImxpbmtlZGluIiwiTGlua2VkSW4iLCJmYWIgZmEtbGlua2VkaW4taW4iXQogIF07CiAgbGlua3MuZm9yRWFjaCgoW2tleSxsYWJlbCxpY29uXSk9PnsKICAgIGNvbnN0IHU9Y2FMaW5rKGRba2V5XSk7IGlmKCF1IHx8ICFzb2NpYWwpcmV0dXJuOwogICAgY29uc3QgYT1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCJhIik7IGEuaHJlZj11O2EudGFyZ2V0PSJfYmxhbmsiO2EucmVsPSJub29wZW5lciBub3JlZmVycmVyIjthLnNldEF0dHJpYnV0ZSgiYXJpYS1sYWJlbCIsbGFiZWwpOwogICAgYS5pbm5lckhUTUw9YDxpIGNsYXNzPSIke2ljb259Ij48L2k+YDtzb2NpYWwuYXBwZW5kQ2hpbGQoYSk7CiAgfSk7CiAgY29uc3Qgc2hhcmVCdG49ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhTW9kYWxTaGFyZSIpOwogIGlmKHNoYXJlQnRuKXsKICAgIHNoYXJlQnRuLm9uY2xpY2s9YXN5bmMoKT0+ewogICAgICBjb25zdCBzaGFyZURhdGE9e3RpdGxlOmNhVmFsKGQsWyJuYW1lIiwiZnVsbE5hbWUiXSwiQ2FtcHVzIEFkbWluIikrIiB8IERpcGxvbWEgRW5naW5lZXJzIix0ZXh0OiJDaGVjayB0aGlzIENhbXB1cyBBZG1pbiBwcm9maWxlIG9uIERpcGxvbWEgRW5naW5lZXJzLiIsdXJsOmxvY2F0aW9uLmhyZWZ9OwogICAgICB0cnl7CiAgICAgICAgaWYobmF2aWdhdG9yLnNoYXJlKSBhd2FpdCBuYXZpZ2F0b3Iuc2hhcmUoc2hhcmVEYXRhKTsKICAgICAgICBlbHNlIGlmKG5hdmlnYXRvci5jbGlwYm9hcmQpe2F3YWl0IG5hdmlnYXRvci5jbGlwYm9hcmQud3JpdGVUZXh0KGxvY2F0aW9uLmhyZWYpO3NoYXJlQnRuLmlubmVySFRNTD0nPGkgY2xhc3M9ImZhcyBmYS1jaGVjayI+PC9pPiBDb3BpZWQnO3NldFRpbWVvdXQoKCk9PnNoYXJlQnRuLmlubmVySFRNTD0nPGkgY2xhc3M9ImZhcyBmYS1zaGFyZS1ub2RlcyI+PC9pPiBTaGFyZScsMTgwMCk7fQogICAgICB9Y2F0Y2goZSl7fQogICAgfTsKICB9CiAgY29uc3QgcHJvZmlsZUJ0bj1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgiY2FNb2RhbFByb2ZpbGVCdG4iKTsKICBpZihwcm9maWxlQnRuKXsKICAgIC8qCiAgICAgKiBPcGVuIHRoZSBzYW1lIGZ1bGwgcHJvZmlsZSBleHBlcmllbmNlIHVzZWQgYnkgdGVhbS5odG1sLgogICAgICogVGVhbSBwYWdlIHJlYWRzIHRoZSBGaXJlYmFzZSBVSUQgZnJvbSAjcHJvZmlsZS08dWlkPi4KICAgICAqLwogICAgY29uc3QgdGVhbVByb2ZpbGVVcmwgPSBuZXcgVVJMKCJ0ZWFtLmh0bWwiLCB3aW5kb3cubG9jYXRpb24uaHJlZik7CiAgICB0ZWFtUHJvZmlsZVVybC5oYXNoID0gInByb2ZpbGUtIiArIHVpZDsKICAgIHByb2ZpbGVCdG4ub25jbGljaz0oKT0+eyB3aW5kb3cubG9jYXRpb24uaHJlZiA9IHRlYW1Qcm9maWxlVXJsLmhyZWY7IH07CiAgfQogIG1vZGFsLmNsYXNzTGlzdC5hZGQoInNob3ciKTttb2RhbC5zZXRBdHRyaWJ1dGUoImFyaWEtaGlkZGVuIiwiZmFsc2UiKTtkb2N1bWVudC5ib2R5LnN0eWxlLm92ZXJmbG93PSJoaWRkZW4iOwp9CmZ1bmN0aW9uIGNhQ2xvc2VQcm9maWxlKCl7CiAgY29uc3QgbW9kYWw9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhUHJvZmlsZU1vZGFsIik7CiAgaWYobW9kYWwpe21vZGFsLmNsYXNzTGlzdC5yZW1vdmUoInNob3ciKTttb2RhbC5zZXRBdHRyaWJ1dGUoImFyaWEtaGlkZGVuIiwidHJ1ZSIpO2RvY3VtZW50LmJvZHkuc3R5bGUub3ZlcmZsb3c9IiI7fQp9CmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYVByZXYiKT8uYWRkRXZlbnRMaXN0ZW5lcigiY2xpY2siLCgpPT5jYVN0ZXAoLTEpKTsKZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhTmV4dCIpPy5hZGRFdmVudExpc3RlbmVyKCJjbGljayIsKCk9PmNhU3RlcCgxKSk7CmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCJjYU1vZGFsQ2xvc2UiKT8uYWRkRXZlbnRMaXN0ZW5lcigiY2xpY2siLGNhQ2xvc2VQcm9maWxlKTsKZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoImNhUHJvZmlsZU1vZGFsIik/LmFkZEV2ZW50TGlzdGVuZXIoImNsaWNrIixlPT57aWYoZS50YXJnZXQuaWQ9PT0iY2FQcm9maWxlTW9kYWwiKWNhQ2xvc2VQcm9maWxlKCk7fSk7CmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoImtleWRvd24iLGU9PntpZihlLmtleT09PSJFc2NhcGUiKWNhQ2xvc2VQcm9maWxlKCk7fSk7CndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCJyZXNpemUiLCgpPT57Y2FSZW5kZXIoKTtjYVJlc3RhcnQoKTt9KTsKCi8qIFNjcm9sbCByZXZlYWw6IHNlY3Rpb25zL2NhcmRzIGFuaW1hdGUgYXMgdGhleSBlbnRlciB0aGUgdmlld3BvcnQuICovCmZ1bmN0aW9uIGluaXRDYW1wdXNTY3JvbGxFZmZlY3RzKCl7CiAgY29uc3QgaXRlbXM9ZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgiLnJldmVhbC1vbi1zY3JvbGwsLnJldmVhbC1sZWZ0LC5yZXZlYWwtcmlnaHQiKTsKICBpZighKCJJbnRlcnNlY3Rpb25PYnNlcnZlciIgaW4gd2luZG93KSl7CiAgICBpdGVtcy5mb3JFYWNoKGVsPT5lbC5jbGFzc0xpc3QuYWRkKCJpcy12aXNpYmxlIikpOwogICAgcmV0dXJuOwogIH0KICBjb25zdCBvYnNlcnZlcj1uZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoKGVudHJpZXMsb2JzKT0+ewogICAgZW50cmllcy5mb3JFYWNoKGVudHJ5PT57CiAgICAgIGlmKGVudHJ5LmlzSW50ZXJzZWN0aW5nKXsKICAgICAgICBlbnRyeS50YXJnZXQuY2xhc3NMaXN0LmFkZCgiaXMtdmlzaWJsZSIpOwogICAgICAgIG9icy51bm9ic2VydmUoZW50cnkudGFyZ2V0KTsKICAgICAgfQogICAgfSk7CiAgfSx7dGhyZXNob2xkOi4xMixyb290TWFyZ2luOiIwcHggMHB4IC0zNXB4IDBweCJ9KTsKICBpdGVtcy5mb3JFYWNoKGVsPT5vYnNlcnZlci5vYnNlcnZlKGVsKSk7Cn0KCi8qIEtlZXAgYXV0b21hdGljIHNsaWRlciBydW5uaW5nIG9ubHkgd2hpbGUgdGhlIHBhZ2UvdGFiIGlzIGFjdGl2ZS4gKi8KZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigidmlzaWJpbGl0eWNoYW5nZSIsKCk9PnsKICBpZihkb2N1bWVudC5oaWRkZW4pIGNsZWFySW50ZXJ2YWwoY2FUaW1lcik7CiAgZWxzZSBjYVJlc3RhcnQoKTsKfSk7Cgpjb25zdCBjYVNsaWRlclNoZWxsPWRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIi5jYS1zbGlkZXItc2hlbGwiKTsKaWYoY2FTbGlkZXJTaGVsbCl7CiAgY2FTbGlkZXJTaGVsbC5hZGRFdmVudExpc3RlbmVyKCJtb3VzZWVudGVyIiwoKT0+Y2xlYXJJbnRlcnZhbChjYVRpbWVyKSk7CiAgY2FTbGlkZXJTaGVsbC5hZGRFdmVudExpc3RlbmVyKCJtb3VzZWxlYXZlIiwoKT0+Y2FSZXN0YXJ0KCkpOwp9CgppZihkb2N1bWVudC5yZWFkeVN0YXRlPT09ImxvYWRpbmciKXsKICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCJET01Db250ZW50TG9hZGVkIixpbml0Q2FtcHVzU2Nyb2xsRWZmZWN0cyx7b25jZTp0cnVlfSk7Cn1lbHNlewogIGluaXRDYW1wdXNTY3JvbGxFZmZlY3RzKCk7Cn0KCm9uVmFsdWUocmVmKGNhRGIsInRlYW1Qcm9maWxlcyIpLHNuYXBzaG90PT57CiAgY2FQcm9maWxlcz1zbmFwc2hvdC52YWwoKXx8e307CiAgY2FJbmRleD0wOwogIGNhUmVuZGVyKCk7CiAgY2FSZXN0YXJ0KCk7Cn0pOwo8L3NjcmlwdD4KCgo8c2NyaXB0PgooZnVuY3Rpb24gKCkgewogIGZ1bmN0aW9uIGluaXRQYXltZW50UVIoKSB7CiAgICBjb25zdCBtb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXltZW50TW9kYWwnKTsKICAgIGNvbnN0IG9wZW5CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3BlblBheW1lbnRCdG4nKTsKICAgIGNvbnN0IGNsb3NlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BheW1lbnRNb2RhbENsb3NlJyk7CiAgICBjb25zdCBkb25lQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BheW1lbnREb25lQnRuJyk7CiAgICBjb25zdCB1dHIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXRyTnVtYmVyJyk7CgogICAgaWYgKCFtb2RhbCB8fCAhb3BlbkJ0bikgcmV0dXJuOwoKICAgIGZ1bmN0aW9uIG9wZW5RUihlKSB7CiAgICAgIGlmIChlKSBlLnByZXZlbnREZWZhdWx0KCk7CiAgICAgIG1vZGFsLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7CiAgICAgIG1vZGFsLmNsYXNzTGlzdC5hZGQoJ3Nob3cnKTsKICAgICAgZG9jdW1lbnQuYm9keS5jbGFzc0xpc3QuYWRkKCdwYXltZW50LW1vZGFsLW9wZW4nKTsKICAgICAgZG9jdW1lbnQuYm9keS5zdHlsZS5vdmVyZmxvdyA9ICdoaWRkZW4nOwogICAgfQoKICAgIGZ1bmN0aW9uIGNsb3NlUVIoZSkgewogICAgICBpZiAoZSkgZS5wcmV2ZW50RGVmYXVsdCgpOwogICAgICBtb2RhbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnOwogICAgICBtb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7CiAgICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgncGF5bWVudC1tb2RhbC1vcGVuJyk7CiAgICAgIGRvY3VtZW50LmJvZHkuc3R5bGUub3ZlcmZsb3cgPSAnJzsKICAgIH0KCiAgICAvLyBSZW1vdmUgYW55IGR1cGxpY2F0ZSBsaXN0ZW5lcnMgYnkgY2xvbmluZyB0aGUgYnV0dG9ucy4KICAgIGNvbnN0IGZyZXNoT3BlbiA9IG9wZW5CdG4uY2xvbmVOb2RlKHRydWUpOwogICAgb3BlbkJ0bi5yZXBsYWNlV2l0aChmcmVzaE9wZW4pOwogICAgZnJlc2hPcGVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgb3BlblFSKTsKCiAgICBpZiAoY2xvc2VCdG4pIHsKICAgICAgY29uc3QgZnJlc2hDbG9zZSA9IGNsb3NlQnRuLmNsb25lTm9kZSh0cnVlKTsKICAgICAgY2xvc2VCdG4ucmVwbGFjZVdpdGgoZnJlc2hDbG9zZSk7CiAgICAgIGZyZXNoQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBjbG9zZVFSKTsKICAgIH0KCiAgICBpZiAoZG9uZUJ0bikgewogICAgICBjb25zdCBmcmVzaERvbmUgPSBkb25lQnRuLmNsb25lTm9kZSh0cnVlKTsKICAgICAgZG9uZUJ0bi5yZXBsYWNlV2l0aChmcmVzaERvbmUpOwogICAgICBmcmVzaERvbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBmdW5jdGlvbihlKSB7CiAgICAgICAgY2xvc2VRUihlKTsKICAgICAgICBpZiAodXRyKSB7CiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkgewogICAgICAgICAgICB1dHIuc2Nyb2xsSW50b1ZpZXcoe2JlaGF2aW9yOidzbW9vdGgnLCBibG9jazonY2VudGVyJ30pOwogICAgICAgICAgICB1dHIuZm9jdXMoKTsKICAgICAgICAgIH0sIDEyMCk7CiAgICAgICAgfQogICAgICB9KTsKICAgIH0KCiAgICBtb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGZ1bmN0aW9uKGUpIHsKICAgICAgaWYgKGUudGFyZ2V0ID09PSBtb2RhbCkgY2xvc2VRUihlKTsKICAgIH0pOwoKICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBmdW5jdGlvbihlKSB7CiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgbW9kYWwuc3R5bGUuZGlzcGxheSA9PT0gJ2ZsZXgnKSBjbG9zZVFSKGUpOwogICAgfSk7CiAgfQoKICBpZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7CiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgaW5pdFBheW1lbnRRUik7CiAgfSBlbHNlIHsKICAgIGluaXRQYXltZW50UVIoKTsKICB9Cn0pKCk7Cjwvc2NyaXB0PgoKPC9ib2R5Pgo8L2h0bWw+Cg==";
  const overlay = document.getElementById("campusHiringOverlay");
  const frame = document.getElementById("campusHiringFrame");
  const closeBtn = document.getElementById("campusHiringClose");
  const requestBtn = document.getElementById("requestAdminBtn");
  let loaded = false;

  function decodeBase64Utf8(b64){
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
  }

  function openCampusHiring(e){
    if(e) e.preventDefault();
    if(!overlay || !frame) return;
    try{
      if(!loaded){
        const html = decodeBase64Utf8(CAMPUS_ADMIN_HIRING_B64);
        frame.srcdoc = html;
        loaded = true;
      }
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden","false");
      document.body.classList.add("campus-hiring-open");
      document.body.style.overflow = "hidden";
      window.scrollTo(0,0);
    }catch(err){
      console.error("Campus Admin Hiring open error:", err);
      alert("Campus Admin Hiring page could not be opened. Please refresh and try again.");
    }
  }
  window.openCampusHiring = openCampusHiring;

  function closeCampusHiring(){
    if(!overlay) return;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden","true");
    document.body.classList.remove("campus-hiring-open");
    document.body.style.overflow = "";
  }

  requestBtn?.addEventListener("click", openCampusHiring);
  closeBtn?.addEventListener("click", closeCampusHiring);
  window.addEventListener("message", function(event){
    if(event.data && event.data.type === "campus-admin-submit-success"){
      closeCampusHiring();
      const loginPage = document.getElementById("loginPage");
      const adminPanel = document.getElementById("adminPanel");
      if(loginPage) loginPage.style.display = "flex";
      if(adminPanel) adminPanel.style.display = "none";
      document.body.classList.remove("admin-logged-in");
      if(typeof errorBox !== "undefined" && errorBox){
        errorBox.textContent = "Campus Admin application submitted successfully.";
      }
    }
  });
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-012.js */

(function(){const loginTab=document.getElementById('loginTabBtn');const requestTab=document.getElementById('requestAdminBtn');const switcher=document.querySelector('.login-mode-switch');function setLoginMode(){switcher?.classList.remove('request-active');loginTab?.classList.add('active');requestTab?.classList.remove('active');loginTab?.setAttribute('aria-pressed','true');requestTab?.setAttribute('aria-pressed','false');}loginTab?.addEventListener('click',setLoginMode);requestTab?.addEventListener('click',()=>{switcher?.classList.add('request-active');requestTab.classList.add('active');loginTab?.classList.remove('active');requestTab.setAttribute('aria-pressed','true');loginTab?.setAttribute('aria-pressed','false');});})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-013.js */

(function(){
 const el=id=>document.getElementById(id); const get=window.__couponFirebase?.get; const ref=window.__couponFirebase?.ref; const db=window.db; const courseDb=window.courseDb; const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function show(){if(!window.auth?.currentUser){alert('Please login first.');return;}el('allCouponCodesPage').style.display='block';load();}
 window.openAllCouponCodesPage=show;
 el('allCouponClose')?.addEventListener('click',()=>el('allCouponCodesPage').style.display='none');el('allCouponRefresh')?.addEventListener('click',load);
 async function load(){const codes=el('allCouponCodesList'),students=el('allCouponStudentsList'),count=el('allCouponStudentCount'),status=el('allCouponPageStatus');codes.innerHTML='<p>Loading…</p>';students.innerHTML='<p>Loading…</p>';status.textContent='';
 try{const [profilesSnap,catalogSnap]=await Promise.all([get(ref(window.db,'adminProfiles')),get(ref(window.courseDb,'courseCatalog'))]);const found=new Map();if(profilesSnap.exists())Object.entries(profilesSnap.val()||{}).forEach(([uid,p])=>{if(p&&p.couponCode){const code=String(p.couponCode).trim().toUpperCase();if(code)found.set(code,{code,owner:p.name||p.displayName||p.email||'Admin',source:'Admin coupon'});}});if(catalogSnap.exists()){const walk=(obj,courseName='')=>{if(!obj||typeof obj!=='object')return;if(Array.isArray(obj)){obj.forEach(x=>walk(x,courseName));return;}const code=String(obj.code||obj.couponCode||'').trim().toUpperCase();if(code)found.set(code,{code,owner:obj.ownerName||obj.adminName||courseName||'Course coupon',source:'Course coupon',price:obj.price??obj.newPrice??''});Object.entries(obj).forEach(([k,v])=>{if(v&&typeof v==='object')walk(v, obj.title||obj.courseName||courseName||k);});};walk(catalogSnap.val());}
 const arr=[...found.values()].sort((a,b)=>a.code.localeCompare(b.code));codes.innerHTML=arr.length?arr.map(c=>`<article style="border:1px solid #bfdbfe;border-radius:15px;padding:15px;background:linear-gradient(135deg,#eff6ff,#fff)"><div style="font-size:11px;font-weight:800;color:#64748b">${esc(c.source)}</div><div style="font-size:22px;font-weight:900;letter-spacing:.5px;color:#1d4ed8;margin:7px 0;overflow-wrap:anywhere">${esc(c.code)}</div><div style="font-size:12px;color:#475569">${esc(c.owner)}${c.price!==undefined&&c.price!==''?' • ₹'+esc(c.price):''}</div><button type="button" data-copy-code="${esc(c.code)}" style="margin-top:10px;border:0;border-radius:9px;padding:8px 11px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer">Copy code</button></article>`).join(''):'<p>No coupon codes found in adminProfiles or courseCatalog.</p>';codes.querySelectorAll('[data-copy-code]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copyCode);b.textContent='Copied!';}catch(_){status.textContent='Coupon code: '+b.dataset.copyCode;}}));
 }catch(e){codes.innerHTML='<p style="color:#b91c1c">Could not load coupon codes: '+esc(e.message||e)+'</p>';}
 try{if(!window.studentDb||!get||!ref){throw new Error('Firebase reader is not ready. Please refresh after login.');}const snap=await get(ref(window.studentDb,'utrPurchases'));const rows=[];if(snap.exists())Object.entries(snap.val()||{}).forEach(([key,v])=>{if(!v||typeof v!=='object')return;if(v.uid&&(v.courseId||v.purchaseId||v.utr)){rows.push({...v,purchaseKey:v.purchaseId||key});return;}Object.entries(v).forEach(([courseId,sub])=>{if(!sub||typeof sub!=='object')return;Object.entries(sub).forEach(([purchaseKey,d])=>{if(d&&typeof d==='object')rows.push({...d,courseId:d.courseId||courseId,purchaseKey});});});});const used=rows.filter(r=>String(r.couponCode||r.usedCouponCode||r.appliedCouponCode||(typeof r.coupon==='object'?r.coupon?.code:r.coupon)||'').trim()).sort((a,b)=>Number(b.createdAt||b.submittedAt||0)-Number(a.createdAt||a.submittedAt||0));count.textContent=used.length+' student purchase(s) with coupon';students.innerHTML=used.length?used.map(r=>{const name=r.name||r.fullName||r.studentName||'Student',code=r.couponCode||r.usedCouponCode||r.appliedCouponCode||(typeof r.coupon==='object'?r.coupon?.code:r.coupon)||'-';return `<article style="border:1px solid #e2e8f0;border-radius:14px;padding:14px;background:#fff"><b style="display:block;color:#0f172a">${esc(name)}</b><div style="margin-top:5px;color:#64748b;font-size:12px">${esc(r.branch||r.courseBranch||'Branch not set')} • ${esc(r.courseName||r.courseTitle||r.courseId||'Course')}</div><div style="margin-top:8px;color:#1d4ed8;font-weight:900">Coupon: ${esc(code)}</div><div style="margin-top:5px;font-size:12px;color:#475569">Amount: ${r.amount!=null?'₹'+esc(r.amount):'-'} • Status: ${esc(r.status||'pending')}</div><div style="font-size:11px;color:#64748b;margin-top:4px">${esc(r.email||'')} ${esc(r.mobile||r.mobileNumber||'')}</div></article>`;}).join(''):'<p>No student purchase with a coupon code found yet.</p>';}catch(e){count.textContent='Student list unavailable';students.innerHTML='<p style="color:#b91c1c">Could not load student list: '+esc(e.message||e)+'</p><p style="color:#64748b;font-size:12px">Student records are stored in diploma-app-9a378. That project must explicitly allow this read; logging in to diplomaengineers-869df alone cannot grant access to a different Firebase project.</p>';}
 }
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-014.js */
(function(){
const overlay=document.getElementById('dePublicCouponTrackerOverlay');const frame=document.getElementById('dePublicCouponTrackerFrame');const encoded='PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9ImVuIj48aGVhZD48bWV0YSBjaGFyc2V0PSJ1dGYtOCI+PG1ldGEgbmFtZT0idmlld3BvcnQiIGNvbnRlbnQ9IndpZHRoPWRldmljZS13aWR0aCxpbml0aWFsLXNjYWxlPTEiPjx0aXRsZT5EaXBsb21hIEVuZ2luZWVycyB8IENvdXBvbiBVc2FnZSBUcmFja2VyPC90aXRsZT4KPGxpbmsgcmVsPSJwcmVjb25uZWN0IiBocmVmPSJodHRwczovL2ZvbnRzLmdvb2dsZWFwaXMuY29tIj48bGluayBocmVmPSJodHRwczovL2ZvbnRzLmdvb2dsZWFwaXMuY29tL2NzczI/ZmFtaWx5PVBsdXMrSmFrYXJ0YStTYW5zOndnaHRANDAwOzUwMDs2MDA7NzAwOzgwMCZkaXNwbGF5PXN3YXAiIHJlbD0ic3R5bGVzaGVldCI+PGxpbmsgcmVsPSJzdHlsZXNoZWV0IiBocmVmPSJodHRwczovL2NkbmpzLmNsb3VkZmxhcmUuY29tL2FqYXgvbGlicy9mb250LWF3ZXNvbWUvNi41LjIvY3NzL2FsbC5taW4uY3NzIj4KPHN0eWxlPgo6cm9vdHstLW9yYW5nZTojZmY2YjAwOy0taW5rOiMxNzIwMzM7LS1tdXRlZDojNjQ3NDhiOy0tbGluZTojZTVlYWYxOy0tYmc6I2Y1ZjdmYjstLWdyZWVuOiMxNTgwM2R9Kntib3gtc2l6aW5nOmJvcmRlci1ib3h9Ym9keXttYXJnaW46MDtiYWNrZ3JvdW5kOnZhcigtLWJnKTtmb250LWZhbWlseTonUGx1cyBKYWthcnRhIFNhbnMnLEFyaWFsLHNhbnMtc2VyaWY7Y29sb3I6dmFyKC0taW5rKX0udG9we2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KDEyMGRlZywjMTcyMDMzLCMyNDNiNjIpO2NvbG9yOndoaXRlO3BhZGRpbmc6MjRweCBtYXgoMTZweCxjYWxjKCgxMDAlIC0gMTE4MHB4KS8yKSk7Ym94LXNoYWRvdzowIDhweCAyNXB4ICMxNzIwMzMyMH0uYnJhbmR7Zm9udC1zaXplOjEycHg7bGV0dGVyLXNwYWNpbmc6MS44cHg7Y29sb3I6I2ZmYjc3ZDtmb250LXdlaWdodDo4MDB9LnRvcCBoMXttYXJnaW46OHB4IDAgNXB4O2ZvbnQtc2l6ZTpjbGFtcCgyMnB4LDR2dywzMnB4KX0udG9wIHB7bWFyZ2luOjA7Y29sb3I6I2RiZTRmMjtmb250LXNpemU6MTNweH0ud3JhcHttYXgtd2lkdGg6MTE4MHB4O21hcmdpbjoyMnB4IGF1dG87cGFkZGluZzowIDE1cHh9LnN0YXR1c3twYWRkaW5nOjEzcHggMTVweDtib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JhY2tncm91bmQ6d2hpdGU7Ym9yZGVyLXJhZGl1czoxM3B4O2NvbG9yOnZhcigtLW11dGVkKTtmb250LXNpemU6MTNweDtkaXNwbGF5OmZsZXg7Z2FwOjEwcHg7YWxpZ24taXRlbXM6Y2VudGVyO21hcmdpbi1ib3R0b206MTZweH0uc3Bpbnt3aWR0aDoxOHB4O2hlaWdodDoxOHB4O2JvcmRlcjozcHggc29saWQgI2ZlZDdhYTtib3JkZXItdG9wLWNvbG9yOnZhcigtLW9yYW5nZSk7Ym9yZGVyLXJhZGl1czo1MCU7YW5pbWF0aW9uOnNwaW4gLjhzIGxpbmVhciBpbmZpbml0ZTtmbGV4OjAgMCBhdXRvfUBrZXlmcmFtZXMgc3Bpbnt0b3t0cmFuc2Zvcm06cm90YXRlKDM2MGRlZyl9fS5zdGF0c3tkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdCgzLG1pbm1heCgwLDFmcikpO2dhcDoxMnB4O21hcmdpbi1ib3R0b206MTdweH0uc3RhdHtiYWNrZ3JvdW5kOndoaXRlO2JvcmRlcjoxcHggc29saWQgdmFyKC0tbGluZSk7Ym9yZGVyLXJhZGl1czoxNnB4O3BhZGRpbmc6MTdweDtib3gtc2hhZG93OjAgNHB4IDE2cHggIzE1MjEzYjA1fS5zdGF0IHNtYWxse2Rpc3BsYXk6YmxvY2s7Y29sb3I6dmFyKC0tbXV0ZWQpO2ZvbnQtd2VpZ2h0OjcwMDtmb250LXNpemU6MTFweH0uc3RhdCBie2Rpc3BsYXk6YmxvY2s7Zm9udC1zaXplOjI3cHg7bWFyZ2luLXRvcDo2cHh9LnN0YXQgaXtjb2xvcjp2YXIoLS1vcmFuZ2UpO21hcmdpbi1yaWdodDo3cHh9LmxheW91dHtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjMyMHB4IG1pbm1heCgwLDFmcik7Z2FwOjE2cHh9LnBhbmVse2JhY2tncm91bmQ6d2hpdGU7Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtib3JkZXItcmFkaXVzOjE3cHg7b3ZlcmZsb3c6aGlkZGVuO2JveC1zaGFkb3c6MCA0cHggMTZweCAjMTUyMTNiMDV9LnBhbmVsLWhlYWR7cGFkZGluZzoxN3B4IDE4cHg7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgdmFyKC0tbGluZSk7ZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6OHB4fS5wYW5lbC1oZWFkIGgye2ZvbnQtc2l6ZToxNXB4O21hcmdpbjowfS5wYW5lbC1oZWFkIHNwYW57Zm9udC1zaXplOjExcHg7Y29sb3I6dmFyKC0tbXV0ZWQpfS5jb3Vwb24tbGlzdHtwYWRkaW5nOjlweDttYXgtaGVpZ2h0OjY1MHB4O292ZXJmbG93OmF1dG99LmNvdXBvbntkaXNwbGF5OmJsb2NrO3dpZHRoOjEwMCU7dGV4dC1hbGlnbjpsZWZ0O2JvcmRlcjoxcHggc29saWQgdHJhbnNwYXJlbnQ7YmFja2dyb3VuZDp3aGl0ZTtwYWRkaW5nOjEzcHg7Ym9yZGVyLXJhZGl1czoxMnB4O21hcmdpbjozcHggMDtjdXJzb3I6cG9pbnRlcjtjb2xvcjp2YXIoLS1pbmspfS5jb3Vwb246aG92ZXJ7YmFja2dyb3VuZDojZmZmN2VkfS5jb3Vwb24uYWN0aXZle2JhY2tncm91bmQ6I2ZmZjNlODtib3JkZXItY29sb3I6I2ZkYmE3NH0uY291cG9uLXRvcHtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2dhcDoxMHB4fS5jb2Rle2ZvbnQtd2VpZ2h0OjgwMDtmb250LXNpemU6MTRweDtvdmVyZmxvdy13cmFwOmFueXdoZXJlfS5waWxse2JvcmRlci1yYWRpdXM6MzBweDtiYWNrZ3JvdW5kOiNmZmVkZDU7Y29sb3I6IzlhMzQxMjtwYWRkaW5nOjVweCA5cHg7Zm9udC1zaXplOjExcHg7Zm9udC13ZWlnaHQ6ODAwO3doaXRlLXNwYWNlOm5vd3JhcH0uY291cG9uIHNtYWxse2Rpc3BsYXk6YmxvY2s7Y29sb3I6dmFyKC0tbXV0ZWQpO2ZvbnQtc2l6ZToxMXB4O21hcmdpbi10b3A6N3B4fS5zZWFyY2h7d2lkdGg6MTAwJTtib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JvcmRlci1yYWRpdXM6MTBweDtwYWRkaW5nOjExcHggMTJweDtmb250OmluaGVyaXQ7Zm9udC1zaXplOjEycHg7b3V0bGluZTpub25lfS50b29sc3twYWRkaW5nOjEycHggMTVweDtib3JkZXItYm90dG9tOjFweCBzb2xpZCB2YXIoLS1saW5lKX0ucGVvcGxle3BhZGRpbmc6MTJweDtkaXNwbGF5OmdyaWQ7Z2FwOjEwcHh9LnBlcnNvbntib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JvcmRlci1yYWRpdXM6MTRweDtwYWRkaW5nOjE0cHg7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczo0NXB4IG1pbm1heCgwLDFmcikgYXV0bztnYXA6MTJweDthbGlnbi1pdGVtczpzdGFydH0uYXZhdGFye3dpZHRoOjQ1cHg7aGVpZ2h0OjQ1cHg7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDojZmZlZGQ1O2NvbG9yOiM5YTM0MTI7ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcjtmb250LXdlaWdodDo4MDA7b3ZlcmZsb3c6aGlkZGVufS5hdmF0YXIgaW1ne3dpZHRoOjEwMCU7aGVpZ2h0OjEwMCU7b2JqZWN0LWZpdDpjb3Zlcn0ucGVyc29uIGgze2ZvbnQtc2l6ZToxNHB4O21hcmdpbjoxcHggMCA1cHh9LnBlcnNvbiAuc3Vie2ZvbnQtc2l6ZToxMXB4O2NvbG9yOnZhcigtLW11dGVkKTtsaW5lLWhlaWdodDoxLjc7b3ZlcmZsb3ctd3JhcDphbnl3aGVyZX0udGFne2Rpc3BsYXk6aW5saW5lLWJsb2NrO2JhY2tncm91bmQ6I2RjZmNlNztjb2xvcjojMTY2NTM0O3BhZGRpbmc6NXB4IDhweDtib3JkZXItcmFkaXVzOjdweDtmb250LXNpemU6MTBweDtmb250LXdlaWdodDo4MDB9LmRldGFpbHN7bWFyZ2luLXRvcDoxMHB4O2JvcmRlci10b3A6MXB4IGRhc2hlZCB2YXIoLS1saW5lKTtwYWRkaW5nLXRvcDo5cHg7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoMixtaW5tYXgoMCwxZnIpKTtnYXA6OHB4fS5kZXRhaWxzIGRpdntmb250LXNpemU6MTFweDtjb2xvcjp2YXIoLS1tdXRlZCk7b3ZlcmZsb3ctd3JhcDphbnl3aGVyZX0uZGV0YWlscyBie2Rpc3BsYXk6YmxvY2s7Y29sb3I6dmFyKC0taW5rKTtmb250LXNpemU6MTFweDttYXJnaW4tdG9wOjNweH0uZW1wdHl7dGV4dC1hbGlnbjpjZW50ZXI7cGFkZGluZzozOHB4IDE4cHg7Y29sb3I6dmFyKC0tbXV0ZWQpO2ZvbnQtc2l6ZToxM3B4fS5lbXB0eSBpe2ZvbnQtc2l6ZToyN3B4O2NvbG9yOiNjYmQ1ZTE7ZGlzcGxheTpibG9jazttYXJnaW4tYm90dG9tOjEwcHh9LnJlZnJlc2h7Ym9yZGVyOjA7Ym9yZGVyLXJhZGl1czo5cHg7cGFkZGluZzo5cHggMTFweDtiYWNrZ3JvdW5kOiNmZmYwZTQ7Y29sb3I6IzlhMzQxMjtmb250LXdlaWdodDo4MDA7Y3Vyc29yOnBvaW50ZXJ9LmZvb3Rlcnt0ZXh0LWFsaWduOmNlbnRlcjtjb2xvcjojOTRhM2I4O2ZvbnQtc2l6ZToxMXB4O3BhZGRpbmc6MjJweH1AbWVkaWEobWF4LXdpZHRoOjc2MHB4KXsuc3RhdHN7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnJ9LnN0YXRzIC5zdGF0Omxhc3QtY2hpbGR7Z3JpZC1jb2x1bW46MS8tMX0ubGF5b3V0e2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnJ9LmNvdXBvbi1saXN0e21heC1oZWlnaHQ6MzAwcHh9LnBlcnNvbntncmlkLXRlbXBsYXRlLWNvbHVtbnM6NDBweCBtaW5tYXgoMCwxZnIpfS5wZXJzb24+LnRhZ3tncmlkLWNvbHVtbjoyO2p1c3RpZnktc2VsZjpzdGFydH0uZGV0YWlsc3tncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIDFmcn19IAo8L3N0eWxlPjwvaGVhZD48Ym9keT4KPGhlYWRlciBjbGFzcz0idG9wIj48ZGl2IGNsYXNzPSJicmFuZCI+RElQTE9NQSBFTkdJTkVFUlMgwrcgTUFOQUdFTUVOVDwvZGl2PjxoMT48aSBjbGFzcz0iZmEtc29saWQgZmEtdGlja2V0IiBzdHlsZT0iY29sb3I6I2ZmOWE0ZCI+PC9pPiBDb3Vwb24gVXNhZ2UgVHJhY2tlcjwvaDE+PHA+UHVibGljIHZpZXcgwrcgTm8gbG9naW4gcmVxdWlyZWQgwrcgU2VsZWN0IGEgY291cG9uIHRvIHNlZSBhcHByb3ZlZCB1c2FnZSByZWNvcmRzPC9wPjwvaGVhZGVyPgo8bWFpbiBjbGFzcz0id3JhcCI+PGRpdiBpZD0ic3RhdHVzIiBjbGFzcz0ic3RhdHVzIj48c3BhbiBjbGFzcz0ic3BpbiI+PC9zcGFuPjxzcGFuPkxvYWRpbmcgcHVibGljIGNvdXBvbiB1c2FnZSBkYXRh4oCmPC9zcGFuPjwvZGl2Pgo8ZGl2IGNsYXNzPSJzdGF0cyI+PGRpdiBjbGFzcz0ic3RhdCI+PHNtYWxsPjxpIGNsYXNzPSJmYS1zb2xpZCBmYS10aWNrZXQiPjwvaT4gQ09VUE9OIENPREVTIFVTRUQ8L3NtYWxsPjxiIGlkPSJjb2RlQ291bnQiPuKAlDwvYj48L2Rpdj48ZGl2IGNsYXNzPSJzdGF0Ij48c21hbGw+PGkgY2xhc3M9ImZhLXNvbGlkIGZhLXVzZXJzIj48L2k+IEFQUFJPVkVEIENPVVBPTiBVU0VTPC9zbWFsbD48YiBpZD0idXNlQ291bnQiPuKAlDwvYj48L2Rpdj48ZGl2IGNsYXNzPSJzdGF0Ij48c21hbGw+PGkgY2xhc3M9ImZhLXNvbGlkIGZhLWJvb2stb3BlbiI+PC9pPiBDT1VSU0VTIFJFUFJFU0VOVEVEPC9zbWFsbD48YiBpZD0iY291cnNlQ291bnQiPuKAlDwvYj48L2Rpdj48L2Rpdj4KPGRpdiBjbGFzcz0ibGF5b3V0Ij48c2VjdGlvbiBjbGFzcz0icGFuZWwiPjxkaXYgY2xhc3M9InBhbmVsLWhlYWQiPjxoMj5Db3Vwb24gY29kZXM8L2gyPjxzcGFuIGlkPSJjb3Vwb25IaW50Ij5TZWxlY3QgYSBjb2RlPC9zcGFuPjwvZGl2PjxkaXYgY2xhc3M9InRvb2xzIj48aW5wdXQgY2xhc3M9InNlYXJjaCIgaWQ9ImNvdXBvblNlYXJjaCIgcGxhY2Vob2xkZXI9IlNlYXJjaCBjb3Vwb24gY29kZeKApiI+PC9kaXY+PGRpdiBpZD0iY291cG9uTGlzdCIgY2xhc3M9ImNvdXBvbi1saXN0Ij48ZGl2IGNsYXNzPSJlbXB0eSI+PGkgY2xhc3M9ImZhLXNvbGlkIGZhLWNpcmNsZS1ub3RjaCBmYS1zcGluIj48L2k+TG9hZGluZyBjb3Vwb24gY29kZXPigKY8L2Rpdj48L2Rpdj48L3NlY3Rpb24+CjxzZWN0aW9uIGNsYXNzPSJwYW5lbCI+PGRpdiBjbGFzcz0icGFuZWwtaGVhZCI+PGRpdj48aDIgaWQ9ImRldGFpbFRpdGxlIj5Db3Vwb24gdXNlcnM8L2gyPjxzcGFuIGlkPSJkZXRhaWxTdWJ0aXRsZSI+Q2hvb3NlIGEgY291cG9uIGNvZGUgb24gdGhlIGxlZnQ8L3NwYW4+PC9kaXY+PGJ1dHRvbiBpZD0icmVmcmVzaEJ0biIgY2xhc3M9InJlZnJlc2giIHR5cGU9ImJ1dHRvbiI+PGkgY2xhc3M9ImZhLXNvbGlkIGZhLXJvdGF0ZSI+PC9pPiBSZWZyZXNoPC9idXR0b24+PC9kaXY+PGRpdiBjbGFzcz0idG9vbHMiPjxpbnB1dCBjbGFzcz0ic2VhcmNoIiBpZD0ic3R1ZGVudFNlYXJjaCIgcGxhY2Vob2xkZXI9IlNlYXJjaCBuYW1lLCBlbWFpbCwgbW9iaWxlLCBicmFuY2ggb3IgY291cnNl4oCmIj48L2Rpdj48ZGl2IGlkPSJwZW9wbGUiIGNsYXNzPSJwZW9wbGUiPjxkaXYgY2xhc3M9ImVtcHR5Ij48aSBjbGFzcz0iZmEtc29saWQgZmEtaGFuZC1wb2ludGVyIj48L2k+U2VsZWN0IGEgY291cG9uIGNvZGUgdG8gdmlldyB1c2Vycy48L2Rpdj48L2Rpdj48L3NlY3Rpb24+PC9kaXY+PGRpdiBjbGFzcz0iZm9vdGVyIj5EaXBsb21hIEVuZ2luZWVycyDCtyBQdWJsaWMgdHJhY2tlciDCtyBEaXNwbGF5cyByZWNvcmRzIG1hcmtlZCB2ZXJpZmllZC9hcHByb3ZlZC9hY3RpdmUgaW4gdGhlIGRhdGFiYXNlLjwvZGl2PjwvbWFpbj4KPHNjcmlwdCB0eXBlPSJtb2R1bGUiPgppbXBvcnQge2luaXRpYWxpemVBcHB9IGZyb20gJ2h0dHBzOi8vd3d3LmdzdGF0aWMuY29tL2ZpcmViYXNlanMvMTAuMTIuMi9maXJlYmFzZS1hcHAuanMnOwppbXBvcnQge2dldERhdGFiYXNlLHJlZixnZXR9IGZyb20gJ2h0dHBzOi8vd3d3LmdzdGF0aWMuY29tL2ZpcmViYXNlanMvMTAuMTIuMi9maXJlYmFzZS1kYXRhYmFzZS5qcyc7CmNvbnN0IG1haW5DZmc9e2FwaUtleTonQUl6YVN5QWJnMVExWlBnRjdtd2F4eWluN2lnbGxhMDFlRGtfdEtvJyxhdXRoRG9tYWluOidkaXBsb21hZW5naW5lZXJzLTg2OWRmLmZpcmViYXNlYXBwLmNvbScsZGF0YWJhc2VVUkw6J2h0dHBzOi8vZGlwbG9tYWVuZ2luZWVycy04NjlkZi1kZWZhdWx0LXJ0ZGIuZmlyZWJhc2Vpby5jb20nLHByb2plY3RJZDonZGlwbG9tYWVuZ2luZWVycy04NjlkZicsc3RvcmFnZUJ1Y2tldDonZGlwbG9tYWVuZ2luZWVycy04NjlkZi5hcHBzcG90LmNvbScsbWVzc2FnaW5nU2VuZGVySWQ6JzM1Njc3OTQzNjA4MCcsYXBwSWQ6JzE6MzU2Nzc5NDM2MDgwOndlYjo0YjI4ZGEzODBlNTQ3NDIwZDBlNWY1J307CmNvbnN0IHN0dWRlbnRDZmc9e2FwaUtleTonQUl6YVN5Q3hlSDl6U3hKUXpnTThiTl9VQWRPbkRIcjVteUg2Q1EnLGF1dGhEb21haW46J2RpcGxvbWEtYXBwLTlhMzc4LmZpcmViYXNlYXBwLmNvbScsZGF0YWJhc2VVUkw6J2h0dHBzOi8vZGlwbG9tYS1hcHAtOWEzNzgtZGVmYXVsdC1ydGRiLmZpcmViYXNlaW8uY29tJyxwcm9qZWN0SWQ6J2RpcGxvbWEtYXBwLTlhMzc4JyxzdG9yYWdlQnVja2V0OidkaXBsb21hLWFwcC05YTM3OC5maXJlYmFzZXN0b3JhZ2UuYXBwJyxtZXNzYWdpbmdTZW5kZXJJZDonMTYwMjMzMDU5Nzk3JyxhcHBJZDonMToxNjAyMzMwNTk3OTc6d2ViOmJlMzgxMzBlZDY0ZjhiZDBhZmI5NWMnfTsKY29uc3Qgc3R1ZGVudEFwcD1pbml0aWFsaXplQXBwKHN0dWRlbnRDZmcpO2NvbnN0IHN0dWRlbnREYj1nZXREYXRhYmFzZShzdHVkZW50QXBwKTtsZXQgYWxsUm93cz1bXSxncm91cHM9W10sc2VsZWN0ZWQ9Jyc7CmNvbnN0ICQ9aWQ9PmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtmdW5jdGlvbiBzZXRTdGF0dXMobXNnLGVycm9yPWZhbHNlKXskKCdzdGF0dXMnKS5pbm5lckhUTUw9KGVycm9yPyc8aSBjbGFzcz0iZmEtc29saWQgZmEtdHJpYW5nbGUtZXhjbGFtYXRpb24iIHN0eWxlPSJjb2xvcjojZGMyNjI2Ij48L2k+JzonPHNwYW4gY2xhc3M9InNwaW4iPjwvc3Bhbj4nKSsnPHNwYW4+Jytlc2MobXNnKSsnPC9zcGFuPic7fQpmdW5jdGlvbiBlc2Modil7cmV0dXJuIFN0cmluZyh2Pz8nJykucmVwbGFjZSgvWyY8PiInXS9nLGM9Pih7JyYnOicmYW1wOycsJzwnOicmbHQ7JywnPic6JyZndDsnLCciJzonJnF1b3Q7JywiJyI6JyYjMzk7J31bY10pKTt9ZnVuY3Rpb24gZm10KHYpe2lmKCF2KXJldHVybiAn4oCUJztsZXQgbj10eXBlb2Ygdj09PSdudW1iZXInP3Y6RGF0ZS5wYXJzZSh2KTtpZighTnVtYmVyLmlzRmluaXRlKG4pKXJldHVybiBTdHJpbmcodik7cmV0dXJuIG5ldyBEYXRlKG4pLnRvTG9jYWxlU3RyaW5nKCdlbi1JTicse2RhdGVTdHlsZTonbWVkaXVtJyx0aW1lU3R5bGU6J3Nob3J0J30pO31mdW5jdGlvbiBjb3Vwb25PZihyKXtyZXR1cm4gU3RyaW5nKHIuY291cG9uQ29kZXx8ci51c2VkQ291cG9uQ29kZXx8ci5hcHBsaWVkQ291cG9uQ29kZXx8KHR5cGVvZiByLmNvdXBvbj09PSdvYmplY3QnP3IuY291cG9uPy5jb2RlOnIuY291cG9uKXx8JycpLnRyaW0oKTt9CmZ1bmN0aW9uIGNvbGxlY3Qobm9kZSl7bGV0IG91dD1bXTtpZighbm9kZXx8dHlwZW9mIG5vZGUhPT0nb2JqZWN0JylyZXR1cm4gb3V0O09iamVjdC5lbnRyaWVzKG5vZGUpLmZvckVhY2goKFtrZXksdmFsXSk9PntpZighdmFsfHx0eXBlb2YgdmFsIT09J29iamVjdCcpcmV0dXJuO2lmKHZhbC5jb3Vwb25Db2RlfHx2YWwudXRyfHx2YWwucHVyY2hhc2VJZHx8dmFsLmNvdXJzZU5hbWV8fHZhbC51aWQpe291dC5wdXNoKHsuLi52YWwscHVyY2hhc2VLZXk6dmFsLnB1cmNoYXNlSWR8fGtleX0pO3JldHVybjt9T2JqZWN0LmVudHJpZXModmFsKS5mb3JFYWNoKChbayxkXSk9PntpZihkJiZ0eXBlb2YgZD09PSdvYmplY3QnKW91dC5wdXNoKHsuLi5kLHVpZDpkLnVpZHx8a2V5LHB1cmNoYXNlS2V5OmQucHVyY2hhc2VJZHx8a30pO30pO30pO3JldHVybiBvdXQ7fQpmdW5jdGlvbiBpc0FwcHJvdmVkKHIpe2NvbnN0IHM9U3RyaW5nKHIuc3RhdHVzfHwnJykudHJpbSgpLnRvTG93ZXJDYXNlKCk7aWYoWydwZW5kaW5nJywncmVqZWN0ZWQnLCdkZWNsaW5lZCcsJ2NhbmNlbGxlZCcsJ2NhbmNlbGVkJywnZmFpbGVkJywndW52ZXJpZmllZCddLmluY2x1ZGVzKHMpKXJldHVybiBmYWxzZTtyZXR1cm4gWyd2ZXJpZmllZCcsJ2FwcHJvdmVkJywnYWN0aXZlJ10uaW5jbHVkZXMocyl8fChyLnZlcmlmaWVkPT09dHJ1ZSYmIXMpO30KZnVuY3Rpb24gcmVuZGVyQ291cG9ucygpe2NvbnN0IHE9JCgnY291cG9uU2VhcmNoJykudmFsdWUudHJpbSgpLnRvTG93ZXJDYXNlKCk7Y29uc3QgZmlsdGVyZWQ9Z3JvdXBzLmZpbHRlcihnPT5nLmNvZGUudG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhxKSk7JCgnY291cG9uTGlzdCcpLmlubmVySFRNTD1maWx0ZXJlZC5sZW5ndGg/ZmlsdGVyZWQubWFwKGc9PmA8YnV0dG9uIGNsYXNzPSJjb3Vwb24gJHtzZWxlY3RlZD09PWcuY29kZT8nYWN0aXZlJzonJ30iIGRhdGEtY29kZT0iJHtlc2MoZy5jb2RlKX0iPjxzcGFuIGNsYXNzPSJjb3Vwb24tdG9wIj48c3BhbiBjbGFzcz0iY29kZSI+JHtlc2MoZy5jb2RlKX08L3NwYW4+PHNwYW4gY2xhc3M9InBpbGwiPiR7Zy5yb3dzLmxlbmd0aH0gdXNlJHtnLnJvd3MubGVuZ3RoPT09MT8nJzoncyd9PC9zcGFuPjwvc3Bhbj48c21hbGw+JHtnLnJvd3MubGVuZ3RofSBhcHByb3ZlZCBwdXJjaGFzZSR7Zy5yb3dzLmxlbmd0aD09PTE/Jyc6J3MnfSDCtyAke2VzYyhbLi4ubmV3IFNldChnLnJvd3MubWFwKHI9PnIuY291cnNlTmFtZXx8ci5jb3Vyc2VJZHx8J0NvdXJzZScpKV0ubGVuZ3RoKX0gY291cnNlKHMpPC9zbWFsbD48L2J1dHRvbj5gKS5qb2luKCcnKTonPGRpdiBjbGFzcz0iZW1wdHkiPjxpIGNsYXNzPSJmYS1zb2xpZCBmYS10aWNrZXQiPjwvaT5ObyBhcHByb3ZlZCBjb3Vwb24gY29kZXMgZm91bmQuPC9kaXY+Jztkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1jb2RlXScpLmZvckVhY2goYj0+Yi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsKCk9PntzZWxlY3RlZD1iLmRhdGFzZXQuY29kZTtyZW5kZXJDb3Vwb25zKCk7cmVuZGVyUGVvcGxlKCk7fSkpO30KZnVuY3Rpb24gcmVuZGVyUGVvcGxlKCl7Y29uc3QgZz1ncm91cHMuZmluZCh4PT54LmNvZGU9PT1zZWxlY3RlZCk7JCgnZGV0YWlsVGl0bGUnKS50ZXh0Q29udGVudD1nPydDb2RlOiAnK2cuY29kZTonQ291cG9uIHVzZXJzJzskKCdkZXRhaWxTdWJ0aXRsZScpLnRleHRDb250ZW50PWc/YCR7Zy5yb3dzLmxlbmd0aH0gYXBwcm92ZWQgdXNlJHtnLnJvd3MubGVuZ3RoPT09MT8nJzoncyd9IGZvdW5kYDonQ2hvb3NlIGEgY291cG9uIGNvZGUgb24gdGhlIGxlZnQnO2lmKCFnKXskKCdwZW9wbGUnKS5pbm5lckhUTUw9JzxkaXYgY2xhc3M9ImVtcHR5Ij48aSBjbGFzcz0iZmEtc29saWQgZmEtaGFuZC1wb2ludGVyIj48L2k+U2VsZWN0IGEgY291cG9uIGNvZGUgdG8gdmlldyB1c2Vycy48L2Rpdj4nO3JldHVybjt9Y29uc3QgcT0kKCdzdHVkZW50U2VhcmNoJykudmFsdWUudHJpbSgpLnRvTG93ZXJDYXNlKCk7Y29uc3Qgcm93cz1nLnJvd3MuZmlsdGVyKHI9PltyLm5hbWUsci5mdWxsTmFtZSxyLnN0dWRlbnROYW1lLHIuZW1haWwsci5tb2JpbGUsci5icmFuY2gsci5jb3Vyc2VOYW1lLHIuY291cnNlSWQsci5jb2xsZWdlLHIuc2VtZXN0ZXIsci51dHJdLmpvaW4oJyAnKS50b0xvd2VyQ2FzZSgpLmluY2x1ZGVzKHEpKTskKCdwZW9wbGUnKS5pbm5lckhUTUw9cm93cy5sZW5ndGg/cm93cy5tYXAocj0+e2NvbnN0IG5hbWU9ci5uYW1lfHxyLmZ1bGxOYW1lfHxyLnN0dWRlbnROYW1lfHwnU3R1ZGVudCc7Y29uc3QgcGljPXIucHJvZmlsZVBpY3x8ci5waG90b1VSTHx8ci5waG90b1VybHx8Jyc7Y29uc3QgZGF0ZT1mbXQoci52ZXJpZmllZEF0fHxyLmFwcHJvdmVkQXR8fHIuc3VibWl0dGVkQXR8fHIuY3JlYXRlZEF0fHxyLnRpbWVzdGFtcCk7Y29uc3QgYW1vdW50PXIuYW1vdW50IT1udWxsPyfigrknK3IuYW1vdW50OifigJQnO3JldHVybiBgPGFydGljbGUgY2xhc3M9InBlcnNvbiI+PGRpdiBjbGFzcz0iYXZhdGFyIj4ke3BpYz9gPGltZyBzcmM9IiR7ZXNjKHBpYyl9IiBhbHQ9IiIgb25lcnJvcj0idGhpcy5yZW1vdmUoKSI+YDplc2MobmFtZS5zbGljZSgwLDEpLnRvVXBwZXJDYXNlKCkpfTwvZGl2PjxkaXY+PGgzPiR7ZXNjKG5hbWUpfTwvaDM+PGRpdiBjbGFzcz0ic3ViIj4ke2VzYyhyLmVtYWlsfHwnRW1haWwgbm90IHByb3ZpZGVkJyl9PGJyPiR7ZXNjKHIubW9iaWxlfHwnTW9iaWxlIG5vdCBwcm92aWRlZCcpfSDCtyAke2VzYyhyLmJyYW5jaHx8J0JyYW5jaCBub3QgcHJvdmlkZWQnKX08L2Rpdj48ZGl2IGNsYXNzPSJkZXRhaWxzIj48ZGl2PkNvdXJzZTxiPiR7ZXNjKHIuY291cnNlTmFtZXx8ci5jb3Vyc2VUaXRsZXx8ci5jb3Vyc2VJZHx8J0NvdXJzZScpfTwvYj48L2Rpdj48ZGl2PkFtb3VudDxiPiR7ZXNjKGFtb3VudCl9PC9iPjwvZGl2PjxkaXY+QXBwcm92YWwgLyBzdWJtaXR0ZWQgZGF0ZTxiPiR7ZXNjKGRhdGUpfTwvYj48L2Rpdj48ZGl2PlNlbWVzdGVyIC8gY29sbGVnZTxiPiR7ZXNjKFtyLnNlbWVzdGVyLHIuY29sbGVnZV0uZmlsdGVyKEJvb2xlYW4pLmpvaW4oJyDCtyAnKXx8J+KAlCcpfTwvYj48L2Rpdj48ZGl2PlVUUiAvIFRyYW5zYWN0aW9uIElEPGI+JHtlc2Moci51dHJ8fCfigJQnKX08L2I+PC9kaXY+PGRpdj5TdHVkZW50IFVJRDxiPiR7ZXNjKHIudWlkfHwn4oCUJyl9PC9iPjwvZGl2PjxkaXY+UHVyY2hhc2UgSUQ8Yj4ke2VzYyhyLnB1cmNoYXNlS2V5fHxyLnB1cmNoYXNlSWR8fCfigJQnKX08L2I+PC9kaXY+PC9kaXY+PC9kaXY+PHNwYW4gY2xhc3M9InRhZyI+PGkgY2xhc3M9ImZhLXNvbGlkIGZhLWNpcmNsZS1jaGVjayI+PC9pPiBBcHByb3ZlZDwvc3Bhbj48L2FydGljbGU+YDt9KS5qb2luKCcnKTonPGRpdiBjbGFzcz0iZW1wdHkiPjxpIGNsYXNzPSJmYS1zb2xpZCBmYS1tYWduaWZ5aW5nLWdsYXNzIj48L2k+Tm8gbWF0Y2hpbmcgc3R1ZGVudHMgZm9yIHRoaXMgY291cG9uLjwvZGl2Pic7fQpsZXQgbG9hZGluZz1mYWxzZTthc3luYyBmdW5jdGlvbiBsb2FkKCl7aWYobG9hZGluZylyZXR1cm47bG9hZGluZz10cnVlO3NldFN0YXR1cygnTG9hZGluZyBwdWJsaWMgY291cG9uIHVzYWdlIGRhdGHigKYnKTt0cnl7Y29uc3Qgc25hcD1hd2FpdCBnZXQocmVmKHN0dWRlbnREYiwndXRyUHVyY2hhc2VzJykpO2FsbFJvd3M9Y29sbGVjdChzbmFwLnZhbCgpKS5maWx0ZXIocj0+Y291cG9uT2YocikmJmlzQXBwcm92ZWQocikpO2NvbnN0IG1hcD1uZXcgTWFwKCk7YWxsUm93cy5mb3JFYWNoKHI9Pntjb25zdCBjb2RlPWNvdXBvbk9mKHIpO2lmKCFtYXAuaGFzKGNvZGUpKW1hcC5zZXQoY29kZSxbXSk7bWFwLmdldChjb2RlKS5wdXNoKHIpO30pO2dyb3Vwcz1bLi4ubWFwLmVudHJpZXMoKV0ubWFwKChbY29kZSxyb3dzXSk9Pih7Y29kZSxyb3dzOnJvd3Muc29ydCgoYSxiKT0+RGF0ZS5wYXJzZShiLnZlcmlmaWVkQXR8fGIuYXBwcm92ZWRBdHx8Yi5zdWJtaXR0ZWRBdHx8Yi5jcmVhdGVkQXR8fDApLURhdGUucGFyc2UoYS52ZXJpZmllZEF0fHxhLmFwcHJvdmVkQXR8fGEuc3VibWl0dGVkQXR8fGEuY3JlYXRlZEF0fHwwKSl9KSkuc29ydCgoYSxiKT0+YS5jb2RlLmxvY2FsZUNvbXBhcmUoYi5jb2RlKSk7JCgnY29kZUNvdW50JykudGV4dENvbnRlbnQ9Z3JvdXBzLmxlbmd0aDskKCd1c2VDb3VudCcpLnRleHRDb250ZW50PWFsbFJvd3MubGVuZ3RoOyQoJ2NvdXJzZUNvdW50JykudGV4dENvbnRlbnQ9bmV3IFNldChhbGxSb3dzLm1hcChyPT5yLmNvdXJzZUlkfHxyLmNvdXJzZU5hbWV8fHIuY291cnNlVGl0bGUpLmZpbHRlcihCb29sZWFuKSkuc2l6ZTskKCdjb3Vwb25IaW50JykudGV4dENvbnRlbnQ9Z3JvdXBzLmxlbmd0aCsnIGNvZGVzJztzZWxlY3RlZD1ncm91cHNbMF0/LmNvZGV8fCcnO3JlbmRlckNvdXBvbnMoKTtyZW5kZXJQZW9wbGUoKTtzZXRTdGF0dXMoJ0xvYWRlZCAnK2FsbFJvd3MubGVuZ3RoKycgYXBwcm92ZWQgY291cG9uIHVzZXMgYWNyb3NzICcrZ3JvdXBzLmxlbmd0aCsnIGNvdXBvbiBjb2Rlcy4nKTt9Y2F0Y2goZSl7Y29uc29sZS5lcnJvcihlKTtzZXRTdGF0dXMoJ0NvdWxkIG5vdCBsb2FkIGNvdXBvbiBkYXRhOiAnKyhlLmNvZGV8fGUubWVzc2FnZXx8J1Vua25vd24gZXJyb3InKSsnLiBFbmFibGUgcmVhZCBhY2Nlc3MgZm9yIC91dHJQdXJjaGFzZXMgaW4gdGhlIHN0dWRlbnQgRmlyZWJhc2UgcHJvamVjdCAoZGlwbG9tYS1hcHAtOWEzNzgpLicsdHJ1ZSk7JCgnY291cG9uTGlzdCcpLmlubmVySFRNTD0nPGRpdiBjbGFzcz0iZW1wdHkiPjxpIGNsYXNzPSJmYS1zb2xpZCBmYS10cmlhbmdsZS1leGNsYW1hdGlvbiI+PC9pPkRhdGEgY291bGQgbm90IGJlIGxvYWRlZC4gQ2hlY2sgRmlyZWJhc2UgUnVsZXMuPC9kaXY+Jzt9ZmluYWxseXtsb2FkaW5nPWZhbHNlO319CiQoJ2NvdXBvblNlYXJjaCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JyxyZW5kZXJDb3Vwb25zKTskKCdzdHVkZW50U2VhcmNoJykuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLHJlbmRlclBlb3BsZSk7JCgncmVmcmVzaEJ0bicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJyxsb2FkKTtsb2FkKCk7Cjwvc2NyaXB0PjwvYm9keT48L2h0bWw+';
function openTracker(){if(!overlay||!frame)return;overlay.style.display='flex';document.body.style.overflow='hidden';if(frame.dataset.loaded!=='1'){try{const binary=atob(encoded);const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));frame.srcdoc=new TextDecoder('utf-8').decode(bytes);frame.dataset.loaded='1';}catch(e){frame.src='data:text/html;charset=utf-8,'+encodeURIComponent('<p>Could not open coupon tracker. Please reload this admin file.</p>');}}}
function closeTracker(){overlay.style.display='none';document.body.style.overflow='';}
window.openAllCouponCodesPage=openTracker;document.getElementById('dePublicCouponTrackerClose')?.addEventListener('click',closeTracker);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.style.display==='flex')closeTracker();});
const tile=document.getElementById('homeCouponCodesTile');if(tile){tile.setAttribute('aria-label','Open public coupon usage tracker');tile.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openTracker();}});}
})();



/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-015.js */

(()=>{
 const FOUNDER_UID='KirLkZUGXoZf0cXHkuCZ4Mfnxam2'; const $=id=>document.getElementById(id); const box=$('founderAdminCouponManager'); if(!box)return; let adminsLoadPromise=null; let adminsLoadedAt=0;
 const getFb=()=>window.__adminFirebaseMain; const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const isFounder=()=>window.auth?.currentUser?.uid===FOUNDER_UID;
 function status(t,err=false){const el=$('founderAdminCouponStatus');if(el){el.textContent=t;el.style.color=err?'#b91c1c':'#475569';}}
 function active(p){const state=String(p.accountStatus||p.status||'active').toLowerCase();return p.active!==false&&p.enabled!==false&&p.disabled!==true&&p.deactivated!==true&&!['disabled','deactivated','removed','inactive','suspended','deleted'].includes(state);}
 function nameOf(p,uid){return String(p.name||p.displayName||p.profileName||p.email||uid);}
 function createdAt(p){return Number(p.profileCreatedAt||p.createdAt||p.joinedAt||p.accountCreatedAt||0);}
 function codeOf(p,uid){return String(p.couponCode||('DE'+nameOf(p,uid).replace(/[^a-z0-9]/gi,'').toUpperCase().slice(0,7)+(uid||'').replace(/[^a-z0-9]/gi,'').slice(-4))).toUpperCase();}
 function current(){return (window.__founderCouponAdminRows||[]).find(x=>x.uid===$('founderCouponTargetUid')?.value);}
 async function loadAdmins(force=false){
   if(!isFounder()){box.style.display='none';return;}
   if(adminsLoadPromise)return adminsLoadPromise;
   if(!force&&adminsLoadedAt&&Date.now()-adminsLoadedAt<15000)return;
   box.style.display='block';
   const cards=$('founderAdminCouponCards');
   adminsLoadPromise=(async()=>{
    try{
     const fb=getFb();if(!fb?.get||!fb?.ref||!window.db)throw Error('Firebase is still initializing. Please refresh after login.');
     // Read only profile/coupon records from the connected diplomaengineers-869df database.
     // Never merge student-project records or ranking builders into Founder Coupon Control.
     const paths=['adminProfiles','teamProfiles','publicTeamProfiles','adminActivity','adminAccess','adminCoupons','publicAdminCoupons','certificateProfiles','users','admins'];
     const results=await Promise.all(paths.map(path=>fb.get(fb.ref(window.db,path)).then(s=>({path,data:s.val()||{}})).catch(error=>({path,error,data:{}}))));
     const profileReadFailure=results.find(x=>x.path==='adminProfiles'&&x.error);
     if(profileReadFailure){const e=profileReadFailure.error;throw new Error('Cannot read /adminProfiles ('+(e.code||'permission denied')+'): '+(e.message||'Check that this panel uses the diplomaengineers-869df Realtime Database and publish the Founder read rule.'));}
     // Founder dashboard also evaluates the inactivity window for every saved
     // Admin profile, so dormant accounts are marked inactive when Founder opens
     // Coupon Management even if the Admin has not logged in again.
     const activityRoots=["news","blogs","books","testSeries","importantQuestions","uploadedNotes","notes"];
     const activityResults=await Promise.all(activityRoots.map(path=>fb.get(fb.ref(window.db,path)).then(s=>({path,data:s.val()||{}})).catch(error=>({path,error,data:{}}))));
     const merged=new Map();
     const adminFlags=results.find(x=>x.path==='admins')?.data||{};
     const accessMap=results.find(x=>x.path==='adminAccess')?.data||{};
     const add=(uid,raw,path)=>{if(!uid||!raw||typeof raw!=='object')return;const p=Array.isArray(raw)?{}:raw;const id=String(p.uid||p.userId||p.adminUid||uid);const old=merged.get(id)||{uid:id,p:{},sources:[]};old.p={...p,...old.p,uid:id};old.sources.push(path);merged.set(id,old);};
     results.forEach(({path,data,error})=>{if(error){console.warn('Cannot read diplomaengineers-869df/'+path,error.message);return;}Object.entries(data||{}).forEach(([uid,raw])=>{if(path==='publicAdminCoupons'&&raw&&(raw.adminUid||raw.uid)){const id=String(raw.adminUid||raw.uid);add(id,{...raw,couponCode:raw.couponCode||raw.code,couponQrUrl:raw.couponQrUrl||raw.qrUrl},path);}else add(uid,raw,path);});});
     const priorFounder=merged.get(FOUNDER_UID)?.p||{};
     merged.set(FOUNDER_UID,{uid:FOUNDER_UID,p:{name:'Anubhav Gangwar',displayName:'Anubhav Gangwar',designation:'FOUNDER',email:'astar22072006@gmail.com',...priorFounder,uid:FOUNDER_UID},sources:[...(merged.get(FOUNDER_UID)?.sources||[]),'Founder']});
     const todayKey=window.activityTodayKey();
     for(const x of merged.values()){
       if(x.uid===FOUNDER_UID || !(x.sources||[]).includes('adminProfiles'))continue;
       const p=x.p||{};
       if(p.manualDeactivated===true || p.deactivationSource==='founder' || p.accountStatus==='deactivated' || p.adminDisabled===true)continue;
       let latestUpload=0;
       for(const item of activityResults){
         if(item.error)continue;
         Object.values(item.data||{}).forEach(v=>{
           if(!v || typeof v!=='object' || !window.activityOwner(v,x.uid,p.email||''))return;
           const ts=Number(v.timestamp||v.createdAt||v.updatedAt||v.uploadedAt||0);
           if(ts>latestUpload)latestUpload=ts;
         });
       }
       const baseline=latestUpload || createdAt(p) || Date.now();
       const lastKey=window.activityDateKey(baseline);
       const completedInactive=Math.max(0,window.activityDayDiff(lastKey,todayKey)-1);
       if(completedInactive>=14){
         const now=Date.now();
         const patch={active:false,accountStatus:'deactivated',adminDisabled:true,manualDeactivated:false,deactivationSource:'auto_inactivity',deactivatedAt:now,deactivationReason:'14 consecutive completed days without any content upload.',inactivityStartDate:window.activityKeyAddDays(lastKey,1),inactivityEndDate:window.activityKeyAddDays(todayKey,-1),updatedAt:now};
         try{await fb.update(fb.ref(window.db,'adminProfiles/'+x.uid),patch);x.p={...p,...patch};}
         catch(err){console.warn('Could not auto-deactivate inactive Admin '+x.uid,err?.message||err);}
       }
     }
     // Every saved Admin profile is eligible for Founder coupon assignment.
     // Do not require a duplicate /admins registry entry: manually-created
     // Firebase Auth accounts must appear as soon as their adminProfiles record exists.
     // Founder-deactivated and auto-deactivated profiles remain hidden.
     const rows=[...merged.values()].filter(x=>{
       if(String(x.uid).startsWith('custom_')||String(x.uid).startsWith('public_'))return false;
       const isFounder=x.uid===FOUNDER_UID;
       const hasAdminProfile=(x.sources||[]).includes('adminProfiles');
       const access=accessMap[x.uid]||{};
       const accessState=String(access.status||'active').toLowerCase();
       const profileActive=active(x.p) && x.p.manualDeactivated!==true && x.p.deactivationSource!=='founder';
       return isFounder || (hasAdminProfile && profileActive && accessState!=='deactivated' && accessState!=='disabled' && access.enabled!==false && access.disabled!==true && access.deactivated!==true);
     }).sort((a,b)=>a.uid===FOUNDER_UID?-1:b.uid===FOUNDER_UID?1:nameOf(a.p,a.uid).localeCompare(nameOf(b.p,b.uid))).map(x=>({...x,code:codeOf(x.p,x.uid)}));
     window.__founderCouponAdminRows=rows;
     const sel=$('founderAdminCouponSelect');if(sel)sel.innerHTML=rows.map(x=>`<option value="${esc(x.uid)}">${esc(nameOf(x.p,x.uid))}${x.uid===FOUNDER_UID?' — FOUNDER':''} — ${esc(x.uid)}</option>`).join('');
     if(cards)cards.innerHTML=rows.length?rows.map(x=>{const p=x.p||{},photo=p.photoURL||p.photoUrl||p.photo||p.profilePhoto||p.image||'',initial=nameOf(p,x.uid).trim().charAt(0).toUpperCase()||'?',code=p.couponCode||'',src=[...new Set(x.sources||[])].join(', ');return `<button type="button" data-founder-admin-card="${esc(x.uid)}" style="flex:0 0 clamp(220px,78vw,255px);min-width:0;max-width:100%;text-align:left;scroll-snap-align:start;border:1px solid ${x.uid===FOUNDER_UID?'#fbbf24':'#dbeafe'};border-radius:15px;padding:14px;background:#fff;cursor:pointer;box-shadow:0 4px 16px #0f172a0a;touch-action:manipulation"><span style="display:flex;align-items:center;gap:10px"><span style="width:42px;height:42px;flex:0 0 42px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#dbeafe;color:#1d4ed8;font-weight:800">${photo?`<img src="${esc(photo)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none'">`:esc(initial)}</span><span style="min-width:0;overflow-wrap:anywhere"><b style="display:block;color:#0f172a">${esc(nameOf(p,x.uid))}${x.uid===FOUNDER_UID?' 👑':''}</b><small style="display:block;color:#64748b;overflow-wrap:anywhere">UID: ${esc(x.uid)}</small><small style="display:block;color:#64748b;overflow-wrap:anywhere">${esc(p.email||p.designation||p.role||'Firebase profile')}</small></span></span><strong style="display:block;margin-top:12px;color:#1d4ed8;overflow-wrap:anywhere">${code?'✓ '+esc(code):'+ Assign Coupon Code'}</strong><small style="display:block;margin-top:5px;color:#64748b;overflow-wrap:anywhere">${esc(src||'Firebase profile')}${p.couponQrUrl||p.couponQrImage?' · QR uploaded':' · QR not uploaded'}</small></button>`;}).join(''):'<div style="padding:15px;color:#64748b">No active Admin profiles found in diplomaengineers-869df.</div>';
     adminsLoadedAt=Date.now();status(`${rows.length} active Admin/Founder profiles found. Founder can assign coupon codes to every active saved Admin profile.`);
     try{const cleaned=await syncAdminCouponToApprovedCourses();status(`Eligibility checked: active Founder/Admin coupons synced to ${cleaned} course(s). All other coupon codes were invalidated.`);}catch(syncErr){console.warn('Coupon eligibility cleanup could not complete:',syncErr);status('Active Admin list loaded, but coupon cleanup could not finish: '+(syncErr.message||syncErr),true);} 
    }catch(e){if(cards)cards.innerHTML='<div style="color:#b91c1c;padding:12px">Could not load profiles. Check diplomaengineers-869df Firebase read rules.</div>';status('Could not read diplomaengineers-869df records: '+(e.message||e),true);}
   })();
   try{await adminsLoadPromise;}finally{adminsLoadPromise=null;}
 }

 async function openForm(uid){if(!isFounder())return status('Only Founder can assign coupon codes.',true);const x=(window.__founderCouponAdminRows||[]).find(v=>v.uid===uid);if(!x)return; $('founderCouponTargetUid').value=uid;$('founderAdminCouponSelect').value=uid;$('founderCouponAdminName').value=nameOf(x.p,uid);$('founderCouponSlideHeading').textContent='Assign Coupon · '+nameOf(x.p,uid);$('founderCouponCodeInput').value=x.p.couponCode||'';$('founderCouponDiscountAmount').value=Number(x.p.discountAmount||30);$('founderCouponApplyCategory').value=x.p.applyCategory||'all';const sel=$('founderCouponSelectedCourse');sel.innerHTML='<option value="">Loading courses…</option>';try{const fb=getFb(),snap=await fb.get(fb.ref(window.db,'courseCatalog')),courses=snap.val()||{};sel.innerHTML='<option value="">Select a course</option>'+Object.entries(courses).filter(([id,c])=>c&&c.status!=='draft'&&c.deleted!==true).map(([id,c])=>`<option value="${esc(id)}">${esc(c.title||c.courseName||id)}</option>`).join('');sel.value=x.p.selectedCourseId||'';}catch(e){sel.innerHTML='<option value="">Could not load courses</option>';status('Could not load course list: '+(e.message||e),true);} $('founderCouponSelectedCourseWrap').style.display=$('founderCouponApplyCategory').value==='selected'?'block':'none';$('founderCouponSlide').style.display='block';$('founderCouponSlide').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});} 
 $('founderCouponApplyCategory')?.addEventListener('change',e=>{$('founderCouponSelectedCourseWrap').style.display=e.target.value==='selected'?'block':'none';});
 async function getValidFounderCouponMap(){
    const fb=getFb();if(!fb?.get||!fb?.ref||!window.db)throw Error('Firebase coupon validation SDK is unavailable.');
    const [couponSnap,accessSnap,adminsSnap,profilesSnap]=await Promise.all([
      fb.get(fb.ref(window.db,'publicAdminCoupons')),
      fb.get(fb.ref(window.db,'adminAccess')).catch(()=>null),
      fb.get(fb.ref(window.db,'admins')),
      fb.get(fb.ref(window.db,'adminProfiles')).catch(()=>null)
    ]);
    const access=accessSnap?.val()||{},adminFlags=adminsSnap?.val()||{},profiles=profilesSnap?.val()||{},valid=new Map();
    Object.entries(couponSnap.val()||{}).forEach(([key,c])=>{
      if(!c||c.active!==true||c.disabled===true)return;
      const code=String(c.code||c.couponCode||key).trim().toUpperCase();
      const owner=String(c.adminUid||c.uid||'');
      if(!code||!owner||owner.startsWith('custom_'))return;
      const isFounder=owner===FOUNDER_UID;
      const profile=profiles[owner]||{};
      const listed=!!profiles[owner] && active(profile) && profile.manualDeactivated!==true && profile.deactivationSource!=='founder';
      const accessRecord=access[owner]||{};
      const accessState=String(accessRecord.status||'active').toLowerCase();
      // A code is valid only while its owner is the Founder or an active Admin profile,
      // their access is not disabled, and the code matches their current Admin profile.
      if(!isFounder&&!listed)return;
      if(accessState==='deactivated'||accessState==='disabled'||accessRecord.enabled===false||accessRecord.disabled===true||accessRecord.deactivated===true)return;
      if(profile.active===false||profile.enabled===false||profile.disabled===true||profile.deactivated===true)return;
      const profileCode=String(profile.couponCode||'').trim().toUpperCase();
      if(!profileCode||profileCode!==code)return;
      valid.set(code,{...c,code,adminUid:owner});
    });
    return valid;
 }
 function makeCourseCoupon(code,c,course,courseId){
    const owner=String(c.adminUid||c.uid||''),amount=Math.max(1,Number(c.discountAmount)||30);
    const discountedPrice=Math.max(0,(Number(course?.price)||0)-amount);
    return {code,couponCode:code,adminUid:owner,uid:owner,adminName:c.adminName||c.name||'Admin',qrUrl:c.qrUrl||c.couponQrUrl||'',couponQrImage:c.qrUrl||c.couponQrUrl||'',price:discountedPrice,couponPrice:discountedPrice,newPrice:discountedPrice,discountPercent:0,discountType:'flat',discountAmount:amount,applyCategory:c.applyCategory||'all',selectedCourseId:c.selectedCourseId||'',adminRewardRupees:Number(c.adminRewardRupees||20),random:false,active:true,updatedAt:Date.now()};
 }
 async function syncAdminCouponToApprovedCourses(){
    const fb=getFb();if(!fb?.get||!fb?.ref||!fb?.update||!window.db)throw Error('Firebase coupon/course sync SDK is unavailable.');
    const [courseSnap,valid,publicSnap]=await Promise.all([fb.get(fb.ref(window.db,'courseCatalog')),getValidFounderCouponMap(),fb.get(fb.ref(window.db,'publicAdminCoupons'))]);
    const courses=courseSnap.val()||{},updates={},invalidUpdates={};let count=0;
    // Purge every public code that is not owned by the Founder or a currently active Admin profile.
    Object.entries(publicSnap.val()||{}).forEach(([key,c])=>{
      const code=String(c?.code||c?.couponCode||key).trim().toUpperCase();
      if(!code||valid.has(code))return;
      const marker=code.replace(/[^A-Z0-9_-]/g,'_');
      invalidUpdates[`invalidCoupons/${marker}`]={code,ownerUid:c?.adminUid||c?.uid||null,invalid:true,status:'invalid',reason:'coupon_owner_not_active_admin_or_not_currently_assigned',invalidatedAt:Date.now(),source:'admin_panel_sync'};
      updates[`publicAdminCoupons/${key}`]=null;
    });
    for(const [courseId,course] of Object.entries(courses)){
      if(!course)continue;count++;
      const list=[];
      for(const [code,c] of valid){if((c.applyCategory||'all')==='selected'&&String(c.selectedCourseId||'')!==String(courseId))continue;const item=makeCourseCoupon(code,c,course,courseId);list.push(item);updates[`courseCoupons/${courseId}/coupons/${code}`]=item;}
      // Remove every old/manual/unknown coupon so only Founder-approved active Admin codes remain.
      const old=Array.isArray(course.coupons)?course.coupons:[];
      old.forEach(x=>{const code=String(x?.code||x?.couponCode||'').trim().toUpperCase();if(code&&(!valid.has(code)||((valid.get(code)?.applyCategory||'all')==='selected'&&String(valid.get(code)?.selectedCourseId||'')!==String(courseId)))){const marker=code.replace(/[^A-Z0-9_-]/g,'_');invalidUpdates[`invalidCoupons/${marker}`]={code,ownerUid:x?.adminUid||x?.uid||null,invalid:true,status:'invalid',reason:'not_in_active_founder_admin_coupon_list',invalidatedAt:Date.now(),source:'admin_panel_sync'};updates[`courseCoupons/${courseId}/coupons/${code}`]=null;}});
      updates[`courseCatalog/${courseId}/coupons`]=list;
      updates[`courseCatalog/${courseId}/couponCodes`]=list.map(x=>x.code);
      const courseCouponSnap=await fb.get(fb.ref(window.db,`courseCoupons/${courseId}/coupons`)).catch(()=>null);
      Object.entries(courseCouponSnap?.val()||{}).forEach(([key,x])=>{const code=String(x?.code||x?.couponCode||key).trim().toUpperCase();if(!valid.has(code)||((valid.get(code)?.applyCategory||'all')==='selected'&&String(valid.get(code)?.selectedCourseId||'')!==String(courseId))){const marker=code.replace(/[^A-Z0-9_-]/g,'_');if(code)invalidUpdates[`invalidCoupons/${marker}`]={code,ownerUid:x?.adminUid||x?.uid||null,invalid:true,status:'invalid',reason:'not_in_active_founder_admin_coupon_list',invalidatedAt:Date.now(),source:'admin_panel_sync'};updates[`courseCoupons/${courseId}/coupons/${key}`]=null;}});
    }
    Object.assign(updates,invalidUpdates);
    if(Object.keys(updates).length)await fb.update(fb.ref(window.db),updates);
    return count;
 }
 async function syncAllCouponsToCourse(courseId){
    const fb=getFb();if(!fb?.get||!fb?.ref||!fb?.update||!window.db)return;
    const [courseSnap,valid]=await Promise.all([fb.get(fb.ref(window.db,'courseCatalog/'+courseId)),getValidFounderCouponMap()]);
    if(!courseSnap.exists())return;const course=courseSnap.val()||{},list=[],updates={};
    for(const [code,c] of valid){if((c.applyCategory||'all')==='selected'&&String(c.selectedCourseId||'')!==String(courseId))continue;const item=makeCourseCoupon(code,c,course,courseId);list.push(item);updates[`courseCoupons/${courseId}/coupons/${code}`]=item;}
    const old=await fb.get(fb.ref(window.db,`courseCoupons/${courseId}/coupons`)).catch(()=>null);
    Object.entries(old?.val()||{}).forEach(([key,x])=>{const code=String(x?.code||x?.couponCode||key).trim().toUpperCase();if(!valid.has(code)||((valid.get(code)?.applyCategory||'all')==='selected'&&String(valid.get(code)?.selectedCourseId||'')!==String(courseId)))updates[`courseCoupons/${courseId}/coupons/${key}`]=null;});
    updates[`courseCatalog/${courseId}/coupons`]=list;updates[`courseCatalog/${courseId}/couponCodes`]=list.map(x=>x.code);
    await fb.update(fb.ref(window.db),updates);
 }
  window.deSyncAdminCouponsToApprovedCourses=syncAllCouponsToCourse;
 async function saveCoupon(){if(!isFounder())return status('Only Founder can create or edit coupon codes.',true);const x=current();if(!x)return status('Select an active Admin card first.',true);if(String(x.uid).startsWith('custom_'))return status('Coupons can be assigned only to the Founder or an active Admin listed in /admins. Custom identities are not eligible.',true);const code=$('founderCouponCodeInput').value.trim().toUpperCase().replace(/\s+/g,'');if(!/^[A-Z0-9_-]{3,32}$/.test(code))return status('Enter a coupon code using 3–32 letters, numbers, _ or -.',true);const discountAmount=Math.floor(Number($('founderCouponDiscountAmount').value));if(!Number.isFinite(discountAmount)||discountAmount<1)return status('Enter a valid discount amount greater than ₹0.',true);const applyCategory=$('founderCouponApplyCategory').value||'all',selectedCourseId=$('founderCouponSelectedCourse').value||'';if(applyCategory==='selected'&&!selectedCourseId)return status('Please select the course for this coupon.',true);const btn=$('saveFounderAdminCoupon');btn.disabled=true;
   try{const fb=getFb();if(!fb?.get||!fb?.ref||!fb?.update||!window.db)throw Error('Firebase is not initialized yet. Wait a moment and retry.');const isCustom=String(x.uid).startsWith('custom_');const profilePath=isCustom?('adminCoupons/'+x.uid):('adminProfiles/'+x.uid);const snap=await fb.get(fb.ref(window.db,profilePath));const qr=String((snap.val()||{}).couponQrUrl||(snap.val()||{}).couponQrImage||x.p.couponQrUrl||x.p.couponQrImage||'');
     const existing={...(x.p||{}),...(snap.val()||{})};const patch={...existing,uid:x.uid,name:nameOf(x.p,x.uid),couponCode:code,couponCodeCreatedBy:FOUNDER_UID,couponCreatedAt:existing.couponCreatedAt||Date.now(),couponCodeUpdatedAt:Date.now(),couponQrUrl:qr,couponQrImage:qr,couponQrUpdatedAt:qr?Date.now():(existing.couponQrUpdatedAt||0),isCustomCouponIdentity:isCustom,discountPercent:0,discountType:"flat",discountAmount,applyCategory,selectedCourseId:applyCategory==='selected'?selectedCourseId:'',adminRewardRupees:20,active:true};await fb.set(fb.ref(window.db,profilePath),patch);if(fb.set){await fb.set(fb.ref(window.db,'publicAdminCoupons/'+code),{code,adminUid:x.uid,adminName:nameOf(x.p,x.uid),qrUrl:qr,active:true,discountPercent:0,discountType:'flat',discountAmount,applyCategory,selectedCourseId:applyCategory==='selected'?selectedCourseId:'',adminRewardRupees:20,updatedAt:Date.now(),isCustomCouponIdentity:isCustom});}const synced=await syncAdminCouponToApprovedCourses();status(`Saved ${code} for ${nameOf(x.p,x.uid)}. Automatically attached active admin coupons to ${synced} course(s).`);await loadAdmins();$('founderCouponTargetUid').value=x.uid;openForm(x.uid);
   }catch(e){status('Save failed: '+(e.message||e)+'. Check Founder write rules on adminProfiles and Cloudinary upload preset.',true);}finally{btn.disabled=false;}}
 function addToCourse(){if(!isFounder())return status('Only Founder can attach Admin coupons to a course.',true);const x=current();if(!x)return status('Select an Admin card first.',true);const code=String(x.p.couponCode||'').trim().toUpperCase();if(!code)return status('Save a coupon code for this Admin first.',true);const box=$('courseCouponsEditor');if(!box)return status('Course coupon slider is not available.',true);let card=[...box.querySelectorAll('[data-coupon-option]')].find(el=>String(el.getAttribute('data-coupon-option')||'').toUpperCase()===code);if(!card){const saved=Array.isArray(window.__deSavedCourseCoupons)?window.__deSavedCourseCoupons:[];if(!saved.some(c=>String(c.code||c.couponCode||'').toUpperCase()===code)){saved.push({code,name:nameOf(x.p,x.uid),adminName:nameOf(x.p,x.uid),uid:x.uid,adminUid:x.uid,qrUrl:x.p.couponQrUrl||x.p.couponQrImage||'',discountPercent:Number(x.p.discountPercent||20),reward:Number(x.p.adminRewardRupees||20),price:''});window.__deSavedCourseCoupons=saved;}window.__renderCourseCouponOptions?.();card=[...box.querySelectorAll('[data-coupon-option]')].find(el=>String(el.getAttribute('data-coupon-option')||'').toUpperCase()===code);}if(!card)return status('Coupon saved, but it could not be displayed. Refresh the coupon list and try again.',true);const check=card.querySelector('[data-coupon-select]');if(check&&!check.checked){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));}box.scrollTo({left:Math.max(0,card.offsetLeft-(box.clientWidth-card.offsetWidth)/2),behavior:'auto'});status('Selected '+code+' ('+nameOf(x.p,x.uid)+') in the horizontal course coupon slider. Set its course price, then save the course.');}
 $('createCustomCouponIdentity')?.addEventListener('click',()=>status('Only the Founder and active Admins listed in /admins can receive valid coupons.',true));
 $('saveCustomCouponIdentity')?.addEventListener('click',()=>{if(!isFounder())return status('Only Founder can create coupon identities.',true);const name=$('customCouponIdentityName')?.value.trim();if(!name)return status('Enter a name first.',true);const uid='custom_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);const p={name,uid,couponCode:'',active:true,isCustomCouponIdentity:true,createdAt:Date.now()};const rows=window.__founderCouponAdminRows||[];rows.push({uid,p,sources:['manual/custom identity'],days:null,code:''});window.__founderCouponAdminRows=rows;const cards=$('founderAdminCouponCards');if(cards){const card=document.createElement('button');card.type='button';card.setAttribute('data-founder-admin-card',uid);card.style.cssText='flex:0 0 255px;min-width:255px;text-align:left;scroll-snap-align:start;border:1px solid #dbeafe;border-radius:15px;padding:14px;background:#fff;cursor:pointer';card.innerHTML='<b>'+esc(name)+'</b><small style="display:block;color:#64748b;margin-top:5px">Custom coupon identity · not a login</small><strong style="display:block;color:#1d4ed8;margin-top:10px">＋ Assign Coupon Code</strong>';cards.appendChild(card);} $('founderCouponTargetUid').value=uid;$('founderCouponAdminSelect').value=uid;$('founderCouponAdminName').value=name;$('founderCouponSlideHeading').textContent='Assign Coupon · '+name;$('founderCouponCodeInput').value='';$('founderCouponSlide').style.display='block';$('customCouponIdentityForm').style.display='none';$('founderCouponSlide').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});status('Custom coupon identity created in this session. Save Coupon to Firebase to persist it.');});
 async function deleteFounderCoupon(){
   if(!isFounder())return status('Only Founder can delete coupon codes.',true);
   const x=current();if(!x)return status('Select an Admin card first.',true);
   const code=String($('founderCouponCodeInput')?.value||x.p.couponCode||x.p.code||'').trim().toUpperCase();
   if(!code)return status('No saved coupon code is assigned to this entry.',true);
   if(!confirm(`Delete coupon ${code} for ${nameOf(x.p,x.uid)}? It will be invalidated and removed from saved course coupon references.`))return;
   const btn=$('deleteFounderAdminCoupon');if(btn)btn.disabled=true;
   try{
     const fb=getFb();if(!fb?.ref||!fb?.get||!fb?.set||!window.db)throw Error('Firebase SDK/database is not initialized. Please reload the Admin Panel and retry.');
     const uid=String(x.uid||'');const isCustom=uid.startsWith('custom_');
     const marker=code.replace(/[^A-Z0-9_-]/g,'_');
     await fb.set(fb.ref(window.db,'invalidCoupons/'+marker),{code,ownerUid:uid||null,invalid:true,status:'invalid',reason:'founder_deleted_coupon',invalidatedAt:Date.now(),source:'admin_panel'});
     const jobs=[fb.set(fb.ref(window.db,'publicAdminCoupons/'+code),null),fb.set(fb.ref(window.db,'publicAdminCoupons/'+marker),null),fb.set(fb.ref(window.db,'adminCoupons/'+uid),null)];
     if(!isCustom)jobs.push(fb.update(fb.ref(window.db,'adminProfiles/'+uid),{couponCode:null,couponQrUrl:null,couponQrImage:null,couponDisabled:true,couponDisabledAt:Date.now()}));
     await Promise.all(jobs);
     for(const root of ['courseCatalog','courseCoupons']){
       try{const snap=await fb.get(fb.ref(window.db,root));if(!snap.exists())continue;const updates={};
         function walk(v,path){if(!v||typeof v!=='object')return;for(const [k,val] of Object.entries(v)){const valCode=String(val?.code||val?.couponCode||val?.coupon|| (typeof val==='string'?val:'')||'').trim().toUpperCase();const owner=String(val?.adminUid||val?.ownerUid||val?.uid||val?.createdBy||'');const couponish=/coupon/i.test(path+'/'+k)||!!(val&&typeof val==='object'&&(val.code||val.couponCode||val.coupon));if((couponish&&(valCode===code||owner===uid))||(typeof val==='string'&&val.trim().toUpperCase()===code)){updates[path+'/'+k]=null;}else if(val&&typeof val==='object')walk(val,path+'/'+k);}}
         walk(snap.val(),root);if(Object.keys(updates).length)await fb.update(fb.ref(window.db),updates);
       }catch(err){console.warn('Could not clean course coupon references under '+root,err);}
     }
     if(Array.isArray(window.__deSavedCourseCoupons))window.__deSavedCourseCoupons=window.__deSavedCourseCoupons.filter(c=>String(c.code||c.couponCode||'').trim().toUpperCase()!==code);
     window.__renderCourseCouponOptions?.();$('founderCouponCodeInput').value='';status(`Coupon ${code} deleted and marked invalid. Refreshing list…`);await loadAdmins(true);
   }catch(e){status('Coupon delete failed: '+(e.code?e.code+' — ':'')+(e.message||e)+'. If the error says PERMISSION_DENIED, check Founder write access for the exact path shown in the error.',true);}
   finally{if(btn)btn.disabled=false;}
 }
 $('deleteFounderAdminCoupon')?.addEventListener('click',deleteFounderCoupon);
 $('refreshFounderAdminCoupons')?.addEventListener('click',()=>loadAdmins(true));$('founderCouponSlideClose')?.addEventListener('click',()=>{$('founderCouponSlide').style.display='none';});$('saveFounderAdminCoupon')?.addEventListener('click',saveCoupon);$('addSavedFounderCouponToCourse')?.addEventListener('click',addToCourse);
 document.addEventListener('click',e=>{const card=e.target.closest('[data-founder-admin-card]');if(card)openForm(card.getAttribute('data-founder-admin-card'));if(e.target.closest('[data-course-tab="create"]'))setTimeout(loadAdmins,120);});
 if(isFounder())setTimeout(()=>loadAdmins(true),250);else box.style.display='none';window.addEventListener('load',()=>{if(isFounder())loadAdmins(false);});window.addEventListener('adminProfileUpdated',()=>{if(isFounder())loadAdmins(true);});
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-016.js */

(()=>{
 const F='KirLkZUGXoZf0cXHkuCZ4Mfnxam2', APP='https://diplomaengineers.vercel.app', DOWNLOAD='https://diplomaengineers.vercel.app/downloadapp.html';
 const $=id=>document.getElementById(id); let own={code:'',name:'',uid:'',qr:''};
 function ensureModal(){
  if($('deCouponShareModal'))return;
  const m=document.createElement('div');m.id='deCouponShareModal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','deCouponModalTitle');
  m.innerHTML=`<div class="de-coupon-modal-card"><div class="de-coupon-modal-top"><div><small style="display:block;color:#2563eb;font-weight:900;letter-spacing:.08em">DIPLOMA ENGINEERS · STUDENT DISCOUNT</small><h2 id="deCouponModalTitle" style="margin:5px 0 0;font-size:21px;color:#0f172a">अपना कूपन शेयर करें 🎓</h2></div><button type="button" class="de-coupon-modal-close" id="deCouponModalClose" aria-label="Close">×</button></div><div class="de-coupon-modal-code" id="deCouponModalCode"></div><div class="de-coupon-modal-message" id="deCouponModalMessage"></div><div class="de-coupon-share-actions"><button type="button" id="deCouponCopyCode"><i class="fa-regular fa-copy"></i> सिर्फ कूपन कोड कॉपी करें</button><button type="button" id="deCouponCopyMessage"><i class="fa-solid fa-copy"></i> पूरा मैसेज कॉपी करें</button><button type="button" id="deCouponShareNow"><i class="fa-solid fa-share-nodes"></i> शेयर करें</button><a id="deCouponWhatsApp" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a><a id="deCouponTelegram" target="_blank" rel="noopener"><i class="fa-brands fa-telegram"></i> Telegram</a></div><p style="margin:12px 0 0;color:#64748b;font-size:11px;line-height:1.5">कोड अकेले कॉपी करें या पूरा प्रचार संदेश कॉपी/शेयर करके स्टूडेंट्स तक पहुँचाएँ।</p></div>`;
  document.body.appendChild(m);$('deCouponModalClose').onclick=()=>m.classList.remove('show');m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('show')});document.addEventListener('keydown',e=>{if(e.key==='Escape')m.classList.remove('show')});$('deCouponShareNow').onclick=share;$('deCouponCopyMessage').onclick=copyMessage;$('deCouponCopyCode').onclick=copyOnlyCode;
 }
 function message(){return `🎓 Diploma Engineers पर पढ़ाई अब और किफायती! 📚\n\nअपने डिप्लोमा कोर्स की तैयारी करें Notes, वीडियो लेक्चर और स्टडी मटेरियल के साथ।\n\n🎁 मेरा कूपन कोड: ${own.code}\nइस कूपन कोड का इस्तेमाल करके Diploma Engineers पर Courses Batches खरीदें और पाएँ पूरे 20% की छूट!\n\n📲 अभी ऐप डाउनलोड करें, अपना कूपन कोड इस्तेमाल करें और अपने कोर्स को कम कीमत में खरीदें। कम खर्च में बेहतर तैयारी करें और अपनी पढ़ाई को नई उड़ान दें! 🚀\n\nऐप डाउनलोड करें: ${DOWNLOAD}\nवेबसाइट: ${APP}`;}
 function ensureYourUsersPage(){
  let page=$("deYourCodeUsersPage");if(page)return page;
  page=document.createElement("section");page.id="deYourCodeUsersPage";
  page.style.cssText="display:none;position:fixed;inset:0;z-index:100000;background:#f8fafc;overflow:auto;padding:clamp(12px,3vw,28px);-webkit-overflow-scrolling:touch;";
  page.innerHTML=`<div style="max-width:1050px;margin:0 auto;padding-bottom:28px">
   <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px"><button type="button" id="deYourCodeUsersBack" class="course-builder-btn secondary"><i class="fa-solid fa-arrow-left"></i> Back</button><div style="flex:1;min-width:170px"><h2 style="margin:0;color:#0f172a">Your Code Users</h2><p style="margin:4px 0 0;color:#64748b">केवल आपके कूपन कोड का इस्तेमाल करने वाले स्टूडेंट्स</p></div><button type="button" id="deYourCodeUsersRefresh" class="course-builder-btn primary"><i class="fa-solid fa-rotate"></i> Refresh</button></div>
   <div style="padding:15px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:16px;margin-bottom:12px"><small style="color:#64748b;font-weight:800">YOUR COUPON CODE</small><div id="deYourCodeUsersCode" style="font-size:25px;font-weight:900;color:#1d4ed8;margin-top:4px">—</div><div id="deYourCodeUsersCount" style="color:#475569;margin-top:4px">स्टूडेंट्स लोड हो रहे हैं…</div><div id="deYourCodeUsersReward" style="font-size:18px;font-weight:900;color:#15803d;margin-top:8px">कुल रिवॉर्ड: ₹0</div><small style="display:block;color:#64748b;margin-top:4px">प्रति योग्य कूपन उपयोग पर ₹20 के हिसाब से गणना।</small><button type="button" id="deYourCodeWithdraw" class="course-builder-btn primary" style="margin-top:12px"><i class="fa-solid fa-wallet"></i> Withdraw</button></div>
   <div id="deYourCodeUsersList" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px"><div style="padding:20px;background:#fff;border-radius:14px;color:#64748b">Loading student list…</div></div>
   <div id="deYourCodeWithdrawModal" style="display:none;position:fixed;inset:0;z-index:100001;background:#0f172a99;padding:16px;align-items:center;justify-content:center"><div style="width:min(480px,100%);background:#fff;border-radius:20px;padding:22px;box-shadow:0 20px 60px #0003"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3 style="margin:0;color:#0f172a">Coupon Reward Withdrawal</h3><button type="button" id="deYourCodeWithdrawClose" aria-label="Close" style="border:0;background:#f1f5f9;border-radius:10px;padding:8px 12px;font-size:18px">×</button></div><div style="margin:16px 0;padding:15px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:14px"><div style="font-size:14px;color:#166534">आपका अनुमानित कुल रिवॉर्ड</div><b id="deYourCodeWithdrawAmount" style="font-size:28px;color:#15803d">₹0</b></div><p style="line-height:1.7;color:#334155">आप इस रिवॉर्ड की राशि <b>एक वर्ष बाद</b> निकाल सकते हैं। Withdrawal से पहले लागू नियम और शर्तें पढ़ें।</p><button type="button" id="deYourCodeReadPolicy" class="course-builder-btn secondary" style="width:100%;margin-top:6px"><i class="fa-solid fa-file-lines"></i> Read Policy</button><p style="font-size:12px;color:#64748b;margin-bottom:0">Policy खोलने के लिए <b>campus-admin-withdrawal-money.html</b> पेज इस्तेमाल होगा।</p></div></div>
  </div>`;
  document.body.appendChild(page);
  $("deYourCodeUsersBack").addEventListener("click",()=>page.style.display="none");
  $("deYourCodeUsersRefresh").addEventListener("click",loadYourCodeUsers);
  const modal=$("deYourCodeWithdrawModal");
  $("deYourCodeWithdraw").addEventListener("click",()=>{$("deYourCodeWithdrawAmount").textContent=$("deYourCodeUsersReward").textContent.replace("कुल रिवॉर्ड: ","");modal.style.display="flex";});
  $("deYourCodeWithdrawClose").addEventListener("click",()=>modal.style.display="none");
  modal.addEventListener("click",e=>{if(e.target===modal)modal.style.display="none";});
  $("deYourCodeReadPolicy").addEventListener("click",()=>{window.location.href=new URL("campus-admin-withdrawal-money.html",window.location.href).href;});
  return page;
 }
 function escUser(v){return String(v??"-").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[c]));}
 function firstUserValue(obj,keys,fallback="-"){for(const k of keys){const v=obj?.[k];if(v!==undefined&&v!==null&&String(v).trim()!=="")return v;}return fallback;}
 function userDate(v){if(!v)return "-";let n=typeof v==="number"?v:Date.parse(v);if(!Number.isFinite(n))return String(v);if(n<1e12)n*=1000;return new Date(n).toLocaleString();}
 async function loadYourCodeUsers(){
  const page=ensureYourUsersPage(),list=$("deYourCodeUsersList"),count=$("deYourCodeUsersCount");
  page.style.display="block";
  const code=String(own.code||"").trim().toUpperCase();
  $("deYourCodeUsersCode").textContent=code||"Not assigned";
  if(!code){count.textContent="Founder ने अभी आपका Coupon Code assign नहीं किया है।";list.innerHTML="";return;}
  list.innerHTML='<div style="padding:20px;background:#fff;border-radius:14px;color:#64748b">Loading student list…</div>';

  try{
   const purchaseDb=window.studentDb;
   const purchaseAuth=window.studentAuth;
   const purchaseFirebase=window.__adminFirebaseMain||window.__couponFirebase;

   if(!purchaseDb) throw new Error("Student purchase database initialize नहीं हुआ।");
   if(!purchaseAuth?.currentUser) throw new Error("Student Purchase Firebase में login नहीं है। Logout करके दोबारा login करें।");
   if(!purchaseFirebase?.get||!purchaseFirebase?.ref) throw new Error("Firebase reader initialize नहीं हुआ। Page refresh करके दोबारा कोशिश करें।");

   const secondaryUser=purchaseAuth.currentUser;
   // Always use a freshly refreshed token for the separate Student Purchase project.
   await secondaryUser.getIdToken(true);
   const secondaryUid=String(secondaryUser.uid||"");
   const secondaryEmail=String(secondaryUser.email||"").trim().toLowerCase();

   // Check the current secondary-project UID's explicit admin grant before reading
   // the collection. The admin's main-project UID is NOT interchangeable with this UID.
   let adminGrant=null,accessGrant=null;
   try{
    const a=await purchaseFirebase.get(purchaseFirebase.ref(purchaseDb,"admins/"+secondaryUid));
    adminGrant=a.exists()?a.val():null;
   }catch(_){}
   try{
    const a=await purchaseFirebase.get(purchaseFirebase.ref(purchaseDb,"adminAccess/"+secondaryUid));
    accessGrant=a.exists()?a.val():null;
   }catch(_){}

   const activeByAdmins=adminGrant===true || adminGrant?.active===true;
   const activeByAccess=!!(accessGrant && accessGrant.enabled===true && accessGrant.status!=="deactivated" && accessGrant.disabled!==true);
   const isPurchaseFounder=secondaryUid==="KirLkZUGXoZf0cXHkuCZ4Mfnxam2" || secondaryEmail==="astar22072006@gmail.com";

   let snap;
   try{
    snap=await purchaseFirebase.get(purchaseFirebase.ref(purchaseDb,"utrPurchases"));
   }catch(readError){
    if(readError?.code==="PERMISSION_DENIED" || String(readError?.message||"").toLowerCase().includes("permission")){
     const grantState=(isPurchaseFounder||activeByAdmins||activeByAccess)
       ?"UID grant exists, but published /utrPurchases rules are not allowing the read."
       :"This Admin का Student Purchase Firebase UID अभी authorize नहीं है.";
     throw new Error(
      "PERMISSION_DENIED — "+grantState+
      "\nStudent Firebase UID: "+secondaryUid+
      "\nEmail: "+(secondaryEmail||"not available")+
      "\n\nFirebase Console → diploma-app-9a378 → Realtime Database → Data में /admins/"+secondaryUid+" को true करें; या /adminAccess/"+secondaryUid+" में {\"uid\":\""+secondaryUid+"\",\"email\":\""+secondaryEmail+"\",\"enabled\":true,\"status\":\"active\",\"role\":\"admin\"} Founder द्वारा add करें। फिर नीचे दिए Rules publish करें और Refresh करें।"
     );
    }
    throw readError;
   }

   const root=snap.exists()?snap.val()||{}:{};
   const rows=[];
   Object.entries(root).forEach(([key,val])=>{
    if(!val||typeof val!=="object")return;
    // Flat layout: /utrPurchases/{purchaseId}
    if(typeof val.uid==="string"&&(val.courseId||val.purchaseId||val.utr)){
     rows.push({...val,_key:key,_layout:"flat"});
     return;
    }
    // Legacy nested layout: /utrPurchases/{uid}/{courseId}/{purchaseId}
    Object.entries(val).forEach(([courseId,courseVal])=>{
     if(!courseVal||typeof courseVal!=="object")return;
     Object.entries(courseVal).forEach(([purchaseKey,d])=>{
      if(d&&typeof d==="object")rows.push({...d,uid:d.uid||key,courseId:d.courseId||courseId,_key:purchaseKey,_layout:"nested"});
     });
    });
   });

   const couponOf=r=>String(
    r.couponCode||r.usedCouponCode||r.appliedCouponCode||
    (typeof r.coupon==="object"?(r.coupon.code||r.coupon.couponCode):r.coupon)||
    r.coupon_code||r.discountCouponCode||""
   ).trim().toUpperCase();

   const uses=rows.filter(r=>couponOf(r)===code)
    .sort((a,b)=>(Number(b.submittedAt||b.createdAt||b.timestamp||b.approvedAt)||0)-(Number(a.submittedAt||a.createdAt||a.timestamp||a.approvedAt)||0));

   const reward=uses.length*20;
   count.textContent=`${uses.length} coupon use${uses.length===1?"":"s"} found for ${code}`;
   $("deYourCodeUsersReward").textContent=`कुल रिवॉर्ड: ₹${reward}`;
   $("deYourCodeWithdrawAmount").textContent=`₹${reward}`;

   list.innerHTML=uses.length?uses.map((r,i)=>{
    const name=firstUserValue(r,["name","fullName","studentName","displayName"],"Student"),
     branch=firstUserValue(r,["branch","courseBranch","studentBranch"]),
     mobile=firstUserValue(r,["mobile","mobileNumber","phone","phoneNumber"]),
     email=firstUserValue(r,["email","studentEmail"]),
     course=firstUserValue(r,["courseName","courseTitle","courseId","batchName"]),
     photo=firstUserValue(r,["profilePhoto","profilePhotoURL","photoURL","photoUrl","avatar","imageUrl","profileImage"],""),
     original=firstUserValue(r,["originalPrice","courseOriginalPrice","mrp","listPrice","priceBeforeDiscount"],"-"),
     paid=firstUserValue(r,["paidAmount","amountPaid","finalAmount","discountedPrice","amount","totalAmount"],"-"),
     discount=firstUserValue(r,["discountAmount","couponDiscount","discount"],"-"),
     status=firstUserValue(r,["paymentStatus","status"],"pending"),
     date=firstUserValue(r,["approvedAt","purchaseDate","submittedAt","createdAt","timestamp"],"");
    const originalText=original==="-"?"-":String(original).startsWith("₹")?original:"₹"+original,
     paidText=paid==="-"?"-":String(paid).startsWith("₹")?paid:"₹"+paid,
     photoHtml=photo&&/^https?:|^data:image\//i.test(String(photo))?`<img src="${escUser(photo)}" alt="${escUser(name)} profile photo" loading="lazy" style="width:52px;height:52px;object-fit:cover;border-radius:50%;border:2px solid #dbeafe" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:"";
    return `<article style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px;box-shadow:0 5px 18px #0f172a08;min-width:0"><button type="button" class="deCouponStudentToggle" aria-expanded="false" data-user-index="${i}" style="display:flex;align-items:center;gap:11px;width:100%;text-align:left;border:0;background:transparent;padding:0;cursor:pointer;color:inherit"><span style="position:relative;width:52px;height:52px;flex:none">${photoHtml}<span style="${photoHtml?"display:none;":"display:grid;"}width:52px;height:52px;border-radius:50%;place-items:center;background:#dbeafe;color:#1d4ed8;font-weight:900">${escUser(String(name).trim().charAt(0).toUpperCase()||"S")}</span></span><span style="flex:1;min-width:0"><b style="display:block;color:#0f172a;overflow-wrap:anywhere">${escUser(name)}</b><small style="display:block;color:#64748b">${escUser(branch)}</small><small style="display:block;color:#2563eb;margin-top:3px">Tap to view full details</small></span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button><div class="deCouponStudentDetails" hidden style="border-top:1px solid #e2e8f0;margin-top:13px;padding-top:12px"><div style="display:grid;gap:8px;font-size:13px;color:#334155"><div><b>Name:</b> ${escUser(name)}</div><div><b>Mobile:</b> ${escUser(mobile)}</div><div><b>Email:</b> ${escUser(email)}</div><div><b>Branch:</b> ${escUser(branch)}</div><div><b>Course / Batch:</b> ${escUser(course)}</div><div><b>Original Price:</b> ${escUser(originalText)}</div><div><b>Coupon Code:</b> ${escUser(code)}</div><div><b>Discount:</b> ${escUser(discount==="-"?"₹30 (coupon benefit)":discount)}</div><div><b>Paid After Coupon:</b> ${escUser(paidText)}</div><div><b>Payment Status:</b> ${escUser(status)}</div><div><b>Purchase Date:</b> ${escUser(userDate(date))}</div><div><b>Reward for this use:</b> ₹20</div></div></div></article>`;
   }).join(""):'<div style="grid-column:1/-1;padding:26px;text-align:center;background:#fff;border:1px dashed #cbd5e1;border-radius:16px;color:#64748b"><i class="fa-solid fa-users" style="font-size:26px;display:block;margin-bottom:10px"></i><b>अभी आपके कोड से कोई स्टूडेंट नहीं मिला।</b><div style="font-size:12px;margin-top:6px">यहाँ केवल वही purchase records दिखेंगे जिनमें आपका exact coupon code सेव है।</div></div>';

   list.querySelectorAll(".deCouponStudentToggle").forEach(btn=>btn.addEventListener("click",()=>{
    const details=btn.parentElement.querySelector(".deCouponStudentDetails");
    const open=btn.getAttribute("aria-expanded")==="true";
    btn.setAttribute("aria-expanded",String(!open));details.hidden=open;
    const icon=btn.querySelector("i");if(icon)icon.className=open?"fa-solid fa-chevron-down":"fa-solid fa-chevron-up";
   }));
  }catch(e){
   count.textContent="Student list load नहीं हो सकी";
   list.innerHTML=`<div style="grid-column:1/-1;padding:18px;background:#fef2f2;color:#b91c1c;border-radius:14px;white-space:pre-wrap">${escUser(e.message||e)}<p style="font-size:12px;color:#64748b">यह पेज diploma-app-9a378 के Student Purchase Firebase से डेटा पढ़ता है। Main Firebase UID और Student Purchase Firebase UID अलग हो सकते हैं।</p></div>`;
  }
 }
 function showCard(){ensureModal();$('deCouponModalCode').textContent=own.code;$('deCouponModalMessage').innerHTML='<b style="font-size:16px;color:#1d4ed8">🎓 Diploma Engineers पर पढ़ाई अब और किफायती!</b><br><br>अपने डिप्लोमा कोर्स की तैयारी करें <b>Notes, वीडियो लेक्चर और स्टडी मटेरियल</b> के साथ।<br><br>🎁 इस कूपन कोड से Diploma Engineers पर Courses Batches खरीदने पर पाएँ <b style="color:#15803d">20% की छूट</b>।<br><br>📲 <b>अभी ऐप डाउनलोड करें</b>, कूपन कोड इस्तेमाल करें और अपना कोर्स कम कीमत में खरीदें। कम खर्च में बेहतर तैयारी करें और अपनी पढ़ाई को नई उड़ान दें! 🚀<br><br><a href="'+DOWNLOAD+'" target="_blank" rel="noopener" style="color:#2563eb;font-weight:800">ऐप डाउनलोड करें</a><br><span style="font-size:12px;color:#64748b">20% छूट Courses Batches पर लागू होगी जहाँ यह कूपन स्वीकार किया जाता है।</span>';$('deCouponWhatsApp').href='https://wa.me/?text='+encodeURIComponent(message());$('deCouponTelegram').href='https://t.me/share/url?url='+encodeURIComponent(DOWNLOAD)+'&text='+encodeURIComponent(message());$('deCouponShareModal').classList.add('show');}
 async function copyText(text,button,success){try{await navigator.clipboard.writeText(text);if(button){const old=button.innerHTML;button.innerHTML='<i class="fa-solid fa-check"></i> '+success;setTimeout(()=>{if(button.isConnected)button.innerHTML=old},1800);}}catch(e){window.prompt('कॉपी करने के लिए टेक्स्ट चुनें:',text);}}
 async function copyMessage(){await copyText(message(),$('deCouponCopyMessage'),'पूरा मैसेज कॉपी हो गया');}
 async function copyOnlyCode(){await copyText(own.code,$('deCouponCopyCode'),'कूपन कोड कॉपी हो गया');}
 async function share(){const text=message();if(navigator.share){try{await navigator.share({title:'Diploma Engineers - 20% Student Discount',text,url:DOWNLOAD});return;}catch(e){if(e?.name==='AbortError')return;}}window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');}
 async function load(){const u=window.auth?.currentUser;if(!u)return;const w=$('deAdminOwnCouponWidget');if(!w)return;try{const fb=window.__adminFirebaseMain;if(!fb?.get||!fb?.ref||!window.db)return;let p={};for(const path of ['adminProfiles/'+u.uid,'teamProfiles/'+u.uid,'certificateProfiles/'+u.uid,'publicTeamProfiles/'+u.uid]){try{const snap=await fb.get(fb.ref(window.db,path));if(snap.exists()){p={...p,...(snap.val()||{})};if(p.couponCode||p.couponQrUrl||p.couponQrImage)break;}}catch(_){}}
   if(u.uid===F){w.style.display='none';return;}
   let code=String(p.couponCode||p.code||'').trim().toUpperCase();
   if(!code){try{const snap=await fb.get(fb.ref(window.db,'publicAdminCoupons'));if(snap.exists())Object.entries(snap.val()||{}).some(([k,v])=>{if(String(v?.adminUid||v?.uid||'')===u.uid){code=String(v?.code||v?.couponCode||k).trim().toUpperCase();p={...p,...v};return true;}return false;});}catch(_){}}
   own={code,name:String(p.name||p.displayName||p.profileName||u.displayName||'Diploma Engineers Admin'),uid:u.uid,qr:String(p.couponQrUrl||p.couponQrImage||p.qrUrl||'')};
   // Put the coupon card at the top of the signed-in admin homepage, directly below the welcome/ranking hero.
   const home=document.querySelector('#homePage, #adminHome, .home-shell');const hero=home?.querySelector('.home-hero');if(hero&&w.parentElement!==hero.parentElement)hero.insertAdjacentElement('afterend',w);else if(hero&&w.previousElementSibling!==hero)hero.insertAdjacentElement('afterend',w);
   w.style.display='block';$('deAdminOwnCouponCode').textContent=own.code||'अभी कूपन असाइन नहीं हुआ';$('deAdminOwnCouponNote').textContent=own.code?'यह आपका Founder द्वारा दिया गया कूपन है। इसे स्टूडेंट्स के साथ शेयर करें।':'Founder से अपना Coupon Code असाइन करवाएँ।';$('deAdminCouponBenefit').innerHTML='Diploma Engineers पर Courses Batches खरीदने पर स्टूडेंट्स को <b style="color:#15803d">20% छूट</b> मिलेगी। अभी ऐप डाउनलोड करें और कूपन कोड स्टूडेंट्स के साथ शेयर करें!';const wrap=$('deAdminOwnCouponQrWrap');if(wrap)wrap.style.display='none';const enabled=!!own.code;$('deAdminCouponCopy')?.toggleAttribute('disabled',!enabled);$('deAdminCouponShare')?.toggleAttribute('disabled',!enabled);ensureModal();
  }catch(e){console.warn('Admin coupon widget:',e.message||e);}}
 async function copy(){if(!own.code){alert('Founder has not assigned your coupon code yet.');return;}showCard();}
 $('deAdminCouponCopy')?.addEventListener('click',copy);$('deAdminCouponShare')?.addEventListener('click',()=>{showCard();});$('deAdminYourCodeUsers')?.addEventListener('click',loadYourCodeUsers);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('deYourCodeUsersPage'))$('deYourCodeUsersPage').style.display='none';});
 window.addEventListener('load',()=>setTimeout(load,900));document.addEventListener('click',e=>{if(e.target.closest('#loginBtn'))setTimeout(load,900);});window.addEventListener('adminProfileUpdated',load);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-017.js */

(function(){
 const FOUNDER='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
 function founder(){try{return window.auth?.currentUser?.uid===FOUNDER || window.auth?.currentUser?.email?.toLowerCase()==='astar22072006@gmail.com';}catch(_){return false;}}
 function setup(){
  const manager=document.getElementById('founderAdminCouponManager');
  const courseBuilder=document.getElementById('courseBuilder');
  if(!manager||!courseBuilder||document.getElementById('deStandaloneCouponManagement'))return;
  const section=document.createElement('section'); section.id='deStandaloneCouponManagement';
  section.style.cssText='margin:0 0 20px;padding:clamp(16px,3vw,26px);border:1px solid #bfdbfe;border-radius:20px;background:#fff;box-shadow:0 10px 30px rgba(37,99,235,.07)';
  section.innerHTML='<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><span style="display:inline-flex;padding:7px 11px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-weight:800;font-size:11px">FOUNDER ONLY</span><h2 style="margin:12px 0 5px;color:#0f172a">Admin Coupon Management</h2><p style="margin:0;color:#64748b;line-height:1.6">Create or update coupon codes here. Active Admins are shown as sliding cards. Only Founder can save codes. Only the Founder and currently active Admins listed in /admins can receive coupons. Any other, deleted, inactive or unassigned coupon is invalid. Valid codes are attached to all courses with a flat ₹30 discount.</p></div><button type="button" id="deOpenCouponManager" class="course-builder-btn secondary"><i class="fa-solid fa-ticket"></i> Manage Coupons</button></div><div id="deCouponManagerMount" style="margin-top:14px"></div>';
  courseBuilder.parentNode.insertBefore(section,courseBuilder);
  document.getElementById('deCouponManagerMount').appendChild(manager);
  manager.style.display='block';
  // Coupon creation is separate from course creation; keep its existing row-add button hidden as an internal helper.
  const addBtn=document.getElementById('courseAddCouponBtn'); if(addBtn){addBtn.style.display='none';addBtn.setAttribute('aria-hidden','true');}
  const oldUsage=document.getElementById('adminPersonalCouponDashboard'); if(oldUsage)oldUsage.remove();
  const header=manager.querySelector('div[style*="font-weight:800"]'); if(header)header.innerHTML='<i class="fa-solid fa-users-gear"></i> Active Admins — Founder Coupon Control';
  const intro=manager.querySelector('p'); if(intro)intro.textContent='Tap an eligible active Admin card to open the sliding form. Create or update the Admin coupon code here. This is separate from Course Creation.';
  const attachBtn=document.getElementById('addSavedFounderCouponToCourse'); if(attachBtn)attachBtn.textContent='Add Saved Coupon to Course';
  document.getElementById('deOpenCouponManager').addEventListener('click',()=>{manager.style.display=manager.style.display==='none'?'block':'block';manager.scrollIntoView({behavior:'smooth',block:'start'});});
  // In Course Creation show only saved-code attachment area; no code-creation inputs there.
  const couponBox=document.getElementById('courseCouponsEditor'); if(couponBox){const parent=couponBox.parentElement; if(parent){const note=document.createElement('p');note.textContent='All active Founder-created Admin coupons are automatically attached to every course. Each coupon gives ₹30 off.';note.style.cssText='font-size:12px;color:#64748b;margin:10px 0';parent.insertBefore(note,couponBox);}}
  // Hide personal self-service QR editor from non-Founder admin pages if present; only Founder creates codes/QRs.
  const ownWidget=document.getElementById('adminPersonalCouponDashboard');if(ownWidget)ownWidget.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(setup,80));else setTimeout(setup,80);
 window.addEventListener('load',()=>setTimeout(setup,300));
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-018.js */

(function(){
 const $=id=>document.getElementById(id);
 const FOUNDER='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
 function fb(){return window.firebaseDatabaseApi||window.firebaseDBApi||window.dbApi||window.firebase?.databaseApi||window;}
 function dbref(api,path){if(!window.db)throw Error('Firebase database is not initialized.');return api.ref(window.db,path);}
 function isFounder(){return !!(window.auth?.currentUser&&window.auth.currentUser.uid===FOUNDER) || !!(window.courseAuth?.currentUser&&window.courseAuth.currentUser.uid===FOUNDER);}
 function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 async function load(){
  const sel=$('deExistingCouponSelect'),status=$('deExistingCouponStatus');if(!sel)return;
  sel.innerHTML='<option value="">Loading saved coupon codes…</option>';
  try{
   let api=null;
   // Reuse the Firebase compat/modular helpers exposed by the existing admin page.
   if(typeof window.getDatabaseApi==='function') api=window.getDatabaseApi();
   if(!api && window.__couponFirebase) api=window.__couponFirebase;
   if(!api && window.firebaseDatabaseApi) api=window.firebaseDatabaseApi;
   if(!api && window.firebaseDBApi) api=window.firebaseDBApi;
   if(!api && window.firebase && typeof window.firebase.ref==='function') api=window.firebase;
   if(!api && window.dbApi) api=window.dbApi;
   if(!api || typeof api.ref!=='function' || typeof api.get!=='function') {
    // Firebase v9 modular functions may be exported to the page globals under these names.
    api={ref:window.ref,get:window.get};
   }
   if(typeof api.ref!=='function'||typeof api.get!=='function'||!window.db)throw Error('Firebase Database SDK is not ready. Refresh the page after login.');
   const snap=await api.get(api.ref(window.db,'publicAdminCoupons'));
   const list=[];
   if(snap.exists()){
    const val=snap.val()||{};
    Object.entries(val).forEach(([key,p])=>{
     if(!p||p.active===false)return;
     const code=String(p.code||p.couponCode||key||'').trim().toUpperCase();
     if(!code)return;
     list.push({key,code,name:p.adminName||p.name||'Admin',uid:p.adminUid||p.uid||'',qrUrl:p.qrUrl||p.couponQrUrl||p.couponQrImage||'',discountPercent:Number(p.discountPercent||20),reward:Number(p.adminRewardRupees||20),price:p.coursePrice??p.newPrice??''});
    });
   }
   // Deduplicate by coupon code.
   const unique=[...new Map(list.map(x=>[x.code,x])).values()].sort((a,b)=>a.code.localeCompare(b.code));
   window.__deSavedCourseCoupons=unique;
   if(typeof window.__renderCourseCouponOptions==='function')window.__renderCourseCouponOptions();
   sel.innerHTML='<option value="">Choose a saved coupon code…</option>'+unique.map((x,i)=>`<option value="${i}">${esc(x.code)} — ${esc(x.name)} (₹30 flat discount)</option>`).join('');
   if(status)status.textContent=unique.length?`${unique.length} saved coupon code(s) available. Select one and add it to this course.`:'No saved coupons found. Create a coupon first in Admin Coupon Management.';
  }catch(e){sel.innerHTML='<option value="">Could not load saved coupons</option>';if(status)status.textContent='Could not load saved coupons: '+(e.message||e)+'. Check Firebase read permission for /publicAdminCoupons.';}
 }
 function attach(){
  if(!isFounder()){const st=$('deExistingCouponStatus');if(st)st.textContent='Only Founder can attach coupons to a course.';return;}
  const sel=$('deExistingCouponSelect'),items=window.__deSavedCourseCoupons||[],x=items[Number(sel?.value)];
  if(!x){const st=$('deExistingCouponStatus');if(st)st.textContent='Select a saved coupon code first.';return;}
  const rows=[...document.querySelectorAll('#courseCouponsEditor .course-coupon-row')];
  if(rows.some(r=>(r.querySelector('[data-coupon-code]')?.value||'').trim().toUpperCase()===x.code)){
   $('deExistingCouponStatus').textContent='This coupon is already added to this course.';return;
  }
  // The existing hidden Add Coupon button creates a row using the page's native form logic.
  const helper=$('courseAddCouponBtn');if(!helper){$('deExistingCouponStatus').textContent='Course coupon row helper was not found.';return;}
  helper.click();
  const all=[...document.querySelectorAll('#courseCouponsEditor .course-coupon-row')],row=all[all.length-1];
  if(!row){$('deExistingCouponStatus').textContent='Could not create course coupon row.';return;}
  const code=row.querySelector('[data-coupon-code]');if(code){code.value=x.code;code.dispatchEvent(new Event('input',{bubbles:true}));}
  const qr=row.querySelector('[data-coupon-existing]');if(qr)qr.value=x.qrUrl||'';
  const preview=row.querySelector('[data-coupon-preview]');if(preview&&x.qrUrl){preview.src=x.qrUrl;preview.hidden=false;}
  if(x.uid)row.dataset.adminUid=x.uid;row.dataset.adminName=x.name;
  const small=code?.closest('label')?.querySelector('small');if(small)small.textContent=`Founder-created coupon for ${x.name}. Customer discount: flat ₹30. Admin reward: ₹${x.reward} per eligible purchase. Set this course's final payable price below.`;
  const price=row.querySelector('[data-coupon-price]');if(price&&x.price!=='')price.value=x.price;
  $('deExistingCouponStatus').textContent=`Added ${x.code} (${x.name}) to Course Creation. Set the final payable price for this course, then save the course.`;
  sel.value='';
 }
 function init(){
  $('deAttachExistingCoupon')?.addEventListener('click',attach);
  $('deRefreshExistingCoupons')?.addEventListener('click',load);
  load();
  let tries=0;const t=setInterval(()=>{tries++;if(window.db){load();clearInterval(t);}if(tries>15)clearInterval(t);},800);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,200));else setTimeout(init,200);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-019.js */

(function(){
 function setup(){
  const box=document.getElementById('courseCouponsEditor');if(!box||box.dataset.horizontalCouponsReady==='1')return;
  box.dataset.horizontalCouponsReady='1';
  const host=box.parentElement;
  if(host){
   const oldButton=document.getElementById('courseAddCouponBtn');
   const oldHeader=oldButton?.parentElement;if(oldHeader)oldHeader.remove();
   if(oldButton){oldButton.style.display='none';oldButton.setAttribute('aria-hidden','true');}
   const oldPicker=document.getElementById('deExistingCouponPicker');if(oldPicker)oldPicker.style.display='none';
   host.style.border='0';host.style.borderRadius='0';host.style.padding='0';host.style.background='transparent';host.style.boxShadow='none';host.style.margin='0';
   const heading=document.createElement('div');heading.id='deCourseCouponSelectionHeading';heading.style.cssText='margin:8px 0 2px';
   heading.innerHTML='<b style="display:block;color:#1d4ed8;font-size:14px"><i class="fa-solid fa-ticket"></i> Select Coupons for This Course</b><small style="display:block;color:#64748b;font-size:11px;margin-top:4px">Swipe horizontally and tick every saved coupon to attach it. Use the last card to generate a random course coupon.</small>';
   host.insertBefore(heading,box);
  }
  const style=document.createElement('style');style.textContent='#deExistingCouponPicker{display:none!important}#courseCouponsEditor .course-coupon-option input[type=number]:disabled{opacity:.55;background:#f8fafc}#courseCouponsEditor .course-coupon-option{transition:border-color .18s,background .18s}#courseCouponsEditor .course-coupon-option label{line-height:1.35}';document.head.appendChild(style);
  // The old select remains hidden so its Firebase loader can still populate the shared saved-coupon cache.
  const oldSelect=document.getElementById('deExistingCouponSelect');if(oldSelect){const p=oldSelect.closest('#deExistingCouponPicker');if(p)p.style.display='none';}
  setTimeout(()=>{if(typeof window.__renderCourseCouponOptions==='function')window.__renderCourseCouponOptions();},500);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(setup,100));else setTimeout(setup,100);
 window.addEventListener('load',()=>setTimeout(setup,250));
})();




/* ===== Original inline script block ===== */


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




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-021.js */

(function(){
  // Ensure mobile/browser back controls always navigate within the admin course pages first.
  let lastCoursePage = 'home';
  const valid = ['home','approval','coupon','create'];
  window.addEventListener('popstate', function(e){
    const p = e.state && e.state.deCoursePage;
    if (valid.includes(p)) lastCoursePage = p;
  });
  document.addEventListener('click', function(e){
    const b = e.target && e.target.closest && e.target.closest('.de-course-page-back');
    if (b) { lastCoursePage = 'home'; }
  }, true);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-022.js */

(function(){
 const ids=[['courseCouponsEditor','Coupon codes'],['courseSemesterChoices','Semesters']];
 function setup(id,title){
  const el=document.getElementById(id);if(!el||!el.parentElement)return;
  // Remove every duplicate bar for this slider, keeping at most one and moving it immediately before the list.
  const all=[...el.parentElement.querySelectorAll(':scope > .de-course-slider-controls')];
  let bar=all.shift()||null;all.forEach(x=>x.remove());
  if(!bar){bar=document.createElement('div');bar.className='de-course-slider-controls';}
  bar.dataset.sliderFor=id;
  if(!bar.querySelector('.de-slider-label')){bar.innerHTML='';const label=document.createElement('span');label.className='de-slider-label';bar.appendChild(label);}
  const label=bar.querySelector('.de-slider-label');label.textContent=title+' · swipe or use arrows';
  let prev=bar.querySelector('[data-slider-prev]'),next=bar.querySelector('[data-slider-next]');
  if(!prev){prev=document.createElement('button');prev.type='button';prev.dataset.sliderPrev='1';prev.textContent='‹ Prev';prev.setAttribute('aria-label','Previous '+title);bar.appendChild(prev);}
  if(!next){next=document.createElement('button');next.type='button';next.dataset.sliderNext='1';next.textContent='Next ›';next.setAttribute('aria-label','Next '+title);bar.appendChild(next);}
  prev.onclick=()=>el.scrollBy({left:-Math.max(145,el.clientWidth*.75),behavior:'smooth'});
  next.onclick=()=>el.scrollBy({left:Math.max(145,el.clientWidth*.75),behavior:'smooth'});
  if(el.previousElementSibling!==bar)el.parentElement.insertBefore(bar,el);
  el.style.setProperty('scrollbar-width','thin','important');
  if(!el.dataset.finalDragSlider){el.dataset.finalDragSlider='1';let down=false,start=0,left=0,moved=false;el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;down=true;start=e.clientX;left=el.scrollLeft;moved=false;},{passive:true});el.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-start;if(Math.abs(dx)>5)moved=true;if(moved)el.scrollLeft=left-dx;},{passive:true});['pointerup','pointercancel','pointerleave'].forEach(t=>el.addEventListener(t,()=>down=false,{passive:true}));}
  [...el.children].forEach(c=>{if(id==='courseCouponsEditor'&&(c.classList.contains('course-coupon-option')||c.classList.contains('course-coupon-add-card'))){c.style.setProperty('flex','0 0 145px','important');c.style.setProperty('width','145px','important');c.style.setProperty('min-width','145px','important');c.style.setProperty('max-width','145px','important');c.style.setProperty('writing-mode','horizontal-tb','important');}else if(id==='courseSemesterChoices'&&c.tagName==='LABEL'){c.style.setProperty('flex','0 0 125px','important');c.style.setProperty('width','125px','important');c.style.setProperty('min-width','125px','important');c.style.setProperty('max-width','125px','important');}});
 }
 let busy=false;function apply(){if(busy)return;busy=true;try{ids.forEach(([id,title])=>setup(id,title));}finally{busy=false;}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
 let queued=false;const ob=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply();});});ob.observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('resize',apply,{passive:true});
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-023.js */

/* Upload hub: route into the existing section workflows without replacing Firebase handlers. */
(function(){
 const modal=document.getElementById('uploadHubModal');
 const open=document.getElementById('openUploadHub');
 const close=document.getElementById('closeUploadHub');
 function show(){if(!modal)return;modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
 function hide(){if(!modal)return;modal.classList.remove('show');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
 open?.addEventListener('click',show);
 close?.addEventListener('click',hide);
 modal?.addEventListener('click',e=>{if(e.target===modal)hide();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
 modal?.querySelectorAll('[data-upload-target]').forEach(btn=>btn.addEventListener('click',()=>{
   const target=btn.dataset.uploadTarget;
   hide();
   if(typeof window.appGo==='function') { window.appGo(target); }
   else { console.error('Admin section navigation is not ready:', target); }
 }));
 window.openUploadHub=show;
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-024.js */

(function(){
 const panel=document.getElementById('adminPanel');
 const topbar=document.getElementById('adminTopBar');
 const back=document.getElementById('deNonHomeBackBtn');
 if(!panel||!topbar||!back)return;
 const sections=[
  ['home','homeAdminSection'],['promotion','promotionAdminSection'],['news','newsAdminSection'],['blog','blogAdminSection'],
  ['books','booksAdminSection'],['test','testAdminSection'],['important','importantQuestionsSection'],['notes','htmlNotesAdminSection'],['branchmaterials','branchMaterialSection'],
  ['course','courseAdminSection'],['ranking','rankAdminSection'],['profile','profileSection'],
  ['certificates','adminCertificatesSection']
 ];
 function currentMode(){
  for(const [mode,id] of sections){
   const el=document.getElementById(id);
   if(el && (el.classList.contains('active') || (mode==='profile' && el.classList.contains('show'))))return mode;
  }
  if(document.querySelector('.profile-page-section.active'))return 'profile';
  return 'home';
 }
 function syncVisibility(){
  const isHome=currentMode()==='home';
  if(panel.classList.contains('de-home-page')!==isHome) panel.classList.toggle('de-home-page',isHome);
  if(panel.classList.contains('de-inner-page')===isHome) panel.classList.toggle('de-inner-page',!isHome);
  const wantedDisplay=isHome?'none':'inline-flex';
  if(back.style.display!==wantedDisplay) back.style.display=wantedDisplay;
  const wantedAria=isHome?'true':'false';
  if(back.getAttribute('aria-hidden')!==wantedAria) back.setAttribute('aria-hidden',wantedAria);
 }
 back.addEventListener('click',function(){
  if(typeof window.appGo==='function')window.appGo('home');
  else document.getElementById('homeAdminSection')?.classList.add('active');
  setTimeout(syncVisibility,0);
 });
 document.querySelectorAll('[data-app-target],[data-home-nav]').forEach(el=>{
  el.addEventListener('click',()=>setTimeout(syncVisibility,30));
 });
 const observer=new MutationObserver(()=>syncVisibility());
 observer.observe(panel,{subtree:true,attributes:true,attributeFilter:['class','hidden']});
 document.addEventListener('DOMContentLoaded',syncVisibility);
 window.addEventListener('load',syncVisibility);
 window.addEventListener('popstate',()=>setTimeout(syncVisibility,50));
 syncVisibility();
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-025.js */

(function(){
 const panel=document.getElementById('adminPanel');
 const topbar=document.getElementById('adminTopBar');
 const right=topbar?.querySelector('.admin-top-right');
 if(!panel||!topbar||!right||document.getElementById('deHomeHamburgerBtn'))return;
 const btn=document.createElement('button');
 btn.type='button';btn.id='deHomeHamburgerBtn';btn.setAttribute('aria-label','Open menu');btn.setAttribute('aria-expanded','false');btn.title='Menu';
 btn.innerHTML='<span></span><span></span><span></span>';
 const brand=topbar.querySelector('.admin-brand-top');
 if(brand)brand.insertBefore(btn,brand.firstChild);else right.insertBefore(btn,right.firstChild);
 const menu=document.createElement('div');menu.id='deHomeHamburgerMenu';menu.setAttribute('aria-label','Admin navigation menu');
 const items=[['home','Home','fa-house'],['news','News','fa-newspaper'],['blog','Blog','fa-pen-to-square'],['books','Books','fa-book'],['course','Courses','fa-graduation-cap'],['profile','Profile','fa-user']];
 menu.innerHTML=items.map(([mode,label,icon])=>'<button type="button" data-de-menu-mode="'+mode+'"><i class="fa-solid '+icon+'"></i><span>'+label+'</span></button>').join('');
 document.body.appendChild(menu);
 function sync(){const home=panel.classList.contains('de-home-page')||document.getElementById('homeAdminSection')?.classList.contains('active');const wantedDisplay=home?'flex':'none';if(btn.style.display!==wantedDisplay)btn.style.display=wantedDisplay;if(!home){if(menu.classList.contains('open'))menu.classList.remove('open');if(btn.getAttribute('aria-expanded')!=='false')btn.setAttribute('aria-expanded','false')}}
 btn.addEventListener('click',function(e){e.stopPropagation();if(!panel.classList.contains('de-home-page'))return;menu.classList.toggle('open');btn.setAttribute('aria-expanded',menu.classList.contains('open')?'true':'false')});
 menu.addEventListener('click',function(e){const item=e.target.closest('[data-de-menu-mode]');if(!item)return;const mode=item.dataset.deMenuMode;menu.classList.remove('open');btn.setAttribute('aria-expanded','false');if(typeof window.appGo==='function')window.appGo(mode);else if(typeof window.showAdminMode==='function')window.showAdminMode(mode);setTimeout(sync,80)});
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!btn.contains(e.target)){menu.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
 const observer=new MutationObserver(sync);observer.observe(panel,{subtree:true,attributes:true,attributeFilter:['class','hidden']});
 window.addEventListener('load',sync);sync();
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-026.js */

(function(){
 function fix(){['courseCouponsEditor','courseSemesterChoices'].forEach(id=>{const el=document.getElementById(id);if(!el)return;el.style.setProperty('scroll-behavior','auto','important');el.style.setProperty('scroll-snap-type','none','important');});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix,{once:true});else fix();
 window.addEventListener('load',fix,{once:true});
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-027.js */

(function(){
 'use strict';
 function stabilize(){
  const page=document.getElementById('deCourseCreatePage');
  const form=document.getElementById('courseCreateForm');
  if(!page||!form)return;
  page.style.setProperty('width','100%','important');
  page.style.setProperty('max-width','100%','important');
  page.style.setProperty('min-width','0','important');
  form.style.setProperty('width','100%','important');
  form.style.setProperty('max-width','100%','important');
  form.style.setProperty('min-width','0','important');
  form.style.setProperty('box-sizing','border-box','important');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',stabilize,{once:true});else stabilize();
 window.addEventListener('resize',stabilize,{passive:true});
 // Avoid the browser re-positioning the entire document while dynamic course cards are updated.
 if('scrollRestoration' in history)history.scrollRestoration='manual';
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-028.js */

(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 let couponWrap=null,semesterWrap=null,refreshQueued=false;
 function makeWrap(id,title,kind){
   const source=$(id);if(!source||!source.parentElement)return null;
   let wrap=document.querySelector('[data-de-course-dropdown="'+id+'"]');
   if(!wrap){wrap=document.createElement('div');wrap.className='de-course-select-wrap';wrap.dataset.deCourseDropdown=id;
     const details=document.createElement('details');details.open=false;
     const summary=document.createElement('summary');summary.textContent=title+' — Select options';
     const menu=document.createElement('div');menu.className='de-course-select-menu';menu.setAttribute('role','group');
     details.append(summary,menu);wrap.append(details);
     if(id==='courseCouponsEditor'){
       const actions=document.createElement('div');actions.className='de-course-select-actions';
       const add=document.createElement('button');add.type='button';add.textContent='＋ Generate Random Coupon';add.addEventListener('click',()=>{const random=source.querySelector('[data-coupon-random]');if(random)random.click();else{const msg=$('courseBuilderNotice');if(msg)msg.textContent='Coupon options are still loading. Please wait and try again.';} });
       actions.append(add);wrap.append(actions);
     }
     const note=document.createElement('p');note.className='de-course-select-note';note.textContent=id==='courseSemesterChoices'?'Select one or more semesters. Your selections are saved with the course.':'Select one or more coupon codes. Enter a price for each selected coupon.';wrap.append(note);
     source.parentElement.insertBefore(wrap,source);
   }
   return wrap;
 }
 function renderSemesters(){
   const source=$('courseSemesterChoices');if(!source)return;
   semesterWrap=makeWrap('courseSemesterChoices','Included Semesters','semester');if(!semesterWrap)return;
   const menu=semesterWrap.querySelector('.de-course-select-menu'),summary=semesterWrap.querySelector('summary');
   const checks=[...source.querySelectorAll('input[type="checkbox"][name="courseSemesterChoice"]')];
   const old=new Map([...menu.querySelectorAll('input[type="checkbox"]')].map(x=>[x.value,x.checked]));
   menu.innerHTML='';
   checks.forEach((orig)=>{const lab=document.createElement('label');lab.className='de-course-select-option';const chk=document.createElement('input');chk.type='checkbox';chk.value=orig.value;chk.checked=orig.checked||old.get(orig.value)===true;
     const txt=document.createElement('span');txt.textContent=orig.value;lab.append(chk,txt);menu.append(lab);
     chk.addEventListener('change',()=>{orig.checked=chk.checked;orig.dispatchEvent(new Event('change',{bubbles:true}));updateSemesterSummary();});
   });
   function updateSemesterSummary(){const selected=[...menu.querySelectorAll('input:checked')].map(x=>x.value);summary.textContent=selected.length?`Included Semesters — ${selected.join(', ')}`:'Included Semesters — Select options';}
   updateSemesterSummary();
 }
 function renderCoupons(){
   const source=$('courseCouponsEditor');if(!source)return;
   couponWrap=makeWrap('courseCouponsEditor','Course Coupon Codes','coupon');if(!couponWrap)return;
   const menu=couponWrap.querySelector('.de-course-select-menu'),summary=couponWrap.querySelector('summary');
   const cards=[...source.querySelectorAll('.course-coupon-option[data-coupon-option]')];
   const old=new Map([...menu.querySelectorAll('input[type="checkbox"]')].map(x=>[x.value,x.checked]));
   menu.innerHTML='';
   if(!cards.length){const p=document.createElement('div');p.className='de-course-select-note';p.textContent='No coupon codes available yet. Use the existing coupon selector above or generate a random code.';menu.append(p);summary.textContent='Course Coupon Codes — None available';return;}
   cards.forEach(card=>{const code=card.getAttribute('data-coupon-option')||'';const original=card.querySelector('[data-coupon-select]');if(!original)return;
     const lab=document.createElement('label');lab.className='de-course-select-option';const chk=document.createElement('input');chk.type='checkbox';chk.value=code;chk.checked=original.checked||old.get(code)===true;
     const txt=document.createElement('span');const b=document.createElement('b');b.textContent=code;const small=document.createElement('small');small.textContent=(card.getAttribute('data-admin-name')||'Coupon')+' · '+(card.getAttribute('data-discount')||20)+'% discount';txt.append(b,small);lab.append(chk,txt);
     const price=card.querySelector('[data-coupon-price]');if(price){const priceLabel=document.createElement('label');priceLabel.className='de-course-select-option';priceLabel.style.paddingLeft='35px';priceLabel.style.cursor='default';const span=document.createElement('span');span.textContent='Course price after coupon (₹)';const inp=document.createElement('input');inp.type='number';inp.min='0';inp.step='1';inp.placeholder='e.g. 99';inp.value=price.value;inp.style.cssText='display:block;width:100%;margin-top:5px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box';inp.disabled=!chk.checked;span.append(inp);priceLabel.append(span);menu.append(lab,priceLabel);
       inp.addEventListener('input',()=>{price.value=inp.value;price.dispatchEvent(new Event('input',{bubbles:true}));});
     }else menu.append(lab);
     chk.addEventListener('change',()=>{original.checked=chk.checked;original.dispatchEvent(new Event('change',{bubbles:true}));if(price){price.disabled=!chk.checked;}updateCouponSummary();});
   });
   function updateCouponSummary(){const selected=[...menu.querySelectorAll('label.de-course-select-option input[type="checkbox"]:checked')].map(x=>x.value);summary.textContent=selected.length?`Course Coupon Codes — ${selected.join(', ')}`:'Course Coupon Codes — Select options';}
   updateCouponSummary();
 }
 function refresh(){if(refreshQueued)return;refreshQueued=true;requestAnimationFrame(()=>{refreshQueued=false;renderSemesters();renderCoupons();});}
 function start(){refresh();const s=$('courseSemesterChoices'),c=$('courseCouponsEditor');if(s)new MutationObserver(refresh).observe(s,{childList:true,subtree:true,attributes:true,attributeFilter:['checked']});if(c)new MutationObserver(refresh).observe(c,{childList:true,subtree:true,attributes:true,attributeFilter:['checked','data-coupon-option']});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-029.js */

(function(){
  function polish(){
    const note=document.querySelector('#courseBuilder .course-builder-panel label.course-field');
    const picker=document.getElementById('deExistingCouponPicker');
    if(picker){
      const parent=picker.parentElement;
      if(parent && !parent.querySelector('#deAutoCouponInfo')){
        const info=document.createElement('div');
        info.id='deAutoCouponInfo';
        info.style.cssText='margin:12px 0;padding:12px 14px;border:1px solid #bfdbfe;border-radius:12px;background:#eff6ff;color:#1e40af;font:600 12px Poppins,Arial,sans-serif';
        info.innerHTML='<i class="fa-solid fa-ticket"></i> All active Admin coupon codes created by Founder are automatically attached to every course. Each code gives a flat ₹30 discount on the course fee.';
        parent.insertBefore(info,picker);
      }
    }
    const add=document.getElementById('addSavedFounderCouponToCourse');if(add)add.style.display='none';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',polish);else polish();
  new MutationObserver(polish).observe(document.documentElement,{childList:true,subtree:true});
})();




/* ===== Original inline script block ===== */

/* Profile action wiring safety: keep every visible profile action functional. */
(()=>{
 const byId=id=>document.getElementById(id);
 byId('profileDisplayLogout')?.addEventListener('click',()=>{
   if(typeof logoutAdmin==='function') logoutAdmin();
   else if(typeof logout==='function') logout();
   else byId('topLogoutBtn')?.click();
 });
 byId('profileDisplayClose')?.addEventListener('click',()=>{
   if(typeof closeProfile==='function') closeProfile();
   else { byId('profileModal')?.classList.remove('active','show'); byId('homeAdminSection')?.classList.add('active'); }
 });
 byId('profileClose')?.addEventListener('click',()=>{
   if(typeof setProfileViewMode==='function') setProfileViewMode(true);
 });
 byId('profileCancel')?.addEventListener('click',()=>{
   if(typeof setProfileViewMode==='function') setProfileViewMode(true);
 });
 byId('seeYourProfile')?.setAttribute('aria-expanded','false');
 byId('seeYourProfile')?.addEventListener('click',()=>{
   const box=byId('savedProfilePreview');
   if(box) byId('seeYourProfile').setAttribute('aria-expanded',String(!box.hidden));
 });
})();


/* ===== Original inline script block ===== */

(function(){
  const modal=document.getElementById('profileModal');
  const save=document.getElementById('profileSave');
  const edit=document.getElementById('profileDisplayEdit');
  if(!modal||!save) return;
  function sync(){
    const editing=modal.classList.contains('profile-edit-mode');
    save.hidden=!editing;
    save.setAttribute('aria-hidden',String(!editing));
    if(edit){ edit.hidden=editing; edit.setAttribute('aria-hidden',String(editing)); }
    const actions=save.closest('.profile-actions');
    if(actions){ actions.style.setProperty('display',editing?'flex':'none','important'); }
  }
  sync();
  new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['class']});
  edit?.addEventListener('click',()=>{ requestAnimationFrame(sync); setTimeout(sync,0); });
  save.addEventListener('click',()=>{
    // Keep Save visible while validation or Firebase save is in progress.
    requestAnimationFrame(sync);
  });
  modal.addEventListener('input',()=>{ if(modal.classList.contains('profile-edit-mode')) sync(); },true);
})();


/* ===== Original inline script block ===== */

(function(){
 const root=document.getElementById('deGlobalHelpRoot'); if(!root||root.dataset.ready)return;root.dataset.ready='1';
 const toggle=document.getElementById('deGlobalHelpToggle'),panel=document.getElementById('deGlobalHelpPanel'),close=document.getElementById('deGlobalHelpClose');
 const loader=document.getElementById('page-loader');
 function syncVisibility(){
   const loggedIn=document.body.classList.contains('admin-logged-in');
   const loaderFinished=!loader||loader.classList.contains('hide');
   const home=document.getElementById('homeAdminSection');
   const homeActive=!!home&&home.classList.contains('active');
   const panelHome=!!document.getElementById('adminPanel')?.classList.contains('de-home-page');
   const show=loggedIn&&loaderFinished&&(homeActive||panelHome);
   root.style.setProperty('display',show?'block':'none','important');
   document.body.classList.toggle('de-app-ready',show);
   if(!show){panel.classList.remove('de-open');panel.setAttribute('aria-hidden','true');toggle.setAttribute('aria-expanded','false');}
 }
 syncVisibility();
 new MutationObserver(syncVisibility).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
 if(loader)new MutationObserver(syncVisibility).observe(loader,{attributes:true,attributeFilter:['class','style']});
 function setOpen(open){panel.classList.toggle('de-open',open);panel.setAttribute('aria-hidden',String(!open));toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close Help':'Open Help');}
 toggle.addEventListener('click',()=>setOpen(!panel.classList.contains('de-open')));close.addEventListener('click',()=>setOpen(false));
 document.addEventListener('click',e=>{if(!root.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});
})();


/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-031.js */

(function(){
  function bindProfileLogout(id){
    const b=document.getElementById(id);
    if(b && !b.dataset.bound){
      b.dataset.bound='1';
      b.addEventListener('click',function(){
        const old=document.getElementById('logoutBtn');
        if(old) old.click();
      });
    }
  }
  bindProfileLogout('profileLogoutBtn');
  bindProfileLogout('profileDisplayLogout');
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-032.js */

/* Remove duplicate Books Create buttons left by older initialization code. */
(function(){
  function cleanBookCreateButtons(){
    const sec=document.getElementById('booksAdminSection');
    if(!sec) return;
    const buttons=sec.querySelectorAll('.admin-create-btn');
    buttons.forEach((btn,i)=>{ if(i>0) btn.remove(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cleanBookCreateButtons);
  else cleanBookCreateButtons();
  setTimeout(cleanBookCreateButtons,300);
  setTimeout(cleanBookCreateButtons,1200);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-033.js */

(function(){
  const b=document.getElementById('homeLogoutBtn');
  if(b && !b.dataset.bound){
    b.dataset.bound='1';
    b.addEventListener('click',function(){
      const old=document.getElementById('logoutBtn');
      if(old) old.click();
    });
  }
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-034.js */

(function(){
  function markEditing(form){
    if(!form) return;
    form.classList.remove('is-collapsed');
    form.classList.add('editing');
    form.scrollIntoView({behavior:'smooth',block:'start'});
  }

  /* Keep News edit flow reliable and visible. */
  const oldEditNews = window.editNews;
  if(typeof oldEditNews === 'function'){
    window.editNews = function(id){
      oldEditNews(id);
      setTimeout(()=>{
        const form=document.querySelector('#newsAdminSection .admin-upload-form');
        markEditing(form);
        /* editNews opens the editor itself after populating the fields. */
      },30);
    };
  }

  /* Keep Blog edit flow reliable and visible. */
  const oldEditBlog = window.editBlog;
  if(typeof oldEditBlog === 'function'){
    window.editBlog = function(id){
      oldEditBlog(id);
      setTimeout(()=>{
        const form=document.querySelector('#blogAdminSection .admin-upload-form');
        markEditing(form);
        if(typeof window.__openEditEditor==='function') window.__openEditEditor('blog');
      },30);
    };
  }

  /* Keep Book edit flow reliable and visible. */
  const oldEditBook = window.editBookEntry;
  if(typeof oldEditBook === 'function'){
    window.editBookEntry = function(id){
      oldEditBook(id);
      setTimeout(()=>{
        const form=document.querySelector('#booksAdminSection .admin-upload-form');
        markEditing(form);
        if(typeof window.__openEditEditor==='function') window.__openEditEditor('books');
      },30);
    };
  }

  /* Fallback for dynamically generated Book Edit buttons: open editor directly after data binding. */
  document.addEventListener('click',e=>{
    const btn=e.target.closest('#booksAdminSection [data-book-edit]');
    if(!btn) return;
    setTimeout(()=>{
      const form=document.querySelector('#booksAdminSection .admin-upload-form') || document.getElementById('bookAdminForm')?.closest('.panel');
      markEditing(form);
      if(typeof window.__openEditEditor==='function') window.__openEditEditor('books');
    },60);
  },true);

  /* Ensure dynamically rendered edit buttons have the same clean label/style. */
  const observer=new MutationObserver(()=>{
    document.querySelectorAll('#newsAdminSection .edit-news-btn').forEach(b=>{
      b.title='Edit News';
      if(!b.textContent.trim()) b.innerHTML='<i class="fa-solid fa-pen"></i> Edit';
    });
    document.querySelectorAll('#blogAdminSection .blog-actions button').forEach(b=>{
      if((b.textContent||'').toLowerCase().includes('edit')) b.title='Edit Blog';
    });
    document.querySelectorAll('#booksAdminSection [data-book-edit]').forEach(b=>b.title='Edit Book');
  });
  observer.observe(document.body,{childList:true,subtree:true});
})();




/* ===== Original inline script block ===== */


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




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-036.js */

(function(){
  // Keep the branded splash visible until Firebase finishes restoring/checking auth.
  const loader=()=>document.getElementById('page-loader');
  window.showAdminPageLoader=()=>{const l=loader();if(l){l.classList.remove('hide');document.body.style.overflow='hidden';}};
  window.hideAdminPageLoader=()=>{const l=loader();if(l){l.classList.add('hide');document.body.style.overflow='';}};
  let progress=8;
  const progressTimer=setInterval(()=>{if(!loader()||loader().classList.contains('hide')){clearInterval(progressTimer);return;}progress=Math.min(92,progress+Math.max(.35,(94-progress)*.028));const bar=document.getElementById('loader-progress-bar'),pct=document.getElementById('progress-percent');if(bar)bar.style.width=progress+'%';if(pct)pct.textContent=Math.round(progress)+'%';},240);
  // Capture login click before Firebase starts; keep loader until login handler completes.
  document.addEventListener('click',e=>{if(e.target.closest('#loginBtn')){const em=document.getElementById('email')?.value?.trim(),pw=document.getElementById('password')?.value;if(!em||!pw)return;window.__deManualLoginBusy=true;window.showAdminPageLoader();const cap=document.querySelector('.auth-scan-caption');if(cap)cap.textContent='Signing in securely…';}},true);
  // Native smooth scrolling for in-page navigation; avoid changing app routing.
  document.addEventListener('click',function(e){const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');if(!id||id==='#')return;let target;try{target=document.querySelector(id)}catch(_){return}if(target){e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}});
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-037.js */

(function(){
 function setup(){
  const coupon=document.getElementById('courseCouponsEditor');
  const semesters=document.getElementById('courseSemesterChoices');
  [coupon,semesters].forEach(el=>{if(!el||el.dataset.swipeHotfix==='1')return;el.dataset.swipeHotfix='1';});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 setTimeout(setup,500);setTimeout(setup,1400);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-038.js */

(function(){
 const byId=id=>document.getElementById(id);
 function ensureSlider(id,title){
   const el=byId(id); if(!el)return;
   el.style.setProperty('display','flex','important');el.style.setProperty('flex-direction','row','important');el.style.setProperty('flex-wrap','nowrap','important');el.style.setProperty('overflow-x','scroll','important');el.style.setProperty('overflow-y','hidden','important');el.style.setProperty('max-width','100%','important');el.style.setProperty('width','100%','important');el.style.setProperty('min-width','0','important');el.style.setProperty('touch-action','pan-x','important');el.style.setProperty('-webkit-overflow-scrolling','touch','important');
   if(!el.dataset.realSliderReady){el.dataset.realSliderReady='1';
     let startX=0,startLeft=0,active=false;
   }
   let bar=el.previousElementSibling;
   if(!bar||!bar.classList.contains('de-course-slider-controls')){
     bar=document.createElement('div');bar.className='de-course-slider-controls';
     const label=document.createElement('span');label.className='de-slider-label';label.textContent=title+' — swipe or use arrows';bar.appendChild(label);
     const prev=document.createElement('button');prev.type='button';prev.textContent='‹ Previous';prev.setAttribute('aria-label','Previous '+title);
     const next=document.createElement('button');next.type='button';next.textContent='Next ›';next.setAttribute('aria-label','Next '+title);
     prev.addEventListener('click',()=>el.scrollBy({left:-Math.max(160,el.clientWidth*.8),behavior:'auto'}));
     next.addEventListener('click',()=>el.scrollBy({left:Math.max(160,el.clientWidth*.8),behavior:'auto'}));
     bar.append(prev,next);el.parentNode.insertBefore(bar,el);
   }
   // Re-apply fixed width after dynamic coupon/semester rendering.
   Array.from(el.children).forEach(child=>{
     if(id==='courseCouponsEditor'&&(child.classList.contains('course-coupon-option')||child.classList.contains('course-coupon-add-card'))){child.style.setProperty('flex','0 0 175px','important');child.style.setProperty('min-width','175px','important');child.style.setProperty('max-width','175px','important');}
     if(id==='courseSemesterChoices'&&child.tagName==='LABEL'){child.style.setProperty('flex','0 0 135px','important');child.style.setProperty('min-width','135px','important');child.style.setProperty('max-width','135px','important');}
   });
 }
 function refresh(){
   ensureSlider('courseCouponsEditor','Coupon codes');ensureSlider('courseSemesterChoices','Semesters');
   const cb=byId('courseCouponsEditor');if(cb&&typeof window.__renderCourseCouponOptions==='function'&&!cb.dataset.sliderRenderHook){cb.dataset.sliderRenderHook='1';const old=window.__renderCourseCouponOptions;window.__renderCourseCouponOptions=function(){const result=old.apply(this,arguments);setTimeout(()=>ensureSlider('courseCouponsEditor','Coupon codes'),0);return result;};}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh);else refresh();
 const observer=new MutationObserver(()=>refresh());observer.observe(document.documentElement,{childList:true,subtree:true});
 window.addEventListener('resize',refresh);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-039.js */

(function(){
 'use strict';
 const FOUNDER='KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
 const $=id=>document.getElementById(id);
 function api(){return window.firebaseDatabaseApi||window.firebaseDBApi||window.dbApi||window.firebase||{get:window.get,ref:window.ref,remove:window.remove,update:window.update,set:window.set};}
 function founder(){return window.auth?.currentUser?.uid===FOUNDER||window.courseAuth?.currentUser?.uid===FOUNDER;}
 function db(){return window.db||window.database||null;}
 function activeProfile(p){if(!p||typeof p!=='object')return false;const s=String(p.status||p.accountStatus||p.adminStatus||'').toLowerCase();return p.active!==false&&p.enabled!==false&&p.disabled!==true&&p.adminDisabled!==true&&s!=='deactivated'&&s!=='disabled'&&s!=='removed'&&s!=='deleted'&&s!=='inactive';}
 async function get(path){const a=api(),d=db();if(!d||typeof a.ref!=='function'||typeof a.get!=='function')throw Error('Firebase database SDK unavailable');const s=await a.get(a.ref(d,path));return s.exists()?s.val():null;}
 async function del(path){const a=api(),d=db();if(typeof a.remove!=='function')throw Error('Firebase remove() unavailable');return a.remove(a.ref(d,path));}
 async function update(path,value){const a=api(),d=db();if(typeof a.update!=='function')throw Error('Firebase update() unavailable');return a.update(a.ref(d,path),value);}
 function couponOwner(c){return String(c?.adminUid||c?.uid||c?.ownerUid||c?.createdBy||'');}
 function couponCode(c,k=''){return String(c?.code||c?.couponCode||c?.coupon||k||'').trim().toUpperCase();}
 async function cleanupRemovedOwnerCoupons(){
   if(!founder()||!db())return;
   const a=api(); if(typeof a.get!=='function'||typeof a.ref!=='function'||typeof a.remove!=='function')return;
   try{
     const [pub,profiles,team,access,ownCoupons,catalog,courseCoupons,invalidMarkers]=await Promise.all([
       get('publicAdminCoupons'),get('adminProfiles'),get('teamProfiles'),get('adminAccess'),get('adminCoupons'),get('courseCatalog'),get('courseCoupons'),get('invalidCoupons')
     ]);
     const invalidUids=new Set();
     const badCodes=new Set();
     // Persistent deny-list is authoritative when Auth user was deleted but RTDB profile was stale.
     for(const [markerKey,marker] of Object.entries(invalidMarkers||{})){
       const code=String(marker?.code||markerKey||'').trim().toUpperCase();
       if(code)badCodes.add(code);
       if(marker?.ownerUid)invalidUids.add(String(marker.ownerUid));
     }
     // If a UID has no remaining active admin/profile/access record, invalidate its coupon.
     const allUids=new Set([...Object.keys(profiles||{}),...Object.keys(team||{}),...Object.keys(access||{}),...Object.keys(ownCoupons||{})]);
     for(const [code,c] of Object.entries(pub||{})){
       const uid=couponOwner(c); if(!uid||uid===FOUNDER)continue;
       const p=profiles?.[uid]||team?.[uid]||ownCoupons?.[uid]||null;
       const ac=access?.[uid]||Object.values(access||{}).find(v=>String(v?.uid||'')===uid)||null;
       // An explicit deactivation/removal anywhere disables immediately. Missing profile is considered removed
       // only when there is no corresponding admin/team/access record at all.
       const explicitInactive=[p,ac].filter(Boolean).some(v=>!activeProfile(v));
       const missingEverywhere=!allUids.has(uid);
       if(c?.active===false||c?.disabled===true||explicitInactive||missingEverywhere)invalidUids.add(uid);
     }
     // Any coupon owned by a missing/deactivated account is invalid. Active account coupons are allowed.
     // Random course-generated coupons have no owner and are intentionally not included here.
     for(const [key,c] of Object.entries(pub||{})){
       const uid=couponOwner(c),code=couponCode(c,key);
       if(uid&&uid!==FOUNDER){
         if(invalidUids.has(uid)){if(code)badCodes.add(code);}
       }
     }
     const jobs=[];
     // Persist an invalid marker BEFORE deleting public records, so the app can reject stale codes.
     for(const [key,c] of Object.entries(pub||{})){
       const owner=couponOwner(c),code=couponCode(c,key);
       if(code&&(invalidUids.has(owner)||c?.active===false||c?.disabled===true)){
         const markerKey=code.replace(/[.#$\[\]/]/g,'_');
         jobs.push((async()=>{const a=api(),d=db();if(typeof a.set!=='function')throw Error('Firebase set() unavailable');await a.set(a.ref(d,'invalidCoupons/'+markerKey),{code,ownerUid:owner||null,invalid:true,status:'invalid',reason:'owner_removed_or_inactive',invalidatedAt:Date.now(),source:'admin_cleanup'});})().catch(e=>console.warn('Could not persist invalid coupon marker:',code,e?.message||e)));
         jobs.push(del('publicAdminCoupons/'+key));
       }
     }
     for(const uid of invalidUids){jobs.push(del('adminCoupons/'+uid).catch(()=>{}));if(profiles?.[uid]&&(profiles[uid].couponCode||profiles[uid].code)){const code=String(profiles[uid].couponCode||profiles[uid].code).trim().toUpperCase();if(code)badCodes.add(code);}if(profiles?.[uid])jobs.push(update('adminProfiles/'+uid,{couponCode:null,couponQrUrl:null,couponQrImage:null,couponDisabled:true,couponDisabledAt:Date.now()}).catch(()=>{}));}
     await Promise.all(jobs);
     async function strip(node,path,root){
       if(!node||typeof node!=='object')return;
       const tasks=[];
       for(const [k,v] of Object.entries(node)){
         const code=couponCode(v,k),owner=couponOwner(v),isCouponObj=(/coupon/i.test(path)||/coupon/i.test(k)||v&&typeof v==='object'&&(v.code||v.couponCode));
         if(isCouponObj&&(badCodes.has(code)||invalidUids.has(owner))){tasks.push(del(path+'/'+k).catch(e=>console.warn('Coupon ref cleanup blocked:',path+'/'+k,e?.message||e)));continue;}
         if(v&&typeof v==='object')await strip(v,path+'/'+k,root);
       }
       await Promise.all(tasks);
     }
     if(catalog)await strip(catalog,'courseCatalog','courseCatalog');
     if(courseCoupons)await strip(courseCoupons,'courseCoupons','courseCoupons');
     // Filter in-memory picker too, so removed/inactive codes cannot be reattached without a refresh.
     if(Array.isArray(window.__deSavedCourseCoupons))window.__deSavedCourseCoupons=window.__deSavedCourseCoupons.filter(c=>!badCodes.has(couponCode(c))&&!invalidUids.has(couponOwner(c))&&c.active!==false);
     window.__renderCourseCouponOptions?.();
     const select=$('deExistingCouponSelect');if(select){[...select.options].forEach(o=>{const code=String(o.textContent||'').split(' — ')[0].trim().toUpperCase();if(badCodes.has(code))o.remove();});}
   }catch(e){console.warn('Coupon owner validation/cleanup could not complete. Check read/write rules for publicAdminCoupons, adminProfiles, adminAccess, adminCoupons, courseCatalog and courseCoupons.',e?.message||e);}
 }
 // Refresh coupon list only with records owned by an active admin profile.
 async function filterCouponPicker(){
   if(!db())return;
   try{
     const [pub,profiles,team,access,invalidMarkers]=await Promise.all([get('publicAdminCoupons'),get('adminProfiles'),get('teamProfiles'),get('adminAccess'),get('invalidCoupons')]);
     const invalidCodes=new Set(Object.entries(invalidMarkers||{}).map(([k,v])=>String(v?.code||k).trim().toUpperCase()));
     const valid=[];
     for(const [key,c] of Object.entries(pub||{})){
       if(!c||c.active===false||c.disabled===true)continue;
       const code=couponCode(c,key); if(invalidCodes.has(code))continue;
       const uid=couponOwner(c); if(!uid)continue;
       if(uid===FOUNDER){valid.push({...c,code:couponCode(c,key),adminUid:uid});continue;}
       const p=profiles?.[uid]||team?.[uid]||Object.values(profiles||{}).find(v=>String(v?.uid||v?.userId||'')===uid)||Object.values(team||{}).find(v=>String(v?.uid||v?.userId||'')===uid);
       const ac=access?.[uid]||Object.values(access||{}).find(v=>String(v?.uid||'')===uid);
       if(!p||!activeProfile(p)||ac&&!activeProfile(ac))continue;
       valid.push({...c,code:couponCode(c,key),adminUid:uid});
     }
     window.__deValidCouponCodes=new Set(valid.map(c=>couponCode(c)).filter(Boolean));
     // Preserve course-generated random coupons; only validate/remove admin-owned coupon records.
     if(Array.isArray(window.__deSavedCourseCoupons))window.__deSavedCourseCoupons=window.__deSavedCourseCoupons.filter(c=>{
       const code=couponCode(c),owner=couponOwner(c),isRandom=!!c.random||(!owner&&/^DE[A-Z0-9]{6}$/.test(code));
       return isRandom||window.__deValidCouponCodes.has(code);
     });
     window.__renderCourseCouponOptions?.();
   }catch(e){console.warn('Could not validate coupon owners:',e?.message||e);}
 }
 window.deValidateAndCleanupRemovedAdminCoupons=cleanupRemovedOwnerCoupons;
 window.deFilterCouponsByActiveOwner=filterCouponPicker;
 function start(){if(founder())cleanupRemovedOwnerCoupons();filterCouponPicker();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,900));else setTimeout(start,900);
 window.addEventListener('load',()=>setTimeout(start,1400));
 $('refreshFounderAdminCoupons')?.addEventListener('click',()=>setTimeout(start,500));
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-040.js */

(function(){
 const panel=document.getElementById('adminPanel'),btn=document.getElementById('deHomeHamburgerBtn'),menu=document.getElementById('deHomeHamburgerMenu');
 if(!panel||!btn||!menu)return;
 let overlay=document.getElementById('deHomeHamburgerOverlay');
 if(!overlay){overlay=document.createElement('div');overlay.id='deHomeHamburgerOverlay';document.body.appendChild(overlay);}
 if(!menu.querySelector('.de-drawer-logout')){
  const logout=document.createElement('button');logout.type='button';logout.className='de-drawer-logout';logout.innerHTML='<i class="fa-solid fa-right-from-bracket"></i><span>Logout</span>';menu.appendChild(logout);
  logout.addEventListener('click',()=>{close();const existing=document.getElementById('logoutBtn')||document.getElementById('homeLogoutBtn')||document.getElementById('topLogoutBtn');if(existing)existing.click();else if(typeof window.logoutAdmin==='function')window.logoutAdmin();else if(typeof window.logout==='function')window.logout();});
 }
 function isHome(){return panel.classList.contains('de-home-page')||document.getElementById('homeAdminSection')?.classList.contains('active');}
 function open(){if(!isHome())return;menu.classList.add('open');overlay.classList.add('open');btn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';}
 function close(){menu.classList.remove('open');overlay.classList.remove('open');btn.setAttribute('aria-expanded','false');document.body.style.overflow='';}
 btn.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();menu.classList.contains('open')?close():open();},true);
 overlay.addEventListener('click',close);
 menu.addEventListener('click',function(e){const item=e.target.closest('[data-de-menu-mode]');if(!item)return;close();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 const obs=new MutationObserver(()=>{if(!isHome())close();});obs.observe(panel,{subtree:true,attributes:true,attributeFilter:['class','style','hidden']});
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-041.js */

(function(){
 const menu=document.getElementById('deHomeHamburgerMenu');
 const btn=document.getElementById('deHomeHamburgerBtn');
 const panel=document.getElementById('adminPanel');
 if(!menu||!btn||!panel)return;
 let overlay=document.getElementById('deHomeHamburgerOverlay');
 if(!overlay){overlay=document.createElement('div');overlay.id='deHomeHamburgerOverlay';document.body.appendChild(overlay)}
 // Rebuild only the drawer presentation; keep existing appGo mode actions intact.
 if(!menu.querySelector('.de-drawer-head')){
  const oldButtons=[...menu.querySelectorAll('button[data-de-menu-mode]')];
  const head=document.createElement('div');head.className='de-drawer-head';
  const logo=document.getElementById('appNavLogo')?.src || document.querySelector('.navbar h2 img')?.src || '';
  head.innerHTML='<div class="de-drawer-brand">'+(logo?'<img alt="Diploma Engineers" src="'+logo.replace(/"/g,'&quot;')+'">':'')+'<div><strong>Diploma Engineers</strong><small>THE STUDENTS’ TRUSTED LEARNING PLATFORM</small></div></div><button type="button" class="de-drawer-close" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button>';
  menu.prepend(head);
  const quick=document.createElement('span');quick.className='de-drawer-section';quick.textContent='Quick Access';head.after(quick);
  const settings=document.createElement('span');settings.className='de-drawer-section';settings.textContent='Admin Sections';
  const firstOther=oldButtons.find(b=>['news','blog','books','course'].includes(b.dataset.deMenuMode));
  if(firstOther)firstOther.before(settings);else menu.appendChild(settings);
  // Keep menu modes and their existing handlers; just relabel key items like the reference.
  oldButtons.forEach(b=>{const mode=b.dataset.deMenuMode;const span=b.querySelector('span');if(span&&mode==='profile')span.textContent='My Profile';if(span&&mode==='course')span.textContent='Courses';});
  head.querySelector('.de-drawer-close').addEventListener('click',close);
 }
 function isHome(){return panel.classList.contains('de-home-page')||document.getElementById('homeAdminSection')?.classList.contains('active')}
 function open(){if(!isHome())return;menu.classList.add('open');overlay.classList.add('open');btn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden'}
 function close(){menu.classList.remove('open');overlay.classList.remove('open');btn.setAttribute('aria-expanded','false');document.body.style.overflow=''}
 // Replace older competing click listeners by stopping them before they toggle the old popup.
 btn.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();menu.classList.contains('open')?close():open()},true);
 overlay.addEventListener('click',close);
 menu.addEventListener('click',function(e){const item=e.target.closest('[data-de-menu-mode]');if(item)close()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 const sync=()=>{if(!isHome())close()};new MutationObserver(sync).observe(panel,{subtree:true,attributes:true,attributeFilter:['class','style','hidden']});window.addEventListener('load',sync);sync();
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-042.js */

(function(){
 function setup(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu||menu.querySelector('.de-drawer-logout'))return;
  const logout=document.createElement('button');
  logout.type='button';logout.className='de-drawer-logout';
  logout.innerHTML='<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i><span>Logout</span>';
  logout.addEventListener('click',function(){
   if(typeof window.logoutFirebase==='function'){window.logoutFirebase();return;}
   const old=document.getElementById('logoutBtn');if(old){old.click();return;}
   if(typeof window.logout==='function'){window.logout();return;}
   alert('Logout action is not available in this session.');
  });
  menu.appendChild(logout);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
 setTimeout(setup,500);setTimeout(setup,1500);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-043.js */

(function(){
 function fix(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu)return;
  const items={home:['Home','fa-house'],news:['News','fa-newspaper'],blog:['Blog','fa-pen-to-square'],books:['Books','fa-book'],course:['Courses','fa-graduation-cap'],profile:['My Profile','fa-user']};
  menu.querySelectorAll('button[data-de-menu-mode]').forEach(btn=>{
   const mode=btn.getAttribute('data-de-menu-mode');const item=items[mode];if(!item)return;
   // Rebuild each label to remove any stray/duplicate text while preserving delegated navigation.
   btn.innerHTML='<i class="fa-solid '+item[1]+'" aria-hidden="true"></i><span>'+item[0]+'</span>';
   btn.style.setProperty('display','flex','important');
   btn.style.setProperty('flex-direction','row','important');
   btn.style.setProperty('align-items','center','important');
   btn.style.setProperty('justify-content','flex-start','important');
   btn.style.setProperty('text-align','left','important');
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
 setTimeout(fix,250);setTimeout(fix,900);setTimeout(fix,1800);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-044.js */

(function(){
 const links=[
  {key:'help',label:'Help',href:'help-campus-admin.html',icon:'fa-circle-question'},
  {key:'how-to-use',label:'How to Use',href:'how-to-use.html',icon:'fa-book-open'},
  {key:'policy',label:'Policy',href:'policy-campus-admin.html',icon:'fa-shield-halved'}
 ];
 function addLinks(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu)return;
  const profile=menu.querySelector('button[data-de-menu-mode="profile"]');
  if(!profile)return;
  let group=menu.querySelector('#deAdminHelpPolicyLinks');
  if(!group){group=document.createElement('div');group.id='deAdminHelpPolicyLinks';group.style.cssText='display:flex;flex-direction:column;align-items:stretch;width:100%;min-width:0;flex:0 0 auto;';profile.insertAdjacentElement('afterend',group);}
  links.forEach(item=>{
   let a=group.querySelector('[data-de-extra-link="'+item.key+'"]');
   if(!a){a=document.createElement('a');a.className='de-drawer-extra-link';a.setAttribute('data-de-extra-link',item.key);a.href=item.href;a.innerHTML='<i class="fa-solid '+item.icon+'" aria-hidden="true"></i><span>'+item.label+'</span>';group.appendChild(a);}
  });
  // Keep links immediately below My Profile and above Logout, even if the drawer is rebuilt.
  if(group.previousElementSibling!==profile)profile.insertAdjacentElement('afterend',group);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLinks);else addLinks();
 [200,600,1200,2200].forEach(t=>setTimeout(addLinks,t));
 const observer=new MutationObserver(()=>addLinks());
 function watch(){const menu=document.getElementById('deHomeHamburgerMenu');if(menu)observer.observe(menu,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-045.js */

(function(){
 const definitions={
  home:{label:'Home',icon:'fa-house'},
  news:{label:'News',icon:'fa-newspaper'},
  blog:{label:'Blog',icon:'fa-pen-to-square'},
  books:{label:'Books',icon:'fa-book'},
  course:{label:'Courses',icon:'fa-graduation-cap'},
  profile:{label:'My Profile',icon:'fa-user'}
 };
 function fixMenuIcons(){
  const menu=document.getElementById('deHomeHamburgerMenu');
  if(!menu)return;
  menu.querySelectorAll('button[data-de-menu-mode]').forEach(btn=>{
   const item=definitions[btn.getAttribute('data-de-menu-mode')];
   if(!item)return;
   // The menu uses delegated click handling, so normalize only its child markup.
   btn.innerHTML='<i class="fa-solid '+item.icon+'" aria-hidden="true"></i><span>'+item.label+'</span>';
   btn.style.setProperty('display','flex','important');
   btn.style.setProperty('flex-direction','row','important');
   btn.style.setProperty('align-items','center','important');
   btn.style.setProperty('justify-content','flex-start','important');
   btn.style.setProperty('text-align','left','important');
  });
  menu.querySelectorAll('a.de-drawer-extra-link').forEach(a=>{
   const label=(a.getAttribute('data-de-extra-link')||'').toLowerCase();
   const extra={help:{label:'Help',icon:'fa-circle-question'},'how-to-use':{label:'How to Use',icon:'fa-book-open'},policy:{label:'Policy',icon:'fa-shield-halved'}}[label];
   if(extra)a.innerHTML='<i class="fa-solid '+extra.icon+'" aria-hidden="true"></i><span>'+extra.label+'</span>';
  });
  const logout=menu.querySelector('.de-drawer-logout');
  if(logout){
   const label=logout.querySelector('span')?.textContent?.trim()||'Logout';
   if(!logout.querySelector(':scope > i'))logout.insertAdjacentHTML('afterbegin','<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>');
   if(!logout.querySelector(':scope > span'))logout.insertAdjacentHTML('beforeend','<span>'+label+'</span>');
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fixMenuIcons);else fixMenuIcons();
 setTimeout(fixMenuIcons,300);setTimeout(fixMenuIcons,900);setTimeout(fixMenuIcons,1800);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-046.js */

(function(){
 const rows={home:['Home','fa-house'],news:['News','fa-newspaper'],blog:['Blog','fa-pen-to-square'],books:['Books','fa-book'],course:['Courses','fa-graduation-cap'],profile:['My Profile','fa-user']};
 const extras={'help':['Help','fa-circle-question'],'how-to-use':['How to Use','fa-book-open'],'policy':['Policy','fa-shield-halved']};
 function fix(){
   const menu=document.getElementById('deHomeHamburgerMenu');
   if(menu){
     Object.entries(rows).forEach(([mode,v])=>{
       const b=menu.querySelector('button[data-de-menu-mode="'+mode+'"]');if(!b)return;
       const [label,icon]=v;
       let i=b.querySelector(':scope > i'),sp=b.querySelector(':scope > span');
       if(!i||!sp||b.children.length!==2){b.innerHTML='<i class="fa-solid '+icon+'" aria-hidden="true"></i><span>'+label+'</span>';}
       else{i.className='fa-solid '+icon;i.setAttribute('aria-hidden','true');sp.textContent=label;}
     });
     Object.entries(extras).forEach(([key,v])=>{
       const a=menu.querySelector('a[data-de-extra-link="'+key+'"]');if(!a)return;
       const [label,icon]=v;let i=a.querySelector(':scope > i'),sp=a.querySelector(':scope > span');
       if(!i||!sp){a.innerHTML='<i class="fa-solid '+icon+'" aria-hidden="true"></i><span>'+label+'</span>';}
       else{i.className='fa-solid '+icon;i.setAttribute('aria-hidden','true');sp.textContent=label;}
     });
     const logout=menu.querySelector('button.de-drawer-logout');
     if(logout){let i=logout.querySelector(':scope > i'),sp=logout.querySelector(':scope > span');if(!i||!sp)logout.innerHTML='<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i><span>Logout</span>';else{i.className='fa-solid fa-right-from-bracket';sp.textContent='Logout';}}
   }
   document.getElementById('profileDisplayLogout')?.remove();
   document.getElementById('profileDisplayClose')?.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
 [250,700,1400].forEach(t=>setTimeout(fix,t));
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-047.js */

(function(){
 const paths={
  home:'<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
  news:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  blog:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  books:'<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 5h12M9 7v8M9 11h6"/>',
  course:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.4 1.9c-1.2 1-1.9 1.4-1.9 3M12 17h.01"/>',
  'how-to-use':'<path d="M5 3h11l3 3v15H5z"/><path d="M15 3v5h4M8 12h8M8 16h8"/>',
  policy:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
  logout:'<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>'
 };
 const labels={home:'Home',news:'News',blog:'Blog',books:'Books',course:'Courses',profile:'My Profile',help:'Help','how-to-use':'How to Use',policy:'Policy',logout:'Logout'};
 function svg(key){return '<svg class="de-menu-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(paths[key]||paths.help)+'</svg>';}
 function setRow(el,key,label){
   if(!el)return;
   el.querySelectorAll(':scope > i,:scope > svg.de-menu-svg').forEach(n=>n.remove());
   let span=el.querySelector(':scope > span');
   if(!span){span=document.createElement('span');el.appendChild(span)}
   span.textContent=label||labels[key]||key;
   el.insertAdjacentHTML('afterbegin',svg(key));
   el.style.setProperty('display','flex','important');
   el.style.setProperty('flex-direction','row','important');
   el.style.setProperty('align-items','center','important');
   el.style.setProperty('justify-content','flex-start','important');
   el.style.setProperty('text-align','left','important');
 }
 function fix(){
   const menu=document.getElementById('deHomeHamburgerMenu');
   if(menu){
     Object.keys(labels).filter(k=>!['help','how-to-use','policy','logout'].includes(k)).forEach(key=>{
       setRow(menu.querySelector('button[data-de-menu-mode="'+key+'"]'),key,labels[key]);
     });
     ['help','how-to-use','policy'].forEach(key=>setRow(menu.querySelector('a[data-de-extra-link="'+key+'"]'),key,labels[key]));
     // Keep exactly one drawer Logout button, preserving the original wired button when available.
     let logouts=Array.from(menu.querySelectorAll('button')).filter(b=>/logout/i.test((b.innerText||b.textContent||'').trim())||b.classList.contains('de-drawer-logout'));
     let logout=menu.querySelector('button.de-drawer-logout')||logouts[0];
     if(!logout){logout=document.createElement('button');logout.type='button';logout.className='de-drawer-logout';menu.appendChild(logout);}
     logouts.forEach(b=>{if(b!==logout)b.remove()});
     logout.classList.add('de-drawer-logout');
     setRow(logout,'logout','Logout');
   }
   // Remove duplicate profile-page controls only; do not touch the drawer Logout.
   document.getElementById('profileDisplayLogout')?.remove();
   document.getElementById('profileLogoutBtn')?.remove();
   document.getElementById('profileDisplayClose')?.remove();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
 [250,700,1400,2400].forEach(t=>setTimeout(fix,t));
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-048.js */

(function(){
 const applyMenuBanner=()=>{
  const menu=document.getElementById('deHomeHamburgerMenu');
  const brand=menu&&menu.querySelector('.de-drawer-brand');
  if(!brand)return;
  let img=brand.querySelector('img');
  if(!img){img=document.createElement('img');brand.prepend(img)}
  img.src='https://diplomaengineers.vercel.app/certificate%20logo.png';
  img.alt='Diploma Engineers';
  img.removeAttribute('width');img.removeAttribute('height');
  [...brand.children].forEach(el=>{if(el!==img)el.remove()});
 };
 applyMenuBanner();
 const menu=document.getElementById('deHomeHamburgerMenu');
 if(menu)new MutationObserver(applyMenuBanner).observe(menu,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',applyMenuBanner);
})();




/* ===== Original inline script block ===== */


/* Embedded from js/admin-script-049.js */

(function(){
 'use strict';
 function hideCourseCouponControls(){
  const form=document.getElementById('courseCreateForm');if(!form)return;
  const add=form.querySelector('#courseAddCouponBtn');
  const block=add?.closest('.course-field.course-wide')||add?.parentElement?.parentElement;
  if(block){block.style.setProperty('display','none','important');block.setAttribute('aria-hidden','true');}
  const wrap=form.querySelector('.de-course-select-wrap[data-de-course-dropdown="courseCouponsEditor"]');
  if(wrap){wrap.style.setProperty('display','none','important');wrap.setAttribute('aria-hidden','true');}
  ['deExistingCouponPicker','courseCouponsEditor','deAutoCouponInfo','courseAddCouponBtn','addSavedFounderCouponToCourse'].forEach(id=>{
   const el=document.getElementById(id);if(el&&form.contains(el)){el.style.setProperty('display','none','important');el.setAttribute('aria-hidden','true');}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hideCourseCouponControls,{once:true});else hideCourseCouponControls();
 new MutationObserver(hideCourseCouponControls).observe(document.documentElement,{childList:true,subtree:true});
})();




/* ===== Original inline script block ===== */

(function(){
 'use strict';
 function init(){
  const form=document.getElementById('courseCreateForm');if(!form||form.dataset.deDescriptionReady==='1')return;
  const $=id=>document.getElementById(id),title=$('courseTitle'),desc=$('courseDescription'),preview=$('deCourseDescriptionPreview'),make=$('deAutoCourseDescription'),reset=$('deResetCourseDescription');
  if(!title||!desc||!preview||!make)return;form.dataset.deDescriptionReady='1';let manual=false,generated='';
  const clean=v=>String(v||'').replace(/\s+/g,' ').trim();
  function selectedSubjects(){
   const box=$('courseSubjects');let values=[];
   if(box&&box.value)values=box.value.split(/[\n,;]+/).map(clean).filter(Boolean);
   if(!values.length&&box?.dataset?.subjectsBySemester){try{const m=JSON.parse(box.dataset.subjectsBySemester);values=Object.values(m).flat().map(clean).filter(Boolean)}catch{}}
   if(!values.length){document.querySelectorAll('#courseSubjectChoices input:checked').forEach(x=>{const t=x.closest('label')?.innerText||x.value;values.push(clean(t));});}
   return [...new Set(values)].slice(0,18);
  }
  function selectedSemesters(){const a=[...document.querySelectorAll('#courseSemesterChoices input:checked')].map(x=>clean(x.value||x.closest('label')?.innerText)).filter(Boolean);return a.length?a.join(', '):clean($('courseSemester')?.value)||'All Semesters';}
  function generate(){
   const name=clean(title.value)||'Diploma Engineering Course',branch=clean($('courseCategory')?.value)||'All Branches',sem=selectedSemesters(),subjects=selectedSubjects();
   const items=[...document.querySelectorAll('#courseItemsEditor .course-item-card')];
   const videoCount=items.filter(x=>x.querySelector('[data-field="type"]')?.value==='video').length;
   const pdfCount=items.filter(x=>x.querySelector('[data-field="type"]')?.value==='pdf').length;
   const audience=branch==='Common'?'Diploma Engineering students from all branches':branch+' diploma students';
   const subjectLine=subjects.length?subjects.map(x=>'• '+x).join('\n'):'• Core subjects selected for this course';
   const resourceLines=[];if(videoCount)resourceLines.push('• '+videoCount+' video lesson(s)');if(pdfCount)resourceLines.push('• '+pdfCount+' PDF / study resource(s)');
   const benefits=['• Understand important concepts in a clear, structured way','• Strengthen subject knowledge with focused learning','• Revise important topics and prepare more confidently for examinations','• Learn at your own pace and revisit the available resources'];
   const text=`${name}\n\nBuild your knowledge. Strengthen your concepts. Move one step closer to your engineering goals.\n\n📘 WHAT YOU WILL GET\n${subjectLine}${resourceLines.length?'\n'+resourceLines.join('\n'):'\n• Organised learning resources and course content as they are added'}\n• Course access for: ${sem}\n\n🎯 WHO IS THIS COURSE FOR?\n• ${audience}\n• Students who want to improve their fundamentals and subject understanding\n• Learners preparing for semester examinations, practical learning and academic growth\n\n🚀 WHAT YOU WILL ACHIEVE\n${benefits.join('\n')}\n\n💡 LEARNING MOTIVATION\nEvery expert engineer was once a beginner. Stay consistent, practise every day and keep learning — your hard work today builds your success tomorrow.\n\nStart learning with Diploma Engineers and take your next step towards success!`;
   return text;
  }
  function sync(){const val=desc.value||'';preview.textContent=val.trim()||'Your course description preview will appear here.';}
  function create(force){if(manual&&!force)return;generated=generate();desc.value=generated;sync();}
  make.addEventListener('click',()=>{manual=false;create(true);});
  reset?.addEventListener('click',()=>{manual=false;create(true);});
  desc.addEventListener('input',()=>{manual=desc.value!==generated;sync();});
  [title,$('courseCategory'),$('courseSemester'),$('courseSubjects'),$('courseItemsEditor')].forEach(el=>{if(!el)return;el.addEventListener('input',()=>create(false));el.addEventListener('change',()=>create(false));});
  $('courseSubjectChoices')?.addEventListener('change',()=>create(false));$('courseSemesterChoices')?.addEventListener('change',()=>create(false));
  const originalReset=window.resetForm;if(typeof originalReset==='function'&&!originalReset.__deDescWrapped){window.resetForm=function(...args){const r=originalReset.apply(this,args);manual=false;setTimeout(()=>{create(true);},80);return r;};window.resetForm.__deDescWrapped=true;}
  create(true);sync();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 const observer=new MutationObserver(()=>{const f=document.getElementById('courseCreateForm');if(f&&f.dataset.deDescriptionReady!=='1')init();});observer.observe(document.documentElement,{childList:true,subtree:true});
})();
