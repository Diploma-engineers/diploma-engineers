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
 const micBtn=document.getElementById('deAiMic');
 const voiceStatus=document.getElementById('deAiVoiceStatus');
 const homeOpen=document.getElementById('deAiHomeOpen');
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 let recognition=null, listening=false, voiceBase='', voiceFinal='';
 if(SpeechRecognition){recognition=new SpeechRecognition();recognition.lang='hi-IN';recognition.continuous=true;recognition.interimResults=true;recognition.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const part=e.results[i][0].transcript;if(e.results[i].isFinal)voiceFinal+=part+' ';else interim+=part;}prompt.value=(voiceBase+(voiceBase&&voiceFinal?' ':'')+voiceFinal+interim).trimStart();resize();};recognition.onerror=e=>{if(voiceStatus)voiceStatus.textContent=e.error==='not-allowed'?'माइक की अनुमति दें, फिर दोबारा कोशिश करें।':'Voice typing में समस्या हुई। दोबारा कोशिश करें।';stopVoice(false);};recognition.onend=()=>{if(listening)stopVoice(false);};}
 function stopVoice(stopEngine=true){if(!listening)return;listening=false;if(micBtn){micBtn.classList.remove('is-listening');micBtn.setAttribute('aria-label','Start voice typing');micBtn.title='Voice typing';micBtn.innerHTML='<i class="fas fa-microphone"></i>';}if(voiceStatus)voiceStatus.textContent='';if(stopEngine&&recognition){try{recognition.stop();}catch(e){}}}
 if(!floatBtn||!overlay||!form||!prompt)return;
 let busy=false, interactionId=null, speakingEl=null;
 function stopAnswerSound(){if('speechSynthesis' in window){window.speechSynthesis.cancel();}if(speakingEl){const b=speakingEl.querySelector('[data-ai-action="speak"]');if(b){b.innerHTML='<i class="fas fa-volume-up"></i>';b.title='Listen to answer';}speakingEl=null;}}
 function makeAction(label,icon,action){const b=document.createElement('button');b.type='button';b.className='de-ai-msg-action';b.title=label;b.setAttribute('aria-label',label);b.dataset.aiAction=action;b.innerHTML='<i class="fas '+icon+'"></i>';return b;}
 async function copyText(value,button){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);}else{const t=document.createElement('textarea');t.value=value;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();}button.innerHTML='<i class="fas fa-check"></i>';button.title='Copied';setTimeout(()=>{button.innerHTML='<i class="fas fa-copy"></i>';button.title='Copy message';},1400);}catch(e){button.title='Copy failed';}}
 function addMessageActions(el,role,value){const bar=document.createElement('div');bar.className='de-ai-msg-actions';bar.appendChild(makeAction('Copy message','fa-copy','copy'));if(role==='user')bar.appendChild(makeAction('Edit message','fa-pen','edit'));if(role==='bot'&&value!=='Diploma AI is thinking...')bar.appendChild(makeAction('Listen to answer','fa-volume-up','speak'));el.appendChild(bar);}

 function currentHome(){const home=document.getElementById('homePage');return !!home&&home.classList.contains('active-page');}
 function refreshButton(){floatBtn.style.display=currentHome()&&!overlay.classList.contains('de-ai-open')?'flex':'none';}
 function openAssistant(cardMode=false){overlay.classList.toggle('de-ai-card-mode',!!cardMode);overlay.classList.add('de-ai-open');overlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';refreshButton();setTimeout(()=>prompt.focus({preventScroll:true}),120);}
 function closeAssistant(){stopAnswerSound();stopVoice(true);overlay.classList.remove('de-ai-open','de-ai-card-mode');overlay.setAttribute('aria-hidden','true');document.body.style.overflow='';refreshButton();}
 function addMessage(role,text,error){if(welcome)welcome.remove();const el=document.createElement('div');el.className='de-ai-msg '+role+(error?' error':'');const body=document.createElement('div');body.className='de-ai-msg-text';body.textContent=text;el.appendChild(body);addMessageActions(el,role,text);messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;}
 function resize(){prompt.style.height='auto';prompt.style.height=Math.min(prompt.scrollHeight,140)+'px';}
 async function submit(text){text=(text||'').trim();if(!text||busy)return;stopAnswerSound();busy=true;sendBtn.disabled=true;prompt.value='';resize();addMessage('user',text);const typing=addMessage('bot','Diploma AI is thinking...');
  try{const res=await fetch('/api/ai-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,previousInteractionId:interactionId})});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||'AI request failed. Please try again.');if(!data.answer)throw new Error('AI returned an empty answer.');interactionId=data.interactionId||interactionId;typing.remove();addMessage('bot',data.answer);}
  catch(err){typing.remove();addMessage('bot',err.message||'Something went wrong. Please try again.',true);}
  finally{busy=false;sendBtn.disabled=false;prompt.focus({preventScroll:true});}
 }
 if(micBtn){if(!recognition){micBtn.disabled=true;micBtn.title='इस ब्राउज़र में Voice Typing उपलब्ध नहीं है';}else micBtn.addEventListener('click',()=>{if(listening){stopVoice(true);return;}voiceBase=prompt.value.trimEnd();voiceFinal='';try{recognition.start();listening=true;micBtn.classList.add('is-listening');micBtn.setAttribute('aria-label','Stop voice typing');micBtn.title='Stop voice typing';micBtn.innerHTML='<i class="fas fa-stop"></i>';if(voiceStatus)voiceStatus.textContent='सुन रहे हैं… बोलना शुरू करें। दोबारा माइक दबाकर रोकें।';prompt.focus({preventScroll:true});}catch(e){if(voiceStatus)voiceStatus.textContent='माइक शुरू नहीं हो पाया। कृपया दोबारा कोशिश करें।';}});}
 floatBtn.addEventListener('click',()=>openAssistant(false));if(homeOpen)homeOpen.addEventListener('click',()=>openAssistant(false));back.addEventListener('click',closeAssistant);
 document.addEventListener('click',e=>{const ask=e.target.closest('#deCRAskAiBtn');if(ask){e.preventDefault();openAssistant(true);return;}const action=e.target.closest('.de-ai-msg-action');if(!action)return;const msg=action.closest('.de-ai-msg');const value=msg&&msg.querySelector('.de-ai-msg-text')?msg.querySelector('.de-ai-msg-text').textContent:'';if(action.dataset.aiAction==='copy'){copyText(value,action);}else if(action.dataset.aiAction==='edit'){prompt.value=value;resize();prompt.focus({preventScroll:true});prompt.setSelectionRange(prompt.value.length,prompt.value.length);}else if(action.dataset.aiAction==='speak'){if(!('speechSynthesis' in window)){action.title='Speech playback not supported';return;}if(speakingEl===msg&&window.speechSynthesis.speaking){stopAnswerSound();return;}stopAnswerSound();const utterance=new SpeechSynthesisUtterance(value);utterance.lang=/[\u0900-\u097F]/.test(value)?'hi-IN':'en-IN';utterance.rate=1;utterance.onend=()=>{if(speakingEl===msg){action.innerHTML='<i class="fas fa-volume-up"></i>';action.title='Listen to answer';speakingEl=null;}};utterance.onerror=()=>{speakingEl=null;action.innerHTML='<i class="fas fa-volume-up"></i>';};speakingEl=msg;action.innerHTML='<i class="fas fa-stop"></i>';action.title='Stop reading';window.speechSynthesis.speak(utterance);}});
 form.addEventListener('submit',e=>{e.preventDefault();stopVoice(true);submit(prompt.value);});
 prompt.addEventListener('input',resize);prompt.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.classList.contains('de-ai-open')){stopVoice(true);closeAssistant();}});
 const observer=new MutationObserver(refreshButton);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','style']});
 window.addEventListener('pageshow',refreshButton);window.addEventListener('resize',refreshButton);refreshButton();
})();
