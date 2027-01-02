/* ================= 0.82 · календарь и серии: 82.10, 82.19 п. 3 — МОТОГОНКИ =================
   Слово автора: «Мотоциклетные гонки не запускаются». Путь на сохранении апреля 1980 года: «Гонки» → «Мото» — 11 этапов, и ни у одного нет кнопки: Lava 1
   (мотор 900 см³) не проходит ни в один класс Гран-при (50–500 см³), а почему — нигде не сказано; у Турист Трофи классы названы словами («senior-tt»,
   «formula-1») и объёма не имели вовсе.
   Решения автора 17 декабря: гоночный мотоцикл — проект КБ (для Гран-при и TT); дорожные — в гонках серийных мотоциклов; свой рынок мотогонщиков;
   «Мото» — как «Авто»: серии сезона, гонки месяца, «Еду сам».
   • Объём — из каталога моторов («900 см³» в названии), где его нет — по мощности.
   • Гоночный мотоцикл класса — s.mrb82[класс] = {y, t — готов, lv — доводок, n}. Стареет: −4 % в год без доводки.
   • Гонки серийных: Production и Clubmans TT, «Формула TT» (из данных TT), и MPROD82 — Трэкстон, 24 часа Монжуика, «Боль д'Ор», AMA, 8 часов Судзуки,
     чемпионат мира Superbike (research/0.82/series/drivers/moto_prod.tsv).
   • Мотогонщики — MRID82 (125 по таблицам чемпионата мира и TT), контракт на сезон; автогонщиков на мотоциклы не сажаем.
   • Серии: класс чемпионата мира, Турист Трофи, гонки серийных — по ступени гоночного отдела (MCAP82, на проверку автору). */
const MCAP82=[0,1,2,3,3,4,5];
// ---------- гонки серийных мотоциклов ----------
const MPROD82=[
  {id:'thr9',n:'9 часов Трэкстона (серийные)',c:'gb',v:'Thruxton',lap:3.9,m:5,y0:1955,y1:1957,km:950,cl:[350,500,750],w:{1955:[500,'У. Доу / Э. Крукс','BSA'],1956:[350,'К. Джеймс / И. Ллойд','BSA']}},
  {id:'thr500',n:'500 миль Трэкстона (серийные)',c:'gb',v:'Thruxton',lap:3.9,m:5,y0:1958,y1:1973,km:805,cl:[250,500,750],w:{1958:[750,'Майк Хейлвуд / Дэн Шори','Triumph'],1959:[750,'Джон Льюис / Питер Дэниелс','BMW'],1961:[750,'Тони Годфри / Джон Холдер','Triumph'],1962:[750,'Фил Рид / Брайан Сетчелл','Norton'],1963:[750,'Фил Рид / Брайан Сетчелл','Norton'],1969:[750,'Перси Тейт / Малколм Апхилл','Triumph']}},
  {id:'mont24',n:'24 часа Монжуика',c:'es',v:'Montjuïc',lap:3.79,m:6,y0:1955,y1:1986,km:2200,cl:[125,250,500,1000],w:{1957:[125,'Альберто Гандосси / Бруно Спаджари','Ducati'],1969:[500,'Канеллас / Рокамора','Bultaco'],1970:[1000,'Дейв Дегенс / Ян Годдард','Dresda'],1971:[1000,'Бреттони / Анджолини','Laverda']}},
  {id:'boldor',n:'«Боль д\'Ор», 24 часа',c:'fr',v:'Paul Ricard',v0:'Le Mans Bugatti',lap:5.81,m:8,y0:1969,y1:1999,km:2700,cl:[750,1000],w:{1969:[750,'Мишель Ружри / Даниэль Урдиш','Honda'],1970:[750,'Томми Дики / Пол Смарт','Triumph'],1971:[750,'Перси Тейт / Рэй Пикрелл','Triumph'],1974:[1000,'Годье / Жену','Kawasaki'],1975:[1000,'Годье / Жену','Kawasaki']}},
  {id:'amapr',n:'AMA, серийные мотоциклы',c:'us',v:'Laguna Seca',lap:3.06,m:6,y0:1973,y1:1975,km:100,cl:[350,1000],w:{1973:[1000,'Ивон Дюамель','Kawasaki']}},
  {id:'amasb',n:'AMA Superbike — Дейтона',c:'us',v:'Daytona',lap:6.2,m:2,y0:1976,y1:1999,km:160,cl:[1000],w:{1976:[1000,'Стив Маклафлин','BMW'],1980:[1000,'Уэс Кули','Suzuki'],1981:[1000,'Эдди Лоусон','Kawasaki']}},
  {id:'suz8',n:'8 часов Судзуки',c:'jp',v:'Suzuka',lap:5.9,m:6,y0:1978,y1:1999,km:1150,cl:[1000],w:{1978:[1000,'Уэс Кули / Майк Болдуин','Suzuki'],1979:[1000,'Тони Хаттон / Майкл Коул','Honda'],1980:[1000,'Уэс Кули / Грэм Кросби','Suzuki']}},
  {id:'itsp',n:'Чемпионат Италии серийных мотоциклов',c:'it',v:'Mugello',lap:5.245,m:4,y0:1984,y1:1999,km:100,cl:[125,400,750],w:{}},
  {id:'wsb',n:'Чемпионат мира Superbike — этап',c:'it',v:'Monza',lap:5.8,m:9,y0:1988,y1:1999,km:105,cl:[1000],w:{1993:[1000,'Скотт Расселл','Kawasaki']}}];
