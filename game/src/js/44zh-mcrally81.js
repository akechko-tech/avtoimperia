/* ================= 0.81 · трассы, 81.18–81.19: РАЛЛИ МОНТЕ-КАРЛО ПО ИСТОРИИ ГОДА =================
   Слово автора («Вольво», январь 1932): «Надо подлиннее трассу сделать, и чтобы разные машины начинали с разных точек. А то у меня
   в Швеции было 13 авто — это странно. Также не было утешительных призов». «Не понимаю, почему второе место».
   Данные — 02f3-mcrally81-data.js (research/0.81/rally/, помощник на Sonnet): города старта года с км до Монако и числом
   стартовавших (1932: Умео — 57, Афины — 8; Стокгольма в 1932 году среди стартов нет), правила зачёта, первые десять, призы.
   • Города старта — по году (где в источниках нашлись); у каждого соперника свой город — по числу стартовавших из него, где оно
     известно, иначе поровну; в итогах — город каждого экипажа.
   • Зачёт — по правилам года, в очках:
     1924–1934 — очки за дальность (1 за 20 км, правило 1924 года; коэффициенты 1925–1934 не найдены) + испытание и регулярность
       (из заезда игры, до 80) − опоздания (1 очко за минуту, правило 1934 года); у победителя 1932 года — 261,651, у нас — того же порядка;
     1935–1939 — дальний пункт даёт полные очки старта (1935 — 1 000, 1936 — 640, 1937–1939 — 500), ближний — меньше; дальше решают
       опоздания и испытание (разрывы в десятые доли очка, как в истории);
     1949–1965 — штрафные очки (меньше — лучше): опоздания и время на испытаниях; город решает трудность дороги.
     Место — строго по очкам; в итогах — очки с разбивкой и город.
   • Поле — участники ралли этого года (первые десять по источникам), а не пилоты Гран-при.
   • Призы года: приз за дальний старт (лучший из самого дальнего города) и конкурс комфорта (закрытая машина с отделкой «Комфорт»
     и выше, финишировала) — игроку, если выполнил условие; суммы не найдены — 10 и 5 % главного приза (оценка); остальные призы года
     (Кубок дам и т. п.) — строкой по истории.
   • Участок — длиннее (заключительный горный участок у Монако, ×1,8 к прежнему). Участки по странам пути — заданием «Рельеф»
     по маршрутам, следующей правкой. */
function mc81Y(rc){return rc&&rc.id==='mcrally'&&typeof MC81!=='undefined'?MC81[rc.y]||null:null;}
function mcPts81(rc){return !!(rc&&rc.id==='mcrally'&&rc.y>=1924&&rc.y<=1965&&!rc.match&&mcConc80(rc));}
/* Решение автора 14.12 («Искать правила каждого года»): research/0.81/rally/rules-1924-1939/ (помощник Sonnet, источники на каждую строку):
   1924 — 1 очко за 20 км, 2 за пассажира, 2 за км/ч средней до 30 (блог-пересказ, сверить с L'Auto); 1931–1933 — дальность до 100 очков,
   скорость до 120 (большие машины) / 105 (до 1 100 см³), разгон и торможение вместо регулярности на Коль-де-Брау; 1934 — очки города старта
   (Афины 1000, Бухарест 935, Таллин, Умео, Ставангер 910, Ковно и Джон-о'Гротс 850, Валенсия 810, Палермо 768, Гибралтар 740), опоздание —
   минус 1 очко за минуту; 1935 — до 1000, 1936 — минус 0,5 за минуту, 1938 — очки по трудности пути (до 500). Призы: 1926 — 25 000 фр.,
   1930 — 40 000, 1934–1935 — 50 000 / 20 000 / 15 000, 1936 — 50 000 (большие) и 12 000 (до 1 500 см³). Правил 1925–1930 по годам — нет. */
