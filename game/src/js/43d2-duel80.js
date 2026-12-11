/* ===== 0.80, блок 3 (ТЗ 8.51, п. 1–3 и 10; 8.49, п. 2–4): пари без обмана =====
   Слово автора 10 декабря: «Ставка после каждой гонки росла, и проигрыш в Монако утопил меня. Но сам азарт был невероятным».
   Решение 11 декабря: ставка ×1,5 без предела, «ва-банк», «Всё на кон», реванш — только в гонки, где соперник стартует.
   • На кнопке реванша — ставка и касса; ставка больше кассы — «ва-банк» и что будет при проигрыше.
   • Перед гонкой ва-банк — газета «Всё на кон»: ставка, касса, счёт серии, что будет при победе и при проигрыше.
   • Реванш и вызов на гонку — только туда, где соперник стартует (teamRuns) и куда игрок может выставить машину (canStart80).
   • Банкротство после проигранного пари называет причину — в газете и в итогах.
   Сверено по Википедии (en): Ferrari на «Индианаполисе» — 1952 год, Аскари («1952 Indianapolis 500», версия 1386890065); в 1968 году
   Ferrari пропустила чемпионат спорткаров в знак протеста («1968 World Sportscar Championship», 1372021193; «Scuderia Ferrari», 1390454574).
   Заводской раллийной команды у Ferrari в статье о Scuderia нет — ралли закрыты (помечено в ведомости: сверено частично). */
// едет ли команда в эту гонку: годы, перерывы, «Индианаполис», виды гонок (no:{rally:1}, skip:[{y:[с,по],t:[виды],ids:[гонки]}])
function teamRuns(t,rc){if(!t||!rc)return false;const y=rc.y;if(t.from>y||t.to<y)return false;if(t.gap&&y>=t.gap[0]&&y<=t.gap[1])return false;
  if(rc.id==='indy'||rc.track==='board'){if(!(t.c==='us'||(y<1930?t.str>=1.05:!!(t.indy&&y>=t.indy[0]&&y<=t.indy[1]))))return false;}
  else if(y>=1930&&t.indyOnly)return false;
  if((rc.t==='endurance'||rc.t==='rally'||rc.id==='mille')&&['Miller','Duesenberg','Frontenac','Durant'].includes(t.n))return false;
  if(t.no&&t.no[rc.t])return false;
  if(t.skip&&t.skip.some(k=>y>=k.y[0]&&y<=k.y[1]&&((k.t&&k.t.includes(rc.t))||(k.ids&&k.ids.includes(rc.id)))))return false;
  return true;}
function teamOf(mq,rc){return RACE_TEAMS.find(t=>t.n===mq&&teamRuns(t,rc))||null;}
// может ли игрок выйти на старт этой гонки: формульная машина — в Гран-при по формуле; грузовик с 1920 года — не гоночная машина
function canStart80(s,rc){try{if(typeof formulaNeed==='function'&&formulaNeed(s,rc))return !!(typeof formulaCar==='function'&&formulaCar(s,rc.y));
    return raceCarsFor(s,rc).some(m=>isMoto(m)||!isTruck(m)||rc.y<1920);}catch(e){errQuiet(e);return false;}}
// гоняется ли фирма: гоночный отдел, или старты за последние три года, или ранние годы, когда хозяин сам за рулём
function raceActive80(s){if((s.rdept||0)>=1||s.y<1920)return true;const t=mi(s);return (s.raceLog||[]).some(r=>r&&r.y!=null&&t-((r.y-1895)*12+(r.m||0))<=36);}
// пари на гонку вообще возможно: частная фирма, которая гоняется (у завода при плане пари с иностранными марками нет — ТЗ 8.49, п. 1)
function raceBetOk80(s){return !(typeof planFirm==='function'&&planFirm(s))&&raceActive80(s);}
/* ---------- Ferrari: где она не стартует ---------- */
{const F=RACE_TEAMS.find(t=>t.n==='Ferrari'&&t.from===1947);if(F){F.no=Object.assign({},F.no,{rally:1});F.skip=(F.skip||[]).concat([{y:[1968,1968],t:['endurance'],ids:['targa','sebring','daytona','lemans','mille']}]);}}
/* ---------- ва-банк ---------- */
// деньги коротко: с миллиона — «$7,2 млн» (d — знаков после запятой)
function moneyM(v,d){const a=Math.abs(v),sg=v<0?'−':'';d=d==null?1:d;if(a>=1e9)return sg+'$'+(a/1e9).toFixed(2).replace('.',',')+' млрд';if(a>=1e6)return sg+'$'+(a/1e6).toFixed(a>=1e8?0:d).replace('.',',')+' млн';return money(v);}
// что будет при проигрыше ставки: хватит кассы / в долг / банкротство
function allIn80(s,stake){const c=Math.max(0,s.cash);if(stake<=c)return null;const room=(typeof freeLoan80==='function'?freeLoan80(s):0)+debtLimit(s);
  return {bust:stake>s.cash+room,debt:Math.round(stake-c)};}
function revLabel80(s,mq,stake,mine){const A=allIn80(s,stake);
  return `${mine?'Потребовать реванша':`Дать ${mq} отыграться`} · ставка ${moneyM(stake)} · в кассе ${moneyM(s.cash)}${A?(A.bust?' · ва-банк: проигрыш — банкротство':' · ва-банк: проигрыш — долг '+moneyM(A.debt)):''}`;}
// газета «Всё на кон» — перед гонкой (или сразу, если пари не на гонку)
function allInPaper80(s,C){if(!C||C.allSaid)return false;const A=allIn80(s,C.stake);if(!A)return false;C.allSaid=1;const R=(typeof rivalryOf==='function'?rivalryOf(s,C.mq):null)||{w:0,l:0},rc=C.rk?raceByKey(C.rk):null,ev=rc?`«${rc.name}»`:(typeof chalWhat==='function'?chalWhat(s,C):'');
  pushEvent({kicker:'Пари',own:1,title:'Всё на кон',deck:`${C.mq} · ставка ${money(C.stake)}`,
    text:`«${s.company}» ставит против ${C.mq} ${money(C.stake)}${ev?' — '+ev:''}. В кассе — ${money(s.cash)}: ставка больше.\nСчёт соперничества — ${R.w||0}:${R.l||0}.\nПобеда — ${money(C.stake)} в кассу${C.x?' и то, что обещано сверх ставки':''}, и ${C.mq} захочет отыграться — уже на ${money(Math.round(C.stake*1.5/50)*50)}.\nПроигрыш — ${A.bust?'этих денег у фирмы нет ни в кассе, ни в банке: кредиторы придут за заводом':`долг ${money(A.debt)}: его покроют банк и отсрочка поставщиков, пока хватит лимита`}.`,
    choices:[['К старту','ok']]},true);return true;}
// причина банкротства — крупная потеря последних месяцев
function blowNote80(s,txt,sum){s.blow={t:mi(s),txt,sum:Math.round(sum)};}
function bustWhy80(s){const B=s.blow;if(!B||mi(s)-B.t>4)return '';return `${B.txt}, ${moneyM(B.sum,2)}`;}
// раз в месяц: газета «Всё на кон» — за месяц до гонки ва-банк (пари не на гонку — сразу после принятия)
function duelMonth80(s){const C=s.chal;if(!C||!C.acc||C.allSaid||s.over)return;if(C.type==='race'||C.rk){const rc=C.rk?raceByKey(C.rk):null;if(!rc)return;const d=(rc.y-1895)*12+rc.m-mi(s);if(d>1)return;}allInPaper80(s,C);}
