/* ===== 0.81 · экономика (ТЗ 81.30, 81.33, 81.34, 81.23): ЗАДАНИЕ «ХУНЦИ», ДАННЫЕ ЛЕГЕНДЫ, ПАСПОРТ ЖАО БИНЯ, ДЕНЬГИ ПО СТРОЮ =====
   81.30. Слово автора: «За что выговор? Мне никто не поручал делать в этом году „Хунци“!» Было (planTask80): задание приходило в
   первый же месяц партии (1956), срок = выдача + разработка + полгода — январь 1958 года; виден срок был одной строкой под планом,
   разработку оплачивала касса завода ($134 400). По истории «Хунци» поручили в 1958 году, к празднику 1 октября 1959 года
   (Цземянь, Гуанмин 2021, Синьхуа 2023 — раздел 1 исследования Китая). Теперь:
     · задание по легенде приходит не раньше её истории: «Хунци» — в мае 1958 года со сроком к 1 октября 1959-го (раньше — только если
       игрок сам начал разработку); у других легенд — не раньше, чем за срок разработки до её года;
     · задание всё время в «Делах» — с отсчётом, напоминания за 6, 3 и 1 месяц;
     · разработку оплачивает министерство (ассигнование при запуске разработки по заданию);
     · выговор — только за принятое задание, с текстом: какое, когда принято, что не сделано и что это меняет (репутация −3).
   81.33. «Хунци» CA72 по источникам (таблица 81.33): двухступенчатый автомат — копия Chrysler PowerFlite с кнопками (узел g81pf,
     PowerFlite — Chrysler, 1954), без «бескамерной» шины (источника нет), мотор — Chrysler FirePower (первые машины 1958–1959 годов —
     5,4 л, 180–200 л. с.), рама с независимой передней подвеской, барабанные тормоза с гидроприводом.
   81.34. Паспорт Жао Биня: посты на Втором автозаводе сняты 27 декабря 1980 года (Sohu, летопись отрасли), из Шияня уехал в январе
     1979 года; «с 1990 — партнёр Volkswagen» — о заводе (договор 20 ноября 1990 года подписал директор Гэн Чжаоцзе); директора FAW
     после 1959 года — по разделу 8 исследования.
   81.23. «Где взять деньги» при плане: ассигнования министерства, кредит госбанка — дотацией перерасхода, помощь СССР (до июля 1960
     года); без акций, облигаций и продажи доли. После реформы КНР — по истории: облигации и акции фирм с 1984 года, биржа — с декабря
     1990 года (Шанхай), совместное предприятие с иностранцем — с 1984 года (Beijing Jeep) — раздел «Куда в игру» исследования Китая. */
const PLAN81_TASK_HIST={faw_hongqi:{ask:[1958,4],due:[1959,9],why:'по истории «Хунци» поручили в 1958 году — к празднику 1 октября 1959 года'}};
function planTaskWin81(s,L){const H=PLAN81_TASK_HIST[L.id],t=mi(s);if(H){const own=(s.models||[]).some(m=>m.legend===L.id);return {ask:own?t:mi({y:H.ask[0],m:H.ask[1]}),due:Math.max(mi({y:H.due[0],m:H.due[1]}),t+legendDevMonths(L)+3),why:H.why};}
  const ask=mi({y:L.y,m:0})-legendDevMonths(L)-6;return {ask,due:Math.max(t,ask)+legendDevMonths(L)+6,why:''};}
