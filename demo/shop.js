// Demo shop: cart, sign-up/login and live chat. Everything stays in this browser (localStorage), nothing is sent anywhere.
// The page defines window.PRODUCTS=[{id,name,cat,price,img}] and CSS vars --bg --ink --muted --card --accent --accent-ink --line --r.
// Load after the page sets window.I18N and before i18n.js.
(function(){
const D=window.I18N=window.I18N||{};D.ro=Object.assign({"Кошик":"Coș","Ваш кошик порожній":"Coșul tău este gol","Разом":"Total","Оформити замовлення":"Finalizează comanda","Додати":"Adaugă","Додано":"Adăugat",
"Увійти":"Intră în cont","Реєстрація":"Înregistrare","Вийти":"Ieși din cont","Ім'я":"Nume","Пароль":"Parolă","Створити акаунт":"Creează cont","Немає акаунта?":"Nu ai cont?","Вже є акаунт?":"Ai deja cont?",
"Чат з магазином":"Chat cu magazinul","Напишіть повідомлення…":"Scrie un mesaj…","Онлайн · відповідаємо за 2 хв":"Online · răspundem în 2 min","Надіслати":"Trimite",
"Дякуємо! Замовлення прийнято.":"Mulțumim! Comanda a fost primită.","Це демо: оплата не проводиться.":"Acesta este un demo: nu se face nicio plată.","Закрити":"Închide","Мої замовлення":"Comenzile mele",
"Вітаю! Чим можу допомогти?":"Bună! Cu ce te pot ajuta?","Дякуємо за повідомлення! Менеджер відповість за кілька хвилин.":"Mulțumim pentru mesaj! Un consultant îți răspunde în câteva minute.",
"Всі":"Toate","Привіт,":"Salut,","Увійдіть, щоб оформити замовлення":"Intră în cont ca să plasezi comanda"},D.ro);D.en=Object.assign({"Кошик":"Cart","Ваш кошик порожній":"Your cart is empty","Разом":"Total","Оформити замовлення":"Checkout","Додати":"Add","Додано":"Added",
"Увійти":"Log in","Реєстрація":"Sign up","Вийти":"Log out","Ім'я":"Name","Пароль":"Password","Створити акаунт":"Create account","Немає акаунта?":"No account?","Вже є акаунт?":"Already have an account?",
"Чат з магазином":"Chat with the shop","Напишіть повідомлення…":"Write a message…","Онлайн · відповідаємо за 2 хв":"Online · we reply in 2 min","Надіслати":"Send",
"Дякуємо! Замовлення прийнято.":"Thank you! Order received.","Це демо: оплата не проводиться.":"This is a demo: no payment is taken.","Закрити":"Close","Мої замовлення":"My orders",
"Вітаю! Чим можу допомогти?":"Hi! How can I help you?","Дякуємо за повідомлення! Менеджер відповість за кілька хвилин.":"Thanks for your message! A manager will reply in a few minutes.",
"Всі":"All","Привіт,":"Hi,","Увійдіть, щоб оформити замовлення":"Log in to place your order","Оплата карткою":"Pay by card","Доставка Новою поштою":"Delivery by Nova Poshta"},D.en);
const P=window.PRODUCTS||[],$=s=>document.querySelector(s),T=s=>window.tr?window.tr(s):s,cv=n=>window.cvt?window.cvt(n):n,show=n=>window.fmtMoney?window.fmtMoney(n):n+' грн',money=n=>show(cv(n));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const KEY='demo-'+location.pathname.split('/').pop();
let cart=get(KEY+'-cart',{}),user=get(KEY+'-user',null),chat=get(KEY+'-chat',[]),filter='Всі';
const css=document.createElement('style');css.textContent=`
.sh-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;cursor:pointer;font:inherit;font-weight:600;border-radius:var(--r);padding:12px 18px;background:var(--accent);color:var(--accent-ink);transition:transform .2s,opacity .2s}
.sh-btn:hover{transform:translateY(-2px)}.sh-btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}
.sh-btn svg{width:18px;height:18px}
.sh-icons{display:flex;gap:8px;align-items:center}
.sh-ic{position:relative;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--card);border:1px solid var(--line);color:var(--ink);cursor:pointer}
.sh-ic svg{width:20px;height:20px}
.sh-ic b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:var(--accent);color:var(--accent-ink);font-size:11px;display:grid;place-items:center;padding:0 5px}
.sh-filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:24px}
.sh-filters button{border:1px solid var(--line);background:var(--card);color:var(--ink);padding:9px 16px;border-radius:99px;font:inherit;font-size:14px;cursor:pointer}
.sh-filters button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px}
.sh-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;display:flex;flex-direction:column;transition:transform .3s,box-shadow .3s}
.sh-card:hover{transform:translateY(-4px);box-shadow:0 16px 36px rgba(0,0,0,.12)}
.sh-card .im{aspect-ratio:1;overflow:hidden;background:var(--line)}.sh-card img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}.sh-card:hover img{transform:scale(1.06)}
.sh-card .bd{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.sh-card .cat{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
.sh-card .row{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:8px}
.sh-card .pr{font-weight:700;font-size:18px}
.sh-card .sh-btn{padding:9px 14px;font-size:14px}
.sh-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;opacity:0;pointer-events:none;transition:opacity .3s}
.sh-ov.on{opacity:1;pointer-events:auto}
.sh-drawer{position:fixed;top:0;right:0;bottom:0;width:min(400px,100%);background:var(--bg);color:var(--ink);z-index:51;transform:translateX(100%);transition:transform .35s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column}
.sh-drawer.on{transform:none}
.sh-head{display:flex;justify-content:space-between;align-items:center;padding:18px 20px;border-bottom:1px solid var(--line);font-weight:700;font-size:18px}
.sh-x{border:0;background:none;color:var(--ink);font-size:26px;cursor:pointer;line-height:1}
.sh-items{flex:1;overflow:auto;padding:12px 20px}
.sh-it{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.sh-it img{width:64px;height:64px;border-radius:12px;object-fit:cover;background:var(--line)}
.sh-it div{flex:1;font-size:14px}.sh-it small{color:var(--muted);display:block}
.sh-q{display:flex;align-items:center;gap:8px}.sh-q button{width:28px;height:28px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.sh-foot{padding:18px 20px;border-top:1px solid var(--line);display:grid;gap:12px}
.sh-tot{display:flex;justify-content:space-between;font-size:18px;font-weight:700}
.sh-empty{text-align:center;color:var(--muted);padding:60px 0}
.sh-modal{position:fixed;left:50%;top:50%;transform:translate(-50%,-46%) scale(.96);width:min(380px,calc(100% - 32px));background:var(--bg);color:var(--ink);border-radius:calc(var(--r) + 6px);padding:26px;z-index:52;opacity:0;pointer-events:none;transition:.3s}
.sh-modal.on{opacity:1;pointer-events:auto;transform:translate(-50%,-50%)}
.sh-modal h3{font-size:22px;margin:0 0 16px}
.sh-modal form{display:grid;gap:10px}
.sh-modal input{padding:13px 14px;border-radius:calc(var(--r)/1.5);border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;width:100%;box-sizing:border-box}
.sh-modal p{color:var(--muted);font-size:14px;margin:12px 0 0;text-align:center}.sh-modal a{color:var(--accent);cursor:pointer;font-weight:600}
.sh-chat-btn{position:fixed;right:18px;bottom:18px;width:60px;height:60px;border-radius:50%;background:var(--accent);color:var(--accent-ink);border:0;cursor:pointer;z-index:40;display:grid;place-items:center;box-shadow:0 10px 28px rgba(0,0,0,.25)}
.sh-chat-btn svg{width:26px;height:26px}
.sh-chat{position:fixed;right:18px;bottom:90px;width:min(340px,calc(100% - 36px));height:440px;max-height:calc(100% - 120px);background:var(--bg);color:var(--ink);border-radius:calc(var(--r) + 4px);box-shadow:0 20px 50px rgba(0,0,0,.25);z-index:41;display:flex;flex-direction:column;overflow:hidden;transform:translateY(20px) scale(.95);opacity:0;pointer-events:none;transition:.3s;border:1px solid var(--line)}
.sh-chat.on{transform:none;opacity:1;pointer-events:auto}
.sh-chat header{position:static;padding:14px 16px;background:var(--accent);color:var(--accent-ink);display:flex;gap:10px;align-items:center;border:0}
.sh-chat header i{width:10px;height:10px;border-radius:50%;background:#4ade80;display:block}
.sh-chat header small{display:block;opacity:.8;font-size:12px}
.sh-msgs{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px}
.sh-m{max-width:80%;padding:9px 13px;border-radius:16px;font-size:14px;line-height:1.4;background:var(--card);border:1px solid var(--line);align-self:flex-start}
.sh-m.me{align-self:flex-end;background:var(--accent);color:var(--accent-ink);border:0}
.sh-typing{font-size:12px;color:var(--muted);padding:0 14px 6px;height:18px}
.sh-chat form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}
.sh-chat input{flex:1;padding:11px 12px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;min-width:0}
.sh-chat form button{width:42px;height:42px;border-radius:50%;border:0;background:var(--accent);color:var(--accent-ink);cursor:pointer;display:grid;place-items:center}
.sh-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,40px);background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:99px;font-size:14px;z-index:60;opacity:0;transition:.3s;pointer-events:none}
.sh-toast.on{opacity:1;transform:translate(-50%,0)}
footer{padding-bottom:96px!important}footer .wrap{flex-wrap:wrap}footer .wrap>span{min-width:0;overflow-wrap:anywhere}`;
document.head.appendChild(css);
const I={cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
send:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 20 21 12 3 4v6l12 2-12 2z"/></svg>'};
document.body.insertAdjacentHTML('beforeend',`<div data-raw><div class="sh-ov" id="shOv"></div>
<aside class="sh-drawer" id="shCart"></aside><div class="sh-modal" id="shAuth"></div>
<button class="sh-chat-btn" id="shChatBtn" aria-label="Чат з магазином">${I.chat}</button><div class="sh-chat" id="shChat"></div><div class="sh-toast" id="shToast"></div></div>`);
const icons=$('#shIcons');icons&&icons.setAttribute('data-raw','');
const toast=m=>{const t=$('#shToast');t.textContent=T(m);t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1800)};
const save=()=>{put(KEY+'-cart',cart);put(KEY+'-user',user);put(KEY+'-chat',chat)};
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0),total=()=>Math.round(Object.entries(cart).reduce((a,[id,q])=>a+cv(P.find(p=>p.id==id)?.price||0)*q,0)*100)/100; // in the shown currency
const open=el=>{$('#shOv').classList.add('on');el.classList.add('on')},close=()=>document.querySelectorAll('.sh-ov,.sh-drawer,.sh-modal').forEach(e=>e.classList.remove('on'));
$('#shOv').onclick=close;addEventListener('keydown',e=>e.key=='Escape'&&close());
function renderIcons(){if(!icons)return;icons.innerHTML=`<button class="sh-ic" id="shU" aria-label="${T(user?'Вийти':'Увійти')}" title="${user?T('Привіт,')+' '+user.name:T('Увійти')}">${I.user}</button><button class="sh-ic" id="shC" aria-label="${T('Кошик')}">${I.cart}${count()?`<b>${count()}</b>`:''}</button>`;
 $('#shC').onclick=()=>{renderCart();open($('#shCart'))};$('#shU').onclick=()=>{renderAuth(user?'me':'in');open($('#shAuth'))}}
function renderGrid(){const g=$('#shGrid');if(!g)return;g.setAttribute('data-raw','');
 const cats=['Всі',...new Set(P.map(p=>p.cat))],f=$('#shFilters');
 if(f){f.setAttribute('data-raw','');f.innerHTML=cats.map(c=>`<button class="${c==filter?'on':''}" data-c="${c}">${T(c)}</button>`).join('');f.querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.c;renderGrid()})}
 g.innerHTML=P.filter(p=>filter=='Всі'||p.cat==filter).map(p=>`<div class="sh-card"><div class="im"><img loading="lazy" src="${p.img}" alt="${T(p.name)}" onerror="this.remove()"></div><div class="bd"><span class="cat">${T(p.cat)}</span><b>${T(p.name)}</b><div class="row"><span class="pr">${money(p.price)}</span><button class="sh-btn" data-add="${p.id}">${T('Додати')}</button></div></div></div>`).join('');
 g.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{cart[b.dataset.add]=(cart[b.dataset.add]||0)+1;save();renderIcons();toast('Додано');b.textContent=T('Додано');setTimeout(()=>b.textContent=T('Додати'),1200)})}
