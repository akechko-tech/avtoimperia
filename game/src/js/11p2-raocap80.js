/* 0.80 (ТЗ 8.48, п. 8): мощность Первого автозавода — по проекту. Завод строили на 30 тысяч грузовиков в год (около 2,5 тыс. в месяц);
   первый «Цзефан» — 13 июля 1956 года; выход на проект — к 1959 году (оценка: история пишет о десятках тысяч к 1958 году; годы — сверить).
   В плановой экономике достраивает государство: мощность растёт сама, по прямой от пуска до января 1959 года; рабочих завод набирает
   сам (staffAuto), их жалованье — в плане. Рынок грузовиков Китая в плане — это сам план: машины получают ведомства, а не покупатели. */
const RAO_CAP80={pk:'rao',t0:(1956-1895)*12+6,t1:(1959-1895)*12,perMonth:2500};
function raoCapTick80(s){if(!s||s.pioneer!==RAO_CAP80.pk||!(typeof planEcon80==='function'&&planEcon80(s))||s.y>1962)return;
  const now=mi(s);if(now>RAO_CAP80.t1+6)return;const f=clamp((now-RAO_CAP80.t0)/(RAO_CAP80.t1-RAO_CAP80.t0),0.08,1),md=s.models.find(m=>m.status==='prod'&&isTruck(m));if(!md||!(s.cap>0))return;
  const per=capEff(s)/s.cap,need=RAO_CAP80.perMonth*f*complexity(md)/Math.max(0.01,per);if(s.cap<need){const was=s.cap;s.cap=Math.round(need);s.staffAuto=true;
    if(Math.floor(was*per/complexity(md)/250)!==Math.floor(s.cap*per/complexity(md)/250))addLog(`Государство достраивает Первый автозавод: мощность — около ${fmtN(Math.round(s.cap*per/complexity(md)/10)*10)} ${word82(Math.round(s.cap*per/complexity(md)/10)*10,'грузовиков','g')} в месяц (проект — ${fmtN(RAO_CAP80.perMonth)}).`,'hist');}}
{const f0=step;step=function(){const s=G;try{if(s&&!arguments.length)raoCapTick80(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
