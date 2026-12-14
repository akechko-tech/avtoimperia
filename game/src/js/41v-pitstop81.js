/* ================= 0.81 · трассы, 81.Т14: ПИТ-СТОП ПО ПРАВИЛАМ СВОЕГО ГОДА =================
   Слово автора (13 декабря): «чтобы пит-стопы находились в правильном месте на трассе, были правильно организованы, как и в
   настоящей гонке в том году. И выходили механики и действительно меняли шины, заправляли бензин, как в реальной жизни».
   Остановка — не одно число, а работа бригады: кто работает (пилот и механик в машине, бригада за стенкой, на Ле-Мане — пилот
   сам), чем заправляют (бидоны, шланг, бак на вышке самотёком, закрытая заправка FIA; запрет в «Формуле-1» 1984–1993), как
   снимают колесо (шину срезают с обода, центральная гайка-«бабочка» и медный молоток, пять гаек, пневмогайковёрт), домкрат.
   Работы раздаются людям; время стоянки — когда закончит последний. Источники — research/0.81/pits/procedures.tsv
   (помощник на Sonnet, 13 декабря); где числа нет — «оценка» (est:1).
   Время на экране: гонка в игре в десятки раз короче настоящей, поэтому короткая остановка (до 20 с) идёт в настоящем времени,
   а длинная сжимается: 20 с + 4·ln(t/20) — четырёхминутная смена шины 1906 года идёт около 37 с, а не 30 минут; порядок эпох
   сохраняется (ранние остановки дольше поздних). Сцена в 3D тогда идёт ускоренно (job.k), на экране — «ускорено ×N». */