function renderCart(){const c=$('#shCart'),ids=Object.keys(cart);
 c.innerHTML=`<div class="sh-head">${T('Кошик')}<button class="sh-x" aria-label="${T('Закрити')}">×</button></div><div class="sh-items">${ids.length?ids.map(id=>{const p=P.find(x=>x.id==id);return p?`<div class="sh-it"><img src="${p.img}" alt=""><div>${T(p.name)}<small>${money(p.price)}</small></div><div class="sh-q"><button data-d="${id}" aria-label="-1">−</button>${cart[id]}<button data-i="${id}" aria-label="+1">+</button></div></div>`:''}).join(''):`<div class="sh-empty">${T('Ваш кошик порожній')}</div>`}</div>
 ${ids.length?`<div class="sh-foot"><div class="sh-tot"><span>${T('Разом')}</span><span>${show(total())}</span></div><button class="sh-btn" id="shGo">${T('Оформити замовлення')}</button></div>`:''}`;
 c.querySelector('.sh-x').onclick=close;
 c.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{cart[b.dataset.i]++;save();renderCart();renderIcons()});
 c.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(--cart[b.dataset.d]<1)delete cart[b.dataset.d];save();renderCart();renderIcons()});
 const go=$('#shGo');go&&(go.onclick=()=>{if(!user){close();renderAuth('in',T('Увійдіть, щоб оформити замовлення'));open($('#shAuth'));return}
  user.orders=[{n:Date.now().toString().slice(-6),txt:show(total()),items:count()},...(user.orders||[])];cart={};save();renderIcons();close();renderAuth('done');open($('#shAuth'))})}
