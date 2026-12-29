

/* Embedded from js/admin-script-028.js */

(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 let couponWrap=null,semesterWrap=null,refreshQueued=false;
 function makeWrap(id,title,kind){
   const source=$(id);if(!source||!source.parentElement)return null;
   let wrap=document.querySelector('[data-de-course-dropdown="'+id+'"]');
   if(!wrap){wrap=document.createElement('div');wrap.className='de-course-select-wrap';wrap.dataset.deCourseDropdown=id;
     const details=document.createElement('details');details.open=false;
     const summary=document.createElement('summary');summary.textContent=title+' — Select options';
     const menu=document.createElement('div');menu.className='de-course-select-menu';menu.setAttribute('role','group');
     details.append(summary,menu);wrap.append(details);
     if(id==='courseCouponsEditor'){
       const actions=document.createElement('div');actions.className='de-course-select-actions';
       const add=document.createElement('button');add.type='button';add.textContent='＋ Generate Random Coupon';add.addEventListener('click',()=>{const random=source.querySelector('[data-coupon-random]');if(random)random.click();else{const msg=$('courseBuilderNotice');if(msg)msg.textContent='Coupon options are still loading. Please wait and try again.';} });
       actions.append(add);wrap.append(actions);
     }
     const note=document.createElement('p');note.className='de-course-select-note';note.textContent=id==='courseSemesterChoices'?'Select one or more semesters. Your selections are saved with the course.':'Select one or more coupon codes. Enter a price for each selected coupon.';wrap.append(note);
     source.parentElement.insertBefore(wrap,source);
   }
   return wrap;
 }
 function renderSemesters(){
   const source=$('courseSemesterChoices');if(!source)return;
   semesterWrap=makeWrap('courseSemesterChoices','Included Semesters','semester');if(!semesterWrap)return;
   const menu=semesterWrap.querySelector('.de-course-select-menu'),summary=semesterWrap.querySelector('summary');
   const checks=[...source.querySelectorAll('input[type="checkbox"][name="courseSemesterChoice"]')];
   const old=new Map([...menu.querySelectorAll('input[type="checkbox"]')].map(x=>[x.value,x.checked]));
   menu.innerHTML='';
   checks.forEach((orig)=>{const lab=document.createElement('label');lab.className='de-course-select-option';const chk=document.createElement('input');chk.type='checkbox';chk.value=orig.value;chk.checked=orig.checked||old.get(orig.value)===true;
     const txt=document.createElement('span');txt.textContent=orig.value;lab.append(chk,txt);menu.append(lab);
     chk.addEventListener('change',()=>{orig.checked=chk.checked;orig.dispatchEvent(new Event('change',{bubbles:true}));updateSemesterSummary();});
   });
   function updateSemesterSummary(){const selected=[...menu.querySelectorAll('input:checked')].map(x=>x.value);summary.textContent=selected.length?`Included Semesters — ${selected.join(', ')}`:'Included Semesters — Select options';}
   updateSemesterSummary();
 }
 function renderCoupons(){
   const source=$('courseCouponsEditor');if(!source)return;
   couponWrap=makeWrap('courseCouponsEditor','Course Coupon Codes','coupon');if(!couponWrap)return;
   const menu=couponWrap.querySelector('.de-course-select-menu'),summary=couponWrap.querySelector('summary');
   const cards=[...source.querySelectorAll('.course-coupon-option[data-coupon-option]')];
   const old=new Map([...menu.querySelectorAll('input[type="checkbox"]')].map(x=>[x.value,x.checked]));
   menu.innerHTML='';
   if(!cards.length){const p=document.createElement('div');p.className='de-course-select-note';p.textContent='No coupon codes available yet. Use the existing coupon selector above or generate a random code.';menu.append(p);summary.textContent='Course Coupon Codes — None available';return;}
   cards.forEach(card=>{const code=card.getAttribute('data-coupon-option')||'';const original=card.querySelector('[data-coupon-select]');if(!original)return;
     const lab=document.createElement('label');lab.className='de-course-select-option';const chk=document.createElement('input');chk.type='checkbox';chk.value=code;chk.checked=original.checked||old.get(code)===true;
     const txt=document.createElement('span');const b=document.createElement('b');b.textContent=code;const small=document.createElement('small');small.textContent=(card.getAttribute('data-admin-name')||'Coupon')+' · '+(card.getAttribute('data-discount')||20)+'% discount';txt.append(b,small);lab.append(chk,txt);
     const price=card.querySelector('[data-coupon-price]');if(price){const priceLabel=document.createElement('label');priceLabel.className='de-course-select-option';priceLabel.style.paddingLeft='35px';priceLabel.style.cursor='default';const span=document.createElement('span');span.textContent='Course price after coupon (₹)';const inp=document.createElement('input');inp.type='number';inp.min='0';inp.step='1';inp.placeholder='e.g. 99';inp.value=price.value;inp.style.cssText='display:block;width:100%;margin-top:5px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box';inp.disabled=!chk.checked;span.append(inp);priceLabel.append(span);menu.append(lab,priceLabel);
       inp.addEventListener('input',()=>{price.value=inp.value;price.dispatchEvent(new Event('input',{bubbles:true}));});
     }else menu.append(lab);
     chk.addEventListener('change',()=>{original.checked=chk.checked;original.dispatchEvent(new Event('change',{bubbles:true}));if(price){price.disabled=!chk.checked;}updateCouponSummary();});
   });
   function updateCouponSummary(){const selected=[...menu.querySelectorAll('label.de-course-select-option input[type="checkbox"]:checked')].map(x=>x.value);summary.textContent=selected.length?`Course Coupon Codes — ${selected.join(', ')}`:'Course Coupon Codes — Select options';}
   updateCouponSummary();
 }
 function refresh(){if(refreshQueued)return;refreshQueued=true;requestAnimationFrame(()=>{refreshQueued=false;renderSemesters();renderCoupons();});}
 function start(){refresh();const s=$('courseSemesterChoices'),c=$('courseCouponsEditor');if(s)new MutationObserver(refresh).observe(s,{childList:true,subtree:true,attributes:true,attributeFilter:['checked']});if(c)new MutationObserver(refresh).observe(c,{childList:true,subtree:true,attributes:true,attributeFilter:['checked','data-coupon-option']});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