// s — серия: gp (Гран-при и прочие кольца), indy, board (дощатые и прочие овалы), lm (Ле-Ман), end (прочие гонки на выносливость), brk (Бруклендс)
// crew — людей у машины, кроме пилота; drv — работает пилот (выходит из машины); rm — механик из машины тоже работает
// (где механик в машине есть, а работает бригада, — он остаётся на месте);
// fuel — can (бидоны с воронкой) | hose (шланг из большого бака) | grav (бак на вышке, самотёком) | rig (закрытая заправка FIA) | none (запрещена);
// lps — литров в секунду на один заправочный пост; tank — бак, л; wheel — tyre (шину снимают с обода) | knock (центральная гайка, молоток) |
// nuts (пять гаек) | gun (пневмогайковёрт); wT — секунд на колесо бригадой колеса wMen; jack — none | hand | lever; jT — поднять/опустить, с;
// serial — колёса только после заправки; engOff — мотор глушат на заправке; vlim — ограничение в пит-лейне, км/ч; stop — секунд в источнике (для проверки)
const PROC81=[
  {s:'gp',y0:1895,y1:1912,crew:0,rm:1,drv:1,fuel:'can',lps:1,tank:110,wheel:'tyre',wT:210,wMen:2,jack:'hand',jT:20,stop:[255,420],src:'ACF 1906: шину меняют пилот и механик, 4 мин 15 с, две — 7 мин; Дьепп 1908 — «ямы» у дороги'},
  {s:'gp',y0:1913,y1:1924,crew:0,rm:1,drv:1,fuel:'can',lps:1,tank:110,wheel:'knock',wT:40,wMen:1,jack:'hand',jT:12,est:1,src:'механик в машине до 1924 года; колёса на центральной гайке — оценка'},
  {s:'gp',y0:1925,y1:1949,crew:2,fuel:'can',lps:2,tank:150,wheel:'knock',wT:22,wMen:1,jack:'hand',jT:6,stop:[47,134],src:'Гран-при Германии 1935: остановки 47–134 с'},
  {s:'gp',y0:1950,y1:1957,crew:2,fuel:'hose',lps:3,tank:180,wheel:'knock',wT:14,wMen:1,jack:'hand',jT:5,stop:[30,60],src:'«Формула-1» 1950–1957: два механика, гайка-«бабочка» и молоток, ручной домкрат, 30–60 с'},
  {s:'gp',y0:1958,y1:1960,crew:3,fuel:'hose',lps:3,tank:150,wheel:'knock',wT:14,wMen:1,jack:'hand',jT:5,stop:[45,60],src:'1958–1981: остановки редки, 45–60 с'},
  {s:'gp',y0:1961,y1:1981,crew:4,fuel:'hose',lps:3,tank:150,wheel:'nuts',wT:22,wMen:1,jack:'hand',jT:4,stop:[45,60],src:'с 1961 года — колёса на пяти гайках; остановки редки, 45–60 с'},
  {s:'gp',y0:1982,y1:1983,crew:13,fuel:'hose',lps:12,tank:200,wheel:'gun',wT:7,wMen:2,jack:'lever',jT:1.2,stop:[13.8,18],src:'Brabham, Австрия 1982: 13 человек, по двое на колесо, 13,8 с работы'},
  {s:'gp',y0:1984,y1:1993,crew:13,fuel:'none',wheel:'gun',wT:3,wMen:3,jack:'lever',jT:0.9,stop:[3.2,8],src:'1984–1993: дозаправка запрещена, только шины, 3,2–8 с'},
  {s:'gp',y0:1994,y1:1999,crew:20,fuel:'rig',lps:12,tank:110,wheel:'gun',wT:3,wMen:3,jack:'lever',jT:0.9,stop:[6,12],src:'1994: заправка FIA вернулась (больше 12 л/с), около 20 механиков, 6–12 с'},
  {s:'indy',y0:1911,y1:1911,crew:0,rm:1,drv:1,fuel:'can',lps:1,tank:110,wheel:'tyre',wT:200,wMen:2,jack:'hand',jT:20,stop:[120,900],src:'«Инди» 1911: шины снимают с обода руками, 120–900 с'},
  {s:'indy',y0:1912,y1:1922,crew:2,fuel:'can',lps:1.5,tank:120,wheel:'knock',wT:40,wMen:1,jack:'hand',jT:12,est:1,src:'механик в машине обязателен с 1912 года; бригада у боксов — оценка'},
  {s:'indy',y0:1923,y1:1948,crew:3,fuel:'can',lps:2,tank:150,wheel:'knock',wT:30,wMen:1,jack:'hand',jT:8,stop:[40,390],src:'«Инди» 1923–1929: 40–390 с; механик в машине — по желанию'},
  {s:'indy',y0:1949,y1:1954,crew:3,drv:1,fuel:'hose',lps:3,tank:200,wheel:'knock',wT:20,wMen:1,jack:'hand',jT:6,stop:[67,120],src:'«Инди» 1949–1950: не больше четырёх с пилотом, гайка и молоток, 67–120 с'},
  {s:'indy',y0:1955,y1:1964,crew:5,fuel:'hose',lps:5,tank:280,wheel:'knock',wT:12,wMen:1,jack:'hand',jT:4,stop:[47,61],src:'«Инди» 1955: пятеро и пилот на площадке, все четыре колеса, 47–61 с; до 1965 года — напорная заправка'},
  {s:'indy',y0:1965,y1:1972,crew:7,fuel:'grav',lps:14.6,tank:284,wheel:'knock',wT:7,wMen:1,jack:'lever',jT:1.5,stop:[21,25],src:'«Инди» 1965: только самотёком из бака на вышке (220 л за 15 с), бригада Wood Brothers — семеро, 21–25 с'},
  {s:'indy',y0:1973,y1:1999,crew:5,vent:1,fuel:'grav',lps:10,tank:151,wheel:'gun',wT:5,wMen:1,jack:'lever',jT:1.2,stop:[14,20],src:'«Инди» с 1973: бак 40 галлонов слева; 1990-е — пятеро (дренаж, домкрат, колёса, заправщик), 14–20 с'},
  {s:'board',y0:1915,y1:1931,crew:2,fuel:'can',lps:1.5,tank:120,wheel:'knock',wT:35,wMen:1,jack:'hand',jT:10,est:1,src:'дощатые треки AAA: механик в машине (по желанию с 1923 года); порядок работы — не найден, оценка'},
  {s:'lm',y0:1923,y1:1948,crew:0,drv:1,fuel:'can',lps:1,tank:120,wheel:'knock',wT:45,wMen:1,jack:'hand',jT:12,engOff:1,stop:[115,115],src:'Ле-Ман 1923–1934: работает только пилот, мотор заглушён, заправка не раньше 20 (с 1934 — 24) кругов'},
  {s:'lm',y0:1949,y1:1979,crew:1,drv:1,fuel:'hose',lps:2,tank:130,wheel:'knock',wT:30,wMen:1,jack:'hand',jT:8,engOff:1,src:'Ле-Ман 1949–1954: пилот и один помощник; с 1956 — бак не больше 130 л, заправка не раньше 34 кругов (1955–1979 число механиков — не найдено)'},
  {s:'lm',y0:1980,y1:1989,crew:4,fuel:'hose',lps:0.83,tank:120,wheel:'gun',wT:8,wMen:1,jack:'lever',jT:2,engOff:1,stop:[120,160],src:'Ле-Ман 1980: не больше четырёх у машины, заправка 50 л/мин, плановая остановка больше 2 мин'},
  {s:'lm',y0:1990,y1:1999,crew:4,fuel:'hose',lps:0.83,tank:100,wheel:'gun',wT:8,wMen:1,jack:'lever',jT:2,engOff:1,serial:1,vlim:80,src:'Ле-Ман 1990: четверо, мотор заглушён, колёса — только после заправки, в пит-лейне 80 км/ч'},
  {s:'end',y0:1920,y1:1959,crew:2,fuel:'can',lps:1.5,tank:120,wheel:'knock',wT:30,wMen:1,jack:'hand',jT:8,est:1,src:'Спа 24 часа 1924–1930: механик остаётся в машине, пилоты меняются; прочее — оценка'},
  {s:'end',y0:1960,y1:1999,crew:4,fuel:'hose',lps:2,tank:120,wheel:'gun',wT:9,wMen:1,jack:'lever',jT:2,est:1,src:'Дейтона, Себринг, Нюрбургринг 1000 км — порядок работы не найден, по Ле-Ману тех лет (оценка)'},
  {s:'brk',y0:1907,y1:1939,crew:3,fuel:'hose',lps:2,tank:150,wheel:'knock',wT:30,wMen:1,jack:'hand',jT:8,stop:[90,90],src:'Бруклендс: не больше трёх у машины (1932), тяжёлая смена колёс — 90 с'}];
