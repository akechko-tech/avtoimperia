// 0.88 (88.9): русская и английская сборки ведут партию одинаково — до цента и до буквы сохранения.
//   node game/test/lang88.js                — движок показа + три пути (фирма 36 месяцев, гонщик и авиатор по 24), русская ↔ английская
//   MONTHS=12 node …                        — короче;  LANG=pseudo node … — против псевдоперевода (каждая фраза — метка ⟦ключ⟧)
//   node game/test/lang88.js run ru|en|pseudo путь месяцы   — один прогон (его и запускает набор)
const {spawnSync}=require('child_process'),path=require('path'),crypto=require('crypto');
const A=process.argv.slice(2);let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log((c?'  ok   ':'  FAIL ')+n+(c||x===undefined?'':' — '+JSON.stringify(x).slice(0,300)));};
if(A[0]==='run'){const [,lang,way,mon]=A;global.__HASH=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,16);global.__SAVE=n=>require('./saves.js').read(n);
  const body=`{const WAY=${JSON.stringify(way)},MON=${+mon};BOTS_OFF=false;let a=88*7919%2147483647;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};Date.now=()=>1767139200000;
    const warn=console.warn;console.warn=()=>{};const quiet=f=>{try{return f();}catch(e){return e.message;}};
    if(WAY==='car'){START1895=false;newGame('ford','us','Форд Мотор','normal','Модель A');G.cash+=2e6;G.rdept=2;G.helper={on:1};rhSet80(G,'car',true);G.tm.cap=4e5;}
    else if(WAY==='racer')G=migrate(__SAVE('ms-1906-05'));
    else{START1895=false;newGame('wright','us','Райт Компани','normal','');G.cash+=2e5;G.helper={on:1};}
    const clean=o=>JSON.stringify(o,(k,v)=>k==='savedAt'||k==='at'?undefined:v);
    for(let i=0;i<MON&&!G.over;i++){let g=0;
      while(G.pending.length&&g++<40){const P=G.pending[0];quiet(()=>showEvent());const K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/Yes$/.test(x)),K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];let mv=false;for(const k of C){if(!k)continue;quiet(()=>resolve(k));if(G.pending[0]!==P){mv=true;break;}}if(!mv)G.pending.shift();}
      if(WAY==='racer')RACES.filter(rc=>rc.y===G.y&&rc.m===G.m).slice(0,2).forEach(rc=>quiet(()=>run84(G,rc,1)));
      const e=quiet(()=>{step();return '';});quiet(()=>afterStep());for(const t of ['plant','models','fin','market','race','log']){tab=t;quiet(()=>render());}
      const j=clean(G),R=(G.raceLog||[]);console.log('@'+JSON.stringify({d:G.y+'-'+(G.m+1),cash:G.cash,sold:(G.last||{}).sold||0,races:R.length,res:__HASH(JSON.stringify(R.map(r=>[r.key,r.place,r.dnf||'']))),h:__HASH(j),len:j.length,err:e||undefined}));}
    global.__TXT=clean(G);console.log('#'+JSON.stringify({err:ERRLOG.list.length,quiet:ERRLOG.quiet.length,cyr:(__TXT.match(/[А-Яа-я]/g)||[]).length}));if(process.env.DUMP)require('fs').writeFileSync(process.env.DUMP,__TXT);}`;
  if(lang==='ru')require('./harness.js')(body.replace(/require\('fs'\)/,"require('fs')"));else require('./_lang88.js')(lang,body);
  return;}
