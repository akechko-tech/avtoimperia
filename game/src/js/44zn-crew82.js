/* ================= 0.82 · экономика, ТЗ 82.19 (раздел 1, п. 2 и 5) и 82.34: БРИГАДА СЕРИИ И УБЫВАЮЩАЯ ОТДАЧА ГОНОК =================
   Решение автора 17 декабря: гонки фирмы — строго по истории, серий — не больше 4–5. Предел серий и календарь — сессия «календарь и серии»;
   здесь — деньги и слава.
   1. БРИГАДА. Каждая серия, в которой фирма едет в этом году, — свои машины, механики и перевозка: расход в месяц, статья «команда» и бюджет гонок.
      Сколько стоил сезон команды (research/0.82/econ/race-budgets82.tsv): «Формула-1» — 1954: £250 тыс., 1968: £150 тыс., 1972: £300 тыс., 1974: £600 тыс.,
      1980: £2,2 млн (Williams), 1990: $19–27 млн, 1995: $43 млн, 2000: $50–225 млн; NASCAR — 1960-е: $30 тыс., 1970: $100 тыс., 1992: $2 млн, 1995: $4,5–6 млн;
      «Инди» — 1985: $2,5 млн, 1991: $13–14 млн; Can-Am — 1968: около $0,3 млн; спортивные машины — GT40 1964–1967: $9–25 млн за программу, GT1 1997: £4 млн;
      BTCC — 1992: £1,5 млн, 1995: £3 млн, 2000: £6,5–10 млн. Ралли, IMSA, национальные серии и годы между точками — оценка.
   2. СЛАВА. Призовые — полностью. Репутация и прибавка спроса после гонки — за первую серию года целиком, за вторую — 70 %, третью — 50, четвёртую — 35,
      пятую и дальше — 25 %. Гонка страны, где фирма не продаёт, славы почти не даёт (30 %), кроме мировых чемпионатов и главных гонок.
   Доли — оценка игры, на проверку автору. До 1946 года правила нет. */
const CREW82_Y0=1946;
const CREW82={wc:{1946:.15e6,1954:.6e6,1959:.2e6,1968:.36e6,1972:.75e6,1974:1.3e6,1980:4.5e6,1985:12e6,1990:22e6,1995:40e6,2000:90e6},
  wsc:{1946:.1e6,1955:.4e6,1965:1.5e6,1967:3e6,1971:2.5e6,1980:2e6,1988:9e6,1991:15e6,1997:7e6,2000:10e6},
  nascar:{1946:8e3,1955:20e3,1965:40e3,1970:.1e6,1980:.5e6,1985:1e6,1992:2e6,1995:5e6,1998:10e6,2000:12e6},
  indy:{1946:25e3,1960:60e3,1970:.25e6,1980:1e6,1985:2.5e6,1989:8e6,1991:12e6,2000:13e6},
  gt:{1946:20e3,1960:60e3,1968:.35e6,1975:.6e6,1985:1.5e6,1995:3e6,2000:5e6},rally:{1946:15e3,1965:.1e6,1973:.5e6,1980:1.5e6,1985:6e6,1990:6e6,1997:12e6,2000:15e6},
  touring:{1946:10e3,1965:50e3,1975:.12e6,1985:.6e6,1992:2.6e6,1995:4.7e6,2000:9e6},nat:{1946:6e3,1965:20e3,1975:50e3,1985:.2e6,1995:.7e6,2000:1e6}};
const CREW82_T={wc:'wc',wsc:'wsc',nascar:'nascar',aaa:'indy',champ:'indy',irl:'indy',canam:'gt',imsa:'gt',transam:'touring',wrc:'rally',imc:'rally',etrc:'touring',n_btcc:'touring',n_dtm:'touring',n_drm:'gt',n_itst:'touring',n_frst:'touring',n_atcc:'touring',n_jtc:'touring',n_jp_f2:'gt',n_jp_f3k:'gt',n_jp_fn:'gt'};
function crewType82(id){return CREW82_T[id]||(/^n_/.test(id)?'nat':null);}
// расход бригады в месяц, доллары своего года
function serCrew82(s,id,y){y=y||s.y;const t=crewType82(id);if(!t||y<CREW82_Y0)return 0;return Math.round(tabAt(CREW82[t],y+0.5)/12/10)*10;}
// серии, в которых фирма едет в этом году: в порядке первого старта; записанные, но ещё не стартовавшие, — после них
function serRun82(s,y){y=y||s.y;const out=[];(s.raceLog||[]).forEach(x=>{if(x.y!==y||x.cls==='moto')return;const m=/^s81_([a-z0-9_]+?)_\d+-\d+$/.exec(x.key||'');let id=m?m[1]:null;if(!id){try{const rc=raceByKey(x.key);id=rc?serOf80(rc):null;}catch(e){id=null;}}if(id&&crewType82(id)&&!out.includes(id))out.push(id);});
  const R=s.reg81&&s.reg81[y];if(R)for(const id in R)if(R[id]&&crewType82(id)&&!out.includes(id))out.push(id);return out;}
function crewBill82(s){return serRun82(s).map(id=>({id,c:serCrew82(s,id)})).filter(x=>x.c>0);}
function crewTick82(s){if(s.mode==='racer'||yf(s)<CREW82_Y0||!s.last)return;const B=crewBill82(s),c=B.reduce((a,x)=>a+x.c,0);s.last.crew82=c;if(!(c>0))return;s.cash-=c;s.last.team=(s.last.team||0)+c;s.last.profit-=c;try{rbudAdd(s,c,0);const b=rbudOf(s);if(b.n>0)b.n--;}catch(e){errQuiet(e);}
  try{const H=s.hist&&s.hist.profit;if(H&&H.length)H[H.length-1]-=c;}catch(e){errQuiet(e);}}
{const f0=step;step=function(){const s=G,r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)crewTick82(s);}catch(e){errQuiet(e);}return r;};}
{const f0=ser81Fee;ser81Fee=function(s,id,y){const F=f0.apply(this,arguments);try{const c=serCrew82(s,id,y);if(c>0&&F&&F.txt!=null)return {...F,txt:`${F.txt}; бригада серии — ≈ ${money(c)} в месяц весь год`};}catch(e){errQuiet(e);}return F;};}
/* ---------- слава ---------- */
const FAME82=[1,.7,.5,.35,.25];
function fameK82(s,rc){if(!rc||yf(s)<CREW82_Y0)return 1;let k=1;try{const id=rc.ser81||serOf80(rc);if(id&&crewType82(id)){const i=serRun82(s,rc.y).indexOf(id);if(i>0)k=FAME82[Math.min(i,FAME82.length-1)];}
    if(!rc.major&&!['wc','wrc','wsc'].includes(id)&&rc.c&&COUNTRIES[rc.c]&&rc.c!==s.country&&!(dealerCount(s,rc.c)>0))k*=.3;}catch(e){errQuiet(e);}return k;}
{const f0=raceResults;raceResults=function(rc){const s=G,rep0=s?s.rep:0,b0=new Map((s&&s.models||[]).map(m=>[m,m.raceBoost||0]));const r=f0.apply(this,arguments);
    try{if(s&&rc&&!rc.dx&&!rc.match&&!rc.trial){const k=fameK82(s,rc);if(k<1){if(s.rep>rep0)s.rep=rep0+(s.rep-rep0)*k;const t=mi(s);(s.models||[]).forEach(m=>{const a=Math.max(t,b0.get(m)||0);if((m.raceBoost||0)>a)m.raceBoost=a+Math.round((m.raceBoost-a)*k);});}}}catch(e){errQuiet(e);}return r;};}
