// Account menu in the header of index.html, video.html, account.html (styles in theme.css).
// One round button: signed in = your initial, signed out = person icon. It opens a menu with
// your name/email, My orders, change name, language, dark theme, sign in / sign out.
// Needs firebase-config.js loaded first (both are deferred, in that order).
(()=>{
const B='https://www.gstatic.com/firebasejs/10.7.1/',H=document.documentElement;
const T={
 en:{orders:'My orders',name:'Change name',save:'Save',lang:'Language',dark:'Dark theme',out:'Sign out',inT:'Sign in to see your orders and chat with us.',in:'Sign in',up:'Create account',acct:'Account menu',
  em:'Email',pw:'Password',nm:'Your name',forgot:'Forgot password?',have:'I already have an account',rs:'Reset password',rsB:'Send the link',rsOk:'Check your inbox (and spam) for the link.',close:'Close',
  e:{'auth/invalid-credential':'Wrong email or password.','auth/email-already-in-use':'This email already has an account. Sign in instead.','auth/weak-password':'Password must be at least 6 characters.','auth/invalid-email':'Please check the email.','auth/too-many-requests':'Too many tries. Wait a minute and try again.',x:'Something went wrong. Please try again.'}},
 ro:{orders:'Comenzile mele',name:'Schimbă numele',save:'Salvează',lang:'Limba',dark:'Temă întunecată',out:'Ieși din cont',inT:'Intră în cont ca să vezi comenzile și să vorbești cu noi.',in:'Intră în cont',up:'Creează cont',acct:'Meniu cont',
  em:'Email',pw:'Parolă',nm:'Numele tău',forgot:'Ai uitat parola?',have:'Am deja cont',rs:'Resetare parolă',rsB:'Trimite linkul',rsOk:'Verifică emailul (și spam) pentru link.',close:'Închide',
  e:{'auth/invalid-credential':'Email sau parolă greșite.','auth/email-already-in-use':'Acest email are deja cont. Intră în cont.','auth/weak-password':'Parola trebuie să aibă minim 6 caractere.','auth/invalid-email':'Verifică emailul.','auth/too-many-requests':'Prea multe încercări. Așteaptă un minut.',x:'Ceva n-a mers. Încearcă din nou.'}},
 uk:{orders:'Мої замовлення',name:'Змінити ім’я',save:'Зберегти',lang:'Мова',dark:'Темна тема',out:'Вийти',inT:'Увійдіть, щоб бачити замовлення та писати нам.',in:'Увійти',up:'Створити кабінет',acct:'Меню кабінету',
  em:'Email',pw:'Пароль',nm:'Ваше ім’я',forgot:'Забули пароль?',have:'У мене вже є кабінет',rs:'Відновити пароль',rsB:'Надіслати посилання',rsOk:'Перевірте пошту (і спам).',close:'Закрити',
  e:{'auth/invalid-credential':'Неправильний email або пароль.','auth/email-already-in-use':'На цей email вже є кабінет. Увійдіть.','auth/weak-password':'Пароль мінімум 6 символів.','auth/invalid-email':'Перевірте email.','auth/too-many-requests':'Забагато спроб. Зачекайте хвилину.',x:'Щось пішло не так. Спробуйте ще раз.'}}};
const t=()=>T[H.lang]||T.en;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I={
 user:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>',
 globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
 out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10"/></svg>'};

// --- signed-in hint, so the button shows your initial at once (Firebase confirms it a moment later) ---
let me=null;try{me=JSON.parse(localStorage.getItem('wb-user')||'null')}catch(e){}
const saveMe=()=>{try{me?localStorage.setItem('wb-user',JSON.stringify(me)):localStorage.removeItem('wb-user')}catch(e){}};
const nameOf=()=>me&&(me.n||me.e.split('@')[0])||'';

let FB=null;
function fb(){return FB||(FB=(async()=>{
 const [a,au]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js')]);
 const app=a.getApps()[0]||a.initializeApp(FIREBASE_CONFIG),auth=au.getAuth(app); // same app/auth the page uses
 au.onAuthStateChanged(auth,u=>{const n=u&&(me?.e===u.email?me.n:'')||u?.displayName||'';me=u?{n,e:u.email}:null;saveMe();paint();if(u&&!n)loadName(u)});
 await auth.authStateReady();return {app,au,auth}})().catch(e=>{FB=null;throw e}))}
async function db(){const {app}=await fb(),fs=await import(B+'firebase-firestore.js');return {fs,db:fs.getFirestore(app)}}
async function loadName(u){try{const {fs,db:d}=await db(),p=await fs.getDoc(fs.doc(d,'users',u.uid)),n=p.exists()&&p.data().displayName;if(n&&me){me.n=n;saveMe();paint()}}catch(e){}}

// --- button ---
const btn=document.createElement('button');btn.type='button';btn.className='um-btn';btn.setAttribute('aria-haspopup','true');btn.setAttribute('aria-expanded','false');
function paintBtn(){btn.innerHTML=me?esc(nameOf().trim().charAt(0).toUpperCase()||'?'):I.user;btn.setAttribute('aria-label',t().acct)}
const hw=document.querySelector('header .wrap');if(hw)hw.appendChild(btn);

// --- menu ---
const bd=document.createElement('div');bd.className='um-bd';bd.hidden=true;
const m=document.createElement('div');m.className='um';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.hidden=true;
document.body.append(bd,m);
let editing=false,isOpen=false;
const onAcct=/account\.html$/.test(location.pathname);
function paint(){paintBtn();if(isOpen)render()}
function render(){const x=t(),dark=H.dataset.theme==='dark';
 m.setAttribute('aria-label',x.acct);
 m.innerHTML=(me?`<div class="um-me"><div class="um-av">${esc(nameOf().charAt(0).toUpperCase())}</div><div><b>${esc(nameOf())}</b><small>${esc(me.e)}</small></div></div>
   <a class="um-it" href="account.html#orders" data-go>${I.box}${x.orders}</a>
   <button type="button" class="um-it" data-edit>${I.pen}${x.name}</button>
   ${editing?`<form class="um-name"><input value="${esc(me.n)}" maxlength="60" aria-label="${x.name}" autocomplete="name" required><button>${x.save}</button></form>`:''}`
  :`<div class="um-in"><p>${x.inT}</p><a class="p" href="account.html" data-auth="in">${x.in}</a><a class="s" href="account.html#up" data-auth="up">${x.up}</a></div>`)
 +`<div class="um-row"><span style="display:flex;gap:12px;align-items:center">${I.globe.replace('<svg','<svg width="20" height="20" style="color:var(--p1)"')}${x.lang}</span>
   <div class="um-seg">${[['en','EN'],['ro','RO'],['uk','UA']].map(([l,n])=>`<button type="button" data-l="${l}" aria-pressed="${H.lang===l}">${n}</button>`).join('')}</div></div>
  <div class="um-row"><span style="display:flex;gap:12px;align-items:center">${I.moon.replace('<svg','<svg width="20" height="20" style="color:var(--p1)"')}${x.dark}</span>
   <button type="button" class="um-sw" role="switch" aria-checked="${dark}" aria-label="${x.dark}" data-theme-sw></button></div>`
 +(me?`<div class="um-hr"></div><button type="button" class="um-it red" data-out>${I.out}${x.out}</button>`:'');
 const f=m.querySelector('.um-name');if(f){const i=f.querySelector('input');i.focus();i.select();f.onsubmit=saveName}}
function open(){if(isOpen)return;isOpen=true;editing=false;render();bd.hidden=m.hidden=false;btn.setAttribute('aria-expanded','true');
 requestAnimationFrame(()=>requestAnimationFrame(()=>{bd.classList.add('on');m.classList.add('on')}));
 fb().catch(()=>{}); // make sure the sign-in state is fresh
 setTimeout(()=>m.querySelector('a,button')?.focus({preventScroll:true}),60)}
function close(){if(!isOpen)return;isOpen=false;bd.classList.remove('on');m.classList.remove('on');btn.setAttribute('aria-expanded','false');
 setTimeout(()=>{if(!isOpen)bd.hidden=m.hidden=true},300);btn.focus({preventScroll:true})}
btn.onclick=()=>isOpen?close():open();bd.onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen)close()});
m.addEventListener('click',async e=>{const x=e.target.closest('button,a');if(!x)return;
 if(x.dataset.auth){e.preventDefault();close();openAuth(x.dataset.auth);return}
 if(x.dataset.l){const b=document.querySelector(`header [data-lang="${x.dataset.l}"]`);if(b)b.click();render();paintBtn()}
 else if('themeSw' in x.dataset)setTheme(H.dataset.theme==='dark'?'light':'dark')
 else if('edit' in x.dataset){editing=!editing;render()}
 else if('out' in x.dataset){x.disabled=true;try{const {au,auth}=await fb();await au.signOut(auth)}catch(err){}me=null;saveMe();close();paintBtn();if(!onAcct)location.reload()}
 else if('go' in x.dataset&&onAcct){e.preventDefault();close();document.getElementById('orders')?.scrollIntoView({behavior:'smooth',block:'start'})}});
