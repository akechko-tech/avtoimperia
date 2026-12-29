// Все строки, которые читает живой диктор: кинохроника, фильм о герое (рассказчица и роли), вступления к гонкам.
// node tools/export_voice.js → tools/media/voice_lines.json [{h, s, v}] — h как в игре (voiceHash), s — текст, v — голос
const path=require('path'),fs=require('fs');
require(path.join(__dirname,'../game/test/harness.js'))(`
const out=[],seen=new Set();
const add=(t,v)=>{t=String(t||'').replace(/\\s+/g,' ').trim();if(!t||/[{}]/.test(t))return;const h=voiceHash(t,v);if(seen.has(h))return;seen.add(h);out.push({h,s:t,v});};
for(const k in REELS)REELS[k].sh.forEach(sh=>{if(sh.say)add(sh.say,'aidar');});
for(const k in VGEN)add(VGEN[k],'aidar');
// 0.25: у главы бывают варианты (v) — по положению дел в игре; голос нужен всем
// 0.36: строки с подстановками — по частям (sagaVoiceParts): год — своей записью, остальное — без названия фирмы и имени
const S0={y:1900,m:0,company:'Фирма',pioneer:'custom',country:'fr'};const addP=(t,v)=>{if(!/[{}]/.test(t)){add(t,v);return;}const P=sagaVoiceParts(t,S0);if(P)P.filter(p=>!/^1900 год\.$/.test(p)).forEach(p=>add(p,v));};
const chv=ch=>{(ch.sc||[]).forEach(sc=>{if(sc.who)addP(sc.line,voiceOfWho(sc.who));else addP(sc.say,SAGA_NARR);});if(ch.q)addP(ch.q,SAGA_NARR);(ch.o||[]).forEach(o=>addP(o.res,SAGA_NARR));};
for(let y=1880;y<=1960;y++)add(y+' год.',SAGA_NARR);/* 0.60: годы до 1960 */
for(const p in SAGA)SAGA[p].forEach(ch=>{chv(ch);(ch.v||[]).forEach(chv);});
RACES.forEach(rc=>add(raceIntroText(rc),'aidar'));
// 0.87: этапы серий, мотогонки и клубные старты — по частям: серия, год, место
if(typeof introLines87==='function')introLines87().forEach(t=>add(t,'aidar'));
// 0.19: исторические сценарии (рассказ перед стартом и титры с голосом) и диктор с трибуны
for(const id in SCN){const S=SCN[id];if(S.b)add(S.b,'aidar');(S.ev||[]).forEach(e=>{if(e.v)add(scnSpeech(e.t),'aidar');});}
annLines().forEach(t=>add(t,'eugene'));
// 0.80 (медиа-сессия, ТЗ 8.21): погружение-клип — кадры героев, вопросы, клип «своего героя» по стране, году и происхождению
if(typeof CLIP80!=='undefined'){for(const k in CLIP80)clip80Frames(CLIP80[k]).forEach(f=>add(clip80Text(f),clip80Voice(f)));
  add('К чему стремитесь вы?',SAGA_NARR);add('Какой путь выберете?',SAGA_NARR);
  for(const c in COUNTRIES)for(let y=1895;y<=1999;y++)for(const o of [null].concat(typeof ORIGINS!=='undefined'?Object.keys(ORIGINS):[])){const C=clip80Own({y,m:0,country:c,origin:o,pioneer:'custom'});if(C)clip80Frames(C).forEach(f=>add(clip80Text(f),clip80Voice(f)));}}
// 0.30: механик рядом с гонщиком — крик в открытой машине (голос eugene, своя обработка: nav)
navLines().forEach(t=>add(t,'nav'));
const by={};out.forEach(o=>{by[o.v]=(by[o.v]||0)+o.s.split(' ').length;});
require('fs').writeFileSync(${JSON.stringify(path.join(__dirname,'media/voice_lines.json'))},JSON.stringify(out,null,0));
console.log('lines',out.length,'words by voice',JSON.stringify(by));
`);