planTask80=function(s){const P=s.plan80;if(!P||s.over)return;const t=mi(s),T=P.task;
  if(T){const md=s.models.find(m=>m.legend===T.leg);
    if(md&&md.status==='prod'){const b=Math.round(Math.max(2000*cpi(s),((P.cur&&P.cur.val)||0)*0.03)/100)*100;s.cash+=b;s.rep=clamp(s.rep+2,0,100);P.task=null;(P.tasks=P.tasks||{})[T.leg]='ok';
      pushEvent({kicker:'Задание',own:1,noArt:1,loud:1,title:`Задание выполнено: «${md.name}»`,deck:`${planWho80(s)} · срок был — ${miDateTill(T.due)}`,text:`«${md.name}» пошла в серию в срок. Премия заводу — ${money(b)}, репутация +2; о заводе пишут газеты.`});return;}
    const left=T.due-t;T.rem=T.rem||{};for(const k of [6,3,1])if(left===k&&!T.rem[k]){T.rem[k]=1;addLog(`Задание министерства «${T.name}»: до срока ${k} ${plural(k,'месяц','месяца','месяцев')}${md?` — в разработке, осталось ${fmtN(md.devLeft||0)} мес.`:' — разработка не начата'}.`,md&&(md.devLeft||0)<left?'':'bad');}
    if(t>=T.due){P.task=null;(P.tasks=P.tasks||{})[T.leg]='late';s.rep=clamp(s.rep-3,0,100);
      pushEvent({kicker:'Задание',own:1,noArt:1,sad:1,loud:1,title:'Задание сорвано',deck:`«${T.name}» не в серии к сроку`,text:`${planWho80(s)} поручило заводу «${s.company}» «${T.name}»; задание принято ${T.at81!=null?miDateTill(T.at81).replace(/^до /,'в '):'раньше'}, срок — ${miDateTill(T.due).replace(/^до /,'')}. ${md?`Машина ещё в разработке (осталось ${fmtN(md.devLeft||0)} мес.).`:'Разработка так и не начата.'}\nДиректору объявлен выговор по заданию: репутация −3. На план года он не влияет.`});}
    return;}
  if(s.pending.length||(P.taskWait||0)>t)return;let LL=[];try{LL=legendsOf(s)||[];}catch(e){errQuiet(e);}
  const L=LL.find(L=>!(P.tasks||{})[L.id]&&legendState(s,L)==='open'&&!s.models.some(m=>m.legend===L.id&&m.status==='prod')&&planTaskWin81(s,L).ask<=t);if(!L)return;
  const W=planTaskWin81(s,L),due=W.due;(P.tasks=P.tasks||{})[L.id]='asked';
  s.pending.push({kicker:'Задание',own:1,noArt:1,plan80task:{leg:L.id,name:L.name,due},title:`Задание министерства: «${L.name}»`,deck:`Срок — ${miDateTill(due)}`,
    text:`${planWho80(s)} поручает заводу «${s.company}» освоить новую машину — «${L.name}». ${L.t||''}${W.why?`\n${W.why[0].toUpperCase()+W.why.slice(1)}.`:''}\nСрок — ${miDateTill(due)}: разработка — ${fmtN(legendDevMonths(L))} мес. Разработку оплачивает министерство. Успеете — премия и слава; не успеете — выговор по заданию (репутация −3).\nРазработка начинается в «Моделях» → «Легенды».`,
    choices:[['Принять задание','plan80:task:yes'],['Просить отсрочку на год','plan80:task:later']]});};
// когда задание принято — запомнить месяц (для текста выговора)
{const r0=resolve;resolve=function(key){if(key==='plan80:task:yes'){const s=G,ev=s.pending[0],T=ev&&ev.plan80task;const r=r0.apply(this,arguments);try{if(T&&s.plan80&&s.plan80.task&&s.plan80.task.leg===T.leg)s.plan80.task.at81=mi(s);}catch(e){errQuiet(e);}return r;}return r0.apply(this,arguments);};}
// разработка по заданию — за счёт министерства
{const f0=legendStart;legendStart=function(s,id){const P=s&&s.plan80,T=P&&P.task,L=LEGEND_BY[id],c0=s?s.cash:0,dc=L&&T&&T.leg===id&&planOn(s)?legendDevCost(s,L):0;const r=f0.apply(this,arguments);
  try{if(r&&dc>0){const m=s.models.find(x=>x.legend===id&&x.status==='dev'),first=Math.max(0,c0-s.cash),rest=m&&m.devPay?Math.max(0,m.devPay.left||0):0;s.cash=c0;if(m&&m.devPay){m.devPay.left=0;m.devPay.per=0;m.devPay.state81=1;}
    T.paid81=Math.round(first+rest);addLog(`Разработку «${L.name}» по заданию оплачивает ${planWho80(s).toLowerCase()}: ассигнование ${money(T.paid81)}.`,'good');}}catch(e){errQuiet(e);}return r;};}
