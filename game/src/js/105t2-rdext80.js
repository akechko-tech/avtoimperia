/* ================= 0.80, проба №2 — решение автора 12 декабря (развилка 6, 5.10): бюро растёт с фирмой =================
   Было: содержание бюро упиралось в долю оборота ступени — 1,5 % до 1956 года, 2,5 % с «Техническим центром», 3,5 % с 1965-го,
   4,5 % с 1982-го; мера ТЗ — 6–15 % выручки (у настоящих марок — инженеры, полигоны, опытные заводы по размеру дела).
   Стало: у большой фирмы бюро можно расширять сверх ступени — «отделы»: каждый — ещё одно место для проекта (и инженеры к нему:
   очки бюро растут вместе с местами), содержание — ещё 0,7 % оборота. Сколько отделов фирма может держать — по размеру оборота:
   первый — от $30 млн в год в ценах 1895 года (× cpi), каждый следующий — при обороте вдвое больше, до шести (оценки игры).
   У Форда 1957 года — шесть отделов: содержание бюро 3,5 % + 4,2 % = 7,7 % оборота, четырнадцать проектов разом. Помощник
   открывает отдел, когда ступени бюро уже на пределе своего года, содержание с ним меньше 6 % оборота, а прибыль его покрывает. */
const RDX_K80=0.007,RDX_MAX80=6,RDX_R0=3e7;
function rdExtMax80(s){try{const r=bizRev(s),b=RDX_R0*cpi(s);if(!(r>=b))return 0;return clamp(Math.floor(Math.log2(r/b))+1,0,RDX_MAX80);}catch(e){errQuiet(e);return 0;}}
function rdExt80(s){return (s&&s.rd&&s.rd.ext80)||0;}
function rdExtUpk80(s,n){return Math.round(bizRev(s)*RDX_K80*(n==null?rdExt80(s):n)/12);}
function rdExtCost80(s){return Math.max(1000,Math.round(rdExtUpk80(s,1)*6/1000)*1000);}
function rdExtCan80(s){return rdExt80(s)<rdExtMax80(s)&&s.rd.lvl>=12;}
{const f0=rdSlots;rdSlots=function(s){return f0.apply(this,arguments)+rdExt80(s);};}
{const f0=rdUpkeep;rdUpkeep=function(s){return f0.apply(this,arguments)+rdExtUpk80(s);};}
function rdExtUp80(s){if(!rdExtCan80(s))return false;const c=rdExtCost80(s);if(!canPay(s,c))return false;s.cash-=c;s.rd.ext80=rdExt80(s)+1;
  addLog(`Конструкторское бюро открыло новый отдел (${s.rd.ext80}-й): ещё один проект одновременно, содержание — ещё ${money(rdExtUpk80(s,1))} в месяц.`,'good');return true;}
function rdExtDown80(s){if(!(rdExt80(s)>0))return false;s.rd.ext80--;if(rdActive(s).length>rdSlots(s)){s.rd.ext80++;return false;}addLog('Конструкторское бюро закрыло один отдел.','');return true;}
// помощник: отдел — когда ступень бюро на пределе своего года
{const f0=helperRdEarly80;helperRdEarly80=function(s,msg,o){try{if(s.y>=1946&&!o.lean&&o.calm&&!(DIF().simple)&&rdExtCan80(s)&&(s.rd.lvl>=RD_MAX||rdAhead(s,s.rd.lvl+1)>0)){
      const rev=bizRev(s);const c=rdExtCost80(s),pr=((s.hist&&s.hist.profit)||[]).slice(-12),prof=pr.length>=6?pr.reduce((a,b)=>a+b,0)/pr.length:0;
      if(rev>0&&helperRdYear80(s)+rdExtUpk80(s,1)*12<RD_HELP_SHARE*rev&&prof>(rdUpkeep(s)+rdExtUpk80(s,1))*1.5&&o.room>c*4&&s.cash-c>=(o.reserve||0)&&rdExtUp80(s))msg.push('КБ: новый отдел');}}catch(e){errQuiet(e);}
  return f0.apply(this,arguments);};}
