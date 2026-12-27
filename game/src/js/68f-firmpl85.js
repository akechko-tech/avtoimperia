/* ================= 0.85 · ОТЧЁТ СОПЕРНИКА — С ЗАРПЛАТАМИ И ДЕТАЛЯМИ (81.47 п. 2) =================
   «Соперник — та же экономика, что у игрока: отчёт о прибылях с выручкой, зарплатами, деталями, амортизацией, налогом».
   Итоги — те, по которым фирма и живёт (17c-firms.js: выручка r12, постоянные расходы x12, прибыль p12): отчёт их не выдумывает, а раскладывает.
   • себестоимость (выручка − постоянные − прибыль) — детали и материалы, зарплаты цехов, износ оборудования. Доля зарплат — оценка по годам:
     ручная сборка до потока — около трети, с потоком — четверть, к концу века — шестая часть;
   • рабочих — зарплаты, делённые на заработок страны (таблица WAGE, та же, что у игрока);
   • постоянные расходы — контора, новые модели и КБ, реклама и гонки, дилеры; характер марки (17g) сдвигает доли: ставка на гонки — больше на гонки;
   • налог — по той же ставке, что у игрока (taxRate); проценты банку и купоны — из 17f. */
const FPL85_W=[[1895,.36],[1913,.32],[1925,.26],[1950,.27],[1970,.24],[1985,.19],[2000,.16]];
function firmPL85(s,F){if(!F||F.st==='dead'||!(F.r12>0)||!(F.x12>=0)||F.p12==null)return null;const y=yf(s),rev=F.r12,op=F.p12,fix=Math.min(F.x12,Math.max(0,(rev-op)*.8)),cogs=Math.max(0,rev-fix-op),dep=cogs*(y<1914?.03:y<1960?.05:.07),wage=(cogs-dep)*tab82(FPL85_W,y),mat=cogs-dep-wage;
  const c=COUNTRIES[F.c]?F.c:s.country,w0=wageBase(s,c)*12,men=w0>0?wage/w0:0,C=typeof firmChar81==='function'?firmChar81(F):null;
  const K={adm:.34,rd:.24,ad:.18,dlr:.24};if(C&&C.f==='quality')K.rd+=.08;if(C&&(C.f==='race'||C.f==='style'))K.ad+=.08;if(C&&C.f==='export')K.dlr+=.08;const ks=K.adm+K.rd+K.ad+K.dlr;
  const int=(F.int81||0)*12,pre=op-int,tax=pre>0?pre*taxRate(s.y):0;return {rev,mat,wage,dep,men,adm:fix*K.adm/ks,rd:fix*K.rd/ks,ad:fix*K.ad/ks,dlr:fix*K.dlr/ks,int,pre,tax,net:pre-tax};}
function firmPLHTML85(s,F){const P=firmPL85(s,F);if(!P)return '';const pc=v=>`<small class="muted">${pct(Math.abs(v)/P.rev,0)}</small>`,row=(n,v,b)=>`<tr${b?' class="sum"':''}><td>${b?'<b>':''}${n}${b?'</b>':''}</td><td class="n num">${v<0?'−':''}${money(Math.abs(Math.round(v)))}</td><td class="n">${pc(v)}</td></tr>`;
  return `<details class="fpl85" style="margin-top:6px"><summary class="small" style="cursor:pointer;color:var(--brass)">Отчёт за год: ${P.net>=0?'прибыль':'убыток'} ${money(Math.abs(Math.round(P.net)))}</summary>
   <table class="pl small" style="margin-top:4px">${row('Выручка',P.rev,1)}${row('Детали и материалы',-P.mat)}${row(`Зарплаты цехов — ${fmtN(Math.max(1,Math.round(P.men/10)*10))} чел.`,-P.wage)}${row('Износ оборудования',-P.dep)}${row('Контора и цеховые расходы',-P.adm)}${row('Новые модели и КБ',-P.rd)}${row('Реклама и гонки',-P.ad)}${row('Дилеры и доставка',-P.dlr)}${P.int>0?row('Проценты и купоны',-P.int):''}${P.tax>0?row('Налог на прибыль',-P.tax):''}${row(P.net>=0?'Чистая прибыль':'Убыток',P.net,1)}</table>
   <p class="small muted" style="margin-top:4px">Разбивка себестоимости и расходов — оценка по году и характеру марки; выручка и прибыль — её настоящие в игре.</p></details>`;}
{const f0=firmCardHTML;firmCardHTML=function(s,c,i,open,mo){const h=f0.apply(this,arguments);try{if(!h)return h;const F=firmGet(s,c,i,mo),t=F&&firmPLHTML85(s,F);return t?h.replace(/<\/div>\s*$/,t+'</div>'):h;}catch(e){errQuiet(e);return h;}};}
