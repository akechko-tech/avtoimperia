// Снимает данные героев из исходников игры (только чтение) в research/0.80/heroes/game-data.json
const fs=require('fs'),vm=require('vm');
const dir='/home/claude/avtoimperia/game/src/js/';
function lit(src,marker){const i=src.indexOf(marker);if(i<0)return null;let j=src.indexOf('{',i),d=0,k=j,q=null;
  for(;k<src.length;k++){const c=src[k];if(q){if(c==='\\'){k++;continue;}if(c===q)q=null;continue;}
    if(c==="'"||c==='"'||c==='`'){q=c;continue;}
    if(c==='/'&&src[k+1]==='*'){k=src.indexOf('*/',k)+1;continue;}
    if(c==='/'&&src[k+1]==='/'){k=src.indexOf('\n',k);continue;}
    if(c==='{')d++;if(c==='}'){d--;if(!d)break;}}
  return src.slice(j,k+1);}
const ev=s=>vm.runInNewContext('('+s+')');
const out={};
let P={},HS={};
const d=fs.readFileSync(dir+'01-data.js','utf8');Object.assign(P,ev(lit(d,'const PIONEERS=')));
const st=fs.readFileSync(dir+'01e-start60.js','utf8');Object.assign(HS,ev(lit(st,'const HERO_START=')));
const h2=fs.readFileSync(dir+'01i-heroes2000.js','utf8');Object.assign(P,ev(lit(h2,'Object.assign(PIONEERS,')));Object.assign(HS,ev(lit(h2,'Object.assign(HERO_START,')));
// другие файлы, где PIONEERS дополняется
for(const f of fs.readdirSync(dir)){if(f==='01-data.js'||f==='01i-heroes2000.js')continue;const s=fs.readFileSync(dir+f,'utf8');
  let i=0;while((i=s.indexOf('Object.assign(PIONEERS,',i))>=0){try{Object.assign(P,ev(lit(s.slice(i),'Object.assign(PIONEERS,')));console.error('PIONEERS+ from',f);}catch(e){console.error('skip',f,e.message);}i+=10;}
  i=0;while((i=s.indexOf('PIONEERS.',i))>=0){const m=s.slice(i,i+60).match(/^PIONEERS\.(\w+)\s*=\s*\{/);if(m)console.error('assign',f,m[1]);i+=9;}}
for(const k in P)out[k]={pioneer:P[k],hero_start:HS[k]||null};
fs.writeFileSync('/home/claude/avtoimperia/research/0.80/heroes/game-data.json',JSON.stringify(out,null,1));
console.log(Object.keys(P).length,'pioneers;',Object.keys(HS).length,'hero_start');
for(const k in P)console.log(k,'|',P[k].wiki||'-','|',P[k].name,'|',P[k].co,'|',P[k].c,'|',P[k].yrs||'','|',HS[k]?HS[k].y:(P[k].ay||''),'|',P[k].role||P[k].drv||'');