const MPROD82_MK=y=>y<1968?['Triumph','BSA','Norton','Velocette','Ducati','Honda']:y<1973?['Triumph','Honda','Norton','BSA','Laverda','Kawasaki']:['Honda','Kawasaki','Suzuki','Yamaha','Ducati','BMW'];
(function(){if(typeof MRACES80==='undefined')return;MPROD82.forEach(P=>{for(let y=P.y0;y<=P.y1;y++){const w=P.w[y]||null,mk=MPROD82_MK(y),v=P.v0&&y<1978?P.v0:P.v;
    MRACES80.push({k:'pr-'+P.id+'-'+y,y,s:'prod',m:P.m,n:P.n,c:P.c,v,lap:P.lap,cl:P.cl.map((cc,i)=>{const h=w&&w[0]===cc;return [String(cc),'до '+cc+' см³',null,P.km,h?w[1]:'',h?w[2]:mk[(y+i)%mk.length],mk[(y+i+1)%mk.length],mk[(y+i+2)%mk.length]];}),src:'research/0.82/series/drivers/moto_prod.tsv'});}});
  MRACES80.sort((a,b)=>a.y-b.y||a.m-b.m);})();
// объём класса: у TT названия словами
{const f0=clsCc80;clsCc80=function(c){const t=String(c||'').toLowerCase();if(/side/.test(t))return 600;const v=f0.apply(this,arguments);if(v>0)return v;
    if(/formula-?-?(one|1)\b|formula-one|superbike|open|classic|class-d/.test(t))return 1000;if(/formula-(two|2)|supersport-600/.test(t))return 600;if(/formula-(three|3)|supersport-400/.test(t))return 400;
    if(/ultra/.test(t))return 125;if(/lightweight/.test(t))return 250;if(/junior/.test(t))return 350;if(/senior/.test(t))return 500;if(/production|singles/.test(t))return 750;return 0;};}
