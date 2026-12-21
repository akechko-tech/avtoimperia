/* ================= 0.82 · экономика, ТЗ 82.22: СУД ПО ПАТЕНТУ — ПО ОБСТОЯТЕЛЬСТВАМ ДЕЛА =================
   Слово автора (17 декабря): «Не понимаю, почему проигрываю суд, если у меня скопировали изобретение».
   Было (0.60): узел не раньше истории — жребий 50 % минус 10 % за каждый год опоздания, не ниже 15 %. «Break 110» и «Chassis 115»
   автора (патенты 1975 года, узлы по чертам 1966 и 1959 годов) судились с шансом 15 % — и окно после проигрыша не говорило почему.
   Стало: патент на улучшение защищает само улучшение, и суд взвешивает то, что игра знает о деле:
     • новизна — был ли к году патента узел не хуже по всем главным чертам сразу (название и год — в окне); нет — улучшение ваше;
     • приёмы, записанные в патент (алюминиевый блок, независимая подвеска…);
     • сколько лет таким чертам — чем старше, тем больше у ответчика прежних образцов;
     • что взяли: узел снят с вашей машины; скоро после вашей серии — почти без изменений, через много лет — уже общее место;
     • свой путь соперника: его собственные работы того же рода (таблица изобретений марок), сильное КБ.
   Случай — малая доля: шанс отходит от середины на треть дальше суммы доводов. Начало отсчёта — 40 %: в судах США с 1929 года истец
   выигрывал около трети решённых дел, 27–36 % (research/0.82/econ/patent-suits82.tsv), но там и копию надо доказывать, а здесь она
   установлена. Шанс и доводы — до иска, в окне и на кнопке; суд решает по тому же шансу.
   После проигрыша — почему, и что дальше: апелляция (дороже на половину и дольше: до 1982 года — полтора года, потом — год; шанс — от
   доли отменённых решений: 20 % до 1982 года, 28 % после), мировая без признания (лицензия за четверть платы) или принять решение.
   Веса доводов — оценка игры. */
const SUIT82={base:0.4,nov:0.25,known:-0.12,tech:0.06,late:-0.01,lateMax:-0.12,near:0.15,nearM:36,far:-0.1,farM:84,own:-0.25,kb:-0.08,pol:1.3,lo:0.08,hi:0.92,appK:1.5,peace:0.25};
const SUIT82_KIND={k:/тормоз/i,g:/короб|передач|сцеплен|синхрон|автомат|редуктор/i,c:/подвес|рам[аыу]|торсион|рессор|шасси|полуос/i,w:/шин|колёс|колес/i,b:/кузов|обтек|монокок/i,e:/мотор|двигат|карбюр|впрыск|распред|дизель|цилиндр|нагнетат|V8|V12|V16/i};
// узел каталога, который к году патента был не хуже вашего по всем главным чертам сразу
function suitPrior82(x,py){const P=(OWN_CAT[x.k]?ownPeers(x.k,x):[]).filter(z=>!z.own&&(z.y||1895)<=py),M=OWN_MEAS[x.k]||[];
  return P.filter(z=>M.every(([n,f])=>{const v=f(x),w=f(z);return isFinite(v)&&isFinite(w)&&w>=v*0.995;})).sort((a,b)=>(a.y||1895)-(b.y||1895))[0]||null;}
