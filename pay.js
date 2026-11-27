// Payment details shared by index.html (after ordering) and account.html (unpaid orders).
// payBox(orderId, amount) -> HTML; crypto button opens a popup with QR + address + copy.
(()=>{
const IBAN='UA473220010000026207373666957',CARD='4874 0700 2104 8713';
const COINS=[
 {id:'btc',name:'BTC',net:'Bitcoin',addr:'14iCNQ93kL4k5RboTjpzZrw6htQGcBPeMQ'},
 {id:'gram',name:'Gram',net:'TON',addr:'UQDx51qCUN_QsyPpwzYoUhPYlXcucLIjcjHetr2oYZVj7Zq6'},
 {id:'usdt',name:'USDT',net:'TON',addr:'UQCfAVSVZIoqr7meA8OqKe1-v1OpV3R9zW8aB5NVTb0XqMa5'}];
const T={
 en:{h:'How to pay',ref:'Payment reference',sum:'Amount',iban:'Bank transfer (IBAN)',card:'Card (Monobank)',cr:'Pay with crypto',net:'Network',addr:'Address',copy:'Copy',ok:'Copied',warn:'Send only {c} on the {n} network to this address. Write the order ID in the chat after paying.',close:'Close'},
 ro:{h:'Cum plătești',ref:'Referință plată',sum:'Sumă',iban:'Transfer bancar (IBAN)',card:'Card (Monobank)',cr:'Plătește cu crypto',net:'Rețea',addr:'Adresă',copy:'Copiază',ok:'Copiat',warn:'Trimite doar {c} pe rețeaua {n} la această adresă. După plată, scrie-ne ID-ul comenzii în chat.',close:'Închide'},
 uk:{h:'Як оплатити',ref:'Призначення платежу',sum:'Сума',iban:'Банківський переказ (IBAN)',card:'Картка (Monobank)',cr:'Оплатити криптою',net:'Мережа',addr:'Адреса',copy:'Копіювати',ok:'Скопійовано',warn:'Надсилайте лише {c} у мережі {n} на цю адресу. Після оплати напишіть номер замовлення в чат.',close:'Закрити'}};
const t=()=>T[document.documentElement.lang]||T.en;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=document.createElement('style');css.textContent=`
.pay{display:grid;gap:8px;text-align:left;margin-top:12px}
.pay-row{text-align:left;display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--soft,#f5f3ff);border-radius:14px;padding:10px 12px;font-size:.85rem}
.pay-row small{display:block;color:var(--muted,#6b7280);font-size:.72rem;font-weight:650;text-transform:uppercase;letter-spacing:.03em}
.pay-row b{word-break:break-all}
.pay-cp{flex:none;border:0;background:#fff;color:var(--p1,#6366f1);font:inherit;font-weight:700;font-size:.78rem;padding:7px 12px;border-radius:99px;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.pay-cr{border:0;width:100%;padding:12px;border-radius:14px;font:inherit;font-weight:700;color:#fff;background:linear-gradient(135deg,#f7931a,#26a17b);cursor:pointer}
#crd{border:0;border-radius:22px;padding:0;margin:auto;inset:0;background:#fff;box-shadow:0 30px 60px -20px rgba(15,13,40,.5);width:min(400px,calc(100vw - 32px));max-height:calc(100dvh - 32px);color:var(--text,#1e1b4b)}
#crd::backdrop{background:rgba(15,13,40,.55)}
#crd .in{padding:20px;display:grid;gap:12px;text-align:center}
#crd .tabs{display:flex;gap:6px;background:var(--soft,#f5f3ff);padding:4px;border-radius:99px}
#crd .tabs button{flex:1;border:0;background:none;font:inherit;font-weight:700;padding:9px 4px;border-radius:99px;cursor:pointer;color:var(--muted,#6b7280)}
#crd .tabs button[aria-pressed=true]{background:#fff;color:var(--p1,#6366f1);box-shadow:0 1px 4px rgba(0,0,0,.1)}
#crd img{width:200px;height:200px;margin:0 auto;border-radius:14px;object-fit:contain;background:#fff}
#crd .w{font-size:.78rem;color:#b45309;background:#fffbeb;border-radius:12px;padding:8px 10px}
#crd .pay-x{border:0;background:none;font:inherit;font-weight:700;color:var(--muted,#6b7280);padding:6px;cursor:pointer}`;
document.head.appendChild(css);
const row=(label,val,cp=1)=>`<div class="pay-row"><span><small>${label}</small><b>${esc(val)}</b></span>${cp?`<button type="button" class="pay-cp" data-cp="${esc(String(val).replace(/\s/g,''))}">${t().copy}</button>`:''}</div>`;
window.payBox=(id,amount)=>{const x=t();return `<div class="pay">${amount?row(x.sum,amount,0):''}${row(x.ref,id)}${row(x.iban,IBAN)}${row(x.card,CARD)}<button type="button" class="pay-cr" data-crypto>${x.cr}</button></div>`};
let d,cur=0;
function draw(){const x=t(),c=COINS[cur];
 d.querySelector('.in').innerHTML=`<h3 style="margin:0">${x.cr}</h3>
 <div class="tabs">${COINS.map((k,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===cur}">${k.name}</button>`).join('')}</div>
 <img src="pay/${c.id}.jpg" alt="${c.name} QR">
 ${row(x.net,c.net,0)}${row(x.addr,c.addr)}
 <div class="w">${x.warn.replace('{c}',c.name).replace('{n}',c.net)}</div>
 <button type="button" class="pay-x" data-close>${x.close}</button>`}
function open(){if(!d){d=document.createElement('dialog');d.id='crd';d.innerHTML='<div class="in"></div>';document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close();const b=e.target.closest('[data-i]');if(b){cur=+b.dataset.i;draw()}})}
 draw();d.showModal()}
document.addEventListener('click',async e=>{
 if(e.target.closest('[data-crypto]')){open();return}
 const b=e.target.closest('.pay-cp');if(!b)return;
 try{await navigator.clipboard.writeText(b.dataset.cp)}catch(_){const r=document.createRange();r.selectNodeContents(b.previousElementSibling.querySelector('b'));getSelection().removeAllRanges();getSelection().addRange(r)}
 const o=b.textContent;b.textContent=t().ok;setTimeout(()=>b.textContent=o,1500)});
})();
