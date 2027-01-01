/* ===== «Автоимперия» 0.88 · язык (88.9): показ по-английски =====
   Игра внутри остаётся русской: тексты, сравнения, регулярные выражения, сохранения — те же, что в русской сборке, поэтому партия идёт
   одинаково до цента. Английским становится показ: на выходе (innerHTML, textContent, холст, голос) каждая фраза заменяется переводом.
   Фразу с подстановками узнаём не догадкой, а по происхождению: сборщик пометил шаблоны (T$, J$ — tools/i18n/instrument.js),
   и собранная строка помнит, из какого шаблона и каких кусков она вышла. Чего помощник не помнит (строка из сохранения,
   обрезанная, склеенная) — ищется по словарю: целиком, по образцу, по частям. */
const I18N={lang:'en',D:null,P:new Map(),pMax:60000,R:new Map(),miss:new Map(),blk:null,stat:{hit:0,prov:0,pat:0,part:0,left:0},log:null};
{const C=I18N_CORE,CYR=C.CYR;
/* сборка и правки текста в коде дают «!.» и «л.с.» там, где в исходнике «!» и «л. с.» — для поиска это одно и то же */
const norm=s=>{s=C.norm(s);if(/[!?]\.|л\. с/.test(s))s=s.replace(/([!?])\.(?=[\s"<]|$)/g,'$1').replace(/л\. с\./g,'л.с.');
  return /\d \d{3}/.test(s)?s.replace(/(^|[^\d.,])(\d{1,3}(?: \d{3})+)(?!\d)/g,(m,a,b)=>a+b.replace(/ /g,'\u00a0')):s;};   // «12 345» — одно число
/* словарь: I18N_DICT={d:[[рус, англ | {t,h}],…], b:{шаблон:[номера подстановок с блочным HTML]}} */
let D=null,LOW=null,PAT=null,UNK=null;   // UNK — фразы, которые переводчик ещё не перевёл (пока перевод не полный): остаются по-русски целиком, без каши
function dict(){if(D)return D;D=new Map();LOW=new Map();UNK=new Set();const TL=[];const X=typeof I18N_DICT!=='undefined'?I18N_DICT:{d:[],b:{}};I18N.blk=X.b||{};
  for(const k of X.u||[])UNK.add(norm(k));for(const e of X.d){const k=norm(e[0]);if(!D.has(k))D.set(k,e[1]);const l=k.toLowerCase();if(l!==k&&k.length<60&&!LOW.has(l))LOW.set(l,k);
    // пометки данных, которых игрок не видит: «*Рабочий кооператив», «председатель BMC ~»
    if(/^\*[А-ЯЁA-Z]| ~$/.test(k)){const k1=k.replace(/^\*| ~$/g,''),f=x=>x.replace(/^\*| ~$/g,'');if(!D.has(k1))D.set(k1,typeof e[1]==='string'?f(e[1]):{...e[1],t:f(e[1].t)});}
    // хвосты «; продвинулись проекты: {1}», «, сходов: {1}» — и без знака впереди: в готовой строке знак уже разобран
    const h=/^[;,·] /.exec(k);if(h&&typeof e[1]==='string'&&e[1].startsWith(h[0]))TL.push([k.slice(2),e[1].slice(2)]);}for(const [a,b] of TL)if(!D.has(a)&&CYR.test(a.replace(/\{\d+\}/g,'')))D.set(a,b);I18N.D=D;return D;}
/* дописать в словарь то, что знает только код (over.js): список [русское, английское] */
I18N.add=L=>{dict();let n=0;for(const [ru,en] of L){const k=norm(ru);if(!en||D.has(k)||!CYR.test(k))continue;D.set(k,en);n++;const l=k.toLowerCase();if(l!==k&&k.length<60&&!LOW.has(l))LOW.set(l,k);}if(n){PAT=HEAD=SENT=PSENT=null;BP.clear();MP.clear();MP.clear();CACHE.clear();}return n;};
const INI={А:'A',Б:'B',В:'V',Г:'G',Д:'D',Е:'E',Ё:'E',Ж:'J',З:'Z',И:'I',Й:'J',К:'K',Л:'L',М:'M',Н:'N',О:'O',П:'P',Р:'R',С:'S',Т:'T',У:'U',Ф:'F',Х:'H',Ц:'C',Ч:'C',Ш:'S',Щ:'S',Э:'E',Ю:'Y',Я:'Y',Ы:'Y',Ь:'',Ъ:''};
const uc1=s=>s.replace(/^([^A-Za-z]*)([a-z])/,(m,a,b)=>a+b.toUpperCase()),lc1=s=>/^[^A-Za-z]*[A-Z](?![A-Z.])/.test(s)&&!/^[^A-Za-z]*I\b/.test(s)?s.replace(/[A-Z]/,m=>m.toLowerCase()):s;
/* ключ с учётом регистра первой буквы и всего слова (cap(), toLowerCase() в коде) */
function look(k){const d=dict();let v=d.get(k);if(v!==undefined)return v;const m=/[А-Яа-яЁё]/.exec(k);if(!m||k.length>400)return undefined;const c=m[0],i=m.index;
  if(c===c.toUpperCase()){v=d.get(k.slice(0,i)+c.toLowerCase()+k.slice(i+1));if(v!==undefined)return typeof v==='string'?uc1(v):{...v,t:uc1(v.t)};}
  else{v=d.get(k.slice(0,i)+c.toUpperCase()+k.slice(i+1));if(v!==undefined)return typeof v==='string'?(keepCap(k,i,v)?v:lc1(v)):v;}
  if(k.length<60){const l=k.toLowerCase(),o=LOW.get(l);if(o){v=d.get(o);const up=k===k.toUpperCase();const f=x=>up?x.toUpperCase():l===k?(/^[A-Z][a-z]/.test(x)&&!/[A-Z]/.test(x.slice(1))?x.toLowerCase():x):x;return typeof v==='string'?f(v):{...v,t:f(v.t)};}
    if(k===k.toUpperCase()&&/[А-ЯЁ]{2}/.test(k)){v=d.get(l);if(v!==undefined)return typeof v==='string'?v.toUpperCase():{...v,t:v.t.replace(/[^{}<>]+(?![^{<]*[}>])/g,z=>z.toUpperCase())};}}
  if(k.length>8&&/[^.]\.$/.test(k)){v=look(k.slice(0,-1));if(v!==undefined){const f=x=>/[.!?…]$/.test(x)?x:x+'.';return typeof v==='string'?f(v):{...v,t:f(v.t)};}}
  return undefined;}
/* голова фразы: код показывает имя до скобки или двоеточия — «Ваке-Сабуртало» из «Ваке-Сабуртало (Тбилиси)» */
let HEAD=null;const HSEP=/ \(|: |, | — |; |\. /;
function head(k){if(k.length<3||k.length>120||k.length>0&&/["{<]$/.test(k))return undefined;if(!HEAD){HEAD=new Map();for(const [q,v] of dict()){if(q.length>260||/[{<]/.test(q))continue;const m=HSEP.exec(q);if(!m||m.index<3)continue;const h=q.slice(0,m.index);if(D.has(h)||HEAD.has(h))continue;const t=typeof v==='string'?v:v.t;const i=m[0]==='; '?t.search(/; /):t.indexOf(m[0]);HEAD.set(h,i>1?t.slice(0,i):undefined);}}return HEAD.get(k);}
/* одно предложение длинного текста (титры кинохроники режут абзац на фразы): берём его из перевода, если предложений поровну */
let SENT=null,PSENT=null;
/* пары «предложение — перевод» из многострочных единиц: строк поровну — сверяем построчно, предложений в строке поровну — по предложениям */
function pairs(ru,en){const A=String(ru).split('\n').filter(x=>x.trim()),B=String(en).split('\n').filter(x=>x.trim());const L=A.length===B.length?A.map((x,i)=>[x,B[i]]):[[ru,en]],o=[];
  for(const [x,y] of L){if(L.length>1)o.push([x,y]);const a=C.sents(x),b=C.sents(y);if(a.length===b.length&&a.length>1)a.forEach((z,i)=>o.push([z,b[i]]));}return o;}
function sentInit(){SENT=new Map();PSENT=[];const X=typeof I18N_DICT!=='undefined'?I18N_DICT:{d:[]},seen=new Set();
  for(const [ru0,v] of X.d){const tg=/<\/?\d+>/.test(ru0),nt=x=>tg?x.replace(/<\/?\d+>/g,''):x,ru=nt(ru0),en=nt(typeof v==='string'?v:v.t);if(ru.length<20||!tg&&!/[.!?…]["”»)]? ./.test(ru)&&ru.indexOf('\n')<0)continue;if(typeof v!=='string'&&/\{/.test(ru))continue;
    for(const [x,y] of (tg?[[ru,en]]:[]).concat(pairs(ru,en))){if(/</.test(x)||/</.test(y))continue;const k=norm(x);if(k.length<6||D.has(k)||seen.has(k))continue;
      if(!/\{\w/.test(k)){if(!/\{/.test(y)){seen.add(k);SENT.set(k,y.trim());}continue;}
      if(!/\{\d/.test(k)||/\{[a-z_]/i.test(k))continue;const R=C.renum(k);if(D.has(R.k)||seen.has(R.k))continue;const e=y.trim().replace(/\{(\d+)/g,(m,n)=>{const q=R.ord.indexOf(+n);return q<0?'{0':'{'+(q+1);});if(/\{0/.test(e))continue;seen.add(R.k);PSENT.push([R.k,e]);}}}
function sent(k){if(k.length<6)return undefined;if(!SENT)sentInit();return SENT.get(k);}
const keepCap=(k,i,v)=>/^[A-Z][^ ]*[A-Z]/.test(v);
/* числа: «12 345,6» → «12,345.6»; «1,5 млн» и «тыс.» приходят шаблонами из словаря */
function num(s){if(!/\d/.test(s))return s;return s.replace(/\d{1,3}(?:[\u00a0\u202f]\d{3})+(?!\d)(?:,\d+)?|(\d+),(\d+)(?![\d,])/g,(m,a,b)=>a===undefined?m.replace(',','.').replace(/[\u00a0\u202f]/g,','):b.length===3&&a!=='0'?m:a+'.'+b);}   // «12,345» — уже по-английски
/* кавычки и № там, где русского в строке нет: «MSM 20» → “MSM 20” */
function qu(s){return /[«»„№]/.test(s)?s.replace(/№\s?/g,'No. ').replace(/«/g,'“').replace(/»/g,'”').replace(/„([^“”]*)“/g,'‘$1’'):s;}
{const n0=num;num=function(s){return qu(n0(s));};}
I18N.num=num;
/* число из показанной строки: «1 234», «12 тыс.», «2,5» */
function valOf(s){const t=String(s).replace(/<[^>]*>/g,'').replace(/[\u00a0\u202f ]/g,'').replace(',','.').replace('−','-');const m=/-?\d+(?:\.\d+)?/.exec(t);if(!m)return NaN;let v=+m[0];if(/тыс/.test(t))v*=1e3;else if(/млн/.test(t))v*=1e6;else if(/млрд/.test(t))v*=1e9;return v;}
const FM={cap:uc1,low:lc1,up:s=>s.toUpperCase(),
  a:s=>{const w=s.replace(/<[^>]*>|["“«]/g,'').trim();return (/^(?:[aeio]|u(?!n[ií]|s[eiu]|r[aeiou]|k|t[ei])|8|11(?!\d)|18(?!\d)|hour|heir|honest|[FHLMNRSX](?=[A-Z\d]))/i.test(w)&&!/^(?:one\b|eu|[UBCDGPTVWYZ](?=[A-Z]))/.test(w)?'an ':'a ')+s;},
  s:s=>s+(/s$/.test(s)?'’':'’s'),bare:s=>s.replace(/["“”«»„]/g,''),
  ord:s=>{const n=Math.abs(valOf(s));if(isNaN(n))return s;if(n>=1800&&n<2100&&n%10===0)return s+'s';/* «1890-е» — годы */const d=n%10,h=n%100;return s+(h>10&&h<14?'th':d===1?'st':d===2?'nd':d===3?'rd':'th');}};
const mphLand=()=>{try{const g=typeof G!=='undefined'&&G;return !!g&&(g.country==='us'||g.country==='uk');}catch(e){return false;}};
/* {n:speed} — «88 km/h», в США и Британии рядом мили: «88 km/h (55 mph)»; {n:mph} — только добавка */
function speed(raw,sh){const v=valOf(raw);return sh+' km/h'+(mphLand()&&v>0?' ('+Math.round(v/1.609344)+' mph)':'');}
/* разбор перевода: {1}, {2:fmt}, {1|car|cars}, <1>, </1> */
const PARSED=new Map();
function parseEn(t){let p=PARSED.get(t);if(p)return p;p=[];let i=0,m;const re=/\{(\d+)(?:(?::([a-z]+))|((?:\|[^{}|]*)+))?\}|<(\/?)(\d+)>/g;while((m=re.exec(t))){if(m.index>i)p.push(t.slice(i,m.index));i=m.index+m[0].length;p.push(m[5]?{tag:+m[5],c:!!m[4]}:{n:+m[1],f:m[2],w:m[3]?m[3].slice(1).split('|'):null});}
  if(i<t.length)p.push(t.slice(i));PARSED.set(t,p);return p;}
function fill(en,vals,tags,html,depth){const o=typeof en==='string'?null:en,P=parseEn(o?o.t:en);let r='';for(const x of P){if(typeof x==='string'){r+=x;continue;}
    if(x.tag){const q=tags&&tags[x.tag];if(q)r+=html?attrTr(q[x.c?1:0]||''):'';continue;}
    const raw=vals[x.n-1];if(raw===undefined)continue;
    if(x.w){const v=valOf(raw),z=x.w;r+=isNaN(v)?z[z.length-1]:z.length>2?(v===0?z[0]:Math.abs(v)===1?z[1]:z[2]):(Math.abs(v)===1?z[0]:z[1]);continue;}
    let v;const H=o&&o.h&&o.h[x.n];if(H){const k=norm(raw);if(H[k]!==undefined)v=H[k];}
    if(v===undefined)v=trAny(raw,html,depth+1);
    if(x.f==='speed')v=speed(raw,v);else if(x.f==='mph'){const q=valOf(raw);v=mphLand()&&q>0?' ('+Math.round(q/1.609344)+' mph)':'';}else if(x.f==='th')v=FM.ord(raw).slice(raw.length);else if(x.f&&FM[x.f])v=FM[x.f](v);
    r+=v;}return r;}
const cyrN=s=>{const m=s.match(/[А-Яа-яЁё]/g);return m?m.length:0;};

/* ---------- происхождение строк ---------- */
const META=new WeakMap();
function meta(s){dict();let h='';for(let i=0;i<s.length;i++)h+=s[i]+(i<s.length-1?'{'+(i+1)+'}':'');const blk=I18N.blk[h]||null,m={u:[]};
  const add=(raw,at)=>{const hs=[];raw.replace(/\{(\d+)\}/g,(z,n)=>{hs.push(+n);return z;});if(!hs.length)return;m.u.push({raw,at,hs});};
  C.units(h,blk).forEach(u=>add(u.T.map(t=>t.s).join('').trim(),false));C.attrs(h).forEach(a=>add(a,true));return m;}
function provSet(k,v){const P=I18N.P;P.set(k,v);   // без удаления: перестановка в Map дорога, а строку, которую показывают снова, шаблон снова и зарегистрирует
  if(P.size>I18N.pMax){let n=I18N.pMax>>2;for(const q of P.keys()){P.delete(q);if(--n<=0)break;}}}
I18N.reg=(ru,en)=>provSet(keyH(ru),{en});   // перевод готовой строки, когда его знает код (over.js)
let PEELED=false;   // при сборке ключа сняты лишние теги (подстановка рядом с ними оказалась пустой)
function keyH(s){s=String(s);PEELED=false;if(s.indexOf('<')<0)return norm(s);const T=C.scan(s),[a,b]=C.peel(T);PEELED=T.slice(0,a).concat(T.slice(b)).some(t=>t.t==='i');return norm(C.keyOf(T.slice(a,b)).k);}
function reg(u,v){ // собрать кусок и запомнить
  const p=u.pp||(u.pp=u.raw.split(/(\{\d+\})/).map(x=>{const m=/^\{(\d+)\}$/.exec(x);return m?+m[1]:x;}));
  let cur='',from=0,any=false;const out=[],vs=v;
  for(let i=0;i<p.length;i++){const x=p[i];if(typeof x==='string'){cur+=x;continue;}const q=String(vs[x-1]);if(!u.at&&q.length>8&&q.indexOf('<')>=0&&C.HASBLK.test(q)){out.push([cur,from,i]);cur='';from=i+1;any=true;}else cur+=q;}
  // помним только подстановки этого куска: чужие (длинный HTML соседей) держать незачем
  const part=(a,b)=>{const o=[];for(let i=a;i<b;i++)if(typeof p[i]==='number')o[p[i]-1]=String(vs[p[i]-1]);return o;};
  if(!any){if(cur.length>6000||!CYR.test(cur))return;const k=keyH(cur);if(same(k,vs,u.hs))return;provSet(k,{u,v:part(0,p.length),p:PEELED});return;}
  out.push([cur,from,p.length]);out.forEach(o=>{if(o[2]>o[1]&&CYR.test(o[0])&&o[0].length<=6000){const k=keyH(o[0]);const pl=PEELED;if(!same(k,vs,u.hs))provSet(k,{u,v:part(o[1],o[2]),a:o[1],b:o[2],p:pl});}});}
/* собранное равно одной из подстановок («клей» с пустыми соседями) — её происхождение и нужно, не затираем */
function same(k,vs,hs){for(const n of hs){const q=vs[n-1];if(typeof q==='string'&&q.length>=k.length-8&&q.length<=k.length+400&&CYR.test(q)&&keyH(q)===k)return true;}return false;}
function T$(s,...v){let r=s[0];for(let i=0;i<v.length;i++)r+=(typeof v[i]==='string'?v[i]:`${v[i]}`)+s[i+1];
  if(!CYR.test(r))return r;let m=META.get(s);if(!m){m=meta(s);META.set(s,m);}
  for(const u of m.u)reg(u,v);return r;}
function J$(a,s){if(!Array.isArray(a))return a.join(s);const r=a.join(s);if(a.length>1&&r.length<4000&&CYR.test(r)&&!C.HASBLK.test(r)){const k=keyH(r);if(!a.some(x=>typeof x==='string'&&keyH(x)===k))provSet(k,{j:a.slice(),s});}return r;}
/* обрезанное имя («Чемпионат Британии сре»): режем уже английское, по слово */
function S$(x,a,b){const r=x.slice(a,b);if(typeof r==='string'&&r.length>1&&r.length<x.length&&x.length<400&&CYR.test(r)){const k=keyH(r);if(!dict().has(k))provSet(k,{cut:x,n:Math.max(4,Math.round(r.length*1.1))});}return r;}
function cutEn(t,n){if(t.length<=n)return t;const c=t.slice(0,n+1),i=c.lastIndexOf(' ');return (i>n*0.55?c.slice(0,i):t.slice(0,n)).replace(/[\s,.;:—–-]+$/,'');}
/* статичный ключ единицы места и её перевод */
function uKey(u){if(u.k)return u;const T=C.scan(u.raw),[a,b]=u.at?[0,T.length]:C.peel(T),K=C.keyOf(T.slice(a,b)),R=C.renum(K.k.trim());u.k=norm(R.k);u.ord=R.ord;u.tags=K.tags;return u;}
const subst=(t,v)=>t&&t.replace(/\{(\d+)\}/g,(m,n)=>{const x=v[n-1];return x===undefined?m:String(x);});
function fromProv(e,html,depth){if(e.p){const T=C.scan(fromProv({...e,p:false},html,depth)),[a,b]=C.peel(T);return T.slice(a,b).map(t=>t.s).join('');}
  if(e.en!==undefined)return e.en;if(e.cut!==undefined)return cutEn(trAny(e.cut,html,depth+1).replace(/<[^>]*>/g,''),e.n);
  if(e.j)return e.j.map(x=>x==null?'':trAny(String(x),html,depth+1)).join(trAny(e.s,html,depth+1));
  if(e.a!==undefined){let sub=e.u.subs&&e.u.subs[e.a+':'+e.b];if(!sub){sub={raw:e.u.pp.slice(e.a,e.b).map(x=>typeof x==='number'?'{'+x+'}':x).join(''),at:false};(e.u.subs||(e.u.subs={}))[e.a+':'+e.b]=sub;}
    uKey(sub);if(look(sub.k)===undefined){ // целой фразы перевод есть — берём из него кусок между теми же подстановками
      uKey(e.u);const w=look(e.u.k);if(w!==undefined){const P=parseEn(typeof w==='string'?w:w.t),at=i=>P.findIndex(x=>x.n===e.u.ord.indexOf(e.u.pp[i])+1),lo=e.a>0?at(e.a-1):-1,hi=e.b<e.u.pp.length?at(e.b):P.length;
        if(hi>lo&&(lo>=0||!e.a)&&hi>=0){const q=P.slice(lo+1,hi).map(x=>typeof x==='string'?x:x.tag?'<'+(x.c?'/':'')+x.tag+'>':'{'+x.n+(x.f?':'+x.f:'')+(x.w?'|'+x.w.join('|'):'')+'}').join('').trim();return fill(q,e.u.ord.map(n=>String(e.v[n-1]===undefined?'':e.v[n-1])),null,html,depth);}}}
    return fromU(sub,e.v,html,depth);}
  return fromU(e.u,e.v,html,depth);}
function fromU(u,v,html,depth){uKey(u);let en=look(u.k);const V=u.ord.map(n=>String(v[n-1]));const tags=u.tags.map?u.tags.map(q=>q&&q.map(x=>subst(x,v))):u.tags;
  if(en===undefined){if(CYR.test(u.k))miss(u.k);en=u.k;if(/["']/.test(en))en=u.raw&&!/</.test(u.raw)?C.renum(u.raw).k:en;if(!CYR.test(en))en=qu(en);}
  return fill(en,V,tags,html,depth);}
function miss(k){const M=I18N.miss;M.set(k,(M.get(k)||0)+1);if(M.size>20000)M.clear();}

/* ---------- образцы: фраза с подстановками, происхождение которой неизвестно ---------- */
const WORD=/[А-Яа-яЁёA-Za-z]{2,}/g;
function pats(){if(PAT)return PAT;const F=new Map(),L=[];for(const k of dict().keys()){if(!/\{\w+\}/.test(k))continue;const st=k.replace(/\{\w+\}|<\/?\d+>/g,'\u0001');const w=[];let m;WORD.lastIndex=0;while((m=WORD.exec(st)))if(st[m.index-1]!=='\u0001'&&st[m.index+m[0].length]!=='\u0001')w.push(m[0].toLowerCase());
    if(!w.some(x=>CYR.test(x))){if(/[А-Яа-яЁё]/.test(st))w.push('*');else continue;}w.forEach(x=>F.set(x,(F.get(x)||0)+1));L.push([k,w,st.replace(/\u0001/g,'').length]);}
  // и по предложениям — когда в переводе их столько же и подстановки не перешли из одного в другое
  if(!SENT)sentInit();for(const [k,e] of PSENT){const st=k.replace(/\{\w+\}/g,'\u0001'),w=(st.match(WORD)||[]).map(z=>z.toLowerCase());if(!w.some(z=>CYR.test(z)))continue;w.forEach(z=>F.set(z,(F.get(z)||0)+1));L.push([k,w,st.replace(/\u0001/g,'').length,e]);}
  PAT=new Map();for(const [k,w,n,e] of L){let b=w[0];for(const x of w)if(x!=='*'&&(b==='*'||F.get(x)<F.get(b)))b=x;const p={k,n,re:null,e};if(PAT.has(b))PAT.get(b).push(p);else PAT.set(b,[p]);}return PAT;}
const esR=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const LET=/[А-Яа-яЁёA-Za-z]/;
/* образец как «кусок * кусок * кусок»: самое левое место каждого куска — без возвратов (регулярное выражение с десятком подстановок
   на длинном тексте перебирало варианты минутами). Повтор одной подстановки — обязан совпасть с первой */
function patRe(p){if(p.g)return p.g;const L=p.k.split(/(\{\w+\})/),T=[],nm=[];p.names=[];L.forEach((x,i)=>{if(i%2){const n=x.slice(1,-1);nm.push(n);if(p.names.indexOf(n)<0)p.names.push(n);return;}
    // короткое слово рядом с подстановкой — целиком, а не начало чужого («{1} м{2}» — не «одна машина»)
    const a=/^[А-Яа-яЁёA-Za-z]+/.exec(x),z=/[А-Яа-яЁёA-Za-z]+$/.exec(x);T.push({s:x,a:i>0&&!!a&&a[0].length<4,z:i<L.length-1&&!!z&&z[0].length<4});});
  const ok=(k,t,i)=>!(t.a&&i>0&&LET.test(k[i-1]))&&!(t.z&&i+t.s.length<k.length&&LET.test(k[i+t.s.length])),n=T.length-1,f0=T[0].s,fc=f0&&CYR.test(f0[0]);
  p.g={exec(k){if(f0){if(!(k.startsWith(f0)||fc&&k[0].toLowerCase()===f0[0].toLowerCase()&&k.startsWith(f0.slice(1),1))||!ok(k,T[0],0))return null;}
    let pos=f0.length;const v=[];for(let i=1;i<n;i++){const t=T[i];let q=k.indexOf(t.s,pos);while(q>=0&&!ok(k,t,q))q=k.indexOf(t.s,q+1);if(q<0)return null;v.push(k.slice(pos,q));pos=q+t.s.length;}
    if(n>0){const t=T[n],q=k.length-t.s.length;if(q<pos||!k.endsWith(t.s)||!ok(k,t,q))return null;v.push(k.slice(pos,q));}else if(pos!==k.length)return null;
    const o=[k];nm.forEach((x,i)=>{const j=p.names.indexOf(x)+1;if(o[j]===undefined)o[j]=v[i];else if(o[j]!==v[i])o.bad=1;});return o.bad?null:o;}};return p.g;}
/* что перевод образца потерял бы из подстановок: слово при числе («дилера» у {1|dealer|dealers}) терять можно, а кусок фразы — нет */
function lost(en,vals){const P=parseEn(typeof en==='string'?en:en.t),dr=typeof en==='string'?null:en.drop;let n=0;vals.forEach((v,i)=>{if(!CYR.test(v)||(dr&&dr.indexOf(i+1)>=0))return;if(P.some(x=>x.n===i+1&&!x.w))return;if(/^\s*(?:[\d.,\u00a0 ]+)?(?:тыс\.?|млн|млрд)?\s*(?:[а-яё]{2,14}\s*){0,3}$/.test(v)&&P.some(x=>x.w))return;n+=cyrN(v);});return n;}
const BP=new Map();
function byPattern(k,html,depth){if(depth>7||k.length>1200)return null;if(html)return byPat0(k,html,depth);let q=BP.get(k);if(q!==undefined)return q;const kd=depth+'\u0001'+k;q=BP.get(kd);if(q!==undefined)return q;if(depth>2&&++WORK>1500)return null;const r=byPat0(k,html,depth);if(BP.size>20000)BP.clear();BP.set(depth<3||r&&!r.left&&r.pen<0.4?k:kd,r);return r;}
/* предел на одну показанную фразу: разбор вложенных кусков не должен расти как снежный ком */
let WORK=0;const MP=new Map();
function byParts(k,html,depth){const kd=depth+'\u0001'+k;const q=MP.get(kd);if(q!==undefined)return q;const r=byPart0(k,html,depth);if(MP.size>8000)MP.clear();MP.set(kd,r);return r;}
/* «3,6 с · 1100 кг»: «с» после числа — секунды, а не предлог из «{1} с {2}» */
const SECP=/\} с (?=\{)/;function secBad(p,x){const L=p.k.split(/(\{\w+\})/);return L.some((q,i)=>/^ с $/.test(q)&&i>0&&/\d$/.test(x[p.names.indexOf(L[i-1].slice(1,-1))+1]||''));}
function byPat0(k,html,depth){const sec=/\d с(?![а-яё])/.test(k);const P=pats(),W=new Set(['*']);let m;WORD.lastIndex=0;while((m=WORD.exec(k)))W.add(m[0].toLowerCase());
  const c=[];W.forEach(w=>{const L=P.get(w);if(L)for(const p of L)if(p.n<=k.length)c.push(p);});if(!c.length)return null;c.sort((a,b)=>b.n-a.n);let best=null,bl=1e9,t=0;
  for(const p of c){if(p.lit===undefined)p.lit=p.k.replace(/^[А-Яа-яЁё]/,'{0}').split(/\{\w+\}/).reduce((a,b)=>b.length>a.length?b:a,'');if(p.lit&&!k.includes(p.lit))continue;if(++t>80)break;const x=patRe(p).exec(k);if(!x)continue;if(sec&&SECP.test(p.k)&&secBad(p,x))continue;let en=p.e||dict().get(p.k);const c0=k[0],p0=p.k[0],cs=c0===p0||p0==='{'?0:c0===c0.toUpperCase()?1:-1;const vals=x.slice(1);if(/\{[a-z_]\w*\}/i.test(typeof en==='string'?en:en.t)){const f=z=>z.replace(/\{([A-Za-z_]\w*)/g,(q,n)=>{const j=p.names.indexOf(n);return j<0?q:'{'+(j+1);});en=typeof en==='string'?f(en):{...en,t:f(en.t)};}
      else if(p.names.some((n,i)=>+n!==i+1)){const v2=[];p.names.forEach((n,i)=>{v2[+n-1]=vals[i];});vals.splice(0,vals.length,...v2);}
    let r=fill(en,vals,null,html,depth+1);if(cs)r=cs>0?uc1(r):lc1(r);const left=cyrN(r)+lost(en,vals);if(left&&p.n<k.length*0.35&&left>cyrN(k)*0.34)continue;const pn=left+(vals.indexOf('')>=0?0.3:0)+(vals.some(v=>(v.split('"').length&1)===0)?0.4:0)+(vals.some(v=>/^[^"]*[^\s("—]"/.test(v)&&(v.split('"').length>2))?0.45:0);if(pn<bl){bl=pn;best=r;}if(!pn)break;}
  return best===null?null:{r:best,left:Math.floor(bl),pen:bl};}
/* ---------- по частям: предложения, перечисления ---------- */
const SEP=/([.!?…;:]["”»]?(?:\s+|$)|\p{Extended_Pictographic}\uFE0F?\s*|\p{Regional_Indicator}+\s*|\s*[▾▴▲▼►▶◀✓✗✕•●○★☆⇄≈]+\s*|,\s+|(?:^|\s+)[·—–/|+→←]\s+|[()"\n]+|(?:<\/?\d+>)+|\s*\d[\d\u00a0\u202f .,:×%–\-]*(?![\d]))/u;
const END=/^[.!?…;:]["”»]?\s*$/;
/* совсем по словам — только для имён и ярлыков: «Модель L16», «Форд B24 II» */
function byWords(q){const W=q.trim().split(' ');if(!W[0]||W.length>8)return null;const out=[];let any=false;for(let i=0;i<W.length;){let n=Math.min(6,W.length-i),v;for(;n>0;n--){const t=W.slice(i,i+n).join(' ');if(!CYR.test(t)){v=t;if(n===1)break;v=undefined;continue;}if(t==='с'&&!(i&&/\d$/.test(W[i-1])))return null;v=look(t);if(v===undefined){const e=I18N.P.get(t);if(e&&e.en!==undefined)v=e.en;}if(v!==undefined){v=typeof v==='string'?v:v.t;if(/\{/.test(v)){v=undefined;continue;}any=true;break;}}
    if(n===0)return null;out.push(v);i+=n;}
  return any?{r:(/^\s*/.exec(q)[0])+out.join(' ')+(/\s*$/.exec(q)[0]),left:0.5}:null;}
function byPart0(k,html,depth){const L=k.split(SEP).filter(x=>x);if(L.length>200||L.length<1)return null;const n=L.length,best=new Array(n+1).fill(1e9),how=new Array(n+1);best[0]=0;how[0]=null;
  const isSep=L.map(x=>!/[А-Яа-яЁёA-Za-z\d]/.test(x)),end=L.map(x=>END.test(x)||/\d[.!?:;]\s+$/.test(x));
  const exact=q=>{if(!CYR.test(q))return num(q);const t=q.trim();if(!t)return q;const a=q.slice(0,q.length-q.trimStart().length),z=q.slice(q.trimEnd().length);const v=look(t);if(v!==undefined)return a+(typeof v==='string'?v:v.t)+z;if(UNK.has(t)){miss(t);return null;}const e=depth<12&&I18N.P.get(t);if(e)return a+fromProv(e,false,depth+1)+z;const h=head(t);if(h!==undefined)return a+h+z;const q1=sent(t);return q1===undefined?null:a+q1+z;};
  for(let i=1;i<=n;i++)for(let j=i-1;j>=0;j--){const sent=(end[i-1]||i===n)&&(j===0||end[j-1]);if(i-j>24&&!sent)continue;if(best[j]>=1e9)continue;const q=i-j===1?L[j]:L.slice(j,i).join('');let r=q.length>900||(q.trim()==='с'&&!(j&&/\d\s*$/.test(L[j-1])))?null:exact(q),c=0;if(r!==null&&CYR.test(q)&&!/\S \S/.test(q.trim()))c=0.002;   // словосочетание из словаря надёжнее, чем одно слово или образец
      if(r===null&&(i-j===1||(depth<6&&(!isSep[j]||/^(?:["(•\d]|, )/.test(L[j].trimStart()+' '))&&(sent||(i-j<=14&&(!isSep[i-1]||end[i-1]||/[")\d%]$/.test(L[i-1].trim()))))))){const p=byPattern(q.trim(),false,depth+2);if(p&&p.left<cyrN(q)){r=(/^\s*/.exec(q)[0])+p.r+(/\s*$/.exec(q)[0]);c=p.pen*0.02+p.left+0.002;}}
      if(r===null){if(i-j>1)continue;const w=byWords(q);r=w?w.r:q;c=w?w.left:cyrN(q);}
      if(best[j]+c+0.001<best[i]){best[i]=best[j]+c+0.001;how[i]=[j,r];}}
  const out=[];for(let i=n;i>0;i=how[i][0])out.unshift(how[i][1]);return {r:out.join(''),left:Math.floor(best[n]+0.4),pen:best[n]};}

/* ---------- перевод куска, строки, HTML ---------- */
const CACHE=I18N.R;
function cput(k,v){if(CACHE.size>30000)CACHE.clear();CACHE.set(k,v);return v;}
/* T — куски (текст и теги внутри фразы) без блочных тегов */
function trRun(T,html,depth){let has=false;for(const t of T)if(t.t==='x'&&CYR.test(t.s)){has=true;break;}
  if(!has)return T.map(t=>t.t==='x'?num(t.s):html?attrTr(t.s):t.s).join('');
  const [a,b]=C.peel(T),pre=T.slice(0,a),post=T.slice(b),M=T.slice(a,b);const out=x=>pre.map(t=>t.t==='x'?t.s:attrTr(t.s)).join('')+x+post.map(t=>t.t==='x'?t.s:attrTr(t.s)).join('');
  if(!M.length)return out('');const f=M[0],l=M[M.length-1],ws=f.t==='x'?/^\s*/.exec(f.s)[0]:'',we=l.t==='x'?/\s*$/.exec(l.s)[0]:'';
  const K=C.keyOf(M),k=norm(K.k);const S=I18N.stat;
  // целая фраза словаря — раньше памяти о сборке: ту же строку могло собрать по словам что-то постороннее (перенос строк на рисунке)
  let v=dict().get(k);const e=v===undefined&&depth<30&&I18N.P.get(k);if(e){S.prov++;return out(ws+fromProv(e,html,depth)+we);}
  if(v===undefined)v=look(k);if(v!==undefined){S.hit++;return out(ws+fill(v,[],K.tags,html,depth)+we);}
  if(UNK.size&&UNK.has(k)){miss(k);S.left++;return out(M.map(t=>t.t==='x'?t.s:html?attrTr(t.s):t.s).join(''));}
  const seam=C.seams(M);if(seam.length){let r='',p=0;seam.concat(M.length).forEach(q=>{if(q>p)r+=trRun(M.slice(p,q),html,depth);p=q;});return out(r);}
  const ck=(html?'h':'t')+k,cc=CACHE.get(ck);if(cc!==undefined)return out(ws+cc.replace(/<(\/?)(\d+)>/g,(m,c,n)=>{const q=K.tags[n];return q?attrTr(q[c?1:0]||''):m;})+we);
  // инициалы на медальоне без снимка: «Д.С», «ФМ»
  if(k.length<8&&/^[А-ЯЁA-Z](?:\.?[А-ЯЁA-Z]|и(?=[А-ЯЁ])){0,3}\.?$/.test(k)){return out(ws+k.replace(/[А-ЯЁ]/g,c=>INI[c]||c).replace('и','&')+we);}
  // теги поставил сам показ (числа жирным в титрах): переводим фразу без них, а числа выделяем заново
  if(depth<6&&M.some(t=>t.t==='i')){const pl=M.map(t=>t.t==='x'?t.s:'').join(''),kp=norm(pl);let q=null;if(UNK.has(kp)){miss(kp);S.left++;return out(M.map(t=>t.t==='x'?t.s:attrTr(t.s)).join(''));}
    if(look(kp)!==undefined||I18N.P.has(kp)||sent(kp)!==undefined||M.length>1){q=trRun([{t:'x',s:pl}],html,depth+1);if(CYR.test(q))q=null;}
    if(q!==null){const op=M.filter(t=>t.t==='i'&&!t.c),o0=op[0]&&op[0].s;if(o0&&op.every(t=>t.s===o0)&&M.every((t,i)=>t.t!=='i'||t.c||/^\s*\d/.test((M[i+1]||{}).s||''))&&q.indexOf('<')<0)q=q.replace(/\d+(?:[.,]\d+)*/g,n=>o0+n+'</'+(/^<([a-z]+)/i.exec(o0)||[])[1]+'>');return out(ws+q.trim()+we);}}
  // теги внутри: сначала каждая часть сама по себе
  if(depth<6&&M.some(t=>t.t==='i')){const mt=C.mates(M);let r='',lf=0;for(let i=0;i<M.length;i++){const t=M[i];if(t.t==='x'){const q=trRun([t],html,depth+1);lf+=cyrN(q);r+=q;}else if(!t.c&&mt[i]>i){const q=trRun(M.slice(i+1,mt[i]),html,depth+1);lf+=cyrN(q.replace(/<[^>]*>/g,''));r+=attrTr(t.s)+q+attrTr(M[mt[i]].s);i=mt[i];}else r+=attrTr(t.s);}
    if(!lf)return out(r);}
  // образец: теги остаются номерами и вернутся на место в конце
  let best=byPattern(k,false,depth);if(!best||best.left||best.pen>=0.4){const q=byParts(k,false,depth);if(q&&(!best||q.left<best.left||q.left===best.left&&q.pen<best.pen))best=q;if(q)S.part++;}else S.pat++;
  if(!best||best.left){S.left++;if(depth<2)miss(k);}
  let r=best?best.r:null;
  if(r===null&&M.some(t=>t.t==='i')){return out(M.map(t=>t.t==='x'?trRun([t],html,depth+1):attrTr(t.s)).join(''));}
  if(r===null)r=num(K.k.trim());else{r=r.replace(/"([^"]*)"/g,'“$1”');if((k.split('"').length&1)===0&&k.indexOf('"')!==k.lastIndexOf('"'))r=r.replace(/"/,'');}cput(ck,r);
  return out(ws+r.replace(/<(\/?)(\d+)>/g,(m,c,n)=>{const q=K.tags[n];return q?attrTr(q[c?1:0]||''):m;})+we);}
/* имя фирмы и модели в поле ввода: на экране — по-английски, а игре возвращается русское (I18N.back), пока игрок его не изменил:
   история марок («Тоёда» → «Тойота») и сохранение остаются общими для обоих языков */
I18N.back=new Map();
I18N.field=v=>{if(!CYR.test(v))return v;const e=trText(v);if(e!==v&&!CYR.test(e))I18N.back.set(e,v);return e;};
function attrTr(t){if(!CYR.test(t))return t;if(/^<input\b/i.test(t)&&!/type="(?:range|checkbox|radio|hidden)"/i.test(t))t=t.replace(/(\svalue=")([^"]*)"/i,(m,a,v)=>a+I18N.field(v.replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')+'"');C.ATTR.lastIndex=0;return t.replace(C.ATTR,(m,a,q)=>CYR.test(q)?a+q[0]+trText(q.slice(1,-1)).replace(q[0]==='"'?/"/g:/'/g,q[0]==='"'?'&quot;':'&#39;')+q[0]:m);}
function trText(s){WORK=0;return trRun([{t:'x',s:String(s)}],false,0);}
function trHTML(h){h=String(h);if(!CYR.test(h)&&!/\d[\u00a0\u202f,]\d|[«№]/.test(h))return h;let r='',cur=[];const fl=()=>{if(cur.length){WORK=0;r+=trRun(cur,true,0);cur=[];}};
  for(const t of C.scan(h)){if(t.t==='b'){fl();r+=t.raw?t.s:attrTr(t.s);}else cur.push(t);}fl();return r;}
/* подстановка: строка с тегами или без */
function trAny(s,html,depth){s=String(s);if(!CYR.test(s))return s.indexOf('<')<0?num(s):trHTML(s);if(s.indexOf('<')<0)return trRun([{t:'x',s}],html,depth);
  let r='',cur=[];const fl=()=>{if(cur.length){r+=trRun(cur,html,depth);cur=[];}};for(const t of C.scan(s)){if(t.t==='b'){fl();r+=t.raw?t.s:attrTr(t.s);}else cur.push(t);}fl();return r;}
I18N.text=trText;I18N.html=trHTML;I18N.key=keyH;I18N.look=k=>look(norm(k));
I18N.reset=()=>{D=LOW=PAT=HEAD=UNK=SENT=PSENT=null;BP.clear();MP.clear();MP.clear();CACHE.clear();PARSED.clear();I18N.P.clear();I18N.miss.clear();};
globalThis.T$=T$;globalThis.J$=J$;globalThis.S$=S$;}