function pitSer81(rc){if(!rc)return 'gp';const id=rc.id||'';if(id==='indy')return 'indy';if(id==='lemans')return 'lm';if(id==='brooklands'||id==='jcc200')return 'brk';
  if(rc.t==='endurance')return 'end';if(rc.t==='oval')return 'board';return 'gp';}
function pitProc81(rc){rc=rc||(typeof R!=='undefined'&&R?R.rc:null);const s=pitSer81(rc),y=rc?rc.y:1950;
  let L=PROC81.filter(p=>p.s===s);if(!L.length)L=PROC81.filter(p=>p.s==='gp');
  return L.find(p=>y>=p.y0&&y<=p.y1)||(y<L[0].y0?L[0]:L[L.length-1]);}
const PIT81K={real:20,log:4};
// сколько секунд стоянка длится на экране
function pitShown81(real){return real<=PIT81K.real?real:PIT81K.real+PIT81K.log*Math.log(real/PIT81K.real);}
// работа бригады: список дел (кто, что, с какой по какую секунду настоящего времени)
function pitJob81(c,T){const P=pitProc81(R.rc),need=svcNeed(c),wl=twPlan(c,true),rnd=mulberry32(((c.num||1)*7919+(c.pitN||0)*131+(R.rc.y||0))|0);
  // люди: пилот (если работает сам), механик из машины, бригада
  const W=[];if(P.drv)W.push({r:'drv',t:0});if(P.rm)W.push({r:'rm',t:0});for(let k=0;k<P.crew;k++)W.push({r:'crew',t:0});if(!W.length)W.push({r:'crew',t:0});
  const out=P.drv?3.5:0;W.forEach(w=>{if(w.r==='drv'||w.r==='rm')w.t=out;else w.t=P.crew>6?0.4:1.2;});   // выйти из машины / дойти от стенки
  const jobs=[],sk=(c.pitK||1)*((parts(c.md).w.pit||0.35)/0.35),jit=()=>0.88+rnd()*0.28;
  const pick=(cond)=>{let b=null;for(const w of W)if((!cond||cond(w))&&(!b||w.t<b.t))b=w;return b;};
  const add=(w,k,dur,extra)=>{const a=w.t,b=a+dur;w.t=b;const j=Object.assign({w:W.indexOf(w),k,a,b},extra||{});jobs.push(j);return j;};
  // бензин
  let fuelEnd=0,fuelL=0;const wantFuel=!!c.fuelRate&&c.fuel<92&&P.fuel!=='none';
  if(wantFuel){fuelL=(100-c.fuel)/100*(P.tank||120);const dur=(fuelL/(P.lps||1)+(P.fuel==='can'?6:P.fuel==='rig'?1.2:2.5))*jit()*(c.pfuelK||1);
    const w=pick(w=>w.r!=='drv'||!P.crew)||W[0];const j=add(w,'fuel',dur);fuelEnd=j.b;
    if(P.vent&&P.crew>=4){const v=pick(x=>x!==w&&x.r==='crew');if(v){v.t=Math.max(v.t,j.a);add(v,'vent',dur);}}}
  // колёса: поднять домкратом, снять, поставить, опустить
  let jackUp=0,jackers=[],wEnd=0;const wheels=wl.slice();
  if(wheels.length){const t0=P.serial?Math.max(fuelEnd,0):0;
    if(P.jack!=='none'){const ends=[];const fr=wheels.some(k=>k<2),rr=wheels.some(k=>k>=2);
      [fr?'f':null,rr?'r':null].filter(Boolean).forEach(e=>{const w=pick(x=>x.r!=='drv'||P.crew<2)||W[0];w.t=Math.max(w.t,t0);const j=add(w,'jack',P.jT*jit(),{e});jackers.push(j);ends.push(j.b);});
      jackUp=Math.max(...ends);}
    else jackUp=t0;
    const per=P.wMen||1;
    for(const k of wheels){const team=[];for(let m=0;m<per;m++){const w=pick(x=>!team.includes(x));if(w&&!team.includes(w))team.push(w);}
      const a=Math.max(jackUp,...team.map(w=>w.t)),dur=P.wT*jit()*sk*(team.length<per?per/Math.max(1,team.length):1);
      team.forEach((w,m)=>{w.t=a;add(w,m?'help':'wheel',dur,{c:k,lead:m===0});});wEnd=Math.max(wEnd,a+dur);}
    // опустить
    jackers.forEach(j=>{const w=W[j.w];w.t=Math.max(w.t,wEnd);add(w,'down',Math.min(1.5,P.jT*0.6),{e:j.e});});}
  // ремонт
  if(need.dmg||c.fixNeed>0){const w=pick(x=>x.r!=='drv'||P.crew<1);add(w,'fix',(8+(c.dmg||0)*0.25)*jit()+(c.fixNeed||0)*3);}
  let end=Math.max(0.8,...W.map(w=>w.t))+(P.drv?3:0.4);   // пилот садится в машину
  const real=end,shown=pitShown81(real);
  return {P,W,jobs,real,shown,k:real/shown,fuelL,wheels:wl,drvOut:!!P.drv};}
