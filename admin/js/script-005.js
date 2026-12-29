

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


