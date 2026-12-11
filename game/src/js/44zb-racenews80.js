/* 0.80, блок 8 (8.14, «правило шире выставок»): у каждой гонки года — своя заметка по паспорту, а не шаблон.
   В газету после гонки — что было в настоящей истории в этот год: победитель и машина, средняя скорость, сколько стартовали
   и дошли, погода; у гонок без игрока то же — строкой журнала о главных гонках мира. */
function racePassNote80(rc){const P=rc&&typeof PASS80!=='undefined'&&PASS80[rc.key];if(!P)return '';const out=[];
  if(P.w)out.push(`в ${rc.y} году победил ${P.w}${P.car?` на ${P.car}`:''}${P.avg?` — средняя ${String(P.avg).replace('.',',')} км/ч`:''}${P.tm&&!P.avg?`, время ${P.tm}`:''}`);
  if(P.n)out.push(`стартовали ${P.n}${P.cl!=null?`, до финиша дошли ${P.cl}`:''}`);
  if(P.wx)out.push(`погода: ${String(P.wx).charAt(0).toLowerCase()+String(P.wx).slice(1)}`);
  if(P.ch)out.push(P.ch);
  return out.length?'По хронике: '+out.join('; ')+'.':'';}
{const f0=racePaper;racePaper=function(rc){const p=f0.apply(this,arguments);try{const n=racePassNote80(rc);if(n&&p&&p.text&&!p.text.includes(n))p.text=p.text.replace(/\n(Победа в гонке)/,`\n${n}\n$1`)+(/\nПобеда в гонке/.test(p.text)?'':`\n${n}`);}catch(e){errQuiet(e);}return p;};}
{const f0=motoRacePaper;motoRacePaper=function(rc){const p=f0.apply(this,arguments);try{const n=racePassNote80(rc);if(n&&p&&p.text&&!p.text.includes(n))p.text+=`\n${n}`;}catch(e){errQuiet(e);}return p;};}
{const f0=privPaper;privPaper=function(s,rc){const p=f0.apply(this,arguments);try{const n=racePassNote80(rc);if(n&&p&&p.text&&!p.text.includes(n))p.text+=`\n${n}`;}catch(e){errQuiet(e);}return p;};}
// главные гонки мира без игрока — строкой журнала в месяц после гонки, по паспорту года (не больше двух за месяц)
function raceWorldNews80(s){if(!s||s.mode==='racer'||s.over)return;const pi=s.y*12+s.m-1,py=Math.floor(pi/12),pm=pi%12;let n=0;
  for(const rc of RACES){if(n>=2)break;if(rc.y!==py||rc.m-1!==pm)continue;if(s.raceDone&&s.raceDone[rc.key])continue;
    const big=rc.major||(typeof raceBig80==='function'&&raceBig80(rc));if(!big)continue;const P=typeof PASS80!=='undefined'&&PASS80[rc.key];if(!P||!P.w)continue;
    addLog(`Гонки мира: «${rc.name}». ${racePassNote80(rc).replace(/^По хронике: в/,'В')}`,'');n++;}}
{const f0=startFundsMonth;startFundsMonth=function(s){f0(s);try{raceWorldNews80(s);}catch(e){errNote(e,'гонки мира в журнале');}};}
