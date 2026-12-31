#!/usr/bin/env node
/* 0.88 (88.9): пачка переводчика.
   node tools/i18n/batch.js                 — список пачек: сколько всего и сколько осталось
   node tools/i18n/batch.js ui-1            — что осталось перевести: строка на единицу {"id","ru","at","h"}
   node tools/i18n/batch.js ui-1 --file 10-model   — только один файл; --all — вместе с переведённым (поле en)
   node tools/i18n/batch.js ui-1 --save перевод.json  — разложить готовое {id: "перевод", …} по game/i18n/en/<файл>.json (дописывает) */
const fs=require('fs'),path=require('path'),I18=path.join(__dirname,'../../game/i18n'),EN=path.join(I18,'en');
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8')),B=rd(path.join(I18,'batches.json')).batches;
const T=new Map();if(fs.existsSync(EN))for(const f of fs.readdirSync(EN).filter(f=>f.endsWith('.json'))){const J=rd(path.join(EN,f));for(const k in J)if(J[k]!=='')T.set(k,J[k]);}
/* единицы записи плана: «файл» или «файл#2/3» */
function units(ref){const [f,part]=ref.split('#'),p=path.join(I18,'src',f+'.json');if(!fs.existsSync(p))return [];let L=rd(p).list;if(part){const [i,n]=part.split('/').map(Number);
    // граница части — по накопленным словам, а не по номеру строки: части ровные и при правке исходника почти не сдвигаются
    const w=L.map(u=>(u.ru.match(/[А-Яа-яЁё]+/g)||[]).length),S=w.reduce((a,b)=>a+b,0);let c=0;L=L.filter((u,j)=>{const at=c;c+=w[j];return at>=S*(i-1)/n&&at<S*i/n;});}
  return L;}
module.exports={B,units,T,I18,EN};
if(require.main===module){const a=process.argv.slice(2),id=a[0];
  if(!id){let l=0;B.forEach(b=>{const U=[].concat(...b.files.map(units)).filter(u=>u.en===undefined),n=U.filter(u=>!T.has(u.id)).length;l+=n;console.log([b.stage,b.id.padEnd(12),('осталось '+n+' из '+U.length).padEnd(24),b.words+' слов',b.title].join('  '));});console.log('осталось единиц:',l);process.exit();}
  const b=B.find(x=>x.id===id);if(!b){console.error('нет пачки '+id);process.exit(1);}
  const si=a.indexOf('--save'),fi=a.indexOf('--file');
  if(si>=0){const N=rd(a[si+1]);let n=0;const seen=new Set();for(const ref of b.files){const f=ref.split('#')[0],p=path.join(EN,f+(ref.includes('#')?'.'+ref.split('#')[1].split('/')[0]:'')+'.json'),O=fs.existsSync(p)?rd(p):{};let c=0;for(const u of units(ref))if(N[u.id]!==undefined){O[u.id]=N[u.id];seen.add(u.id);c++;}
      if(c){fs.mkdirSync(EN,{recursive:true});fs.writeFileSync(p,'{\n'+Object.keys(O).map(k=>JSON.stringify(k)+':'+JSON.stringify(O[k])).join(',\n')+'\n}\n');n+=c;}}
    const lost=Object.keys(N).filter(k=>!seen.has(k));console.log('записано',n,lost.length?'· чужие ключи, не записаны: '+lost.join(' '):'');process.exit(lost.length?1:0);}
  for(const ref of b.files){const f=ref.split('#')[0];if(fi>=0&&f!==a[fi+1])continue;const L=units(ref).filter(u=>u.en===undefined&&(a.includes('--all')||!T.has(u.id)));if(!L.length)continue;console.log('# '+ref);L.forEach(u=>{const o={id:u.id,ru:u.ru,at:u.at};if(u.h)o.h=u.h;if(a.includes('--all')&&T.has(u.id))o.en=T.get(u.id);console.log(JSON.stringify(o));});}}