function clsProd82(r,c){return r.s==='prod'||/production|clubman|supersport|formula|open|classic|jubilee|singles|class-d/i.test(String(c||''));}   // класс для серийных мотоциклов
function clsTxt82(q){const cc=clsCc80(q[0]);return q[1]&&!/^\d+$/.test(q[1])?q[1]:/^\d+$/.test(q[0])?q[0]+' см³':cc?`${String(q[0]).replace(/-/g,' ').replace(/\btt\b/gi,'TT').replace(/\d+ ?cc/i,'').trim()} (${cc} см³)`:q[0];}
{const f0=bikeCc80;bikeCc80=function(md,y){try{const e=byId(ENGINES,md.e),m=e&&/(\d{2,4})\s*см³/.exec(e.name||'');if(m)return +m[1];}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// класс дорожного мотоцикла: с 1949 года Гран-при и классы TT — только гоночным мотоциклам, дорожным — классы серийных
mrClassFor80=function(r,md){if(md&&md.rb82){const q=r.cl.find(x=>!clsProd82(r,x[0])&&clsCc80(x[0])===md.rb82&&!/side/i.test(x[0]));return q?q[0]:null;}
  const cc=bikeCc80(md,r.y),strict=r.y>=1949&&(r.s==='wc'||r.s==='tt'),L=r.cl.filter(q=>!/side/i.test(q[0])&&(!strict||clsProd82(r,q[0]))).map(q=>[q,clsCc80(q[0])]).filter(x=>x[1]>0).sort((a,b)=>a[1]-b[1]);
  const f=L.find(x=>cc<=x[1]*1.05&&cc>=x[1]*.45)||null;return f?f[0][0]:null;};
// ---------- вторая заявка на ту же гонку в другом классе: ключ «гонка~класс» ----------
{const f0=mrByKey80;mrByKey80=function(k){const i=String(k||'').indexOf('~');if(i<0)return f0.apply(this,arguments);const r=f0.call(this,k.slice(0,i));return r?Object.assign({},r,{k}):null;};}
// ---------- гоночный мотоцикл класса ----------
const RBCC82=[[50,1962,1983],[80,1984,1989],[125,1949,1999],[250,1920,1999],[350,1920,1982],[500,1920,1999]];
function rbClasses82(y){return RBCC82.filter(x=>y>=x[1]-1&&y<=x[2]).map(x=>x[0]);}
function rbCost82(s,cc,up){return Math.round(2200*cpi(s)*(.5+cc/260)*(up?.35:1)/10)*10;}
function rbOf82(s,cc){const B=s.mrb82&&s.mrb82[cc];return B||null;}
function rbReady82(s,cc){const B=rbOf82(s,cc);return !!(B&&B.t<=mi(s));}
function rbK82(s,B){return clamp(.9+.022*(B.lv||0)-.04*Math.max(0,s.y-(B.uy||B.y)),.55,1);}   // сила против гоночной машины класса этого года
function rbMd82(s,cc){const B=rbOf82(s,cc);if(!B)return null;const a=mr81AiBike(s.y,cc);return Object.assign({},a,{id:'rb82_'+cc,name:B.n,rb82:cc,status:'rb82',b:s.y>=1974&&byId(BODIES,'mb5')?'mb5':a.b||'mb0',paint:'#b3202a',made:0,totalSold:0,stock:0,rp:.03*clamp((rbK82(s,B)-.8)/.2,0,1),price:0,plan:0,eq:[]});}
function rbWhy82(s,cc){if(!mrBikes80(s).length)return 'нужен мотоцикл в выпуске';if(!(s.rdept>=1))return 'нужна «Гоночная мастерская»';return '';}
function rbBuild82(s,cc){const w=rbWhy82(s,cc),B=rbOf82(s,cc);if(w)return w;const up=!!B,c=rbCost82(s,cc,up);if(B&&B.t>mi(s))return 'ещё в работе';if(up&&(B.lv||0)>=4&&s.y===(B.uy||B.y))return 'в этом году доводить больше нечего';if(c>s.cash)return 'не хватает денег';
  s.cash-=c;try{rbudAdd(s,c,0);}catch(e){errQuiet(e);}s.mrb82=s.mrb82||{};
  if(up){if(s.y>(B.uy||B.y))B.lv=Math.max(0,(B.lv||0)-1);B.lv=Math.min(4,(B.lv||0)+1);B.uy=s.y;B.t=mi(s)+2;addLog(`Гоночный «${B.n}»: доводка ${B.lv} из 4 — ${money(c)}, готов через два месяца.`,'');}
  else{s.mrb82[cc]={y:s.y,uy:s.y,t:mi(s)+5,lv:0,n:`${s.company} GP ${cc}`};addLog(`КБ строит гоночный мотоцикл «${s.company} GP ${cc}» для класса ${cc} см³: ${money(c)}, готов в ${MONTHS_P[(s.m+5)%12]}.`,'good');}return '';}
// мотоцикл заявки: гоночный или модель из выпуска
function mrMd82(s,E){if(!E)return null;if(E.rb)return rbMd82(s,E.rb);return s.models.find(m=>m.id===E.md)||null;}
{const f0=mr81Bike;mr81Bike=function(s,r){const E=s.mr80&&s.mr80[r.k];if(E&&E.rb)return rbMd82(s,E.rb);return f0.apply(this,arguments);};}
// ---------- мотогонщики ----------
const MRID82_BY=new Map(MRID82.map(r=>[r[0],{id:r[0],n:r[1],nat:r[2],from:r[3],to:r[4],cls:r[5].map(Number),sk:clamp((r[6]===1?.88:r[6]===2?.81:.74)+Math.min(.08,.012*(r[7]||0)),.6,.97),ti:r[7]}]));
const MTEST82={id:'mrtest',n:'Заводской гонщик',nat:'',from:1895,to:2000,cls:[],sk:.62,test:1};
function mrid82(id){return id==='mrtest'?MTEST82:MRID82_BY.get(id)||null;}
function mrFee82(s,d){return Math.round(180*cpi(s)*(.4+d.sk*d.sk*1.8)/10)*10;}
function mrPay82(s,d){return Math.round(16*cpi(s)*(.4+d.sk*1.4)/5)*5;}
function mrSeats82(s){return Math.max(1,Math.min(5,1+(MCAP82[clamp(s.rdept||0,0,6)]||0)));}
function mrFree82(s){return [...MRID82_BY.values()].filter(d=>d.from<=s.y&&d.to>=s.y&&!(s.mdrv82||[]).includes(d.id)).sort((a,b)=>b.sk-a.sk);}
// кто поедет: гонщик команды, который ездит в этом классе; один гонщик в день — не больше двух классов (как заводские в 1950–1980-е)
function mrRider82(s,r,cc){const base=String(r.k).split('~')[0],busy={};for(const k in s.mr80||{}){const E=s.mr80[k];if(k===r.k||!E||!E.drv)continue;const x=mrByKey80(k);if(x&&(k.split('~')[0]===base||x.d&&x.d===r.d))busy[E.drv]=(busy[E.drv]||0)+(k.split('~')[0]===base?1:9);}
  const L=(s.mdrv82||[]).map(mrid82).filter(d=>d&&d.from<=s.y&&d.to>=s.y&&(busy[d.id]||0)<2).map(d=>({d,v:d.sk-(d.cls.length&&!d.cls.includes(cc)?.05:0)-(busy[d.id]?.02:0)})).sort((a,b)=>b.v-a.v);return L[0]?L[0].d:MTEST82;}
let MRCTX82=null;
{const f0=recDriver;recDriver=function(s){return MRCTX82?{n:MRCTX82.n,sk:MRCTX82.sk,id:null}:f0.apply(this,arguments);};}
{const f0=mrRun80;mrRun80=function(s,r){const E=s.mr80&&s.mr80[r.k];if(!E||E.done)return;const cc=clsCc80(E.cls),D=mrid82(E.drv)||mrRider82(s,r,cc);E.drv=D.id;const md=mrMd82(s,E),was=MRCTX82;MRCTX82=D;let push=false;try{if(E.rb&&md){E.md=md.id;s.models.push(md);push=true;}return f0.apply(this,arguments);}finally{MRCTX82=was;if(push)rbPurge82(s);}};}
function rbPurge82(s){if(s&&s.models)for(let i=s.models.length-1;i>=0;i--)if(s.models[i]&&s.models[i].rb82)s.models.splice(i,1);}
{const f0=mrResult80;mrResult80=function(s,r,q,md){const live=typeof MR81_FORCE!=='undefined'&&MR81_FORCE;if(live)return f0.apply(this,arguments);const D=recDriver(s),sk=D.sk||.6;let k=0,rel=.86;
    if(md&&md.rb82){const B=rbOf82(s,md.rb82);k=B?rbK82(s,B)*(1+((RDEPT[s.rdept||0].pw||1)-1)*.4):.6;}
    else if(clsProd82(r,q[0])||r.s==='prod'){const e=byId(ENGINES,md.e),cc=clsCc80(q[0]);k=clamp((e?engineHp(e,md):5)/Math.max(1,cc/1000*specHp80(r.y,false)*1.02),.3,1.06);try{rel=carStats(md,0,r.y).rel||.8;}catch(e2){errQuiet(e2);}}
    else return f0.apply(this,arguments);
    if(Math.random()>clamp(rel*1.02,.4,.95))return {pos:0,dnf:1};const ratio=k*(.85+.3*sk);return {pos:Math.max(1,Math.round(1+(1.07-ratio)*30+(Math.random()-.35)*6))};};}
// ---------- серии мотосезона ----------
function mser82(s,y){return s.mser82&&s.mser82[y]||{};}
function mserList82(s,y){const L=[];if(y>=1949)rbClasses82(y).forEach(cc=>{if(mrYear80(y).some(r=>r.s==='wc'&&r.cl.some(q=>clsCc80(q[0])===cc)))L.push({id:'wc'+cc,n:`Чемпионат мира, класс ${cc} см³`,cc});});
  if(mrYear80(y).some(r=>r.s==='tt'))L.push({id:'tt',n:'Турист Трофи',cc:0});if(mrYear80(y).some(r=>r.s==='prod'||r.cl.some(q=>clsProd82(r,q[0]))))L.push({id:'prod',n:'Гонки серийных мотоциклов',cc:0});
  if(mrYear80(y).some(r=>!['wc','tt','prod'].includes(r.s)))L.push({id:'nat',n:'Национальные и международные мотогонки',cc:0});return L;}
function mserRaces82(s,y,id){return mrYear80(y).filter(r=>id==='tt'?r.s==='tt':id==='prod'?r.s==='prod'||r.cl.some(q=>clsProd82(r,q[0])):id==='nat'?!['wc','tt','prod'].includes(r.s):r.s==='wc'&&r.cl.some(q=>clsCc80(q[0])===+id.slice(2)));}
function mserFee82(s,y,id){return Math.round(45*cpi(s)*Math.max(1,mserRaces82(s,y,id).length)/10)*10;}
// можно ли ехать в серии: '' или причина
function mserWhy82(s,y,id){if(id.startsWith('wc')){const cc=+id.slice(2);return rbOf82(s,cc)?'':`нужен гоночный мотоцикл ${cc} см³ — проект КБ ниже`;}
  if(id==='tt')return Object.keys(s.mrb82||{}).length||y<1949||mserRaces82(s,y,'tt').some(r=>mrBikes80(s).some(m=>mrClassFor80(r,m)))?'':'нужен гоночный мотоцикл или дорожный подходящего класса';
  return mserRaces82(s,y,id).some(r=>mrBikes80(s).some(m=>mrClassFor80(r,m)))||id==='nat'&&Object.keys(s.mrb82||{}).length?'':'нет мотоцикла подходящего класса';}
function mserN82(s,y){return Object.values(mser82(s,y)).filter(Boolean).length;}
function mserDo82(s,y,id,on){s.mser82=s.mser82||{};const S=s.mser82[y]=s.mser82[y]||{};if(!on){S[id]=0;return '';}if(S[id])return '';const w=mserWhy82(s,y,id);if(w)return w.charAt(0).toUpperCase()+w.slice(1);const cap=MCAP82[clamp(s.rdept||0,0,6)];
  if(mserN82(s,y)>=cap)return cap?`Мотоотдел ведёт ${cap} ${plural(cap,'серию','серии','серий')} из ${cap}; больше — после расширения гоночного отдела`:'Серии ведёт гоночный отдел — откройте «Гоночную мастерскую»';
  const f=mserFee82(s,y,id);if(f>s.cash)return 'Не хватает денег на взнос';s.cash-=f;try{rbudAdd(s,f,0);}catch(e){errQuiet(e);}S[id]=1;addLog(`Мотосезон ${y}: «${(mserList82(s,y).find(x=>x.id===id)||{n:id}).n}» — взнос ${money(f)}.`,'good');mserEnter82(s);return '';}
// место гонки: без отдела — своя страна; дальше — страны присутствия и серии, где записаны
function mrWhere82(s,r){const c=mr81C(r.c)||'';if(r.y<1920||c===s.country)return '';if(!(s.rdept>0))return 'без гоночного отдела — только гонки своей страны';return '';}
function mrEntry82(s,r,cc,q,o){const k=s.mr80&&s.mr80[r.k]?r.k+'~'+q[0]:r.k;s.mr80=s.mr80||{};if(s.mr80[k])return null;const rr=k===r.k?r:mrByKey80(k);s.mr80[k]=Object.assign({cls:q[0],fee:0},o);const D=mrRider82(s,rr,cc);s.mr80[k].drv=D.id;return k;}
function mrHas82(s,r,cls){return Object.keys(s.mr80||{}).some(k=>k.split('~')[0]===r.k&&s.mr80[k].cls===cls);}
// записанные серии: заявки на гонки этого и следующего месяца — сами
function mserEnter82(s){if(!s||s.mode==='racer')return;const now=mi(s);[s.y,s.y+1].forEach(y=>{const S=mser82(s,y);Object.keys(S).forEach(id=>{if(!S[id])return;mserRaces82(s,y,id).forEach(r=>{const d=mrT80(r)-now;if(d<0||d>1)return;
      r.cl.forEach(q=>{const cc=clsCc80(q[0]);if(!cc||/side/i.test(q[0])||mrHas82(s,r,q[0]))return;const prod=clsProd82(r,q[0]);if(id.startsWith('wc')&&cc!==+id.slice(2)||id==='prod'&&!prod)return;
        if(!prod&&rbOf82(s,cc)&&rbOf82(s,cc).t<=mrT80(r)){mrEntry82(s,r,cc,q,{rb:cc,md:'rb82_'+cc});return;}
        if(id.startsWith('wc'))return;const m=mrBikes80(s).find(x=>mrClassFor80(r,x)===q[0]);if(m)mrEntry82(s,r,cc,q,{md:m.id});});});});});}
{const f0=step;step=function(){const s=G,a=arguments.length;if(s&&!a)try{mserEnter82(s);}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!a&&s.mode!=='racer'){mserEnter82(s);
      if(s.mdrv82&&s.mdrv82.length){let c=0;s.mdrv82=s.mdrv82.filter(id=>{const d=mrid82(id);if(!d||d.to<s.y){if(d)addLog(`${d.n} закончил карьеру мотогонщика и покинул команду.`,'');return false;}c+=mrPay82(s,d);return true;});s.cash-=c;try{rbudOf(s).spent+=c;}catch(e){errQuiet(e);}}
      if(s.m===0&&s.mser82){const p=s.mser82[s.y-1];if(p&&!s.mser82[s.y]){s.mser82[s.y]={};Object.keys(p).filter(id=>p[id]).forEach(id=>{if(mserList82(s,s.y).some(x=>x.id===id))mserDo82(s,s.y,id,true);});}Object.keys(s.mser82).forEach(y=>{if(+y<s.y-2)delete s.mser82[y];});}
      if(s.mr80)Object.keys(s.mr80).forEach(k=>{const x=mrByKey80(k);if(!x||x.y<s.y-2)delete s.mr80[k];});}}catch(e){errQuiet(e);}return r;};}
