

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


