#!/usr/bin/env node
/* 0.88 (88.9): английская сборка. node tools/i18n/build.js <куда.js> [--pseudo] [--strict]
   Пишет один скрипт: словарь + core.js + engine.js + игра с метками происхождения + dom.js + over.js. Страницу вокруг собирает game/build.py --lang en.
   --pseudo — вместо перевода метки ⟦ключ⟧: видно, всё ли, что показывает игра, проходит через словарь (без перевода).
   --strict — непереведённая единица — ошибка сборки. */
const {fs,path,I18,files,read,ROOT}=require('./lib.js'),I=require('./instrument.js'),X=require('./extract.js');
const rd=p=>fs.readFileSync(path.join(I18,p),'utf8');
function table(){ // ключ → перевод, из всех game/i18n/en/*.json; свои правки файла не нужны: один текст — один перевод
  const T=new Map(),dir=path.join(I18,'en');if(fs.existsSync(dir))for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort()){const J=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));for(const k in J)if(J[k]!==''&&J[k]!=null)T.set(k,J[k]);}return T;}
function dict(mode){const R=X.all(),T=mode==='pseudo'?null:table(),d=[],miss=[];const RD=T?X.ready():null,C=require('./lib.js').C;const all=new Map([...R.occ.entries()].map(([k,o])=>[k,o.ru]));X.page().forEach(e=>all.set(X.id(e.ru),e.ru));
  for(const [k,ru] of all){let en;if(T){en=T.get(k);if(en===undefined)en=RD.get(C.norm(ru));}else en=pseudo(k,ru);if(en===undefined){miss.push([k,ru]);continue;}d.push([ru,en]);}
  // имена и слова глоссария — и те, что в исходнике отдельной фразой не стоят
  if(RD)for(const [ru,en] of RD)d.push([ru,en]);
  return {d,b:R.blk,miss,n:all.size};}
const one=(k,ru)=>{const p=ru.match(/\{\w+\}|<\/?\d+>/g)||[];return '⟦'+k+(p.length?' '+p.join(' '):'')+'⟧';};
const pseudo=(k,ru)=>{const S=require('./lib.js').C.sents(ru);return S.length<2?one(k,ru):S.map((x,i)=>'A'+one(k+'.'+(i+1),x)+'.').join(' ');};
/* node: 1 — для прогонов без браузера: без запуска (99-boot.js) и без перехвата страницы */
function script(mode,node){const D=dict(mode),js=files().map(f=>I.code(read(f),f).code).join('\n');const over=path.join(I18,'rt/over.js');
  // метки включаются до игры, перехват показа — перед запуском (99-boot.js)
  const cut=js.lastIndexOf('/* ================= BOOT ================= */');if(cut<0)throw new Error('нет метки BOOT в 99-boot.js');
  const own=(fs.existsSync(over)?rd('rt/over.js'):'')+'\n'+(node?'':rd('rt/dom.js'))+'\n';
  const s='const I18N_DICT='+JSON.stringify({d:D.d,b:D.b,u:D.miss.map(m=>m[1])}).replace(/<\//g,'<\\/').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+';\n'+rd('rt/core.js')+'\n'+rd('rt/engine.js')+'\n'+js.slice(0,cut)+own+(node?'':js.slice(cut));
  return {s,D};}
/* статичная страница (head.html, body.html, обёртки) — сразу по-английски */
function pageOf(html,D){const b=(0,eval)('(function(){const I18N_DICT='+JSON.stringify({d:D.d,b:D.b})+';\n'+rd('rt/core.js')+'\n'+rd('rt/engine.js').replace(/globalThis\.[TJ]\$=[TJ]\$;/g,'')+'\nreturn I18N;})')();
  // у страницы переводится всё, кроме скриптов и комментариев; meta content — отдельно
  return html.replace(/<!--(?!doctype)[\s\S]*?-->/g,m=>m).replace(/(<meta name="(?:apple-mobile-web-app-title|description)" content=")([^"]*)"/g,(m,a,q)=>a+b.text(q)+'"').split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->)/).map((x,i)=>i%2?x:b.html(x)).join('').replace('<html lang="ru">','<html lang="en">');}
module.exports={script,dict,table,pageOf};
if(require.main===module){const a=process.argv.slice(2),out=a.find(x=>!x.startsWith('--')),t=Date.now(),{s,D}=script(a.includes('--pseudo')?'pseudo':'en');if(out)fs.writeFileSync(out,s);
  // --page вход.json выход.json: куски страницы из build.py — по-английски
  const pi=a.indexOf('--page');if(pi>=0){const P=JSON.parse(fs.readFileSync(out+'.page.json','utf8'));for(const k in P)P[k]=pageOf(P[k],D);fs.writeFileSync(out+'.page.json',JSON.stringify(P));}
  console.log('английский скрипт',(s.length/1e6).toFixed(1),'млн знаков; единиц',D.n,'· переведено',D.n-D.miss.length,'· нет перевода',D.miss.length,'·',((Date.now()-t)/1000).toFixed(1),'с');
  if(a.includes('--strict')&&D.miss.length){D.miss.slice(0,20).forEach(m=>console.error('нет перевода:',m[0],m[1].slice(0,100)));process.exit(1);}}