// разовая заявка (кнопка в карточке гонки): модель или гоночный мотоцикл
{const f0=mrJoin80;mrJoin80=function(s,k,mdId){const r=mrByKey80(k);if(r&&/^rb82_/.test(String(mdId))){const cc=+String(mdId).slice(5),q=r.cl.find(x=>!clsProd82(r,x[0])&&clsCc80(x[0])===cc&&!/side/i.test(x[0]));if(!q||!rbOf82(s,cc)){toast('Для этого мотоцикла в гонке нет класса');return false;}
      if(mrHas82(s,r,q[0]))return false;const fee=Math.round(60*cpi(s)/100/10)*10;if(noPay(s,fee))return false;s.cash-=fee;const kk=mrEntry82(s,r,cc,q,{rb:cc,md:mdId,fee});addLog(`Заявка: «${rbOf82(s,cc).n}» — ${r.n}, класс ${cc} см³ (${mrDay80(r)} ${r.y}), гонщик — ${mrid82(s.mr80[kk].drv).n}.`,'good');return true;}
    const w=r&&mrWhere82(s,r);if(w){toast(w.charAt(0).toUpperCase()+w.slice(1));return false;}const ok=f0.apply(this,arguments);if(ok&&s.mr80[k])s.mr80[k].drv=mrRider82(s,r,clsCc80(s.mr80[k].cls)).id;return ok;};}
