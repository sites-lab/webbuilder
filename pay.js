// Payment details shared by index.html (after ordering) and account.html (unpaid orders). Styles are in theme.css.
// payBox(orderId, amount) -> HTML with tabs: bank transfer (IBAN) / card / crypto (QR + address). Every value has a Copy button.
(()=>{
const IBAN='UA473220010000026207373666957',CARD='4874 0700 2104 8713';
const COINS=[
 {id:'btc',name:'BTC',net:'Bitcoin',addr:'14iCNQ93kL4k5RboTjpzZrw6htQGcBPeMQ'},
 {id:'gram',name:'Gram',net:'TON',addr:'UQDx51qCUN_QsyPpwzYoUhPYlXcucLIjcjHetr2oYZVj7Zq6'},
 {id:'usdt',name:'USDT',net:'TON',addr:'UQCfAVSVZIoqr7meA8OqKe1-v1OpV3R9zW8aB5NVTb0XqMa5'}];
const T={
 en:{ref:'Order ID',sum:'Amount',bank:'Bank',card:'Card',cr:'Crypto',iban:'IBAN',cardN:'Monobank card',net:'Network',addr:'Address',copy:'Copy',ok:'Copied',
  bankN:'Write the order ID as the payment reference.',cardT:'Send to this card from any bank app. Add the order ID in the comment.',
  warn:'Send only {c} on the {n} network. After paying, write the order ID in the chat.'},
 ro:{ref:'ID comandă',sum:'Sumă',bank:'Bancă',card:'Card',cr:'Crypto',iban:'IBAN',cardN:'Card Monobank',net:'Rețea',addr:'Adresă',copy:'Copiază',ok:'Copiat',
  bankN:'Scrie ID-ul comenzii ca referință a plății.',cardT:'Trimite pe acest card din orice aplicație bancară. Adaugă ID-ul comenzii în comentariu.',
  warn:'Trimite doar {c} pe rețeaua {n}. După plată, scrie-ne ID-ul comenzii în chat.'},
 uk:{ref:'Номер замовлення',sum:'Сума',bank:'Банк',card:'Картка',cr:'Крипта',iban:'IBAN',cardN:'Картка Monobank',net:'Мережа',addr:'Адреса',copy:'Копіювати',ok:'Скопійовано',
  bankN:'Вкажіть номер замовлення як призначення платежу.',cardT:'Переказ на картку з будь-якого банку. У коментарі вкажіть номер замовлення.',
  warn:'Надсилайте лише {c} у мережі {n}. Після оплати напишіть номер замовлення в чат.'}};
const t=()=>T[document.documentElement.lang]||T.en;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const row=(label,val,cp=1)=>`<div class="pay-row"><span><small>${label}</small><b>${esc(val)}</b></span>${cp?`<button type="button" class="pay-cp" data-cp="${esc(String(val).replace(/\s/g,''))}">${t().copy}</button>`:''}</div>`;
const IC={bank:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/></svg>',
 card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>',
 cr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 8h4a2 2 0 0 1 0 4h-4h4.5a2 2 0 0 1 0 4H9.5V8M11 6v2M11 16v2"/></svg>'};
function body(tab,coin){const x=t();
 if(tab==='card')return row(x.cardN,CARD)+`<p class="pay-note">${x.cardT}</p>`;
 if(tab==='cr'){const c=COINS[coin];return `<div class="pay-coins">${COINS.map((k,i)=>`<button type="button" data-coin="${i}" aria-pressed="${i===coin}">${k.name}</button>`).join('')}</div>
  <img class="pay-qr" src="pay/${c.id}.jpg" alt="${c.name} QR" width="180" height="180">${row(x.net,c.net,0)}${row(x.addr,c.addr)}
  <div class="pay-w">${x.warn.replace('{c}',c.name).replace('{n}',c.net)}</div>`}
 return row(x.iban,IBAN)+`<p class="pay-note">${x.bankN}</p>`}
function tabs(tab){const x=t();return ['bank','card','cr'].map(k=>`<button type="button" data-tab="${k}" aria-pressed="${k===tab}">${IC[k]}${x[k]}</button>`).join('')}
window.payBox=(id,amount)=>{const x=t();
 return `<div class="pay" data-tab="bank" data-coin="0"><div class="pay-top">${amount?row(x.sum,amount,0):''}${row(x.ref,id)}</div>
  <div class="pay-tabs">${tabs('bank')}</div><div class="pay-body">${body('bank',0)}</div></div>`};
document.addEventListener('click',async e=>{
 const p=e.target.closest('.pay');
 const tb=e.target.closest('[data-tab]:not(.pay)'),cn=e.target.closest('[data-coin]:not(.pay)');
 if(p&&(tb||cn)){if(tb)p.dataset.tab=tb.dataset.tab;if(cn)p.dataset.coin=cn.dataset.coin;
  const tab=p.dataset.tab,coin=+p.dataset.coin;p.querySelector('.pay-tabs').innerHTML=tabs(tab);
  const b=p.querySelector('.pay-body');b.innerHTML=body(tab,coin);b.style.animation='none';b.offsetWidth;b.style.animation='';return}
 const b=e.target.closest('.pay-cp');if(!b)return;
 try{await navigator.clipboard.writeText(b.dataset.cp)}catch(_){const r=document.createRange();r.selectNodeContents(b.previousElementSibling.querySelector('b'));getSelection().removeAllRanges();getSelection().addRange(r)}
 b.textContent=t().ok;b.classList.add('ok');setTimeout(()=>{b.textContent=t().copy;b.classList.remove('ok')},1500)});
})();