const MC81_START34={'Афины':1000,'Бухарест':935,'Таллин':910,'Умео':910,'Ставангер':910,'Ковно (Каунас)':850,"Джон-о'Гротс":850,'Валенсия':810,'Палермо':768,'Гибралтар':740};
const MC81_PRIZE={1926:'25 000 фр.',1930:'40 000 фр.',1934:'50 000 / 20 000 / 15 000 фр.',1935:'50 000 / 20 000 / 15 000 фр.',1936:'50 000 фр. (большие машины) и 12 000 фр. (до 1 500 см³)'};
function mcEra81(y){return y<=1934?'A':y<=1939?'B':'C';}
function mcMax81(y){return y===1935?1000:y===1936?640:y>=1937&&y<=1939?500:0;}
// города года: из источников (не меньше трёх), иначе прежний список 0.80
{const f0=mcCities80;mcCities80=function(rc){try{const D=mc81Y(rc);if(D&&D.c&&D.c.length>=3){const L=D.c.map(c=>[c[0],c[1],c[4],rc.y,rc.y,c[2],c[3]]);
      if(!L.some(c=>c[0]==='Монте-Карло')&&rc.y>=1949)L.unshift(['Монте-Карло',0,0,rc.y,rc.y,0,0]);return L.sort((a,b)=>b[1]-a[1]);}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=mcPick80;mcPick80=function(s,rc){const L=mcCities80(rc),k=s.mc80&&s.mc80[rc.key];return L.find(c=>c[0]===k)||L.find(c=>c[0]==='Париж')||L[0];};}
function mcDraw81(rc,L,rr){const W=L.map(c=>c[5]>0?c[5]:(rc.y<1940?Math.max(0.3,c[1]/2500):1)),S=W.reduce((a,b)=>a+b,0);let x=rr()*S;for(let i=0;i<L.length;i++){x-=W[i];if(x<=0)return L[i];}return L[L.length-1];}
// поле — участники года
{const f0=raceField;raceField=function(rc,s,nTeam,taken){const out=f0.apply(this,arguments);try{const D=mc81Y(rc);if(!D||!D.top||!D.top.length)return out;
    const E=out.filter(e=>!e.you&&!(e.md&&isMoto(e.md))).sort((a,b)=>(b.pw||0)-(a.pw||0));
    E.forEach((e,i)=>{const r=D.top[i];if(!r)return;e.drvName=r[1];e.drvId=null;e.mcCity81=r[3];e.mcCar81=r[2];e.sk=clamp(0.9-0.012*i,0.7,0.92);});}catch(e){errQuiet(e);}return out;};}
// участок длиннее
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{if(c&&mcPts81(rc)&&!c.mc81){c.len=Math.round(c.len*1.8);c.mc81=1;}}catch(e){errQuiet(e);}return c;};}
// зачёт по очкам года
function mcScore81(s,rc,res,info){const D=mc81Y(rc),L=mcCities80(rc),era=mcEra81(rc.y),rr=mulberry32(hashStr('mc81|'+rc.key+'|'+mi(s)));
  const F=res.filter(r=>!r.dnf&&r.cls!=='moto'&&r.fin!=null);if(!F.length)return null;const best=Math.min(...F.map(r=>r.fin)),kmMax=Math.max(...L.map(c=>c[1]),1),mx=mcMax81(rc.y);
  const me=mcPick80(s,rc);F.forEach(r=>{const C=r.you?me:(L.find(c=>c[0]===r.mcCity81)||mcDraw81(rc,L,rr));r.mcCity=C[0];r.mcKm=C[1];
    const snow=C[2]*(rc.m<=1?1:0.4),late=rr()<C[1]/1000*0.06*(1+snow*1.5)?5+Math.floor(rr()*40):0;r.mcLate=late;const q=best/r.fin;
    if(era==='A'&&rc.y===1931){r.mcDist=Math.round(100*Math.min(1,C[1]/kmMax)*100)/100;r.mcTest=Math.round(120*q*q*q*100)/100;r.mcPts=Math.round((r.mcDist+r.mcTest-late)*1000)/1000;}   // 1931 (Motor Sport, ноябрь 1930): дальность — до 100 очков, скорость — до 120 (большие машины); 1932–1933 остаются на старой шкале: у Вассель в 1932 г. 261,651 очка, в 100 + 120 это не входит
    else if(era==='A'&&rc.y===1934){r.mcDist=MC81_START34[C[0]]||Math.round(740*Math.min(1,C[1]/kmMax));r.mcTest=Math.round(10*q*q*q*100)/100;r.mcPts=Math.round((r.mcDist+r.mcTest-late)*1000)/1000;}   // 1934 (Motor Sport, ноябрь 1933): очки города старта по трудности пути, опоздание — минус 1 очко за минуту, фигурная езда
    else if(era==='A'){r.mcDist=Math.round(Math.min(190,C[1]/20)*100)/100;r.mcTest=Math.round((60+20*q*q*q)*100)/100;r.mcPts=Math.round((r.mcDist+r.mcTest-late)*1000)/1000;}
    else if(era==='B'){r.mcDist=Math.round(mx*Math.min(1,Math.pow(C[1]/kmMax,0.35))*10)/10;r.mcTest=Math.round(10*q*q*q*100)/100;r.mcPts=Math.round((r.mcDist+r.mcTest-late*(rc.y===1936?0.5:1))*1000)/1000;}
    else{r.mcDist=0;r.mcTest=Math.round((1/q-1)*300*10)/10;r.mcPts=Math.round((late*2+r.mcTest)*10)/10;}});
  const inv=era==='C';F.sort((a,b)=>inv?a.mcPts-b.mcPts:b.mcPts-a.mcPts);F.forEach((r,i)=>r.pos=i+1);
  res.sort((a,b)=>(a.dnf?1:0)-(b.dnf?1:0)||(a.cls==='moto')-(b.cls==='moto')||((a.pos||99)-(b.pos||99)));
  rc._mc81={era,inv,mx};return {era,inv,F};}
{const f0=raceResults;raceResults=function(rc,res,mode,info){let Z=null;try{if(G&&mcPts81(rc)&&res.some(r=>r.you))Z=mcScore81(G,rc,res,info);}catch(e){errQuiet(e);}
  const out=f0.apply(this,arguments);
  try{if(Z&&G){const s=G,me=res.filter(r=>r.you&&!r.dnf);if(me.length){const r=me[0];
      addLog(`Ралли Монте-Карло ${rc.y}, старт — ${r.mcCity} (${fmtN(r.mcKm)} км): ${Z.inv?`штрафные очки ${fmtN(r.mcPts)} — испытания ${fmtN(r.mcTest)}${r.mcLate?`, опоздание ${r.mcLate} мин (+${r.mcLate*2})`:''}`:`${fmtN(r.mcPts)} очк. — дальность +${fmtN(r.mcDist)}, испытание и регулярность +${fmtN(r.mcTest)}${r.mcLate?`, опоздание ${r.mcLate} мин (−${r.mcLate})`:''}`}; ${r.pos}-е место по очкам.`,r.pos===1?'good':'');
      // призы года, доступные игроку
      const L=mcCities80(rc),far=L[0],F=Z.F,pr=racePrize(rc);let won=0;const got=[];
      const farBest=F.filter(x=>x.mcKm===far[1]).sort((a,b)=>Z.inv?a.mcPts-b.mcPts:b.mcPts-a.mcPts)[0];
      if(far[1]>0&&farBest&&farBest.you){const v=Math.round(pr*0.1/10)*10;won+=v;got.push(`приз за дальний старт (${far[0]}) — ${money(v)}`);}
      const md=r.md&&s.models.find(m=>m.id===r.md.id),B=md&&byId(BODIES,md.b);if(md&&B&&B.closed&&md.t&&md.t!=='t0'&&rc.y<1966){const v=Math.round(pr*0.05/10)*10;won+=v;got.push(`конкурс комфорта — ${money(v)}`);}
      if(won){s.cash+=won;try{rbudAdd(s,0,won);}catch(_){errQuiet(_);}addLog(`Призы ралли ${rc.y}: ${got.join('; ')} (суммы — оценка: в источниках не найдены).`,'good');
        try{trophyAdd(s,{kind:'medal',title:`Ралли Монте-Карло ${rc.y}: ${got.map(x=>x.split(' — ')[0]).join(', ')}`,sub:`«${r.label}» · старт — ${r.mcCity}`,story:'Призы года по истории ралли.',key:'mc81|'+rc.key});}catch(_){errQuiet(_);}}
      const D=mc81Y(rc);if(D&&D.pz&&D.pz.length)addLog(`Ралли Монте-Карло ${rc.y} по истории: ${D.pz.slice(0,4).map(z=>`${z[0]} — ${z[1]}${z[2]?' ('+z[2]+')':''}`).join('; ')}${MC81_PRIZE[rc.y]?`. Главный приз года — ${MC81_PRIZE[rc.y]}`:''}.`,'hist');else if(MC81_PRIZE[rc.y])addLog(`Ралли Монте-Карло ${rc.y}: главный приз года по истории — ${MC81_PRIZE[rc.y]}.`,'hist');}}}catch(e){errQuiet(e);}
  return out;};}
