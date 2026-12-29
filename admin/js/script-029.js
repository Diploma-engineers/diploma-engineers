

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