// ---------- живой заезд: гоночный мотоцикл и мотогонщик ----------
function mrSeat82(d){let o=DRIVERS.find(x=>x.id==='mrseat82');if(!o){o={id:'mrseat82',from:0,to:0,mq:[],note:'мотогонщик команды',nat:'',n:'',sk:.6};DRIVERS.push(o);DRVID82.set(o.id,o);}o.n=d.n;o.sk=d.sk;o.nat=d.nat;return o;}
{const f0=RACE_ACT.mr81Go;RACE_ACT.mr81Go=function(d){const s=G,r=mrByKey80(d&&d.k||'');if(!r||!mr81Can(s,r))return f0.apply(this,arguments);const E=s.mr80[r.k];rbPurge82(s);if(E.rb)s.models.push(rbMd82(s,E.rb));const D=mrid82(E.drv)||mrRider82(s,r,clsCc80(E.cls));mrSeat82(D);
    s.mr81rc=mr81Rc(s,r);RS={key:s.mr81rc.key,entries:[{drv:'mrseat82',car:E.rb?'rb82_'+E.rb:E.md,prep:2,tyre:'soft',gear:0}],open:0,mode:'drive',more:false};try{openRaceSetup(s.mr81rc.key);}catch(e){console.warn(e);toast('Мотогонка не открылась');}};}
{const f0=driverRaceFee;driverRaceFee=function(d){return d&&d.id==='mrseat82'?0:f0.apply(this,arguments);};}
{const f0=availDrivers;availDrivers=function(s){const L=f0.apply(this,arguments),rc=ctx82();return rc&&rc.kind==='mr81'?[]:L;};}
{const f0=drvOut;drvOut=function(s,id){const rc=ctx82();if(rc&&rc.kind==='mr81'&&id!=='mrseat82')return true;return f0.apply(this,arguments);};}
{const f0=injNote;injNote=function(s,id){const rc=ctx82();if(rc&&rc.kind==='mr81'&&id!=='mrseat82')return id==='me'?'на мотоцикл не садится':'автогонщик: на мотогонки не нанимают';return f0.apply(this,arguments);};}
{const f0=drvWhy82;drvWhy82=function(s,id,rc){return rc&&rc.kind==='mr81'?'':f0.apply(this,arguments);};}
{const f0=raceCarsFor;raceCarsFor=function(s,rc){if(rc&&rc.kind==='mr81'){const E=s.mr80&&s.mr80[rc.mr81k];if(E&&E.rb){const m=s.models.find(x=>x.id==='rb82_'+E.rb);return m?[m]:[];}}return f0.apply(this,arguments);};}
{const f0=mr81Results;mr81Results=function(){try{return f0.apply(this,arguments);}finally{try{rbPurge82(G);}catch(e){errQuiet(e);}}};}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{rbPurge82(s);}catch(e){errQuiet(e);}return s;};}
{const f0=mr81Field;mr81Field=function(rc,s){const L=f0.apply(this,arguments);try{if(L.length&&L.length<MR81_N){const mk=[...new Set(L.map(x=>x.name).concat(rc.y>=1955?MPROD82_MK(rc.y):[]))],A=AMATEUR[rc.host]||AMATEUR.fr,q0=L.length;for(let j=q0;j<MR81_N;j++){const b=mk[j%mk.length],o=L[j%q0];L.push(Object.assign({},o,{name:b,label:b+' · мотоцикл',drvName:A[0]+' '+A[1+((j*3+rc.y)%(A.length-1))],sk:.66+.03*(j%4),md:Object.assign({},o.md,{name:b,paint:COL82[j%COL82.length]}),color:COL82[j%COL82.length]}));}}
    const cc=clsCc80(rc.cls81),y=rc.y,mine=new Set(s&&s.mdrv82||[]),D=[...MRID82_BY.values()].filter(d=>d.from<=y&&d.to>=y&&!mine.has(d.id)&&(d.cls.includes(cc)||cc>500&&d.cls.includes(500))).sort((a,b)=>b.sk-a.sk);let i=0;
    if(y>=1949)L.forEach((e,j)=>{if(j===0&&e.drvName)return;const d=D[i++];if(d&&!L.some(x=>x.drvName===d.n)){e.drvName=d.n;e.sk=d.sk;}});}catch(e){errQuiet(e);}return L;};}

