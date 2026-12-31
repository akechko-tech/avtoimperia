#!/usr/bin/env node
/* 0.88 (88.9): проверка перевода.
   node tools/i18n/check.js            — всё; node tools/i18n/check.js ui-1 — одна пачка; --strict — непереведённое тоже ошибка; --prune — убрать ключи, которых больше нет
   ОШИБКА (выход 1): потеряна или лишняя подстановка {n}, потерян тег <n>, осталась кириллица, испорчена запись {1|…}, один ключ переведён по-разному.
   ВНИМАНИЕ: длинная кнопка, другое начало или конец фразы, потеряно число, имя не как в глоссарии. */
const fs=require('fs'),path=require('path'),{B,units,I18,EN}=require('./batch.js'),C=require('../../game/i18n/rt/core.js');
const a=process.argv.slice(2),only=a.find(x=>!x.startsWith('--')),rd=p=>JSON.parse(fs.readFileSync(p,'utf8'));
if(only&&!B.find(b=>b.id===only)){console.error('нет пачки '+only);process.exit(2);}
const CYR_OK=new Set(rd(path.join(I18,'keep.json')));   // ключи, где русские буквы оставлены нарочно
const err=[],warn=[],T=new Map(),where=new Map();
for(const f of fs.existsSync(EN)?fs.readdirSync(EN).filter(f=>f.endsWith('.json')).sort():[]){let J;try{J=rd(path.join(EN,f));}catch(e){err.push([f,'','файл не читается: '+e.message]);continue;}
  for(const k in J){if(T.has(k)&&JSON.stringify(T.get(k))!==JSON.stringify(J[k]))err.push([f,k,'переведено по-разному: «'+(T.get(k).t||T.get(k))+'» в '+where.get(k)+' и «'+(J[k].t||J[k])+'»']);T.set(k,J[k]);where.set(k,f);}}