/* ---------- 1. деление текста и показ ---------- */
{const C=require('../i18n/rt/core.js'),fs=require('fs'),L=require('../../tools/i18n/lib.js'),I=require('../../tools/i18n/instrument.js'),X=require('../../tools/i18n/extract.js');
  const u=h=>C.units(h).map(x=>x.k);
  T('блочные теги делят фразы',JSON.stringify(u('<div class="a"><p>Один</p><p>Два <b>три</b> четыре</p></div>'))===JSON.stringify(['Один','Два <1>три</1> четыре']));
  T('кнопка с мелкой строкой — две единицы',JSON.stringify(u('<button><b>Продолжить</b><small>Форд · 1908</small></button>'))===JSON.stringify(['Продолжить','Форд · 1908']));
  T('подпись в атрибуте',JSON.stringify(C.attrs('<button title="Закрыть" data-k="Завод">×</button>'))===JSON.stringify(['Закрыть']));
  // кусок кода → русская и английская строка
  const src=`(function(n,c,cond){return {a:'<p>Продано '+n+' '+plural(n,'машина','машины','машин')+' за месяц</p>',b:\`<b>\${n} км/ч</b>\`,c:[c,'ещё'].join(' · '),d:\`Марка «\${c}» — \${cond?'лучшая':'худшая'}\`,e:'Чемпионат Британии среди марок'.slice(0,20),g:'$'+(12345.5).toLocaleString('ru-RU')};})`;
  const {out,blk}=X.fileUnits('t.js',src),en={'Продано {1} {2} за месяц':'{1} {1|car|cars} sold this month','{1} км/ч':'{1:speed}','ещё':'more','Марка «{1}» — {2}':'{1} is the {2} marque','лучшая':'best','худшая':'worst','Чемпионат Британии среди марок':'British Manufacturers’ Championship','машина':'car','машины':'cars','машин':'cars','{1}-е место':'{1:ord} place'};
  T('извлечены все фразы образца',out.every(q=>en[q.ru]!==undefined)&&out.length>=10,out.map(q=>q.ru).filter(q=>en[q]===undefined));
  globalThis.plural=(n,a,b,c)=>{n=Math.abs(n)%100;const k=n%10;return n>10&&n<20?c:k>1&&k<5?b:k===1?a:c;};globalThis.G={country:'us'};
  globalThis.I18N_DICT={d:Object.entries(en),b:blk};(0,eval)(['core','engine'].map(f=>fs.readFileSync(path.join(__dirname,'../i18n/rt/'+f+'.js'),'utf8')).join('\n')+'\nglobalThis.__E=I18N;');
  const code=I.code(src,'t.js').code,r0=(0,eval)(src)(21,'Форд',1),r=(0,eval)(code)(21,'Форд',1),r1=(0,eval)(code)(1,'Fiat',0);
  T('метки не меняют русскую строку',JSON.stringify(r0)===JSON.stringify(r),[r0,r]);
  T('число выбирает форму: 21 cars, 1 car',__E.html(r.a)==='<p>21 cars sold this month</p>'&&__E.html(r1.a)==='<p>1 car sold this month</p>',__E.html(r.a));
  T('км/ч — и мили для США',__E.html(r.b)==='<b>21 km/h (13 mph)</b>',__E.html(r.b));
  T('перечисление и порядок слов',__E.text(r.c)==='Форд · more'&&__E.text(r1.d)==='Fiat is the worst marque',[__E.text(r.c),__E.text(r1.d)]);
  T('обрезанное имя режется по-английски',/^British/.test(__E.text(r.e))&&!/[А-я]/.test(__E.text(r.e)),__E.text(r.e));
  T('числа: 12,345.5',__E.text(r.g)==='$12,345.5',__E.text(r.g));
  T('без памяти о сборке — по образцу',__E.text('Продано 5 машин за месяц')==='5 cars sold this month'&&__E.text('ЛУЧШАЯ')==='BEST',__E.text('Продано 5 машин за месяц'));
  T('порядковые: 1st, 12th, 23rd, 1890s',['1','12','23','1890'].map(x=>__E.text(x+'-е место')).join()==='1st place,12th place,23rd place,1890s place',__E.text('1-е место'));
  let n=0,e=0;for(const f of L.files()){n++;try{L.parse(I.code(L.read(f),f).code);}catch(x){e++;console.log('     ',f,x.message.slice(0,200));}}T('все '+n+' файлов размечаются и разбираются',!e);}
{const r=spawnSync(process.execPath,['--max-old-space-size=2000',path.join(__dirname,'../../tools/i18n/voice_lines_en.js'),'--pseudo'],{encoding:'utf8'}).stdout,m=/строк диктора (\d+) · готовы (\d+)/.exec(r);T('фразы диктора: словарь узнаёт все'+(m?' — '+m[2]+' из '+m[1]:''),m&&+m[2]>=+m[1]*0.995,r.slice(-200));}
{const r=spawnSync(process.execPath,[path.join(__dirname,'../../tools/i18n/check.js')],{encoding:'utf8'});T('перевод без ошибок: '+(r.stdout.trim().split('\n').pop()||''),r.status===0,r.stdout.slice(0,600));}
/* ---------- 2. партии ---------- */
const LANG=process.env.LANG88||(process.env.LANG==='pseudo'?'pseudo':'en'),ways=(process.env.WAYS||'car:36,racer:24,air:24').split(',').map(x=>x.split(':'));
for(const [w,m0] of ways){const m=+(process.env.MONTHS||m0),run=l=>{const t=Date.now(),r=spawnSync(process.execPath,['--max-old-space-size=2000',__filename,'run',l,w,String(m)],{encoding:'utf8',maxBuffer:1<<28,env:{...process.env,HIST_START:'1'}});const L=r.stdout.split('\n');return {t:Date.now()-t,R:L.filter(x=>x[0]==='@').map(x=>JSON.parse(x.slice(1))),E:JSON.parse((L.find(x=>x[0]==='#')||'#null').slice(1)),err:r.stderr.slice(-400)};};
  const a=run('ru'),b=run(LANG);const n=Math.min(a.R.length,b.R.length),z=a.R[a.R.length-1]||{};
  T(w+': партии прошли, месяцев '+a.R.length+' и '+b.R.length+' ('+Math.round(a.t/1000)+' и '+Math.round(b.t/1000)+' с)',a.R.length>0&&a.R.length===b.R.length,[a.err,b.err]);
  const f=(k,t)=>{let i=0;while(i<n&&a.R[i][k]===b.R[i][k])i++;T(w+': '+t,n>0&&i===n,i<n&&[a.R[i],b.R[i]]);};
  f('cash','касса совпадает до цента (в конце $'+Math.round(z.cash||0)+')');f('sold','продажи совпадают');f('res','итоги гонок совпадают ('+(z.races||0)+' гонок)');f('h','сохранение совпадает до буквы ('+(z.len||0)+' знаков)');
  T(w+': ошибок в журнале игры не больше, чем в русской',a.E&&b.E&&b.E.err<=a.E.err,[a.E,b.E]);}
console.log(`lang88: ${ok} ok, ${bad} плохо`);process.exit(bad?1:0);
