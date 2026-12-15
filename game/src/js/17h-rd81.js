/* ================= 0.81 · экономика, ТЗ 81.47 п. 2 (часть 2б): КБ СОПЕРНИКОВ — «ТЕХ. РАЗВИТИЕ» ЗА СВОИ ДЕНЬГИ =================
   Слово автора (14 декабря): «компьютерные игроки слабо отвечают на усилия игрока: не пытаются активнее развивать технологии».
   Было: машины фирмы-соперника лучше своей истории только моделью-ответом (17c); живые марки ещё и лабораторией (17b, 17e).
   Теперь у каждой фирмы — свои вложения в КБ, с 1908 года:
     • когда игрок давит на её класс или её продажи ниже обычных на 15 % и больше, фирма вкладывает в КБ 4 % годовой выручки
       (дороже, чем больше уже вложено) — не чаще раза в два года (рискованная — раз в 18 месяцев, осторожная — в 30);
     • отдача — машины марки привлекательнее на +0,03 к оценке (ставка на качество — +0,04), всего не больше +0,12;
       история догоняет: опережение сходит за 8 лет (то, что фирма придумала раньше, потом стало у всех);
     • деньги — свои: касса после вложения не ниже минус 30 % выручки (кредит — по правилам части 2а);
     • видно: строка в журнале соперников («Chevrolet вкладывает $2,1 млн в КБ») и в карточке марки («КБ сверх истории: +9 %»). */
const RD81={y0:1908,cost:0.04,step:0.03,stepQ:0.04,max:0.12,gap:24,fade:96};
function rd81Month(s,r){const t=mi(s),y=yf(s);if(y<RD81.y0||!s.firms)return;
  for(const k in s.firms){const F=s.firms[k];if(!F||F.st==='dead')continue;
    if(F.rd81>0){F.rd81*=1-1/RD81.fade;if(F.rd81<0.002)F.rd81=0;}
    if(F.st!=='ok'||F.mo||F.kf||!(F.h12>=FD_CAR.min*cpi(s))||isWar(s.y,s.m,F.c))continue;
    const C=typeof firmChar81==='function'?firmChar81(F):null,gap=RD81.gap-(C&&C.r?6*C.r:0);if(t-(F.rd81t??-999)<gap)continue;
    let need=F.ld!=null&&F.ld<0.85;if(!need)try{const cp=firmCp(F);need=!!(cp&&press81(s,F,cp)>0);}catch(e){errQuiet(e);}
    if(!need)continue;const R=F.h12,cur=F.rd81||0;if(cur>=RD81.max-0.005)continue;
    const cost=Math.round(R*RD81.cost*(1+cur/RD81.max));if(F.cash-cost<-0.3*R)continue;
    const add=Math.min(RD81.max-cur,C&&C.f==='quality'?RD81.stepQ:RD81.step);F.cash-=cost;F.rd81=cur+add;F.rd81t=t;F.rd81c=(F.rd81c||0)+cost;
    const N=firmName(s,F),pc=Math.round((Math.exp(F.rd81/AQ)-1)*100);
    firmNote(s,r,F,{w:2,k:'rd81',t:`${N} вкладывает ${money(cost)} в КБ`,txt:`${N} вложила ${money(cost)} в конструкторское бюро: её машины теперь на ${pc} % привлекательнее, чем по истории марки этого года. Опережение сходит за несколько лет — остальные догоняют.`});}}
{const f0=firmsMonth;firmsMonth=function(s,r){const r0=f0.apply(this,arguments);try{if(firmsOn(s))rd81Month(s,r);}catch(e){errQuiet(e);}return r0;};}
// машины марки на рынке: плюс вложенное в КБ
{const f0=firmDuP;firmDuP=function(s,F,g){const v=f0.apply(this,arguments);return F&&F.rd81>0?v+F.rd81:v;};}
if(typeof RIV_ICON!=='undefined')RIV_ICON.rd81='🔬';
{const f0=firmCardExtra;firmCardExtra=function(s,F,I,L,mo){f0.apply(this,arguments);try{if(F.rd81>0.002)L.push(`КБ сверх истории: машины на ${Math.round((Math.exp(F.rd81/AQ)-1)*100)} % привлекательнее (вложено ${money(F.rd81c||0)})`);}catch(e){errQuiet(e);}};}