// итоги: очки вместо времени, с разбивкой и городом
{const f0=openRaceResult;openRaceResult=function(){f0.apply(this,arguments);try{const L=lastRace,rc=L&&L.rc;if(!rc||!rc._mc81||typeof sb==='undefined'||!sb)return;const Z=rc._mc81,res=L.res;
    const tb=sb.querySelector('table.pl.res');if(!tb)return;const th=tb.querySelector('th:last-child');if(th)th.textContent=Z.inv?'Штрафные очки':'Очки';
    const rows=res.filter((r,i)=>i<10||r.you||r.pmy),tr=[...tb.querySelectorAll('tr')].filter(x=>!x.querySelector('th'));
    rows.forEach((r,i)=>{const t=tr[i];if(!t||r.dnf||r.mcPts==null)return;const td=t.querySelector('td:last-child');if(!td)return;
      td.innerHTML=`<b>${fmtN(r.mcPts)}</b><small class="muted">${esc(r.mcCity||'')}${Z.inv?` · испытания ${fmtN(r.mcTest)}${r.mcLate?` · опоздание ${r.mcLate} мин`:''}`:` · дальность +${fmtN(r.mcDist)} · испытание +${fmtN(r.mcTest)}${r.mcLate?` · опоздание −${fmtN(r.mcLate*(rc.y===1936?0.5:1))}`:''}`}</small>`+(r.prize?`<small class="good">${money(r.prize)}</small>`:'');});
    const p=sb.querySelector('p.small.muted');if(p)p.textContent=`Ралли со сбором · ${rc.km.toLocaleString('ru-RU')} км · зачёт по ${Z.inv?'штрафным очкам (меньше — лучше)':'очкам'} по правилам ${rc.y} года: ${Z.inv?'опоздания на контроль и время на испытаниях':'дальность старта, испытание и регулярность, минус опоздания'}; под очками — город старта.`;}catch(e){errQuiet(e);}};}