// задание — строкой в «Делах» с отсчётом
{const a0=adviceList;adviceList=function(s){const T=a0.apply(this,arguments);try{const P=s&&s.plan80,K=P&&P.task;if(planOn(s)&&K){const left=K.due-mi(s),md=s.models.find(m=>m.legend===K.leg);
      T.push({p:left<=3?96:80,icon:'📋',text:`Задание министерства «${K.name}»: до срока ${fmtN(left)} ${pluralT(left,'месяц','месяца','месяцев')} (${miDateTill(K.due)}). ${md?(md.status==='prod'?'В серии.':`В разработке: осталось ${fmtN(md.devLeft||0)} мес.${(md.devLeft||0)>left?' — не успеваете!':''}`):'Разработка не начата — «Модели» → «Легенды»; оплачивает министерство.'}`,btn:md?null:'К легендам',run:md?null:()=>{tab='models';render();},tab:'models'});T.sort((a,b)=>b.p-a.p);}}catch(e){errQuiet(e);}return T;};adviceList.orig=a0.orig||a0;}
/* ---------- 81.33: «Хунци» CA72 ---------- */
GEARBOX.push({id:'g81pf',name:'Двухступенчатый автомат с гидротрансформатором (PowerFlite)',y:1954,q:32,c:180,kg:100,eff:0.85,ease:1.0,relK:1,cx:1.15,note:'Chrysler PowerFlite (1954): две ступени и гидротрансформатор; у «Хунци» CA72 — копия с кнопочным выбором'});
if(typeof LEGEND_BY!=='undefined'&&LEGEND_BY.faw_hongqi){const L=LEGEND_BY.faw_hongqi;Object.assign(L.d,{g:'g81pf',w:'w8'});
  L.t='«Хунци» — «Красное знамя» (1958): лимузин для руководителей страны по образцу Chrysler Imperial 1955 года. Первые машины — V8 Chrysler FirePower 5,4 л, 180–200 л. с.; серийные с 1960 года — V8 5,65 л, 200–220 л. с.; двухступенчатый автомат с кнопками (копия PowerFlite); спереди независимая подвеска, сзади мост на рессорах; барабанные тормоза с усилителем; 160 км/ч. CA72 — около 200 машин за 1958–1965 годы.';}
/* ---------- 81.34: паспорт Жао Биня ---------- */
if(typeof HERO_PASS80!=='undefined'&&HERO_PASS80.rao){const H=HERO_PASS80.rao;
  H.leaves=[1960,'5 января 1960 года переведён с поста директора завода в заместители министра; с 1964 года — строитель Второго автозавода; из Шияня уехал в январе 1979 года, посты на Втором автозаводе сняты 27 декабря 1980 года; министр Первого министерства машиностроения — с 1981 года'];
  H.succ=[['Го Ли (郭力)',1959,1964,'директор FAW с декабря 1959 года'],['Лю Шоухуа (刘守华)',1964,1982,'директор FAW'],['Ли Ган (李刚)',1982,1982,'директор FAW, январь — июль 1982'],['Хуан Чжаолуань (黄兆銮)',1982,1985,'директор FAW'],
    ['Гэн Чжаоцзе (耿昭杰)',1985,1999,'директор FAW; 20 ноября 1990 года подписал договор FAW — Volkswagen'],['Чжу Яньфэн (竺延风)',1999,null,'директор FAW с февраля 1999 года'],['黄正夏 (Huang Zhengxia)',1980,null,'сменил Жао Биня во главе Второго автозавода (не FAW)']];
  if(H.path)H.path=H.path.replace('1990 — Volkswagen.','1990 — договор с Volkswagen (20 ноября, директор Гэн Чжаоцзе).');}