/* ---------- «Гонки» → «Мото» ---------- */
function mrWhyRace82(s,r){const w=mrWhere82(s,r);if(w)return w;const B=mrBikes80(s),strict=r.y>=1949&&(r.s==='wc'||r.s==='tt'),cl=r.cl.filter(q=>!/side/i.test(q[0]));if(!B.length)return 'в выпуске нет мотоциклов';
  const m=B[0],cc=bikeCc80(m,r.y),pr=cl.filter(q=>clsProd82(r,q[0])).map(q=>clsCc80(q[0]));if(strict&&!pr.length)return `«${m.name}» — дорожный мотоцикл ${cc} см³: здесь едут гоночные (${[...new Set(cl.map(q=>clsCc80(q[0])))].filter(Boolean).sort((a,b)=>a-b).join(', ')} см³) — проект КБ «Гоночные мотоциклы» выше`;
  return `«${m.name}» (${cc} см³) не подходит ни в один класс: ${[...new Set((pr.length?pr:cl.map(q=>clsCc80(q[0]))))].sort((a,b)=>a-b).join(', ')} см³`;}
function mrRow82(s,r){const now=mi(s),t=mrT80(r),past=t<now,E=Object.keys(s.mr80||{}).filter(k=>k.split('~')[0]===r.k),soon=!past&&t-now<=2,B=mrBikes80(s).filter(m=>mrClassFor80(r,m)),RB=Object.keys(s.mrb82||{}).map(Number).filter(cc=>rbReady82(s,cc)&&r.cl.some(q=>!clsProd82(r,q[0])&&clsCc80(q[0])===cc));
  const ent=E.map(k=>{const e=s.mr80[k],x=mrByKey80(k),md=mrMd82(s,e),nm=md?md.name:'мотоцикл',cl=x&&x.cl.find(q=>q[0]===e.cls);const live=mr81Can(s,x);
    return `<p class="small ${e.done?(e.pos===1?'good':''):'warn'}" style="margin-top:2px">${esc(cl?clsTxt82(cl):e.cls)}: «${esc(nm)}», ${esc((mrid82(e.drv)||MTEST82).n)} — ${e.done?(e.pos?e.pos+'-е место':'сход')+(e.live81?' · ехали сами':''):t===now?'гонка в этом месяце':'заявлен'}</p>${live?`<button class="btn sm primary" style="margin-top:4px" data-act="mr81Go" data-k="${esc(k)}">🏍 Еду сам: «${esc(nm)}» · ${fmtN(mr81Km(x,mr81Q(s,x)))} км</button><p class="tiny muted">Не поедете — место посчитает расчёт.</p>`:''}`;}).join('');
  const w=mrWhere82(s,r),btn=soon&&!w?[...RB.filter(cc=>!r.cl.some(q=>clsCc80(q[0])===cc&&mrHas82(s,r,q[0]))).map(cc=>['rb82_'+cc,`${rbOf82(s,cc).n} · ${cc} см³`]),...B.filter(m=>!mrHas82(s,r,mrClassFor80(r,m))).slice(0,2).map(m=>[m.id,`«${m.name}» · ${clsTxt82(r.cl.find(q=>q[0]===mrClassFor80(r,m)))}`])]:[];
  const why=soon&&!btn.length&&!E.length?mrWhyRace82(s,r):'';
  return `<div class="race-item"><div class="row"><div><span class="mo">${mrDay80(r)} · ${esc(r.v||'')}${r.r?` · этап ${esc(r.r)} чемпионата мира`:r.s==='prod'?' · серийные мотоциклы':''}</span><h3 style="margin-top:2px">${esc(r.n)}${lvTag89({key:'mr|'+r.k,name:r.n})}</h3><p class="small muted">Классы: ${esc(r.cl.map(clsTxt82).join(', '))}</p>${past?`<p class="small muted" style="margin-top:2px">В истории: ${r.cl.filter(q=>q[4]).slice(0,3).map(q=>`${esc(clsTxt82(q))} — ${esc(q[4])}${q[5]?` (${esc(q[5])})`:''}`).join('; ')||'победитель неизвестен'}</p>`:''}${ent}${why?`<p class="small muted" style="margin-top:2px">${esc(why)}.</p>`:''}</div></div>
    ${btn.length?`<div class="btns" style="margin-top:6px">${btn.map(b=>`<button class="btn sm primary" data-act="mr80" data-k="${esc(r.k)}" data-v="${esc(b[0])}">${esc(b[1])}</button>`).join('')}</div>`:''}</div>`;}