/* Решение автора 14.12 («Один участок года»): заезд игрока — по настоящему спецучастку года на рельефе («Рельеф», media 12edf9c):
   Тюрини (Мулине — Коль-де-Тюрини — Ла-Боллен, D2566) или Куйоль (Сен-Совёр-сюр-Тине — Бёй, D30) — там, где участок был в маршруте
   года по источникам (research/0.81/rally/stages/stages.tsv). Остальные участки года — строкой в описании; до 1965 года (горный круг 1956-го с Тюрини —
   тоже: местность карты собрана к 1965 году) решающие испытания шли у Монако (набережная, трасса Гран-при, Мон-де-Мюль, Эз) — там остаётся трасса игры. */
const MC81_STAGE={1965:'turini',1967:'turini',1968:'turini',1970:'turini',1971:'turini',1972:'turini',1973:'turini',1975:'turini',1976:'couillole'};
for(let y=1978;y<=1999;y++)MC81_STAGE[y]='turini';
/* 0.81 · трассы, 16.12 (ответ ChatGPT по запросу claude/zapros-chatgpt-ralli-trassy.md, research/0.81/rally/chatgpt/mc-1930-1939.md):
   1930 — регулярность по горному «Circuit du Col de Braus» (160 км в программе): участок через перевал Брау, D2204, Л'Эскарен — Соспель;
   1931–1933 — подъём Мон-де-Мюль (Босолей — развилка с Гранд-Корниш, 3 км, Motor Sport 1932);
   1938–1939 — альпийская регулярность через Коль-де-Лек (N85, ныне D4085): 1939 — Баррем — Коль-де-Лек — Кастеллан, 8 миль.
   1934–1937 — решающими были испытания на набережной Монако (манёвры, «восьмёрка», разгон и торможение) — горного участка нет;
   по слову автора 16.12 («если реальную схему создать слишком сложно — упрощённая версия, силуэт, адаптированный под игру»)
   — силуэт: по набережной к шпильке у Газометра и обратно по бульвару Альбера I, 0,9 км. */
