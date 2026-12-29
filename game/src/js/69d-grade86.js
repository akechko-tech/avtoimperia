/* ================= 84.9: ЧЕСТНАЯ ОЦЕНКА ЕЗДЫ — «ЗАЩИТА», «ШИНЫ И МАШИНА», «СТАРТ» =================
   Слово автора 28 декабря: «Не понимаю, почему мне понижают оценку за шины и машину, защиту».
   Причины (по партии автора, 1903 год: семь побед из десяти, а «Защита» 20 и «Шины» 24):
   1. Раздельный старт: таблица считает по времени, и каждый, кто выходит на дорогу позже, переставляет в ней всех. Игра принимала это за обгоны:
      7–21 «потерянное» место за гонку, которую игрок выиграл. Теперь обгон — это обгон на дороге: рядом, корпус впереди корпуса.
   2. Износ сравнивался со средним по полю, где едут на жёстких шинах, а часть машин ещё не стартовала: победа на мягких — «плохо берёт шины».
      Теперь мера — свой износ против положенного этим шинам за этот путь, и тот же счёт у соперников.
   3. «Старт» и «Выносливость» при раздельном старте мерились той же таблицей — теперь эта гонка о них молчит. */
const timed86=()=>!!(R&&R.scn&&R.scn.timed);
function wearNorm86(c){return Math.max(1,c.prog)*(c.tyreRate||0)*(c.wearK||1);}   // положено стереть за пройденный путь
function wearAdd86(c){const t=c.tyre||0,p=c.w86p===undefined?t:c.w86p;c.w86=(c.w86||0)+Math.max(0,t-p);c.w86p=t;}   // сменили колёса — счёт не обнуляется
function pass86(L,c,dt){const T=R.trk,busy=o=>o.pitT>0||o.pitRail||o.stopT>0||o.punct||o.limp;let near=0;
  for(const o of R.cars){if(o===c||o.dnf||o.fin!==null||o.wait)continue;let d=o.prog-c.prog;if(T.closed&&T.len)d-=Math.round(d/T.len)*T.len;   // круговой рядом — тоже рядом
    if(Math.abs(d)>70){o.s86=0;continue;}if(d<-2&&d>-35&&!busy(o))near=1;const g=d>4?1:d<-4?-1:0;if(!g)continue;if(o.s86&&g!==o.s86&&!busy(o)&&!busy(c)){if(g<0)L.ov6++;else L.lo6++;}o.s86=g;}
  if(near)L.pr6+=dt;}
{const f0=tel84;tel84=function(c,dt){f0.apply(this,arguments);const L=R&&R.tl84;if(!L||R.t<=0||!c||!c.player)return;if(L.ov6===undefined)Object.assign(L,{ov6:0,lo6:0,pr6:0,x6:0,tm:timed86()?1:0});
  if(!c.wait&&!c.dnf&&c.fin===null&&(L.tm||R.t>14))pass86(L,c,dt);wearAdd86(c);
  if((L.x6+=dt)>1){L.x6=0;const q=[];for(const o of R.cars){if(o===c)continue;wearAdd86(o);const n=wearNorm86(o);if(!o.dnf&&!o.wait&&n>4&&o.prog>R.trk.raceLen*.2)q.push(o.w86/n);}const n=wearNorm86(c);
    if(n>4&&c.prog>R.trk.raceLen*.2){L.wr=c.w86/n;if(q.length)L.wa=q.reduce((a,b)=>a+b,0)/q.length;}}};}
{const f0=grade84;grade84=function(L,res,me,E,X){const M=f0.apply(this,arguments);if(L.ov6===undefined)return M;
  if(L.t>25){const lead=!L.tm&&me&&!me.dnf&&me.pos===1&&L.p15===1;
    M.def=L.lo6||L.pr6>4?92-L.lo6*11:lead?88:NaN;   // никто не догонял — защищаться было не от кого
    M.ovt=L.tm?(L.ov6?70+Math.min(4,L.ov6)*8:NaN):L.ov6?45+Math.min(8,L.ov6)*9:lead?NaN:45;   // раздельный старт: впереди на дороге один-два человека
    M.tyr=L.wr>0&&L.wa>0?72+clamp(1-L.wr/L.wa,-.6,.5)*70-L.hit*5:NaN;}
  if(L.tm){delete M.start;delete M.end;}
  return M;};}
// после гонки — за что: обгоны на дороге и шины словами
{const f0=atLines84;atLines84=function(L,D){if(!L||L.ov6===undefined)return f0.apply(this,arguments);const T=f0.call(this,Object.assign({},L,{ovt:L.ov6,p15:L.tm?0:L.p15}),D),q=[];
  if(L.lo6)q.push(`вас обогнали — ${L.lo6}`);if(L.wr>0&&L.wa>0){const p=Math.round((L.wr/L.wa-1)*100);if(Math.abs(p)>=10)q.push(`шины стёрты ${p>0?'сильнее':'меньше'}, чем у соперников, на ${Math.abs(p)}%`);}
  if(q.length){const i=T.findIndex(t=>/^Как вы ехали: /.test(t));if(i>=0)T[i]=T[i].replace(/\.$/,', '+q.join(', ')+'.');else T.push('Как вы ехали: '+q.join(', ')+'.');}return T;};}
// партии до этой правки: «Защиту» и «Шины» занизила ошибка замера — вернуть к уровню остальных способностей, один раз
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{const X=s&&s.mode==='racer'&&s.racer;if(X&&X.at&&!X.fix86){X.fix86=1;if(X.starts>=3){const K=ATTR81_K.filter(k=>k!=='def'&&k!=='tyr'),a=K.reduce((q,k)=>q+X.at[k],0)/K.length,v=+Math.min(a-6,75).toFixed(1);let ch=0;
  ['def','tyr'].forEach(k=>{if(X.at[k]<v){X.at[k]=v;ch=1;}});if(ch){X.skAt=X.sk=atAvg84(X);X.atD=null;}}}}catch(e){errQuiet(e);}return s;};}
{const f0=racerNew;racerNew=function(){const r=f0.apply(this,arguments);if(G&&G.racer)G.racer.fix86=1;return r;};}
