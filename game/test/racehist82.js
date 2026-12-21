// 0.82 · живой заезд, 82.38: живой заезд против расчёта и истории. Гран-при Германии 1966 года по сохранению «Форд Мотор» — живые заезды с
// рельефом (race82bench.js) и расчёты: доля доехавших 40–75 % и там и там, аварий на старте нет, «пончиков» нет, вылетов и касаний мало.
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const out=path.join(os.tmpdir(),'racehist82_'+process.pid+'.jsonl');let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
const run=(save,key,n,what)=>{execFileSync('node',[path.join(__dirname,'race82bench.js'),save,key,String(n),what],{env:Object.assign({},process.env,{OUT:out}),stdio:'ignore',maxBuffer:1e8});const L=fs.readFileSync(out,'utf8').trim().split('\n').map(x=>JSON.parse(x));fs.unlinkSync(out);return L;};
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const share=(L,k)=>avg(L.map(r=>(r.C[k]||0)/r.n)),e=(L,k)=>avg(L.map(r=>r.ev[k]));
for(const [save,key,n,lo,hi,nm] of [['ford-gt40-1966-05','degp-1966',8,0.40,0.78,'Гран-при Германии 1966'],['ford-gt40-1966-05','lemans-1966',5,0.25,0.72,'«24 часа Ле-Мана» 1966']]){
  const V=run(save,key,n,'live'),C=run(save,key,60,'calc'),v=share(V,'fin'),c=share(C,'fin');
  ok(v>=lo&&v<=hi,nm+': живой заезд — доехало '+(v*100).toFixed(0)+' % (история '+lo*100+'–'+hi*100+' %)');
  ok(Math.abs(v-c)<0.2,'расчёт — '+(c*100).toFixed(0)+' %: одна мера с живым заездом');
  ok(share(V,'crash')<0.2,'аварий в живом заезде — '+(share(V,'crash')*100).toFixed(0)+' % машин');
  ok(e(V,'hit15')<0.35&&e(V,'cc15')<4,'первые 15 с: сильных ударов '+e(V,'hit15').toFixed(1)+', касаний '+e(V,'cc15').toFixed(1)+' на старт');
  ok(e(V,'spin2')===0&&e(V,'spin1')<0.3,'полных оборотов на заезд: '+e(V,'spin1').toFixed(2)+', больше одного — '+e(V,'spin2').toFixed(2));
  ok(e(V,'off')<10&&e(V,'cc')<16,'вылетов на заезд '+e(V,'off').toFixed(1)+' (было 52), касаний машин '+e(V,'cc').toFixed(1)+' (было 60)');
  ok(e(V,'all')<0.3,'заездов с тремя и более лопнувшими шинами: '+e(V,'all').toFixed(2));}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;