/* 1949–1956 (ответ ChatGPT, research/0.81/rally/chatgpt/mc-1949-1956.md):
   1949 — петля вокруг Монако 17 км (улиц нет) — силуэт по корнишам; 1950 — испытание на разгон и торможение — набережная (силуэт 1934–1937);
   1951 — скоростная регулярность на трассе Гран-при (4–6 кругов) — круг Гран-при своего периода, один круг;
   1952–1953 — петля через Коль-де-Брау (1953 — 74 км по часовой стрелке): участок через перевал по D2204;
   1954 — первое скоростное испытание — Коль-де-Лек (решили круги Гран-при — строкой в описании);
   1955–1956 — горный круг: секция 4 Ла-Боллен — Коль-де-Тюрини — Пейра-Кава, 23 км (Autosport 28.01.1955). */
Object.assign(MC81_STAGE,{1949:'corniche49',1950:'quai34',1951:'m81_monaco_1929',1952:'braus30',1953:'braus30',1954:'leques38',1955:'turini55',1956:'turini55'});
/* 1958–1977 (ответы ChatGPT: research/0.81/rally/chatgpt/mc-1958-1964.md, mc-1966-1969-1977.md):
   1958 — сектор Монако — Сен-Жан-ла-Ривьер по обледенелым горам (дороги не названы) — силуэт: Ла-Боллен — Тюрини — Пейра-Кава;
   1959 — ночная петля через Брау, Тюрини и Ла-Тюрби; 1960 — петля 288 км ×2, труднее всего Тюрини в снегу — тот же участок 1955 года;
   1961 — первый скоростной спецучасток в истории ралли: Сен-Кристоф-сюр-Гьер — Сен-Лоран-дю-Пон;
   1962 — подъём на Мон-Ванту, 10 миль; 1963 — Шартрёз: Кюшерон — Коль-де-Порт — Ле-Сапе (конец 49-километрового участка);
   1964 — Ла-Боллен — Тюрини — Мулине, 23,5 км, снег и лёд; 1966 — ночная петля, Тюрини дважды;
   1969 — проверка Коль-де-ла-Мадон / Коль-де-Банкет вместо Тюрини; 1977 — SS20/24 Мулине — Тюрини — Ла-Боллен, 22 км, ночью. */
Object.assign(MC81_STAGE,{1958:'turini55',1959:'turini55',1960:'turini55',1961:'guiers61',1962:'ventoux62',1963:'chartreuse63',1964:'turini64',1966:'turini',1969:'madone69',1977:'turini'});
const MC81_NIGHT={1959:1,1966:1,1977:1};
Object.assign(MC81_STAGE,{1934:'quai34',1935:'quai34',1936:'quai34',1937:'quai34',1930:'braus30',1931:'mules31',1932:'mules31',1933:'mules31',1938:'leques38',1939:'leques38'});
function mc81Stage(rc){const v=rc&&rc.id==='mcrally'&&MC81_STAGE[rc.y];return v?(/^m81/.test(v)?v:'m81r_'+v):null;}
{const f0=realIdOf;realIdOf=function(rc){const st=mc81Stage(rc);if(st)return st;return f0.apply(this,arguments);};}
/* Вопрос автора 14.12 «Как было в реальной жизни?» (о куске спецучастка): спецучасток проходили целиком — Тюрини 22–23 км через перевал,
   Куйоль 21–24 км; машины уходили по одной с интервалом, против секундомера; с 1960-х последний горный круг с Тюрини шёл ночью
   («ночь длинных ножей»). Значит: весь спецучасток (длина карты), старт по одному (как уже было), ночью. */
