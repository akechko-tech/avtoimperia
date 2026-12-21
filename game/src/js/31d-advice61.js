/* ===== 0.61: совет при создании новой модели (слово автора 6 декабря 2026: «хочу рекомендации при создании новой модели:
   что сейчас в тренде, что даст большие продажи, прибыль») =====
   Показывается на первом шаге конструктора. Всё — из тех же таблиц рынка, по которым считаются продажи:
   объём класса в год (segAnnual), число марок (brandsN), охват дилерами (reachOf), типичная цена (prefP).
   «Новая модель» — оценка игры: средняя по качеству машина по типичной цене получает долю 1/(марок + 1) там, где у вас есть дилеры.
   Прогноз на три года — те же таблицы на три года вперёд (без войн и кризисов, которые игра не обещает). */
function advMarkets(s){return [s.country].concat(Object.keys(COUNTRIES).filter(c=>c!==s.country&&dealerCount(s,c)>0&&!warCut(s,c)));}
function advSeg(s,g){const home=s.country,C=advMarkets(s),at=dy=>Object.assign({},s,{y:s.y+dy});let tot=0,est=0,fut=0;
  C.forEach(c=>{let a=0,b=1,gh=0;try{a=segAnnual(c,g,s)||0;b=brandsN(c,g,s)||1;gh=ghostShare(c,g,s)||0;}catch(_){errQuiet(_);}const r=c===home?Math.max(reachOf(s,c),0.15):reachOf(s,c);
    tot+=a;est+=a*(1-gh)*r/(b+1);try{fut+=segAnnual(c,g,at(3))||0;}catch(_){fut+=a;}});
  const mine=(s.models||[]).filter(m=>segOf(m)===g&&(m.status==='prod'||m.status==='sale')),L=s.last&&s.last.mk&&s.last.mk[home],z=L&&((L.segs||{})[g]||(L.msegs||{})[g]),
    share=z&&(z.size+z.you)>0?z.you/(z.size+z.you):0,price=prefP(g,home,s);
  // ваша маржа в классе — по вашим же моделям (цена дома минус себестоимость)
  const mg=L=>{let p=0,c=0;L.forEach(m=>{try{const P=m.price||0,u=unitCost(m,s);if(P>0&&u>0){p+=P;c+=u;}}catch(_){errQuiet(_);}});return p>0?clamp((p-c)/p,-0.5,0.8):null;};
  const margin=mg(mine);   // только по своим моделям этого класса: чужой класс своей маржой не меряем
  return {g,name:(typeof KIND_NAME!=='undefined'&&KIND_NAME[g])||SEG[g].name,tot,home:segAnnual(home,g,s)||0,est,fut,grow:tot>0?fut/tot-1:0,brands:brandsN(home,g,s)||1,price,mine:mine.length,share,rev:est*price,margin,nC:C.length};}
function advList(s){const G_=[];CARSEG.forEach(g=>{if(g!=='sport'||(typeof sportAny==='function'?sportAny(s):true))G_.push(g);});G_.push('truck');
  if(typeof grpOk==='function'&&grpOk('moto',s))MOTOSEG.forEach(g=>G_.push(g));
  const L=G_.map(g=>{try{return advSeg(s,g);}catch(e){return null;}}).filter(x=>x&&x.tot>0);if(!L.length)return L;
  const top=k=>L.reduce((a,b)=>b[k]>a[k]?b:a,L[0]);const R=top('rev'),Gr=top('grow'),B=top('tot');
  L.forEach(x=>{const T=[];if(x===R)T.push('больше всего денег');if(x===B&&x!==R)T.push('самый большой рынок');if(x===Gr&&x.grow>0.08)T.push('растёт быстрее всех');if(!x.mine)T.push('у вас здесь пусто');else if(x.share>0.3)T.push('вы здесь уже сильны');if(x.brands>=10)T.push('тесно');else if(x.brands<=3.5)T.push('соперников мало');x.tags=T;});
  return L.sort((a,b)=>b.rev-a.rev);}
