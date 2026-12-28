
(function initDiplomaEngineersLiveBlogs(){
  const track=document.getElementById('deAppBlogsTrack');
  const modal=document.getElementById('deAppBlogModal');
  const modalBody=document.getElementById('deAppBlogModalBody');
  if(!track||!modal||!modalBody)return;
  const FIREBASE_BASE='https://diplomaengineers-869df-default-rtdb.firebaseio.com';
  let blogs=[];
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function titleOf(item){return String(item.title||item.name||'Untitled Blog');}
  function imageOf(item){return String(item.image||item.thumb||item.thumbnail||item.thumbnailUrl||item.imageUrl||item.coverImage||item.cover||'').trim();}
  function contentOf(item){return String(item.html||item.htmlCode||item.blogHtml||item.blogContent||item.contentHtml||item.content||item.body||item.text||item.desc||item.description||'No readable content is available for this blog.');}
  function ownerOf(item){return String(item.authorName||item.ownerName||item.uploaderName||item.createdByName||item.displayName||item.authorEmail||'Diploma Engineers');}
  function categoryOf(item){return String(item.category||item.cat||'Education');}
  function timestampOf(item){const raw=item.timestamp||item.createdAt||item.updatedAt||item.publishedAt||item.uploadedAt||item.date||0;const n=Number(raw);if(Number.isFinite(n)&&n>0)return n;const d=Date.parse(String(raw||''));return Number.isFinite(d)?d:0;}
  function dateOf(item){const n=timestampOf(item);return n?new Date(n).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'';}
  function isPublished(item){const status=String(item.status||item.publishStatus||'').toLowerCase();return item.published!==false&&item.isPublished!==false&&!['draft','unpublished','deleted','rejected','hidden','disabled'].includes(status);}
  function excerptOf(item){const box=document.createElement('div');box.innerHTML=contentOf(item);return String(box.textContent||box.innerText||'').replace(/\s+/g,' ').trim().slice(0,180);}
  function safeBlogHtml(raw){
    const parser=new DOMParser();const doc=parser.parseFromString(String(raw||''),'text/html');
    doc.querySelectorAll('script,style,iframe,object,embed,form,input,button,textarea,select,meta,link,base,svg,math').forEach(el=>el.remove());
    doc.querySelectorAll('*').forEach(el=>{
      [...el.attributes].forEach(attr=>{
        const name=attr.name.toLowerCase(),value=String(attr.value||'').trim();
        if(name.startsWith('on')||name==='srcdoc'||((name==='href'||name==='src'||name==='xlink:href')&&/^\s*javascript:/i.test(value)))el.removeAttribute(attr.name);
      });
      if(el.tagName==='IMG'){
        const src=el.getAttribute('src')||'';
        if(!/^https?:\/\//i.test(src))el.remove();
        else {el.setAttribute('loading','lazy');el.setAttribute('referrerpolicy','no-referrer');}
      }
      if(el.tagName==='A'){
        const href=el.getAttribute('href')||'';
        if(!/^(https?:\/\/|mailto:|tel:|#)/i.test(href))el.removeAttribute('href');
        else {el.setAttribute('target','_blank');el.setAttribute('rel','noopener noreferrer');}
      }
    });
    return doc.body.innerHTML;
  }
  function card(item){
    const image=imageOf(item);const excerpt=excerptOf(item);
    return `<button type="button" class="de-app-blog-card" data-de-blog-id="${esc(item.id)}" aria-label="Read ${esc(titleOf(item))}">
      <div class="de-app-blog-thumb">${image?`<img src="${esc(image)}" alt="${esc(titleOf(item))}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">`:'<i class="fa-solid fa-pen-nib"></i>'}</div>
      <div class="de-app-blog-card-body"><span class="de-app-blog-tag"><i class="fa-solid fa-pen-nib"></i> ${esc(categoryOf(item))}</span><h3>${esc(titleOf(item))}</h3><p class="de-app-blog-excerpt">${esc(excerpt||'Read this latest article from Diploma Engineers.')}</p><div class="de-app-blog-meta"><span>${esc(ownerOf(item))}${dateOf(item)?' • '+esc(dateOf(item)):''}</span><b class="de-app-blog-read">Read Blog <i class="fa-solid fa-arrow-right"></i></b></div></div>
    </button>`;
  }
  function bindBlogCards(root){root.querySelectorAll('[data-de-blog-id]').forEach(btn=>btn.addEventListener('click',()=>openBlog(btn.dataset.deBlogId)));}
  function renderTrack(){
    if(!blogs.length){track.innerHTML='<div class="de-app-blog-state"><i class="fa-regular fa-newspaper"></i> No blogs published yet. New Admin blogs will appear here.</div>';return;}
    track.innerHTML=blogs.slice(0,12).map(card).join('');bindBlogCards(track);
  }
  function openBlog(id){
    const item=blogs.find(x=>x.id===String(id));if(!item)return;
    const image=imageOf(item);const raw=contentOf(item);const content=/<\/?[a-z][\s\S]*>/i.test(raw)?safeBlogHtml(raw):`<p>${esc(raw).replace(/\n/g,'<br>')}</p>`;
    const ext=String(item.link||item.externalLink||'').trim();let external='';try{const u=new URL(ext);if(['http:','https:'].includes(u.protocol))external=`<p style="margin-top:20px"><a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer"><strong>Open related link <i class="fa-solid fa-arrow-up-right-from-square"></i></strong></a></p>`;}catch(_){}
    modalBody.innerHTML=`<h2 class="de-app-blog-article-title">${esc(titleOf(item))}</h2><div class="de-app-blog-article-meta">${esc(categoryOf(item))} • ${esc(ownerOf(item))}${dateOf(item)?' • '+esc(dateOf(item)):''}</div>${image?`<img class="de-app-blog-article-image" src="${esc(image)}" alt="${esc(titleOf(item))}" referrerpolicy="no-referrer">`:''}<div class="de-app-blog-article-content">${content}</div>${external}`;
    modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  }
  function openAll(){
    modalBody.innerHTML=`<h2 class="de-app-blog-article-title">All Latest Blogs</h2><div class="de-app-blog-article-meta">${blogs.length} published article${blogs.length===1?'':'s'} • Newest first</div><div class="de-app-blog-all-list">${blogs.map(item=>{const image=imageOf(item);return `<button type="button" class="de-app-blog-all-row" data-de-blog-id="${esc(item.id)}">${image?`<img src="${esc(image)}" alt="" loading="lazy">`:'<span class="de-app-blog-all-icon"><i class="fa-solid fa-pen-nib"></i></span>'}<span style="min-width:0"><strong>${esc(titleOf(item))}</strong><small>${esc(categoryOf(item))} • ${esc(dateOf(item))}</small></span></button>`}).join('')}</div>`;
    modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';bindBlogCards(modalBody);
  }
  function closeModal(){modal.classList.remove('show');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
  async function loadBlogs(){
    try{
      const response=await fetch(FIREBASE_BASE+'/blogs.json?landing='+Date.now(),{cache:'no-store',headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error('Firebase HTTP '+response.status);
      const raw=await response.json();blogs=[];
      if(raw&&typeof raw==='object')Object.entries(raw).forEach(([id,value])=>{if(value&&typeof value==='object'&&isPublished(value))blogs.push({id,...value});});
      blogs.sort((a,b)=>timestampOf(b)-timestampOf(a));renderTrack();
      const requested=new URLSearchParams(location.search).get('blogId');if(requested)openBlog(requested);
    }catch(error){console.error('[Diploma Engineers] Blogs load failed:',error);track.innerHTML='<div class="de-app-blog-state"><i class="fa-solid fa-triangle-exclamation"></i> Blogs could not be loaded. Please refresh the page.</div>';}
  }
  document.getElementById('deAppBlogsPrev')?.addEventListener('click',()=>track.scrollBy({left:-290,behavior:'smooth'}));
  document.getElementById('deAppBlogsNext')?.addEventListener('click',()=>track.scrollBy({left:290,behavior:'smooth'}));
  document.getElementById('deAppBlogsAll')?.addEventListener('click',openAll);
  document.getElementById('deAppBlogModalClose')?.addEventListener('click',closeModal);
  modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('show'))closeModal();});
  window.deRefreshAppBlogs=loadBlogs;
  loadBlogs();
})();