function renderAuth(mode,note){const m=$('#shAuth');
 if(mode=='done'){m.innerHTML=`<h3>${T('Дякуємо! Замовлення прийнято.')}</h3><p style="text-align:left;margin:0 0 16px">${T('Це демо: оплата не проводиться.')}</p><button class="sh-btn" style="width:100%">${T('Закрити')}</button>`;m.querySelector('button').onclick=close;return}
 if(mode=='me'){m.innerHTML=`<h3>${T('Привіт,')} ${user.name}</h3><b>${T('Мої замовлення')}</b><div style="margin:8px 0 16px;color:var(--muted);font-size:14px">${(user.orders||[]).map(o=>`#${o.n} · ${o.items} × · ${o.txt||''}`).join('<br>')||'—'}</div><button class="sh-btn ghost" style="width:100%">${T('Вийти')}</button>`;
  m.querySelector('button').onclick=()=>{user=null;save();renderIcons();close()};return}
 const up=mode=='up';
 m.innerHTML=`<h3>${T(up?'Реєстрація':'Увійти')}</h3>${note?`<p style="margin:0 0 12px;text-align:left">${note}</p>`:''}<form>${up?`<input name="n" placeholder="${T("Ім'я")}" required autocomplete="name">`:''}<input name="e" type="email" placeholder="Email" required autocomplete="email"><input name="p" type="password" placeholder="${T('Пароль')}" required minlength="4" autocomplete="${up?'new':'current'}-password"><button class="sh-btn">${T(up?'Створити акаунт':'Увійти')}</button></form><p>${T(up?'Вже є акаунт?':'Немає акаунта?')} <a>${T(up?'Увійти':'Реєстрація')}</a></p>`;
 m.querySelector('a').onclick=()=>renderAuth(up?'in':'up',note);
 // demo only: no real password check, the account lives in this browser
 m.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target;user={name:(f.n?.value||f.e.value.split('@')[0]).trim(),email:f.e.value,orders:user?.orders||[]};save();renderIcons();close();toast(T('Привіт,')+' '+user.name)}}