/* ---------- 81.23: деньги по строю страны ---------- */
const FIN81_OPEN={cn:{bond:1984,ipo:1991,stake:1984}};   // КНР: облигации и акции фирм — с 1984; биржа — с декабря 1990 (Шанхай); СП с иностранцем — с 1984 (Beijing Jeep)
function finWhy81(s,k){if(!s)return '';if(planOn(s))return {bond:'При плановой экономике облигаций у государственного завода нет — деньги даёт министерство.',ipo:'При плановой экономике акций нет: завод — государственный.',stake:'Долю государственного завода не продают.'}[k]||'';
  const O=FIN81_OPEN[s.country],y=O&&O[k];if(y&&s.y<y)return {bond:`Облигации фирм в ${COUNTRIES[s.country].name} — с ${y} года.`,ipo:`Биржи в ${COUNTRIES[s.country].name} ещё нет: акции — с ${y} года (Шанхай, декабрь 1990).`,stake:`Совместные предприятия с иностранцами — с ${y} года.`}[k];return '';}
{const f0=bondIssue80;bondIssue80=function(s){const w=finWhy81(s,'bond');if(w){toast(w);return 0;}return f0.apply(this,arguments);};}
{const f0=ipoDo80;ipoDo80=function(s){const w=finWhy81(s,'ipo');if(w){toast(w);return false;}return f0.apply(this,arguments);};}
{const f0=stakeAsk80;stakeAsk80=function(s){const w=finWhy81(s,'stake');if(w){toast(w);return false;}return f0.apply(this,arguments);};}
function planAsg81(s){const P=s.plan80;if(!P)return {n:0,why:'плана нет'};const y=s.y,R=P.res&&P.res[y-1],val=(P.cur&&P.cur.val)||0;
  if((P.asg81||{})[y])return {n:0,why:`ассигнование ${y} года уже получено — ${money(P.asg81[y])}`};if(R&&R.f<0.9)return {n:0,why:`план ${y-1} года выполнен на ${Math.round(R.f*100)} % — министерство не даёт денег на стройку`};
  const n=Math.round(val*0.1/1000)*1000;return n>=1000?{n,why:''}:{n:0,why:'плана этого года ещё нет'};}
function planAsgDo81(s){const A=planAsg81(s);if(!A.n)return A.why;s.cash+=A.n;(s.plan80.asg81=s.plan80.asg81||{})[s.y]=A.n;addLog(`${planWho80(s)} выделило ассигнование на стройку цехов: ${money(A.n)}.`,'good');return `Ассигнование получено: ${money(A.n)}.`;}
function planFinHTML81(s){const P=s.plan80,A=planAsg81(s),who=planWho80(s),cn=s.country==='cn',bank=cn?'Народный банк Китая':'Госбанк СССР',su=cn&&s.y<1961,y=s.y;
  return `<section class="card" id="fc-finsrc80"><span class="label">Где взять деньги · плановая экономика</span>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>1. Ассигнования по плану</b><p class="small muted">${esc(who)} даёт деньги под план выпуска и стройку цехов — раз в год, десятую часть стоимости плана, если прошлый план выполнен на девять десятых.</p>${A.n?`<button class="btn sm primary" data-act="plan81asg">Просить ассигнования · ${money(A.n)}</button>`:`<p class="small muted">${esc(A.why)}.</p>`}</div>
    <div class="card" style="margin-top:6px;padding:8px 10px"><b>2. Кредит госбанка</b><p class="small muted">${bank} кредитует оборотные средства по плану: перерасход кассы покрывает ${esc(who.toLowerCase())} — дотацией, её вычитают из премии за план${P&&P.subY>0?` (в этом году — ${money(P.subY)})`:''}. Своего банковского кредита у завода нет — поэтому лимит банка $0.</p></div>
    ${cn?`<div class="card" style="margin-top:6px;padding:8px 10px"><b>3. Помощь СССР</b><p class="small muted">${su?'Станки, чертежи и специалисты — по межгосударственному договору: завод построен по советскому проекту (1953–1956). В июле 1960 года СССР отзовёт своих специалистов.':'С июля 1960 года советские специалисты отозваны, договоры разорваны — дальше завод сам.'}</p></div>`:''}
    <p class="small muted" style="margin-top:6px">Акций, облигаций и продажи доли нет: завод — государственный.${cn?' После реформы: облигации и акции фирм — с 1984 года, биржа — с декабря 1990 года, совместные предприятия — с 1984 года.':''}</p></section>`;}
{const f0=vFin80;vFin80=function(){const h=f0.apply(this,arguments),s=G;if(!planOn(s))return h;try{return h.replace(/<section class="card" id="fc-finsrc80">[\s\S]*?<\/section>(?=\s*<section class="card" id="fc-finown80">)/,planFinHTML81(s));}catch(e){errQuiet(e);return h;}};}