const MC81_LEN={turini:23952,couillole:24000,braus30:21968,mules31:3344,leques38:12000,quai34:904,m81_monaco_1929:3136,corniche49:21216,turini55:20016,guiers61:7144,ventoux62:15712,chartreuse63:16800,turini64:24328,madone69:11384};
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{const st=c&&rc&&rc.id==='mcrally'&&MC81_STAGE[rc.y];if(st){c.len=MC81_LEN[st];c.fullLen81=MC81_LEN[st];c.stage81=st;}}catch(e){errQuiet(e);}return c;};}
{const f0=scnFor;scnFor=function(rc){const o=f0.apply(this,arguments);try{if(o&&rc&&rc.id==='mcrally'&&(MC81_STAGE[rc.y]==='turini'||MC81_NIGHT[rc.y]))return Object.assign({},o,{h0:22,night81:1});}catch(e){errQuiet(e);}return o;};}
/* 0.81 · трассы, 16–17.12: «Дакар», Сафари, Каррера Панамерикана, Гонконг — Пекин, China Rally — настоящие места по ответам ChatGPT
   (research/0.81/rally/chatgpt/dakar-*.md, safari-panamericana.md, hkbj-chinarally.md). Точные створы спецучастков не найдены — по слову автора 16.12
   («если реальную схему создать слишком сложно — упрощённая версия, силуэт под игру») участок взят на настоящей дороге/местности этапа:
   Арак — дорога Ин-Салах — Таманрассет (этапы через Алжир 1979–1985); Тенере — 1983, 1990 (Агадес — Дирку), 1997 (Дакар — Агадес — Дакар);
   Розовое озеро — финальные участки Мборо — Ретба/Каяр/Лак-Роз 1986, 1988, 1989, 1991, Нуакшот — Дакар 1994–1995, Сен-Луи — Дакар 1999;
   Адрар (Атар) — Тиджикжа — Шингетти 1987, петля Атар — Атар 1993, Зуэрат — Атар 1996, Тиджикжа — Атар 1998; Китмансхуп — Спрингбок 1992;
   Сафари — холмы Таита 1973, 1975, 1978, Каратина 1974; Панамерикана — перевал Рио-Фрио (Мехико — Пуэбла) 1950, 1951, 1953, Митла (Тустла — Оахака) 1952, 1954;
   Гонконг — Пекин — гора Наньгуань (SS2 1993–1995; горы Гуандуна 1985) и Гробницы Мин (финиш 1986, последний SS 1993–1994); China Rally — Бэйгоу, Хуайжоу. */
const RALLY81_STAGE={
  dakar:{1979:'arak79',1980:'arak79',1981:'arak79',1982:'arak79',1983:'tenere83',1984:'arak79',1985:'arak79',1986:'lacrose84',1987:'adrar87',1988:'lacrose84',
    1989:'lacrose84',1990:'tenere83',1991:'lacrose84',1992:'namib92',1993:'adrar87',1994:'lacrose84',1995:'lacrose84',1996:'adrar87',1997:'tenere83',1998:'adrar87',1999:'lacrose84'},
  safari:{1973:'taita73',1974:'karatina74',1975:'taita73',1978:'taita73'},
  panam:{1950:'riofrio50',1951:'riofrio50',1952:'oaxaca52',1953:'riofrio50',1954:'oaxaca52'},
  hkbj81:{1985:'nankun85',1986:'mingtombs86',1987:'mingtombs86',1993:'nankun85',1994:'nankun85',1995:'nankun85',1996:'nankun85'},
  cnrally81:{1997:'beigou97',1998:'beigou97'}};
Object.assign(MC81_LEN,{arak79:13200,tenere83:12000,lacrose84:22432,adrar87:32000,namib92:31200,taita73:15560,karatina74:22000,riofrio50:22000,oaxaca52:25000,nankun85:21744,mingtombs86:9664,beigou97:9032});
function rally81Stage(rc){const T=rc&&RALLY81_STAGE[rc.id],v=T&&T[rc.y];return v||null;}
{const f0=realIdOf;realIdOf=function(rc){const st=rally81Stage(rc);if(st)return 'm81r_'+st;return f0.apply(this,arguments);};}
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{const st=c&&rally81Stage(rc);if(st&&rc.id!=='panam'){c.len=MC81_LEN[st];c.fullLen81=MC81_LEN[st];c.stage81=st;}}catch(e){errQuiet(e);}return c;};}
