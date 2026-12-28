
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
    const when=data.date||data.uploadedAt||data.publishedAt||fmt(data.timestamp||data.createdAt||data.updatedAt);
    const category=data.category||data.cat||data.branch||'';
    const title=data.title||data.name||('Untitled '+String(type||'Content'));

    if(labelEl) labelEl.textContent=String(type||'CONTENT').toUpperCase();
    if(titleEl) titleEl.textContent=title;
    if(metaEl) metaEl.innerHTML='<b>Uploaded by:</b> '+escapeHTML(owner)+' &nbsp;•&nbsp; '+escapeHTML(when)+(category?' &nbsp;•&nbsp; '+escapeHTML(category):'');

    const image=data.thumb||data.image||data.thumbnail||data.thumbnailUrl||data.imageUrl||data.coverImage||data.cover||'';
    if(imgEl){
      imgEl.onerror=function(){this.hidden=true; this.removeAttribute('src');};
      if(image){imgEl.src=image;imgEl.hidden=false;}else{imgEl.hidden=true;imgEl.removeAttribute('src');}
    }

    // Support the different field names used by old and new News/Blog/Book records.
    const html=data.html||data.htmlCode||data.blogHtml||data.blogContent||data.contentHtml||data.content||data.body||data.newsText||data.newsContent||data.text||data.description||data.desc||'';
    const pdf=data.pdf||data.pdfUrl||data.pdfLink||data.fileUrl||data.fileLink||data.documentUrl||'';
    const external=data.link||data.url||data.externalLink||data.file||'';

    if(bodyEl){
      bodyEl.innerHTML='';
      if(html && String(html).trim()){
        const raw=String(html).trim();
        // If the stored value contains HTML, render it. Plain text is shown safely.
        if(/<\/?[a-z][\s\S]*>/i.test(raw)) bodyEl.innerHTML=raw;
        else bodyEl.textContent=raw;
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
        a.innerHTML='<i class="fa-solid fa-file-pdf"></i> Open PDF';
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