// своя работа соперника того же рода до вашего патента
function suitOwnWay82(s,F,k,py){try{const n=firmName(s,F),cp=firmCp(F)||{},R=SUIT82_KIND[k];if(!R)return null;const names=[cp.n,cp.bn,n].filter(q=>q&&q.length>2).map(q=>String(q).split(/[\s(]/)[0]);
    for(const g in HIST_INNOV){if(!names.some(q=>g.indexOf(q)>=0))continue;const L=HIST_INNOV[g].l.filter(e=>e[0]<=py&&R.test(e[1]));if(L.length)return L[L.length-1];}}catch(e){errQuiet(e);}return null;}
function suitCase82(s,x,key){const P=x&&x.pat,py=P&&P.y!=null?P.y:(x&&x.made?x.made.y:s.y),late=Math.max(0,py-((x&&x.yh)||py)),plus=[],minus=[];let z=SUIT82.base;
  const prior=suitPrior82(x,py);
  if(prior){z+=SUIT82.known;minus.push({w:-SUIT82.known,t:`такой узел отрасль уже делала до вашего патента: «${prior.name}», ${prior.y||1895} год`});}
  else{z+=SUIT82.nov;plus.push({w:SUIT82.nov,t:`к ${py} году не было узла, который был бы не хуже вашего сразу по всем главным чертам (${(OWN_MEAS[x.k]||[]).filter(m=>!(m[3]&&m[3].hide)).map(m=>m[0]).join(', ')})`});}
  const T=(x.tech||[]).map(id=>OWN_TECH.find(t=>t.id===id)).filter(Boolean).slice(0,2);if(T.length){const w=SUIT82.tech*T.length;z+=w;plus.push({w,t:`в патенте — ${T.length>1?'приёмы':'приём'}: ${T.map(t=>t.n.toLowerCase()).join(' и ')}`});}
  if(late>0){const w=Math.max(SUIT82.lateMax,SUIT82.late*late);z+=w;if(late>=3)minus.push({w:-w,t:`узлы с такими чертами известны с ${x.yh} года — патент взят на ${late} ${plural(late,'год','года','лет')} позже`});}
  const t0=x.ser,tc=x.cp&&key!=null?x.cp[key]:null,F=key!=null&&s.firms?s.firms[key]:null;
  if(tc!=null&&t0!=null){const d=Math.max(0,tc-t0);if(d<=SUIT82.nearM){z+=SUIT82.near;plus.push({w:SUIT82.near,t:`копию сняли через ${d} мес. после вашей серии — почти без изменений`});}
    else if(d>=SUIT82.farM){z+=SUIT82.far;minus.push({w:-SUIT82.far,t:`ваш узел был в серии уже ${Math.floor(d/12)} ${plural(Math.floor(d/12),'год','года','лет')} — ответчик скажет, что это давно общее место`});}}
  if(F){const nm=firmName(s,F),own=suitOwnWay82(s,F,x.k,py);if(own){z+=SUIT82.own;minus.push({w:-SUIT82.own,t:`у ${nm} свои работы того же рода: ${own[0]} год — ${own[1]}`});}
    else{let C=null;try{C=typeof firmChar81==='function'?firmChar81(F):null;}catch(e){errQuiet(e);}if((C&&C.f==='quality')||(F.rd81||0)>0.03){z+=SUIT82.kb;minus.push({w:-SUIT82.kb,t:`у ${nm} сильное КБ — она покажет свои чертежи`});}}}
  const p=Math.round(clamp(0.5+(z-0.5)*SUIT82.pol,SUIT82.lo,SUIT82.hi)*100)/100,by=(a,b)=>b.w-a.w;return {p,sure:false,nov:0,late,plus:plus.sort(by),minus:minus.sort(by)};}
{const f0=ownClaim;ownClaim=function(s,x,key){if(!x||x.k==='ae'||!OWN_MEAS[x.k]||ownPatNov(x)>=1)return f0.apply(this,arguments);try{return suitCase82(s,x,key);}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
function suitWhy82(C){return `${C.plus&&C.plus.length?`За вас: ${C.plus.map(q=>q.t).join('; ')}.`:''}${C.minus&&C.minus.length?`${C.plus&&C.plus.length?'\n':''}Против: ${C.minus.map(q=>q.t).join('; ')}.`:''}`;}
{const f0=ownClaimText;ownClaimText=function(s,x,C){if(!C||C.sure||!C.plus)return f0.apply(this,arguments);
  return `Дело спорное: патент — на улучшение известного узла, и суд будет решать, взял ли ответчик именно ваше улучшение. Шанс выиграть — около ${Math.round(C.p*100)} %.\n${suitWhy82(C)}`;};}
/* ---------- после проигрыша ---------- */
function suitAppM82(s){return yf(s)>=1982.75?12:18;}
function suitAppP82(s,p){return Math.round(clamp((yf(s)>=1982.75?0.28:0.2)*(0.4+1.2*(p||0)),0.03,0.5)*100)/100;}
function suitAppCost82(s){return Math.round(ownSuitCost(s)*SUIT82.appK/50)*50;}
function suitPeaceFee82(s,F,x){return Math.max(100,Math.round(ownLicFee(s,F,x)*SUIT82.peace/50)*50);}
// проигранное дело: что решил суд, почему и что можно сделать
function suitLost82(s,o,F,x,nm,paid){const xn=x?x.name:'узел',C=x?suitCase82(s,x,o.f):{plus:[],minus:[]},main=(C.minus||[])[0],why=main?main.t:'ответчик убедил суд, что сделал бы такой узел и без вас';
  addLog(`Суд за «${xn}» проигран${o.app?' и в апелляции':''}: ${why}.`,'bad');pendingToasts.push('⚖️ Суд проигран');
  const can=!!(F&&x&&!o.app&&ownPatOn(s,x)),pa=suitAppP82(s,o.p),M=suitAppM82(s),c=suitAppCost82(s),fee=can?suitPeaceFee82(s,F,x):0,ch=[];
  if(can){ch.push([`Апелляция · ${money(c)}/мес., шанс ≈ ${Math.round(pa*100)} %`,`own:appeal:${x.id}:${o.f}`]);ch.push([`Мировая: лицензия за четверть платы · ${money(fee)}/мес.`,`own:peace:${x.id}:${o.f}`]);}ch.push([can?'Принять решение':'Понятно','ok']);
  const pl=(C.plus||[])[0];
  pushEvent({own:1,noArt:1,kicker:'Патенты и суды',title:`Суд проигран: ${nm} не заплатит`,deck:`Дело о «${xn}»${o.app?' — апелляция':''}`,
    text:`Суд решил: патент на «${xn}» здесь не защищает. Главный довод — ${why}.${pl?`\nВ вашу пользу говорило: ${pl.t}. Этого не хватило: шанс был около ${Math.round((o.p||0)*100)} %.`:''}\n${nm} продолжает выпускать такие узлы. Юристы за это время стоили вам ${money(paid)} — они уже в отчётах прошлых месяцев.${can?`\nЧто можно сделать:\n• апелляция — ${M} мес., ${money(c)} в месяц: высший суд отменяет решение редко, шанс около ${Math.round(pa*100)} %;\n• мировая без признания: вы не идёте в апелляцию, ${nm} платит за лицензию четверть обычной платы — ${money(fee)} в месяц пять лет;\n• доработать узел и запатентовать новую версию: её у ${nm} нет.`:`\nДоработайте узел и запатентуйте новую версию: её у ${nm} нет.`}`,choices:ch},true);}
{const f0=ownResolve;ownResolve=function(s,key){const a=String(key).split(':');if(a[1]!=='appeal'&&a[1]!=='peace')return f0.apply(this,arguments);
  const x=ownGet(s,a[2]),fk=a[3]+':'+a[4],F=s.firms&&s.firms[fk];if(!x||!F)return;s.legal=s.legal||{};const O=s.legal.own=s.legal.own||[],t=mi(s),nm=firmName(s,F);if(O.some(o=>o.k==='suit'&&o.id===x.id&&o.f===fk))return;
  if(a[1]==='appeal'){const p=suitAppP82(s,suitCase82(s,x,fk).p),M=suitAppM82(s);O.push({k:'suit',id:x.id,f:fk,amt:suitAppCost82(s),t0:t,until:t+M,p,sure:0,paid:0,want:'ban',off:1,app:1,p82:1});
    addLog(`Апелляция по делу о «${x.name}» против ${nm} подана: решение через ${M} мес., шанс около ${Math.round(p*100)} %.`);return;}
  const amt=suitPeaceFee82(s,F,x),till=Math.min(t+60,x.pat&&x.pat.until>t?x.pat.until:t+60);O.push({k:'lic',id:x.id,f:fk,amt,until:till,rev80:(x.cpv&&x.cpv[fk])||1});F.gr=Math.max(0,(F.gr||0)-0.25);
  addLog(`Мировая с ${nm} по делу о «${x.name}»: без апелляции, лицензия за ${money(amt)} в месяц.`,'good');};}
// дела, поданные до 0.82, — по новым правилам, один раз
function suitOld82(s){((s.legal&&s.legal.own)||[]).forEach(o=>{if(o.k!=='suit'||o.sure||o.p82)return;o.p82=1;const x=ownGet(s,o.id);if(!x)return;const C=ownClaim(s,x,o.f);if(C&&!C.sure&&Math.abs(C.p-(o.p||0))>=0.05){o.p=C.p;addLog(`Дело о «${x.name}»: юристы пересмотрели доводы — шанс около ${Math.round(C.p*100)} %.`);}});}
{const f0=ownLegalMonth;ownLegalMonth=function(s){try{suitOld82(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
