// 0.82 (ТЗ 82.16): предложения решаются в окне: кнопки, касса, журнал, «Подумать», срок, торг.   node game/test/offers82.js
const fs=require('fs'),z=require('zlib'),path=require('path');
const sv=n=>z.gunzipSync(Buffer.from(fs.readFileSync(path.join(__dirname,'saves',n+'.txt'),'utf8').trim().split(':')[1],'base64')).toString();
global.SV82=sv('lamborghini-1980-04');global.SRC82=fs.readdirSync(path.join(__dirname,'../src/js')).filter(f=>/\.js$/.test(f)).map(f=>[f,fs.readFileSync(path.join(__dirname,'../src/js',f),'utf8')]);
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;}else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=()=>{};
  globalThis.OFFERS_INBOX=true;
  const fresh=()=>{G=migrate(JSON.parse(SV82));G.pending=[];G.offers=[];G.sponOff80=null;G.rdeal80=null;G.rkbOf80=null;G.rh80={};return G;};
  const keys=()=>((G.pending[0]||{}).choices||[]).map(c=>c[1]),txt=()=>JSON.stringify(G.pending[0]||{});
  const mk={spon:s=>{s.sponOff80={n:'Marlboro',sum:3000000,starts:12,y:s.y,title:true,t:mi(s)};},rkb:s=>{s.rkbOf80={u:'g',who:'Lotus',y:s.y,price:84300,t:mi(s)};},
    car:s=>{s.rdeal80={k:'car',who:'Rob Walker Racing',price:120000,t:mi(s)};},drv:s=>{s.rdeal80={k:'drv',who:'Ferrari',id:s.drivers[0],price:500000,t:mi(s)};},team:s=>{s.rdeal80={k:'team',who:'Joest Racing',price:9000000,t:mi(s)};}};
  for(const k in mk){
    let s=fresh();mk[k](s);offer82(s,k);
    CK(s.pending.length===1&&keys().includes('of82:'+k+':ok')&&keys().includes('of82:'+k+':no')&&keys().includes('of82:'+k+':wait')&&keys().includes('of82:'+k+':more'),k+': в окне — принять, больше, отказать, подумать: '+keys());
    CK(/Что даёт/.test(txt())&&/до конца [а-я]+ 1980 года/.test(txt())&&/Без ответа/.test(txt())&&!/undefined|NaN|→/.test(txt()),k+': что даёт, срок, что без ответа — '+txt().slice(0,400));
    // подумать → «Дела»
    resolve('of82:'+k+':wait');CK(!s.pending.length&&s.offers.length===1&&s.offers[0].of82===k,k+': «Подумать» — строка в «Делах»');
    const L=adviceList(s).filter(t=>t.run&&t.run.of82===k);CK(L.length===1&&/до конца/.test(L[0].text),k+': в «Делах» — со сроком: '+(L[0]&&L[0].text));
    TIPS=L;L[0].run();CK(s.pending.length===1&&s.pending[0].of82===k&&!s.offers.length,k+': «условия» — снова окно');
    resolve('of82:'+k+':wait');
    // срок вышел — отказ строкой в журнале
    const t0=mi(s);s.m+=3;of82Tick(s);CK(!OF82[k].get(s)&&!s.offers.length&&s.log.slice(0,3).concat(s.log.slice(-3)).some(x=>/без ответа/.test(x.t||x.text||x[1]||JSON.stringify(x))),k+': срок вышел — отказ и строка в журнале');
    // принять
    s=fresh();mk[k](s);offer82(s,k);const c0=s.cash;resolve('of82:'+k+':ok');
    CK(k==='spon'?!!(s.spon80&&s.spon80.n==='Marlboro'):s.cash>c0,k+': принято в окне — касса '+Math.round(c0)+' → '+Math.round(s.cash));CK(!OF82[k].get(s)&&!s.pending.some(p=>p.of82),k+': предложения больше нет');
    // отказать
    s=fresh();mk[k](s);offer82(s,k);const c1=s.cash;resolve('of82:'+k+':no');CK(s.cash===c1&&!OF82[k].get(s)&&!s.pending.length,k+': отказ — касса та же');
    // торг
    s=fresh();mk[k](s);offer82(s,k);const r0=Math.random,p0=OF82[k].sum(OF82[k].get(s));Math.random=()=>0.1;resolve('of82:'+k+':more');Math.random=r0;const D=OF82[k].get(s);
    CK(D&&OF82[k].sum(D)>p0*1.1&&s.pending.length===1&&!keys().includes('of82:'+k+':more'),k+': торг удался — '+p0+' → '+(D&&OF82[k].sum(D)));
    s=fresh();mk[k](s);offer82(s,k);Math.random=()=>0.9;resolve('of82:'+k+':more');Math.random=r0;CK(!OF82[k].get(s)&&!s.pending.some(p=>p.of82),k+': торг сорвался — покупатель ушёл');
    // решено в карточке вкладки — окно и строка пропадают
    s=fresh();mk[k](s);offer82(s,k);if(k==='spon')sponAct80(s,'no');else if(k==='rkb')rkbSellAct80(s,'no');else rdealAct80(s,'no');of82Tick(s);CK(!s.pending.some(p=>p.of82),k+': решено во вкладке — окна нет');}
  // ход месяца: отложенное не спрашивают каждый месяц
  {const s=fresh();s.pending=[];mk.rkb(s);offer82(s,'rkb');resolve('of82:rkb:wait');offersExpire(s);CK(!s.pending.length&&s.offers.length===1,'«Подумать»: в начале хода не спрашивают снова, пока срок не вышел');}
  // помощник ведёт отдел — о мелочах не спрашивают
  {const s=fresh();s.rh80={car:true};mk.spon(s);offer82(s,'spon');CK(!s.pending.length,'отдел на помощнике: окна о спонсоре нет');}
  // настоящий ход: предложения приходят окном с решением
  {const s=fresh();s.sponOff80=null;s.spon80=null;s.m=0;const r0=Math.random;Math.random=()=>0.3;try{sponTick80(s);}finally{Math.random=r0;}CK(s.pending.some(p=>p.of82==='spon'),'январь: предложение спонсора — окном с решением');}
  // новая формула — построить из окна
  {const s=fresh();const F=FORMULAS.find((f,i)=>i>0&&f.y>=1950);s.y=F.y;s.m=0;s.formula={};s.formula[FORMULAS[FORMULAS.indexOf(F)-1].id]={y:F.y-3,m:0};s.rd.projs=[];s.cash=1e9;s.pending=[];formulaTick(s);const has=keys().includes('of82:form:go');CK(has,'новая формула: «Построить новую» — в окне: '+keys());if(has){resolve('of82:form:go');CK(!!formBusy(s,F.id)&&!s.pending.length,'проект начат из окна');}}
  const L=SRC82.filter(([f,t])=>/Ответить — «/.test(t.replace(/\\/\\*[\\s\\S]*?\\*\\//g,'').replace(/\\/\\/.*$/gm,'')));CK(!L.length,'в коде нет «Ответить — „…“ → „…“»: '+L.map(x=>x[0]));
  console.log(bad?'ПРОВАЛОВ: '+bad:'offers82: ok '+ok);if(bad)process.exitCode=1;}`);