let MRFREE82=false;
// имя мотогонщика по-русски: из своего рынка (в ид — латинское имя), экипаж коляски — через «/»
const MRSC82={"Eric Oliver":"Эрик Оливер","Denis Jenkinson":"Денис Дженкинсон","Lorenzo Dobelli":"Лоренцо Добелли","Cyril Smith":"Сирил Смит","Bob Clements Les Nutt":"Боб Клементс, Лес Натт","Stanley Dibben":"Стэнли Диббен","Wilhelm Noll":"Вильгельм Нолль","Fritz Cron":"Фриц Крон","Willi Faust":"Вилли Фауст","Karl Remmert":"Карл Реммерт","Fritz Hillebrand":"Фриц Хиллебранд","Manfred Grunwal":"Манфред Грунвальд","Walter Schneider":"Вальтер Шнайдер","Hans Strauß":"Ханс Штраус","Helmut Fath":"Хельмут Фат","Alfred Wohlgemuth":"Альфред Вольгемут","Max Deubel":"Макс Дойбель","Emil Hörner":"Эмиль Хёрнер","Fritz Scheidegger":"Фриц Шайдеггер","John Robinson":"Джон Робинсон","Klaus Enders":"Клаус Эндерс","Ralf Engelhardt":"Ральф Энгельхардт","Wolfgang Kalauch":"Вольфганг Калаух","Ralf Engelhardt Wolfgang…":"Ральф Энгельхардт, Вольфганг Калаух","Horst Owesle":"Хорст Овесле","Julius Kremer Peter Rutt…":"Юлиус Кремер, Питер Раттерфорд","Rolf Steinhausen":"Рольф Штайнхаузен","Josef Huber":"Йозеф Хубер","George O'Dell":"Джордж О’Делл","Kenny Arthur Cliff Holl…":"Кенни Артур, Клифф Холланд","Rolf Biland":"Рольф Биланд","Kenneth Williams":"Кеннет Уильямс","Jock Taylor":"Джок Тейлор","Benga Johansson":"Бенга Юханссон","Kurt Waltisperg":"Курт Вальтисперг","Werner Schwärzel":"Вернер Шверцель","Andreas Huber":"Андреас Хубер","Egbert Streuer":"Эгберт Стрёйер","Bernard Schnieders":"Бернард Схнидерс","Steve Webster":"Стив Уэбстер","Tony Hewitt":"Тони Хьюитт","Tony Hewitt Gavin Simmo…":"Тони Хьюитт, Гэвин Симмонс","Alain Michel":"Ален Мишель","Simon Birchall":"Саймон Бёрчалл","Gavin Simmons":"Гэвин Симмонс","Darren Dixon":"Даррен Диксон","Andy Hetherington":"Энди Хетерингтон","David James":"Дэвид Джеймс"};   // экипажи колясок — чемпионы мира
let MRRU82=null;
function mrRu82(n){if(!MRRU82){MRRU82={};MRID82.forEach(r=>MRRU82[String(r[0]).replace(/^mr82_/,'')]=r[1]);}
  return String(n||'').split(' / ').map(x=>{const k=x.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]+/g,'_').replace(/^_|_$/g,'');return MRRU82[k]||MRSC82[x.trim()]||(typeof ruName82==='function'?ruName82(x):x);}).join(' / ');}
function motoCard82(s){if(!s||s.mode==='racer'||!motoVis(s))return '';const y=s.y,now=mi(s),L=mrYear80(y),cap=MCAP82[clamp(s.rdept||0,0,6)],S=mser82(s,y),B=mrBikes80(s);
  const ser=mserList82(s,y).map(x=>{const on=!!S[x.id],w=mserWhy82(s,y,x.id),n=mserRaces82(s,y,x.id).length;return `<div class="row" style="margin-top:6px"><div><b>${esc(x.n)}</b><p class="small muted">${n} ${plural(n,'гонка','гонки','гонок')}${w?' · '+esc(w):on?'':` · взнос ${money(mserFee82(s,y,x.id))}`}</p></div><div class="chips" style="flex-wrap:nowrap;flex:none"><button class="chip ${on?'on':''}" data-act="mser82" data-k="${x.id}" data-v="1" ${w?'disabled':''}>Едем</button><button class="chip ${on?'':'on'}" data-act="mser82" data-k="${x.id}" data-v="0">Нет</button></div></div>`;}).join('');
  const rb=y>=1920?rbClasses82(y).map(cc=>{const b=rbOf82(s,cc),w=rbWhy82(s,cc),c=rbCost82(s,cc,!!b),work=b&&b.t>now;return `<div class="row" style="margin-top:6px"><div><b>${cc} см³</b><p class="small muted">${b?`«${esc(b.n)}», ${b.y} год · доводок ${b.lv||0} из 4${work?` · готов ${miDateIn(b.t)}`:` · сила против лучших ${y} года — ${Math.round(rbK82(s,b)*100)} %`}`:'гоночного мотоцикла нет'}</p></div>${work?'<span class="pill warn">в работе</span>':`<button class="btn sm" data-act="rb82" data-k="${cc}" ${w||c>s.cash||(b&&(b.lv||0)>=4&&b.uy===y)?'disabled':''} title="${esc(w)}">${b?'Довести':'Построить'}&nbsp;· <small>${money(c)}</small></button>`}</div>`;}).join('')+(rbWhy82(s,0)?`<p class="small muted" style="margin-top:4px">${esc(rbWhy82(s,0))}.</p>`:''):'';
  const own=(s.mdrv82||[]).map(mrid82).filter(Boolean),free=mrFree82(s),seats=mrSeats82(s),dr=d=>`${esc(d.nat)}${d.cls.length?` · ${d.cls.slice().sort((a,b)=>a-b).join(', ')} см³`:''}${d.ti?` · титулов чемпиона мира: ${d.ti}`:''} · мастерство ${Math.round(d.sk*100)}`;
  const riders=y>=1948?`<div class="label" style="margin-top:12px">Мотогонщики · ${own.length} из ${seats}</div>${own.map(d=>`<div class="row" style="margin-top:6px"><div><b>${esc(d.n)}</b><p class="small muted">${dr(d)} · ${money(mrPay82(s,d))} в месяц</p></div><button class="btn sm" data-act="mrFire82" data-k="${d.id}">Уволить</button></div>`).join('')}${own.length?'':'<p class="small muted" style="margin-top:4px">Без контракта едет заводской гонщик (мастерство 62). Автогонщики на мотоциклы не садятся.</p>'}
    ${own.length<seats&&free.length?`<button class="btn sm" style="margin-top:6px" data-act="mrFree82">${MRFREE82?'Свернуть список':`Нанять мотогонщика ▾ · свободных ${free.length}`}</button>${MRFREE82?free.slice(0,12).map(d=>`<div class="row" style="margin-top:6px"><div><b>${esc(d.n)}</b><p class="small muted">${dr(d)}</p></div><button class="btn sm" data-act="mrHire82" data-k="${d.id}" ${noPay(s,mrFee82(s,d))?'disabled':''}>${money(mrFee82(s,d))}</button></div>`).join(''):''}`:''}`:'';
  const road=B.map(m=>{const t=[...new Set(L.filter(r=>mrT80(r)>=now&&mrClassFor80(r,m)).map(r=>r.n))];return `<p class="small" style="margin-top:4px">«${esc(m.name)}», ${bikeCc80(m,y)} см³ — ${t.length?'может ехать: '+esc(t.slice(0,4).join(', ')):'в этом году больше гонок для него нет'}</p>`;}).join('');
  const dk=r=>r.d||`${r.y}-${String(r.m+1).padStart(2,'0')}-15`,near=L.filter(r=>{const t=mrT80(r);return t>=now&&t<=now+2;}).sort((a,b)=>dk(a)<dk(b)?-1:1),rest=L.filter(r=>!near.includes(r)),ch=typeof MOTO_CH80!=='undefined'&&MOTO_CH80[y-1],pts=s.mrPts80?Object.entries(s.mrPts80).filter(([k])=>k.startsWith(y+'|')):[];
  return `<section class="card" id="sec-moto80"><h2>🏍 Мотогонки ${y} года</h2>
    ${ser?`<div class="label" style="margin-top:8px">Серии сезона · ${mserN82(s,y)} из ${cap}</div>${cap?'':'<p class="small muted" style="margin-top:4px">Серии ведёт гоночный отдел — откройте «Гоночную мастерскую» («Команда»). Разовые гонки своей страны — без отдела.</p>'}${ser}`:''}
    ${road?`<div class="label" style="margin-top:12px">Дорожные мотоциклы</div>${road}`:''}
    ${rb?`<div class="label" style="margin-top:12px">Гоночные мотоциклы — проекты КБ для Гран-при и Турист Трофи</div>${rb}`:''}${riders}
    <div class="label" style="margin-top:12px">Ближайшие гонки</div>${near.length?near.map(r=>mrRow82(s,r)).join(''):`<p class="small muted" style="margin-top:6px">${L.length?'В этом и двух следующих месяцах мотогонок нет.':`В ${y} году больших мотогонок по источникам нет.`}</p>`}
    ${rest.length?`<details class="how"><summary>Весь календарь ${y} года · ${L.length}</summary>${rest.map(r=>mrRow82(s,r)).join('')}</details>`:''}
    ${y>=1949?`<div class="label" style="margin-top:10px">Чемпионат мира ${y}</div><p class="small" style="margin-top:2px">${pts.length?pts.map(([k,v])=>`класс ${esc(k.split('|')[1])}: ваши очки — ${v}`).join(' · '):'Очков у вас пока нет.'}</p>${ch?`<p class="small muted" style="margin-top:2px">Чемпионы ${y-1} года: ${Object.entries(ch).map(([c,v])=>`${esc(c)} — ${esc(mrRu82(v[0]))} (${esc(v[1])})`).join('; ')}</p>`:''}`:''}
    <p class="small muted" style="margin-top:6px">Заявка — за два месяца; в записанных сериях мотоциклы заявляются сами. Источники: Википедия (сезоны чемпионата мира, Isle of Man TT), протоколы гонок серийных мотоциклов.</p></section>`;}
