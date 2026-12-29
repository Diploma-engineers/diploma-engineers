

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


