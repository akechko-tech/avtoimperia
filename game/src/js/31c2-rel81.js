/* ===== 0.81 (ТЗ 81.27; 81.28 п. 5): окно «Надёжность» — одна мера, «поломок на 100 машин в год», итог совпадает с формулой =====
   Слово автора 13 декабря: «Не понимаю, что с надёжностью». На снимке — проценты и множители вперемешку, «1/√11,2 → 42 %», хотя 1/√11,2 = 30 %.
   Причина расхождения: покупатель сравнивает поломки с пределом — меньше одной поломки на 100 машин он разницы не замечает
   (carChars: mtbf = 1/max(0,01; 1 − надёжность)), а окно показывало поломки без этого предела (0,5 у эталона).
   Сделано: у каждого узла (у вас и у соперника) — поломок на 100 машин в год; строки складываются в итог; дальше — те же поправки,
   что в расчёте (предел лучших машин, доводка «не по ТЗ», доводка гонками, свойства героя), и строка «меньше одной на 100 покупатель
   не замечает». Оценка — 1/√(во сколько раз чаще), то же число, что в карточке; если разбор разойдётся с расчётом — строка
   «Не сошлось с расчётом» и запись в журнал ошибок (как с 8.36). Узлы делят поломки по своему вкладу в произведение надёжностей
   (доля логарифма), поэтому их сумма точно равна поломкам машины. */
function relRows81(S,LC,ok,mo){const f=xRelParts(S),st=S.st,md=S.md,P=c=>xPartName(mo,c),nm=x=>x?x.name+xStar(S,x.id):'';
  const parts=[[P('e'),f.e,nm(S.p.e)],[P('g'),f.g,nm(S.p.g)],['Рама: запас по мощности',f.dur,`${Math.round(S.p.e.hp)} из ${Math.round(f.cm)} л.с.`]];
  if(f.w!==1)parts.push([bodyTrk(md)?'Гусеницы: обрыв':P('w')+': проколы',f.w,nm(S.p.w)]);if(f.t!==1)parts.push(['Спортивная настройка',f.t,'']);
  if(f.kit!==1)parts.push(['Оснащение КБ',f.kit,'']);if(f.op!==1)parts.push(['Рама не держит мотор',f.op,'']);
  const q=parts.reduce((a,x)=>a*x[1],1)/0.99,Pn=100*(1-q),L=parts.map(x=>-Math.log(Math.max(1e-6,x[1]))),Ls=L.reduce((a,b)=>a+b,0)+Math.log(0.99);
  const rows=parts.map((x,i)=>({l:x[0],sub:x[2],v:Math.abs(Ls)>1e-9?Pn*(L[i]+(i===0?Math.log(0.99):0))/Ls:0}));
  let F=Pn;const add=(l,v,sub)=>{if(Math.abs(v)>=0.005)rows.push({l,v,sub:sub||'',fix:1});F+=v;};
  const r0=clamp(relSoft(q),0.3,0.995);add('Предел: лучшие машины эпохи',100*(1-r0)-F,'меньше 0,5 на 100 не бывает');
  const r1=md.dv?clamp(1-(1-r0)*dvFail(md),0.3,0.99):r0;add('Модель не по ТЗ',100*(1-r1)-F,'пока не доведена в КБ');
  const r2=md.rr?clamp(1-(1-r1)*(1-Math.min(RR_MAX,md.rr)),0.3,0.995):r1;add('Доведена гонками',100*(1-r2)-F);
  add('Подготовка машины',100*(1-st.rel)-F);   // то, чем ещё отличается расчёт игры (подготовка к гонкам и т. п.)
  add('Меньше 1 на 100 покупатель не замечает',Math.max(1,F)-F);
  const mul=(LC&&LC.rel||1)*(ok||1);if(Math.abs(mul-1)>1e-6)add(LC&&LC.rel&&ok&&ok!==1?'Легенда и свойство героя':LC&&LC.rel?'Легенда марки':'Приёмка узлов поставщиков',F/(mul*mul)-F,'слава надёжности: покупатель ждёт меньше поломок');
  return {rows,F};}