// что в моде: доля закрытых кузовов и тормозов на все колёса у покупателя (те же таблицы, что штрафуют устаревшую машину), свежие детали
function advFashion(s){const t=yf(s),k=s.country==='us'?'us':'eu',out=[];
  try{const sh=tabAt(CLOSED_SH[k],t);if(sh>=0.05&&sh<0.85)out.push(`закрытый кузов берут ${Math.round(sh*100)} % покупателей${sh>=0.5?' — открытая машина теряет продажи':''}`);else if(sh>=0.85)out.push('закрытый кузов — норма: открытую машину берут только как спортивную');}catch(_){errQuiet(_);}
  try{const fb=tabAt(FWB_SH[k],t);if(fb>=0.05&&fb<0.85)out.push(`тормоза на все колёса — у ${Math.round(fb*100)} % новых машин`);else if(fb>=0.85)out.push('тормоза только на задние колёса покупатель уже не берёт');}catch(_){errQuiet(_);}
  if(t>=1926)out.push('яркая окраска продаёт (кроме люкса и грузовиков)');
  const fresh=[];[[BODIES,'кузов'],[ENGINES,'мотор'],[GEARBOX,'коробка'],[BRAKES,'тормоза'],[CHASSIS,'шасси']].forEach(([A,nm])=>{try{unlockedP(A,s).filter(x=>x.y>=s.y-3&&x.y<=s.y&&!x.truck&&!x.own).slice(-2).forEach(x=>fresh.push(`${nm} «${x.name}» (${x.y})`));}catch(_){errQuiet(_);}});
  return {lines:out,fresh:fresh.slice(-5)};}
function advHTML(s){let L=[];try{L=advList(s);}catch(e){console.warn('adv',e);}if(!L.length)return '';const F=advFashion(s),war=typeof isWar==='function'&&isWar(s.y,s.m,s.country),b=L[0];
  const row=x=>`<button class="krow" data-act="kkind" data-v="${x.g}"><b>${esc(x.name)}</b>
      <small>${x.tags.length?`<span class="${x===b?'good':'warn'}" style="font-weight:600">${esc(capF(x.tags.join(' · ')))}</span><br>`:''}Рынок ${fmtN(x.tot)} в год${x.nC>1?` (дома ${fmtN(x.home)})`:''} · через три года ${fmtN(x.fut)}${Math.abs(x.grow)>=0.03?` (${x.grow>0?'+':'−'}${Math.round(Math.abs(x.grow)*100)} %)`:''} · марок ${Math.round(x.brands)} · типичная цена ${money(x.price)}${x.mine?` · у вас ${x.mine} ${plural(x.mine,'модель','модели','моделей')}, доля ${Math.round(x.share*100)} %`:''}</small>
      <em>≈ ${fmtN(x.est)} в год<br>$${fmtN(x.rev)}${x.margin!==null&&x.margin>0?`<br>прибыль ≈ $${fmtN(x.rev*x.margin)}`:''}</em></button>`;
  return `<div class="label" style="margin-top:14px">📈 Что сейчас берут — совет</div>
    <p class="small" style="margin-top:4px"><b>${esc(b.name)}</b> — больше всего денег для новой модели: ≈ ${fmtN(b.est)} ${word82(b.est,'машин')} в год на $${fmtN(b.rev)}.${war?' Идёт война: гражданский рынок сжат, цифры — после заказов армии.':''}</p>
    <div class="stack" style="margin-top:6px">${L.map(row).join('')}</div>
    <p class="small muted" style="margin-top:6px">Справа — оценка игры для новой модели: средняя по качеству машина по типичной цене, доля 1/(марок + 1) там, где у вас есть дилеры${L.some(x=>x.margin!==null&&x.margin>0)?'; прибыль — при вашей нынешней марже в классе':''}. Лучше машина и ниже цена — больше; при тех же покупателях новая модель отнимет часть у ваших старых.</p>
    ${F.lines.length||F.fresh.length?`<div class="label" style="margin-top:10px">В моде</div><p class="small" style="margin-top:4px">${F.lines.map(capF).join('. ')}${F.lines.length?'.':''}${F.fresh.length?` Новое за три года: ${F.fresh.join(', ')}.`:''}</p>`:''}`;}
