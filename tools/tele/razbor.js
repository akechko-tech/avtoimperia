// Разбор таблицы «Сведения автору» (0.88, 0.89): CSV из Google Таблиц → события без повторов.
//   node tools/tele/razbor.js таблица.csv [--json]
// Повторы (89.6, п. 5): телефон свернули — пачка ушла, ответа игра не дождалась и послала её снова. У событий с 0.89 есть номер i; у прежних — время и вид.
'use strict';
function csv(t){const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++;}else q=false;}else c+=x;}else if(x==='"')q=true;else if(x===','){r.push(c);c='';}else if(x==='\n'){r.push(c);R.push(r);r=[];c='';}else if(x!=='\r')c+=x;}if(c||r.length){r.push(c);R.push(r);}return R;}
// ячейка: строка для глаз, общее для пачки, дальше по событию на строку
function cell(t){const L=String(t).split('\n');let h;try{h=JSON.parse(L[1]);}catch(e){return null;}if(!h||!h.id)return null;const ev=[];let bad=0;for(const l of L.slice(2)){if(!l.trim())continue;try{const o=JSON.parse(l);ev.push(Object.assign({},h,o,{n:undefined}));}catch(e){bad++;}}return {h,ev,bad};}
const key=e=>e.id+'|'+(e.i||e.t+'|'+e.e+'|'+(e.msg||''));
function razbor(text){const seen=new Map();let all=0,bad=0,cells=0;for(const row of csv(text))for(const c of row){if(!/\n\{/.test(c))continue;const o=cell(c);if(!o){bad++;continue;}cells++;bad+=o.bad;for(const e of o.ev){all++;if(!seen.has(key(e)))seen.set(key(e),e);}}
  const ev=[...seen.values()],by=new Map(ev.map(e=>[e.i,e]));for(const e of ev)if(e.kind==='words'&&by.get(e.ref))by.get(e.ref).text=e.text;   // слова, посланные после оценки, — к ней
  return {ev:ev.filter(e=>!(e.kind==='words'&&by.get(e.ref))).sort((a,b)=>a.t<b.t?-1:1),all,dup:all-seen.size,bad,cells};}
module.exports={csv,cell,razbor};
if(require.main===module){const f=process.argv[2];if(!f){console.error('node tools/tele/razbor.js таблица.csv [--json]');process.exit(2);}const Z=razbor(require('fs').readFileSync(f,'utf8'));
  if(process.argv.includes('--json')){Z.ev.forEach(e=>console.log(JSON.stringify(e)));}else{const n={};Z.ev.forEach(e=>{n[e.e]=(n[e.e]||0)+1;});console.log(`Пачек ${Z.cells}, событий ${Z.all}, повторов убрано ${Z.dup}, не разобрано ${Z.bad}`);Object.entries(n).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log('  '+k+': '+v));
    Z.ev.filter(e=>e.e==='vm_feedback').forEach(e=>console.log(`  ${e.t.slice(0,16)} ${e.stars?e.stars+'/5':''} ${e.kind}: ${e.text||'—'}`));}}
