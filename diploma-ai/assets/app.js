(() => {
  const $ = (s) => document.querySelector(s);
  const form = $('#chatForm'), input = $('#messageInput'), sendBtn = $('#sendBtn');
  const messagesEl = $('#messages'), welcome = $('#welcome'), historyList = $('#historyList');
  const STORAGE_KEY = 'diploma_ai_chats_v1';
  let chats = loadChats(), activeId = null, busy = false;
  const makeId = () => 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  function loadChats(){ try { const x=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); return Array.isArray(x)?x:[]; } catch { return []; } }
  function save(){ try { localStorage.setItem(STORAGE_KEY,JSON.stringify(chats.slice(0,60))); } catch { toast('Browser storage is full.'); } }
  function toast(msg){ const el=$('#toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove('show'),2600); }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  // Small safe Markdown renderer for model text. Raw HTML is always escaped.
  function markdown(src){
    let s=escapeHtml(src).replace(/```([\w-]*)\n?([\s\S]*?)```/g,(_,lang,code)=>`<pre><code>${code.trim()}</code></pre>`);
    s=s.replace(/^### (.+)$/gm,'<h3>$1</h3>').replace(/^## (.+)$/gm,'<h2>$1</h2>').replace(/^# (.+)$/gm,'<h1>$1</h1>');
    s=s.replace(/^&gt; (.+)$/gm,'<blockquote>$1</blockquote>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>');
    s=s.replace(/^\s*[-*] (.+)$/gm,'<li>$1</li>').replace(/(?:<li>[\s\S]*?<\/li>\n?)+/g,m=>'<ul>'+m+'</ul>');
    s=s.replace(/^\s*\d+\. (.+)$/gm,'<li>$1</li>');
    return s.split(/\n{2,}/).map(block=>{const t=block.trim();if(!t)return '';if(/^<(h[1-3]|ul|ol|pre|blockquote)/.test(t))return t;return '<p>'+t.replace(/\n/g,'<br>')+'</p>';}).join('');
  }
  function renderHistory(){
    historyList.innerHTML='';
    if(!chats.length){historyList.innerHTML='<div class="history-empty">Your conversations will appear here.</div>';return;}
    chats.forEach(chat=>{const b=document.createElement('button');b.className='history-item'+(chat.id===activeId?' selected':'');b.textContent='▱  '+(chat.title||'New conversation');b.title=chat.title||'New conversation';b.onclick=()=>openChat(chat.id);historyList.appendChild(b);});
  }
  function renderMessages(){messagesEl.innerHTML='';const chat=chats.find(c=>c.id===activeId);if(!chat||!chat.messages.length){welcome.hidden=false;return;}welcome.hidden=true;chat.messages.forEach((m,i)=>appendMessage(m.role,m.text,i));}
  function appendMessage(role,text,index){
    const row=document.createElement('article');row.className='message '+role;
    const avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=role==='user'?'You':'✳';
    const content=document.createElement('div');content.className='message-content';
    const label=document.createElement('div');label.className='message-role';label.textContent=role==='user'?'You':'Diploma AI';
    const body=document.createElement('div');body.className='message-text';body.innerHTML=role==='user'?escapeHtml(text).replace(/\n/g,'<br>'):markdown(text);
    content.append(label,body);
    if(role==='assistant'){const actions=document.createElement('div');actions.className='message-actions';const copy=document.createElement('button');copy.textContent='Copy';copy.onclick=()=>copyText(text);actions.append(copy);content.append(actions);}
    row.append(avatar,content);messagesEl.appendChild(row);return row;
  }
  function openChat(id){activeId=id;renderHistory();renderMessages();closeSidebar();}
  function newChat(){activeId=null;messagesEl.innerHTML='';welcome.hidden=false;renderHistory();input.focus();closeSidebar();}
  function getActive(){let c=chats.find(x=>x.id===activeId);if(!c){c={id:makeId(),title:'New conversation',messages:[],interactionId:null,updatedAt:Date.now()};chats.unshift(c);activeId=c.id;}return c;}
  function showTyping(){const row=document.createElement('article');row.className='message assistant';row.id='typingRow';row.innerHTML='<div class="avatar">✳</div><div class="message-content"><div class="message-role">Diploma AI is thinking</div><div class="typing"><i></i><i></i><i></i></div></div>';messagesEl.appendChild(row);messagesEl.scrollTop=messagesEl.scrollHeight;return row;}
  async function send(text){text=(text||'').trim();if(!text||busy)return;busy=true;sendBtn.disabled=true;input.value='';resizeInput();const chat=getActive();if(!chat.messages.length)chat.title=text.length>34?text.slice(0,34)+'…':text;chat.messages.push({role:'user',text});welcome.hidden=true;appendMessage('user',text);renderHistory();save();const typing=showTyping();
    try{const response=await fetch('/api/ai-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,previousInteractionId:chat.interactionId})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'AI request failed.');if(!data.answer)throw new Error('AI returned an empty answer.');chat.interactionId=data.interactionId||chat.interactionId;chat.messages.push({role:'assistant',text:data.answer});typing.remove();appendMessage('assistant',data.answer);chat.updatedAt=Date.now();chats.sort((a,b)=>b.updatedAt-a.updatedAt);save();renderHistory();
    }catch(err){typing.remove();const msg=err.message||'Something went wrong.';appendMessage('assistant','**Sorry, I could not complete that request.**\n\n'+msg+'\n\nPlease check your internet connection and try again.');toast(msg);}
    finally{busy=false;sendBtn.disabled=false;input.focus();messagesEl.scrollTop=messagesEl.scrollHeight;}
  }
  async function copyText(text){try{await navigator.clipboard.writeText(text);toast('Answer copied.');}catch{toast('Could not copy automatically.');}}
  function resizeInput(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,170)+'px';}
  function closeSidebar(){$('#sidebar').classList.remove('open');$('#scrim').classList.remove('show');}
  form.addEventListener('submit',e=>{e.preventDefault();send(input.value);});
  input.addEventListener('input',resizeInput);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input.value);}});
  $('#newChat').onclick=newChat;$('#homeLink').onclick=newChat;
  $('#clearHistory').onclick=()=>{if(!chats.length)return;if(confirm('Delete all saved chats from this browser?')){chats=[];activeId=null;save();newChat();}};
  $('#openSidebar').onclick=()=>{$('#sidebar').classList.add('open');$('#scrim').classList.add('show');};$('#closeSidebar').onclick=closeSidebar;$('#scrim').onclick=closeSidebar;
  document.querySelectorAll('.suggestion').forEach(b=>b.addEventListener('click',()=>send(b.dataset.prompt)));
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();newChat();}});
  renderHistory();if(chats.length)openChat(chats[0].id);else newChat();
})();
