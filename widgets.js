// Contact button, built-in chat and the small pop-up note, shared by index.html and video.html (styles in theme.css).
// Chat: one Firestore doc per customer in chats/{uid}, read by admin.html. To chat, visitors register with just their
// email (name and phone optional). The account gets a random password; on another device they use "Forgot password?".
// Load after firebase-config.js (both deferred, in that order).
(()=>{
const B='https://www.gstatic.com/firebasejs/10.7.1/',H=document.documentElement,TG='https://webbuilder-tg.boghack18.workers.dev';
const T={
 en:{label:'Contact us',more:'WhatsApp, Telegram, Viber, Email',menu:'Chat with us',online:'online',sub:'We usually reply within minutes',close:'Close',send:'Send',
  hello:'Hi! Ask us anything. We reply here, and you can close this window: your chat stays saved.',ph:'Write a message…',you:'You',orders:'My orders',
  q:['How much does it cost?','How long does it take?','Can I see examples?'],err:'Could not send. Please try again or write on WhatsApp.',
  upT:'Start a chat',upS:'Leave your email so we can reply. Name and phone are optional.',em:'Email',nm:'Name (optional)',tel:'Phone (optional)',go:'Start chat',
  have:'I already have an account',bad:'Please write a valid email.',used:'This email already has an account. Sign in with your password.'},
 ro:{label:'Contactează-ne',more:'WhatsApp, Telegram, Viber, Email',menu:'Scrie-ne aici',online:'online',sub:'De obicei răspundem în câteva minute',close:'Închide',send:'Trimite',
  hello:'Bună! Întreabă-ne orice. Răspundem aici și poți închide fereastra: conversația rămâne salvată.',ph:'Scrie un mesaj…',you:'Tu',orders:'Comenzile mele',
  q:['Cât costă?','Cât durează?','Pot vedea exemple?'],err:'Nu s-a trimis. Încearcă din nou sau scrie pe WhatsApp.',
  upT:'Începe conversația',upS:'Lasă emailul ca să-ți putem răspunde. Numele și telefonul sunt opționale.',em:'Email',nm:'Nume (opțional)',tel:'Telefon (opțional)',go:'Începe conversația',
  have:'Am deja cont',bad:'Scrie un email valid.',used:'Acest email are deja cont. Intră cu parola ta.'},
 uk:{label:'Зв’язатися з нами',more:'WhatsApp, Telegram, Viber, Email',menu:'Написати тут',online:'онлайн',sub:'Зазвичай відповідаємо за кілька хвилин',close:'Закрити',send:'Надіслати',
  hello:'Вітаємо! Запитайте що завгодно. Ми відповімо тут, а вікно можна закрити: розмова збережеться.',ph:'Напишіть повідомлення…',you:'Ви',orders:'Мої замовлення',
  q:['Скільки коштує?','Скільки часу займе?','Можна побачити приклади?'],err:'Не вдалося надіслати. Спробуйте ще раз або напишіть у WhatsApp.',
  upT:'Почати розмову',upS:'Залиште email, щоб ми могли відповісти. Ім’я та телефон необов’язкові.',em:'Email',nm:'Ім’я (необов’язково)',tel:'Телефон (необов’язково)',go:'Почати розмову',
  have:'У мене вже є кабінет',bad:'Вкажіть правильний email.',used:'На цей email вже є кабінет. Увійдіть зі своїм паролем.'}};
const t=()=>T[H.lang]||T.en,$=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// "ion.popescu92@gmail.com" -> "Ion Popescu"
const nameFrom=e=>{const l=String(e||'').split('@')[0].split('+')[0],w=l.replace(/\d+/g,' ').split(/[._\-\s]+/).filter(Boolean);
 return w.length?w.map(s=>s[0].toUpperCase()+s.slice(1)).join(' '):l};
const randPass=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
const S=(p,f='none',w=2)=>`<svg viewBox="0 0 24 24" fill="${f}" stroke="${f==='none'?'currentColor':'none'}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I={chat:S('<path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.4A8.5 8.5 0 1 1 21 12z"/>'),
 dots:S('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>','currentColor'),
 wa:S('<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.1z"/>','currentColor'),
 tg:S('<path d="M21.5 4.3 18.4 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.6 13 2 11.6c-1-.3-1-1 .2-1.5l18-6.9c.8-.3 1.6.2 1.3 1.1z"/>','currentColor'),
 vb:S('<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>','currentColor'),
 mail:S('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>'),
 x:S('<path d="M6 6l12 12M18 6 6 18"/>','none',2.4),
 send:S('<path d="M3 20 21 12 3 4v6l12 2-12 2z"/>','currentColor'),
 box:S('<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/>')};

document.body.insertAdjacentHTML('beforeend',`
<section class="chat" id="chat" role="dialog" aria-modal="false" aria-labelledby="chat-title">
 <div class="chat-h"><div class="av"><img src="rocket.svg" alt=""></div><div><b id="chat-title">WebBuilder</b><small data-w="sub"></small></div>
  <a class="chat-o" id="chat-o" href="account.html#orders" hidden>${I.box}<span data-w="orders"></span></a>
  <button class="chat-x" id="chat-x" type="button" data-wa="close">${I.x}</button></div>
 <div class="chat-m" id="chat-m" aria-live="polite"></div>
 <div class="chat-quick" id="chat-quick"></div>
 <p class="chat-err" id="chat-err" role="alert"></p>
 <form class="chat-auth" id="chat-auth" hidden novalidate>
  <b data-w="upT"></b><span class="muted" data-w="upS"></span>
  <input id="ca-email" type="email" autocomplete="email" maxlength="120" required>
  <input id="ca-name" autocomplete="name" maxlength="60">
  <input id="ca-phone" type="tel" autocomplete="tel" maxlength="30">
  <button class="btn btn-main" id="ca-go" data-w="go"></button>
  <button type="button" class="link" id="ca-in" data-w="have"></button>
 </form>
 <form class="chat-f" id="chat-f"><textarea id="chat-t" rows="1" maxlength="1500"></textarea><button id="chat-send" data-wa="send">${I.send}</button></form>
</section>
<div class="fab" id="fab">
 <div class="fab-menu" id="fab-menu">
  <a href="#chat" id="chat-open"><span style="background:var(--grad)">${I.chat}</span><b data-w="menu"></b><i class="dot" data-w="online"></i></a>
  <a href="#" id="fab-more"><span style="background:#334155">${I.dots}</span><b data-w="more"></b></a>
  <a class="ext" href="https://wa.me/40729552767" target="_blank" rel="noopener"><span style="background:#25d366">${I.wa}</span>WhatsApp</a>
  <a class="ext" href="https://t.me/+380755855057" target="_blank" rel="noopener"><span style="background:#29a9eb">${I.tg}</span>Telegram</a>
  <a class="ext" href="viber://chat?number=%2B40729552767"><span style="background:#7360f2">${I.vb}</span>Viber</a>
  <a class="ext" href="mailto:webbuilder.pro18@gmail.com"><span style="background:var(--grad)">${I.mail}</span>Email</a>
 </div>
 <button class="fab-btn" type="button" id="fab-btn" aria-expanded="false" aria-controls="fab-menu" data-wa="label">
  ${I.chat.replace('<svg','<svg class="m"').replace('</svg>','<path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="2.6"/></svg>')}${I.x.replace('<svg','<svg class="c"')}
 </button>
</div>`);
const chatEl=$('#chat'),fab=$('#fab');

let FB=null;
function fb(){return FB||(FB=(async()=>{
 const [a,au,fs]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>import(B+f)));
 const app=a.getApps()[0]||a.initializeApp(FIREBASE_CONFIG),auth=au.getAuth(app); // same app the page and menu.js use
 await auth.authStateReady();return {au,auth,fs,db:fs.getFirestore(app)}})().catch(e=>{FB=null;throw e}))} // a failed load is retried next time

// --- texts ---
function paint(){const x=t();
 document.querySelectorAll('[data-w]').forEach(e=>e.textContent=x[e.dataset.w]);
 document.querySelectorAll('[data-wa]').forEach(e=>e.setAttribute('aria-label',x[e.dataset.wa]));
 $('#ca-email').placeholder=x.em;$('#ca-name').placeholder=x.nm;$('#ca-phone').placeholder=x.tel;$('#chat-t').placeholder=x.ph;render()}
new MutationObserver(paint).observe(H,{attributes:true,attributeFilter:['lang']});

// --- contact button ---
function toggle(open){fab.classList.toggle('open',open);if(!open)fab.classList.remove('more');$('#fab-btn').setAttribute('aria-expanded',open)}
document.addEventListener('click',e=>{
 if(e.target.closest('#fab-more')){e.preventDefault();fab.classList.add('more');return}
 if(e.target.closest('#chat-open')){e.preventDefault();open();return}
 if(e.target.closest('#fab-btn,[data-fab]')){toggle(!fab.classList.contains('open'));return}
 if(!e.target.closest('#fab'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);if(isOpen())close()}});

// --- chat ---
let unsub=null,msgs=[],user=null,cName='',cPhone='';
const isOpen=()=>chatEl.classList.contains('open');
const time=v=>{const d=new Date(v);return isNaN(d)?'':d.toLocaleTimeString({ro:'ro-RO',uk:'uk-UA'}[H.lang]||'en-GB',{hour:'2-digit',minute:'2-digit'})};
let shown=0; // messages already on screen: only newer ones get the slide-in animation
function render(){const x=t(),m=$('#chat-m'),out=!user;
 m.innerHTML=`<div class="bub">${esc(x.hello)}</div>`+msgs.map((v,i)=>`<div class="bub ${v.from==='admin'?'':'me'}${shown&&i>=shown?' new':''}">${esc(v.text)}<small>${v.from==='admin'?'WebBuilder':x.you} · ${time(v.timestamp)}</small></div>`).join('');
 shown=msgs.length;m.scrollTop=m.scrollHeight;
 $('#chat-quick').innerHTML=out||msgs.length?'':x.q.map(q=>`<button type="button">${esc(q)}</button>`).join('');
 $('#chat-auth').hidden=!out;$('#chat-f').hidden=out;$('#chat-o').hidden=out}
function badge(){const n=msgs.filter(v=>v.from==='admin'&&!v.readByUser).length,b=$('#fab-btn');let el=b.querySelector('.fab-badge');
 if(!n||isOpen()){el&&el.remove();return}if(!el){el=document.createElement('span');el.className='fab-badge';b.appendChild(el)}el.textContent=n}
// listens to the signed-in customer's chat; returns false when signed out
async function connect(){const {auth,db,fs}=await fb(),u=auth.currentUser;
 if(!u||u.isAnonymous){user=null;return false}
 if(user&&user.uid!==u.uid&&unsub){unsub();unsub=null}
 user=u;if(unsub)return true;
 try{const p=await fs.getDoc(fs.doc(db,'users',u.uid)),d=p.exists()?p.data():{};cName=d.displayName||'';cPhone=d.phone||''}catch(e){}
 if(!cName)cName=nameFrom(u.email);
 unsub=fs.onSnapshot(fs.doc(db,'chats',u.uid),s=>{msgs=(s.exists()&&s.data().messages)||[];render();badge();if(isOpen())markRead()},e=>console.warn('chat',e));return true}
async function markRead(){if(!user||!msgs.some(v=>v.from==='admin'&&!v.readByUser))return;const {db,fs}=await fb();
 fs.setDoc(fs.doc(db,'chats',user.uid),{messages:msgs.map(v=>v.from==='admin'?{...v,readByUser:true}:v)},{merge:true}).catch(()=>{})}
const wide=()=>matchMedia('(min-width:601px)').matches;
function open(){toggle(false);chatEl.classList.add('open');render();$('#chat-err').textContent='';
 connect().then(ok=>{render();if(ok){badge();markRead()}if(wide())$(ok?'#chat-t':'#ca-email').focus()}).catch(e=>{console.warn(e);$('#chat-err').textContent=t().err})}
function close(){chatEl.classList.remove('open');badge()}
$('#chat-auth').addEventListener('submit',async e=>{e.preventDefault();const x=t(),f=$('#ca-email'),em=f.value.trim().toLowerCase(),go=$('#ca-go'),er=$('#chat-err');
 if(!em||!f.checkValidity()){er.textContent=x.bad;f.focus();return}
 const nm=$('#ca-name').value.trim()||nameFrom(em),ph=$('#ca-phone').value.trim();go.disabled=true;er.textContent='';
 try{const {au,auth,db,fs}=await fb(),c=await au.createUserWithEmailAndPassword(auth,em,randPass());
  au.updateProfile(c.user,{displayName:nm}).catch(()=>{});
  try{localStorage.setItem('wb-user',JSON.stringify({n:nm,e:em}))}catch(_){}
  await fs.setDoc(fs.doc(db,'users',c.user.uid),{displayName:nm,email:em,phone:ph,createdAt:fs.serverTimestamp()}).catch(()=>{});
  cName=nm;cPhone=ph;await connect();render();$('#chat-t').focus()}
 catch(err){er.textContent=err.code==='auth/email-already-in-use'?x.used:err.code==='auth/invalid-email'?x.bad:x.err;console.warn(err)}
 go.disabled=false});
$('#ca-in').addEventListener('click',()=>{close();window.wbAuth?.('in',$('#ca-email').value.trim())});
async function send(text){const x=t(),b=$('#chat-send');text=text.trim();if(!text)return;b.disabled=true;$('#chat-err').textContent='';
 try{if(!await connect()){render();b.disabled=false;return}const {db,fs}=await fb(),first=!msgs.length;
  const msg={from:'client',text,timestamp:new Date().toISOString(),author:cName||'Visitor'};
  await fs.setDoc(fs.doc(db,'chats',user.uid),{messages:fs.arrayUnion(msg),uid:user.uid,email:user.email||'',name:cName,phone:cPhone,
   lastMessage:text,lastUpdated:msg.timestamp,hasUnreadAdmin:true,language:H.lang,page:location.href.slice(0,200)},{merge:true});
  $('#chat-t').value='';$('#chat-t').style.height='';try{localStorage.setItem('wb-chat','1')}catch(e){}
  fetch(TG,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:(first?'💬 <b>New chat</b>':'💬 <b>Chat</b>')+' · '+esc(cName)+(cPhone?' · '+esc(cPhone):'')+' ('+H.lang+')\n\n'+esc(text),
   buttons:[[{text:'Reply in admin',url:'https://webbuilder.ro/admin.html#chats'}]]})}).catch(()=>{});
 }catch(e){console.warn(e);$('#chat-err').textContent=x.err}b.disabled=false}
addEventListener('wb-name',e=>cName=e.detail); // renamed in the account menu
$('#chat-x').addEventListener('click',close);
$('#chat-f').addEventListener('submit',e=>{e.preventDefault();send($('#chat-t').value)});
$('#chat-t').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(hover:hover)').matches){e.preventDefault();send(e.target.value)}});
$('#chat-t').addEventListener('input',e=>{e.target.style.height='';e.target.style.height=Math.min(e.target.scrollHeight,120)+'px'});
$('#chat-quick').addEventListener('click',e=>{const q=e.target.closest('button');if(q)send(q.textContent)});
window.wbChat=open;
paint();
if(location.hash==='#chat')open();
// returning visitors with a chat: connect quietly so a reply shows as a red badge on the button
else try{if(localStorage.getItem('wb-chat'))setTimeout(()=>connect().then(badge).catch(()=>{}),1500)}catch(e){}

// --- pop-up note (<aside class="vtoast" data-key>): at most 3 times a day, 20-60 s after opening, never over a form, menu or chat ---
const v=$('.vtoast');if(v){const K=v.dataset.key||'wb-vtoast',day=new Date().toDateString();
 let st={d:day,n:0};try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o&&o.d===day)st=o}catch(e){}
 const hide=()=>{v.classList.remove('on');setTimeout(()=>v.hidden=true,400)};
 const show=()=>{if(document.querySelector('dialog[open],.um.on')||isOpen()||document.hidden){setTimeout(show,5000);return}
  st.n++;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}
  v.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.add('on')));setTimeout(hide,15000)}; // goes away by itself after 15 s
 v.querySelector('.vtoast-x').onclick=hide;
 if(st.n<3)setTimeout(show,20000+Math.random()*40000)}
})();
