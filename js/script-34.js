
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
      },30);
    };
  }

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

