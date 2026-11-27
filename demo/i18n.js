// Translates a demo page into RO / EN / UA. No switch buttons: the language comes from ?lang=,
// then from the language the visitor picked on webbuilder.ro (same site, so same localStorage), then the browser.
// The page is written in window.SRC (default 'uk') and sets window.I18N={en:{src text: text},ro:{...},uk:{...}} before loading this.
(function(){
const SRC=window.SRC||'uk',D=window.I18N||{},ORIG=new Map(),TI=window.TITLES||{},OK=['en','ro','uk'];
const CUR={en:['from $1 UAH','$1 UAH'],ro:['de la $1 UAH','$1 UAH']};
// Prices follow the language: lei (ro), € (en), грн (uk). Pages write UAH (or lei for SRC 'ro').
// shortcut: fixed demo rates (1 € ≈ 48 грн ≈ 5 lei); fine for demos, not for real shops.
const PER_EUR={uk:48,ro:5,en:1},HOME=SRC=='ro'?'ro':'uk';
const nice=(x,l)=>{const s=l=='en'?(x<5?.5:x<100?1:5):l=='ro'?(x<50?1:x<500?5:10):(x<1000?5:10);return Math.max(s,Math.round(x/s)*s)};
const cvt=(n,l)=>l==HOME||!n?n:nice(n*PER_EUR[l]/PER_EUR[HOME],l);
const fmt=(n,l)=>l=='en'?'€'+n.toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:n%1?2:0}):l=='ro'?n.toLocaleString('ro-RO')+' lei':n.toLocaleString('uk-UA').replace(/\s/g,' ')+' грн';
const MONEY=/(\d[\d.,  ]*\d|\d)\s?(грн|UAH|lei)/g;
const money=(s,l)=>l==HOME?s:s.replace(MONEY,(m,n)=>fmt(cvt(+n.replace(/\D/g,''),l),l));
function tr(v,l){if(l==SRC)return v;const k=v.trim(),d=D[l]||{};if(d[k])return money(v.replace(k,d[k]),l);
 const c=CUR[l];return money(c&&SRC=='uk'?v.replace(/від ([\d ]+) грн/,c[0]).replace(/(\d) грн/,c[1]):v,l)}
// for shop totals: convert each unit price first, then add up, so the total matches the lines
window.cvt=n=>cvt(n,window.LANG);window.fmtMoney=n=>fmt(n,window.LANG);
function setLang(l){window.LANG=l;document.documentElement.lang=l;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(!n.data.trim()||n.parentNode.closest('script,style,svg,[data-raw]'))continue;if(!ORIG.has(n))ORIG.set(n,n.data);n.data=tr(ORIG.get(n),l)}
 document.querySelectorAll('[placeholder],img[alt],iframe[title],[aria-label]').forEach(e=>{const a=e.hasAttribute('placeholder')?'placeholder':e.tagName=='IMG'?'alt':e.tagName=='IFRAME'?'title':'aria-label';e.dataset.o??=e.getAttribute(a);e.setAttribute(a,tr(e.dataset.o,l))});
 if(TI[l])document.title=TI[l];
 document.querySelectorAll('iframe[src*="maps.google"]').forEach(f=>{const u=new URL(f.src);if(u.searchParams.get('hl')!=l){u.searchParams.set('hl',l);f.src=u}}); // map labels in the page language
 document.dispatchEvent(new Event('langchange'))}
window.tr=s=>tr(s,window.LANG);
const norm=x=>x=='ua'?'uk':x,nav=(navigator.language||'').slice(0,2).toLowerCase();
let q=norm(new URLSearchParams(location.search).get('lang')),st;try{st=norm(localStorage.getItem('preferred-language'))}catch(e){}
setLang(OK.includes(q)?q:OK.includes(st)?st:nav=='ro'?'ro':/uk|ru/.test(nav)?'uk':'en');
})();
