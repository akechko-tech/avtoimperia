// 0.87: диктор перед гонками серий и карьеры — вступление из записанных частей. node test/intro87.js
global.__VL=new Set(JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'../../tools/media/voice_lines.json'),'utf8')).map(o=>o.h));
require('./harness.js')(`let ok=0,bad=0;const CK=(v,t)=>{if(v)ok++;else{bad++;console.log('  ПРОВАЛ: '+t);}};
newGame('ford','us','Т','normal','Р');jr84On();mwOn85();G.reg81={};for(let y=1895;y<=1999;y++){G.reg81[y]={};for(const id in SER81_DEF)G.reg81[y][id]=1;}const n0=RACES.length;ser81Inject(G);
const inL=t=>__VL.has(voiceHash(t,'aidar'));let no=0,one=0,noPl={},lat=0;const S=RACES.filter(r=>r.ser81);
S.forEach(rc=>{if(inL(raceIntroText(rc)))return;const P=introParts87(rc);if(P.length<3){noPl[(P.length<2||!serVoice87(rc)?'серия ':'')+rc.ser81+' '+realIdOf(rc)+' '+rc.name]=1;}if(!P.every(inL))no++;if(P.some(p=>NOTRU87.test(p)))lat++;});
console.log('  этапов',S.length,'; частей',introLines87().length);
CK(S.length>7000,'этапы серий собраны');CK(!no,'у каждой части есть строка в списке записи (нет у '+no+')');CK(!lat,'в частях нет латиницы');CK(!Object.keys(noPl).length,'место названо у каждого этапа: '+Object.keys(noPl).slice(0,12).join(' | ')+' … '+Object.keys(noPl).length);
CK(RACES.filter(r=>!r.ser81).every(rc=>inL(raceIntroText(rc))),'гонки основного календаря — цельной записью');
// голос: части идут подряд; нет хоть одной — по-старому
VOICE.idx={};const rc=S.find(r=>r.ser81==='nascar');CK(introDur87(rc)===0,'записей нет — длина 0');introParts87(rc).forEach(p=>VOICE.idx[voiceHash(p,'aidar')]=1.5);CK(Math.abs(introDur87(rc)-4.5)<.01,'длина — сумма трёх частей: '+introDur87(rc));
const said=[];const v0=voiceSay;voiceSay=function(t,s,cb){said.push(t);cb&&cb();return 1;};let end=0;reelVoiceOn=()=>true;introSay87(rc,()=>end++);voiceSay=v0;CK(said.length===3&&end===1&&said[1]===rc.y+' год.','прочитано по порядку: '+said.join(' '));
const by={};['nascar','mw500','loc_84','m_nat85','f2_84','champ','wsc'].forEach(k=>{const r=S.filter(x=>x.ser81===k);[0,r.length>>1].forEach(i=>console.log('  ',introParts87(r[i]).join(' ')));});
console.log('intro87: '+(bad?'ПРОВАЛОВ: '+bad+', ':'')+'ok '+ok);if(bad)process.exitCode=1;`);
