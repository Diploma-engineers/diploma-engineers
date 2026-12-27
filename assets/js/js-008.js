
/* Embedded from js/admin-script-009.js */

(function(){
  const M={
    'house':'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
    'newspaper':'<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    'book':'<path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v12H8a3 3 0 0 1-3-3z"/><path d="M8 4.5v12.2A3.3 3.3 0 0 1 11.3 20M9 9h7M9 12h7"/>',
    'book-open':'<path d="M3.5 5.5c2.8-.8 5.8-.2 8.5 2v13c-2.7-2.2-5.7-2.8-8.5-2z"/><path d="M20.5 5.5c-2.8-.8-5.8-.2-8.5 2v13c2.7-2.2 5.7-2.8 8.5-2z"/>',
    'graduation-cap':'<path d="m3 9 9-4.5L21 9l-9 4.5z"/><path d="M6 11.5V16c3.5 2.4 8.5 2.4 12 0v-4.5M21 9v6"/>',
    'cloud-arrow-up':'<path d="M7 18h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.5-1.5A4.2 4.2 0 0 0 7 18z"/><path d="M12 15V9M9.5 11.5 12 9l2.5 2.5"/>',
    'database':'<ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v7c0 1.7 3.1 3 7 3s7-1.3 7-3V5M5 12v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7"/>',
    'server':'<rect x="4" y="4" width="16" height="6" rx="1"/><rect x="4" y="14" width="16" height="6" rx="1"/><path d="M8 7h.01M8 17h.01M11 7h6M11 17h6"/>',
    'file-pdf':'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M8 15h2.5a1.5 1.5 0 0 0 0-3H8v5M12 12v5M12 12h2a1.5 1.5 0 0 1 0 3h-2"/>',
    'file-code':'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M10 12l-2 2 2 2M14 12l2 2-2 2"/>',
    'image':'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 3 3 2-2 6 6"/>',
    'link':'<path d="M10 13.5 14 9.5"/><path d="M8 16H6.5a4 4 0 0 1 0-8H10M14 8h3.5a4 4 0 0 1 0 8H14"/>',
    'arrow-left':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'arrow-up-right-from-square':'<path d="M14 5h5v5M19 5l-8 8"/><path d="M18 13v5H5V5h5"/>',
    'right-from-bracket':'<path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10"/>',
    'right-to-bracket':'<path d="M14 5h5v14h-5M10 8l-4 4 4 4M6 12h10"/>',
    'user':'<circle cx="12" cy="8" r="3.5"/><path d="M5 21a7 7 0 0 1 14 0"/>',
    'user-shield':'<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="m18 11 3 1.5v3.2c0 2.2-1.4 4-3 4.8-1.6-.8-3-2.6-3-4.8v-3.2z"/>',
    'user-gear':'<circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="M17 8v4M15 10h4"/>',
    'user-pen':'<circle cx="8.5" cy="8" r="3"/><path d="M3 20a5.5 5.5 0 0 1 11 0M14 17l5-5 2 2-5 5-3 1z"/>',
    'file-pen':'<path d="M6 3h8l4 4v8"/><path d="M14 3v5h5M4 21h10"/><path d="m13 17 5-5 2 2-5 5-3 1z"/>',
    'ranking-star':'<path d="M7 21V10h4v11M13 21V5h4v16M3 21h18"/><path d="m19 2 .6 1.5L21 4l-1.4.5L19 6l-.6-1.5L17 4l1.4-.5z"/>',
    'coins':'<ellipse cx="9" cy="8" rx="5.5" ry="2.5"/><path d="M3.5 8v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V8M14.5 11.5c3 0 5-1 5-2.5s-2-2.5-5-2.5"/>',
    'fire':'<path d="M12 22c4.5 0 7-3 7-6.5 0-2.5-1.3-4.7-3.8-6.8.1 2.4-1 3.7-2.2 4.4.2-4.7-2.5-8-5.5-10.1.2 4-3.5 6.6-3.5 11 0 4.3 3.3 8 8 8z"/>',
    'plus':'<path d="M12 5v14M5 12h14"/>',
    'xmark':'<path d="m6 6 12 12M18 6 6 18"/>',
    'trash':'<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/>',
    'rotate':'<path d="M4 12a8 8 0 0 1 13.5-5.8L20 8"/><path d="M20 4v4h-4M20 12a8 8 0 0 1-13.5 5.8L4 16"/><path d="M4 20v-4h4"/>',
    'rotate-left':'<path d="M20 12a8 8 0 0 0-13.5-5.8L4 8"/><path d="M4 4v4h4M4 12a8 8 0 0 0 13.5 5.8L20 16"/><path d="M20 20v-4h-4"/>',
    'save':'<path d="M5 3h12l3 3v15H4V3z"/><path d="M8 3v6h8V3M8 21v-6h8v6"/>',
    'floppy-disk':'<path d="M5 3h12l3 3v15H4V3z"/><path d="M8 3v6h8V3M8 21v-6h8v6"/>',
    'eye':'<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/>',
    'circle-check':'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    'triangle-exclamation':'<path d="m12 4 9 16H3z"/><path d="M12 9v5M12 17h.01"/>',
    'globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    'envelope':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    'share-nodes':'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    'bolt':'<path d="m13 2-9 12h7l-1 8 9-12h-7z"/>',
    'layer-group':'<path d="m12 3 9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>',
    'users-gear':'<circle cx="8" cy="8" r="3"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0"/><path d="M17 8v4M15 10h4"/>',
    'camera':'<path d="M4 7h4l1.5-2h5L16 7h4v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
    'chevron-down':'<path d="m6 9 6 6 6-6"/>',
    'chevron-right':'<path d="m9 6 6 6-6 6"/>',
    'right-left':'<path d="M3 8h14M13 4l4 4-4 4M21 16H7M11 12l-4 4 4 4"/>',
    'bold':'<path d="M7 4h5a4 4 0 0 1 0 8H7z"/><path d="M7 12h6a4 4 0 0 1 0 8H7z"/>',
    'italic':'<path d="M10 4h8M6 20h8M13 4 9 20"/>',
    'underline':'<path d="M7 4v6a5 5 0 0 0 10 0V4"/><path d="M5 20h14"/>',
    'list-ul':'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    'list-ol':'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 5v2M3 7h2M3 12h2M3 11a1 1 0 0 1 2 0c0 1-2 1-2 2h2M3 17c0-1 2-1 2 0s-2 1-2 2h2"/>',
    'eraser':'<path d="m7 17 9-9 4 4-9 9H7z"/><path d="M4 20h11"/>',
    'pen-nib':'<path d="m7 17 10-10 3 3-10 10-5 1z"/><path d="m14 7 3 3"/>',
    'pen':'<path d="m4 20 1-5L16 4a2 2 0 0 1 3 3L8 19z"/><path d="m14 6 4 4"/>',
    'magnifying-glass':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    'filter':'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
    'plus':'<path d="M12 5v14M5 12h14"/>',
    'spinner':'<path d="M12 3a9 9 0 1 0 9 9"/>'
  };
  function iconName(el){
    const c=[...el.classList];
    return c.find(x=>x.startsWith('fa-') && !['fa-solid','fa-brands','fa-regular','fa-spin','fa-fw','fa-lg'].includes(x))?.slice(3) || '';
  }
  function replace(root=document){
    root.querySelectorAll?.('i[class*="fa-"]:not(.de-converted)').forEach(el=>{
      const name=iconName(el);
      const path=M[name] || '<circle cx="12" cy="12" r="7"/><path d="M12 8v8M8 12h8"/>';
      const wrap=document.createElement('span');
      wrap.className='de-inline-icon'+(el.classList.contains('fa-spin')?' fa-spin':'');
      wrap.setAttribute('aria-hidden','true');
      wrap.innerHTML='<svg viewBox="0 0 24 24" focusable="false">'+path+'</svg>';
      el.replaceWith(wrap);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>replace()); else replace();
  new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.nodeType===1) replace(n)}))).observe(document.documentElement,{childList:true,subtree:true});
})();