function relPopHTML81(md,s){const D=xCharData(md,s,'rel'),C=D.C,mo=isMoto(md),rn=C.ref.name,LC=md.legend?legendCh(md):null,ok=typeof outsrcK==='function'?outsrcK(md,s,'rel'):1;
  const A=relRows81(D.A,LC,ok,mo),R=relRows81(D.R,null,1,mo),w=C.W.rel||0,fn=v=>(Math.abs(v)<0.05?'0':(v<0?'−':'')+Math.abs(v).toFixed(Math.abs(v)<10?1:0).replace('.',','));
  const ratio=A.F/Math.max(1e-6,R.F),sc=clamp(1/Math.sqrt(ratio),0.25,4),by=D.by,miss=Math.abs(by/sc-1)>0.005;
  if(miss)try{xRestNote('надёжность 81.27',md,by/sc);}catch(e){errQuiet(e);}
  const n=Math.max(A.rows.length,R.rows.length),rowsH=[];const key=r=>r.l;const all=[...new Set([...A.rows.map(key),...R.rows.map(key)])];
  for(const l of all){const a=A.rows.find(r=>r.l===l),r=R.rows.find(x=>x.l===l);const sub=a&&r&&a.sub!==r.sub&&(a.sub||r.sub)?`<tr class="xp-sub"><td colspan="3">вы: ${esc(a.sub||'—')} · ${esc(rn)}: ${esc(r.sub||'—')}</td></tr>`:'';
    rowsH.push(`<tr${sub?' class="xp-has"':''}${(a&&a.fix)||(r&&r.fix)?' class="muted"':''}><td>${esc(l)}</td><td class="${a&&r&&a.v>r.v+0.05?'bad':a&&r&&a.v<r.v-0.05?'good':''}">${a?fn(a.v):'—'}</td><td>${r?fn(r.v):'—'}</td></tr>${sub}`);}
  const why=ratio>1.02?`ломается в ${xn(ratio,1)} раза чаще → оценка 1/√${xn(ratio,1)} = ${xpc(1/Math.sqrt(ratio))}`:ratio<0.98?`ломается в ${xn(1/ratio,1)} раза реже → оценка √${xn(1/ratio,1)} = ${xpc(Math.sqrt(1/ratio))}`:'ломается так же часто → 100 %';
  const imp=w>0?`для покупателей класса «${esc(KIND_NAME[rivalKind(md)])}» — ${Math.round(w*100)}% оценки ${wDots(w)}`:`покупателям класса «${esc(KIND_NAME[rivalKind(md)])}» не важно`;
  return `<div class="xp-h"><b>${CHAR_NAMES.rel} · <span class="${by>=1.05?'good':by<0.95?'bad':''}">${xpc(by)}</span></b><button class="iconbtn xp-x" data-act="xpopClose" aria-label="Закрыть">×</button></div>
    <p class="xp-w">Сколько машин из 100 за год серьёзно ломается: у каждого узла — его поломки, итог — их сумма. Минус — узел или поправка убавляет поломки. Покупатель сравнивает, во сколько раз чаще ломается ваша машина, чем у соперника. <span class="muted">${imp}.</span></p>
    <table class="xp-t rel81"><tr><th>Поломок на 100 машин в год</th><th>Вы</th><th>${esc(rn)}</th></tr>${rowsH.join('')}
    <tr class="xp-tot"><td>Итого</td><td><b>${fn(A.F)}</b></td><td><b>${fn(R.F)}</b></td></tr></table>
    <p class="small" style="margin-top:6px">${why}${sc!==1/Math.sqrt(ratio)&&Math.abs(sc-1/Math.sqrt(ratio))>1e-6?` (предел сравнения — от 25 до 400 %: ${xpc(sc)})`:''}.${miss?` <span class="bad">${X_REST}: в карточке ${xpc(by)} — ошибка записана в журнал.</span>`:''}</p>
    ${xTipHTML(md,s,'rel',mo)}`;}
{const f0=xpopChar;xpopChar=function(md,s,k,tip){if(k==='rel'){try{return relPopHTML81(md,s);}catch(e){errQuiet(e);}}return f0.apply(this,arguments);};}