function renderChat(){const c=$('#shChat');if(!chat.length)chat=[{me:0,t:'Вітаю! Чим можу допомогти?'}];
 c.innerHTML=`<header><i></i><div><b>${T('Чат з магазином')}</b><small>${T('Онлайн · відповідаємо за 2 хв')}</small></div></header><div class="sh-msgs">${chat.map(m=>`<div class="sh-m ${m.me?'me':''}"></div>`).join('')}</div><div class="sh-typing"></div><form><input placeholder="${T('Напишіть повідомлення…')}" aria-label="${T('Напишіть повідомлення…')}"><button aria-label="${T('Надіслати')}">${I.send}</button></form>`;
 c.querySelectorAll('.sh-m').forEach((d,i)=>d.textContent=chat[i].me?chat[i].t:T(chat[i].t));
 const ms=c.querySelector('.sh-msgs');ms.scrollTop=ms.scrollHeight;
 c.querySelector('form').onsubmit=e=>{e.preventDefault();const v=e.target[0].value.trim();if(!v)return;chat.push({me:1,t:v});save();renderChat();
  const ty=c.querySelector('.sh-typing');ty.textContent='…';setTimeout(()=>{chat.push({me:0,t:'Дякуємо за повідомлення! Менеджер відповість за кілька хвилин.'});save();if(c.classList.contains('on'))renderChat()},1400);
  setTimeout(()=>c.querySelector('input')?.focus(),0)}}
$('#shChatBtn').onclick=()=>{const c=$('#shChat');renderChat();c.classList.toggle('on');c.classList.contains('on')&&c.querySelector('input').focus()};
const all=()=>{renderIcons();renderGrid();$('#shChat').classList.contains('on')&&renderChat();$('#shChatBtn').setAttribute('aria-label',T('Чат з магазином'))};
document.addEventListener('langchange',all);all();
})();
