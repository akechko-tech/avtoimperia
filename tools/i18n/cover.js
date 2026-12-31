#!/usr/bin/env node
/* 0.88 (88.9): что из показанного не дошло до словаря. Обход вкладок, окон, событий и ходов на сохранениях автора и сценариях.
   node tools/i18n/cover.js                      — псевдоперевод (каждая фраза — метка ⟦ключ⟧): остаток — фразы, которых нет среди единиц
   MODE=en ONLY=honda,ms-1906 MONTHS=3 node …    — настоящий перевод, выбранные партии, три месяца вперёд
   Пишет <OUT>/left.txt (куски, оставшиеся по-русски) и <OUT>/miss.txt (русские фразы целиком); OUT — по умолчанию game/test/out/cover.
   Из прежних сохранений приходят тексты, собранные старыми версиями: такие остаются по-русски законно. */
const fs=require('fs'),path=require('path'),TEST=path.join(__dirname,'../../game/test'),OUT=process.env.OUT||path.join(TEST,'out/cover');fs.mkdirSync(OUT,{recursive:true});const S=require(path.join(TEST,'saves.js'));
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),MON=+(process.env.MONTHS||1);
const packs=[];for(const n of S.list())packs.push({id:n,get:()=>S.read(n)});const dir=path.join(TEST,'../../docs/scen');for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort()){const id=f.slice(0,-3);packs.push({id:'scen-'+id,get:()=>{const w={};new Function('window',fs.readFileSync(path.join(dir,f),'utf8'))(w);return w.SCEN_DATA[id];}});}
global.__PACKS=packs.filter(p=>!ONLY.length||ONLY.some(o=>p.id.includes(o)));global.__MON=MON;
const CY=/[А-Яа-яЁё]/;const left=new Map();let segs=0,cy=0,lc=0;
global.__LEFT=(k,v,r)=>{const m=v.match(/[А-Яа-яЁё]/g);if(!m)return;cy+=m.length;segs++;const q=r.replace(/<[^>]*>/g,'\u0001').split('\u0001').filter(x=>CY.test(x));q.forEach(x=>{lc+=x.match(/[А-Яа-яЁё]/g).length;const y=x.replace(/\d+/g,'#').trim().slice(0,220);left.set(y,(left.get(y)||0)+1);});};
require(path.join(TEST,'_lang88.js'))(process.env.MODE||'pseudo',`
  BOTS_OFF=false;START1895=false;const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};const warn0=console.warn;console.warn=()=>{};
  const open=fn=>{try{fn();}catch(e){}};
  function sweep(s){const tabs=['plant','models','fin','market','race','log'];const lines=typeof airSwitchOn==='function'&&airSwitchOn(s)?['car','air']:[null];
    for(const L of lines){if(L)uiLine=L;for(const t of tabs)open(()=>{tab=t;render();});}if(lines.length>1)uiLine='car';if(s.mode==='racer')return;
    for(const [t,,list] of JUMP60)for(const [k,nm,mk] of list)open(()=>{jumpTo(s,t,k,mk);});
    for(const c of ['world',s.country])open(()=>{mk9Set(s,c);tab='market';render();});
    if(typeof SUBS!=='undefined')for(const t in SUBS)for(const sub of (SUBS[t]||[]))open(()=>{subSet(s,t,sub.id||sub[0]);tab=t;render();});
    for(const m of (s.models||[]))open(()=>{if(typeof modelSheetHTML==='function')openSheet(modelSheetHTML(m,s));});
    open(()=>showPaper(s.log&&s.log[s.log.length-1]||{}));tab='plant';}
  function month(s){let g=0;while(s.pending&&s.pending.length&&g++<40){const P=s.pending[0];open(()=>showEvent());const K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];let mv=false;for(const k of C){if(!k)continue;try{resolve(k);}catch(e){}if(s.pending[0]!==P){mv=true;break;}}if(!mv)s.pending.shift();}if(!s.over)step();}
  for(const P of __PACKS){seed(11);const t0=Date.now();try{G=migrate(P.get());}catch(e){console.log('нет',P.id,e.message);continue;}sweep(G);for(let i=0;i<__MON;i++){try{month(G);}catch(e){}try{afterStep();}catch(e){}sweep(G);}console.log(P.id,Date.now()-t0);}
  console.warn=warn0;global.__MISS=[...I18N.miss];console.log(JSON.stringify(I18N.stat),'prov',I18N.P.size);
`);
console.log('показов',segs,'кириллицы',cy,'осталось',lc,(lc/cy*100).toFixed(2)+'%','разных',left.size);
fs.writeFileSync(path.join(OUT,'left.txt'),[...left].sort((a,b)=>b[1]*b[0].length-a[1]*a[0].length).map(x=>x[1]+'\t'+x[0].replace(/\n/g,'⏎')).join('\n'));

fs.writeFileSync(path.join(OUT,'miss.txt'),global.__MISS.sort((a,b)=>b[1]-a[1]).map(x=>x[1]+'\t'+x[0]).join('\n'));