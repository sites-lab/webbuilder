// Translates a demo page into RO / EN / UA. No switch buttons: the language comes from ?lang=,
// then from the language the visitor picked on webbuilder.ro (same site, so same localStorage), then the browser.
// The page is written in window.SRC (default 'uk') and sets window.I18N={en:{src text: text},ro:{...},uk:{...}} before loading this.
(function(){
const SRC=window.SRC||'uk',D=window.I18N||{},ORIG=new Map(),TI=window.TITLES||{},OK=['en','ro','uk'];
const CUR={en:['from $1 UAH','$1 UAH'],ro:['de la $1 UAH','$1 UAH']};
function tr(v,l){if(l==SRC)return v;const k=v.trim(),d=D[l]||{};if(d[k])return v.replace(k,d[k]);
 const c=CUR[l];return c&&SRC=='uk'?v.replace(/від ([\d ]+) грн/,c[0]).replace(/(\d) грн/,c[1]):v}
function setLang(l){window.LANG=l;document.documentElement.lang=l;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(!n.data.trim()||n.parentNode.closest('script,style,svg,[data-raw]'))continue;if(!ORIG.has(n))ORIG.set(n,n.data);n.data=tr(ORIG.get(n),l)}
 document.querySelectorAll('[placeholder],img[alt],iframe[title],[aria-label]').forEach(e=>{const a=e.hasAttribute('placeholder')?'placeholder':e.tagName=='IMG'?'alt':e.tagName=='IFRAME'?'title':'aria-label';e.dataset.o??=e.getAttribute(a);e.setAttribute(a,tr(e.dataset.o,l))});
 if(TI[l])document.title=TI[l];
 document.dispatchEvent(new Event('langchange'))}
window.tr=s=>tr(s,window.LANG);
const norm=x=>x=='ua'?'uk':x,nav=(navigator.language||'').slice(0,2).toLowerCase();
let q=norm(new URLSearchParams(location.search).get('lang')),st;try{st=norm(localStorage.getItem('preferred-language'))}catch(e){}
setLang(OK.includes(q)?q:OK.includes(st)?st:nav=='ro'?'ro':/uk|ru/.test(nav)?'uk':'en');
})();