// карточка целиком новая (кнопка «Еду сам» — внутри); прежняя с обёртками — запасная, если новая не построилась
{const f0=motoRaceCard80;motoRaceCard80=function(s){try{return motoCard82(s);}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
Object.assign(RACE_ACT,{mser82:d=>{const s=G,m=mserDo82(s,s.y,d.k,d.v==='1');if(m)toast(m);rerender();flushToasts();},rb82:d=>{const m=rbBuild82(G,+d.k);if(m)toast(m.charAt(0).toUpperCase()+m.slice(1));rerender();flushToasts();},mrFree82:()=>{MRFREE82=!MRFREE82;rerender();},
  mrHire82:d=>{const s=G,r=mrid82(d.k),f=r&&mrFee82(s,r);if(!r||noPay(s,f)||(s.mdrv82||[]).length>=mrSeats82(s))return;s.cash-=f;try{rbudAdd(s,f,0);}catch(e){errQuiet(e);}s.mdrv82=(s.mdrv82||[]).concat(r.id);addLog(`Мотогонщик ${r.n} подписал контракт (${money(f)}, жалованье ${money(mrPay82(s,r))} в месяц).`,'good');rerender();},
  mrFire82:d=>{const s=G,r=mrid82(d.k);s.mdrv82=(s.mdrv82||[]).filter(x=>x!==d.k);if(r)addLog(`${r.n} покинул мотокоманду.`);rerender();}});
// помощник мотогонок: строит класс, где ещё нет мотоцикла, доводит раз в год и записывает в серии — в пределах бюджета
{const f0=rhTick80;rhTick80=function(s){const r=f0.apply(this,arguments);try{if(s&&s.mode!=='racer'&&s.rdept>=1&&rhOn80(s,'moto')&&s.y>=1949){const cap=(s.tm&&s.tm.cap)||raceAutoCapDef(s);if(s.m===0||s.m===6){const cc=[125,250,500].find(c=>rbClasses82(s.y).includes(c)&&(!rbOf82(s,c)||s.y>(rbOf82(s,c).uy||0)));if(cc&&rbCost82(s,cc,!!rbOf82(s,cc))<cap*.2&&s.cash>rbCost82(s,cc)*4)rbBuild82(s,cc);}
      if(s.m<=2)mserList82(s,s.y).forEach(x=>{if(!mser82(s,s.y)[x.id]&&!mserWhy82(s,s.y,x.id)&&mserN82(s,s.y)<MCAP82[clamp(s.rdept,0,6)]&&mserFee82(s,s.y,x.id)<cap*.1)mserDo82(s,s.y,x.id,true);});}}catch(e){errQuiet(e);}return r;};}
