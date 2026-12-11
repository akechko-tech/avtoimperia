/* ===== 0.80, блок 7 (ТЗ 8.7, «ещё три пути заработать на гонках», путь 1 — спонсор) =====
   Как было (пачка 5, `claude/issledovanie-0.80-chatgpt.md`): в «Формуле-1» до 1968 года — национальные цвета, реклама запрещена;
   в 1968 году запрет снят: Team Gunston (январь), Gold Leaf Team Lotus (май; по одним данным — £85 000 в год). 1972 — John Player
   Special и Lotus, Marlboro и BRM; 1974–1996 — Marlboro и McLaren; Martini — Tecno (1972), Brabham (1975–1978), Lotus (1979);
   Lotus 1990 — $13 млн за титульного спонсора. В Индианаполисе машины носили имена спонсоров задолго до 1968 года (Bowes Seal Fast,
   Belond Exhaust, Leader Card, John Zink — 1950–1960-е).
   Сделано: спонсор приходит сам в январе к команде с гоночным отделом и подиумами за два года — сумма в год и условия: цвета
   спонсора, имя в названии команды, не меньше N стартов; деньги — каждый месяц. С 1968 года — для всех серий, раньше — только
   в США (Индианаполис). Суммы между опорными точками — по прямой (оценка): 1950 — $40 тыс., 1968 — $200 тыс., 1975 — $1,5 млн,
   1980 — $3 млн, 1990 — $13 млн, 1999 — $25 млн (последняя — оценка). Кто платил — по эпохе (табак, нефть, напитки). */
const SPON_PTS80=[[1950,4e4],[1968,2e5],[1975,1.5e6],[1980,3e6],[1990,1.3e7],[1999,2.5e7]];
const SPON_LIST80=[[1950,'us','Bowes Seal Fast'],[1955,'us','Belond Exhaust'],[1960,'us','Leader Card'],[1962,'us','John Zink'],
  [1968,'','Gold Leaf'],[1968,'','Gunston'],[1972,'','John Player Special'],[1972,'','Marlboro'],[1972,'','Martini'],[1975,'','Elf'],[1977,'','Rothmans'],
  [1980,'','Camel'],[1983,'','Agip'],[1986,'','Mild Seven'],[1990,'','West'],[1995,'','Benson & Hedges']];
function sponBase80(y){let a=SPON_PTS80[0],b=SPON_PTS80[SPON_PTS80.length-1];for(let i=0;i<SPON_PTS80.length-1;i++)if(y>=SPON_PTS80[i][0]&&y<=SPON_PTS80[i+1][0]){a=SPON_PTS80[i];b=SPON_PTS80[i+1];break;}
  if(y<a[0])return a[1];if(y>b[0])return b[1];return a[1]+(b[1]-a[1])*(y-a[0])/Math.max(1,b[0]-a[0]);}
function sponOpen80(s){return !!s&&s.mode!=='racer'&&(s.rdept||0)>=1&&(s.y>=1968||(s.y>=1950&&s.country==='us'));}
function sponFame80(s){const L=(s.raceLog||[]).filter(r=>r.y>=s.y-2&&r.cls!=='moto');const pod=L.filter(r=>r.place>0&&r.place<=3).length,win=L.filter(r=>r.place===1).length;return clamp((pod+win*2)/20,0,1);}
function sponOffer80(s){const f=sponFame80(s);if(f<0.1)return null;const L=SPON_LIST80.filter(x=>x[0]<=s.y&&(!x[1]||x[1]===s.country||s.y>=1968)&&!(s.spon80&&s.spon80.n===x[2]));if(!L.length)return null;
  const n=L[Math.floor(Math.random()*Math.min(4,L.length))+Math.max(0,L.length-4)]||L[L.length-1];const sum=Math.round(sponBase80(s.y)*(0.25+0.75*f)*cpi(s)/tabAt(CPI,s.y)/1000)*1000;
  return {n:n[2],sum,starts:Math.max(4,Math.round(6+f*6)),y:s.y,title:f>0.6};}
function sponTick80(s){if(!sponOpen80(s))return;const S=s.spon80;
  if(S&&S.y===s.y){s.cash+=Math.round(S.sum/12);S.got=(S.got||0)+Math.round(S.sum/12);}
  if(s.m===0){if(S&&S.y<s.y){const st=(s.raceLog||[]).filter(r=>r.y===S.y&&r.cls!=='moto').length;addLog(st>=S.starts?`${S.n}: сезон ${S.y} года выполнен (${st} стартов) — спонсор доволен.`:`${S.n}: в ${S.y} году ${st} стартов вместо ${S.starts} — спонсор уходит.`,st>=S.starts?'good':'bad');if(st<S.starts)s.spon80=null;else S.prev=1;}
    if(!s.spon80||s.spon80.y<s.y){const O=sponOffer80(s);s.sponOff80=O;if(O)pushEvent({kicker:'Команда',own:1,loud:1,title:`${O.n} предлагает контракт`,deck:`${money(O.sum)} в год`,text:`Условия: команда в цветах ${O.n}${O.title?`, имя спонсора — в названии команды`:''}, не меньше ${O.starts} стартов за сезон. Ответить — «Гонки» → «Команда».`});}}}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)sponTick80(s);}catch(e){errQuiet(e);}return r;};}
function sponAct80(s,v){const O=s.sponOff80;if(!O)return false;if(v==='ok'){s.spon80=Object.assign({},O,{y:s.y});s.sponOff80=null;addLog(`Контракт со спонсором ${O.n}: ${money(O.sum)} в год, команда — в его цветах${O.title?`, «${O.n} ${s.company}»`:''}.`,'good');return true;}
  if(v==='more'){if(Math.random()<0.45){O.sum=Math.round(O.sum*1.15/1000)*1000;O.haggled=1;toast(`${O.n} согласен: ${money(O.sum)} в год`);}else{s.sponOff80=null;toast(`${O.n} передумал`);}return true;}
  s.sponOff80=null;return true;}
function sponCard80(s){if(!sponOpen80(s))return '';const S=s.spon80&&s.spon80.y===s.y?s.spon80:null,O=s.sponOff80;
  return `<section class="card" id="sec-spon80"><h2>Спонсор</h2>${S?`<p class="small" style="margin-top:4px"><b>${esc(S.n)}</b> — ${money(S.sum)} в год${S.title?` · команда «${esc(S.n)} ${esc(s.company)}»`:''} · условие: ${S.starts} стартов за сезон (сейчас ${(s.raceLog||[]).filter(r=>r.y===s.y&&r.cls!=='moto').length})</p>`:''}
    ${O?`<p class="small" style="margin-top:6px">Предложение: <b>${esc(O.n)}</b> — ${money(O.sum)} в год, цвета спонсора${O.title?', имя в названии команды':''}, не меньше ${O.starts} стартов.</p><div class="btns"><button class="btn sm primary" data-act="spon80" data-v="ok">Подписать</button>${O.haggled?'':'<button class="btn sm" data-act="spon80" data-v="more">Просить на 15 % больше</button>'}<button class="btn sm" data-act="spon80" data-v="no">Отказать</button></div>`:''}
    ${!S&&!O?`<p class="small muted" style="margin-top:4px">Спонсоры приходят в январе к команде с подиумами за два года.${s.y<1968?' До 1968 года — только в США: в «Гран-при» реклама на машинах запрещена.':''}</p>`:''}</section>`;}
SUB51.race.of['sec-spon80']='team';
{const f0=teamCard;teamCard=function(s){const h=f0.apply(this,arguments);try{return h+sponCard80(s);}catch(e){errQuiet(e);return h;}};}
