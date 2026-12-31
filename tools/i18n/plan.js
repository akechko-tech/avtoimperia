#!/usr/bin/env node
/* 0.88 (88.9): план пачек → game/i18n/batches.json. Однородное содержание, 12–15 тысяч русских слов в пачке; длинный файл делится на части.
   node tools/i18n/plan.js — пересобрать план (после extract.js). Уже переведённое план не трогает: пачка берёт только то, чего нет в en/. */
const fs=require('fs'),path=require('path'),I18=path.join(__dirname,'../../game/i18n');
const J=fs.readdirSync(path.join(I18,'src')).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(I18,'src',f),'utf8')));
const W=o=>o.words,has=(o,re)=>re.test(o.file);
/* образцовая пачка — переведена разделом «Язык» */
const SAMPLE=['_page','32-menu','74a-lang88','30-views','31-sheets','30f-jump60','31zb-prof80','13-turn','13c-finance','13e-inv80','13e2-fin80','13x-pay80','13y-cash80','30q-fin80','30q2-fin81','30q2-econ01-81','30q3-finplan81','30q4-bonds82','61-pay80','14-storage','14b-savecode80'];
const G=[
 ['common','Общие слова: месяцы, единицы, узлы, должности, короткие подписи — на них опираются все','кнопки, ярлыки',o=>o.file==='_common'],
 ['sample','Образец: меню, новая игра, вкладки, шапка, итоги месяца, финансы','экраны',o=>SAMPLE.includes(o.file)],
 ['ui','Экраны фирмы: завод, модели, рынок, конструктор, КБ, патенты, помощник, сделки','экраны и подсказки',o=>has(o,/^(00|01-data|01c|01d|01e|01z|10|13|14|16|17|20|21|22|23|30|31|32|33|61|62|105|106|63[a-z]?\d*-(tool|own|plant|fold|mcard|trim|class|look|listed|diff|parts|vyear|perf|finyears|formbase|suv|share|resume))/)],
 ['events','События, закон, выставки, мир, хроника фирмы','короткие тексты событий',o=>has(o,/^(11|12|15|18[a-z]?\d*-(?!shows80-data)|64|98|70)/)],
 ['race','Гонки: заявка, пульт, протоколы, газета о гонке, чемпионаты, вызовы, дуэли','экраны и газетные тексты',o=>has(o,/^(02-|02b|02c|02d|02e|40|41|42|43-|43[c-z]|44|49|63|45|46|47|48|50)/)&&!has(o,/data|frhist|airev|airstate|airpil/)],
 ['racer','Карьера гонщика: авто, мото, авиа, свои команды','экраны и события',o=>has(o,/^(19|65|66|67|68|69|70)/)],
 ['air','Авиация и военные вылеты','экраны, модели аэропланов, задания',o=>has(o,/^(03|41[lmnpq]|43[ijlo]|11h|11p|60b)/)],
 ['tables','Справочники: модели, технологии, марки, достижения, заметки «Также в номере»','короткие записи данных',o=>has(o,/^(01|02[bdei]|02h2|13c2|105p2|03)/)],
 ['passports','Паспорта заездов, серии, выставки, музыка','записи данных, много имён и мест',o=>has(o,/^(02|11q2|18y|50zm)/)&&!has(o,/02k-lic81/)],
 ['pilots','Биографии и карточки пилотов, глав фирм','биографии',o=>has(o,/^(015|016|02k|43b|43c2|46l)/)],
 ['reels','Кинохроника: титры и текст диктора','дикторский текст',o=>has(o,/^24/)],
 ['sagas','Фильмы о героях: вопросы, выборы, развязки','повествование',o=>has(o,/^(25|_voice)/)],
 ['scen','Легендарные сценарии','повествование и цели',o=>has(o,/^60/)],
 ['rest','Остальное','разное',()=>true]];
const cmp=(a,b)=>a.file<b.file?-1:1,left=new Set(J.slice().sort(cmp)),out=[];const MAX=14500,MIN=6000;
const sum=L=>L.reduce((a,x)=>a+x.words,0);
for(const [id,title,kind,f] of G){let L=[...left].filter(f);if(id==='sample')L.sort((a,b)=>SAMPLE.indexOf(a.file)-SAMPLE.indexOf(b.file));L.forEach(o=>left.delete(o));const items=[];
  for(const o of L){if(W(o)>MAX){const n=Math.ceil(W(o)/12500);for(let i=1;i<=n;i++)items.push({file:o.file,part:i+'/'+n,words:Math.round(W(o)/n),units:Math.round(o.list.filter(u=>u.en===undefined).length/n)});}else items.push({file:o.file,words:W(o),units:o.list.filter(u=>u.en===undefined).length});}
  const B=[];let cur=[];const T=sum(items),k=Math.max(1,Math.ceil(T/13800)),goal=T/k;for(const x of items){if(cur.length&&sum(cur)+x.words/2>goal&&B.length<k-1){B.push(cur);cur=[];}cur.push(x);}if(cur.length)B.push(cur);
  B.filter(b=>b.length).forEach((b,i)=>out.push({id:B.length>1?id+'-'+(i+1):id,title:title+(B.length>1?` (${i+1} из ${B.length})`:''),kind,words:sum(b),units:b.reduce((a,x)=>a+x.units,0),files:b.map(x=>x.part?x.file+'#'+x.part:x.file)}));}
const first=['common','sample'],then=['ui','events','race','racer'];out.forEach(b=>{const g=b.id.replace(/-\d+$/,'');b.stage=first.includes(g)?1:then.includes(g)?2:3;});
fs.writeFileSync(path.join(I18,'batches.json'),JSON.stringify({note:'stage 1 — первым (остальные опираются на эти слова), 2 — экраны и события, 3 — справочники, биографии, хроника, саги, сценарии; внутри одной очереди пачки независимы. Взять пачку: node tools/i18n/batch.js <id>',words:sum(out),units:out.reduce((a,b)=>a+b.units,0),batches:out},null,1)+'\n');
console.log(out.map(b=>[b.stage,b.id,b.words,b.units,b.files.length].join('\t')).join('\n'));console.log('пачек',out.length,'слов',sum(out));
