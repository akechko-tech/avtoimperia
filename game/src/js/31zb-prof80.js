/* 0.80, 8.19 п. 12 (часть «слабость можно закрыть делом, как в истории»): минус героя в классе (PIONEERS[…].b.seg < 1 — Форд в люксе,
   Ламборгини в народном и т. п.) — не вечный вычет. Купили марку этого класса (поглощение или дочерняя компания с долей от 51 %) —
   минус снимается: так Форд закрыл люкс покупкой Lincoln в 1922 году (Ford Motor Company, en.wikipedia.org), General Motors —
   покупками Cadillac и Oakland. Класс марки — её главный класс (maMainClass, как в карточке сделки). Снятие — раз и записью в журнал;
   продали марку — минус возвращается. Профиль по годам в арифметике и соперники по той же таблице — дальше (ведомость, 8.19). */
function profFix80(s){if(!s||!s.hold||!s.hold.length)return null;const P=PIONEERS[s.pioneer];const sg=P&&P.b&&P.b.seg;if(!sg)return null;
  const key=s.y*12+s.m+':'+s.hold.length+':'+s.hold.map(h=>h.mode+(h.st||0)).join(',');if(s._pf80&&s._pf80.k===key)return s._pf80.v;
  let v=null;for(const g in sg){if(!(sg[g]<1))continue;for(const h of s.hold){if(!(h.mode==='int'||(h.mode==='sub'&&(h.st||0)>=0.51)))continue;
    const cp=(COMPS[h.c]||[])[h.i];let mc=null;try{mc=cp?maMainClass(cp,s,h.c):null;}catch(_){errQuiet(_);}if(mc===g){(v||(v={}))[g]=cp.n;break;}}}
  Object.defineProperty(s,'_pf80',{value:{k:key,v},writable:true,configurable:true,enumerable:false});return v;}
{const f0=PB;PB=function(){const b=f0.apply(this,arguments);try{const F=G&&profFix80(G);if(!F)return b;const seg={...b.seg};for(const g in F)seg[g]=1;return {...b,seg};}catch(e){return b;}};}
// журнал: снятая или вернувшаяся слабость — одной строкой
function profFixMonth80(s){try{const F=profFix80(s)||{},was=s.pfx80||(s.pfx80={});for(const g in F)if(!was[g]){was[g]=F[g];
      addLog(`Слабость закрыта делом: «${SEG[g].name}» — с маркой ${F[g]} вычет героя снят, как Форд закрыл люкс покупкой Lincoln в 1922 году.`,'good');}
    for(const g in was)if(!F[g]){addLog(`Марка ${was[g]} больше не ваша — вычет героя в классе «${SEG[g].name}» вернулся.`,'bad');delete was[g];}}catch(e){errQuiet(e);}}
{const f0=startFundsMonth;startFundsMonth=function(s){const r=f0.apply(this,arguments);profFixMonth80(s);return r;};}
// подсказка в «Пути к успеху»: какие минусы закрываются и чем
function profFixHTML80(k){const P=PIONEERS[k],sg=P&&P.b&&P.b.seg;if(!sg)return '';const gs=Object.keys(sg).filter(g=>sg[g]<1&&SEG[g]);if(!gs.length)return '';
  const done=G&&G.pioneer===k&&G.pfx80||{};
  return `<div class="small" style="margin-top:4px">${gs.map(g=>done[g]?`<span class="p">«${SEG[g].name}»: вычет снят — марка ${esc(done[g])}</span>`:`Слабость «${SEG[g].name}» можно закрыть: купить марку этого класса (поглощение или от 51 %) — вычет снимется.`).join('<br>')}</div>`;}
{const f0=pathHTML80;pathHTML80=function(k){const h=f0.apply(this,arguments);if(!h)return h;try{const x=profFixHTML80(k);return x?h.replace(/<\/div>$/,x+'</div>'):h;}catch(e){return h;}};}
/* 0.80, 8.23 п. 5: соперник подписан легковой моделью, а объём у него грузовой (Nissan 1949 — 70 % грузовики, Toyota — 90 %):
   в таблице соперников к модели — доля грузовиков в его выпуске этого года, когда их половина и больше. */
function compTruckTag80(cp){try{const t=(cp&&cp.mix&&cp.mix.truck)||0;return t>=0.5&&t<1?` · грузовики ${Math.round(t*100)} % выпуска`:'';}catch(_){return '';}}
/* 0.80, 8.47 п. 8: свой узел — под своим именем. КБ игрока сделало узел раньше истории и взяло патент, а узел назывался
   по марке, которая сделала его в истории («Ford Kent, 4 цил. 1,5 л, 60 л.с.» у «Тоёды» в 1960 году). Теперь у своего патента —
   вид узла и марка игрока, характеристики после запятой и в скобках — чей это узел в истории. */
const PAT_BRANDS80=['Ford','Mercedes-Benz','Mercedes','Benz','Daimler','Chevrolet','Chrysler','Dodge','Plymouth','Pontiac','Buick','Cadillac','Oldsmobile','Lincoln','Packard','Studebaker','Hudson','Nash','GM','General Motors','Toyota','Nissan','Datsun','Honda','Mazda','Mitsubishi','Subaru','Isuzu','BMW','Volkswagen','VW','Porsche','Audi','NSU','Opel','Fiat','Lancia','Alfa Romeo','Ferrari','Maserati','Renault','Peugeot','Citroën','Panhard','Bugatti','Jaguar','Rolls-Royce','Bentley','Austin','Morris','Rover','Triumph','Volvo','Saab','Scania','Hyundai','Kia','Tata','Lamborghini','Bosch','Dunlop','Michelin','Goodyear','Firestone','Pirelli','Continental','ZF','Borg-Warner','Hydra-Matic','Duesenberg','Hispano-Suiza','Lotus','Cosworth','Coventry Climax','BRM'];
function patNm80(s,x){try{const nm=String(x.name||''),own=String(s.company||'').replace(/[«»"]/g,'').trim();
    const b=PAT_BRANDS80.filter(t=>nm.indexOf(t)===0&&!/[A-Za-zА-Яа-я]/.test(nm.charAt(t.length)||' ')).sort((a,c)=>c.length-a.length)[0];
    let hb='';try{hb=((typeof heroBrand==='function'&&heroBrand(s.pioneer))||{}).n||'';}catch(_){errQuiet(_);}const wk=((PIONEERS[s.pioneer]||{}).wiki)||'';
    if(!b||(own&&own.indexOf(b)===0)||hb.indexOf(b)===0||wk.indexOf(b)>=0)return nm;   // своя марка героя (Форд — Ford) — имя прежнее
    let k=null;for(const c in OWN_CAT)if((OWN_CAT[c].arr()||[]).some(q=>q.id===x.id)){k=c;break;}
    const kind=k?OWN_CAT[k].n:'Узел',i=nm.indexOf(','),spec=i>0?nm.slice(i+1).trim():'';
    return `${kind} «${own||'вашей марки'}»${spec?', '+spec:''} (в истории — ${nm}, ${x.y})`;}catch(e){return x&&x.name||'';}}