async function saveName(e){e.preventDefault();const i=e.target.querySelector('input'),n=i.value.trim(),b=e.target.querySelector('button');if(!n)return;b.disabled=true;
 try{const {au,auth}=await fb(),u=auth.currentUser;if(!u)throw 0;const {fs,db:d}=await db();
  await fs.setDoc(fs.doc(d,'users',u.uid),{displayName:n,updatedAt:fs.serverTimestamp()},{merge:true});au.updateProfile(u,{displayName:n}).catch(()=>{});
  me.n=n;saveMe();editing=false;render();paintBtn();window.dispatchEvent(new CustomEvent('wb-name',{detail:n}))}
 catch(err){b.disabled=false;i.setCustomValidity(' ');i.reportValidity();setTimeout(()=>i.setCustomValidity(''),1500)}}

// --- sign in / create account / reset password: a popup in the middle of the screen ---
let ad,amode='in';
function authHTML(){const x=t(),M={in:[x.in,x.in,x.up],up:[x.up,x.up,x.have],reset:[x.rs,x.rsB,x.have]}[amode];
 return `<form class="au" novalidate><button type="button" class="au-x" aria-label="${x.close}" data-ax>&times;</button><h3>${M[0]}</h3>
  ${amode==='up'?`<label>${x.nm}<input name="n" autocomplete="name" maxlength="60"></label>`:''}
  <label>${x.em}<input name="e" type="email" autocomplete="email" maxlength="120" required></label>
  ${amode==='reset'?'':`<label>${x.pw}<input name="p" type="password" minlength="6" autocomplete="${amode==='up'?'new-password':'current-password'}" required></label>`}
  <p class="au-err" role="alert"></p><button class="au-go">${M[1]}</button>
  <div class="au-links">${amode==='in'?`<button type="button" data-am="reset">${x.forgot}</button>`:'<span></span>'}<button type="button" data-am="${amode==='in'?'up':'in'}">${M[2]}</button></div></form>`}
