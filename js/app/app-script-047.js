(function(){
 'use strict';
 const floatBtn=document.getElementById('deAiFloatButton');
 const overlay=document.getElementById('deAiOverlay');
 const back=document.getElementById('deAiBack');
 const messages=document.getElementById('deAiMessages');
 const welcome=document.getElementById('deAiWelcome');
 const form=document.getElementById('deAiComposer');
 const prompt=document.getElementById('deAiPrompt');
 const sendBtn=document.getElementById('deAiSend');
 if(!floatBtn||!overlay||!form||!prompt)return;
 let busy=false, interactionId=null;
 function currentHome(){const home=document.getElementById('homePage');return !!home&&home.classList.contains('active-page');}
 function refreshButton(){floatBtn.style.display=currentHome()&&!overlay.classList.contains('de-ai-open')?'flex':'none';}
 function openAssistant(cardMode=false){overlay.classList.toggle('de-ai-card-mode',!!cardMode);overlay.classList.add('de-ai-open');overlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';refreshButton();setTimeout(()=>prompt.focus({preventScroll:true}),120);}
 function closeAssistant(){overlay.classList.remove('de-ai-open','de-ai-card-mode');overlay.setAttribute('aria-hidden','true');document.body.style.overflow='';refreshButton();}
 function addMessage(role,text,error){if(welcome)welcome.remove();const el=document.createElement('div');el.className='de-ai-msg '+role+(error?' error':'');el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;}
 function resize(){prompt.style.height='auto';prompt.style.height=Math.min(prompt.scrollHeight,140)+'px';}
 async function submit(text){text=(text||'').trim();if(!text||busy)return;busy=true;sendBtn.disabled=true;prompt.value='';resize();addMessage('user',text);const typing=addMessage('bot','Diploma AI is thinking...');
  try{const res=await fetch('/api/ai-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,previousInteractionId:interactionId})});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||'AI request failed. Please try again.');if(!data.answer)throw new Error('AI returned an empty answer.');interactionId=data.interactionId||interactionId;typing.remove();addMessage('bot',data.answer);}
  catch(err){typing.remove();addMessage('bot',err.message||'Something went wrong. Please try again.',true);}
  finally{busy=false;sendBtn.disabled=false;prompt.focus({preventScroll:true});}
 }
 floatBtn.addEventListener('click',()=>openAssistant(false));back.addEventListener('click',closeAssistant);
 document.addEventListener('click',e=>{const ask=e.target.closest('#deCRAskAiBtn');if(ask){e.preventDefault();openAssistant(true);}});
 form.addEventListener('submit',e=>{e.preventDefault();submit(prompt.value);});
 prompt.addEventListener('input',resize);prompt.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.classList.contains('de-ai-open'))closeAssistant();});
 const observer=new MutationObserver(refreshButton);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','style']});
 window.addEventListener('pageshow',refreshButton);window.addEventListener('resize',refreshButton);refreshButton();
})();
