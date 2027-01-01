/* ===== «Автоимперия» 0.88 · язык (88.9): общая часть сборщика и английской сборки =====
   Здесь — как текст делится на единицы перевода. Один и тот же код работает в node (tools/i18n) и в игре (game/i18n/rt/engine.js),
   поэтому то, что увидел переводчик, и то, что встретит игра, делится одинаково.
   Единица — кусок между блочными тегами (<p>, <div>, <button>, <br>…); теги внутри фразы (<b>, <span>…) нумеруются: <1>…</1>;
   подстановки ${…} нумеруются по порядку в исходнике: {1}, {2}. */
const I18N_CORE=(function(){
const CYR=/[А-Яа-яЁё]/;
const TOK=/<!--[\s\S]*?-->|<\/?(?:[a-zA-Z]|\{\d)[^<>]*>/g;
const INL=/^<\/?(?:b|i|em|strong|u|s|sup|sub|span|a|small|mark|nobr|wbr|tspan|code|q|font)(?=[\s>\/])/i;
const HASBLK=/<(?!\/?(?:b|i|em|strong|u|s|sup|sub|span|a|small|mark|nobr|wbr|tspan|code|q|font)(?=[\s>\/]))(?:\/?[a-zA-Z]|!--)/i;
const ATTR=/(\s(?:title|aria-label|placeholder|alt|label|data-title|data-tip|data-lab)=)("[^"]*"|'[^']*')/gi;
/* ключ сравнения: кавычки любого вида — одинаковы, пробелы — одинаковы, двойная точка — одна (их правит типографика показа) */
function norm(s){s=String(s);if(s.indexOf('&')>=0)s=s.replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&laquo;|&raquo;/g,'"').replace(/&mdash;/g,'—').replace(/&amp;/g,'&');
  return s.replace(/[«»„“”]+/g,'"').replace(/[\u2060\u00ad\u200b]/g,'').replace(/[\s\u00a0\u202f]+/g,' ').replace(/([А-Яа-яЁё])((?:<\/\d+>)?)\.((?:<\/\d+>)?)\.(?!\.)/g,'$1$2.$3').trim();}
/* разбор HTML на куски: x — текст, i — тег внутри фразы, b — блочный тег (граница единицы) */
function scan(h){const out=[];let p=0,m;h=String(h);TOK.lastIndex=0;if(h.indexOf('<')<0)return h?[{t:'x',s:h}]:out;
  while((m=TOK.exec(h))){if(m.index>p)out.push({t:'x',s:h.slice(p,m.index)});const s=m[0];p=m.index+s.length;
    if(/^<(style|script)\b/i.test(s)){const e=h.toLowerCase().indexOf('</'+(/^<style/i.test(s)?'style':'script'),p);const q=e<0?h.length:e;out.push({t:'b',s:s+h.slice(p,q),raw:1});p=q;TOK.lastIndex=q;continue;}
    out.push({t:INL.test(s)?'i':'b',s,c:s[1]==='/'});}
  if(p<h.length)out.push({t:'x',s:h.slice(p)});return out;}
const nameOf=s=>(/^<\/?\s*([a-zA-Z]+)/.exec(s)||[])[1];
/* пары тегов внутри куска: mate[i] — номер парного, −1 — пары нет */
function mates(T){const M=new Array(T.length).fill(-1),st=[];T.forEach((k,i)=>{if(k.t!=='i')return;if(/\/>$/.test(k.s)||/^<wbr/i.test(k.s)){M[i]=i;return;}
  if(!k.c)st.push(i);else{for(let j=st.length-1;j>=0;j--)if(nameOf(T[st[j]].s).toLowerCase()===nameOf(k.s).toLowerCase()){M[i]=st[j];M[st[j]]=i;st.length=j;break;}}});return M;}
/* снять обёртку: теги, которые охватывают фразу целиком или не имеют пары, и пробелы по краям */
function peel(T){let lo=0,hi=T.length;const M=mates(T);for(;;){if(lo>=hi)break;const a=T[lo],z=T[hi-1];
    if(a.t==='x'){if(!a.s.trim()){lo++;continue;}}else if(M[lo]<0||M[lo]>=hi||M[lo]===lo){lo++;continue;}else if(M[lo]===hi-1){lo++;hi--;continue;}
    if(z.t==='x'){if(!z.s.trim()){hi--;continue;}}else if(M[hi-1]<0||M[hi-1]<lo||M[hi-1]===hi-1){hi--;continue;}
    break;}return [lo,hi];}
/* места, где фраза делится: закрылся один тег и сразу открылся другой (…</b><small>…) — на верхнем уровне */
function seams(T){const M=mates(T),out=[];let d=0;for(let i=0;i<T.length;i++){const k=T[i];if(k.t!=='i')continue;if(M[i]===i)continue;if(!k.c){d++;continue;}d--;if(d>0)continue;let j=i+1;while(j<T.length&&T[j].t==='x'&&!T[j].s.trim())j++;
    if(j<T.length&&T[j].t==='i'&&!T[j].c)out.push(i+1);}return out;}
/* ключ куска: текст с номерами тегов; tags — сами теги по номерам */
function keyOf(T){let k='',n=0;const M=mates(T),num=[],tags=[];T.forEach((t,i)=>{if(t.t==='x'){k+=t.s;return;}let q;if(M[i]>=0&&M[i]<i)q=num[M[i]];else q=num[i]=++n;(tags[q]||(tags[q]=[]))[t.c?1:0]=t.s;k+=t.c?'</'+q+'>':'<'+q+'>';});return {k,tags};}
/* единицы статичного текста (с подстановками {n}): список кусков {T, k, tags}. blk — номера подстановок, которые приносят блочный HTML */
function runs(html,blk){const out=[];let cur=[];const flush=()=>{if(cur.length)out.push(cur);cur=[];};
  for(const t of scan(html)){if(t.t==='b'){flush();continue;}
    if(t.t==='x'&&blk&&blk.length&&/\{\d+\}/.test(t.s)){t.s.split(/(\{\d+\})/).forEach(q=>{const m=/^\{(\d+)\}$/.exec(q);if(m&&blk.indexOf(+m[1])>=0)flush();else if(q)cur.push({t:'x',s:q});});continue;}
    cur.push(t);}
  flush();return out;}
/* кусок, в котором одни атрибуты (' data-act="x" title="Подпись"'), — это внутренность тега, а не текст */
const BARE=/^(?:\s*(?:[\w-]+="[^"]*"|\{\d+\}|disabled|hidden))+\s*$/;
const bare=h=>{const i=h.indexOf('="');if(i<0)return h;const l=h.indexOf('<');if(l>=0&&l<i)return h;if(l<0&&BARE.test(h))return '<x-attr '+h+'>';const m=/^[^<>]*="[^"<>]*"[^<>"]*>/.exec(h);return m?'<x-attr '+h:h;};
function units(html,blk){html=bare(html);const out=[];const go=T=>{const [a,b]=peel(T);T=T.slice(a,b);if(!T.length)return;const S=seams(T);if(S.length){let p=0;S.concat(T.length).forEach(q=>{if(q>p)go(T.slice(p,q));p=q;});return;}
    const K=keyOf(T);if(K.k.trim())out.push({T,k:K.k.trim(),tags:K.tags});};
  runs(html,blk).forEach(go);return out;}
/* показываемые атрибуты тегов: title, aria-label, placeholder… */
function attrs(html){html=bare(html);const out=[];if(html.indexOf('<')<0)return out;for(const t of scan(html)){if(t.t==='x'||t.raw)continue;let m;ATTR.lastIndex=0;while((m=ATTR.exec(t.s)))out.push(m[2].slice(1,-1));}return out;}
/* номера подстановок — подряд с единицы внутри каждой единицы; ord — какие это подстановки исходника */
function renum(k){const ord=[];const s=k.replace(/\{(\d+)\}/g,(m,n)=>{n=+n;let i=ord.indexOf(n);if(i<0){ord.push(n);i=ord.length-1;}return '{'+(i+1)+'}';});return {k:s,ord};}
/* предложения: код показывает и озвучивает длинный текст по одному предложению. Считаются одинаково для русского и английского */
function sents(s){return String(s).replace(/([.!?…]["”’»)]?)\s+(?=["“‘«(—–]?\s?(?:[А-ЯЁA-Z0-9]|\{\d|<\d))/g,'$1\u0001').split('\u0001').filter(x=>x);}
return {CYR,sents,TOK,INL,HASBLK,ATTR,norm,scan,mates,peel,seams,keyOf,runs,units,attrs,renum};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=I18N_CORE;