// pitPlan: время стоянки — из работы бригады
{const f0=pitPlan;pitPlan=function(c,T){const S=f0.apply(this,arguments);try{const J=pitJob81(c,T);c.job81=J;c.job81.t0=R.time;
    const what=[];if(J.fuelL>0)what.push('бензин');if(J.wheels.length)what.push(twWhat(J.wheels));if(S.what.includes('ремонт'))what.push('ремонт');
    if(J.P.fuel==='none'&&c.fuelRate&&c.fuel<92)what.push('бензин не льют — дозаправка запрещена');return {t:J.shown,what:what.length?what:S.what};}
  catch(e){errQuiet(e);return S;}};}
// конец стоянки: если дозаправка запрещена — бак остаётся как был
{const f0=pitDone;pitDone=function(c){const P=c.job81&&c.job81.P,f=c.fuel;f0.apply(this,arguments);if(P&&P.fuel==='none')c.fuel=f;c.job81done=c.job81;c.job81=null;};}
// бака при запрете дозаправки — на всю гонку (так и было: в 1984–1993 годах баки «Формулы-1» до 220 л)
{const f0=wearSetup;wearSetup=function(c,trk,rc){f0.apply(this,arguments);try{if(trk.cfg.pits&&c.fuelRate&&pitProc81(rc).fuel==='none')c.fuelRate=Math.min(c.fuelRate,100/(1.15*trk.raceLen));}catch(e){errQuiet(e);}};}
// ограничение скорости в пит-лейне по правилам года (где оно известно)
{const f0=pitVLim;pitVLim=function(c){const v=f0.apply(this,arguments);try{const P=pitProc81();if(P&&P.vlim)return Math.min(P.vlim/3.6,Math.max(6,(c.vtop||30)*0.5));}catch(_){errQuiet(_);}return v;};}
// где в стоянке каждый: время сцены (0…real) по часам гонки
function pitJobT81(c){const J=c.job81;if(!J||c.pitRail!==2)return -1;return clamp((R.time-J.t0)*J.k,0,J.real);}
// старые неподвижные механики из атласа у машины в боксах не нужны — работают свои (49i2-pitcrew81.js)
if(typeof crewWhy==='function'){const f0=crewWhy;crewWhy=function(c){if(c&&(c.pitRail||c.job81))return '';return f0.apply(this,arguments);};}
// на экране: что делают и что время сжато, если настоящая стоянка длиннее показанной
{const f0=pitTick;pitTick=function(c,T,dt){const r=f0.apply(this,arguments);try{const J=c.job81;if(r&&c.pitRail===2&&c.player&&R.mode!=='sim'&&J&&J.k>1.3&&R.msgT>0&&/^БОКСЫ:/.test(R.msg))
    R.msg+=' · по-настоящему '+(J.real>=90?Math.round(J.real/60)+' мин':Math.round(J.real)+' с');}catch(_){errQuiet(_);}return r;};}
