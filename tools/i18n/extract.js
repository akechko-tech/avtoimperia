#!/usr/bin/env node
/* 0.88 (88.9): вытащить из исходников всё, что видит игрок. → game/i18n/src/<файл>.json
   node tools/i18n/extract.js            — все файлы, сводка
   Ключ единицы — отпечаток русского текста (не номер строки): текст не менялся — ключ и перевод живы, куда бы он ни переехал.
   Одинаковый текст в трёх и более файлах — в _common.json; в двух — у файла, который идёт раньше. */
const L=require('./lib.js'),{C,CYR,fs,path,I18}=L;
const id=k=>{let a=0x811c9dc5,b=0x1b873593;const s=C.norm(k);for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519)^(b>>>13);}return (a>>>0).toString(36).padStart(7,'0').slice(-6)+(b>>>0).toString(36).padStart(7,'0').slice(-4);};
const CFG=JSON.parse(fs.readFileSync(path.join(I18,'skip.json'),'utf8'));
const NOARG=new Set(CFG.calls),NOMETH=new Set(['includes','indexOf','lastIndexOf','startsWith','endsWith','split','test','match','search','localeCompare','has','get','exec','querySelector','querySelectorAll','join']);
const NOKEY=new Set(CFG.props),NOFILE=new Set(CFG.files),NOVAR=new Set(CFG.vars),skipFK=CFG.fileProps||{};
const wordsOf=s=>(s.match(/[А-Яа-яЁё]+/g)||[]).length;
const calleeName=c=>c.type==='Identifier'?c.name:c.type==='MemberExpression'&&!c.computed?c.property.name:'';
/* почему место не показывают игроку (логика), иначе null */
function noShow(s,f){const {p,pk,anc}=s;if(!p)return null;
  if(s.kind==='L'){
    if(p.type==='Property'&&pk==='key')return 'ключ объекта';
    if(p.type==='BinaryExpression'&&p.operator!=='+')return 'сравнение';
    if(p.type==='SwitchCase')return 'сравнение';
    if(p.type==='MemberExpression'&&p.computed&&pk==='property')return 'ключ объекта';}
  if(p.type==='CallExpression'&&pk==='arguments'){const n=calleeName(p.callee);if(p.callee.type==='MemberExpression'&&NOMETH.has(n))return 'поиск в тексте';if(p.callee.type==='MemberExpression'&&/^replace(All)?$/.test(n)&&p.arguments[0]===s.node)return 'поиск в тексте';if(NOARG.has(n))return 'служебное';if(p.callee.type==='MemberExpression'&&p.callee.object.type==='Identifier'&&p.callee.object.name==='console')return 'служебное';}
  if(p.type==='NewExpression'&&/Error|RegExp/.test(p.callee.name||''))return 'служебное';
  let fn=false;for(let i=anc.length-1;i>=0;i--){const a=anc[i];if(/Function/.test(a.type))fn=true;
    if(a.type==='Property'&&!a.computed&&a.value!==undefined){const k=a.key.name||a.key.value;const child=anc[i+1]||s.node;if(child===a.value&&(NOKEY.has(k)||(skipFK[f]||[]).includes(k)))return 'поле «'+k+'»';}
    if(!fn&&a.type==='CallExpression'&&NOARG.has(calleeName(a.callee))&&anc[i+1]!==a.callee)return 'служебное';
    if(a.type==='VariableDeclarator'&&a.id.type==='Identifier'&&NOVAR.has(a.id.name))return 'служебная таблица '+a.id.name;
    if(a.type==='FunctionDeclaration'&&a.id&&NOVAR.has(a.id.name))return 'служебная функция '+a.id.name;}
  return null;}
