                                                                                                                                                                                                                                                                                   
     import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";                                                                                                                                                                                                            
     import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";                                                                                                                                                                                           
     const firebaseConfig = {                                                                                                                                                                                                                                                                                
       apiKey: "AIzaSyAbg1Q1ZPgF7mwaxyin7iglla01eDk_tKo",                                                                                                                                                                                                                                                   
       authDomain: "diplomaengineers-869df.firebaseapp.com",                                                                                                                                                                                                                                                 
       databaseURL: "https://diplomaengineers-869df-default-rtdb.firebaseio.com",                                                                                                                                                                                                                           
       projectId: "diplomaengineers-869df",                                                                                                                                                                                                                                                                  
       storageBucket: "diplomaengineers-869df.appspot.com",                                                                                                                                                                                                                                                  
       messagingSenderId: "356779436080",                                                                                                                                                                                                                                                                    
       appId: "1:356779436080:web:4b28da380e547420d0e5f5"                                                                                                                                                                                                                                                   
     };                                                                                                                                                                                                                                                                                                      
     const app = initializeApp(firebaseConfig);                                                                                                                                                                                                                                                              
     const db = getDatabase(app);                                                                                                                                                                                                                                                                            
     const newsList = document.getElementById("newsList");                                                                                                                                                                                                                                                   
     function escapeHTML(value) {                                                                                                                                                                                                                                                                            
       return String(value ?? "")                                                                                                                                                                                                                                                                            
         .replaceAll("&", "&amp;")                                                                                                                                                                                                                                                                           
         .replaceAll("<", "&lt;")                                                                                                                                                                                                                                                                            
         .replaceAll(">", "&gt;")                                                                                                                                                                                                                                                                            
         .replaceAll('"', "&quot;")                                                                                                                                                                                                                                                                          
         .replaceAll("'", "&#039;");                                                                                                                                                                                                                                                                         
     }                                                                                                                                                                                                                                                                                                       
     function validURL(value) {                                                                                                                                                                                                                                                                              
       try {                                                                                                                                                                                                                                                                                                 
         const url = new URL(value);                                                                                                                                                                                                                                                                         
         return (url.protocol === "http:" || url.protocol === "https:");                                                                                                                                                                                                                                   
       } catch {                                                                                                                                                                                                                                                                                             
         return false;                                                                                                                                                                                                                                                                                       
       }                                                                                                                                                                                                                                                                                                     
     }                                                                                                                                                                                                                                                                                                       
     function loadNews() {                                                                                                                                                                                                                                                                                   
       const newsRef = ref(db, "news");                                                                                                                                                                                                                                                                      
       onValue(newsRef, snapshot => {                                                                                                                                                                                                                                                                        
         if (!newsList) return;                                                                                                                                                                                                                                                                              
         newsList.innerHTML = "";                                                                                                                                                                                                                                                                            
         if (!snapshot.exists()) {                                                                                                                                                                                                                                                                           
           newsList.innerHTML = `                                                                                                                                                                                                                                                                           
             <div class="empty">                                                                                                                                                                                                                                                                            
               <i class="fa-regular fa-newspaper" style="font-size:32px;"></i>                                                                                                                                                                                                                             
               <p>कोई News या Update उपलब्ध नहीं है।</p>                                                                                                                                                                                                                                                   
             </div>                                                                                                                                                                                                                                                                                         
           `;                                                                                                                                                                                                                                                                                               
           return;                                                                                                                                                                                                                                                                                           
         }                                                                                                                                                                                                                                                                                                   
         const newsArray = [];                                                                                                                                                                                                                                                                               
         snapshot.forEach(child => {                                                                                                                                                                                                                                                                         
           newsArray.push({                                                                                                                                                                                                                                                                                  
             id: child.key,                                                                                                                                                                                                                                                                                  
             data: child.val() || {}                                                                                                                                                                                                                                                                       
           });                                                                                                                                                                                                                                                                                               
         });                                                                                                                                                                                                                                                                                                 
         newsArray.sort((a, b) => getNewsTimestamp(b.data) - getNewsTimestamp(a.data)); // Latest upload first                                                                                                                                                                                                                                                           
         window.__DE_INDEX_NEWS_CACHE = Object.create(null);
         newsArray.forEach(item => {
           window.__DE_INDEX_NEWS_CACHE[String(item.id)] = item.data;
           createNewsCard(item.id, item.data);
         });                                                                                                                                                                                                                                      
       }, error => {                                                                                                                                                                                                                                                                                         
         console.error(error);                                                                                                                                                                                                                                                                               
         if (newsList) {                                                                                                                                                                                                                                                                                     
           newsList.innerHTML = `                                                                                                                                                                                                                                                                           
             <div class="error-box">                                                                                                                                                                                                                                                                        
               <p>Data Load करने में समस्या हुई। कृपया पुनः प्रयास करें।</p>                                                                                                                                                                                                                               
             </div>                                                                                                                                                                                                                                                                                         
           `;                                                                                                                                                                                                                                                                                               
         }                                                                                                                                                                                                                                                                                                   
       });                                                                                                                                                                                                                                                                                                   
     }                                                                                                                                                                                                                                                                                                       
     function getNewsTimestamp(item) {
       const raw = Number(item?.timestamp || item?.createdAt || item?.uploadedAt || item?.updatedAt || 0);
       if (!Number.isFinite(raw) || raw <= 0) return 0;
       return raw < 1000000000000 ? raw * 1000 : raw;
     }
     function formatNewsUploadedAt(item) {
       const stamp = getNewsTimestamp(item);
       if (stamp) {
         const date = new Date(stamp);
         if (!Number.isNaN(date.getTime())) {
           return date.toLocaleString("en-IN", {
             day: "2-digit", month: "short", year: "numeric",
             hour: "2-digit", minute: "2-digit", hour12: true
           });
         }
       }
       return String(item?.date || item?.createdDate || "Upload date unavailable");
     }
     function safeNewsContentHtml(item) {
       const rawHtml = String(item?.html || item?.htmlContent || item?.contentHtml || "").trim();
       const textValue = String(item?.text || item?.desc || item?.description || item?.details || item?.content || item?.body || "");
       if (!rawHtml) {
         return escapeHTML(textValue).replace(/\r?\n/g, "<br>");
       }
       const parsed = new DOMParser().parseFromString(`<div>${rawHtml}</div>`, "text/html");
       const root = parsed.body.firstElementChild;
       if (!root) return escapeHTML(textValue).replace(/\r?\n/g, "<br>");
       const allowed = new Set(["p","br","strong","b","em","i","u","ul","ol","li","h1","h2","h3","h4","blockquote","a","img","div","span","hr","table","thead","tbody","tr","th","td","sup","sub"]);
       const blocked = new Set(["script","style","iframe","object","embed","form","input","button","textarea","select","option","video","audio","svg","math","link","meta"]);
       function clean(node) {
         [...node.childNodes].forEach(child => {
           if (child.nodeType !== Node.ELEMENT_NODE) return;
           const tag = child.tagName.toLowerCase();
           if (blocked.has(tag)) { child.remove(); return; }
           clean(child);
           if (!allowed.has(tag)) {
             child.replaceWith(...child.childNodes);
             return;
           }
           [...child.attributes].forEach(attr => {
             const name = attr.name.toLowerCase();
             if (tag === "a" && name === "href") {
               try {
                 const u = new URL(attr.value, window.location.href);
                 if (!["http:","https:","mailto:"].includes(u.protocol)) child.removeAttribute(attr.name);
               } catch { child.removeAttribute(attr.name); }
             } else if (tag === "img" && name === "src") {
               if (!validURL(attr.value)) child.removeAttribute(attr.name);
             } else if ((tag === "a" && ["title"].includes(name)) || (tag === "img" && ["alt","title"].includes(name))) {
               // Keep only safe descriptive attributes.
             } else {
               child.removeAttribute(attr.name);
             }
           });
           if (tag === "a" && child.getAttribute("href")) {
             child.setAttribute("target", "_blank");
             child.setAttribute("rel", "noopener noreferrer");
           }
           if (tag === "img" && !child.getAttribute("src")) child.remove();
         });
       }
       clean(root);
       return root.innerHTML || escapeHTML(textValue).replace(/\r?\n/g, "<br>");
     }
     function ensureNewsReader() {
       let overlay = document.getElementById("deNewsReaderOverlay");
       if (overlay) return overlay;
       overlay = document.createElement("div");
       overlay.id = "deNewsReaderOverlay";
       overlay.className = "de-news-reader-backdrop";
       overlay.setAttribute("aria-hidden", "true");
       overlay.innerHTML = `
         <section class="de-news-reader" role="dialog" aria-modal="true" aria-labelledby="deNewsReaderTitle">
           <div class="de-news-reader-head">
             <span class="de-news-reader-brand"><i class="fa-regular fa-bell"></i> DIPLOMA ENGINEERS · NEWS</span>
             <button type="button" class="de-news-reader-close" aria-label="Close news" title="Close">&times;</button>
           </div>
           <div class="de-news-reader-content" id="deNewsReaderContent"></div>
         </section>`;
       document.body.appendChild(overlay);
       const close = () => closeNewsReader();
       overlay.querySelector(".de-news-reader-close").addEventListener("click", close);
       overlay.addEventListener("click", event => { if (event.target === overlay) close(); });
       document.addEventListener("keydown", event => {
         if (event.key === "Escape" && overlay.classList.contains("is-open")) close();
       });
       return overlay;
     }
     function openNewsReader(id) {
       const item = window.__DE_INDEX_NEWS_CACHE?.[String(id)];
       if (!item) return;
       const overlay = ensureNewsReader();
       const content = overlay.querySelector("#deNewsReaderContent");
       const title = item.title || "Untitled News";
       const category = item.cat || item.category || "News";
       const author = item.authorName || item.ownerName || item.uploaderName || item.createdByName || item.author || item.by || "Diploma Engineers";
       const image = item.thumb || item.image || item.thumbnail || item.thumbnailUrl || "";
       const pdf = item.pdf || item.pdfUrl || item.fileUrl || "";
       const link = item.link || item.externalLink || "";
       const imageBlock = validURL(image) ? `<img class="de-news-reader-image" src="${escapeHTML(image)}" alt="${escapeHTML(title)}" loading="lazy">` : "";
       const links = [];
       if (validURL(pdf)) links.push(`<a class="de-news-reader-link" href="${escapeHTML(pdf)}" target="_blank" rel="noopener"><i class="fa-solid fa-file-pdf"></i> Open Attachment</a>`);
       if (validURL(link)) links.push(`<a class="de-news-reader-link" href="${escapeHTML(link)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Link</a>`);
       content.innerHTML = `
         <span class="de-news-reader-category">${escapeHTML(category)}</span>
         <h2 class="de-news-reader-title" id="deNewsReaderTitle">${escapeHTML(title)}</h2>
         <div class="de-news-reader-meta"><span><i class="fa-regular fa-clock"></i> ${escapeHTML(formatNewsUploadedAt(item))}</span><span><i class="fa-regular fa-user"></i> ${escapeHTML(author)}</span></div>
         ${imageBlock}
         <div class="de-news-reader-body">${safeNewsContentHtml(item)}</div>
         ${links.length ? `<div class="de-news-reader-links">${links.join("")}</div>` : ""}`;
       overlay.classList.add("is-open");
       overlay.setAttribute("aria-hidden", "false");
       document.body.classList.add("de-news-reader-open");
       overlay.querySelector(".de-news-reader-close")?.focus();
     }
     function closeNewsReader() {
       const overlay = document.getElementById("deNewsReaderOverlay");
       if (!overlay) return;
       overlay.classList.remove("is-open");
       overlay.setAttribute("aria-hidden", "true");
       document.body.classList.remove("de-news-reader-open");
     }
     window.openNewsReader = openNewsReader;
     window.closeNewsReader = closeNewsReader;
     function createNewsCard(id, n) {
       const title = n.title || "Untitled News";
       const category = n.cat || n.category || "NEWS";
       const uploadedAt = formatNewsUploadedAt(n);
       const card = document.createElement("article");
       card.className = "de-news-row";
       card.id = `card-${id}`;
       const top = document.createElement("div");
       top.className = "de-news-row-top";
       const heading = document.createElement("h2");
       heading.className = "de-news-row-title";
       heading.textContent = title;
       const view = document.createElement("button");
       view.type = "button";
       view.className = "de-news-view-btn";
       view.innerHTML = `View <i class="fa-solid fa-arrow-right"></i>`;
       view.addEventListener("click", () => openNewsReader(id));
       top.append(heading, view);
       const meta = document.createElement("div");
       meta.className = "de-news-row-meta";
       meta.innerHTML = `<span class="de-news-row-category">${escapeHTML(category)}</span><span><i class="fa-regular fa-calendar"></i> Uploaded: ${escapeHTML(uploadedAt)}</span>`;
       card.append(top, meta);
       newsList.appendChild(card);
     }
     loadNews();                                                                                                                                                                                                                                                                                             
     /* =========================================================
      COURSE CAROUSEL JAVASCRIPT
 ========================================================= */                                                                                                                                                                                                                                               
 (function () {                                                                                                                                                                                                                                                                                              
   const wrapper =                                                                                                                                                                                                                                                                                           
     document.getElementById("courseCarouselWrapper");                                                                                                                                                                                                                                                       
   const thumb =                                                                                                                                                                                                                                                                                             
     document.getElementById("courseScrollThumb");                                                                                                                                                                                                                                                           
   if (!wrapper || !thumb) return;                                                                                                                                                                                                                                                                         
   /* -----------------------------------------                                                                                                                                                                                                                                                             
      MANUAL LEFT / RIGHT SCROLL                                                                                                                                                                                                                                                                             
   ----------------------------------------- */                                                                                                                                                                                                                                                             
   window.courseCarouselScroll = function(direction) {                                                                                                                                                                                                                                                      
     const card =                                                                                                                                                                                                                                                                                            
       wrapper.querySelector(".course-slide-card");                                                                                                                                                                                                                                                          
     if (!card) return;                                                                                                                                                                                                                                                                                      
     const gap = 18;                                                                                                                                                                                                                                                                                         
     const amount =                                                                                                                                                                                                                                                                                          
       card.offsetWidth + gap;                                                                                                                                                                                                                                                                               
     wrapper.scrollBy({                                                                                                                                                                                                                                                                                      
       left: direction * amount,                                                                                                                                                                                                                                                                            
       behavior: "smooth"                                                                                                                                                                                                                                                                                    
     });                                                                                                                                                                                                                                                                                                     
   };                                                                                                                                                                                                                                                                                                        
   /* -----------------------------------------                                                                                                                                                                                                                                                             
      UPDATE SCROLL INDICATOR                                                                                                                                                                                                                                                                                
   ----------------------------------------- */                                                                                                                                                                                                                                                             
   function updateCourseScrollBar() {                                                                                                                                                                                                                                                                        
     const maxScroll =                                                                                                                                                                                                                                                                                       
       wrapper.scrollWidth - wrapper.clientWidth;                                                                                                                                                                                                                                                            
     if (maxScroll <= 0) {                                                                                                                                                                                                                                                                                   
       thumb.style.left = "0px";                                                                                                                                                                                                                                                                             
       thumb.style.width = "100%";                                                                                                                                                                                                                                                                           
       return;                                                                                                                                                                                                                                                                                               
     }                                                                                                                                                                                                                                                                                                       
     const trackWidth = 130;                                                                                                                                                                                                                                                                                 
     const thumbWidth =                                                                                                                                                                                                                                                                                      
       Math.max(                                                                                                                                                                                                                                                                                             
         30,                                                                                                                                                                                                                                                                                                 
         (wrapper.clientWidth / wrapper.scrollWidth)                                                                                                                                                                                                                                                         
         * trackWidth                                                                                                                                                                                                                                                                                       
       );                                                                                                                                                                                                                                                                                                    
     const maxThumbLeft =                                                                                                                                                                                                                                                                                    
       trackWidth - thumbWidth;                                                                                                                                                                                                                                                                              
     const percentage =                                                                                                                                                                                                                                                                                      
       wrapper.scrollLeft / maxScroll;                                                                                                                                                                                                                                                                       
     thumb.style.width =                                                                                                                                                                                                                                                                                     
       thumbWidth + "px";                                                                                                                                                                                                                                                                                    
     thumb.style.left =                                                                                                                                                                                                                                                                                      
       (percentage * maxThumbLeft) + "px";                                                                                                                                                                                                                                                                  
   }                                                                                                                                                                                                                                                                                                         
   wrapper.addEventListener(                                                                                                                                                                                                                                                                                 
     "scroll",                                                                                                                                                                                                                                                                                               
     updateCourseScrollBar,                                                                                                                                                                                                                                                                                  
     { passive: true }                                                                                                                                                                                                                                                                                       
   );                                                                                                                                                                                                                                                                                                        
   window.addEventListener(                                                                                                                                                                                                                                                                                 
     "resize",                                                                                                                                                                                                                                                                                               
     updateCourseScrollBar                                                                                                                                                                                                                                                                                   
   );                                                                                                                                                                                                                                                                                                        
   setTimeout(                                                                                                                                                                                                                                                                                               
     updateCourseScrollBar,                                                                                                                                                                                                                                                                                  
     100                                                                                                                                                                                                                                                                                                     
   );                                                                                                                                                                                                                                                                                                        
 })();                                                                                                                                                                                                                                                                                                       
 function closeWidget() {                                                                                                                                                                                                                                                                                    
   const widget = document.getElementById('floatingAppWidget');                                                                                                                                                                                                                                              
   if (!widget) return;                                                                                                                                                                                                                                                                                      
   widget.style.transition = 'opacity .25s ease, transform .25s ease';                                                                                                                                                                                                                                       
   widget.style.opacity = '0';                                                                                                                                                                                                                                                                               
   widget.style.transform = 'translateX(-24px) translateY(8px) scale(.96)';                                                                                                                                                                                                                                  
   widget.style.pointerEvents = 'none';                                                                                                                                                                                                                                                                      
   setTimeout(() => { widget.remove(); }, 260);                                                                                                                                                                                                                                                              
 }                                                                                                                                                                                                                                                                                                           
   