function openAuth(mode,em){amode=mode||'in';
 if(!ad){ad=document.createElement('dialog');ad.className='au-d';document.body.appendChild(ad);
  ad.addEventListener('click',e=>{if(e.target===ad||e.target.closest('[data-ax]'))ad.close();const b=e.target.closest('[data-am]');if(b){const em=ad.querySelector('[name=e]').value;amode=b.dataset.am;paintAuth();ad.querySelector('[name=e]').value=em}});
  ad.addEventListener('submit',authSubmit)}
 paintAuth();if(em)ad.querySelector('[name=e]').value=em;ad.showModal();fb().catch(()=>{})}
function paintAuth(){ad.innerHTML=authHTML();setTimeout(()=>ad.querySelector('input')?.focus(),50)}
async function authSubmit(e){e.preventDefault();const f=e.target,x=t(),er=f.querySelector('.au-err'),go=f.querySelector('.au-go');
 const em=f.e.value.trim(),pw=f.p?.value||'',nm=f.n?.value.trim()||'';er.className='au-err';er.textContent='';
 if(!em||!f.e.checkValidity()){er.textContent=x.e['auth/invalid-email'];return}
 if(amode!=='reset'&&pw.length<6){er.textContent=x.e['auth/weak-password'];return}
 go.disabled=true;
 try{const {au,auth}=await fb();
  if(amode==='reset'){auth.languageCode=H.lang;await au.sendPasswordResetEmail(auth,em);er.className='au-err ok';er.textContent=x.rsOk;go.disabled=false;return}
  if(amode==='up'){const c=await au.createUserWithEmailAndPassword(auth,em,pw),n=nm||em.split('@')[0];
   au.updateProfile(c.user,{displayName:n}).catch(()=>{});me={n,e:c.user.email};saveMe();
   try{const {fs,db:d}=await db();await fs.setDoc(fs.doc(d,'users',c.user.uid),{displayName:n,email:em.toLowerCase(),createdAt:fs.serverTimestamp()})}catch(_){}}
  else await au.signInWithEmailAndPassword(auth,em,pw);
  ad.close();paint();if(!onAcct)location.reload()} // other pages pick up the new sign-in on reload
 catch(err){er.textContent=x.e[err.code]||(err.code==='auth/wrong-password'||err.code==='auth/user-not-found'?x.e['auth/invalid-credential']:x.e.x);go.disabled=false}}
window.wbAuth=openAuth;

// --- theme (the inline script in <head> applies the saved choice before the page paints) ---
function setTheme(v){H.classList.add('theme-anim');v==='dark'?H.dataset.theme='dark':delete H.dataset.theme;try{localStorage.setItem('wb-theme',v)}catch(e){}
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',v==='dark'?'#0e0d18':'#f5f3ff');render();setTimeout(()=>H.classList.remove('theme-anim'),400)}
if(H.dataset.theme==='dark')document.querySelector('meta[name=theme-color]')?.setAttribute('content','#0e0d18');

// the language buttons stay in the page (hidden) and the menu presses them, so each page keeps its own language code
new MutationObserver(paintBtn).observe(H,{attributes:true,attributeFilter:['lang']});
paintBtn();
(window.requestIdleCallback||setTimeout)(()=>fb().catch(()=>{}),{timeout:me?1500:4000}); // check sign-in quietly once the page is idle
})();