/* подсказка о месте */
function place(s,html,u){const {p,pk,anc}=s;const j=html.indexOf(u.T?u.T[0].s:'\u0001');
  if(j>=0&&html.indexOf('<')>=0){const before=html.slice(0,j);const re=/<(button|h[1-6]|p|li|td|th|summary|label|option|div|small|b|title|text)\b[^<>]*>[^<]*$/i,m=re.exec(before)||/<(button|h[1-6]|p|li|td|th|summary|label|option|div)\b[^<>]*>(?:[^<]|<\/?(?:b|i|span|small|em)\b[^<>]*>)*$/i.exec(before);
    if(m){const t=m[1].toLowerCase();return {button:'кнопка',p:'абзац',li:'пункт',td:'таблица',th:'таблица',summary:'заголовок',label:'подпись',option:'выбор',div:/label|kick/.test(m[0])?'подпись':'блок',small:'мелкая строка',b:'жирное',title:'подпись',text:'рисунок'}[t]||'заголовок';}
    if(/class="(btn|chip|tab)/.test(before.slice(-200)))return 'кнопка';}
  for(let i=anc.length-1;i>=0;i--){const a=anc[i];if(a.type==='Property'){const k=a.key.name||a.key.value;return 'поле '+k;}if(a.type==='CallExpression'&&anc[i+1]!==a.callee&&a.callee!==s.node){const n=calleeName(a.callee);if(n==='plural'||n==='pluralT')return 'формы числа (1 | 2–4 | 5+)';return n==='push'||n==='add'?'текст':n+'()';}
    if(a.type==='VariableDeclarator')return a.id.name||'текст';if(a.type==='FunctionDeclaration')return a.id.name+'()';}
  return 'текст';}
const srcOf=(h,src)=>{const t=(h.nodes?src.slice(h.start,h.end):src.slice(h.start,h.end)).replace(/\s+/g,' ');return t.length>110?t.slice(0,107)+'…':t;};
/* единицы одного файла */
function fileUnits(f,src){const out=[],skip=[],blk={};if(!CYR.test(src))return {out,skip,blk};const ast=L.parse(src),S=L.sites(src,ast);const line=(()=>{const a=[0];for(let i=0;i<src.length;i++)if(src.charCodeAt(i)===10)a.push(i+1);return p=>{let l=0,h=a.length;while(h-l>1){const m=(l+h)>>1;if(a[m]<=p)l=m;else h=m;}return l+1;};})();
  for(const s of S){if(/[AJS]/.test(s.kind))continue;const st=L.statOf(s);if(!CYR.test(st))continue;if(L.GLSL.test(st))continue;
    const ln=line(s.node.start),why=NOFILE.has(f)?'служебный файл':noShow(s,f);if(why){skip.push([st.slice(0,200),why,ln]);continue;}
    // строка-таблица: 'а|б|в'.split('|')
    let texts=[st];if(s.kind==='L'&&s.p&&s.p.type==='MemberExpression'&&s.pk==='object'&&!s.p.computed&&s.p.property.name==='split'){const c=s.anc[s.anc.length-2],a=c&&c.arguments&&c.arguments[0];if(a&&L.isStr(a)&&a.value)texts=st.split(a.value);}
    const B=s.holes.length?L.blockHoles(s,src):[];if(B.length)blk[st]=B;
    for(const t of texts){const U=C.units(t,B).filter(u=>CYR.test(u.k)).map(u=>({...u,at:0}));C.attrs(t).forEach(a=>{if(CYR.test(a))U.push({k:a.trim(),T:null,at:1});});
      for(const u of U){const R=C.renum(u.k),e={ru:R.k,line:ln,at:u.at?'всплывающая подпись':place(s,t,u)};if(R.ord.length)e.h=R.ord.map(n=>srcOf(s.holes[n-1],src));out.push(e);}}}
  return {out,skip,blk};}
/* правки готового текста: ….replace('заводы +','её завод — '), .replace(/над окопами/g,'над позициями').
   Собранная после правки фраза в исходнике целиком не стоит — выводим её сами из фраз, к которым правка подходит. */
function edits(src){const out=[];if(!CYR.test(src))return out;L.walk(L.parse(src),n=>{if(n.type!=='CallExpression'||n.callee.type!=='MemberExpression'||n.callee.computed||!/^replace(All)?$/.test(n.callee.property.name)||n.arguments.length!==2)return;
    const [a,b]=n.arguments;let re,to;if(L.isStr(a)&&CYR.test(a.value))re=a.value;else if(a.type==='Literal'&&a.regex&&CYR.test(a.regex.pattern)&&!/</.test(a.regex.pattern))re=a.regex;else return;
    if(L.isStr(b))to=b.value;else if(b.type==='TemplateLiteral')to=b.quasis.map((q,i)=>q.value.cooked+(i<b.expressions.length?'\u0002'+i+'\u0003':'')).join('');else return;if(/</.test(to))return;
    const lit=typeof re==='string'?re:re.pattern;if(((lit.match(/[А-Яа-яЁё]/g)||[]).length)<5)return;let rx=null;if(typeof re!=='string'){try{rx=new RegExp(re.pattern.replace(/\[0-9\]\+?/g,'\\d+').replace(/\\d(?:\+|\{[\d,]+\})?/g,'(?:\\d+|\\{\\d+\\})'),re.flags);}catch(e){return;}}
    out.push({re:typeof re==='string'?re:rx,to});});return out;}
function derive(occ){const E=[],have=new Set([...occ.values()].map(o=>C.norm(o.ru)));for(const f of L.files())edits(L.read(f)).forEach(e=>E.push({...e,f}));
  const src=[...occ.values()].filter(o=>o.ru.length<900).map(o=>({ru:o.ru,f:[...o.files][0]})),out=[];
  for(const e of E){const hit=[];for(const o of src){let r;if(typeof e.re==='string'){if(o.ru.indexOf(e.re)<0)continue;r=o.ru.replace(e.re,()=>e.to);}else{e.re.lastIndex=0;if(!e.re.test(o.ru))continue;e.re.lastIndex=0;r=o.ru.replace(e.re,e.to);}
      if(r===o.ru)continue;let mx=0;(o.ru.match(/\{(\d+)\}/g)||[]).forEach(x=>{mx=Math.max(mx,+x.slice(1,-1));});r=r.replace(/\u0002(\d+)\u0003/g,(m,i)=>'{'+(mx+1+ +i)+'}').trim();r=C.renum(r).k;const k=C.norm(r);if(!CYR.test(r)||have.has(k))continue;hit.push([r,k,o]);if(hit.length>24)break;}
    if(hit.length>24)continue;hit.forEach(([r,k,o])=>{if(have.has(k))return;have.add(k);out.push({ru:r,from:o.ru,f:e.f});});}
  return out;}
function all(){const occ=new Map(),per={},skips={},blk={},order=batchOrder();
  for(const f of L.files()){const src=L.read(f);const r=fileUnits(f,src);per[f]=r.out;if(r.skip.length)skips[f]=r.skip;Object.assign(blk,r.blk);
    r.out.forEach(e=>{e.id=id(e.ru);let o=occ.get(e.id);if(!o)occ.set(e.id,o={e,files:new Set(),n:0,ru:e.ru});o.files.add(f);o.n++;if(C.norm(o.ru)!==C.norm(e.ru))throw new Error('совпали отпечатки: '+o.ru+' / '+e.ru);});}
  derive(occ).forEach(d=>{const e={ru:d.ru,line:0,at:'фраза после правки'};e.id=id(d.ru);if(occ.has(e.id))return;occ.set(e.id,{e,files:new Set([d.f]),n:1,ru:d.ru,from:d.from});per[d.f].push(e);});
  // хозяин единицы
  const own={_common:[]};for(const o of occ.values()){const F=[...o.files].sort((a,b)=>(order[a]??1e9)-(order[b]??1e9)||(a<b?-1:1));o.own=o.files.size>=3?'_common':F[0].replace(/\.js$/,'');}
  const seen=new Set();for(const f of L.files())for(const e of per[f]){const o=occ.get(e.id);if(seen.has(e.id)||(o.own!=='_common'&&o.own+'.js'!==f))continue;seen.add(e.id);(own[o.own]||(own[o.own]=[])).push({id:e.id,ru:e.ru,at:e.at,...(o.from?{from:id(o.from)}:{}),...(e.h?{h:e.h}:{}),...(o.files.size>1?{n:o.files.size}:{}),line:e.line,f});}
  return {own,occ,skips,blk,per};}
function batchOrder(){try{const B=JSON.parse(fs.readFileSync(path.join(I18,'batches.json'),'utf8')).batches,o={};let i=0;B.forEach(b=>b.files.forEach(f=>{o[f+'.js']=i++;}));return o;}catch(e){return {};}}
/* страница: body.html и шапка */
/* фразы, которых в исходниках целиком нет (собираются правками текста), — вписаны вручную: game/i18n/extra.json */
function voice(){const p=path.join(I18,'extra_voice.json');return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')).map(ru=>({ru,at:'читает диктор',line:0})):[];}
function extra(){const p=path.join(I18,'extra.json');return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')).map(ru=>({ru,at:'вписано вручную',line:0})):[];}
/* фонотека docs/music/index.js грузится отдельно от игры: названия и исполнители записей */
function music(){const p=path.join(L.ROOT,'docs/music/index.js'),w={};if(!fs.existsSync(p))return [];new Function('window',fs.readFileSync(p,'utf8'))(w);const S=new Set();for(const t of Object.values(w.MUSIC_INDEX||{}))[t.cap,t.by].forEach(x=>{if(x&&CYR.test(x))S.add(x);});return [...S].map(ru=>({ru,at:'фонотека (docs/music/index.js)',line:0}));}
function page(){const h=['head.html','body.html'].map(f=>fs.readFileSync(path.join(L.ROOT,'game/src',f),'utf8')).join('\n').replace(/<!--[\s\S]*?-->/g,'').replace(/<script[\s\S]*?<\/script>/g,'');const out=[];
  C.units(h).forEach(u=>{if(CYR.test(u.k))out.push({ru:u.k,at:'страница',line:0});});C.attrs(h).forEach(a=>{if(CYR.test(a))out.push({ru:a,at:'всплывающая подпись',line:0});});return out.concat(extra(),music(),voice());}
/* готовое без переводчика: имена из данных и строки глоссария, совпавшие с фразой целиком (страны, города, марки, гонки, вкладки) */
function ready(){const T=new Map();const p=path.join(I18,'glossary_manual.tsv');if(fs.existsSync(p))fs.readFileSync(p,'utf8').split('\n').forEach(l=>{if(!l||l[0]==='#')return;const [ru,en,kind]=l.split('\t');if(/^(игра|страна|город|место|марка|гонка|трасса|серия|модель|вкладка|кнопка|экран|сложность|технология|оценка|тип гонки|класс)$/.test(kind)&&en!=='—'&&/^[А-ЯЁ«\d]/.test(ru))T.set(C.norm(ru),en);});
  const n=path.join(I18,'names.json');if(fs.existsSync(n)){const N=JSON.parse(fs.readFileSync(n,'utf8'));for(const k in N)if(!T.has(C.norm(k)))T.set(C.norm(k),N[k]);}return T;}
module.exports={all,id,ready,fileUnits,page,wordsOf};
if(require.main===module){const R=all(),dir=path.join(I18,'src');fs.mkdirSync(dir,{recursive:true});
  const pg=[],vo=[],have=new Set(),RD=ready();let au=0;for(const k in R.own)R.own[k].forEach(u=>have.add(u.id));page().forEach(e=>{e.id=id(e.ru);if(!have.has(e.id)){have.add(e.id);(e.at==='читает диктор'?vo:pg).push({id:e.id,ru:e.ru,at:e.at,line:0});}});if(pg.length)R.own._page=pg;if(vo.length)R.own._voice=vo;
  const keep=new Set();let N=0,W=0;for(const k of Object.keys(R.own).sort()){const U=R.own[k];if(!U.length)continue;keep.add(k+'.json');let w=0;U.forEach(u=>{const q=RD.get(C.norm(u.ru));if(q!==undefined){u.en=q;au++;}else w+=wordsOf(u.ru);});N+=U.length;W+=w;
    const t='{"file":'+JSON.stringify(k)+',"units":'+U.length+',"words":'+w+',"list":[\n'+U.map(u=>{const o={id:u.id,ru:u.ru,at:u.at};if(u.h)o.h=u.h;if(u.n)o.n=u.n;if(u.from)o.from=u.from;if(u.en!==undefined)o.en=u.en;if(k==='_common')o.f=u.f.replace(/\.js$/,'');return JSON.stringify(o);}).join(',\n')+'\n]}\n';
    const p=path.join(dir,k+'.json');if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==t)fs.writeFileSync(p,t);}
  fs.readdirSync(dir).forEach(f=>{if(f.endsWith('.json')&&!keep.has(f))fs.unlinkSync(path.join(dir,f));});
  let sk=0;const by={};for(const f in R.skips)R.skips[f].forEach(x=>{sk++;by[x[1]]=(by[x[1]]||0)+1;});
  fs.writeFileSync(path.join(I18,'skipped.txt'),'Не показывается игроку — переводить не нужно (tools/i18n/extract.js). Причина · файл:строка · текст\n'+Object.keys(R.skips).sort().map(f=>R.skips[f].map(x=>x[1]+' · '+f+':'+x[2]+' · '+x[0].replace(/\s+/g,' ')).join('\n')).join('\n')+'\n');
  console.log('единиц',N,'(готовы из глоссария и имён',au+')','· слов',W,'· файлов',keep.size,'· мест',[...R.occ.values()].reduce((a,o)=>a+o.n,0),'· исключено',sk);if(process.argv.includes('-v'))console.log(by,'после правок:',[...R.occ.values()].filter(o=>o.from).length);}
