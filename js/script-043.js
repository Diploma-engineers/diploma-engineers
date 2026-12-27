
window.deShareArticle=async function(article){
  const title=String(article.title||'Diploma Engineers');
  const url=String(article.url||location.href);
  const data={title,text:title,url};
  if(navigator.share){
    if(article.image && navigator.canShare){
      try{
        const response=await fetch(article.image);
        if(response.ok){
          const blob=await response.blob();
          if(blob.type.startsWith('image/')){
            const ext=blob.type.includes('png')?'png':blob.type.includes('webp')?'webp':'jpg';
            const file=new File([blob],'diploma-engineers.'+ext,{type:blob.type});
            const withImage={...data,files:[file]};
            if(navigator.canShare(withImage)){
              await navigator.share(withImage);return;
            }
          }
        }
      }catch(e){if(e.name==='AbortError')return;}
    }
    try{await navigator.share(data);return;}catch(e){if(e.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(title+'\\n'+url);alert('Title and link copied.');}
  catch(e){prompt('Copy title and link:',title+'\\n'+url);}
};
document.getElementById('deBlogShareButton')?.addEventListener('click',function(){
  if(window.__deBlogShare)window.deShareArticle(window.__deBlogShare);
});
// Allow the explicit My Profile drawer action through the existing profile guard.
window.drawerNavigate=function(page){
  closeAppDrawer();
  if(page==='profilePage'){
    window.__deProfileIconRoutePermit=true;
    try{if(typeof window.navigateTo==='function')window.navigateTo(page,true);}
    finally{window.__deProfileIconRoutePermit=false;}
  }else if(typeof window.navigateTo==='function')window.navigateTo(page);
};