/* все единицы исходника */
const ALL=new Map();for(const f of fs.readdirSync(path.join(I18,'src')).filter(f=>f.endsWith('.json')))for(const u of rd(path.join(I18,'src',f)).list){u.file=f.replace('.json','');ALL.set(u.id,u);}
const names=fs.existsSync(path.join(I18,'names.json'))?rd(path.join(I18,'names.json')):{};
const nameList=Object.keys(names).filter(n=>/ /.test(n)&&n.length>8),byFirst=new Map();nameList.forEach(n=>{const k=n.split(' ')[0];(byFirst.get(k)||byFirst.set(k,[]).get(k)).push(n);});
const holes=s=>[...new Set((s.match(/\{(\d+)/g)||[]).map(x=>+x.slice(1)))].sort((x,y)=>x-y),named=s=>[...new Set((s.match(/\{[A-Za-z_]\w*\}/g)||[]))].sort().join(),tags=s=>(s.match(/<\/?\d+>/g)||[]).sort().join('');
const isForm=h=>/^(?:plural|pluralT|word82|carsWord|byVerb82|ptsWord82|coPast)\(/.test(h||'');
const plain=s=>s.replace(/\{\d+(?:\|[^}]*)?(?::\w+)?\}/g,'00').replace(/<\/?\d+>/g,'');
function one(u,v){const o=typeof v==='string'?{t:v}:v,t=o.t,E=m=>err.push([u.file,u.id,m,u.ru,t]),W=m=>warn.push([u.file,u.id,m,u.ru,t]);
  if(typeof t!=='string'){E('перевод — строка или {"t":"…","h":{…}}');return;}
  const hr=holes(u.ru),he=holes(t);he.filter(n=>!hr.includes(n)).forEach(n=>E('нет такой подстановки {'+n+'}'));
  hr.filter(n=>!he.includes(n)&&!(o.drop||[]).includes(n)).forEach(n=>{const hx=(u.h&&u.h[n-1]||'').trim();if(isForm(hx)||/\{\d+\|/.test(t)&&(!hx||/^[^?]*\?'[^']*':(?:[^?']*\?'[^']*':)?'[^']*'$/.test(hx))){if(!/\{\d+\|/.test(t))W('форма числа {'+n+'} пропала, а {n|один|много} нет — верно ли при 1?');}else E('потеряна подстановка {'+n+'} = '+(u.h&&u.h[n-1]||'')+' (нарочно — "drop":['+n+'])');});
  if(named(u.ru)!==named(t))E('именованные подстановки: было '+named(u.ru)+', стало '+named(t));
  if(tags(u.ru)!==tags(t))E('теги: было '+(tags(u.ru)||'нет')+', стало '+(tags(t)||'нет'));
  const bad=t.replace(/\{\d+(?::[a-z]+|(?:\|[^{}|]*){2,3})?\}|\{[A-Za-z_]\w*\}/g,'').match(/\{[^}]*\}?|\}/);if(bad)E('не понимаю запись '+bad[0]);
  const fm=(t.match(/\{\d+:([a-z]+)\}/g)||[]).map(x=>x.slice(x.indexOf(':')+1,-1)).filter(x=>!['speed','mph','cap','low','up','a','s','bare','ord','th'].includes(x));if(fm.length)E('нет такого вида подстановки: '+fm.join());
  if(C.CYR.test(t)&&!CYR_OK.has(u.id))E('осталась кириллица');
  if(!t.trim())E('пустой перевод');
  const lr=plain(u.ru).length,le=plain(t).length;
  if(u.at==='кнопка'&&le>26&&le>lr*1.15)W('длинная кнопка: '+le+' знаков против '+lr);if(/жирное|подпись|заголовок/.test(u.at)&&le>34&&le>lr*1.35)W('длинная подпись: '+le+' против '+lr);
  if(lr>60&&le<lr*0.45)W('перевод вдвое короче — всё ли на месте?');
  const s1=C.sents(u.ru).length,s2=C.sents(t).length;if(s1>1&&s1!==s2&&C.sents(u.ru).every(x=>x.length>11))W('предложений '+s2+' вместо '+s1+' — длинные тексты показываются и читаются по одному предложению');
  const st=/^(?:[·,;:.(+−×≈—]|\p{Extended_Pictographic})/u,a0=st.exec(u.ru),b0=st.exec(t);if((a0&&a0[0])!==(b0&&b0[0])&&a0&&!/[—(]/.test(a0[0]))W('начало фразы: было «'+a0[0]+'»');
  const fin=x=>/[.!?…]$/.test(plain(x).replace(/[»”"’)]+$/,''));if(fin(u.ru)!==fin(t)&&!/\bJr\.$/.test(t)&&!/(?:^|[\s{}/])(?:г|мес|шт|чел|с|л\.\s?с|тыс|цил|т)\.(?:\)|<\/\d+>)*$/.test(u.ru)&&!/:…/.test(u.ru.slice(-3)))W('конец фразы: точка');
  const nr=(plain(u.ru).replace(/(\d)[\u00a0\u202f ](?=\d{3})/g,'$1').match(/\d[\d.,]*\d|\d/g)||[]).map(x=>x.replace(',','.')),ne=plain(t).replace(/(\d),(?=\d{3})/g,'$1');nr.filter(x=>x.length>1&&!ne.includes(x)&&!ne.includes(x.replace(/\.?0+$/,''))).slice(0,3).forEach(x=>W('число '+x+' пропало'));
  if(/"/.test(t.replace(/<[^>]*>/g,'')))W('прямые кавычки — ставьте “ ”');if(/\s{2,}|\s[,.;:!?](?!\d)/.test(t.replace(/⏎|\n/g,'')))W('лишний пробел');
  for(const w of new Set(u.ru.match(/[А-ЯЁ][а-яё.-]+/g)||[]))for(const n of byFirst.get(w)||[]){const i=u.ru.indexOf(n);if(i<0||/[а-яё]/.test(u.ru[i+n.length]||''))continue;const L=names[n].split(' ');if(!t.includes(L[L.length-1]))W('имя: '+n+' — в глоссарии '+names[n]);}
  if(o.h)for(const n in o.h)if(!hr.includes(+n))E('"h": нет подстановки {'+n+'}');}
const ids=only?new Set([].concat(...B.find(b=>b.id===only).files.map(units)).map(u=>u.id)):new Set(ALL.keys());
let need=0,done=0,stale=0;for(const id of ids){const u=ALL.get(id);if(u.en!==undefined&&!T.has(id))continue;need++;if(!T.has(id))continue;done++;one(u,T.get(id));}
if(!only){const dead=[...T.keys()].filter(k=>!ALL.has(k));stale=dead.length;if(stale&&a.includes('--prune')){for(const f of fs.readdirSync(EN).filter(f=>f.endsWith('.json'))){const J=rd(path.join(EN,f));let n=0;for(const k in J)if(!ALL.has(k)){delete J[k];n++;}if(n)fs.writeFileSync(path.join(EN,f),'{\n'+Object.keys(J).map(k=>JSON.stringify(k)+':'+JSON.stringify(J[k])).join(',\n')+'\n}\n');}}}
const show=(L,t,n)=>L.slice(0,n).forEach(x=>console.log(t+' '+x[0]+' '+x[1]+': '+x[2]+(x[3]?'\n      рус: '+x[3].slice(0,160)+'\n      анг: '+String(x[4]).slice(0,160):'')));
const lim=a.includes('-v')?1e9:40;show(err,'ОШИБКА',lim);show(warn,'внимание',a.includes('-v')?1e9:15);
console.log((only||'всё')+': переведено '+done+' из '+need+' ('+(need?(done/need*100).toFixed(1):100)+' %) · ошибок '+err.length+' · замечаний '+warn.length+(warn.length>15&&lim===40?' (все: -v)':'')+(stale?' · устаревших ключей '+stale+(a.includes('--prune')?' — убраны':' (--prune)'):''));
process.exit(err.length||(a.includes('--strict')&&done<need)?1:0);
